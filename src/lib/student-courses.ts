import { getCourseRegistryEntry } from '../content/course-registry'
import { getLearningItems } from '../content/course-content'
import type { CourseRegistryEntry } from '../content/course-registry'
import type { LearningCourse, LearningItem } from '../content/types'
import type {
  CourseAccess,
  CourseEnrollment,
  CourseRepository,
  LearningRepository,
  StudentCourseState,
} from './services/types'

export interface StudentCourseView {
  access: CourseAccess
  content: LearningCourse
  enrollment: CourseEnrollment | null
  entry: CourseRegistryEntry
  state: StudentCourseState | null
  completedCount: number
  hasProgress: boolean
  nextItem: LearningItem
  progress: number
  totalCount: number
}

export async function loadStudentCourseCatalog(
  courses: CourseRepository,
  learning: LearningRepository,
) {
  const [accessRecords, enrollments] = await Promise.all([
    courses.listCourses(),
    courses.listEnrollments(),
  ])
  const enrollmentByCourse = new Map(enrollments.map((enrollment) => [enrollment.courseId, enrollment]))

  const views = await Promise.all(accessRecords.map(async (access): Promise<StudentCourseView | null> => {
    const entry = getCourseRegistryEntry(access.id)
    if (!entry) return null
    const content = await entry.loadContent()
    if (content.id !== access.id) return null
    const enrollment = enrollmentByCourse.get(access.id) ?? null
    const state = enrollment ? await learning.loadCourseState(access.id) : null
    const items = getLearningItems(content)
    const completedIds = new Set(state?.completedItemIds ?? [])
    const completedCount = items.filter((item) => completedIds.has(item.id)).length
    const nextItem = items.find((item) => !completedIds.has(item.id)) ?? items.at(-1)
    if (!nextItem) return null
    const hasProgress = completedCount > 0
      || (state?.completedLabIds.length ?? 0) > 0
      || Object.values(state?.submissions ?? {}).some(Boolean)

    return {
      access,
      content,
      enrollment,
      entry,
      state,
      completedCount,
      hasProgress,
      nextItem,
      progress: items.length ? Math.round((completedCount / items.length) * 100) : 0,
      totalCount: items.length,
    }
  }))

  return views.filter((view): view is StudentCourseView => Boolean(view))
}

export function canOpenEnrollment(view: StudentCourseView) {
  return view.access.status === 'published'
    && view.access.enrollmentMode === 'open'
    && view.enrollment?.status !== 'active'
    && view.enrollment?.status !== 'completed'
}

export function hasLearningAccess(view: StudentCourseView) {
  return view.enrollment?.status === 'active' || view.enrollment?.status === 'completed'
}
