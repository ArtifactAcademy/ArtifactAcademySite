import { createBootcampV2Session } from './session-builder'

const personalArtifactInterviewerPrompt = `Help a beginner define an interactive project based on their interests.

First ask them to choose a project category.

Then ask one question at a time.

Rules:
- Each question must contain 4–6 concrete choices and an “Other” option.
- Keep every question under 15 words.
- Adapt the questions to the selected project category.
- Ask no more than seven questions.
- Do not ask the student to describe the entire idea from scratch.
- Prefer decisions about experience, visuals and behavior before technical details.
- Keep the project small enough to finish as a Claude Artifact.

After the interview, produce:

1. Project title
2. Project concept
3. Intended user
4. User experience
5. Visual style
6. Required features
7. Constraints
8. A complete Claude Artifact creation prompt`

const debuggingPrompt = `Current behavior:
[WHAT HAPPENED]

Expected behavior:
[WHAT SHOULD HAVE HAPPENED]

Please:

1. Identify the most likely cause.
2. Propose the smallest safe fix.
3. Preserve all unrelated behavior.
4. Apply the fix.
5. Explain how I should test it.`

export const session02 = createBootcampV2Session({
  id: 'ai-creator-bootcamp-v2-session-02',
  number: 2,
  title: 'Create Something About You',
  lessons: [
    {
      title: 'Choose the Right Project Shape',
      heading: 'Match the interview to the kind of experience',
      objectives: [
        'Choose a small project category connected to a real personal interest.',
        'Adapt questions to games, study tools, visualizers, stories, or business prototypes.',
        'Finish with a structured specification and complete Artifact creation prompt.',
      ],
      paragraphs: [
        'Choose a personality quiz, music visualizer, interactive story, mini game, sports simulator, study tool, travel explorer, fashion or room designer, business idea prototype, or another focused category.',
        'The interview should branch usefully: games ask about goals, obstacles, and rewards; study tools ask about subject, level, and feedback; visualizers ask about movement, input, and atmosphere; stories ask about characters, choices, and endings; business prototypes ask about user, problem, and core action.',
      ],
      prompts: [{ title: 'Personal Artifact Interviewer', prompt: personalArtifactInterviewerPrompt }],
      resources: [{
        title: 'Category question map',
        type: 'Worksheet',
        description: 'Map each category to its most useful experience, visual, and behavior decisions before technical details.',
      }],
      check: {
        question: 'What should a study-tool interview ask about first?',
        options: [
          { id: 'subject', label: 'Subject, learner level, and useful feedback' },
          { id: 'multiplayer', label: 'Multiplayer servers and leaderboards' },
          { id: 'whole', label: 'A complete idea from a blank page' },
        ],
        correctOptionId: 'subject',
        explanation: 'Category-aware questions reduce blank-screen pressure and focus on the decisions that shape the experience.',
      },
      note: 'Keep the project personal without requesting sensitive facts. An interest is enough; private identity details are not required.',
    },
    {
      title: 'Improve Through Conversation',
      heading: 'Describe the gap and request the smallest safe fix',
      objectives: [
        'State what happened and what should have happened.',
        'Ask for the likely cause, smallest safe fix, and a repeatable test.',
        'Know when to continue a chat and when to restart with the latest specification.',
      ],
      paragraphs: [
        'Use a five-step debugging loop: state the current behavior, state the expected behavior, ask for the likely cause, request the smallest safe fix, and test again.',
        'Continue the same chat when preserving the same project and decisions. Start a new chat when the goal changes or the conversation becomes confused, then bring the latest specification and current version into the new chat.',
      ],
      prompts: [{ title: 'Debugging prompt', prompt: debuggingPrompt }],
      resources: [{
        title: 'Continue-or-restart guide',
        type: 'Guide',
        description: 'Continue for the same goal and decisions; restart when the goal changes or the thread is confused, carrying forward the current specification and version.',
      }],
      check: {
        question: 'When should you start a new chat?',
        options: [
          { id: 'confused', label: 'The goal changed or the thread became confused' },
          { id: 'same', label: 'The same project needs one small fix' },
          { id: 'first', label: 'The first output needs one revision' },
        ],
        correctOptionId: 'confused',
        explanation: 'A new chat helps when the context no longer matches the goal, provided the latest specification and current version come with it.',
      },
      note: 'Teach debugging as an observable comparison, not as guessing technical jargon. The student should be able to say how they tested the correction.',
    },
  ],
  assignment: {
    title: 'Personal Interest Project',
    description: 'Submit a working Artifact or project link, one screenshot, the final creation prompt, and a note describing one AI mistake you corrected.',
    finished: [
      'The main experience works and reflects a real student interest.',
      'The student made at least one intentional correction.',
      'The student can explain when they continued or restarted the conversation.',
    ],
    deliverables: [
      'A working Artifact, project, or source link',
      'One screenshot',
      'The final creation prompt',
      'A note describing one AI mistake the student corrected',
    ],
    submissionFields: [
      { id: 'projectUrl', required: true },
      { id: 'sourceUrl' },
      { id: 'imageUrl', required: true },
      { id: 'note', required: true },
    ],
    note: 'Look for a real interest, a working main experience, and evidence that the learner corrected rather than simply accepted an AI output.',
  },
})

