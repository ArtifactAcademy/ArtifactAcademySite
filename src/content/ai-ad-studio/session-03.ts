import type { LearningSession } from '../types'

const instructor = 'Artifact Academy'

const productLockPrompt = `Create a Product Lock Sheet for this fictional product.

Product description:
[PRODUCT DESCRIPTION]

Current approved image:
[DESCRIBE OR ATTACH IMAGE]

Define the product’s fixed visual features:

- silhouette
- proportions
- materials
- colors
- identifying details
- feature placement
- scale
- elements that must never change

Then produce a reusable consistency paragraph I can paste into every future image prompt.`

const heroShotPrompt = `Create a premium hero photograph of [PRODUCT NAME].

Product consistency rules:
[PRODUCT LOCK PARAGRAPH]

Brand world:
[BRAND WORLD STYLE]

Composition:
- full product visible
- clear silhouette
- controlled studio setting
- intentional negative space
- realistic shadows
- no additional product variations
- no readable text`

const lifestyleShotPrompt = `Show [PRODUCT NAME] being used by [INTENDED USER] in [ENVIRONMENT].

Product consistency rules:
[PRODUCT LOCK PARAGRAPH]

The product must remain the visual focus.

Brand world:
[BRAND WORLD STYLE]

Natural interaction, believable scale, clear use case, editorial advertising photography, no real logos, no readable text.`

const detailShotPrompt = `Create a close-up advertising image highlighting this feature of [PRODUCT NAME]:

[FEATURE]

Product consistency rules:
[PRODUCT LOCK PARAGRAPH]

Show material quality, texture, and function clearly. Use the established brand lighting and color direction. No readable text.`

