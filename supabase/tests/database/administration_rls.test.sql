begin;

select plan(66);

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
    '10000000-0000-0000-0000-000000000001',
    'authenticated',
    'authenticated',
    'student-a@example.com',
    '',
    now(),
    '{"provider":"email","providers":["email"]}',
    '{"full_name":"Student A","role":"admin","account_status":"suspended"}',
    now(),
    now()
  ),
  (
    '10000000-0000-0000-0000-000000000002',
    'authenticated',
    'authenticated',
    'student-b@example.com',
    '',
    now(),
    '{"provider":"email","providers":["email"]}',
    '{"full_name":"Student B"}',
    now(),
    now()
  ),
  (
    '10000000-0000-0000-0000-000000000003',
    'authenticated',
    'authenticated',
    'suspended@example.com',
    '',
    now(),
    '{"provider":"email","providers":["email"]}',
    '{"full_name":"Suspended Student"}',
    now(),
    now()
  ),
  (
    '10000000-0000-0000-0000-000000000004',
    'authenticated',
    'authenticated',
    'instructor@example.com',
    '',
    now(),
    '{"provider":"email","providers":["email"]}',
    '{"full_name":"Instructor"}',
    now(),
    now()
  ),
  (
    '10000000-0000-0000-0000-000000000005',
    'authenticated',
    'authenticated',
    'owner@example.com',
    '',
    now(),
    '{"provider":"email","providers":["email"]}',
    '{"full_name":"Owner"}',
    now(),
    now()
  ),
  (
    '10000000-0000-0000-0000-000000000006',
    'authenticated',
    'authenticated',
    'registered-only@example.com',
    '',
    now(),
    '{"provider":"email","providers":["email"]}',
    '{"full_name":"Registered Only"}',
    now(),
    now()
  );

select is(
  (select full_name from public.profiles where id = '10000000-0000-0000-0000-000000000001'),
  'Student A',
  'open registration creates the display profile'
);

select is(
  (select role from public.profiles where id = '10000000-0000-0000-0000-000000000001'),
  'student',
  'registration metadata cannot create an administrator'
);

select is(
  (select account_status from public.profiles where id = '10000000-0000-0000-0000-000000000001'),
  'active',
  'registration metadata cannot suspend or otherwise control account status'
);

select is(
  (
    select onboarding_completed_at
    from public.profiles
    where id = '10000000-0000-0000-0000-000000000001'
  ),
  null::timestamptz,
  'new registration starts before onboarding completion'
);

select is(
  (
    select count(*)
    from public.enrollments
    where user_id = '10000000-0000-0000-0000-000000000006'
  ),
  0::bigint,
  'account registration does not create a course enrollment'
);

select lives_ok(
  $$ select private.bootstrap_first_admin('10000000-0000-0000-0000-000000000005') $$,
  'the controlled database-only procedure bootstraps the first administrator'
);

select ok(
  not has_function_privilege(
    'authenticated',
    'private.bootstrap_first_admin(uuid)',
    'execute'
  ),
  'browser clients cannot execute the owner bootstrap procedure'
);

select ok(
  not has_function_privilege(
    'service_role',
    'private.bootstrap_first_admin(uuid)',
    'execute'
  ),
  'the generic service role cannot execute the owner bootstrap procedure'
);

update public.profiles
set role = 'instructor'
where id = '10000000-0000-0000-0000-000000000004';

insert into public.courses (
  id,
  status,
  enrollment_mode,
  content_key,
  content_version,
  sort_order
)
values
  ('open-course', 'published', 'open', 'open-course', '1.0.0', 20),
  ('closed-course', 'published', 'closed', 'closed-course', '1.0.0', 30),
  ('draft-open-course', 'draft', 'open', 'draft-open-course', '1.0.0', 40);

insert into public.enrollments (
  user_id,
  course_id,
  status,
  enrollment_source,
  completed_at
)
values
  ('10000000-0000-0000-0000-000000000001', 'ai-creator-bootcamp', 'active', 'admin', null),
  ('10000000-0000-0000-0000-000000000002', 'ai-creator-bootcamp', 'completed', 'admin', now()),
  ('10000000-0000-0000-0000-000000000003', 'open-course', 'active', 'admin', null);

