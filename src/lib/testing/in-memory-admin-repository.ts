import { getCourseRegistryEntry, loadCourseContent } from '../../content/course-registry'
import type {
  AdminAuditEntry,
  AdminCourse,
  AdminEnrollment,
  AdminRepository,
  AdminSubmission,
  AdminUser,
  CourseAccessUpdate,
  EnrollmentListOptions,
  EnrollmentStatus,
  SubmissionListOptions,
  UserListOptions,
} from '../services/admin-types'
import type { CourseEnrollment } from '../services/types'
import {
  readTestStore,
  writeTestStore,
  type TestStore,
  type TestStudent,
  type TestUserKey,
} from './in-memory-services'

type AdminTestStore = TestStore & { adminAudit?: AdminAuditEntry[] }

const now = () => new Date().toISOString()

function currentAdmin(store: AdminTestStore) {
  const key = store.currentUserKey
  const student = key ? store.students[key] : null
  if (!student || student.profile.role !== 'admin') throw new Error('Administrator access is forbidden.')
  if (student.profile.accountStatus !== 'active') throw new Error('Suspended administrators cannot perform operations.')
  return student
}

function currentStaff(store: AdminTestStore) {
  const key = store.currentUserKey
  const student = key ? store.students[key] : null
  if (!student || !['admin', 'instructor'].includes(student.profile.role)) throw new Error('Submission review access is forbidden.')
  if (student.profile.accountStatus !== 'active') throw new Error('Suspended staff cannot perform operations.')
  return student
}

function persist(store: AdminTestStore) { writeTestStore(store) }

function audit(store: AdminTestStore, actor: TestStudent, action: string, targetType: string, targetId: string | null, metadata: Record<string, unknown> = {}) {
  store.adminAudit ??= []
  store.adminAudit.unshift({
    id: `audit-${store.adminAudit.length + 1}`,
    actorId: actor.user.id,
    actorName: actor.profile.fullName,
    action,
    targetType,
    targetId,
    userId: targetType === 'user' || targetType === 'enrollment' ? targetId?.split(':')[0] ?? null : null,
    courseId: targetType === 'course' ? targetId : targetType === 'enrollment' ? targetId?.split(':')[1] ?? null : null,
    metadata,
    createdAt: now(),
  })
}

function findStudentById(store: AdminTestStore, userId: string) {
  const entry = Object.entries(store.students).find(([, student]) => student.user.id === userId)
  if (!entry) throw new Error('User not found.')
  return [entry[0] as TestUserKey, entry[1]] as const
}

function courseTitle(courseId: string) { return getCourseRegistryEntry(courseId)?.title ?? courseId }

function adminUser(student: TestStudent): AdminUser {
  return {
    id: student.user.id,
    email: student.user.email,
    fullName: student.profile.fullName,
    role: student.profile.role,
    accountStatus: student.profile.accountStatus,
    createdAt: student.profile.createdAt,
    lastSignInAt: student.profile.updatedAt,
    enrollments: student.enrollments.map((item) => ({ courseId: item.courseId, courseTitle: courseTitle(item.courseId), status: item.status, enrolledAt: item.enrolledAt })),
  }
}

function page<T>(items: T[], pageNumber: number, pageSize: number) {
  const start = (pageNumber - 1) * pageSize
  return { items: items.slice(start, start + pageSize), page: pageNumber, pageSize, total: items.length }
}

function enrollmentRecord(student: TestStudent, item: CourseEnrollment, totalItemCount = 0): AdminEnrollment {
  const learning = student.learning[item.courseId]
  const completedItemIds = new Set(learning?.progress.completedItemIds ?? [])
  for (const [assignmentId, submission] of Object.entries(learning?.submissions ?? {})) {
    if (submission?.status === 'approved') completedItemIds.add(assignmentId)
  }
  const completedItemCount = completedItemIds.size
  const submissionsAwaitingReview = Object.values(learning?.submissions ?? {}).filter((submission) => submission?.status === 'submitted').length
  const submissionStatuses = Object.values(learning?.submissions ?? {}).reduce((summary, submission) => {
    if (submission?.status === 'submitted') summary.submitted += 1
    if (submission?.status === 'needs-revision') summary.needsRevision += 1
    if (submission?.status === 'approved') summary.approved += 1
    return summary
  }, { submitted: 0, needsRevision: 0, approved: 0 })
  return {
    userId: student.user.id,
    courseId: item.courseId,
    studentName: student.profile.fullName,
    studentEmail: student.user.email,
    status: item.status,
    source: item.enrollmentSource,
    enrolledBy: item.enrolledBy,
    enrolledAt: item.enrolledAt,
    completedAt: item.completedAt,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
    completedItemCount,
    totalItemCount,
    submissionsAwaitingReview,
    submissionStatuses,
  }
}

async function totalItems(courseId: string) {
  const course = await loadCourseContent(courseId)
  return course?.sessions.flatMap((session) => session.items).length ?? 0
}

