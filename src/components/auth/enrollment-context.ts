import { createContext } from 'react'
import type { CourseRegistryEntry } from '../../content/course-registry'
import type { LearningCourse, LearningSubmission } from '../../content/types'
import type { StudentCourseState } from '../../lib/services/types'

export interface EnrollmentContextValue {
  course: LearningCourse
  entry: CourseRegistryEntry
  state: StudentCourseState
  completedIds: ReadonlySet<string>
  completedLabIds: ReadonlySet<string>
  currentItemId: string
  submissions: Readonly<Record<string, LearningSubmission | undefined>>
  actionError: string | null
  pendingAction: string | null
  readOnly: boolean
  completeItem: (itemId: string) => Promise<void>
  completeLab: (itemId: string, blockId: string) => Promise<void>
  submitAssignment: (itemId: string, submission: LearningSubmission) => Promise<void>
}

export const EnrollmentContext = createContext<EnrollmentContextValue | null>(null)
