# Coding agent instructions

Before UI work, read `docs/design-system.md`. Before changing routes, authorization, persistence, or service boundaries, read `docs/architecture.md`.

- Reuse components in `src/components` before creating new ones. Extend shared variants and add reusable states to the development-only `/components` gallery.
- Use only the semantic tokens and Tailwind utilities defined by the design system. Do not add arbitrary colors, spacing, radii, or shadows.
- Preserve dark product mode, light product mode, warm marketing mode, and accessible keyboard, focus, reduced-motion, and responsive behavior at 390px, 768px, and 1440px.
- Keep the student home restrained and course-focused. Avoid generic analytics dashboards, excessive KPI cards, gamification noise, fake feeds, and competing primary actions.
- Keep the learning shell focused. Student-home or admin navigation must not crowd the lesson workspace.
- Treat the admin application as a separate, role-aware, route-lazy shell with denser information design and responsive table/card patterns.
- Keep each AI Creator Bootcamp course identity in eight typed session modules, each with exactly two lessons and one artifact assignment. Preserve the original course and item IDs; keep the versioned 2.0 successor independent. Course lesson bodies stay version-controlled in the repository.
- Route content access through the typed `courseRegistry`; do not put student state in content fixtures or lesson markup in route pages.
- Do not add a database-backed lesson CMS, payments, applications, arbitrary design tokens, or Three.js.
- Interactive labs use the reusable lab boundary, deterministic local state, an `onComplete` event, and mouse, touch, and keyboard controls.
- Components must not call Supabase directly. Keep raw database records inside `src/lib/supabase`; expose mapped domain types through `AuthService`, `CourseRepository`, `LearningRepository`, `AdminRepository`, and the existing waitlist boundary.
- Keep public marketing and legal routes renderable without Supabase configuration where the architecture supports it. Load protected student and admin code at route boundaries.
- Registration and enrollment are separate. New accounts are students; never trust browser metadata for roles, account status, enrollment, review state, or administrative authority.
- Store every database change in an additive migration under `supabase/migrations`. Keep RLS enabled on every exposed table and preserve existing production data.
- Students may only see their own profile, enrollments, progress, and submissions. Suspended accounts lose learning access. Enrollment and administrator mutations require trusted database or server boundaries and audit entries.
- Browser code may use only the public Supabase URL and publishable key. Never expose a secret or service-role key in source code or any `VITE_` variable.
- Auth Admin API calls belong in an authenticated Edge Function that validates the caller JWT and active administrator status before creating an administrative client.
- Keep the UI test repository selectable only at build time with Vite test mode; never add a URL, query, storage value, or other browser-controlled runtime switch.
- Production frontend deployment is the existing Cloudflare Workers Static Assets service `artifact-academy-site`, serving `theartifactacademy.com`. Do not create a Pages project, change DNS, or migrate deployment models.
- Before a production mutation, print the exact Supabase project ref and Worker name, show pending migrations, run the linked migration dry-run, and verify the intended commit and full validation suite are clean. Never reset or seed production.
- `/components` is development-only and must never appear in production navigation.
- Run `npm run validate` before handoff. Do not weaken tests to make implementation pass.
