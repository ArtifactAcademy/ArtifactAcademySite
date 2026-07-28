import { createBootcampV2Session } from './session-builder'

const portfolioAssemblyPrompt = `Read these files before editing:

- README.md
- resume.md
- design-bible.md
- context/about-me.md
- context/interests.md

Then inspect everything under /projects.

Before changing files:

1. Explain the current architecture.
2. Identify missing content.
3. Propose a small implementation plan.
4. Identify any risk to the existing projects.

After I approve:

- build the portfolio homepage;
- add an About section;
- add the resume page;
- integrate the Three.js project;
- integrate the personal artifact;
- add concise project descriptions;
- add a safe contact section;
- follow the design bible consistently;
- preserve each project’s behavior;
- ensure keyboard and mobile usability;
- run the project and fix visible errors.

Do not invent resume facts or project results.`

const issueReportPrompt = `I found this issue:

Page or feature:
[LOCATION]

Current behavior:
[WHAT HAPPENS]

Expected behavior:
[WHAT SHOULD HAPPEN]

Please:

1. Reproduce or inspect the issue.
2. Identify the likely cause.
3. Propose the smallest safe fix.
4. Preserve unrelated behavior.
5. Apply the fix.
6. Run the relevant checks.
7. Summarize what changed.`

export const session07 = createBootcampV2Session({
  id: 'ai-creator-bootcamp-v2-session-07',
  number: 7,
  title: 'Assemble the Portfolio',
  lessons: [
    {
      title: 'Give the Agent an Operating Brief',
      heading: 'Read authoritative files and protect existing projects',
      objectives: [
        'Use README.md, design-bible.md, resume.md, context files, and project folders as authoritative inputs.',
        'Require an architecture explanation, missing-content review, small plan, and risk assessment before edits.',
        'Integrate the homepage, About, resume, projects, descriptions, navigation, and safe contact section.',
      ],
      paragraphs: [
        'The operating brief names the source-of-truth files and makes Claude inspect everything under `/projects`. Planning first helps the agent preserve the Three.js world and personal artifact instead of flattening them into a new unrelated implementation.',
        'After approval, build the portfolio sections, follow the design bible, preserve project behavior, support keyboard and mobile use, run the project, and fix visible errors. A safe contact section must not expose a minor’s private phone number or home address.',
      ],
      prompts: [{ title: 'Portfolio Assembly Prompt', prompt: portfolioAssemblyPrompt }],
      resources: [{
        title: 'Portfolio integration map',
        type: 'Worksheet',
        description: 'Map each authoritative file and project folder to the homepage, About, projects, resume, safe contact, navigation, mobile, and keyboard requirements.',
      }],
      check: {
        question: 'What should happen before portfolio files change?',
        options: [
          { id: 'plan', label: 'Explain architecture, gaps, plan, and project risks' },
          { id: 'replace', label: 'Replace both projects immediately' },
          { id: 'invent', label: 'Invent resume results for the homepage' },
        ],
        correctOptionId: 'plan',
        explanation: 'An operating brief makes the source files, intended changes, and risks visible before the agent edits integrated work.',
      },
      note: 'The portfolio should represent the learner’s evidence and decisions. Preserve project behavior and use safe public contact options.',
    },
    {
      title: 'Review Like a Product Owner',
      heading: 'Inspect the whole experience and report one issue precisely',
      objectives: [
        'Review navigation, mobile layout, links, loading, consistency, readability, privacy, console, descriptions, and keyboard use.',
        'Describe a problem with a location, current behavior, and expected behavior.',
        'Request the smallest safe fix, relevant checks, and a changed-file summary.',
      ],
      paragraphs: [
        'Review the portfolio as a complete product: navigation, mobile layout, broken links, both project experiences, visual consistency, readability, contact privacy, console errors, missing descriptions, and keyboard usability.',
        'Turn each finding into a precise issue report. Fix one reproducible gap without disturbing unrelated behavior, then run the relevant checks before moving on.',
      ],
      prompts: [{ title: 'Issue-report prompt', prompt: issueReportPrompt }],
      resources: [{
        title: 'Portfolio product-owner checklist',
        type: 'Guide',
        description: 'Test every major section and both projects with mobile, keyboard, link, privacy, readability, visual-consistency, and console checks.',
      }],
      check: {
        question: 'What makes an issue report actionable?',
        options: [
          { id: 'gap', label: 'Location, current behavior, and expected behavior' },
          { id: 'vague', label: 'A message saying the site feels wrong' },
          { id: 'rewrite', label: 'A request to rewrite unrelated files' },
        ],
        correctOptionId: 'gap',
        explanation: 'A concrete observable gap helps the agent inspect, fix, and test the smallest relevant change.',
      },
      note: 'A product-owner review protects the throughline of the work. Prefer one verified fix over a long untested list of changes.',
    },
  ],
  assignment: {
    title: 'Complete Local Portfolio',
    description: 'Submit the complete local or preview portfolio, its source, a screenshot, and a QA note covering the major sections and both projects.',
    finished: [
      'Homepage, About, Projects, Resume, safe contact, and design-consistent navigation are reachable.',
      'The Three.js project and personal artifact still work.',
      'Mobile and keyboard use are acceptable, with no visible broken links.',
    ],
    deliverables: [
      'Complete portfolio preview or project link',
      'Repository or source link',
      'A representative screenshot',
      'A QA note covering navigation, projects, mobile, keyboard, privacy, links, and console',
    ],
    submissionFields: [
      { id: 'projectUrl', required: true },
      { id: 'sourceUrl' },
      { id: 'imageUrl', required: true },
      { id: 'note', required: true },
    ],
    note: 'Review integration rather than isolated screenshots. Both projects must remain operable, and the contact section must be safe to publish.',
  },
})

