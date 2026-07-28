# Artifact Academy architecture

## Production phase

Artifact Academy is a client-rendered Vite SPA with three deliberately separate surfaces: warm public marketing/authentication, a multi-course student application, and a route-lazy administrator console. The focused learning workspace remains its own shell rather than becoming a dashboard.

React Router owns URL state and access boundaries. Typed repository modules own lesson content. Service interfaces own application operations. Supabase Auth and Postgres own identity and student state, while RLS is the final authorization boundary.

```text
src/
  content/
    types.ts                         discriminated lesson and course types
    course-registry.ts               database course ID to typed content/presentation mapping
    ai-creator-bootcamp/             course and eight session modules
  components/
    auth/                            session, password, recovery, OTP fallback, and route guards
    marketing/                       public editorial sections and waitlist
    ui/                              reusable design-system primitives
    academy/                         student home and learning-domain patterns
    admin/                           role-aware operational patterns
    layout/                          student, learning, and admin shells
    learning-blocks/                 typed lesson renderer
    labs/                            deterministic local interactive labs
  lib/
    services/                        application-domain interfaces and mapped types
    supabase/                        production clients, repositories, and record mapping
    testing/                         build-time-only UI test adapters
  pages/                             route-level composition and access states
supabase/
  migrations/                        additive schema, functions, grants, and RLS policies
  functions/join-waitlist/           public insert-only acquisition boundary
  functions/admin-users/             authenticated Auth Admin API boundary
  tests/database/                    pgTAP authorization tests
  seed.sql                           non-content local test seed entrypoint
```

## Route map and guards

Public routes render without initializing protected repositories wherever possible:

- `/` — marketing and waitlist
- `/register` — password registration and email-confirmation handoff
- `/login` — password login, optional Google OAuth, and email-code fallback
- `/forgot-password` — neutral recovery request
- `/reset-password` — recovery-session password update
- `/privacy` and `/terms` — legal notices

Authenticated student routes:

- `/app` — multi-course home
- `/app/courses/:courseId` — course summary and continuation
- `/app/profile` — profile/onboarding
- `/learn/:courseId` — focused course entry and current-item resolution
- `/learn/:courseId/:itemId` — lesson or assignment

Operational routes are lazy-loaded behind authentication and database-controlled role checks:

- `/admin`
- `/admin/users`
- `/admin/courses`
- `/admin/courses/:courseId`
- `/admin/courses/:courseId/preview/:itemId?`
- `/admin/enrollments`
- `/admin/submissions`

All routes in this tree require an active administrator except `/admin/submissions`, which also admits an active instructor through a review-only shell. Instructor submission reads use RLS-visible profile names and never call the Auth Admin API; email-backed user administration remains administrator-only.

Reusable guards compose rather than duplicating policy logic:

1. the authenticated guard restores a session or preserves the requested destination and sends the user to `/login`;
2. the onboarding guard requires the profile information needed by the application;
3. the enrollment guard requires an active account, a published registered course, and an active enrollment;
4. the administrator guard requires an active profile with the `admin` role, while the narrow submissions boundary also accepts an active `instructor`;
5. suspended and forbidden states explain why access stopped without leaking protected records.

The course preview route is administrator-only and loads registered typed content without an enrollment context. It renders learning blocks in an explicit read-only state and never calls progress, lab-completion, or submission repository methods. Preview therefore does not change a draft course status and cannot create student learning state.

Legacy one-segment `/learn/:lessonId` links conflict syntactically with the new course entry route. The route resolver first treats a segment as a registered course ID, then maps known legacy item IDs to their owning course and canonical two-segment URL. Unknown values fail closed.

## Dependency boundaries

Pages and components depend on mapped application types, never raw Supabase response shapes, table names, or RLS details.

- `AuthService` owns session restoration, password registration/login/update/reset, email-code fallback, Google OAuth initiation, callback exchange, and sign-out.
- `CourseRepository` owns published access-configuration reads, enrolled-course summaries, open-course discovery, and the narrow self-enrollment operation.
- `LearningRepository` owns progress, lab completion, lesson completion, submissions, and mapped review state.
- `AdminRepository` owns administrator course/enrollment mutations, audit reads, and calls to the `admin-users` server boundary.
- `WaitlistService` owns the public waitlist Edge Function request.

