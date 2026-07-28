import { contextWindowPackingLab } from '../shared/context-window-packing-lab'
import { createBootcampV2Session } from './session-builder'

const contextComparisonPrompt = `We are testing how context changes an AI result.

Goal:
[GOAL]

Evaluate the four request versions below.

For each version, score:

- clarity
- relevance
- consistency
- risk of misunderstanding
- amount of correction likely required

Then explain which context changed the answer most and why.

Requests:
[PASTE FOUR REQUEST VERSIONS]`

const contextPackPrompt = `Help me create a reusable AI context pack.

Ask one short question at a time.

Do not request sensitive personal information.

After no more than seven questions, produce drafts for:

1. context/about-me.md
2. context/interests.md
3. context/project-ideas.md
4. README.md

The README must identify which files are authoritative and what an AI agent should read before making changes.

Use only facts I provided. Mark missing information instead of inventing it.`

export const session03 = createBootcampV2Session({
  id: 'ai-creator-bootcamp-v2-session-03',
  number: 3,
  title: 'Give AI Better Context',
  lessons: [
    {
      title: 'Run the Context Experiment',
      heading: 'Compare weak, structured, example-rich, and file-backed context',
      objectives: [
        'Compare a vague request, a structured prompt, a prompt with examples, and a request with reference files and prior decisions.',
        'Evaluate accuracy, consistency, repetition, corrections, and preservation of earlier choices.',
        'Pack only useful information into a limited context window.',
      ],
      paragraphs: [
        'Run the same goal through four request versions: one vague sentence; a structured prompt; the structured prompt with examples; and the prompt with reference files plus previous decisions. Compare the results instead of assuming that more text is always better.',
        'Useful context changes the answer by clarifying the goal, grounding relevant facts, preserving decisions, or defining the output. Irrelevant history, unrelated personal detail, and conflicting instructions consume attention without helping the task.',
      ],
      prompts: [{ title: 'Context comparison prompt', prompt: contextComparisonPrompt }],
      resources: [{
        title: 'Four-request comparison sheet',
        type: 'Worksheet',
        description: 'Record accuracy, consistency, repetition, required corrections, and preservation of earlier choices for all four request versions.',
      }],
      extraBlocks: [{
        id: 'v2-s03-context-packing-lab',
        type: 'interactive-lab',
        lab: 'context-window-packing',
        config: contextWindowPackingLab,
      }],
      check: {
        question: 'Which context addition is most likely to improve consistency?',
        options: [
          { id: 'decisions', label: 'Relevant reference files and previous decisions' },
          { id: 'history', label: 'Unrelated old conversation history' },
          { id: 'conflict', label: 'A conflicting instruction' },
        ],
        correctOptionId: 'decisions',
        explanation: 'Relevant sources and prior decisions help the model preserve the choices that matter to the current result.',
      },
      note: 'The shared packing lab is the same deterministic learning tool used by the original course, but this successor uses its own block ID so student completion cannot cross course versions.',
    },
    {
      title: 'Build the Context Pack',
      heading: 'Move reusable facts and decisions into authoritative files',
      objectives: [
        'Draft about-me, interests, and project-ideas context files without sensitive information.',
        'Write a README that explains purpose, folders, authoritative files, reading order, and protected decisions.',
        'Use only provided facts and mark gaps instead of inventing details.',
      ],
      paragraphs: [
        '`context/about-me.md` records current stage, interests, strengths, goals, and preferred learning style. `context/interests.md` records enjoyed topics, visual preferences, project categories, and things the learner does not want to build. `context/project-ideas.md` records active projects, future ideas, questions, and skills to develop.',
        'The README explains the project purpose, important folders, authoritative files, what Claude should read first, and what must not change without permission. This turns temporary chat context into a durable source of truth.',
      ],
      prompts: [{ title: 'Context pack prompt', prompt: contextPackPrompt }],
      resources: [{
        title: 'Context pack file templates',
        type: 'Template',
        description: 'Starter headings for about-me.md, interests.md, project-ideas.md, and a README with source-of-truth and change-boundary sections.',
      }],
      check: {
        question: 'What should happen when a personal fact is missing?',
        options: [
          { id: 'mark', label: 'Mark it missing for the learner to review' },
          { id: 'invent', label: 'Invent a plausible detail' },
          { id: 'private', label: 'Request a home address instead' },
        ],
        correctOptionId: 'mark',
        explanation: 'A context pack is trustworthy only when it separates provided facts from information that still needs review.',
      },
      note: 'Do not request sensitive personal information. The pack should help a new chat understand the learner without exposing private contact details or credentials.',
    },
  ],
  assignment: {
    title: 'Personal AI Context Pack',
    description: 'Submit the four Markdown files through a project or source link, plus a note identifying the authoritative reading order.',
    finished: [
      'Each file has a clear, reusable, non-sensitive purpose.',
      'The README identifies authoritative files and what Claude should read first.',
      'A new chat could understand the learner’s goals without repeating the full interview.',
    ],
    deliverables: [
      'context/about-me.md',
      'context/interests.md',
      'context/project-ideas.md',
      'README.md with authoritative files and protected decisions',
    ],
    submissionFields: [
      { id: 'projectUrl', required: true },
      { id: 'sourceUrl' },
      { id: 'note', required: true },
    ],
    note: 'Review for useful, non-sensitive facts and a clear source-of-truth hierarchy. Missing information should be visible, never fabricated.',
  },
})