export const session03: LearningSession = {
  id: 'ai-ad-studio-session-03',
  number: 3,
  title: 'Make the Product Look Real',
  items: [
    {
      id: 'ai-ad-studio-session-03-lesson-01',
      sessionId: 'ai-ad-studio-session-03',
      sessionNumber: 3,
      position: 1,
      title: 'The Consistency Problem',
      kind: 'lesson',
      durationMinutes: 15,
      blocks: [
        { id: 's03-consistency-video', type: 'video', title: 'The Consistency Problem walkthrough', durationMinutes: 5, status: 'available' },
        {
          id: 's03-consistency-objectives',
          type: 'objectives',
          items: ['Recognize common visual mutations in AI-generated products.', 'Define the product’s non-negotiable visual features.', 'Create a reusable consistency paragraph.'],
        },
        { id: 's03-problem-heading', type: 'heading', level: 2, text: 'Lock the product before changing the shot' },
        {
          id: 's03-problem-paragraph',
          type: 'paragraph',
          text: 'AI-generated products often change between images: shapes shift, materials change, buttons and features move, scale becomes inconsistent, and details multiply or disappear. A Product Lock Sheet separates what must stay fixed from what can change.',
        },
        {
          id: 's03-lock-resource',
          type: 'resource',
          resources: [{
            id: 's03-product-lock-sheet',
            title: 'Product Lock Sheet',
            type: 'Worksheet',
            description: 'Define the overall silhouette, main proportions, materials, main color, secondary accents, controls or identifying details, fictional-mark placement, and every feature that must never change.',
          }],
        },
        { id: 's03-lock-prompt', type: 'prompt', title: 'Product Lock Sheet', prompt: productLockPrompt },
        {
          id: 's03-consistency-check',
          type: 'comprehension-check',
          question: 'Which detail belongs on a Product Lock Sheet?',
          options: [
            { id: 'random-background', label: 'A different random background for every image' },
            { id: 'fixed-feature', label: 'The fixed location of the product’s identifying control' },
            { id: 'new-product', label: 'A new product category for each shot' },
          ],
          correctOptionId: 'fixed-feature',
          explanation: 'A fixed identifying detail helps viewers recognize the same designed object across different images.',
        },
        {
          id: 's03-consistency-note',
          type: 'instructor-note',
          instructor,
          message: 'Do not solve inconsistency by accepting the first attractive image. Compare outputs against the lock sheet and revise the weakest mismatch deliberately.',
        },
      ],
    },
    {
      id: 'ai-ad-studio-session-03-lesson-02',
      sessionId: 'ai-ad-studio-session-03',
      sessionNumber: 3,
      position: 2,
      title: 'Create Useful Product Shots',
      kind: 'lesson',
      durationMinutes: 15,
      blocks: [
        { id: 's03-product-shots-video', type: 'video', title: 'Create Useful Product Shots walkthrough', durationMinutes: 5, status: 'available' },
        {
          id: 's03-product-shots-objectives',
          type: 'objectives',
          items: ['Distinguish a hero, lifestyle, and detail shot.', 'Keep the Product Lock paragraph in every prompt.', 'Change the role of the image without changing the product design.'],
        },
        { id: 's03-shot-roles-heading', type: 'heading', level: 2, text: 'Three useful image roles' },
        {
          id: 's03-shot-roles-paragraph',
          type: 'paragraph',
          text: 'A clean hero shot establishes the whole product. A lifestyle or in-use shot explains who it is for and how it fits a real situation. A detail or feature shot makes material quality and the memorable feature easy to inspect.',
        },
        { id: 's03-hero-prompt', type: 'prompt', title: 'Hero-shot prompt', prompt: heroShotPrompt },
        { id: 's03-lifestyle-prompt', type: 'prompt', title: 'Lifestyle-shot prompt', prompt: lifestyleShotPrompt },
        { id: 's03-detail-prompt', type: 'prompt', title: 'Detail-shot prompt', prompt: detailShotPrompt },
        {
          id: 's03-shot-check',
          type: 'comprehension-check',
          question: 'Which shot is best for showing material texture and one feature closely?',
          options: [
            { id: 'hero', label: 'The clean hero shot' },
            { id: 'lifestyle', label: 'The lifestyle shot' },
            { id: 'detail', label: 'The detail shot' },
          ],
          correctOptionId: 'detail',
          explanation: 'A detail shot moves close enough to make texture, material quality, and function the primary subject.',
        },
        {
          id: 's03-shots-note',
          type: 'instructor-note',
          instructor,
          message: 'Change the camera, environment, and image purpose. Keep the silhouette, proportions, materials, colors, feature placement, and scale recognizable.',
        },
      ],
    },
    {
      id: 'ai-ad-studio-session-03-artifact',
      sessionId: 'ai-ad-studio-session-03',
      sessionNumber: 3,
      position: 3,
      title: 'Three-Image Product Hero Set',
      kind: 'assignment',
      durationMinutes: 30,
      blocks: [
        { id: 's03-artifact-heading', type: 'heading', level: 2, text: 'Build and submit' },
        {
          id: 's03-artifact-paragraph',
          type: 'paragraph',
          text: 'Create one studio hero image, one lifestyle image, and one detail image. The same fictional product must be recognizable in all three.',
        },
        {
          id: 's03-artifact-objectives',
          type: 'objectives',
          items: ['Use the same Product Lock paragraph in all three prompts.', 'Choose the strongest version of each image role.', 'Explain which consistency problem was hardest to solve.'],
        },
        {
          id: 's03-artifact-note',
          type: 'instructor-note',
          instructor,
          message: 'Optional homework: Regenerate the weakest image using a more precise consistency prompt.',
        },
        {
          id: 's03-artifact-assignment',
          type: 'artifact-assignment',
          assignment: {
            title: 'Three-Image Product Hero Set',
            description: 'Submit one externally hosted gallery, folder, board, or page URL containing all three images, plus your consistency note.',
            deliverables: ['One studio hero image', 'One lifestyle image', 'One detail image', 'A note explaining which consistency problem was hardest to solve'],
            submissionFields: [
              { id: 'imageUrl', required: true },
              { id: 'note', required: true },
            ],
          },
        },
      ],
    },
  ],
}
