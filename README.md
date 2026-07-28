# Artifact Academy

Artifact Academy is a multi-course learning product built around a focused lesson workspace. Public registration creates an account; course enrollment is a separate access decision. Students can be enrolled in zero, one, or several courses, while administrators manage users, access configuration, enrollments, and review operations through a secured console.

AI Creator Bootcamp remains the flagship course. The original `ai-creator-bootcamp` course stays published at content version `1.0.0` so its student history and stable item IDs remain intact. The approved `2.0.0` curriculum is registered independently as `ai-creator-bootcamp-v2` and remains draft-only with administrator enrollment. Both versions keep eight typed session modules in this repository—Supabase stores access configuration and student state, not curriculum content. AI Ad Studio contains its approved `0.2.0` typed curriculum and also remains a draft, administrator-enrolled course until it is explicitly published.

## Stack

- Vite, React 19, strict TypeScript, React Router, and route-level code splitting
- Tailwind CSS v4 with Artifact Learning OS semantic tokens
- Supabase email/password Auth with email-code fallback, Postgres, Row Level Security, and Edge Functions
- Typed course registry and discriminated lesson-content renderer
- Playwright UI coverage, Deno Edge Function tests, and pgTAP database-policy tests
- Cloudflare Workers Static Assets for the production SPA

## Local development

Requirements are Node `>=22.22.0`, Docker, and the npm dependencies declared in this repository.

```bash
npm install
npx supabase start
cp .env.example .env.local
npm run dev
```

Fill `.env.local` with the local public URL and publishable key from `npx supabase status`:

```text
VITE_SUPABASE_URL
VITE_SUPABASE_PUBLISHABLE_KEY
VITE_GOOGLE_AUTH_ENABLED=false
```

Every `VITE_` value is public browser configuration. Never place a Supabase secret/service-role key or another credential in a `VITE_` variable. `/components` is available only in Vite development mode.

## Route map

Public:

- `/` — marketing entry
- `/register` — password registration, Terms/Privacy acceptance, and email confirmation
- `/login` — email/password login, optional Google OAuth, and email-code fallback
- `/forgot-password` — neutral password-reset request
- `/reset-password` — authenticated recovery-session password update
- `/privacy` and `/terms` — legal notices

Authenticated student application:

- `/app` — restrained multi-course student home
- `/app/courses/:courseId` — course summary and continuation
- `/app/profile` — profile and onboarding details
- `/learn/:courseId` — focused course entry/current-item resolution
- `/learn/:courseId/:itemId` — focused lesson or assignment workspace

Administrator and review application:

- `/admin` — operational overview and recent privileged actions
- `/admin/users` — user search, roles, status, invitations, and enrollment inspection
- `/admin/courses` and `/admin/courses/:courseId` — publishing/access configuration and rosters; never lesson editing
- `/admin/courses/:courseId/preview/:itemId?` — administrator-only, read-only preview of registered typed content
- `/admin/enrollments` — enrollment operations
- `/admin/submissions` — active instructor/admin review workflow; instructors receive review-only navigation

Authentication, onboarding, enrollment, administrator, and staff-review guards protect the appropriate route boundaries. All other `/admin` routes require an active administrator. Suspended accounts render a dedicated suspended state; unauthorized role access renders a forbidden state. Legacy one-segment learning URLs are resolved or redirected when their item identifier can be mapped safely.

## Authentication and enrollment

Email and password are the normal registration and login path:

- registration calls Supabase password sign-up, passes only safe display metadata such as `full_name`, preserves email confirmation, and never accepts roles, account status, or enrollment input;
- login calls Supabase password sign-in and returns the user to the originally requested protected route;
- password reset uses Supabase recovery email and PKCE callback handling at `/reset-password`;
- existing passwordless users can still request and verify a six-digit email code, then create a password from `/app/profile` without changing their user ID or application records;
- the optional Google action is compiled only when `VITE_GOOGLE_AUTH_ENABLED=true` and uses Supabase OAuth with `openid`, `email`, and `profile` identity scopes;
- the database trigger creates only a `student` profile, regardless of browser-supplied metadata.

The hosted Supabase Auth providers, email templates, Site URL, and redirect allow-list are operational configuration, not database migrations. Keep email confirmation enabled in production. The Magic Link template remains the email-code fallback; the Confirm signup and Reset password templates must use their intended link flows. Do not run `supabase config push` blindly: the checked-in config deliberately uses local development URLs. See [docs/production-runbook.md](docs/production-runbook.md) for exact application redirects and Google-provider setup.

An account may have no enrollments. AI Creator Bootcamp initially uses `admin` enrollment. Published courses configured as `open` may be joined only through the narrow `self_enroll(course_id)` RPC; `admin` and `closed` courses cannot be self-enrolled. The schema reserves future enrollment modes without implementing payments or applications.

## Content, services, and persistence

`src/content/course-registry.ts` maps database course IDs to presentation metadata, route metadata, artwork, and typed content loaders. The production-history-preserving original remains under `src/content/ai-creator-bootcamp`; the approved successor lives under `src/content/ai-creator-bootcamp-v2`. Each has exactly two lessons and one artifact assignment in each of eight sessions. The shared Context Window Packing Lab configuration lives under `src/content/shared` while each course retains an independent persisted lab block ID. AI Creator Bootcamp 2.0 architecture, curriculum, content guidance, changelog, and instructor dependency checklist live under `docs/courses/ai-creator-bootcamp-v2`. AI Ad Studio architecture and authoring constraints live under `docs/courses/ai-ad-studio`; its typed `0.2.0` curriculum preserves the same session shape while remaining draft-only.

