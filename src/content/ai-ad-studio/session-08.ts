import type { LearningSession } from '../types'

const instructor = 'Artifact Academy'

const campaignReviewPrompt = `Act as a constructive creative director.

Review this fictional product campaign:

[DESCRIBE OR PASTE CAMPAIGN CONTENT]

Evaluate:

- product clarity
- visual consistency
- strength of the main idea
- image quality
- advertising-message clarity
- storytelling
- campaign consistency
- presentation quality

Identify:

1. Three strongest elements.
2. Three specific improvements.
3. One item that should be removed.
4. One item that should be regenerated.
5. The best order for presenting the campaign.

Keep the feedback practical and beginner-friendly.`

const caseStudyPrompt = `Help me write a concise portfolio case study for my fictional product campaign.

Use this information:

Product:
[PRODUCT]

Audience:
[AUDIENCE]

Creative direction:
[DIRECTION]

Artifacts:
[ARTIFACTS]

Tools:
[TOOLS]

Main challenge:
[CHALLENGE]

Important revision:
[REVISION]

Write:

1. A one-sentence project summary.
2. A short project overview.
3. My creative approach.
4. My workflow.
5. The challenge and how I responded.
6. The final outcome.
7. What I would improve next.

Use clear first-person language. Do not exaggerate results or invent campaign performance.`