update public.profiles
set account_status = 'suspended'
where id = '10000000-0000-0000-0000-000000000003';

insert into public.lesson_progress (user_id, course_id, item_id, completed_at)
values
  (
    '10000000-0000-0000-0000-000000000001',
    'ai-creator-bootcamp',
    'student-a-lesson',
    now()
  ),
  (
    '10000000-0000-0000-0000-000000000002',
    'ai-creator-bootcamp',
    'student-b-lesson',
    now()
  ),
  (
    '10000000-0000-0000-0000-000000000003',
    'open-course',
    'suspended-lesson',
    now()
  );

insert into public.submissions (
  user_id,
  course_id,
  assignment_id,
  live_url,
  source_url,
  note
)
values
  (
    '10000000-0000-0000-0000-000000000001',
    'ai-creator-bootcamp',
    'student-a-artifact',
    'https://example.com/student-a',
    'https://example.com/student-a-source',
    'Student A submission.'
  ),
  (
    '10000000-0000-0000-0000-000000000002',
    'ai-creator-bootcamp',
    'student-b-artifact',
    'https://example.com/student-b',
    'https://example.com/student-b-source',
    'Student B submission.'
  ),
  (
    '10000000-0000-0000-0000-000000000003',
    'open-course',
    'suspended-artifact',
    'https://example.com/suspended',
    'https://example.com/suspended-source',
    'Suspended submission.'
  );

select ok(
  (select relrowsecurity from pg_class where oid = 'public.courses'::regclass),
  'courses has row level security enabled'
);

select ok(
  (select relrowsecurity from pg_class where oid = 'public.admin_audit_log'::regclass),
  'admin audit log has row level security enabled'
);

set local role authenticated;
select set_config('request.jwt.claim.sub', '10000000-0000-0000-0000-000000000001', true);

select lives_ok(
  $$ select public.complete_onboarding('Student Alpha') $$,
  'an authenticated registration can complete onboarding'
);

select ok(
  (
    select onboarding_completed_at is not null
    from public.profiles
    where id = auth.uid()
  ),
  'onboarding completion stores a timestamp'
);

select is(
  (select role from public.profiles where id = auth.uid()),
  'student',
  'onboarding cannot alter the database-controlled role'
);

select is(
  (select count(*) from public.profiles),
  1::bigint,
  'a student can still read only their own profile'
);

select is(
  (select count(*) from public.enrollments),
  1::bigint,
  'a student initially sees only their own enrollment'
);

select is(
  (select count(*) from public.lesson_progress),
  1::bigint,
  'a student cannot read another student progress'
);

select is(
  (select count(*) from public.submissions),
  1::bigint,
  'a student cannot read another student submission'
);

select is(
  (select count(*) from public.courses),
  3::bigint,
  'an active student sees published course access configuration but not drafts'
);

select throws_ok(
  $$
    insert into public.lesson_progress (user_id, course_id, item_id)
    values (auth.uid(), 'ai-creator-bootcamp', 'forged-progress')
  $$,
  '42501',
  'permission denied for table lesson_progress',
  'students cannot bypass atomic progress functions with a direct write'
);

select throws_ok(
  $$ select public.self_enroll('ai-creator-bootcamp') $$,
  '42501',
  'this course is not open for enrollment',
  'a student cannot self-enroll in an administrator-managed course'
);

select throws_ok(
  $$ select public.self_enroll('closed-course') $$,
  '42501',
  'this course is not open for enrollment',
  'a student cannot self-enroll in a closed course'
);

select throws_ok(
  $$ select public.self_enroll('draft-open-course') $$,
  '42501',
  'this course is not open for enrollment',
  'a student cannot self-enroll in an unpublished open course'
);

select lives_ok(
  $$ select public.self_enroll('open-course') $$,
  'a student can self-enroll in a published open course'
);

select is(
  (
    select enrollment_source
    from public.enrollments
    where user_id = auth.uid() and course_id = 'open-course'
  ),
  'self',
  'self enrollment records its trusted source'
);

select throws_ok(
  $$
    select public.admin_upsert_enrollment(
      '10000000-0000-0000-0000-000000000006',
      'ai-creator-bootcamp',
      'active'
    )
  $$,
  '42501',
  'active administrator access is required',
  'a non-admin cannot perform an administrator enrollment mutation'
);

