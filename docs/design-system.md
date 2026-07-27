# Artifact Learning OS design system

This document is the source of truth for Artifact Academy product UI. The system supports a warm public site, premium multi-course student surfaces, a distraction-free learning workspace, and a denser administrator console without becoming a generic SaaS template.

## Brand model

- **Product:** Artifact Academy
- **Internal platform/design system:** Artifact Learning OS
- **Flagship course:** AI Creator Bootcamp
- **Primary domain:** `theartifactacademy.com`
- **Product voice:** capable, direct, calm, and human

Avoid gamification noise, fake activity, fake student data, decorative metrics, and unsupported urgency. Operational copy should state what happened, why an action is unavailable, and what the user can do next.

## Typography

Use Geist Variable for product text and Geist Mono Variable for metadata, compact labels, percentages, keyboard hints, timestamps, and identifiers. Type is bundled locally through Fontsource.

- Page title: 24–30px, semibold, tight tracking
- Section title: 14–18px, semibold
- Body: 13–14px with comfortable line height
- Metadata: 10–12px; mono only where system rhythm improves comprehension
- Uppercase eyebrow labels: modest tracking and short phrases
- Dense table text: never smaller than the existing readable metadata styles

## Foundations and modes

Dark product mode is the default. Light product mode keeps the same hierarchy with inverted zinc foundations. Marketing mode is warmer and paper-like but preserves the semantic accents. Student and admin surfaces use product modes; they do not borrow warm marketing surfaces indiscriminately.

The full OKLCH values live in `src/styles/tokens.css`. Components consume semantic utilities such as `bg-card`, `text-muted`, `border-border`, and `text-success`, never foundation values directly.

| Semantic role                                              | Meaning                                      |
| ---------------------------------------------------------- | -------------------------------------------- |
| `background`, `page`, `card`, `card-secondary`, `elevated` | Product surface hierarchy                    |
| `foreground`, `muted`, `subtle`                            | Text hierarchy                               |
| `border`, `border-strong`                                  | Separation and interactive boundaries        |
| `primary`                                                  | The single primary action on a surface       |
| `success`, `success-soft`                                  | Progress, completion, active/published state |
| `clay`, `clay-soft`                                        | Instructor, mentor, human guidance           |
| `ai`, `ai-soft`                                            | AI-assisted action or generated guidance     |
| `warning`, `error`, `info`                                 | Operational feedback only                    |

Green, clay, and violet are semantic, not decorative. Do not use green for generic brand decoration, clay for arbitrary warmth, violet for generic emphasis, or gradients without a semantic purpose.

## Shape, spacing, and elevation

- Use the established 4px spacing rhythm.
- Controls use the 10px `rounded-control` radius.
- Cards use the 14px `rounded-card` radius.
- Pills are reserved for compact status, role, mode, or filter state.
- Product shadows stay restrained: a 1–2px panel shadow or the shared floating shadow for popovers/dialogs. Borders carry most hierarchy.
- Do not introduce arbitrary spacing, radii, colors, or shadows in page code.

## Surface hierarchy

### Student home

The student home is a course-oriented launch surface, not an analytics dashboard.

- Use a restrained welcome header with one clear heading and minimal supporting copy.
- When resumable progress exists, one dominant “Continue learning” course card owns the primary action.
- Enrolled courses show meaningful progress, next lesson, and enrollment state without duplicating the dominant card’s emphasis.
- The zero-enrollment state plainly explains that the account is active but no course is assigned; it must not look like an error or invent content.
- “Available courses” appears only when published, open-enrollment courses exist.
- Avoid KPI mosaics, streaks, leaderboards, fake feeds, ornamental charts, and multiple competing calls to action.

### Focused learning workspace

- Keep the collapsible 272px course navigator, sticky 64px top bar, and focused content column capped at 896px.
- The top bar contains only learning context, student profile/sign-out, and the mobile outline control. Student-home and admin navigation must not crowd it.
- Tablet/mobile replace the persistent navigator with a keyboard-operable drawer.
- Preserve one obvious primary action per stage: complete the lesson, submit the artifact, or continue.
- Do not add dashboard cards, global search, notifications, admin shortcuts, or unrelated course browsing inside the lesson shell.

