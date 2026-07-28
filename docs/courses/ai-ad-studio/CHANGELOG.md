# AI Ad Studio changelog

All notable typed-content and course-architecture changes are recorded here. Database access changes remain additive migrations and must agree with the registered content version.

## 0.2.0 — 2026-07-28

- Replaced the course specification with the complete approved eight-session curriculum.
- Populated all 16 typed lessons and eight artifact assignments while preserving every course, session, item, route, and registry ID.
- Added the approved prompt templates as copyable prompt blocks without shortening or rewriting their placeholders.
- Added realistic 15/15/30-minute item durations, media placeholders, objectives, resources, instructor notes, and comprehension checks.
- Configured each artifact assignment for its required external image, video, project, source, and notes inputs.
- Added curriculum, prompt-rendering, deliverable, content-version, draft-access, administrator-preview, and AI Creator Bootcamp regression coverage.
- Synchronized the draft course access record to content version `0.2.0` with a course-scoped additive migration.

The course remains `draft` with administrator-controlled enrollment. Lesson media remain clearly labeled placeholders until final recordings are available.

## 0.1.0 — 2026-07-27

- Registered the course ID, title, artwork, application route, learning route, and lazy content loader.
- Added eight typed session scaffold modules with two lesson slots and one artifact slot per session.
- Added administrator-only, read-only preview architecture for registered draft content.
- Added external image, video, project, source, and notes deliverables without introducing uploads or a curriculum CMS.
- Added the draft/admin-enrollment Supabase access record.

No final session topics, lesson bodies, prompts, resources, or assignment briefs are included in this version.
