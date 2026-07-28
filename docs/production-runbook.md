# Artifact Academy production runbook

This runbook is for humans and coding agents operating the current application. Before infrastructure or production work, also read `AGENTS.md`, `docs/architecture.md`, and `docs/design-system.md`. Do not broaden product scope during operational work.

## Fixed targets

```text
Application: https://theartifactacademy.com
Cloudflare Worker: artifact-academy-site
Supabase project: Artifact Academy Production
Supabase project ref: afqpnopdluqibdpsvxel
Supabase region: us-west-1
Google callback: https://afqpnopdluqibdpsvxel.supabase.co/auth/v1/callback
```

Cloudflare Workers Static Assets is the frontend deployment model. The normal deployment source is `main`. Do not replace the Worker, create a Pages project, change DNS, or deploy a feature branch as production.

## Supabase Auth application URLs

In Supabase Dashboard → Authentication → URL Configuration, set:

```text
Site URL: https://theartifactacademy.com

Redirect URLs:
https://theartifactacademy.com/login**
https://theartifactacademy.com/app/profile
https://theartifactacademy.com/reset-password
http://localhost:5173/login**
http://localhost:5173/app/profile
http://localhost:5173/reset-password
http://127.0.0.1:5173/login**
http://127.0.0.1:5173/app/profile
http://127.0.0.1:5173/reset-password
```

