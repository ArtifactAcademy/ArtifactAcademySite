import { createBootcampV2Session } from './session-builder'

const firstClaudeCodePrompt = `Read the repository before changing anything.

First explain:

1. What this project contains
2. Which files are important
3. How the site currently works
4. Where my projects should be placed
5. The smallest safe improvement we can make today

Do not edit files until you explain the plan.

After I approve the plan:

- import my Three.js project;
- import my personal artifact;
- preserve their existing behavior;
- add clear links to both projects;
- run the site;
- fix visible errors;
- summarize every file changed.`

export const session05 = createBootcampV2Session({
  id: 'ai-creator-bootcamp-v2-session-05',
  number: 5,
  title: 'Meet GitHub and Claude Code',
  lessons: [
    {
      title: 'The Only Git Concepts Needed',
      heading: 'Use GitHub as a project folder with understandable history',
      objectives: [
        'Explain repository, commit, push, README, GitHub Pages, and Claude Code in plain language.',
        'Create a repository from the approved Artifact Academy template.',
        'Keep advanced Git workflows out of the beginner path.',
      ],
      paragraphs: [
        'A repository is a project folder plus its history. A commit is a named save point. Push uploads local changes to GitHub. A README explains the project. GitHub Pages publishes a static site. Claude Code is an AI agent working inside the complete project.',
        'This beginner course does not require branches, pull requests, rebasing, advanced merges, or another advanced Git workflow. The creative goal remains more important than setup complexity.',
      ],
      resources: [{
        title: 'Student portfolio template dependency',
        type: 'Guide',
        description: 'Use the instructor-tested template repository and local-run command. If local Claude Code is unavailable, use the documented browser/cloud or instructor-supported fallback with the same files.',
      }],
      check: {
        question: 'What is a commit?',
        options: [
          { id: 'save', label: 'A named save point in project history' },
          { id: 'publish', label: 'A public website address' },
          { id: 'folder', label: 'A cloud folder without history' },
        ],
        correctOptionId: 'save',
        explanation: 'A commit records a coherent project state and gives the learner a clear point in the history to describe.',
      },
      note: 'Have the template and fallback ready before class. Account, installation, or local-environment friction must not consume the creative portion of the session.',
    },
    {
      title: 'Let Claude Read the Project',
      heading: 'Inspect and plan before editing the repository',
      objectives: [
        'Ask Claude Code to explain the repository before changing files.',
        'Import both early artifacts without breaking their behavior.',
        'Run, test, summarize, commit, and push one visible improvement.',
      ],
      paragraphs: [
        'Create a repository from the Artifact Academy template, clone or open it, launch Claude Code, and ask the agent to inspect the complete project. Approve a small plan only after the important files and current behavior are clear.',
        'Import the Three.js world and personal artifact, preserve their interactions and assets, add clear links, make one visible improvement, run the site, fix visible errors, then commit and push the reviewed result.',
      ],
      prompts: [{ title: 'First Claude Code prompt', prompt: firstClaudeCodePrompt }],
      resources: [{
        title: 'Plan-before-edit checklist',
        type: 'Worksheet',
        description: 'Confirm repository purpose, important files, run command, project destinations, smallest safe change, visible test, changed-file summary, commit message, and push.',
      }],
      check: {
        question: 'What should Claude Code do before editing?',
        options: [
          { id: 'explain', label: 'Read the repository and explain a small plan' },
          { id: 'rewrite', label: 'Rewrite every file immediately' },
          { id: 'secrets', label: 'Ask for private credentials' },
        ],
        correctOptionId: 'explain',
        explanation: 'Repository inspection and a small reviewed plan reduce the chance of breaking imported projects or changing unrelated files.',
      },
      note: 'Never paste credentials or private share tokens into Claude Code. The imported artifacts should remain recognizable and independently testable.',
    },
  ],
  assignment: {
    title: 'First GitHub Repository',
    description: 'Submit the repository, an optional public preview, and a note containing the latest commit description plus repository, commit, and push explained in your own words.',
    finished: [
      'The repository exists and its README explains the project.',
      'Both early artifacts are included or linked, and at least one commit is pushed.',
      'The project runs locally or through the provided fallback.',
    ],
    deliverables: [
      'Repository URL',
      'A screenshot or preview URL',
      'The latest commit description',
      'A plain-language explanation of repository, commit, and push',
    ],
    submissionFields: [
      { id: 'sourceUrl', required: true },
      { id: 'projectUrl' },
      { id: 'note', required: true },
    ],
    note: 'Accept the documented fallback when local execution is unavailable. Do not require advanced Git operations or access to a private cloud account.',
  },
})

