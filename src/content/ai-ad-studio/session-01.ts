import type { LearningSession } from '../types'

const instructor = 'Artifact Academy'

const productIdeasPrompt = `You are helping me invent a fictional product for a creative advertising project.

My interests:
[INTERESTS]

Generate 10 fictional product ideas.

Each idea must include:
1. Product name.
2. What it is.
3. Who it is for.
4. One surprising feature.
5. The feeling the product should create.

Make the ideas visual, playful, and possible to advertise through images and short videos.

Avoid real brands, copyrighted characters, medical claims, and ordinary products with no unusual twist.`

const productPassportPrompt = `Help me turn this fictional product into a clear creative concept.

Product idea:
[PRODUCT IDEA]

Create a Product Passport containing:

- Product name
- One-sentence description
- Intended user
- Main problem, desire, or situation
- Most memorable feature
- Three brand personality words
- Three qualities to avoid
- Five possible slogans
- Three possible visual signatures
- One simple description I can use in future image-generation prompts

Keep it imaginative but easy to understand.`

const starterImagePrompt = `Create a polished concept image of [PRODUCT NAME], a fictional [PRODUCT CATEGORY].

Key feature:
[UNUSUAL FEATURE]

Visual personality:
[THREE PERSONALITY WORDS]

Show the complete product clearly on a simple studio background.

Premium product photography, strong silhouette, intentional materials, realistic lighting, clean composition, no readable text, no real logos, no extra products.`

