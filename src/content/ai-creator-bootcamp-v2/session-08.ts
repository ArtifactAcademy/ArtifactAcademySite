import { createBootcampV2Session } from './session-builder'

const prePublicationAuditPrompt = `Audit this repository for public GitHub Pages deployment.

Check:

1. secrets, tokens and credentials;
2. private or unnecessary personal information;
3. broken internal links;
4. missing assets;
5. incorrect file paths;
6. console errors;
7. mobile layout;
8. keyboard navigation;
9. README accuracy;
10. GitHub Pages compatibility.

Do not expose secret values in your report.

Return:

- blockers;
- warnings;
- safe fixes;
- exact deployment steps.`

export const session08 = createBootcampV2Session({
  id: 'ai-creator-bootcamp-v2-session-08',
  number: 8,
  title: 'Publish and Present',
  lessons: [
    {
      title: 'Prepare for Publication',
      heading: 'Audit secrets, privacy, paths, usability, and deployment readiness',
      objectives: [
        'Check for secrets, credentials, private files, and unnecessary personal information without exposing discovered values.',
        'Verify internal links, assets, file paths, console, mobile, keyboard, README, and GitHub Pages compatibility.',
        'Resolve blockers and review warnings before making the repository public.',
      ],
      paragraphs: [
        'Before publishing, verify there are no secret keys, credentials, private files, home addresses, or unnecessary personal data. Confirm internal links, assets, README instructions, the publishing folder, and both projects work under the final public path.',
        'The audit report must never repeat a discovered secret. Remove the value safely, rotate it through the relevant provider when necessary, and keep credentials out of prompts, commits, repositories, and deployment instructions.',
      ],
      prompts: [{ title: 'Pre-publication audit prompt', prompt: prePublicationAuditPrompt }],
      resources: [{
        title: 'Public repository safety checklist',
        type: 'Guide',
        description: 'Review secrets, credentials, personal data, private files, paths, links, assets, console errors, mobile, keyboard, README, and the exact GitHub Pages source.',
      }],
      check: {
        question: 'How should an audit report handle a discovered secret?',
        options: [
          { id: 'hide', label: 'Report the risk without exposing its value' },
          { id: 'paste', label: 'Paste the full value into the report' },
          { id: 'commit', label: 'Commit it so others can inspect it' },
        ],
        correctOptionId: 'hide',
        explanation: 'The report should identify location and remediation without creating another copy of a credential or token.',
      },
      note: 'Stop publication when secrets, private data, broken paths, or unusable projects remain. Minors must not publish private phone numbers or home addresses.',
    },
    {
      title: 'Publish and Present',
      heading: 'Publish through GitHub Pages and explain your decisions',
      objectives: [
        'Publish with the instructor-tested GitHub Pages method and test the public URL on another device.',
        'Present the learner, artifacts, corrected AI mistake, preserved context decision, and next project.',
        'Confirm ownership by explaining what AI did and what the learner changed.',
      ],
      paragraphs: [
        'Publish through the template’s tested GitHub Pages path. Check the final URL on another device so repository-relative assets, navigation, the Three.js world, the personal artifact, and the resume page are tested outside the local environment.',
        'Present who you are, what you created, your favorite artifact, one AI mistake you corrected, one decision preserved through context files, and what you want to build next. The goal is ownership, not a performance claim.',
      ],
      resources: [
        {
          title: 'GitHub Pages publishing guide',
          type: 'Guide',
          description: 'Use the instructor-tested template method, confirm the source folder or workflow, wait for deployment, then test the public URL and projects from another device.',
        },
        {
          title: 'Portfolio presentation outline',
          type: 'Template',
          description: 'Who I am; what I created; favorite artifact; one AI mistake corrected; one decision preserved through context; and what I want to build next.',
        },
      ],
      check: {
        question: 'What proves the portfolio is publicly ready?',
        options: [
          { id: 'device', label: 'The public URL and projects work on another device' },
          { id: 'local', label: 'Only the local preview loads' },
          { id: 'private', label: 'A private share token works for the instructor' },
        ],
        correctOptionId: 'device',
        explanation: 'Testing the public URL outside the local setup catches path, visibility, and deployment problems the local server may hide.',
      },
      note: 'Publishing is complete only after privacy and secret checks pass. Students should be able to explain their choices and corrections in their own words.',
    },
  ],
  assignment: {
    title: 'Published Portfolio',
    description: 'Submit the public GitHub Pages portfolio, repository, homepage screenshot, and final reflection.',
    finished: [
      'The public URL loads and both projects work publicly.',
      'No secret, credential, private file, or unnecessary personal information is exposed.',
      'The repository is understandable, and the student can explain their role in the work.',
    ],
    deliverables: [
      'Public portfolio URL',
      'GitHub repository URL',
      'Homepage screenshot',
      'Reflection: proudest artifact, AI misunderstanding, student change, most useful context file, and next project',
    ],
    submissionFields: [
      { id: 'projectUrl', required: true },
      { id: 'sourceUrl', required: true },
      { id: 'imageUrl', required: true },
      { id: 'note', required: true },
    ],
    note: 'Use only public links the learner intends to share. Never ask for credentials, private share tokens, or access to a personal cloud account.',
  },
})

