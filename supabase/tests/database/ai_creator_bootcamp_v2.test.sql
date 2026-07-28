begin;

select plan(16);

select is(
  (select status from public.courses where id = 'ai-creator-bootcamp-v2'),
  'draft',
  'AI Creator Bootcamp 2.0 is installed as a draft course'
);

select is(
  (select enrollment_mode from public.courses where id = 'ai-creator-bootcamp-v2'),
  'admin',
  'AI Creator Bootcamp 2.0 uses administrator enrollment'
);

select is(
  (
    select content_key || ':' || content_version
    from public.courses
    where id = 'ai-creator-bootcamp-v2'
  ),
  'ai-creator-bootcamp-v2:2.0.0',
  'the successor access row matches typed content version 2.0.0'
);

select is(
  (
    select status || ':' || enrollment_mode || ':' || content_key || ':' || content_version
    from public.courses
    where id = 'ai-creator-bootcamp'
  ),
  'published:admin:ai-creator-bootcamp:1.0.0',
  'the original course access record remains unchanged'
);

select is(
  (
    select
      (select count(*) from public.enrollments where course_id = 'ai-creator-bootcamp-v2')
      + (select count(*) from public.lesson_progress where course_id = 'ai-creator-bootcamp-v2')
      + (select count(*) from public.submissions where course_id = 'ai-creator-bootcamp-v2')
  ),
  0::bigint,
  'the successor migration copies no enrollment, progress, or submission state'
);

insert into auth.users (
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at
)
values
  (
    '30000000-0000-0000-0000-000000000001',
    'authenticated',
    'authenticated',
    'history-student@example.com',
    '',
    now(),
    '{"provider":"email","providers":["email"]}',
    '{"full_name":"History Student"}',
    now(),
    now()
  ),
  (
    '30000000-0000-0000-0000-000000000002',
    'authenticated',
    'authenticated',
    'other-student@example.com',
    '',
    now(),
    '{"provider":"email","providers":["email"]}',
    '{"full_name":"Other Student"}',
    now(),
    now()
  ),
  (
    '30000000-0000-0000-0000-000000000100',
    'authenticated',
    'authenticated',
    'v2-admin@example.com',
    '',
    now(),
    '{"provider":"email","providers":["email"]}',
    '{"full_name":"V2 Admin"}',
    now(),
    now()
  );

select lives_ok(
  $$ select private.bootstrap_first_admin('30000000-0000-0000-0000-000000000100') $$,
  'the test administrator is established through the trusted bootstrap'
);

insert into public.enrollments (
  user_id,
  course_id,
  status,
  enrollment_source,
  enrolled_by
)
values
  (
    '30000000-0000-0000-0000-000000000001',
    'ai-creator-bootcamp',
    'active',
    'admin',
    '30000000-0000-0000-0000-000000000100'
  ),
  (
    '30000000-0000-0000-0000-000000000001',
    'ai-creator-bootcamp-v2',
    'active',
    'admin',
    '30000000-0000-0000-0000-000000000100'
  );

insert into public.lesson_progress (
  user_id,
  course_id,
  item_id,
  completed_lab_ids,
  completed_at
)
values (
  '30000000-0000-0000-0000-000000000001',
  'ai-creator-bootcamp',
  'context-window-packing',
  array['packing-lab'],
  now()
);

insert into public.submissions (
  user_id,
  course_id,
  assignment_id,
  project_url,
  source_url,
  note
)
values (
  '30000000-0000-0000-0000-000000000001',
  'ai-creator-bootcamp',
  'foundations-artifact',
  'https://example.com/original-project',
  'https://github.com/example/original-project',
  'Original course history.'
);

set local role authenticated;
select set_config('request.jwt.claim.sub', '30000000-0000-0000-0000-000000000001', true);

select is(
  (select count(*) from public.courses where id = 'ai-creator-bootcamp-v2'),
  0::bigint,
  'an ordinary student cannot read the draft successor course record'
);

select is(
  (select count(*) from public.courses where id = 'ai-creator-bootcamp'),
  1::bigint,
  'the student can still read the published original course record'
);

select is(
  (select count(*) from public.lesson_progress where course_id = 'ai-creator-bootcamp'),
  1::bigint,
  'the original lesson progress remains readable to its student'
);

select is(
  (select count(*) from public.submissions where course_id = 'ai-creator-bootcamp'),
  1::bigint,
  'the original submission remains readable to its student'
);

select is(
  (select count(*) from public.lesson_progress where course_id = 'ai-creator-bootcamp-v2'),
  0::bigint,
  'the successor has no copied lesson progress'
);

select is(
  (select count(*) from public.submissions where course_id = 'ai-creator-bootcamp-v2'),
  0::bigint,
  'the successor has no copied submissions'
);

select throws_ok(
  $$ select public.complete_lesson('ai-creator-bootcamp-v2', 'ai-creator-bootcamp-v2-session-01-lesson-01') $$,
  '42501',
  'an active course enrollment is required',
  'an accidental draft enrollment cannot create successor progress'
);

select throws_ok(
  $policy$
    insert into public.submissions (
      user_id,
      course_id,
      assignment_id,
      project_url,
      note
    )
    values (
      auth.uid(),
      'ai-creator-bootcamp-v2',
      'ai-creator-bootcamp-v2-session-01-artifact',
      'https://example.com/forged-v2',
      'Draft preview must remain read-only.'
    )
  $policy$,
  '42501',
  'new row violates row-level security policy for table "submissions"',
  'an accidental draft enrollment cannot create a successor submission'
);

reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub', '30000000-0000-0000-0000-000000000002', true);

select is(
  (select count(*) from public.lesson_progress where course_id = 'ai-creator-bootcamp'),
  0::bigint,
  'another student cannot read original-course progress'
);

select is(
  (select count(*) from public.submissions where course_id = 'ai-creator-bootcamp'),
  0::bigint,
  'another student cannot read original-course submissions'
);

select * from finish();
rollback;

