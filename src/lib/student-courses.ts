import { getCourseRegistryEntry } from '../content/course-registry'
import { getLearningItem, getLearningItems } from '../content/course-content'
import type { CourseRegistryEntry } from '../content/course-registry'
import type { LearningCourse, LearningItem } from '../content/types'
import type {
  CourseAccess,
  CourseEnrollment,
  CourseRepository,
  EnrollmentStatus,
  LearningRepository,
  ProfileRole,
  StudentCourseState,
} from './services/types'

export type CourseAccessDecision =
  | { kind: 'learning'; href: string; label: 'Start course' | 'Continue learning' }
  | { kind: 'preview'; href: string; label: 'Preview draft course' }
  | { kind: 'enroll'; label: 'Enroll in course' }
  | { kind: 'pending'; message: string }
  | { kind: 'unavailable'; message: string }

export interface StudentCourseView {
  access: CourseAccess
  content: LearningCourse
  enrollment: CourseEnrollment | null
  entry: CourseRegistryEntry
  state: StudentCourseState | null
  completedCount: number
  decision: CourseAccessDecision
  hasProgress: boolean
  nextItem: LearningItem
  progress: number
  totalCount: number
}

export async function loadStudentCourseCatalog(
  courses: CourseRepository,
  learning: LearningRepository,
  role: ProfileRole,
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

    const learningUrl = getCourseItemLearningUrl(entry, content, nextItem.id)
    if (!learningUrl) return null
    const decision = resolveCourseAccess({
      courseId: access.id,
      enrollmentMode: access.enrollmentMode,
      enrollmentStatus: state?.enrollmentStatus ?? enrollment?.status ?? null,
      hasProgress,
      learningUrl,
      role,
      status: access.status,
    })

    return {
      access,
      content,
      enrollment,
      entry,
      state,
      completedCount,
      decision,
      hasProgress,
      nextItem,
      progress: items.length ? Math.round((completedCount / items.length) * 100) : 0,
      totalCount: items.length,
    }
  }))

  return views.filter((view): view is StudentCourseView => Boolean(view))
}

export function canOpenEnrollment(view: StudentCourseView) {
  return view.decision.kind === 'enroll'
}

export function hasLearningAccess(view: StudentCourseView) {
  return view.decision.kind === 'learning'
}

export function getCourseItemLearningUrl(
  entry: CourseRegistryEntry,
  course: LearningCourse,
  itemId: string,
) {
  if (entry.id !== course.id || !getLearningItem(course, itemId)) return null
  return `${entry.route.learningPath}/${itemId}`
}

export function resolveCourseAccess({
  courseId,
  enrollmentMode,
  enrollmentStatus,
  hasProgress,
  learningUrl,
  role,
  status,
}: {
  courseId: string
  enrollmentMode: CourseAccess['enrollmentMode']
  enrollmentStatus: EnrollmentStatus | null
  hasProgress: boolean
  learningUrl: string
  role: ProfileRole
  status: CourseAccess['status']
}): CourseAccessDecision {
  if (status === 'draft') {
    if (role === 'admin') {
      return { kind: 'preview', href: `/admin/courses/${courseId}/preview`, label: 'Preview draft course' }
    }
    return { kind: 'unavailable', message: 'This course is not available to students while it is in draft.' }
  }

  if (status === 'archived') {
    return { kind: 'unavailable', message: 'This course is archived. Your existing progress and submissions are preserved.' }
  }

  if (enrollmentStatus === 'active' || enrollmentStatus === 'completed') {
    return { kind: 'learning', href: learningUrl, label: hasProgress ? 'Continue learning' : 'Start course' }
  }

  if (enrollmentMode === 'open') return { kind: 'enroll', label: 'Enroll in course' }

  return {
    kind: 'pending',
    message: enrollmentMode === 'admin'
      ? 'This course requires administrator enrollment. Your active account remains available while you wait.'
      : 'Learning access is not currently available for this course.',
  }
}
