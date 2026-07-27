begin;

-- Extend profiles without changing any existing role or access decision.
alter table public.profiles
  add column if not exists account_status text not null default 'active',
  add column if not exists onboarding_completed_at timestamptz,
  add column if not exists updated_at timestamptz not null default now();

alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles
  add constraint profiles_role_check
  check (role in ('student', 'instructor', 'admin')) not valid;
alter table public.profiles validate constraint profiles_role_check;

alter table public.profiles drop constraint if exists profiles_account_status_check;
alter table public.profiles
  add constraint profiles_account_status_check
  check (account_status in ('active', 'suspended')) not valid;
alter table public.profiles validate constraint profiles_account_status_check;

-- Repair any historical auth account that predates the profile trigger. Existing accounts are
-- treated as onboarded so this migration does not interrupt their current sessions.
insert into public.profiles (
  id,
  full_name,
  role,
  account_status,
  onboarding_completed_at,
  created_at,
  updated_at
)
select
  users.id,
  coalesce(
    nullif(btrim(users.raw_user_meta_data ->> 'full_name'), ''),
    split_part(coalesce(users.email, ''), '@', 1)
  ),
  'student',
  'active',
  coalesce(users.email_confirmed_at, users.created_at, now()),
  coalesce(users.created_at, now()),
  coalesce(users.updated_at, users.created_at, now())
from auth.users as users
where not exists (
  select 1
  from public.profiles as profiles
  where profiles.id = users.id
);

update public.profiles
set
  onboarding_completed_at = coalesce(onboarding_completed_at, created_at, now()),
  updated_at = coalesce(updated_at, created_at, now());