### Administrator console

The admin shell uses the same tokens and primitives with denser spacing and stronger information hierarchy.

- Keep admin identity and navigation visually distinct from the student shell; the role and current section must be obvious.
- Overview metrics are operational summaries only: active students, published courses, active enrollments, awaiting-review submissions, and recent privileged actions.
- Tables prioritize identity, current status, relevant relationship, and available action. Secondary identifiers and timestamps use metadata styles.
- Filters and search sit near the records they affect. Empty states explain how filters or data ownership caused the result.
- Role changes, suspension, enrollment deactivation, publishing changes, and deletion use shared confirmation patterns. Permanent deletion belongs in a clearly separated danger zone.
- Course administration edits access/publishing configuration and rosters only; never present a lesson-content editor.

## Responsive behavior

Every major surface must be validated at 390px, 768px, and 1440px without horizontal overflow.

- **390px:** one column; full-width primary controls; course data stacks in reading order; desktop tables become labelled stacked rows/cards; dialogs/drawers keep actions reachable; learning navigation actions stack when necessary.
- **768px:** use available width for paired course cards or compact admin summaries while keeping forms and destructive confirmations easy to scan; persistent side navigation may collapse to a drawer.
- **1440px:** constrain reading and application widths rather than stretching content; allow desktop tables and the learning navigator to use space without oversized cards or empty ornamental regions.

Do not hide essential actions or record labels merely to fit a narrow viewport. Horizontal scrolling is a last resort only for intrinsically tabular detail and must not make primary actions unreachable.

## Components and states

UI foundations live in `src/components/ui`, student/learning patterns in `src/components/academy`, administrator patterns in `src/components/admin`, typed lesson renderers in `src/components/learning-blocks`, labs in `src/components/labs`, and shells/navigation in `src/components/layout`.

Before adding a component:

1. search for an existing interaction and visual variant;
2. extend the shared implementation when semantics match;
3. add every reusable variant and state to `/components`;
4. do not redesign an approved component locally inside a route page.

Reusable mutation patterns must cover:

- pending/disabled state that prevents duplicate submission;
- success feedback that identifies the completed operation;
- actionable inline or toast error feedback without discarding entered data;
- confirmation for destructive, access-changing, or privilege-changing actions;
- stable focus handling when dialogs close or tables/cards refresh.

Status indicators must combine text with color. Roles, account status, course status, enrollment mode/status, and review status each need consistent shared variants rather than page-specific badges.

Interactive labs use the same semantic surfaces and controls as the learning workspace. AI violet identifies the lab boundary, green communicates correct/completed state, warning communicates harmful choices, and capacity uses the shared progress primitive. Every drag interaction has a visible button/keyboard alternative.

## Authentication surfaces

Registration and login are visually related but explicit flows.

- Labels remain visible and Terms/Privacy acceptance is unambiguous.
- The six OTP digits may be visually separated, but input behavior must support paste, correction, screen readers, and password-manager/autofill semantics.
- Resend cooldown, email change, loading, expired/incorrect-code, unknown-account, and successful verification states use shared feedback styles.
- Auth callback/verification mechanics must not introduce layout shifts or mix raw technical state into the marketing page.

## Accessibility and motion

- All interactive elements must be reachable and operable by keyboard.
- Use the existing visible violet focus ring with a 2px offset.
- Inputs require programmatic and visible labels unless a well-tested visually-hidden label is appropriate.
- Icon-only controls require accessible names; ambiguous table actions also include the target name.
- Use semantic `nav`, `main`, `aside`, headings, lists, tables, dialogs, status regions, and progressbar roles.
- Announce asynchronous success/error changes without unexpectedly moving focus.
- Dialogs trap focus, close predictably, and restore focus to the invoking control.
- Respect `prefers-reduced-motion`; animation cannot carry meaning by itself.
- Verify keyboard navigation, no console errors, and no horizontal overflow at all required viewports.
