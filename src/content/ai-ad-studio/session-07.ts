import type { LearningSession } from '../types'

const instructor = 'Artifact Academy'

const campaignVariationsPrompt = `Create a three-piece social campaign based on this advertisement concept.

Product:
[PRODUCT]

Core campaign idea:
[CAMPAIGN IDEA]

Existing headline:
[HEADLINE]

Create recommendations for:

1. Square feed post
2. Vertical story or short-form cover
3. Wide banner, thumbnail, or alternate feed post

For each provide:

- visual composition
- message
- headline or short text
- product placement
- what should remain consistent
- what should change for the format

All three pieces must feel like one campaign.`

const campaignCopyPrompt = `Create a concise social campaign copy pack for this fictional product.

Product Passport:
[PRODUCT PASSPORT]

Campaign idea:
[CAMPAIGN IDEA]

Write:

- one short caption
- one playful caption
- one direct product description
- three short calls to action
- one 10-second voiceover script
- five optional hashtag or topic labels

Keep the voice consistent with:
[BRAND PERSONALITY]

Do not use fake urgency, fake testimonials, unsupported statistics, or guaranteed results.`

export const session07: LearningSession = {
  id: 'ai-ad-studio-session-07',
  number: 7,
  title: 'Build a Campaign, Not One Post',
  items: [
    {
      id: 'ai-ad-studio-session-07-lesson-01',
      sessionId: 'ai-ad-studio-session-07',
      sessionNumber: 7,
      position: 1,
      title: 'Adapt Without Losing Consistency',
      kind: 'lesson',
      durationMinutes: 15,
      blocks: [
        { id: 's07-adapt-video', type: 'video', title: 'Adapt Without Losing Consistency walkthrough', durationMinutes: 5, status: 'available' },
        {
          id: 's07-adapt-objectives',
          type: 'objectives',
          items: ['Distinguish repetition, adaptation, and a completely new idea.', 'Plan one campaign idea for three placements.', 'Choose what stays consistent and what changes for each format.'],
        },
        { id: 's07-adapt-heading', type: 'heading', level: 2, text: 'Adapt one idea instead of repeating one file' },
        {
          id: 's07-adapt-paragraph',
          type: 'paragraph',
          text: 'Repeating the same file ignores the needs of each placement. Changing the idea entirely breaks campaign recognition. Adapt the composition and message for each format while keeping the core idea, product, and brand world consistent.',
        },
        {
          id: 's07-placement-resource',
          type: 'resource',
          resources: [{
            id: 's07-three-placements',
            title: 'Three campaign placements',
            type: 'Worksheet',
            description: 'Plan a square feed post; a vertical story or short-form cover; and a wide banner, thumbnail, carousel cover, or second feed variation.',
          }],
        },
        { id: 's07-variations-prompt', type: 'prompt', title: 'Campaign variations', prompt: campaignVariationsPrompt },
        {
          id: 's07-adapt-check',
          type: 'comprehension-check',
          question: 'Which change is a useful campaign adaptation?',
          options: [
            { id: 'same-file', label: 'Posting the identical square file in every format' },
            { id: 'format', label: 'Reframing the product and shortening the text for a vertical cover' },
            { id: 'new-world', label: 'Replacing the campaign idea and brand world completely' },
          ],
          correctOptionId: 'format',
          explanation: 'The format changes while the core campaign idea and recognizable visual system remain intact.',
        },
        {
          id: 's07-adapt-note',
          type: 'instructor-note',
          instructor,
          message: 'Ask whether the pieces are related without being identical. If the connection disappears, restore the shared product, idea, visual rules, or message.',
        },
      ],
    },
    {
      id: 'ai-ad-studio-session-07-lesson-02',
      sessionId: 'ai-ad-studio-session-07',
      sessionNumber: 7,
      position: 2,
      title: 'Write Supporting Copy',
      kind: 'lesson',
      durationMinutes: 15,
      blocks: [
        { id: 's07-copy-video', type: 'video', title: 'Write Supporting Copy walkthrough', durationMinutes: 5, status: 'available' },
        {
          id: 's07-copy-objectives',
          type: 'objectives',
          items: ['Write short, playful, and direct campaign copy.', 'Create three calls to action and an optional voiceover.', 'Keep every line consistent with the brand personality.'],
        },
        { id: 's07-copy-heading', type: 'heading', level: 2, text: 'Build a small copy system' },
        {
          id: 's07-copy-paragraph',
          type: 'paragraph',
          text: 'Create one short caption, one playful caption, one direct product description, three calls to action, and an optional voiceover or creator-style script. Different placements can use different lines while the voice stays recognizable.',
        },
        { id: 's07-copy-prompt', type: 'prompt', title: 'Campaign copy pack', prompt: campaignCopyPrompt },
        {
          id: 's07-copy-check',
          type: 'comprehension-check',
          question: 'Which copy choice matches the course’s advertising boundaries?',
          options: [
            { id: 'fake', label: 'Invent a testimonial and guaranteed result' },
            { id: 'voice', label: 'Write a concise call to action in the established brand voice' },
            { id: 'urgency', label: 'Use fake urgency to pressure the viewer' },
          ],
          correctOptionId: 'voice',
          explanation: 'Clear, brand-consistent copy can invite action without fake urgency, invented proof, or unsupported claims.',
        },
        {
          id: 's07-copy-note',
          type: 'instructor-note',
          instructor,
          message: 'Read every line next to the Brand World Board and Product Passport. Remove language that sounds generic, exaggerated, or unrelated to the chosen personality.',
        },
      ],
    },
    {
      id: 'ai-ad-studio-session-07-artifact',
      sessionId: 'ai-ad-studio-session-07',
      sessionNumber: 7,
      position: 3,
      title: 'Three-Piece Social Campaign',
      kind: 'assignment',
      durationMinutes: 30,
      blocks: [
        { id: 's07-artifact-heading', type: 'heading', level: 2, text: 'Build and submit' },
        {
          id: 's07-artifact-paragraph',
          type: 'paragraph',
          text: 'Create three coordinated assets. The pieces should be visibly related but should not be identical copies.',
        },
        {
          id: 's07-artifact-objectives',
          type: 'objectives',
          items: ['Create one square static advertisement.', 'Create one vertical story or video cover.', 'Create an alternate scene, banner, carousel cover, or short video variation.'],
        },
        {
          id: 's07-artifact-note',
          type: 'instructor-note',
          instructor,
          message: 'Optional homework: Ask two people which piece they would notice first and record their answers.',
        },
        {
          id: 's07-artifact-assignment',
          type: 'artifact-assignment',
          assignment: {
            title: 'Three-Piece Social Campaign',
            description: 'Submit one image gallery/folder URL containing the campaign, plus any video or editable project link used and a note about how the formats stay connected.',
            deliverables: ['One square static advertisement', 'One vertical story or video cover', 'One alternate scene, banner, carousel cover, or short video variation', 'A note explaining what stayed consistent and what changed'],
            submissionFields: [
              { id: 'imageUrl', required: true },
              { id: 'videoUrl' },
              { id: 'projectUrl' },
              { id: 'note', required: true },
            ],
          },
        },
      ],
    },
  ],
}