Components consume mapped application types through service interfaces:

- `AuthService` — password, recovery, email-code fallback, OAuth, and session lifecycle
- `CourseRepository` — course discovery, enrollment, and course-level state
- `LearningRepository` — progress, labs, submissions, and review data
- `AdminRepository` — authorized operational mutations and user-management calls

Raw Supabase records stay inside `src/lib/supabase`. Public marketing/legal routes remain renderable without Supabase configuration. No lesson CMS, payments, or application workflow is included.

Supabase persists profiles, courses, enrollments, lesson progress, completed lab IDs, submissions, instructor feedback, interest signups, and the administrator audit trail. Submission records may point to externally hosted images, videos, projects, source files, or contain notes; the product does not host uploads. Every exposed table uses RLS. Administrative Auth API operations are isolated in the authenticated `admin-users` Edge Function; its service-role client is created only after the caller JWT has been validated and the caller is confirmed as an active administrator.

Administrator invitations return through `/login`, where the dedicated session boundary exchanges the Auth callback before entering `/app`. The function defaults to `https://theartifactacademy.com`; set its optional `PUBLIC_SITE_URL` Edge Function secret when deploying an intentional non-production environment.

## Validation

With local Supabase running, run the complete suite:

```bash
npm run validate
```

The equivalent individual commands are:

```bash
npm run lint
npm run build
npm run test:ui
npm run test:google
npm run test:public
npm run test:function
npm run lint:db
npm run test:db
npx supabase db reset
```

The UI test adapter is selected only by `vite build --mode test`; it cannot be selected by a browser-controlled URL, query, or storage value and is excluded from production output.

Useful operational scripts:

| Command                               | Purpose                                                       |
| ------------------------------------- | ------------------------------------------------------------- |
| `npm run preview:frontend`            | Preview the already-built Vite frontend locally               |
| `npm run deploy:frontend`             | Build and deploy the existing Cloudflare Worker               |
| `npm run supabase:migrations:list`    | Compare linked local and remote migration history             |
| `npm run supabase:migrations:dry-run` | Print pending linked-project migrations without applying them |
| `npm run supabase:migrations:deploy`  | Apply pending migrations to the linked project                |
| `npm run supabase:functions:deploy`   | Deploy all repository Edge Functions to the linked project    |
| `npm run validate`                    | Run the complete application, function, and database suite    |

`npm run preview` and `npm run deploy` retain their original compatibility behavior; prefer the explicit `:frontend` scripts for new operational instructions.

## Production targets

The targets below were verified read-only before this phase:

```text
Frontend URL: https://theartifactacademy.com
Cloudflare model: Workers Static Assets
Cloudflare Worker: artifact-academy-site
Supabase project: Artifact Academy Production
Supabase project ref: afqpnopdluqibdpsvxel
Supabase region: us-west-1
```

The frontend is not a Cloudflare Pages project. `wrangler.jsonc` configures `artifact-academy-site` with assets from `dist` and `not_found_handling: single-page-application`. Do not create a Pages project, change DNS, replace the Worker, or migrate deployment models. The existing Cloudflare Git integration remains the normal deployment path; `npm run deploy:frontend` is the explicit authenticated CLI path.

The infrastructure audit observed a feature-branch build on the production Worker service and matching feature-branch assets on the live domain. Until the Cloudflare account’s branch rules are authenticated and confirmed, treat every pushed branch as potentially production-affecting and do not push merely to obtain a preview.

Required Cloudflare build variables are the public `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, and `VITE_GOOGLE_AUTH_ENABLED`. Keep the Google flag `false` until the provider and redirects are configured and manually verified. Because Vite embeds these values at build time, changes require a fresh frontend build and deployment. The Google client secret belongs only in Google and the Supabase provider configuration—never in Cloudflare or a `VITE_` variable.

Before any production mutation:

1. print and verify Supabase ref `afqpnopdluqibdpsvxel` and Worker `artifact-academy-site`;
2. inspect `git status` and ensure the intended commit is clean and fully validated;
3. run `npm run supabase:migrations:list`;
4. run `npm run supabase:migrations:dry-run`;
5. apply only additive migrations, then deploy Edge Functions and re-list both states.

Never reset, reseed, drop, or recreate the production database.

## CI and protected Supabase deployment

`.github/workflows/ci.yml` validates pull requests with lint, production and test builds, UI/public/function tests, and a clean local Supabase migration replay with database lint and pgTAP tests.

`.github/workflows/deploy-supabase.yml` is manual-only and targets the GitHub `production` Environment. Configure required reviewers on that Environment and add these Environment secrets:

```text
SUPABASE_ACCESS_TOKEN
SUPABASE_DB_PASSWORD
```

The workflow runs the full local validation suite before opening its protected deployment job. It then requires the operator to type the exact project ref, prints the configured target, lists migrations, performs a dry-run, applies migrations, deploys all Edge Functions, and verifies remote status. Frontend Git deployment remains separate.

## One-time owner bootstrap

After the migration is deployed, a trusted operator must obtain the existing owner’s Auth user UUID and run this once through the Supabase SQL Editor or another privileged database connection:

```sql
select private.bootstrap_first_admin('<owner-auth-user-uuid>'::uuid);
```

The function succeeds only while no administrator exists and writes the role change to the audit trail. Do not hard-code the owner email or UUID in a migration, frontend bundle, workflow, or committed script.

Read [docs/design-system.md](docs/design-system.md) before UI work and [docs/architecture.md](docs/architecture.md) before changing boundaries, authorization, routes, or data flow.