select throws_ok(
  $$ update public.profiles set role = 'admin' where id = auth.uid() $$,
  '42501',
  'permission denied for table profiles',
  'a student cannot directly promote their profile'
);

select is(
  (select count(*) from public.admin_audit_log),
  0::bigint,
  'a student cannot inspect privileged audit records'
);

reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub', '10000000-0000-0000-0000-000000000003', true);

select is(
  (select count(*) from public.profiles),
  1::bigint,
  'a suspended user can read their own profile for the suspended state'
);

select is(
  (select count(*) from public.enrollments),
  0::bigint,
  'a suspended user cannot read learning enrollments'
);

select is(
  (select count(*) from public.courses),
  0::bigint,
  'a suspended user cannot read course access configuration'
);

select is(
  (select count(*) from public.lesson_progress),
  0::bigint,
  'a suspended user cannot read progress'
);

select is(
  (select count(*) from public.submissions),
  0::bigint,
  'a suspended user cannot read submissions'
);

select throws_ok(
  $$ select public.complete_lesson('open-course', 'suspended-write') $$,
  '42501',
  'an active course enrollment is required',
  'a suspended user cannot write learning progress'
);

select throws_ok(
  $$ select public.self_enroll('open-course') $$,
  '42501',
  'an active authenticated account is required',
  'a suspended user cannot self-enroll'
);

reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub', '10000000-0000-0000-0000-000000000002', true);

select is(
  (select count(*) from public.lesson_progress),
  1::bigint,
  'a completed student retains read-only progress access'
);

select is(
  (select count(*) from public.submissions),
  1::bigint,
  'a completed student retains read-only submission access'
);

select throws_ok(
  $$ select public.complete_lesson('ai-creator-bootcamp', 'completed-write') $$,
  '42501',
  'an active course enrollment is required',
  'a completed student cannot write new progress'
);

reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub', '10000000-0000-0000-0000-000000000004', true);

select is(
  (select count(*) from public.submissions),
  3::bigint,
  'an active instructor retains submission review visibility'
);

select lives_ok(
  $$
    select public.review_submission(
      (
        select id
        from public.submissions
        where assignment_id = 'student-a-artifact'
      ),
      'needs_revision',
      'Please clarify the final step.'
    )
  $$,
  'an active instructor can review a submission through the trusted operation'
);

select throws_ok(
  $$
    select public.admin_upsert_enrollment(
      '10000000-0000-0000-0000-000000000006',
      'ai-creator-bootcamp',
      'active'
    )
  $$,
  '42501',
  'active administrator access is required',
  'an instructor cannot perform administrator mutations'
);

reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub', '10000000-0000-0000-0000-000000000005', true);

select is(
  (select count(*) from public.profiles),
  6::bigint,
  'an active administrator can inspect user profiles'
);

select is(
  (select count(*) from public.courses),
  4::bigint,
  'an active administrator can inspect published and draft courses'
);

select lives_ok(
  $$
    select public.admin_upsert_enrollment(
      '10000000-0000-0000-0000-000000000006',
      'ai-creator-bootcamp',
      'active'
    )
  $$,
  'an administrator can create an enrollment'
);

select is(
  (
    select status
    from public.enrollments
    where user_id = '10000000-0000-0000-0000-000000000006'
      and course_id = 'ai-creator-bootcamp'
  ),
  'active',
  'administrator enrollment persists the requested status'
);

select is(
  (
    select count(*)
    from public.admin_audit_log
    where action = 'enrollment.created'
      and user_id = '10000000-0000-0000-0000-000000000006'
  ),
  1::bigint,
  'administrator enrollment creates an audit row'
);

select lives_ok(
  $$
    select public.admin_record_user_invitation(
      '10000000-0000-0000-0000-000000000006'
    )
  $$,
  'an administrator can record a completed Auth invitation'
);

select is(
  (
    select count(*)
    from public.admin_audit_log
    where action = 'user.invited'
      and user_id = '10000000-0000-0000-0000-000000000006'
  ),
  1::bigint,
  'user invitations create an audit row'
);

select lives_ok(
  $$
    select public.admin_set_user_role(
      '10000000-0000-0000-0000-000000000002',
      'instructor'
    )
  $$,
  'an administrator can change another user role'
);

