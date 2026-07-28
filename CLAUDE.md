# Claude Code instructions

Read `docs/design-system.md` before UI work and `docs/architecture.md` before changing application structure, data flow, or authorization.

1. Reuse shared UI, academy, layout, admin, and auth components. Add reusable variants to the development-only `/components` gallery.
2. Use semantic tokens; avoid arbitrary colors, spacing, radii, and shadows. Preserve dark product, light product, and warm marketing modes.
3. Test 390px, 768px, and 1440px layouts, keyboard focus and operation, reduced motion, console errors, and horizontal overflow.
4. Keep the student home premium and course-focused, the learning shell distraction-free, and the admin shell separate, role-aware, route-lazy, and information-dense.
5. Support the documented public, authenticated student, learning, and administrator routes. Apply authenticated, onboarding, enrollment, and administrator guards at route boundaries.
6. Registration and enrollment are separate. Never accept a browser-supplied role, status, enrollment, review decision, or administrative claim.
7. Keep typed course content in Git behind the `courseRegistry`. Preserve the original eight-session AI Creator Bootcamp and its item IDs, keep the eight-session 2.0 successor independent, and do not create a database-backed lesson CMS.
8. Keep raw Supabase data behind `AuthService`, `CourseRepository`, `LearningRepository`, `AdminRepository`, and the waitlist service. Components must not import the Supabase client.
9. Commit additive database changes as migrations, keep RLS enabled on every exposed table, preserve production data, and audit privileged mutations.
10. Use only the public Supabase URL and publishable key in browser code. Never expose credentials, secret keys, or a service-role key in a `VITE_` variable.
11. Auth Admin API operations belong in an authenticated Edge Function that separately verifies the caller is an active administrator.
12. Keep the test repository build-time-only; do not add a URL, query, local-storage value, or browser setting that selects it.
13. Do not add a CMS, payments, applications, Three.js, fake activity, or fake student data.
14. Production is the existing Cloudflare Workers Static Assets service `artifact-academy-site` on `theartifactacademy.com`; do not create or migrate to a Pages project or change DNS.
15. Before a production mutation, print the exact targets, list and dry-run migrations, and require a clean intended commit and passing full validation. Never reset or seed production.
16. Run `npm run validate` before handoff and do not weaken tests.
