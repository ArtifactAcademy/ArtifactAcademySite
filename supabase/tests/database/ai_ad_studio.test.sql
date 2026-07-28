begin;

select plan(15);

select is(
  (select status from public.courses where id = 'ai-ad-studio'),
  'draft',
  'AI Ad Studio is installed as a draft course'
);

select is(
  (select enrollment_mode from public.courses where id = 'ai-ad-studio'),
  'admin',
  'AI Ad Studio starts with administrator enrollment'
);

select is(
  (
    select content_key || ':' || content_version
    from public.courses
    where id = 'ai-ad-studio'
  ),
  'ai-ad-studio:0.1.0',
  'the database access row points to the matching typed content version'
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
    '20000000-0000-0000-0000-000000000001',
    'authenticated',
    'authenticated',
    'visual-student@example.com',
    '',
    now(),
    '{"provider":"email","providers":["email"]}',
    '{"full_name":"Visual Student"}',
    now(),
    now()
  ),
  (
    '20000000-0000-0000-0000-000000000002',
    'authenticated',
    'authenticated',
    'preview-admin@example.com',
    '',
    now(),
    '{"provider":"email","providers":["email"]}',
    '{"full_name":"Preview Admin"}',
    now(),
    now()
  ),
  (
    '20000000-0000-0000-0000-000000000003',
    'authenticated',
    'authenticated',
    'visual-instructor@example.com',
    '',
    now(),
    '{"provider":"email","providers":["email"]}',
    '{"full_name":"Visual Instructor"}',
    now(),
    now()
  );

select lives_ok(
  $$ select private.bootstrap_first_admin('20000000-0000-0000-0000-000000000002') $$,
  'the test administrator is established through the trusted bootstrap'
);

update public.profiles
set role = 'instructor'
where id = '20000000-0000-0000-0000-000000000003';

insert into public.enrollments (
  user_id,
  course_id,
  status,
  enrollment_source,
  enrolled_by
)
values
  (
    '20000000-0000-0000-0000-000000000001',
    'ai-creator-bootcamp',
    'active',
    'admin',
    '20000000-0000-0000-0000-000000000002'
  ),
  (
    '20000000-0000-0000-0000-000000000001',
    'ai-ad-studio',
    'active',
    'admin',
    '20000000-0000-0000-0000-000000000002'
  );

set local role authenticated;
select set_config('request.jwt.claim.sub', '20000000-0000-0000-0000-000000000001', true);

select is(
  (select count(*) from public.courses where id = 'ai-ad-studio'),
  0::bigint,
  'an ordinary student cannot see the draft course record'
);

select throws_ok(
  $$ select public.complete_lesson('ai-ad-studio', 'forged-preview-progress') $$,
  '42501',
  'an active course enrollment is required',
  'a historical draft-course enrollment cannot write progress'
);

select throws_ok(
  $$
    insert into public.submissions (
      user_id,
      course_id,
      assignment_id,
      image_url,
      note
    )
    values (
      auth.uid(),
      'ai-ad-studio',
      'forged-preview-submission',
      'https://example.com/forged.png',
      'A preview must not submit this.'
    )
  $$,
  '42501',
  'new row violates row-level security policy for table "submissions"',
  'a historical draft-course enrollment cannot create a submission'
);

select lives_ok(
  $$
    insert into public.submissions (
      user_id,
      course_id,
      assignment_id,
      image_url,
      video_url
    )
    values (
      auth.uid(),
      'ai-creator-bootcamp',
      'visual-external-artifact',
      'https://example.com/product-world.png',
      'https://example.com/product-launch.mp4'
    )
  $$,
  'an enrolled student can submit externally hosted image and video deliverables without legacy URLs'
);

select is(
  (
    select image_url
    from public.submissions
    where assignment_id = 'visual-external-artifact'
  ),
  'https://example.com/product-world.png',
  'the image deliverable URL persists'
);

select is(
  (
    select video_url
    from public.submissions
    where assignment_id = 'visual-external-artifact'
  ),
  'https://example.com/product-launch.mp4',
  'the video deliverable URL persists'
);

select ok(
  (
    select live_url is null and source_url is null
    from public.submissions
    where assignment_id = 'visual-external-artifact'
  ),
  'legacy live and source URLs are optional for a visual submission'
);

select lives_ok(
  $$
    insert into public.submissions (
      user_id,
      course_id,
      assignment_id,
      note
    )
    values (
      auth.uid(),
      'ai-creator-bootcamp',
      'notes-only-artifact',
      'The externally shared work is described in this review note.'
    )
  $$,
  'a notes-only deliverable is supported when an assignment permits it'
);

reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub', '20000000-0000-0000-0000-000000000003', true);

select throws_ok(
  $$
    update public.submissions
    set image_url = 'https://example.com/reviewer-replacement.png'
    where assignment_id = 'visual-external-artifact'
  $$,
  '42501',
  'reviewers may only change review status, feedback, and review time',
  'a reviewer cannot replace a student external deliverable'
);

reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub', '20000000-0000-0000-0000-000000000002', true);

select is(
  (select count(*) from public.courses where id = 'ai-ad-studio' and status = 'draft'),
  1::bigint,
  'an active administrator can inspect the draft course access record'
);

select is(
  (
    select project_url
    from public.submissions
    where assignment_id = 'visual-external-artifact'
  ),
  null::text,
  'project URLs remain independently optional'
);

select * from finish();
rollback;