select is(
  (
    select count(*)
    from public.admin_audit_log
    where action = 'user.role_changed'
      and user_id = '10000000-0000-0000-0000-000000000002'
  ),
  1::bigint,
  'role changes are audited'
);

select lives_ok(
  $$
    select public.admin_set_account_status(
      '10000000-0000-0000-0000-000000000001',
      'suspended'
    )
  $$,
  'an administrator can suspend another user in the database boundary'
);

select is(
  (
    select account_status
    from public.profiles
    where id = '10000000-0000-0000-0000-000000000001'
  ),
  'suspended',
  'the account suspension is persisted'
);

select is(
  (
    select count(*)
    from public.admin_audit_log
    where action = 'user.suspended'
      and user_id = '10000000-0000-0000-0000-000000000001'
  ),
  1::bigint,
  'account suspension is audited'
);

select lives_ok(
  $$
    select public.admin_update_course(
      'ai-creator-bootcamp',
      'published',
      'closed',
      '1.0.1',
      11
    )
  $$,
  'an administrator can update course access configuration without editing content'
);

select is(
  (
    select enrollment_mode || ':' || content_version || ':' || sort_order::text
    from public.courses
    where id = 'ai-creator-bootcamp'
  ),
  'closed:1.0.1:11',
  'course access, version pointer, and ordering are persisted'
);

select is(
  (
    select count(*)
    from public.admin_audit_log
    where action = 'course.access_updated'
      and course_id = 'ai-creator-bootcamp'
  ),
  1::bigint,
  'course access changes are audited'
);

select is(
  (
    select count(*)
    from public.admin_audit_log
    where action = 'submission.reviewed'
      and user_id = '10000000-0000-0000-0000-000000000001'
  ),
  1::bigint,
  'instructor review creates a privileged audit row'
);

select throws_ok(
  $$
    select public.admin_prepare_user_deletion(
      '10000000-0000-0000-0000-000000000002',
      'DELETE'
    )
  $$,
  '23514',
  'permanent deletion confirmation did not match',
  'permanent deletion rejects an inexact danger-zone confirmation'
);

select lives_ok(
  $$
    select public.admin_prepare_user_deletion(
      '10000000-0000-0000-0000-000000000002',
      'DELETE 10000000-0000-0000-0000-000000000002'
    )
  $$,
  'permanent deletion records intent before the Auth Admin mutation'
);

select is(
  (
    select count(*)
    from public.admin_audit_log
    where action = 'user.deletion_requested'
      and target_id = '10000000-0000-0000-0000-000000000002'
  ),
  1::bigint,
  'the pre-delete audit event is present'
);

reset role;
delete from auth.users where id = '10000000-0000-0000-0000-000000000002';

set local role authenticated;
select set_config('request.jwt.claim.sub', '10000000-0000-0000-0000-000000000005', true);

select is(
  (
    select count(*)
    from public.admin_audit_log
    where action = 'user.deletion_requested'
      and target_id = '10000000-0000-0000-0000-000000000002'
      and user_id is null
  ),
  1::bigint,
  'the audit event survives target profile deletion without retaining a dangling foreign key'
);

reset role;
set local role anon;

select throws_ok(
  $$ select * from public.profiles $$,
  '42501',
  'permission denied for table profiles',
  'anonymous clients cannot read profiles'
);

select throws_ok(
  $$ select * from public.courses $$,
  '42501',
  'permission denied for table courses',
  'anonymous clients cannot read course access configuration'
);

select throws_ok(
  $$ select * from public.enrollments $$,
  '42501',
  'permission denied for table enrollments',
  'anonymous clients cannot read enrollments'
);

select throws_ok(
  $$ select * from public.lesson_progress $$,
  '42501',
  'permission denied for table lesson_progress',
  'anonymous clients cannot read progress'
);

select throws_ok(
  $$ select * from public.submissions $$,
  '42501',
  'permission denied for table submissions',
  'anonymous clients cannot read submissions'
);

select throws_ok(
  $$ select * from public.admin_audit_log $$,
  '42501',
  'permission denied for table admin_audit_log',
  'anonymous clients cannot read audit records'
);

select * from finish();
rollback;