function allSubmissions(store: AdminTestStore): AdminSubmission[] {
  return Object.values(store.students).flatMap((student) => Object.entries(student.learning).flatMap(([courseId, learning]) => Object.entries(learning.submissions).flatMap(([assignmentId, submission]) => submission ? [{
    id: `${student.user.id}:${courseId}:${assignmentId}`,
    userId: student.user.id,
    courseId,
    assignmentId,
    studentName: student.profile.fullName,
    studentEmail: student.user.email,
    imageUrl: submission.imageUrl,
    videoUrl: submission.videoUrl,
    projectUrl: submission.projectUrl,
    sourceUrl: submission.sourceUrl,
    note: submission.note,
    status: submission.status,
    feedback: submission.feedback ?? null,
    submittedAt: student.profile.updatedAt,
    reviewedAt: submission.status === 'submitted' ? null : student.profile.updatedAt,
  } satisfies AdminSubmission] : [])))
}

export function createInMemoryAdminRepository(): AdminRepository {
  function authorizedStore() {
    const store = readTestStore() as AdminTestStore
    const actor = currentAdmin(store)
    return { actor, store }
  }

  function authorizedStaffStore() {
    const store = readTestStore() as AdminTestStore
    const actor = currentStaff(store)
    return { actor, store }
  }

  async function listCourseRoster(courseId: string) {
    const { store } = authorizedStore()
    const total = await totalItems(courseId)
    return Object.values(store.students).flatMap((student) => student.enrollments.filter((item) => item.courseId === courseId).map((item) => enrollmentRecord(student, item, total)))
  }

  return {
    async loadOverview() {
      await Promise.resolve()
      const { store } = authorizedStore()
      return {
        activeStudents: Object.values(store.students).filter((student) => student.profile.role === 'student' && student.profile.accountStatus === 'active').length,
        publishedCourses: store.courses.filter((course) => course.status === 'published').length,
        activeEnrollments: Object.values(store.students).flatMap((student) => student.enrollments).filter((item) => item.status === 'active').length,
        submissionsAwaitingReview: allSubmissions(store).filter((item) => item.status === 'submitted').length,
        recentActions: (store.adminAudit ?? []).slice(0, 8),
      }
    },
    async listUsers(options: UserListOptions = {}) {
      await Promise.resolve()
      const { store } = authorizedStore()
      const search = options.search?.trim().toLowerCase()
      const users = Object.values(store.students).map(adminUser).filter((user) => (!search || `${user.fullName} ${user.email}`.toLowerCase().includes(search)) && (!options.role || user.role === options.role) && (!options.accountStatus || user.accountStatus === options.accountStatus)).sort((a, b) => a.fullName.localeCompare(b.fullName))
      return page(users, options.page ?? 1, options.pageSize ?? 20)
    },
    async inviteUser(input) {
      await Promise.resolve()
      const { actor, store } = authorizedStore()
      if (Object.values(store.students).some((student) => student.user.email.toLowerCase() === input.email.trim().toLowerCase())) throw new Error('An account already exists for this email.')
      const invited = store.students.registered
      invited.user.email = input.email.trim().toLowerCase()
      invited.profile.fullName = input.fullName.trim()
      invited.profile.role = 'student'
      invited.profile.accountStatus = 'active'
      invited.enrollments = []
      audit(store, actor, 'user.invited', 'user', invited.user.id, { email: invited.user.email })
      persist(store)
      return adminUser(invited)
    },
    async setUserAccountStatus(userId, status) {
      await Promise.resolve()
      const { actor, store } = authorizedStore()
      if (actor.user.id === userId) throw new Error('You cannot change your own administrator account status.')
      const [, student] = findStudentById(store, userId)
      const previous = student.profile.accountStatus
      student.profile.accountStatus = status; student.profile.updatedAt = now()
      audit(store, actor, `user.${status === 'active' ? 'reactivated' : 'suspended'}`, 'user', userId, { previous, status })
      persist(store)
    },
    async setUserRole(userId, role) {
      await Promise.resolve()
      const { actor, store } = authorizedStore()
      if (actor.user.id === userId) throw new Error('You cannot change your own administrator role.')
      const [, student] = findStudentById(store, userId)
      const previous = student.profile.role
      student.profile.role = role; student.profile.updatedAt = now()
      audit(store, actor, 'user.role_changed', 'user', userId, { previous, role })
      persist(store)
    },
    async deleteUser(userId, confirmation) {
      await Promise.resolve()
      const { actor, store } = authorizedStore()
      if (actor.user.id === userId) throw new Error('You cannot delete your own administrator account.')
      if (confirmation !== `DELETE ${userId}`) throw new Error('The deletion confirmation did not match.')
      const [key, student] = findStudentById(store, userId)
      audit(store, actor, 'user.deleted', 'user', userId, { email: student.user.email })
      Reflect.deleteProperty(store.students, key)
      persist(store)
    },
    async listCourses() {
      await Promise.resolve()
      const { actor, store } = authorizedStaffStore()
      const visibleCourses = actor.profile.role === 'admin' ? store.courses : store.courses.filter((course) => course.status === 'published')
      return visibleCourses.map((course): AdminCourse => ({ ...course, activeEnrollmentCount: Object.values(store.students).flatMap((student) => student.enrollments).filter((item) => item.courseId === course.id && item.status === 'active').length }))
    },
    async updateCourseAccess(courseId: string, update: CourseAccessUpdate) {
      await Promise.resolve()
      const { actor, store } = authorizedStore()
      const course = store.courses.find((item) => item.id === courseId)
      if (!course) throw new Error('Course not found.')
      const previous = { status: course.status, enrollmentMode: course.enrollmentMode }
      Object.assign(course, update, { updatedAt: now() })
      audit(store, actor, 'course.access_updated', 'course', courseId, { previous, status: update.status, enrollmentMode: update.enrollmentMode })
      persist(store)
      return { ...course, activeEnrollmentCount: Object.values(store.students).flatMap((student) => student.enrollments).filter((item) => item.courseId === courseId && item.status === 'active').length }
    },
    listCourseRoster,
    async listEnrollments(options: EnrollmentListOptions = {}) {
      await Promise.resolve()
      const { store } = authorizedStore()
      const search = options.search?.trim().toLowerCase()
      const records = Object.values(store.students).flatMap((student) => student.enrollments.map((item) => enrollmentRecord(student, item))).filter((item) => (!search || `${item.studentName} ${item.studentEmail}`.toLowerCase().includes(search)) && (!options.courseId || item.courseId === options.courseId) && (!options.status || item.status === options.status)).sort((a, b) => b.enrolledAt.localeCompare(a.enrolledAt))
      return page(records, options.page ?? 1, options.pageSize ?? 20)
    },
    async createEnrollment(userId, courseId) {
      const { actor, store } = authorizedStore()
      const [, student] = findStudentById(store, userId)
      let item = student.enrollments.find((entry) => entry.courseId === courseId)
      if (item) { item.status = 'active'; item.updatedAt = now(); item.completedAt = null }
      else {
        const timestamp = now()
        item = { userId, courseId, status: 'active', enrollmentSource: 'admin', enrolledBy: actor.user.id, enrolledAt: timestamp, completedAt: null, createdAt: timestamp, updatedAt: timestamp }
        student.enrollments.push(item)
      }
      audit(store, actor, 'enrollment.upserted', 'enrollment', `${userId}:${courseId}`, { status: 'active' })
      persist(store)
      return enrollmentRecord(student, item, await totalItems(courseId))
    },
    async createEnrollments(userIds, courseId) {
      const records: AdminEnrollment[] = []
      for (const userId of userIds) records.push(await this.createEnrollment(userId, courseId))
      return records
    },
    async setEnrollmentStatus(userId, courseId, status: EnrollmentStatus) {
      await Promise.resolve()
      const { actor, store } = authorizedStore()
      const [, student] = findStudentById(store, userId)
      const item = student.enrollments.find((entry) => entry.courseId === courseId)
      if (!item) throw new Error('Enrollment not found.')
      const previous = item.status
      item.status = status; item.updatedAt = now(); item.completedAt = status === 'completed' ? now() : null
      audit(store, actor, 'enrollment.status_changed', 'enrollment', `${userId}:${courseId}`, { previous, status })
      persist(store)
    },
    async listSubmissions(options: SubmissionListOptions = {}) {
      await Promise.resolve()
      const { store } = authorizedStaffStore()
      const values = allSubmissions(store).filter((item) => (!options.courseId || item.courseId === options.courseId) && (!options.assignmentId || item.assignmentId.toLowerCase().includes(options.assignmentId.toLowerCase())) && (!options.status || item.status === options.status)).sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))
      return page(values, options.page ?? 1, options.pageSize ?? 20)
    },
    async reviewSubmission(submissionId, status, feedback) {
      await Promise.resolve()
      const { actor, store } = authorizedStaffStore()
      const [userId, courseId, ...assignmentParts] = submissionId.split(':')
      if (!userId || !courseId || assignmentParts.length === 0) throw new Error('Submission identifier is invalid.')
      const assignmentId = assignmentParts.join(':')
      const [, student] = findStudentById(store, userId)
      const submission = student.learning[courseId]?.submissions[assignmentId]
      if (!submission) throw new Error('Submission not found.')
      submission.status = status; submission.feedback = feedback
      audit(store, actor, 'submission.reviewed', 'submission', submissionId, { status })
      persist(store)
    },
    async listAuditLog(pageNumber = 1, pageSize = 20) {
      await Promise.resolve()
      const { store } = authorizedStore()
      return page(store.adminAudit ?? [], pageNumber, pageSize)
    },
  }
}
