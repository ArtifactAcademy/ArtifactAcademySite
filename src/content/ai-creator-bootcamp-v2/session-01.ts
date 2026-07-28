import { createBootcampV2Session } from './session-builder'

const sharedArtifactInterviewerPrompt = `Help a beginner define an interactive project.

Ask one question at a time.

Rules:
- Each question must contain 4–6 concrete options and an “Other” option.
- Keep every question under 15 words.
- Prioritize visual and playful choices before technical choices.
- Ask no more than seven questions.
- Do not ask the student to describe the entire idea from scratch.

After the interview, produce:

1. Project concept
2. Intended user
3. User experience
4. Visual style
5. Required features
6. Constraints
7. A complete Claude Artifact creation prompt`

const threeJsInterviewerPrompt = `Help a beginner define a small interactive Three.js experience.

Ask one question at a time.

Rules:
- Each question must contain 4–6 concrete choices and an “Other” option.
- Keep every question under 15 words.
- Ask no more than seven questions.
- Prioritize visual and playful choices before technical choices.
- Keep the project small enough to finish in one class.
- Prefer one scene and one main interaction.
- Do not ask the student to explain the entire idea from scratch.

After the interview, produce:

1. Project title
2. One-sentence concept
3. User experience
4. Visual style
5. Required interaction
6. Technical constraints
7. A complete Claude Artifact creation prompt`

const revisionPrompt = `Preserve the current scene structure and main interaction.

Change only these items:

1. [SPECIFIC VISUAL CHANGE]
2. [SPECIFIC INTERACTION CHANGE]
3. [SPECIFIC USABILITY IMPROVEMENT]

Do not add new screens or unrelated features.

After editing:
- test the interaction;
- confirm the scene still loads;
- explain what changed.`

export const session01 = createBootcampV2Session({
  id: 'ai-creator-bootcamp-v2-session-01',
  number: 1,
  title: 'Build Your First 3D World',
  lessons: [
    {
      title: 'Turn Choices Into a Project',
      heading: 'Build a strong prompt from small decisions',
      objectives: [
        'Choose a world, interaction, mood, visual style, surprising feature, input method, and scope boundary.',
        'Use one-question-at-a-time interviews instead of facing a blank prompt.',
        'Keep the first experience to one scene and one main interaction.',
      ],
      paragraphs: [
        'Start with playful choices: space, ocean, nature, fantasy, city, or another world; then choose whether the learner explores, collects, clicks, avoids, transforms, or tries another focused interaction. Add mood, style, one surprise, an input method, and a firm scope boundary.',
        'The reusable interview pattern works for many Artifact projects. The Three.js version narrows it to a scene that can finish in one class. It must not expand into a complex game, multiplayer experience, or multi-page application.',
      ],
      prompts: [
        { title: 'Shared Artifact Interviewer', prompt: sharedArtifactInterviewerPrompt },
        { title: 'Three.js interviewer prompt', prompt: threeJsInterviewerPrompt },
      ],
      resources: [{
        title: 'One-scene scope card',
        type: 'Worksheet',
        description: 'Record the chosen world, interaction, mood, style, surprise, input, and one explicit feature that is out of scope.',
      }],
      check: {
        question: 'Which scope can a beginner finish in one class?',
        options: [
          { id: 'scene', label: 'One scene with one clear interaction' },
          { id: 'multiplayer', label: 'A multiplayer game with several levels' },
          { id: 'platform', label: 'A multi-page creator platform' },
        ],
        correctOptionId: 'scene',
        explanation: 'One scene and one main interaction create enough room to generate, test, and revise during the session.',
      },
      note: 'Optimize for excitement and agency. Technical ambition should never crowd out a visible, working first result.',
    },
    {
      title: 'Generate, Test and Direct',
      heading: 'Test the experience, then direct three precise changes',
      objectives: [
        'Verify that the Artifact loads and makes its main interaction obvious.',
        'Check visible instructions, mood, and the selected mouse, keyboard, touch, or automatic input.',
        'Make one visual change, one interaction change, and one usability improvement.',
      ],
      paragraphs: [
        'Test before revising: Does it load? Is the main interaction obvious? Are instructions visible? Does it match the selected mood? Does it work with the chosen input?',
        'Direct the revision instead of asking for a broad redesign. Preserve the scene structure and main interaction, name three specific changes, test again, and ask Claude to explain what changed.',
      ],
      prompts: [{ title: 'Revision pattern', prompt: revisionPrompt }],
      resources: [{
        title: 'First-world test checklist',
        type: 'Guide',
        description: 'Check loading, instructions, mood, input, one clear interaction, and the three intentional revisions with keyboard or touch alternatives where needed.',
      }],
      check: {
        question: 'What makes the revision prompt safe and focused?',
        options: [
          { id: 'preserve', label: 'It preserves structure and names three changes' },
          { id: 'restart', label: 'It asks Claude to restart everything' },
          { id: 'more', label: 'It adds unrelated screens and features' },
        ],
        correctOptionId: 'preserve',
        explanation: 'Preserving unrelated behavior makes each requested change easier to test and explain.',
      },
      note: 'A successful first Artifact is one the student can operate and explain, not the most complicated scene in the room.',
    },
  ],
  assignment: {
    title: 'Three.js Starter World',
    description: 'Submit a working project or Artifact link, a screenshot, the final creation prompt, and a note describing one intentional revision.',
    finished: [
      'The experience loads without visible errors.',
      'It has one clear interaction and visible instructions.',
      'It matches the selected mood, and the student can explain what changed.',
    ],
    deliverables: [
      'A working project, Artifact, or source link',
      'A screenshot',
      'The final creation prompt',
      'A note describing one intentional revision',
    ],
    submissionFields: [
      { id: 'projectUrl', required: true },
      { id: 'sourceUrl' },
      { id: 'imageUrl', required: true },
      { id: 'note', required: true },
    ],
    note: 'Review excitement, clarity, and student agency before code quality. Do not request private project access or credentials.',
  },
})