export const session01: LearningSession = {
  id: 'ai-ad-studio-session-01',
  number: 1,
  title: 'Invent the Product',
  items: [
    {
      id: 'ai-ad-studio-session-01-lesson-01',
      sessionId: 'ai-ad-studio-session-01',
      sessionNumber: 1,
      position: 1,
      title: 'Product Idea Sprint',
      kind: 'lesson',
      durationMinutes: 15,
      blocks: [
        { id: 's01-idea-sprint-video', type: 'video', title: 'Product Idea Sprint walkthrough', durationMinutes: 5, status: 'available' },
        {
          id: 's01-idea-sprint-objectives',
          type: 'objectives',
          items: ['Combine a recognizable category with one surprising feature.', 'Generate several visual product ideas quickly.', 'Choose one idea with enough creative potential for eight sessions.'],
        },
        { id: 's01-idea-sprint-heading', type: 'heading', level: 2, text: 'A useful fictional product concept' },
        {
          id: 's01-idea-sprint-principle',
          type: 'paragraph',
          text: 'A useful product concept combines a recognizable product category, one surprising feature, a specific user or situation, and a clear emotional quality. Generate several ideas instead of struggling to find one perfect idea immediately.',
        },
        { id: 's01-product-ideas-prompt', type: 'prompt', title: 'Generate product ideas', prompt: productIdeasPrompt },
        { id: 's01-choose-heading', type: 'heading', level: 3, text: 'Student decision' },
        {
          id: 's01-choose-paragraph',
          type: 'paragraph',
          text: 'Shortlist three ideas. Ask which would be most fun to visualize, which has the clearest audience, which has the strongest unusual feature, and which could support eight sessions of creative work. Then choose one.',
        },
        {
          id: 's01-idea-sprint-check',
          type: 'comprehension-check',
          question: 'Which idea is best prepared for the rest of this course?',
          options: [
            { id: 'ordinary', label: 'An ordinary product with no unusual twist' },
            { id: 'visual', label: 'A visual product with a clear audience and memorable feature' },
            { id: 'borrowed', label: 'A product based on a real logo or copyrighted character' },
          ],
          correctOptionId: 'visual',
          explanation: 'A clear audience, memorable feature, and strong visual potential give the idea room to develop across all eight sessions.',
        },
        {
          id: 's01-idea-sprint-note',
          type: 'instructor-note',
          instructor,
          message: 'Playful is welcome, but the product still needs a recognizable category, a specific user, and a feature you can show. Avoid real brands, logos, celebrities, copyrighted characters, and deceptive claims.',
        },
      ],
    },
    {
      id: 'ai-ad-studio-session-01-lesson-02',
      sessionId: 'ai-ad-studio-session-01',
      sessionNumber: 1,
      position: 2,
      title: 'Sharpen the Concept',
      kind: 'lesson',
      durationMinutes: 15,
      blocks: [
        { id: 's01-sharpen-video', type: 'video', title: 'Sharpen the Concept walkthrough', durationMinutes: 5, status: 'available' },
        {
          id: 's01-sharpen-objectives',
          type: 'objectives',
          items: ['Turn the selected idea into a focused Product Passport.', 'Define the product’s audience, personality, boundaries, slogan, and visual signature.', 'Write a reusable description for future image prompts.'],
        },
        { id: 's01-passport-heading', type: 'heading', level: 2, text: 'Build the Product Passport' },
        {
          id: 's01-passport-paragraph',
          type: 'paragraph',
          text: 'The Product Passport becomes the source of truth for the same product throughout the course. It should make the product easy to understand while leaving room to build a distinctive visual world.',
        },
        {
          id: 's01-passport-resource',
          type: 'resource',
          resources: [{
            id: 's01-product-passport-fields',
            title: 'Product Passport fields',
            type: 'Worksheet',
            description: 'Product name; one-sentence description; main user; main problem or desire; surprising feature; three personality words; three qualities to avoid; initial slogan; and visual signature.',
          }],
        },
        { id: 's01-passport-prompt', type: 'prompt', title: 'Build the Product Passport', prompt: productPassportPrompt },
        {
          id: 's01-passport-check',
          type: 'comprehension-check',
          question: 'Why should the Product Passport include qualities the product must avoid?',
          options: [
            { id: 'more-random', label: 'To encourage unrelated visual experiments' },
            { id: 'boundaries', label: 'To create clear creative boundaries for later decisions' },
            { id: 'real-brand', label: 'To make the product resemble a real brand' },
          ],
          correctOptionId: 'boundaries',
          explanation: 'Clear boundaries help later images, messages, and campaign pieces stay intentional and consistent.',
        },
        {
          id: 's01-sharpen-note',
          type: 'instructor-note',
          instructor,
          message: 'Choose clarity before polish. A classmate should be able to explain the product, its user, and its unusual feature after reading the passport once.',
        },
      ],
    },
    {
      id: 'ai-ad-studio-session-01-artifact',
      sessionId: 'ai-ad-studio-session-01',
      sessionNumber: 1,
      position: 3,
      title: 'Product Passport',
      kind: 'assignment',
      durationMinutes: 30,
      blocks: [
        { id: 's01-artifact-heading', type: 'heading', level: 2, text: 'Build and submit' },
        {
          id: 's01-artifact-paragraph',
          type: 'paragraph',
          text: 'Create a completed Product Passport and one first product image on a simple background. Add a short note identifying what you would improve later.',
        },
        {
          id: 's01-artifact-objectives',
          type: 'objectives',
          items: ['Make the product recognizable.', 'Make its unusual feature visible or understandable.', 'Complete the Product Passport and select one direction to continue.'],
        },
        { id: 's01-starter-image-prompt', type: 'prompt', title: 'Starter image prompt', prompt: starterImagePrompt },
        {
          id: 's01-artifact-resource',
          type: 'resource',
          resources: [{
            id: 's01-shared-rubric',
            title: 'Shared course rubric',
            type: 'Guide',
            description: 'Review the artifact for completeness, clarity, consistency, intentional choices, and visible improvement. Each category can be Strong, Developing, or Revise.',
          }],
        },
        {
          id: 's01-artifact-note',
          type: 'instructor-note',
          instructor,
          message: 'Optional homework: Generate two alternate versions and write one sentence explaining which version is strongest and why.',
        },
        {
          id: 's01-artifact-assignment',
          type: 'artifact-assignment',
          assignment: {
            title: 'Product Passport and First Product Image',
            description: 'Submit one externally hosted product image plus your Product Passport and improvement note. The passport may be linked as a project/document or included in the note.',
            deliverables: ['A completed Product Passport', 'One first product image on a simple background', 'A short note identifying what you would improve later'],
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
