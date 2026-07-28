import type { LearningCourse, LearningSession } from '../../content/types'

const session: LearningSession = {
  id: 'workflow-studio',
  number: 1,
  title: 'Workflow studio',
  items: [
    {
      id: 'workflow-intake',
      sessionId: 'workflow-studio',
      sessionNumber: 1,
      position: 1,
      title: 'Frame the workflow',
      durationMinutes: 8,
      kind: 'lesson',
      blocks: [{ id: 'workflow-intake-copy', type: 'paragraph', text: 'Define the input, transformation, and useful output.' }],
    },
    {
      id: 'workflow-handoff',
      sessionId: 'workflow-studio',
      sessionNumber: 1,
      position: 2,
      title: 'Design the handoff',
      durationMinutes: 10,
      kind: 'lesson',
      blocks: [{ id: 'workflow-handoff-copy', type: 'paragraph', text: 'Make the next action legible and repeatable.' }],
    },
    {
      id: 'workflow-artifact',
      sessionId: 'workflow-studio',
      sessionNumber: 1,
      position: 3,
      title: 'Workflow field guide',
      durationMinutes: 15,
      kind: 'assignment',
      blocks: [{
        id: 'workflow-artifact-assignment',
        type: 'artifact-assignment',
        assignment: {
          title: 'Workflow field guide',
          description: 'Publish a short guide to the workflow you designed.',
          deliverables: ['An externally hosted image or video', 'A project or source URL when available', 'A short review note'],
          submissionFields: [
            { id: 'imageUrl' },
            { id: 'videoUrl' },
            { id: 'projectUrl' },
            { id: 'sourceUrl' },
            { id: 'note', required: true },
          ],
        },
      }],
    },
  ],
}

export const testLearningCourse: LearningCourse = {
  id: 'artifact-workflows-lab',
  title: 'Artifact Workflows Lab',
  instructor: 'Artifact Academy',
  organization: 'Artifact Academy',
  sessions: [session],
}
