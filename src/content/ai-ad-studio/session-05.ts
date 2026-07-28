import type { LearningSession } from '../types'

const instructor = 'Artifact Academy'

const storyConceptsPrompt = `Create five short advertisement story concepts for this fictional product.

Product:
[PRODUCT PASSPORT]

Advertising angle:
[CHOSEN ANGLE]

Each story must fit into four visual beats:

1. Situation
2. Discovery
3. Transformation
4. Final product moment

Each beat should be visually distinct and understandable without dialogue.

Keep the story suitable for a 6-to-12-second video.`

const storyboardBreakdownPrompt = `Turn this story into a four-frame commercial storyboard.

Story:
[STORY]

For each frame provide:

- frame purpose
- subject
- action
- camera framing
- camera movement if animated
- lighting
- environment
- continuity details
- approximate duration
- optional sound or text cue

Preserve the established product and brand consistency rules.`

export const session05: LearningSession = {
  id: 'ai-ad-studio-session-05',
  number: 5,
  title: 'Turn the Idea Into a Story',
  items: [
    {
      id: 'ai-ad-studio-session-05-lesson-01',
      sessionId: 'ai-ad-studio-session-05',
      sessionNumber: 5,
      position: 1,
      title: 'Four-Beat Ad Structure',
      kind: 'lesson',
      durationMinutes: 15,
      blocks: [
        { id: 's05-four-beat-video', type: 'video', title: 'Four-Beat Ad Structure walkthrough', durationMinutes: 5, status: 'available' },
        {
          id: 's05-four-beat-objectives',
          type: 'objectives',
          items: ['Use a situation, discovery, transformation, and final product moment.', 'Generate five short story concepts for one advertising angle.', 'Choose a story that works visually without a long explanation.'],
        },
        { id: 's05-story-structure-heading', type: 'heading', level: 2, text: 'Four visual beats' },
        {
          id: 's05-story-structure-paragraph',
          type: 'paragraph',
          text: 'Build the story from four beats: situation, discovery, transformation, and final product moment. The sequence should communicate its beginning, change, and ending through images rather than relying on dialogue.',
        },
        { id: 's05-story-concepts-prompt', type: 'prompt', title: 'Story concepts', prompt: storyConceptsPrompt },
        {
          id: 's05-story-check',
          type: 'comprehension-check',
          question: 'What is the job of the final product moment?',
          options: [
            { id: 'new-story', label: 'Introduce a separate new story' },
            { id: 'resolve', label: 'Resolve the sequence with a clear, memorable product image' },
            { id: 'explain', label: 'Add a long spoken explanation' },
          ],
          correctOptionId: 'resolve',
          explanation: 'The final beat should make the product and campaign idea feel like the clear conclusion of the short story.',
        },
        {
          id: 's05-four-beat-note',
          type: 'instructor-note',
          instructor,
          message: 'Keep every beat visually distinct and necessary. If removing a frame makes no difference, the sequence needs a stronger change or fewer ideas.',
        },
      ],
    },
    {
      id: 'ai-ad-studio-session-05-lesson-02',
      sessionId: 'ai-ad-studio-session-05',
      sessionNumber: 5,
      position: 2,
      title: 'Plan the Frames',
      kind: 'lesson',
      durationMinutes: 15,
      blocks: [
        { id: 's05-plan-frames-video', type: 'video', title: 'Plan the Frames walkthrough', durationMinutes: 5, status: 'available' },
        {
          id: 's05-plan-frames-objectives',
          type: 'objectives',
          items: ['Give each frame one purpose and action.', 'Choose deliberate framing, lighting, duration, and continuity details.', 'Plan camera movement, sound, or text only where it supports the story.'],
        },
        { id: 's05-shot-plan-heading', type: 'heading', level: 2, text: 'Define each shot before generating it' },
        {
          id: 's05-shot-plan-paragraph',
          type: 'paragraph',
          text: 'Choose one story and define the purpose, subject, action, shot size, lighting, environment, continuity details, and duration of each frame. Planning these choices first makes image generation and later animation more controlled.',
        },
        { id: 's05-storyboard-prompt', type: 'prompt', title: 'Storyboard breakdown', prompt: storyboardBreakdownPrompt },
        {
          id: 's05-continuity-resource',
          type: 'resource',
          resources: [{
            id: 's05-frame-checklist',
            title: 'Frame continuity checklist',
            type: 'Worksheet',
            description: 'For every frame, check product design, shot purpose, subject action, camera framing, lighting, environment, continuity, approximate duration, and optional sound or text.',
          }],
        },
        {
          id: 's05-frame-check',
          type: 'comprehension-check',
          question: 'Which continuity detail is most important across the four frames?',
          options: [
            { id: 'mutation', label: 'Changing the product’s materials in every shot' },
            { id: 'recognition', label: 'Keeping the established product design recognizable' },
            { id: 'random', label: 'Using an unrelated visual style in each frame' },
          ],
          correctOptionId: 'recognition',
          explanation: 'The frames can change shot size and action while the same product and brand world remain recognizable.',
        },
        {
          id: 's05-plan-note',
          type: 'instructor-note',
          instructor,
          message: 'Use shot size deliberately. A wide frame explains the situation; a close frame can reveal a feature; the ending should give the product a clear final moment.',
        },
      ],
    },
    {
      id: 'ai-ad-studio-session-05-artifact',
      sessionId: 'ai-ad-studio-session-05',
      sessionNumber: 5,
      position: 3,
      title: 'Four-Frame Storyboard',
      kind: 'assignment',
      durationMinutes: 30,
      blocks: [
        { id: 's05-artifact-heading', type: 'heading', level: 2, text: 'Build and submit' },
        {
          id: 's05-artifact-paragraph',
          type: 'paragraph',
          text: 'Generate and assemble four storyboard frames. Another person should understand the advertisement’s beginning, middle, and ending by viewing the frames.',
        },
        {
          id: 's05-artifact-objectives',
          type: 'objectives',
          items: ['Preserve the product design in every frame.', 'Make every frame advance the story with a deliberate shot size.', 'Connect each frame visually to the next.'],
        },
        {
          id: 's05-artifact-note',
          type: 'instructor-note',
          instructor,
          message: 'Optional homework: Create one alternate first frame designed to stop someone from scrolling.',
        },
        {
          id: 's05-artifact-assignment',
          type: 'artifact-assignment',
          assignment: {
            title: 'Four-Frame Storyboard',
            description: 'Submit one externally hosted storyboard image or project link containing all four frames, plus a note about the continuity or story decision you revised.',
            deliverables: ['Four assembled storyboard frames', 'A recognizable product and deliberate shot size in every frame', 'A note about one continuity or story revision'],
            submissionFields: [
              { id: 'imageUrl' },
              { id: 'projectUrl' },
              { id: 'note', required: true },
            ],
          },
        },
      ],
    },
  ],
}
