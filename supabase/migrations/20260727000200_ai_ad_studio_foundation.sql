begin;

-- This row configures access only. Typed lesson content remains in the repository.
insert into public.courses (
  id,
  status,
  enrollment_mode,
  content_key,
  content_version,
  sort_order
)
values (
  'ai-ad-studio',
  'draft',
  'admin',
  'ai-ad-studio',
  '0.1.0',
  20
)
on conflict (id) do update set
  status = excluded.status,
  enrollment_mode = excluded.enrollment_mode,
  content_key = excluded.content_key,
  content_version = excluded.content_version,
  sort_order = excluded.sort_order;

-- Submissions continue to reference externally hosted work. No storage bucket or upload
-- boundary is introduced by these nullable, medium-specific URL fields.
alter table public.submissions
  add column if not exists image_url text,
  add column if not exists video_url text,
  add column if not exists project_url text;

update public.submissions
set project_url = live_url
where project_url is null
  and nullif(btrim(live_url), '') is not null;

alter table public.submissions
  alter column live_url drop not null,
  alter column source_url drop not null,
  alter column note set default '';

alter table public.submissions
  drop constraint if exists submissions_external_deliverable_present,
  add constraint submissions_external_deliverable_present check (
    nullif(btrim(image_url), '') is not null
    or nullif(btrim(video_url), '') is not null
    or nullif(btrim(project_url), '') is not null
    or nullif(btrim(live_url), '') is not null
    or nullif(btrim(source_url), '') is not null
    or nullif(btrim(note), '') is not null
  ) not valid;

alter table public.submissions
  validate constraint submissions_external_deliverable_present;

alter table public.submissions
  drop constraint if exists submissions_image_url_http,
  add constraint submissions_image_url_http check (
    image_url is null
    or nullif(btrim(image_url), '') is null
    or image_url ~* '^https?://'
  ) not valid,
  drop constraint if exists submissions_video_url_http,
  add constraint submissions_video_url_http check (
    video_url is null
    or nullif(btrim(video_url), '') is null
    or video_url ~* '^https?://'
  ) not valid,
  drop constraint if exists submissions_project_url_http,
  add constraint submissions_project_url_http check (
    project_url is null
    or nullif(btrim(project_url), '') is null
    or project_url ~* '^https?://'
  ) not valid;

alter table public.submissions
  validate constraint submissions_image_url_http,
  validate constraint submissions_video_url_http,
  validate constraint submissions_project_url_http;

comment on column public.submissions.image_url is
  'Optional externally hosted image deliverable URL; Artifact Academy does not host the file.';
comment on column public.submissions.video_url is
  'Optional externally hosted video deliverable URL; Artifact Academy does not host the file.';
comment on column public.submissions.project_url is
  'Optional externally hosted project, presentation, or live artifact URL.';
comment on column public.submissions.live_url is
  'Legacy project URL retained for compatibility; new clients also write project_url.';

-- Preserve the existing reviewer/student separation for every new deliverable column.
create or replace function private.protect_submission_review_fields()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor_id uuid := auth.uid();
  actor_is_staff boolean := actor_id is not null
    and (private.is_instructor(actor_id) or private.is_admin(actor_id));
begin
  if actor_id is null then
    return new;
  end if;

  if actor_is_staff then
    if new.user_id is distinct from old.user_id
      or new.course_id is distinct from old.course_id
      or new.assignment_id is distinct from old.assignment_id
      or new.image_url is distinct from old.image_url
      or new.video_url is distinct from old.video_url
      or new.project_url is distinct from old.project_url
      or new.live_url is distinct from old.live_url
      or new.source_url is distinct from old.source_url
      or new.note is distinct from old.note
      or new.submitted_at is distinct from old.submitted_at
      or new.status not in ('needs_revision', 'approved')
    then
      raise insufficient_privilege using
        message = 'reviewers may only change review status, feedback, and review time';
    end if;

    new.reviewed_at := coalesce(new.reviewed_at, now());
    return new;
  end if;

  if old.status <> 'needs_revision'
    or new.status <> 'submitted'
    or new.feedback is distinct from old.feedback
    or new.reviewed_at is distinct from old.reviewed_at
    or new.user_id is distinct from old.user_id
    or new.course_id is distinct from old.course_id
    or new.assignment_id is distinct from old.assignment_id
  then
    raise insufficient_privilege using
      message = 'students may only resubmit an artifact that needs revision';
  end if;

  new.submitted_at := now();
  return new;
end;
$$;

grant insert (image_url, video_url, project_url)
on public.submissions to authenticated;
grant update (image_url, video_url, project_url)
on public.submissions to authenticated;

commit;
