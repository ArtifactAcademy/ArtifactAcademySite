begin;

-- Production history exists on ai-creator-bootcamp. Install the approved 2.0.0
-- curriculum as an independent draft access record; typed content remains in Git.
insert into public.courses (
  id,
  status,
  enrollment_mode,
  content_key,
  content_version,
  sort_order
)
values (
  'ai-creator-bootcamp-v2',
  'draft',
  'admin',
  'ai-creator-bootcamp-v2',
  '2.0.0',
  15
)
on conflict (id) do update set
  status = excluded.status,
  enrollment_mode = excluded.enrollment_mode,
  content_key = excluded.content_key,
  content_version = excluded.content_version,
  sort_order = excluded.sort_order;

commit;

