# AI Ad Studio course specification

## Course identity

- **Course ID:** `ai-ad-studio`
- **Title:** AI Ad Studio: Invent a Product, Build Its World, Launch It
- **Initial publishing status:** `draft`
- **Initial enrollment mode:** `admin`
- **Initial content version:** `0.1.0`
- **Content source:** typed, version-controlled modules under `src/content/ai-ad-studio`

The course is not available to students while its database access record is `draft`. Its registered content may be inspected only through the administrator preview route. Previewing does not create enrollments, lesson progress, lab progress, or submissions.

## Product promise

Students develop one fictional product across eight approximately 60-minute sessions. Every completed session must end in one finished visual artifact that advances the same product world. The experience should feel playful, practical, beginner-friendly, and creative while still producing reviewable work.

Primary tools are ChatGPT, ChatGPT Images, Grok Imagine, and Claude. A lesson may demonstrate a smaller supporting tool only when it removes friction for beginners and does not change the core workflow.

## Learning model

Each session retains the Artifact Learning OS sequence:

1. lesson one;
2. lesson two;
3. one artifact assignment.

The final authored session should target approximately 60 minutes across those three items. The artifact must be a finished visual deliverable, not a planning-only exercise. Artifact submissions may reference externally hosted images, videos, projects, source files, or explanatory notes. Artifact Academy does not host uploads in this phase.

## Curriculum boundary

This specification deliberately does not define the final eight-session curriculum. The repository contains eight typed scaffold modules so architecture and authorization can be completed independently of curriculum publication. Placeholder titles, zero-minute durations, and empty content blocks are release blockers—not student-facing curriculum.

Before any course status changes to `published`, all of the following are required:

- eight sessions have approved titles and learning outcomes;
- every session contains exactly two authored lessons and one authored visual artifact assignment;
- each session has a realistic approximately 60-minute time budget;
- every assignment declares the external submission fields it needs;
- all placeholder copy, zero durations, and empty block arrays are removed;
- content review confirms the guidelines in `CONTENT_GUIDELINES.md`;
- application, accessibility, authorization, and database validation are green.

## Out of scope

- advanced paid-ad analytics or attribution;
- funnels, SEO, campaign optimization, or media-buying operations;
- a database-backed curriculum CMS;
- Supabase Storage, uploads, or asset transcoding;
- publishing incomplete curriculum to ordinary student routes.

## Routes and access

- Student application route metadata: `/app/courses/ai-ad-studio`
- Student learning route metadata: `/learn/ai-ad-studio`
- Administrator preview: `/admin/courses/ai-ad-studio/preview`

Student routes remain fail-closed while the course is draft, even if a student has a historical enrollment row or knows a bundled item ID. Only an active administrator can enter the preview route.
