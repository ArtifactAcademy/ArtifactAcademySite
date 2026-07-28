import type {
  LearningAssignment,
  LearningContentBlock,
  LearningSession,
} from '../types'

export const instructor = 'Artifact Academy'

interface LessonInput {
  title: string
  heading: string
  objectives: string[]
  paragraphs: string[]
  prompts?: Array<{ title: string; prompt: string }>
  resources?: Array<{ title: string; type: 'Guide' | 'Template' | 'Worksheet'; description: string }>
  extraBlocks?: LearningContentBlock[]
  check: {
    question: string
    options: Array<{ id: string; label: string }>
    correctOptionId: string
    explanation: string
  }
  note: string
}

interface AssignmentInput {
  title: string
  description: string
  finished: string[]
  deliverables: string[]
  submissionFields: NonNullable<LearningAssignment['submissionFields']>
  note: string
}

interface SessionInput {
  id: string
  number: number
  title: string
  lessons: [LessonInput, LessonInput]
  assignment: AssignmentInput
}

export function createBootcampV2Session({ id, number, title, lessons, assignment }: SessionInput): LearningSession {
  const lessonItems = lessons.map((lesson, lessonIndex) => {
    const position = (lessonIndex + 1) as 1 | 2
    const itemId = `${id}-lesson-${String(position).padStart(2, '0')}`
    const prefix = `v2-s${String(number).padStart(2, '0')}-l${String(position).padStart(2, '0')}`
    const blocks: LearningContentBlock[] = [
      {
        id: `${prefix}-video`,
        type: 'video',
        title: `${lesson.title} walkthrough`,
        durationMinutes: 5,
        status: 'unavailable',
      },
      { id: `${prefix}-objectives`, type: 'objectives', items: lesson.objectives },
      { id: `${prefix}-heading`, type: 'heading', level: 2, text: lesson.heading },
      ...lesson.paragraphs.map((text, index) => ({
        id: `${prefix}-paragraph-${index + 1}`,
        type: 'paragraph' as const,
        text,
      })),
      ...(lesson.prompts ?? []).map(({ title: promptTitle, prompt }, index) => ({
        id: `${prefix}-prompt-${index + 1}`,
        type: 'prompt' as const,
        title: promptTitle,
        prompt,
      })),
      ...(lesson.resources?.length ? [{
        id: `${prefix}-resources`,
        type: 'resource' as const,
        resources: lesson.resources.map((resource, index) => ({
          id: `${prefix}-resource-${index + 1}`,
          ...resource,
        })),
      }] : []),
      ...(lesson.extraBlocks ?? []),
      {
        id: `${prefix}-check`,
        type: 'comprehension-check',
        ...lesson.check,
      },
      {
        id: `${prefix}-note`,
        type: 'instructor-note',
        instructor,
        message: lesson.note,
      },
    ]

    return {
      id: itemId,
      sessionId: id,
      sessionNumber: number,
      position,
      title: lesson.title,
      kind: 'lesson' as const,
      durationMinutes: 15,
      blocks,
    }
  }) as LearningSession['items'] extends [infer First, infer Second, unknown] ? [First, Second] : never

  const assignmentId = `${id}-artifact`
  return {
    id,
    number,
    title,
    items: [
      lessonItems[0],
      lessonItems[1],
      {
        id: assignmentId,
        sessionId: id,
        sessionNumber: number,
        position: 3,
        title: assignment.title,
        kind: 'assignment',
        durationMinutes: 30,
        blocks: [
          { id: `v2-s${String(number).padStart(2, '0')}-artifact-heading`, type: 'heading', level: 2, text: 'Build and submit' },
          { id: `v2-s${String(number).padStart(2, '0')}-artifact-paragraph`, type: 'paragraph', text: assignment.description },
          { id: `v2-s${String(number).padStart(2, '0')}-artifact-finished`, type: 'objectives', items: assignment.finished },
          { id: `v2-s${String(number).padStart(2, '0')}-artifact-note`, type: 'instructor-note', instructor, message: assignment.note },
          {
            id: `v2-s${String(number).padStart(2, '0')}-artifact-assignment`,
            type: 'artifact-assignment',
            assignment: {
              title: assignment.title,
              description: assignment.description,
              deliverables: assignment.deliverables,
              submissionFields: assignment.submissionFields,
            },
          },
        ],
      },
    ],
  }
}