create table public.courses (
  id text primary key,
  status text not null default 'draft'
    check (status in ('draft', 'published', 'archived')),
  enrollment_mode text not null default 'closed'
    check (enrollment_mode in ('admin', 'open', 'closed', 'paid', 'application')),
  content_key text not null unique,
  content_version text not null,
  sort_order integer not null default 0 check (sort_order >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint courses_id_not_blank check (btrim(id) <> ''),
  constraint courses_content_key_not_blank check (btrim(content_key) <> ''),
  constraint courses_content_version_not_blank check (btrim(content_version) <> '')
);

comment on table public.courses is
  'Course publishing and enrollment configuration. Lesson bodies remain typed repository content.';
comment on column public.courses.enrollment_mode is
  'paid and application are reserved values and have no enrollment implementation in this phase.';

insert into public.courses (
  id,
  status,
  enrollment_mode,
  content_key,
  content_version,
  sort_order
)
values (
  'ai-creator-bootcamp',
  'published',
  'admin',
  'ai-creator-bootcamp',
  '1.0.0',
  10
)
on conflict (id) do nothing;

-- Preserve unexpected historical course identifiers instead of rejecting or deleting their state.
-- They remain inaccessible until an operator registers matching typed content and publishes them.
with existing_course_ids as (
  select course_id from public.enrollments
  union
  select course_id from public.lesson_progress
  union
  select course_id from public.submissions
),
missing_courses as (
  select
    existing_course_ids.course_id,
    row_number() over (order by existing_course_ids.course_id) as legacy_order
  from existing_course_ids
  where existing_course_ids.course_id <> 'ai-creator-bootcamp'
)
insert into public.courses (
  id,
  status,
  enrollment_mode,
  content_key,
  content_version,
  sort_order
)
select
  course_id,
  'draft',
  'closed',
  course_id,
  'legacy',
  1000 + legacy_order
from missing_courses
on conflict (id) do nothing;

alter table public.enrollments
  add column if not exists enrollment_source text,
  add column if not exists enrolled_by uuid,
  add column if not exists completed_at timestamptz,
  add column if not exists created_at timestamptz,
  add column if not exists updated_at timestamptz;

update public.enrollments
set
  enrollment_source = coalesce(enrollment_source, 'admin'),
  created_at = coalesce(created_at, enrolled_at, now()),
  updated_at = coalesce(updated_at, enrolled_at, now());

alter table public.enrollments
  alter column enrollment_source set default 'admin',
  alter column enrollment_source set not null,
  alter column created_at set default now(),
  alter column created_at set not null,
  alter column updated_at set default now(),
  alter column updated_at set not null;

alter table public.enrollments drop constraint if exists enrollments_status_check;
alter table public.enrollments
  add constraint enrollments_status_check
  check (status in ('active', 'inactive', 'completed')) not valid;
alter table public.enrollments validate constraint enrollments_status_check;

alter table public.enrollments drop constraint if exists enrollments_enrollment_source_check;
alter table public.enrollments
  add constraint enrollments_enrollment_source_check
  check (enrollment_source in ('admin', 'self')) not valid;
alter table public.enrollments validate constraint enrollments_enrollment_source_check;

alter table public.enrollments
  add constraint enrollments_enrolled_by_fkey
  foreign key (enrolled_by) references public.profiles (id) on delete set null not valid;
alter table public.enrollments validate constraint enrollments_enrolled_by_fkey;

alter table public.enrollments
  add constraint enrollments_course_id_fkey
  foreign key (course_id) references public.courses (id) on update cascade on delete restrict not valid;
alter table public.enrollments validate constraint enrollments_course_id_fkey;

alter table public.lesson_progress
  add constraint lesson_progress_course_id_fkey
  foreign key (course_id) references public.courses (id) on update cascade on delete restrict not valid;
alter table public.lesson_progress validate constraint lesson_progress_course_id_fkey;

alter table public.submissions
  add constraint submissions_course_id_fkey
  foreign key (course_id) references public.courses (id) on update cascade on delete restrict not valid;
alter table public.submissions validate constraint submissions_course_id_fkey;

create index enrollments_course_status_idx
on public.enrollments (course_id, status);

create index enrollments_status_user_idx
on public.enrollments (status, user_id);

create index lesson_progress_course_user_idx
on public.lesson_progress (course_id, user_id);

create index submissions_course_status_idx
on public.submissions (course_id, status);

create table public.admin_audit_log (
  id bigint generated always as identity primary key,
  actor_id uuid references public.profiles (id) on delete set null,
  action text not null,
  target_type text not null,
  target_id text,
  course_id text references public.courses (id) on update cascade on delete set null,
  user_id uuid references public.profiles (id) on delete set null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  constraint admin_audit_log_action_not_blank check (btrim(action) <> ''),
  constraint admin_audit_log_target_type_not_blank check (btrim(target_type) <> ''),
  constraint admin_audit_log_metadata_object check (jsonb_typeof(metadata) = 'object')
);

comment on table public.admin_audit_log is
  'Append-only audit events for privileged changes; metadata is server-constructed and contains no secrets.';

create index admin_audit_log_created_at_idx
on public.admin_audit_log (created_at desc);

create index admin_audit_log_user_created_at_idx
on public.admin_audit_log (user_id, created_at desc);

create index admin_audit_log_course_created_at_idx
on public.admin_audit_log (course_id, created_at desc);

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function private.set_updated_at();

create trigger courses_set_updated_at
before update on public.courses
for each row execute function private.set_updated_at();

create trigger enrollments_set_updated_at
before update on public.enrollments
for each row execute function private.set_updated_at();

create or replace function private.is_active_account(target_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = target_user_id
      and account_status = 'active'
  );
$$;

create or replace function private.is_admin(target_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = target_user_id
      and role = 'admin'
      and account_status = 'active'
  );
$$;

create or replace function private.is_instructor(target_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = target_user_id
      and role = 'instructor'
      and account_status = 'active'
  );
$$;

create or replace function private.is_active_enrollment(
  target_user_id uuid,
  target_course_id text
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.enrollments
    join public.profiles on profiles.id = enrollments.user_id
    join public.courses on courses.id = enrollments.course_id
    where enrollments.user_id = target_user_id
      and enrollments.course_id = target_course_id
      and enrollments.status = 'active'
      and profiles.account_status = 'active'
      and courses.status = 'published'
  );
$$;

create or replace function private.has_course_access(
  target_user_id uuid,
  target_course_id text
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.enrollments
    join public.profiles on profiles.id = enrollments.user_id
    join public.courses on courses.id = enrollments.course_id
    where enrollments.user_id = target_user_id
      and enrollments.course_id = target_course_id
      and enrollments.status in ('active', 'completed')
      and profiles.account_status = 'active'
      and courses.status = 'published'
  );
$$;

create or replace function private.require_active_admin()
returns uuid
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  actor_id uuid := auth.uid();
begin
  if actor_id is null or not private.is_admin(actor_id) then
    raise insufficient_privilege using message = 'active administrator access is required';
  end if;

  return actor_id;
end;
$$;

create or replace function private.write_admin_audit(
  target_actor_id uuid,
  target_action text,
  target_target_type text,
  target_target_id text default null,
  target_course_id text default null,
  target_user_id uuid default null,
  target_metadata jsonb default '{}'::jsonb
)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  audit_id bigint;
begin
  insert into public.admin_audit_log (
    actor_id,
    action,
    target_type,
    target_id,
    course_id,
    user_id,
    metadata
  )
  values (
    target_actor_id,
    target_action,
    target_target_type,
    target_target_id,
    target_course_id,
    target_user_id,
    coalesce(target_metadata, '{}'::jsonb)
  )
  returning id into audit_id;

  return audit_id;
end;
$$;

revoke all on function private.is_active_account(uuid) from public, anon, authenticated;
revoke all on function private.is_admin(uuid) from public, anon, authenticated;
revoke all on function private.is_instructor(uuid) from public, anon, authenticated;
revoke all on function private.is_active_enrollment(uuid, text) from public, anon, authenticated;
revoke all on function private.has_course_access(uuid, text) from public, anon, authenticated;
revoke all on function private.require_active_admin() from public, anon, authenticated;
revoke all on function private.write_admin_audit(uuid, text, text, text, text, uuid, jsonb)
from public, anon, authenticated, service_role;

grant execute on function private.is_active_account(uuid) to authenticated;
grant execute on function private.is_admin(uuid) to authenticated;
grant execute on function private.is_instructor(uuid) to authenticated;
grant execute on function private.is_active_enrollment(uuid, text) to authenticated;
grant execute on function private.has_course_access(uuid, text) to authenticated;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (
    id,
    full_name,
    role,
    account_status,
    onboarding_completed_at,
    created_at,
    updated_at
  )
  values (
    new.id,
    coalesce(
      nullif(btrim(new.raw_user_meta_data ->> 'full_name'), ''),
      split_part(coalesce(new.email, ''), '@', 1)
    ),
    'student',
    'active',
    null,
    coalesce(new.created_at, now()),
    coalesce(new.updated_at, new.created_at, now())
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

revoke all on function public.handle_new_user() from public, anon, authenticated, service_role;

create or replace function public.complete_onboarding(target_full_name text)
returns public.profiles
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller_id uuid := auth.uid();
  normalized_full_name text := btrim(coalesce(target_full_name, ''));
  profile public.profiles;
begin
  if caller_id is null then
    raise insufficient_privilege using message = 'authentication is required';
  end if;

  if char_length(normalized_full_name) < 1 or char_length(normalized_full_name) > 100 then
    raise check_violation using message = 'full name must be between 1 and 100 characters';
  end if;

  if not exists (select 1 from auth.users where id = caller_id) then
    raise foreign_key_violation using message = 'authenticated user does not exist';
  end if;

  insert into public.profiles (
    id,
    full_name,
    role,
    account_status,
    onboarding_completed_at
  )
  values (
    caller_id,
    normalized_full_name,
    'student',
    'active',
    now()
  )
  on conflict (id)
  do update set
    full_name = excluded.full_name,
    onboarding_completed_at = coalesce(
      public.profiles.onboarding_completed_at,
      excluded.onboarding_completed_at
    )
  returning * into profile;

  return profile;
end;
$$;

create or replace function public.self_enroll(target_course_id text)
returns public.enrollments
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller_id uuid := auth.uid();
  enrollment public.enrollments;
begin
  if caller_id is null or not private.is_active_account(caller_id) then
    raise insufficient_privilege using message = 'an active authenticated account is required';
  end if;

  if not exists (
    select 1
    from public.courses
    where id = target_course_id
      and status = 'published'
      and enrollment_mode = 'open'
  ) then
    raise insufficient_privilege using message = 'this course is not open for enrollment';
  end if;

  insert into public.enrollments (
    user_id,
    course_id,
    status,
    enrollment_source,
    enrolled_by,
    enrolled_at,
    completed_at
  )
  values (
    caller_id,
    target_course_id,
    'active',
    'self',
    null,
    now(),
    null
  )
  on conflict (user_id, course_id)
  do update set
    status = 'active',
    enrollment_source = 'self',
    enrolled_by = null,
    enrolled_at = case
      when public.enrollments.status = 'active' then public.enrollments.enrolled_at
      else now()
    end,
    completed_at = null
  returning * into enrollment;

  return enrollment;
end;
$$;

create or replace function public.admin_set_user_role(
  target_user_id uuid,
  target_role text
)
returns public.profiles
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor_id uuid := private.require_active_admin();
  profile public.profiles;
begin
  if target_role not in ('student', 'instructor', 'admin') then
    raise check_violation using message = 'invalid user role';
  end if;

  if actor_id = target_user_id then
    raise check_violation using message = 'administrators cannot change their own role';
  end if;

  update public.profiles
  set role = target_role
  where id = target_user_id
    and role is distinct from target_role
  returning * into profile;

  if profile.id is null then
    select * into profile
    from public.profiles
    where id = target_user_id;
  end if;

  if profile.id is null then
    raise no_data_found using message = 'user profile was not found';
  end if;

  return profile;
end;
$$;

create or replace function public.admin_set_account_status(
  target_user_id uuid,
  target_status text
)
returns public.profiles
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor_id uuid := private.require_active_admin();
  profile public.profiles;
begin
  if target_status not in ('active', 'suspended') then
    raise check_violation using message = 'invalid account status';
  end if;

  if actor_id = target_user_id then
    raise check_violation using message = 'administrators cannot change their own account status';
  end if;

  update public.profiles
  set account_status = target_status
  where id = target_user_id
    and account_status is distinct from target_status
  returning * into profile;

  if profile.id is null then
    select * into profile
    from public.profiles
    where id = target_user_id;
  end if;

  if profile.id is null then
    raise no_data_found using message = 'user profile was not found';
  end if;

  return profile;
end;
$$;

create or replace function public.admin_update_course(
  target_course_id text,
  target_status text,
  target_enrollment_mode text,
  target_content_version text,
  target_sort_order integer
)
returns public.courses
language plpgsql
security definer
set search_path = ''
as $$
declare
  course public.courses;
begin
  perform private.require_active_admin();

  if target_status not in ('draft', 'published', 'archived') then
    raise check_violation using message = 'invalid course status';
  end if;

  if target_enrollment_mode not in ('admin', 'open', 'closed', 'paid', 'application') then
    raise check_violation using message = 'invalid enrollment mode';
  end if;

  if btrim(coalesce(target_content_version, '')) = '' then
    raise check_violation using message = 'content version is required';
  end if;

  if target_sort_order is null or target_sort_order < 0 then
    raise check_violation using message = 'sort order must be zero or greater';
  end if;

  update public.courses
  set
    status = target_status,
    enrollment_mode = target_enrollment_mode,
    content_version = btrim(target_content_version),
    sort_order = target_sort_order
  where id = target_course_id
    and (
      status is distinct from target_status
      or enrollment_mode is distinct from target_enrollment_mode
      or content_version is distinct from btrim(target_content_version)
      or sort_order is distinct from target_sort_order
    )
  returning * into course;

  if course.id is null then
    select * into course
    from public.courses
    where id = target_course_id;
  end if;

  if course.id is null then
    raise no_data_found using message = 'course was not found';
  end if;

  return course;
end;
$$;

create or replace function public.admin_upsert_enrollment(
  target_user_id uuid,
  target_course_id text,
  target_status text
)
returns public.enrollments
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor_id uuid := private.require_active_admin();
  enrollment public.enrollments;
begin
  if target_status not in ('active', 'inactive', 'completed') then
    raise check_violation using message = 'invalid enrollment status';
  end if;

  if not exists (select 1 from public.profiles where id = target_user_id) then
    raise foreign_key_violation using message = 'user profile was not found';
  end if;

  if not exists (select 1 from public.courses where id = target_course_id) then
    raise foreign_key_violation using message = 'course was not found';
  end if;

  insert into public.enrollments (
    user_id,
    course_id,
    status,
    enrollment_source,
    enrolled_by,
    enrolled_at,
    completed_at
  )
  values (
    target_user_id,
    target_course_id,
    target_status,
    'admin',
    actor_id,
    now(),
    case when target_status = 'completed' then now() else null end
  )
  on conflict (user_id, course_id)
  do update set
    status = excluded.status,
    enrollment_source = 'admin',
    enrolled_by = actor_id,
    enrolled_at = case
      when excluded.status = 'active' and public.enrollments.status <> 'active' then now()
      else public.enrollments.enrolled_at
    end,
    completed_at = case
      when excluded.status = 'completed'
        then coalesce(public.enrollments.completed_at, now())
      else null
    end
  returning * into enrollment;

  return enrollment;
end;
$$;

create or replace function public.admin_bulk_enroll(
  target_user_ids uuid[],
  target_course_id text
)
returns setof public.enrollments
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor_id uuid := private.require_active_admin();
  normalized_user_ids uuid[];
begin
  select array_agg(distinct candidate_id order by candidate_id)
  into normalized_user_ids
  from unnest(coalesce(target_user_ids, '{}'::uuid[])) as candidates(candidate_id)
  where candidate_id is not null;

  if coalesce(cardinality(normalized_user_ids), 0) < 1
    or cardinality(normalized_user_ids) > 500 then
    raise check_violation using message = 'bulk enrollment requires between 1 and 500 users';
  end if;

  if not exists (select 1 from public.courses where id = target_course_id) then
    raise foreign_key_violation using message = 'course was not found';
  end if;

  if (
    select count(*)
    from public.profiles
    where id = any(normalized_user_ids)
  ) <> cardinality(normalized_user_ids) then
    raise foreign_key_violation using message = 'one or more user profiles were not found';
  end if;

  return query
  insert into public.enrollments as current_enrollment (
    user_id,
    course_id,
    status,
    enrollment_source,
    enrolled_by,
    enrolled_at,
    completed_at
  )
  select
    candidate_id,
    target_course_id,
    'active',
    'admin',
    actor_id,
    now(),
    null
  from unnest(normalized_user_ids) as candidates(candidate_id)
  on conflict (user_id, course_id)
  do update set
    status = 'active',
    enrollment_source = 'admin',
    enrolled_by = actor_id,
    enrolled_at = case
      when current_enrollment.status = 'active' then current_enrollment.enrolled_at
      else now()
    end,
    completed_at = null
  returning *;
end;
$$;

create or replace function public.review_submission(
  target_submission_id uuid,
  target_status text,
  target_feedback text
)
returns public.submissions
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor_id uuid := auth.uid();
  submission public.submissions;
begin
  if actor_id is null
    or not (private.is_instructor(actor_id) or private.is_admin(actor_id)) then
    raise insufficient_privilege using message = 'active instructor or administrator access is required';
  end if;

  if target_status not in ('needs_revision', 'approved') then
    raise check_violation using message = 'invalid review status';
  end if;

  if target_status = 'needs_revision' and btrim(coalesce(target_feedback, '')) = '' then
    raise check_violation using message = 'revision feedback is required';
  end if;

  update public.submissions
  set
    status = target_status,
    feedback = nullif(btrim(coalesce(target_feedback, '')), ''),
    reviewed_at = now()
  where id = target_submission_id
  returning * into submission;

  if submission.id is null then
    raise no_data_found using message = 'submission was not found';
  end if;

  return submission;
end;
$$;

create or replace function public.admin_prepare_user_deletion(
  target_user_id uuid,
  target_confirmation text
)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor_id uuid := private.require_active_admin();
begin
  if actor_id = target_user_id then
    raise check_violation using message = 'administrators cannot delete their own account';
  end if;

  if target_confirmation is distinct from ('DELETE ' || target_user_id::text) then
    raise check_violation using message = 'permanent deletion confirmation did not match';
  end if;

  if not exists (select 1 from public.profiles where id = target_user_id) then
    raise no_data_found using message = 'user profile was not found';
  end if;

  return private.write_admin_audit(
    actor_id,
    'user.deletion_requested',
    'user',
    target_user_id::text,
    null,
    target_user_id,
    jsonb_build_object('hard_delete', true)
  );
end;
$$;

create or replace function public.admin_record_user_invitation(target_user_id uuid)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor_id uuid := private.require_active_admin();
begin
  if not exists (select 1 from public.profiles where id = target_user_id) then
    raise no_data_found using message = 'invited user profile was not found';
  end if;

  return private.write_admin_audit(
    actor_id,
    'user.invited',
    'user',
    target_user_id::text,
    null,
    target_user_id,
    '{}'::jsonb
  );
end;
$$;

create or replace function private.bootstrap_first_admin(target_user_id uuid)
returns public.profiles
language plpgsql
security definer
set search_path = ''
as $$
declare
  profile public.profiles;
begin
  if exists (select 1 from public.profiles where role = 'admin') then
    raise check_violation using message = 'an administrator already exists';
  end if;

  update public.profiles
  set
    role = 'admin',
    account_status = 'active'
  where id = target_user_id
  returning * into profile;

  if profile.id is null then
    raise no_data_found using message = 'user profile was not found';
  end if;

  perform private.write_admin_audit(
    target_user_id,
    'role.bootstrap_admin',
    'user',
    target_user_id::text,
    null,
    target_user_id,
    jsonb_build_object('actor_context', 'database_bootstrap')
  );

  return profile;
end;
$$;

revoke all on function public.complete_onboarding(text) from public, anon, authenticated, service_role;
revoke all on function public.self_enroll(text) from public, anon, authenticated, service_role;
revoke all on function public.admin_set_user_role(uuid, text) from public, anon, authenticated, service_role;
revoke all on function public.admin_set_account_status(uuid, text) from public, anon, authenticated, service_role;
revoke all on function public.admin_update_course(text, text, text, text, integer)
from public, anon, authenticated, service_role;
revoke all on function public.admin_upsert_enrollment(uuid, text, text)
from public, anon, authenticated, service_role;
revoke all on function public.admin_bulk_enroll(uuid[], text)
from public, anon, authenticated, service_role;
revoke all on function public.review_submission(uuid, text, text)
from public, anon, authenticated, service_role;
revoke all on function public.admin_prepare_user_deletion(uuid, text)
from public, anon, authenticated, service_role;
revoke all on function public.admin_record_user_invitation(uuid)
from public, anon, authenticated, service_role;
revoke all on function private.bootstrap_first_admin(uuid)
from public, anon, authenticated, service_role;

grant execute on function public.complete_onboarding(text) to authenticated;
grant execute on function public.self_enroll(text) to authenticated;
grant execute on function public.admin_set_user_role(uuid, text) to authenticated;
grant execute on function public.admin_set_account_status(uuid, text) to authenticated;
grant execute on function public.admin_update_course(text, text, text, text, integer) to authenticated;
grant execute on function public.admin_upsert_enrollment(uuid, text, text) to authenticated;
grant execute on function public.admin_bulk_enroll(uuid[], text) to authenticated;
grant execute on function public.review_submission(uuid, text, text) to authenticated;
grant execute on function public.admin_prepare_user_deletion(uuid, text) to authenticated;
grant execute on function public.admin_record_user_invitation(uuid) to authenticated;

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

revoke all on function private.protect_submission_review_fields()
from public, anon, authenticated, service_role;

create or replace function private.audit_profile_privileged_changes()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor_id uuid := auth.uid();
begin
  if actor_id is null or not private.is_admin(actor_id) then
    return new;
  end if;

  if new.role is distinct from old.role then
    perform private.write_admin_audit(
      actor_id,
      'user.role_changed',
      'user',
      new.id::text,
      null,
      new.id,
      jsonb_build_object('from', old.role, 'to', new.role)
    );
  end if;

  if new.account_status is distinct from old.account_status then
    perform private.write_admin_audit(
      actor_id,
      case
        when new.account_status = 'suspended' then 'user.suspended'
        else 'user.reactivated'
      end,
      'user',
      new.id::text,
      null,
      new.id,
      jsonb_build_object('from', old.account_status, 'to', new.account_status)
    );
  end if;

  return new;
end;
$$;

create or replace function private.audit_course_access_changes()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor_id uuid := auth.uid();
begin
  if actor_id is null or not private.is_admin(actor_id) then
    return new;
  end if;

  if new.status is distinct from old.status
    or new.enrollment_mode is distinct from old.enrollment_mode
    or new.content_version is distinct from old.content_version
    or new.sort_order is distinct from old.sort_order then
    perform private.write_admin_audit(
      actor_id,
      'course.access_updated',
      'course',
      new.id,
      new.id,
      null,
      jsonb_build_object(
        'status_from', old.status,
        'status_to', new.status,
        'enrollment_mode_from', old.enrollment_mode,
        'enrollment_mode_to', new.enrollment_mode,
        'content_version_from', old.content_version,
        'content_version_to', new.content_version,
        'sort_order_from', old.sort_order,
        'sort_order_to', new.sort_order
      )
    );
  end if;

  return new;
end;
$$;

create or replace function private.audit_enrollment_changes()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor_id uuid := auth.uid();
  enrollment public.enrollments := new;
begin
  if actor_id is null or not private.is_admin(actor_id) then
    return new;
  end if;

  perform private.write_admin_audit(
    actor_id,
    case when tg_op = 'INSERT' then 'enrollment.created' else 'enrollment.updated' end,
    'enrollment',
    enrollment.user_id::text || ':' || enrollment.course_id,
    enrollment.course_id,
    enrollment.user_id,
    case
      when tg_op = 'INSERT' then
        jsonb_build_object(
          'status', enrollment.status,
          'source', enrollment.enrollment_source
        )
      else
        jsonb_build_object(
          'status_from', old.status,
          'status_to', enrollment.status,
          'source_from', old.enrollment_source,
          'source_to', enrollment.enrollment_source
        )
    end
  );

  return new;
end;
$$;

create or replace function private.audit_submission_review()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor_id uuid := auth.uid();
begin
  if actor_id is null
    or not (private.is_instructor(actor_id) or private.is_admin(actor_id)) then
    return new;
  end if;

  if new.status is distinct from old.status
    or new.feedback is distinct from old.feedback
    or new.reviewed_at is distinct from old.reviewed_at then
    perform private.write_admin_audit(
      actor_id,
      'submission.reviewed',
      'submission',
      new.id::text,
      new.course_id,
      new.user_id,
      jsonb_build_object(
        'status_from', old.status,
        'status_to', new.status,
        'feedback_changed', new.feedback is distinct from old.feedback
      )
    );
  end if;

  return new;
end;
$$;

revoke all on function private.audit_profile_privileged_changes()
from public, anon, authenticated, service_role;
revoke all on function private.audit_course_access_changes()
from public, anon, authenticated, service_role;
revoke all on function private.audit_enrollment_changes()
from public, anon, authenticated, service_role;
revoke all on function private.audit_submission_review()
from public, anon, authenticated, service_role;

create trigger profiles_audit_privileged_changes
after update of role, account_status on public.profiles
for each row execute function private.audit_profile_privileged_changes();

create trigger courses_audit_access_changes
after update of status, enrollment_mode, content_version, sort_order on public.courses
for each row execute function private.audit_course_access_changes();

create trigger enrollments_audit_changes
after insert or update on public.enrollments
for each row execute function private.audit_enrollment_changes();

create trigger submissions_audit_review
after update of status, feedback, reviewed_at on public.submissions
for each row execute function private.audit_submission_review();

-- Atomic progress functions now own the only browser write path to lesson progress.
create or replace function public.complete_lab(
  target_course_id text,
  target_item_id text,
  target_lab_id text
)
returns public.lesson_progress
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller_id uuid := auth.uid();
  progress public.lesson_progress;
begin
  if caller_id is null
    or not private.is_active_enrollment(caller_id, target_course_id) then
    raise insufficient_privilege using message = 'an active course enrollment is required';
  end if;

  if btrim(coalesce(target_item_id, '')) = '' or btrim(coalesce(target_lab_id, '')) = '' then
    raise check_violation using message = 'item and lab identifiers are required';
  end if;

  insert into public.lesson_progress (
    user_id,
    course_id,
    item_id,
    completed_lab_ids
  )
  values (
    caller_id,
    target_course_id,
    target_item_id,
    array[target_lab_id]
  )
  on conflict (user_id, course_id, item_id)
  do update set
    completed_lab_ids = case
      when target_lab_id = any(public.lesson_progress.completed_lab_ids)
        then public.lesson_progress.completed_lab_ids
      else array_append(public.lesson_progress.completed_lab_ids, target_lab_id)
    end
  returning * into progress;

  return progress;
end;
$$;

create or replace function public.complete_lesson(
  target_course_id text,
  target_item_id text
)
returns public.lesson_progress
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller_id uuid := auth.uid();
  progress public.lesson_progress;
begin
  if caller_id is null
    or not private.is_active_enrollment(caller_id, target_course_id) then
    raise insufficient_privilege using message = 'an active course enrollment is required';
  end if;

  if btrim(coalesce(target_item_id, '')) = '' then
    raise check_violation using message = 'item identifier is required';
  end if;

  insert into public.lesson_progress (
    user_id,
    course_id,
    item_id,
    completed_at
  )
  values (
    caller_id,
    target_course_id,
    target_item_id,
    now()
  )
  on conflict (user_id, course_id, item_id)
  do update set completed_at = coalesce(public.lesson_progress.completed_at, now())
  returning * into progress;

  return progress;
end;
$$;

revoke all on function public.complete_lab(text, text, text) from public, anon, authenticated, service_role;
revoke all on function public.complete_lesson(text, text) from public, anon, authenticated, service_role;
grant execute on function public.complete_lab(text, text, text) to authenticated;
grant execute on function public.complete_lesson(text, text) to authenticated;

alter table public.courses enable row level security;
alter table public.admin_audit_log enable row level security;

drop policy if exists "profiles_select_own_or_instructor" on public.profiles;
drop policy if exists "profiles_update_own" on public.profiles;
drop policy if exists "enrollments_select_own" on public.enrollments;
drop policy if exists "lesson_progress_select_own_active" on public.lesson_progress;
drop policy if exists "lesson_progress_insert_own_active" on public.lesson_progress;
drop policy if exists "lesson_progress_update_own_active" on public.lesson_progress;
drop policy if exists "submissions_select_own_active_or_instructor" on public.submissions;
drop policy if exists "submissions_insert_own_active" on public.submissions;
drop policy if exists "submissions_resubmit_own_active" on public.submissions;
drop policy if exists "submissions_review_as_instructor" on public.submissions;

create policy "profiles_select_own_or_active_staff"
on public.profiles
for select
to authenticated
using (
  id = (select auth.uid())
  or private.is_instructor((select auth.uid()))
  or private.is_admin((select auth.uid()))
);

create policy "profiles_update_own_display_fields"
on public.profiles
for update
to authenticated
using (id = (select auth.uid()))
with check (id = (select auth.uid()));

create policy "courses_select_published_or_admin"
on public.courses
for select
to authenticated
using (
  (
    status = 'published'
    and private.is_active_account((select auth.uid()))
  )
  or private.is_admin((select auth.uid()))
);

create policy "enrollments_select_own_active_account_or_admin"
on public.enrollments
for select
to authenticated
using (
  (
    user_id = (select auth.uid())
    and private.is_active_account((select auth.uid()))
  )
  or private.is_admin((select auth.uid()))
);

create policy "lesson_progress_select_own_active_or_admin"
on public.lesson_progress
for select
to authenticated
using (
  (
    user_id = (select auth.uid())
    and private.has_course_access((select auth.uid()), course_id)
  )
  or private.is_admin((select auth.uid()))
);

create policy "lesson_progress_insert_own_active"
on public.lesson_progress
for insert
to authenticated
with check (
  user_id = (select auth.uid())
  and private.is_active_enrollment((select auth.uid()), course_id)
);

create policy "lesson_progress_update_own_active"
on public.lesson_progress
for update
to authenticated
using (
  user_id = (select auth.uid())
  and private.is_active_enrollment((select auth.uid()), course_id)
)
with check (
  user_id = (select auth.uid())
  and private.is_active_enrollment((select auth.uid()), course_id)
);

create policy "submissions_select_own_active_or_staff"
on public.submissions
for select
to authenticated
using (
  (
    user_id = (select auth.uid())
    and private.has_course_access((select auth.uid()), course_id)
  )
  or private.is_instructor((select auth.uid()))
  or private.is_admin((select auth.uid()))
);

create policy "submissions_insert_own_active"
on public.submissions
for insert
to authenticated
with check (
  user_id = (select auth.uid())
  and private.is_active_enrollment((select auth.uid()), course_id)
  and status = 'submitted'
  and feedback is null
  and reviewed_at is null
);

create policy "submissions_resubmit_own_active"
on public.submissions
for update
to authenticated
using (
  user_id = (select auth.uid())
  and private.is_active_enrollment((select auth.uid()), course_id)
  and status = 'needs_revision'
)
with check (
  user_id = (select auth.uid())
  and private.is_active_enrollment((select auth.uid()), course_id)
  and status = 'submitted'
);

create policy "submissions_review_as_active_staff"
on public.submissions
for update
to authenticated
using (
  private.is_instructor((select auth.uid()))
  or private.is_admin((select auth.uid()))
)
with check (
  private.is_instructor((select auth.uid()))
  or private.is_admin((select auth.uid()))
);

create policy "admin_audit_log_select_admin"
on public.admin_audit_log
for select
to authenticated
using (private.is_admin((select auth.uid())));

revoke all on public.profiles,
  public.courses,
  public.enrollments,
  public.lesson_progress,
  public.submissions,
  public.admin_audit_log
from public, anon, authenticated;

grant select on public.profiles to authenticated;
grant update (full_name) on public.profiles to authenticated;

grant select on public.courses to authenticated;
grant select on public.enrollments to authenticated;
grant select on public.lesson_progress to authenticated;

grant select on public.submissions to authenticated;
grant insert (
  user_id,
  course_id,
  assignment_id,
  live_url,
  source_url,
  note,
  status
) on public.submissions to authenticated;
grant update (
  live_url,
  source_url,
  note,
  status,
  feedback,
  reviewed_at
) on public.submissions to authenticated;

grant select on public.admin_audit_log to authenticated;

commit;
