import type { LearningSession } from '../types'

const instructor = 'Artifact Academy'

const motionPrompt = `Animate this storyboard frame as a polished product advertisement.

Subject motion:
[SUBJECT MOTION]

Camera motion:
[CAMERA MOTION]

Environmental motion:
[ENVIRONMENTAL MOTION]

Timing and energy:
[TIMING]

Keep these elements stable:
[PRODUCT CONSISTENCY RULES]

Preserve the original product design, materials, proportions, lighting, and brand world.

Avoid morphing, extra objects, changing logos, changing product shape, distorted hands, and unnecessary camera movement.`

export const session06: LearningSession = {
  id: 'ai-ad-studio-session-06',
  number: 6,
  title: 'Animate the Advertisement',
  items: [
    {
      id: 'ai-ad-studio-session-06-lesson-01',
      sessionId: 'ai-ad-studio-session-06',
      sessionNumber: 6,
      position: 1,
      title: 'Prompting Motion',
      kind: 'lesson',
      durationMinutes: 15,
      blocks: [
        { id: 's06-motion-video', type: 'video', title: 'Prompting Motion walkthrough', durationMinutes: 5, status: 'available' },
        {
          id: 's06-motion-objectives',
          type: 'objectives',
          items: ['Describe subject, camera, and environmental motion separately.', 'Set the timing and energy of a shot.', 'State what must remain stable during animation.'],
        },
        { id: 's06-motion-heading', type: 'heading', level: 2, text: 'Describe movement and stability' },
        {
          id: 's06-motion-paragraph',
          type: 'paragraph',
          text: 'A useful motion prompt explains subject motion, camera motion, environmental motion, timing, and what should remain stable. More movement is not automatically better; every motion should support the product idea.',
        },
        { id: 's06-motion-prompt', type: 'prompt', title: 'Motion-prompt template', prompt: motionPrompt },
        {
          id: 's06-motion-check',
          type: 'comprehension-check',
          question: 'Which instruction best protects product continuity during animation?',
          options: [
            { id: 'everything-moves', label: 'Let every object and detail change freely' },
            { id: 'stable', label: 'Keep the product design, proportions, materials, and feature placement stable' },
            { id: 'more-camera', label: 'Add several unnecessary camera moves' },
          ],
          correctOptionId: 'stable',
          explanation: 'Explicit stability rules help the animation preserve the designed product while the intended subject or camera motion changes.',
        },
        {
          id: 's06-motion-note',
          type: 'instructor-note',
          instructor,
          message: 'Start with one intentional motion. Evaluate morphing, extra objects, shape changes, distorted hands, and logo changes before adding more complexity.',
        },
      ],
    },
    {
      id: 'ai-ad-studio-session-06-lesson-02',
      sessionId: 'ai-ad-studio-session-06',
      sessionNumber: 6,
      position: 2,
      title: 'Edit for Clarity',
      kind: 'lesson',
      durationMinutes: 15,
      blocks: [
        { id: 's06-edit-video', type: 'video', title: 'Edit for Clarity walkthrough', durationMinutes: 5, status: 'available' },
        {
          id: 's06-edit-objectives',
          type: 'objectives',
          items: ['Start on the strongest visual and remove dead time.', 'Use fewer shots and transitions that support the story.', 'End on a clear product moment with only necessary text or sound.'],
        },
        { id: 's06-edit-heading', type: 'heading', level: 2, text: 'Make every second useful' },
        {
          id: 's06-edit-paragraph',
          type: 'paragraph',
          text: 'Start on the strongest visual, remove dead time, use fewer shots, make transitions support the story, and end on a clear product moment. Add only necessary text or sound.',
        },
        {
          id: 's06-edit-resource',
          type: 'resource',
          resources: [{
            id: 's06-version-comparison',
            title: 'Pacing comparison',
            type: 'Worksheet',
            description: 'Compare a fast version, a slow version, and a version with a different opening frame. Record which communicates the product idea most clearly.',
          }],
        },
        {
          id: 's06-edit-check',
          type: 'comprehension-check',
          question: 'What is the best first edit when a 10-second ad feels slow and unclear?',
          options: [
            { id: 'more-shots', label: 'Add more shots and transitions' },
            { id: 'trim', label: 'Remove dead time and open on the strongest visual' },
            { id: 'long-copy', label: 'Add a long paragraph of text' },
          ],
          correctOptionId: 'trim',
          explanation: 'A stronger opening and less dead time improve clarity before extra effects or information are considered.',
        },
        {
          id: 's06-edit-note',
          type: 'instructor-note',
          instructor,
          message: 'Compare versions instead of polishing one timeline blindly. The strongest edit is the one that communicates one product idea without a spoken explanation.',
        },
      ],
    },
    {
      id: 'ai-ad-studio-session-06-artifact',
      sessionId: 'ai-ad-studio-session-06',
      sessionNumber: 6,
      position: 3,
      title: 'Short Video Advertisement',
      kind: 'assignment',
      durationMinutes: 30,
      blocks: [
        { id: 's06-artifact-heading', type: 'heading', level: 2, text: 'Build and submit' },
        {
          id: 's06-artifact-paragraph',
          type: 'paragraph',
          text: 'Produce a 6–12 second advertisement using one or more storyboard shots. The video should communicate one product idea without requiring a spoken explanation.',
        },
        {
          id: 's06-artifact-objectives',
          type: 'objectives',
          items: ['Create a clear opening and coherent ending.', 'Keep the product recognizable through at least one intentional motion.', 'Remove unexplained visual mutation.'],
        },
        {
          id: 's06-artifact-note',
          type: 'instructor-note',
          instructor,
          message: 'Optional homework: Create an alternate version with different pacing, music, or opening shot.',
        },
        {
          id: 's06-artifact-assignment',
          type: 'artifact-assignment',
          assignment: {
            title: '6–12 Second Video Advertisement',
            description: 'Submit the externally hosted final video. You may also include an editable project link and a note about motion stability or pacing.',
            deliverables: ['One 6–12 second video advertisement', 'At least one intentional motion with a recognizable product', 'A clear opening and coherent ending'],
            submissionFields: [
              { id: 'videoUrl', required: true },
              { id: 'projectUrl' },
              { id: 'note' },
            ],
          },
        },
      ],
    },
  ],
}
