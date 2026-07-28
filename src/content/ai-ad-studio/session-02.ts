import type { LearningSession } from '../types'

const instructor = 'Artifact Academy'

const creativeDirectionPrompt = `Act as a creative director.

Product Passport:
[PASTE PRODUCT PASSPORT]

Develop three clearly different visual directions for this fictional product.

For each direction include:

- Direction name
- Emotional tone
- Color-family description
- Materials and textures
- Lighting style
- Shapes and composition
- Environment
- Photography or illustration style
- What makes the direction memorable
- What could go wrong

Do not reference or imitate one specific real brand.`

const brandWorldGuidePrompt = `Turn this selected creative direction into a reusable Brand World Guide.

Product:
[PRODUCT]

Selected direction:
[DIRECTION]

Define:

1. Three core personality words.
2. Primary and supporting color descriptions.
3. Preferred materials.
4. Preferred lighting.
5. Preferred backgrounds and environments.
6. Camera and composition rules.
7. Shapes and visual motifs.
8. Typography direction without naming a required paid font.
9. Five visual rules to follow.
10. Five visual choices to avoid.
11. A reusable image-generation style suffix.

Keep the rules concrete enough to use across future prompts.`

const brandWorldImagePrompt = `Create an editorial brand-world moodboard for [PRODUCT NAME].

Creative direction:
[PASTE STYLE SUMMARY]

Include abstract representations of:
- product materials
- lighting
- environment
- color relationships
- shapes and visual motifs

Sophisticated composition, cohesive art direction, presentation-board format, no real logos, no copyrighted characters, minimal readable text.`

export const session02: LearningSession = {
  id: 'ai-ad-studio-session-02',
  number: 2,
  title: 'Build the Brand World',
  items: [
    {
      id: 'ai-ad-studio-session-02-lesson-01',
      sessionId: 'ai-ad-studio-session-02',
      sessionNumber: 2,
      position: 1,
      title: 'From Product to Visual Language',
      kind: 'lesson',
      durationMinutes: 15,
      blocks: [
        { id: 's02-visual-language-video', type: 'video', title: 'From Product to Visual Language walkthrough', durationMinutes: 5, status: 'available' },
        {
          id: 's02-visual-language-objectives',
          type: 'objectives',
          items: ['Recognize the elements that make a brand world larger than a logo or palette.', 'Develop three distinct visual directions.', 'Select references without copying one specific brand.'],
        },
        { id: 's02-brand-world-heading', type: 'heading', level: 2, text: 'A brand world is a visual system' },
        {
          id: 's02-brand-world-paragraph',
          type: 'paragraph',
          text: 'A brand world is not just a logo or color palette. It includes materials, lighting, environments, shapes, camera style, texture, mood, typography direction, and emotional tone. Select three reference directions without copying a specific brand.',
        },
        { id: 's02-creative-direction-prompt', type: 'prompt', title: 'Creative direction options', prompt: creativeDirectionPrompt },
        {
          id: 's02-direction-check',
          type: 'comprehension-check',
          question: 'What makes three creative directions meaningfully different?',
          options: [
            { id: 'palette-only', label: 'Only changing one accent color' },
            { id: 'system', label: 'Changing mood, materials, lighting, environment, and composition as a system' },
            { id: 'brand-copy', label: 'Imitating three recognizable real brands' },
          ],
          correctOptionId: 'system',
          explanation: 'A direction becomes distinct when several related visual choices work together toward a different emotional result.',
        },
        {
          id: 's02-visual-language-note',
          type: 'instructor-note',
          instructor,
          message: 'Choose a direction for its fit with the Product Passport and its creative potential—not because it looks like a familiar brand.',
        },
      ],
    },
    {
      id: 'ai-ad-studio-session-02-lesson-02',
      sessionId: 'ai-ad-studio-session-02',
      sessionNumber: 2,
      position: 2,
      title: 'Build a Consistency Guide',
      kind: 'lesson',
      durationMinutes: 15,
      blocks: [
        { id: 's02-consistency-guide-video', type: 'video', title: 'Build a Consistency Guide walkthrough', durationMinutes: 5, status: 'available' },
        {
          id: 's02-consistency-guide-objectives',
          type: 'objectives',
          items: ['Choose one visual direction.', 'Convert a creative direction into concrete reusable rules.', 'Create a style suffix for future image-generation prompts.'],
        },
        { id: 's02-consistency-heading', type: 'heading', level: 2, text: 'Turn a direction into rules' },
        {
          id: 's02-consistency-paragraph',
          type: 'paragraph',
          text: 'A useful guide tells you what to repeat and what to avoid. Make rules specific enough that another creator could use them to produce an image that belongs in the same visual world.',
        },
        { id: 's02-brand-guide-prompt', type: 'prompt', title: 'Brand World Guide', prompt: brandWorldGuidePrompt },
        {
          id: 's02-guide-resource',
          type: 'resource',
          resources: [{
            id: 's02-brand-world-guide-fields',
            title: 'Brand World Guide checklist',
            type: 'Template',
            description: 'Personality, colors, materials, lighting, environments, camera rules, motifs, typography direction, five rules to follow, five choices to avoid, and one reusable style suffix.',
          }],
        },
        {
          id: 's02-guide-check',
          type: 'comprehension-check',
          question: 'Which rule is most reusable in a future image prompt?',
          options: [
            { id: 'nice', label: 'Make it look nice' },
            { id: 'specific', label: 'Use soft side lighting, brushed metal, and generous negative space' },
            { id: 'random', label: 'Try a completely new style every time' },
          ],
          correctOptionId: 'specific',
          explanation: 'Concrete descriptions can be repeated and evaluated; vague taste words cannot reliably guide consistent outputs.',
        },
        {
          id: 's02-consistency-note',
          type: 'instructor-note',
          instructor,
          message: 'The guide is successful when it helps you reject attractive images that do not belong to this product world.',
        },
      ],
    },
    {
      id: 'ai-ad-studio-session-02-artifact',
      sessionId: 'ai-ad-studio-session-02',
      sessionNumber: 2,
      position: 3,
      title: 'Brand World Board',
      kind: 'assignment',
      durationMinutes: 30,
      blocks: [
        { id: 's02-artifact-heading', type: 'heading', level: 2, text: 'Build and submit' },
        {
          id: 's02-artifact-paragraph',
          type: 'paragraph',
          text: 'Create one board in Canva, a slide, an image editor, or another simple layout tool. A classmate should be able to see it and predict what future product images should look like.',
        },
        {
          id: 's02-artifact-objectives',
          type: 'objectives',
          items: ['Include the product name, three personality words, and color swatches or descriptions.', 'Include two material or texture references, two environment references, and one lighting reference.', 'Include one approved product image and one sentence describing the visual world.'],
        },
        { id: 's02-brand-world-image-prompt', type: 'prompt', title: 'Image-generation prompt', prompt: brandWorldImagePrompt },
        {
          id: 's02-artifact-note',
          type: 'instructor-note',
          instructor,
          message: 'Optional homework: Create a second brand-world board in a deliberately opposite direction and compare the two.',
        },
        {
          id: 's02-artifact-assignment',
          type: 'artifact-assignment',
          assignment: {
            title: 'Brand World Board',
            description: 'Submit an externally hosted image of the board or a project link, plus notes that state the visual direction you chose.',
            deliverables: ['One complete Brand World Board', 'One approved product image within the board', 'A note naming the selected direction and why it fits'],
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