Raw database records remain inside `src/lib/supabase`, where they are converted to domain types. Components never instantiate or import a Supabase client. Production adapters load inside auth/protected boundaries, so `/`, `/privacy`, and `/terms` keep the existing configuration-safe behavior. The admin route tree is a separate lazy chunk so public and student bundles do not eagerly include administrative code.

The in-memory UI adapter is selected only by `vite build --mode test`, is removed from production output, and cannot be enabled through runtime browser input.

## Authentication and profile lifecycle

The browser uses only `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, and the public `VITE_GOOGLE_AUTH_ENABLED` build flag. Google client secrets never enter browser or Cloudflare build configuration.

Registration and login differ intentionally:

- `/register` calls Supabase password sign-up, carries only safe display metadata such as `full_name`, preserves production email confirmation, and never accepts a role, status, or enrollment from browser input;
- `/login` uses password sign-in by default, restores a validated internal destination, and retains a six-digit email-code path with account creation disabled;
- `/forgot-password` requests Supabase recovery email with a neutral response, while `/reset-password` exchanges the PKCE callback, updates the authenticated user’s password, clears callback parameters, and signs out to a clean login;
- `/app/profile` lets any authenticated account set or change its password, including an existing email-code-only account, without changing its Auth user ID or application records;
- Google OAuth is hidden unless its public build flag is true, requests only `openid email profile`, and returns through the same callback boundary with a validated internal destination;
- existing sessions remain valid, and callback/verification behavior stays behind a dedicated auth boundary instead of being mixed into marketing layout.

Supabase providers, email templates, password policy, Site URL, and redirect allow-list are separate hosted Auth configuration surfaces. Database migrations and Edge Function deployment do not publish them. Production keeps email confirmation enabled; Magic Link supports the six-digit fallback, while confirmation, recovery, and invitation messages remain link-based. A blanket config push is unsafe while local development URLs remain in `supabase/config.toml`; the exact production values are recorded in `docs/production-runbook.md`.

The `auth.users` trigger always creates a `student`, `active` profile. It never derives `role` or `account_status` from registration metadata. Profiles support `student`, `instructor`, and `admin` roles; `active` and `suspended` account states; onboarding completion; and timestamps. Students may update only permitted self-service display/onboarding fields.

## Course content and access configuration

The `courses` table contains access and publishing configuration only: stable ID, `draft`/`published`/`archived` status, `admin`/`open`/`closed` enrollment mode, content key/version, ordering, and timestamps. The original row is `ai-creator-bootcamp`, published with administrator enrollment and content version `1.0.0`. A read-only production audit found student history on that identity, so the approved `2.0.0` curriculum is an independent `ai-creator-bootcamp-v2` row that remains draft with administrator enrollment.

The typed `courseRegistry` uses the same course ID as its key. Registry entries own title, short description, visual treatment, route metadata, and a typed content loader. A database row without a registry entry can be managed operationally but cannot expose missing lesson content; a registry entry without permitted database access is not enrollable or learnable. A shared course-access decision combines database status, enrollment, role, progress, and validated registry/item routes. Cards, details, curriculum actions, and the learning guard consume that decision so draft or archived status cannot produce a student learning action.

Lesson bodies remain in Git. The original AI Creator Bootcamp keeps exactly eight sessions, two lessons and one artifact assignment per session, including every existing stable item and lab block ID so progress and submissions remain valid. AI Creator Bootcamp 2.0 has its own eight typed session modules and independent item IDs, routes, access row, progress, and submissions. The two versions reuse the shared deterministic Context Window Packing Lab configuration without sharing a persisted block ID. There is no lesson CMS.

AI Ad Studio is registered as `ai-ad-studio` with a draft/admin-enrollment database row and typed curriculum version `0.2.0`. Its eight populated session modules each contain two lessons and one artifact assignment with stable IDs. Administrators may inspect the complete curriculum and configured external submission fields through the read-only preview without exposing the draft course to students or creating learning state.

## Enrollment and learning state

An authenticated user can have zero, one, or many enrollment rows. Each row records user, course, `active`/`inactive`/`completed` status, `admin`/`self` source, enrolling actor when applicable, enrollment/completion dates, and timestamps.

Browser clients cannot insert arbitrary enrollments. `public.self_enroll(course_id)` succeeds only when the caller is authenticated, the profile is active, the course is published, and its enrollment mode is `open`. Administrator changes use independently authorized RPCs or server operations. Paid and application modes are reserved architectural extensions only; neither is implemented.

The learning sequence is derived from typed course content plus persisted completion IDs. Required labs gate lesson completion; approved submissions gate artifact completion. Enrollment and active-account checks are repeated in database policies/functions, so a manipulated route or browser request cannot bypass access.

## Persistence, RLS, and trusted operations

The public schema includes:

- `profiles`
- `courses`
- `enrollments`
- `lesson_progress`
- `submissions`
- `interest_signups`
- `admin_audit_log`

Submissions reference externally hosted work. Optional image, video, project, and source URLs plus notes support visual and notes-only assignments; the legacy live URL remains mapped to the project URL for compatibility. At least one deliverable or note is required. Artifact Academy does not create storage buckets or accept file uploads in this phase.

RLS remains enabled on every exposed table. Grants, policies, security-definer helpers, and mutation triggers enforce these invariants:

- anonymous clients cannot read profiles, courses requiring protected access, enrollments, progress, submissions, or audit records;
- students see only their own profile, enrollments, progress, and submissions;
- active users may read the published course configuration required for discovery and routing;
- learning writes require an active account and active course enrollment;
- suspended users lose learning access and cannot self-enroll;
- students cannot assign roles/status, approve submissions, write instructor feedback, or create arbitrary enrollments;
- instructors retain controlled submission-review access without gaining administrator operations;
- active administrators may inspect and manage the operational records required by the console;
- privileged changes create an `admin_audit_log` row containing actor, action, target identifiers, timestamp, and safe metadata—never secrets or OTPs.

Trusted private helpers include `private.is_active_account`, `private.is_admin`, `private.is_instructor`, and `private.is_active_enrollment`. Narrow public RPCs cover onboarding, open-course self-enrollment, administrator role/account/course/enrollment changes, bulk enrollment, and submission review. Their authorization is database-controlled, not based on client claims.

The one-time `private.bootstrap_first_admin(uuid)` procedure is callable only through a privileged SQL connection and only while no administrator exists. No owner email or identifier is committed or shipped to the browser.

## Auth Admin API boundary

Operations requiring `supabase.auth.admin` live only in the `admin-users` Edge Function. The function:

1. accepts an authenticated request and validates the bearer JWT with a normal user-context client;
2. loads the caller’s database-controlled profile and confirms it is active and `admin`;
3. only then initializes/uses the service-role client;
4. provides bounded, paginated user listing/search, invitations, authentication suspension/reactivation, and explicit danger-zone deletion;
5. returns mapped safe fields and never returns credentials, service keys, or OTP values.

Invitations use `/login` as their callback boundary. The function defaults to the canonical production origin and accepts an optional server-only `PUBLIC_SITE_URL` override for intentional non-production deployments; this value is never a `VITE_` variable.

Permanent deletion is not a normal account-status operation and requires explicit confirmation. Suspension/deactivation is preferred.

## Deployment and validation

The verified frontend target is the existing Cloudflare Workers Static Assets service `artifact-academy-site`, serving `https://theartifactacademy.com`. `wrangler.jsonc` deploys `dist` and provides SPA fallback through `not_found_handling: single-page-application`. The repository does not use Cloudflare Pages; do not create a Pages project, change DNS, or migrate the domain.

The production Supabase target is `Artifact Academy Production` (`afqpnopdluqibdpsvxel`, `us-west-1`). Production database changes are additive migrations only. Before applying them, print the target, list migration history, run a linked dry-run, and require a clean fully validated tree. Never reset or seed production.

Pull requests run application lint/build, UI/public/function tests, and local Supabase database lint, pgTAP tests, and a clean reset. The manual `Deploy Supabase production` workflow uses the protected GitHub `production` Environment, confirms the exact project ref, dry-runs before pushing, deploys all Edge Functions, and verifies the resulting remote state.