The `/login**` pattern is bounded to the callback page while permitting the safe internal `from` query used by OAuth. Do not add a production-origin wildcard. Supabase recommends exact production redirect paths where possible; see its [redirect URL guidance](https://supabase.com/docs/guides/auth/redirect-urls).

In Authentication → Providers → Email:

- keep email/password sign-in enabled;
- keep new-user email confirmation enabled in production;
- set the minimum password length to at least 10 to match the application;
- keep email OTP available for existing passwordless users and fallback login;
- verify the Confirm signup, Reset password, Magic Link/OTP, and invitation templates each use the correct confirmation or recovery action.

These are Auth account settings, not public-schema migrations. Never create an application password table.

## Google Auth Platform and Supabase provider

Keep `VITE_GOOGLE_AUTH_ENABLED=false` until every step below succeeds.

1. In Google Auth Platform, create or select the production project. Configure Branding, Audience, and Data Access. Request only `openid`, `userinfo.email`, and `userinfo.profile`; do not add Drive, Gmail, Calendar, offline access, or other scopes.
2. Create a Web application OAuth client.
3. Add these Authorized JavaScript origins:

   ```text
   https://theartifactacademy.com
   http://localhost:5173        # only while testing locally
   ```

4. Add this Authorized redirect URI exactly:

   ```text
   https://afqpnopdluqibdpsvxel.supabase.co/auth/v1/callback
   ```

   For an intentionally configured local provider, Google also permits Supabase’s local callback `http://127.0.0.1:54321/auth/v1/callback`.
5. In Supabase Dashboard → Authentication → Providers → Google, enable Google and paste the Web client ID and client secret into the provider’s server-side fields.
6. Do not put the client secret, downloaded Google credential JSON, or Supabase service-role key in source, GitHub variables, Cloudflare variables, browserHub, `.env.local`, or any `VITE_` value. Google’s [OAuth guidance](https://developers.google.com/identity/protocols/oauth2/web-server) requires the client secret to remain confidential; Supabase’s [Google provider guide](https://supabase.com/docs/guides/auth/social-login/auth-google) documents the callback and basic scopes.
7. With the public flag still false, verify password login, email-code login, confirmation, and recovery on production.
8. Use a verified Google address that already belongs to a test Artifact Academy user. Before and after Google login, record the Supabase Auth user UUID, `public.profiles.id`, role, enrollments, progress, and submissions. Supabase [automatically links OAuth identities with the same verified email](https://supabase.com/docs/guides/auth/auth-identity-linking); the UUID and application records must remain unchanged. If they do not, leave the flag false and resolve the Auth identity configuration before rollout.
9. Test cancellation and a complete real browser sign-in. Confirm the callback returns to `/app` or the requested safe internal route, callback parameters disappear from the URL, and no duplicate profile is created.
10. Set the Cloudflare production build variable `VITE_GOOGLE_AUTH_ENABLED=true`, rebuild from `main`, and verify the resulting deployment. The flag is public and contains no credential.

## Cloudflare build configuration

The production build requires these public variables:

```text
VITE_SUPABASE_URL=https://afqpnopdluqibdpsvxel.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=<production publishable key>
VITE_GOOGLE_AUTH_ENABLED=false
```

Change the Google flag to `true` only after the account-level provider checks above. Every change to a `VITE_` value requires a new build because Vite embeds it in frontend assets.

Before deployment, confirm the intended commit is on `main`, the tree is clean, `npm run validate` passes, AI Creator Bootcamp 2.0 remains `draft` with `admin` enrollment and content version `2.0.0`, AI Ad Studio remains `draft` with `admin` enrollment and content version `0.2.0`, and no production migration is pending unexpectedly. Push `main` without force. Confirm the Cloudflare build source SHA matches final `main`, then check `/`, `/login`, `/forgot-password`, `/app`, both draft administrator previews, browser console errors, and horizontal overflow at 390, 768, and 1440 pixels.

Never run `supabase db reset` against the linked production project. Never reapply an already recorded migration.

## Local setup and required validation

Requirements are the Node version in `package.json`, Docker, repository access, and the repository-pinned Supabase CLI. For local work:

```bash
npm ci
supabase start
cp .env.example .env.local
npm run dev
```

Fill `.env.local` with the public local URL and publishable key printed by `supabase status`. Local Studio and email-capture URLs are also shown there. Before commit or production deployment, run `npm run validate`; it includes lint, production and test builds, all Playwright suites, Edge Function tests, database lint and pgTAP tests, and a clean local reset. Do not commit or deploy on a partial pass.

## Database and Edge Function deployment

All schema changes belong in additive files under `supabase/migrations`. For a production change, first confirm the exact linked project and inspect history:

```bash
supabase migration list --linked
supabase db push --linked --dry-run
```

Apply only reviewed pending migrations through the protected deployment workflow. Re-list migration history afterward. Never delete migration history, run a production reset, or recreate a production table manually when a migration should represent the change.

The repository’s Edge Functions are `join-waitlist` and `admin-users`. Deploy them through the protected workflow or with an explicitly verified project ref, then confirm the function list. The hosted environment supplies server-side Supabase credentials; never copy a service-role key into Cloudflare or client code.

## Email delivery

Reliable authentication email requires production SMTP. The recommended sending identity is:

```text
Domain: auth.theartifactacademy.com
Sender: Artifact Academy <login@auth.theartifactacademy.com>
```

Create SMTP credentials in the chosen email provider, add and verify its DNS records in Cloudflare, then configure the credentials only in Supabase. Disable click tracking for authentication messages because link rewriting can break PKCE confirmation and recovery. Waitlist storage is separate from authentication email and does not itself require SMTP.

Tracked Auth templates are:

```text
supabase/templates/confirmation.html
supabase/templates/invite.html
supabase/templates/magic-link.html
supabase/templates/recovery.html
```

Keep them as the reviewable source of truth, preserve Supabase template variables exactly, use email-client-compatible markup, and send controlled confirmation, OTP, invitation, and recovery deliveries after updating the hosted copies.

## Production smoke tests

After a `main` deployment, use dedicated test accounts and check:

- `/`, `/privacy`, and `/terms` render without authentication or Supabase initialization errors;
- waitlist signup succeeds once and duplicate submissions remain idempotent;
- password registration confirms email and creates only a student profile;
- password login, invalid-login messaging, email-code fallback, and recovery work;
- a code-only user can set a password without losing role, enrollments, progress, or submissions;
- an unenrolled user sees access pending for administrator-managed published courses;
- an enrolled AI Creator Bootcamp student opens the current typed item, persists progress, and submits/revises an external artifact;
- AI Creator Bootcamp 2.0 and AI Ad Studio remain draft/admin, ordinary users cannot discover or open them, and an active administrator reaches only their read-only previews;
- suspended users remain blocked and instructor/administrator roles retain their existing boundaries;
- browser consoles are clean and layouts have no horizontal overflow at 390, 768, and 1440 pixels.

Inspect `profiles`, `enrollments`, `lesson_progress`, and `submissions` while testing identity preservation. Remove synthetic records afterward unless the account is intentionally retained for smoke tests.

## Waitlist verification

Use the production form, then verify the single normalized row in `public.interest_signups`. A duplicate address should return success without creating a duplicate. Diagnose failures by HTTP status: `404` usually indicates a missing function deployment, `403` an unapproved origin, and `503` a function/database failure. Review browser network activity, Edge Function logs, current function status, and migration state before changing code.

## Incident and rollback checklist

For a blank public page, check the Cloudflare deployment SHA/logs, browser console, asset paths, and whether a public route accidentally initializes protected services. For missing Auth email, check SMTP domain verification, provider logs, Supabase Auth logs, sender limits, spam, and click tracking. If a link opens but authentication fails, verify the Site URL, redirect allow-list, callback code exchange, and that the same browser began the PKCE flow. If login succeeds but learning is blocked, verify the profile status, course publishing state, enrollment, typed registry ID, and RLS-visible state.

Rollback frontend regressions with Cloudflare deployment history or a normal revert merged to `main`. Repair database problems with a tested forward migration; never erase history. Restore Edge Functions from a known-good Git commit and redeploy the exact function.

Never print, commit, paste into reports, or expose a Supabase service-role key, database password, SMTP/API credential, Cloudflare token, GitHub token, or Google client secret. Account ownership, billing, DNS approval, secret creation, provider consent screens, and final real-user OAuth verification remain human-controlled operations.