export const session08: LearningSession = {
  id: 'ai-ad-studio-session-08',
  number: 8,
  title: 'Launch and Present the Campaign',
  items: [
    {
      id: 'ai-ad-studio-session-08-lesson-01',
      sessionId: 'ai-ad-studio-session-08',
      sessionNumber: 8,
      position: 1,
      title: 'Select, Do Not Dump',
      kind: 'lesson',
      durationMinutes: 15,
      blocks: [
        { id: 's08-select-video', type: 'video', title: 'Select, Do Not Dump walkthrough', durationMinutes: 5, status: 'available' },
        {
          id: 's08-select-objectives',
          type: 'objectives',
          items: ['Review all seven previous artifacts.', 'Decide what to keep, revise, remove, or regenerate.', 'Arrange only the strongest work into a coherent campaign sequence.'],
        },
        { id: 's08-selection-heading', type: 'heading', level: 2, text: 'Curate the campaign' },
        {
          id: 's08-selection-paragraph',
          type: 'paragraph',
          text: 'Review every previous artifact and choose only the strongest work. For each piece, decide whether it should be kept, revised, removed, or regenerated. Selection is part of the creative work.',
        },
        {
          id: 's08-sections-resource',
          type: 'resource',
          resources: [{
            id: 's08-campaign-sections',
            title: 'Final campaign sections',
            type: 'Worksheet',
            description: 'Product introduction; Product Passport; Brand World Board; hero image set; static advertisement; storyboard; video advertisement; social campaign; and reflection.',
          }],
        },
        { id: 's08-review-prompt', type: 'prompt', title: 'Campaign review', prompt: campaignReviewPrompt },
        {
          id: 's08-selection-check',
          type: 'comprehension-check',
          question: 'What should happen to a visually impressive piece that contradicts the product and campaign direction?',
          options: [
            { id: 'keep-all', label: 'Keep it because every generated output belongs in the case study' },
            { id: 'remove-revise', label: 'Remove or revise it so the final campaign stays coherent' },
            { id: 'hide', label: 'Place it first and avoid explaining it' },
          ],
          correctOptionId: 'remove-revise',
          explanation: 'A polished case study values coherence and intentional selection over the quantity of outputs shown.',
        },
        {
          id: 's08-select-note',
          type: 'instructor-note',
          instructor,
          message: 'Do not treat the final case study as an archive. Prioritize campaign consistency, selection, presentation, and a clear reflection on revision.',
        },
      ],
    },
    {
      id: 'ai-ad-studio-session-08-lesson-02',
      sessionId: 'ai-ad-studio-session-08',
      sessionNumber: 8,
      position: 2,
      title: 'Explain the Creative Decisions',
      kind: 'lesson',
      durationMinutes: 15,
      blocks: [
        { id: 's08-decisions-video', type: 'video', title: 'Explain the Creative Decisions walkthrough', durationMinutes: 5, status: 'available' },
        {
          id: 's08-decisions-objectives',
          type: 'objectives',
          items: ['Explain the product, audience, creative idea, and visual direction.', 'Describe the tools, challenge, and important revision honestly.', 'Write a concise first-person case study without invented results.'],
        },
        { id: 's08-case-study-heading', type: 'heading', level: 2, text: 'Write the case study' },
        {
          id: 's08-case-study-paragraph',
          type: 'paragraph',
          text: 'Explain the product, intended audience, creative idea, visual direction, tools used, one challenge, one important revision, the final result, and what you would improve next.',
        },
        {
          id: 's08-case-study-resource',
          type: 'resource',
          resources: [{
            id: 's08-case-study-structure',
            title: 'Case-study structure',
            type: 'Template',
            description: 'The product; intended audience; creative idea; visual direction; tools used; one challenge; one important revision; final result; and what you would improve next.',
          }],
        },
        { id: 's08-case-study-prompt', type: 'prompt', title: 'Write the case study', prompt: caseStudyPrompt },
        {
          id: 's08-decisions-check',
          type: 'comprehension-check',
          question: 'Which statement belongs in an honest portfolio case study?',
          options: [
            { id: 'invented', label: 'Invent campaign performance to make the project sound successful' },
            { id: 'revision', label: 'Explain a challenge, the revision you made, and what you would improve next' },
            { id: 'tools-only', label: 'List tools without explaining any creative decisions' },
          ],
          correctOptionId: 'revision',
          explanation: 'A clear account of decisions and revision demonstrates the student’s contribution without exaggerating results.',
        },
        {
          id: 's08-decisions-note',
          type: 'instructor-note',
          instructor,
          message: 'Name what you created, compared, rejected, and revised. The case study should show judgment—not imply that the AI made every decision or that fictional performance data exists.',
        },
      ],
    },
    {
      id: 'ai-ad-studio-session-08-artifact',
      sessionId: 'ai-ad-studio-session-08',
      sessionNumber: 8,
      position: 3,
      title: 'Final Campaign Case Study',
      kind: 'assignment',
      durationMinutes: 30,
      blocks: [
        { id: 's08-artifact-heading', type: 'heading', level: 2, text: 'Build and submit' },
        {
          id: 's08-artifact-paragraph',
          type: 'paragraph',
          text: 'Assemble the launch package as a presentation, campaign board, portfolio page, scrollable case-study document, or short launch reel accompanied by a project page.',
        },
        {
          id: 's08-artifact-objectives',
          type: 'objectives',
          items: ['Include the product title, one-sentence pitch, Product Passport, and Brand World Board.', 'Include at least two strong product images, the static ad, four-frame storyboard, final video, and three-piece campaign set.', 'Include a short reflection and links to editable or source files where appropriate.'],
        },
        { id: 's08-finished-heading', type: 'heading', level: 3, text: 'Finished means' },
        {
          id: 's08-finished-paragraph',
          type: 'paragraph',
          text: 'Someone unfamiliar with the project can understand what the product is, who it is for, what the creative idea was, how the campaign developed, and what you personally created and revised.',
        },
        {
          id: 's08-reflection-resource',
          type: 'resource',
          resources: [{
            id: 's08-final-reflection',
            title: 'Final reflection questions',
            type: 'Worksheet',
            description: 'Which artifact is strongest? Which changed the most? What was hardest to keep consistent? Which AI output did you reject, and why? What skill would you use again outside this course?',
          }],
        },
        {
          id: 's08-artifact-note',
          type: 'instructor-note',
          instructor,
          message: 'Final review prioritizes campaign consistency, thoughtful selection, presentation quality, and evidence that you compared and improved the work.',
        },
        {
          id: 's08-artifact-assignment',
          type: 'artifact-assignment',
          assignment: {
            title: 'Final Campaign Case Study',
            description: 'Submit the main case-study project URL, supporting image and video links as needed, source/editable files where appropriate, and your final reflection note.',
            deliverables: ['Product title, pitch, Product Passport, and Brand World Board', 'At least two product images, static ad, storyboard, final video, and three-piece campaign', 'A concise case study and short reflection', 'Editable or source links where appropriate'],
            submissionFields: [
              { id: 'projectUrl', required: true },
              { id: 'imageUrl' },
              { id: 'videoUrl' },
              { id: 'sourceUrl' },
              { id: 'note', required: true },
            ],
          },
        },
      ],
    },
  ],
}
