import type { LearningSession } from '../types'

const instructor = 'Artifact Academy'

const advertisingAnglesPrompt = `Product Passport:
[PRODUCT PASSPORT]

Generate six possible advertising angles for this fictional product.

For each angle include:

- target situation
- main emotional hook
- one-sentence message
- headline
- supporting line
- suggested visual scene

Make the six angles meaningfully different.

Avoid fake statistics, guaranteed outcomes, manipulative urgency, and unsupported claims.`

const compositionPlanPrompt = `Help me design a static advertisement.

Product:
[PRODUCT]

Chosen advertising angle:
[ANGLE]

Headline:
[HEADLINE]

Create three composition options.

For each option describe:

- product placement
- background
- camera angle
- negative space
- headline placement
- supporting-text placement
- focal point
- why the hierarchy works

The design should be understandable in two seconds.`

export const session04: LearningSession = {
  id: 'ai-ad-studio-session-04',
  number: 4,
  title: 'Create the First Advertisement',
  items: [
    {
      id: 'ai-ad-studio-session-04-lesson-01',
      sessionId: 'ai-ad-studio-session-04',
      sessionNumber: 4,
      position: 1,
      title: 'One Ad, One Message',
      kind: 'lesson',
      durationMinutes: 15,
      blocks: [
        { id: 's04-one-message-video', type: 'video', title: 'One Ad, One Message walkthrough', durationMinutes: 5, status: 'available' },
        {
          id: 's04-one-message-objectives',
          type: 'objectives',
          items: ['Focus an advertisement on one audience and one message.', 'Generate six meaningfully different advertising angles.', 'Choose one emotional hook without unsupported claims.'],
        },
        { id: 's04-message-heading', type: 'heading', level: 2, text: 'An advertisement should not explain everything' },
        {
          id: 's04-message-paragraph',
          type: 'paragraph',
          text: 'A simple ad needs one audience, one message, one dominant visual, one headline, and one action or emotional takeaway. Too many competing ideas make the product harder to understand quickly.',
        },
        { id: 's04-angles-prompt', type: 'prompt', title: 'Advertising angles', prompt: advertisingAnglesPrompt },
        { id: 's04-decision-heading', type: 'heading', level: 3, text: 'Student decision' },
        {
          id: 's04-decision-paragraph',
          type: 'paragraph',
          text: 'Compare the six angles and choose one. The strongest choice should fit the Product Passport, give the dominant visual a clear job, and be understandable without fake statistics, guarantees, or manipulative urgency.',
        },
        {
          id: 's04-message-check',
          type: 'comprehension-check',
          question: 'Which ad direction is clearest?',
          options: [
            { id: 'everything', label: 'Every feature, audience, slogan, and use case at once' },
            { id: 'single', label: 'One audience, one visual, and one emotional message' },
            { id: 'guarantee', label: 'A guaranteed outcome supported by an invented statistic' },
          ],
          correctOptionId: 'single',
          explanation: 'A focused message gives the viewer one clear idea to notice and remember.',
        },
        {
          id: 's04-message-note',
          type: 'instructor-note',
          instructor,
          message: 'If the angle needs a paragraph to make sense, narrow it. The ad should communicate its central idea within a few seconds.',
        },
      ],
    },
    {
      id: 'ai-ad-studio-session-04-lesson-02',
      sessionId: 'ai-ad-studio-session-04',
      sessionNumber: 4,
      position: 2,
      title: 'Visual Hierarchy',
      kind: 'lesson',
      durationMinutes: 15,
      blocks: [
        { id: 's04-hierarchy-video', type: 'video', title: 'Visual Hierarchy walkthrough', durationMinutes: 5, status: 'available' },
        {
          id: 's04-hierarchy-objectives',
          type: 'objectives',
          items: ['Plan what viewers notice first, second, and last.', 'Use placement, camera angle, negative space, and scale to control attention.', 'Separate image generation from readable text layout.'],
        },
        { id: 's04-hierarchy-heading', type: 'heading', level: 2, text: 'Plan the order of attention' },
        {
          id: 's04-hierarchy-paragraph',
          type: 'paragraph',
          text: 'Decide what viewers notice first, what they notice second, and what they understand last. The focal point, product placement, negative space, and headline position should make that order intentional.',
        },
        { id: 's04-composition-prompt', type: 'prompt', title: 'Ad composition plan', prompt: compositionPlanPrompt },
        {
          id: 's04-text-resource',
          type: 'resource',
          resources: [{
            id: 's04-text-workflow',
            title: 'Image-and-text workflow',
            type: 'Guide',
            description: 'Generate the visual without important readable text. Add the headline and any supporting line afterward in Canva, Adobe Express, or another simple layout tool.',
          }],
        },
        {
          id: 's04-hierarchy-check',
          type: 'comprehension-check',
          question: 'Why is negative space useful in this advertisement?',
          options: [
            { id: 'empty', label: 'It leaves the design unfinished' },
            { id: 'attention', label: 'It separates elements and gives the focal point and headline room' },
            { id: 'more', label: 'It creates space for as many messages as possible' },
          ],
          correctOptionId: 'attention',
          explanation: 'Intentional negative space improves hierarchy by reducing competition around the dominant visual and message.',
        },
        {
          id: 's04-hierarchy-note',
          type: 'instructor-note',
          instructor,
          message: 'Test the design at a glance. If you cannot identify the product and message quickly, remove or reposition something before adding more.',
        },
      ],
    },
    {
      id: 'ai-ad-studio-session-04-artifact',
      sessionId: 'ai-ad-studio-session-04',
      sessionNumber: 4,
      position: 3,
      title: 'Static Product Advertisement',
      kind: 'assignment',
      durationMinutes: 30,
      blocks: [
        { id: 's04-artifact-heading', type: 'heading', level: 2, text: 'Build and submit' },
        {
          id: 's04-artifact-paragraph',
          type: 'paragraph',
          text: 'Produce one square or portrait advertisement. A viewer should be able to identify the product and main message within a few seconds.',
        },
        {
          id: 's04-artifact-objectives',
          type: 'objectives',
          items: ['Include the product image and headline.', 'Use an optional supporting line only if it helps the single message.', 'Create clear visual hierarchy that follows the established brand direction.'],
        },
        {
          id: 's04-artifact-note',
          type: 'instructor-note',
          instructor,
          message: 'Optional homework: Resize the advertisement into a second format such as a vertical story.',
        },
        {
          id: 's04-artifact-assignment',
          type: 'artifact-assignment',
          assignment: {
            title: 'Static Product Advertisement',
            description: 'Submit the finished advertisement image, an optional editable project link, and a short note about the hierarchy or revision you chose.',
            deliverables: ['One square or portrait static advertisement', 'A product image and headline with clear hierarchy', 'A short note explaining one intentional composition or revision choice'],
            submissionFields: [
              { id: 'imageUrl', required: true },
              { id: 'projectUrl' },
              { id: 'note', required: true },
            ],
          },
        },
      ],
    },
  ],
}
