import { createBootcampV2Session } from './session-builder'

const designInterviewerPrompt = `Help a beginner define a personal portfolio design system.

Ask one question at a time.

Rules:
- Give 4–6 concrete choices and an “Other” option.
- Keep each question under 15 words.
- Ask no more than seven questions.
- Ask about emotional direction before colors and components.
- Avoid requiring professional design vocabulary.
- Do not imitate one specific real website or brand.

After the interview, produce:

1. Identity summary
2. Intended audience
3. Visual direction
4. Color roles
5. Typography direction
6. Layout rules
7. Component rules
8. Motion rules
9. Image style
10. Writing voice
11. Accessibility rules
12. Choices to avoid
13. A complete prompt for a portfolio homepage mockup`

export const session04 = createBootcampV2Session({
  id: 'ai-creator-bootcamp-v2-session-04',
  number: 4,
  title: 'Design Your Digital Identity',
  lessons: [
    {
      title: 'Choose the Visual Direction',
      heading: 'Choose the feeling before choosing components',
      objectives: [
        'Choose a visual direction, color mode, shape language, energy, priority project, and memorable visitor takeaway.',
        'Name visual choices the portfolio should avoid.',
        'Use beginner-friendly choices instead of professional design jargon.',
      ],
      paragraphs: [
        'Choose whether the portfolio feels minimal, cinematic, playful, editorial, futuristic, or something else; light, dark, or adaptive; rounded, sharp, or mixed; calm, energetic, or dramatic. Then decide which project gets visual priority and what visitors should remember.',
        'Start with emotional direction before colors and components. The goal is a coherent personal system, not an imitation of one recognizable website or brand.',
      ],
      prompts: [{ title: 'Design Interviewer', prompt: designInterviewerPrompt }],
      resources: [{
        title: 'Visual-direction decision sheet',
        type: 'Worksheet',
        description: 'Capture direction, mode, shape, energy, priority project, visitor takeaway, and choices to avoid.',
      }],
      check: {
        question: 'Which decision should come before exact colors?',
        options: [
          { id: 'emotion', label: 'The emotional and visual direction' },
          { id: 'copy', label: 'A website to imitate exactly' },
          { id: 'random', label: 'A random component library' },
        ],
        correctOptionId: 'emotion',
        explanation: 'Emotional direction gives later colors, type, layout, motion, and imagery a shared purpose.',
      },
      note: 'Ask what the learner wants visitors to feel and remember. Avoid making personal identity depend on copying a real brand.',
    },
    {
      title: 'Create the Design Bible',
      heading: 'Turn visual preferences into reusable rules',
      objectives: [
        'Create a design-bible.md with identity, audience, visual, type, layout, component, motion, image, voice, accessibility, and avoid sections.',
        'Define semantic color roles instead of a pile of arbitrary values.',
        'Check that the mockup visibly follows the written design rules.',
      ],
      paragraphs: [
        'Create `design-bible.md` with these sections: Identity, Audience, Visual Direction, Color Roles, Typography, Layout Rules, Components, Motion, Image Style, Writing Voice, Accessibility, and Avoid.',
        'Describe Background, Surface, Primary text, Secondary text, Accent, Success, and Warning as semantic roles. Include readable contrast, visible focus, keyboard access, reduced-motion behavior, and text alternatives for meaningful visuals.',
      ],
      resources: [{
        title: 'Design Bible template',
        type: 'Template',
        description: 'A Markdown outline for identity, audience, visual direction, semantic color roles, typography, layout, components, motion, imagery, voice, accessibility, and choices to avoid.',
      }],
      check: {
        question: 'Which color guidance is easiest to reuse?',
        options: [
          { id: 'roles', label: 'Background, surface, text, accent, success, and warning roles' },
          { id: 'random', label: 'A different random color on each page' },
          { id: 'vague', label: 'Use nice colors everywhere' },
        ],
        correctOptionId: 'roles',
        explanation: 'Semantic roles explain what a color does, making the system easier to apply consistently and accessibly.',
      },
      note: 'The mockup is evidence that the rules work. If a rule cannot guide a visible choice, make it more concrete.',
    },
  ],
  assignment: {
    title: 'Design Bible and Mockup',
    description: 'Submit design-bible.md, one homepage mockup or style board, and one sentence describing what visitors should remember.',
    finished: [
      'The design bible contains usable rules and explicit accessibility guidance.',
      'The mockup visibly follows the rules and is more than a Markdown document.',
      'The student can name at least one visual choice the portfolio should avoid.',
    ],
    deliverables: [
      'design-bible.md',
      'One homepage mockup or style board',
      'One sentence describing what visitors should remember',
    ],
    submissionFields: [
      { id: 'projectUrl', required: true },
      { id: 'sourceUrl' },
      { id: 'imageUrl', required: true },
      { id: 'note', required: true },
    ],
    note: 'The output must be visual as well as written. Review coherence, accessibility, and whether the rules can guide later portfolio work.',
  },
})

