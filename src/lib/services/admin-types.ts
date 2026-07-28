export type AccountStatus = 'active' | 'suspended'
export type UserRole = 'student' | 'instructor' | 'admin'
export type CourseStatus = 'draft' | 'published' | 'archived'
export type EnrollmentMode = 'admin' | 'open' | 'closed' | 'paid' | 'application'
export type EnrollmentStatus = 'active' | 'inactive' | 'completed'
export type EnrollmentSource = 'admin' | 'self'

export interface PageResult<T> {
  items: T[]
  page: number
  pageSize: number
  total: number
}

export interface UserEnrollmentSummary {
  courseId: string
  courseTitle: string
  status: EnrollmentStatus
  enrolledAt: string
}

export interface AdminUser {
  id: string
  email: string
  fullName: string
  role: UserRole
  accountStatus: AccountStatus
  createdAt: string
  lastSignInAt: string | null
  enrollments: UserEnrollmentSummary[]
}

export interface AdminCourse {
  id: string
  status: CourseStatus
  enrollmentMode: EnrollmentMode
  contentKey: string
  contentVersion: string
  sortOrder: number
  createdAt: string
  updatedAt: string
  activeEnrollmentCount: number
}

export interface AdminEnrollment {
  userId: string
  courseId: string
  studentName: string
  studentEmail: string
  status: EnrollmentStatus
  source: EnrollmentSource
  enrolledBy: string | null
  enrolledAt: string
  completedAt: string | null
  createdAt: string
  updatedAt: string
  completedItemCount: number
  totalItemCount: number
  submissionsAwaitingReview: number
  submissionStatuses: {
    submitted: number
    needsRevision: number
    approved: number
  }
}

export type AdminSubmissionStatus = 'submitted' | 'needs-revision' | 'approved'

export interface AdminSubmission {
  id: string
  userId: string
  courseId: string
  assignmentId: string
  studentName: string
  studentEmail: string
  imageUrl: string
  videoUrl: string
  projectUrl: string
  sourceUrl: string
  note: string
  status: AdminSubmissionStatus
  feedback: string | null
  submittedAt: string
  reviewedAt: string | null
}

export interface AdminAuditEntry {
  id: string
  actorId: string
  actorName: string
  action: string
  targetType: string
  targetId: string | null
  courseId: string | null
  userId: string | null
  metadata: Record<string, unknown>
  createdAt: string
}

export interface AdminOverview {
  activeStudents: number
  publishedCourses: number
  activeEnrollments: number
  submissionsAwaitingReview: number
  recentActions: AdminAuditEntry[]
}

export interface UserListOptions {
  search?: string
  role?: UserRole
  accountStatus?: AccountStatus
  page?: number
  pageSize?: number
}

export interface EnrollmentListOptions {
  search?: string
  courseId?: string
  status?: EnrollmentStatus
  page?: number
  pageSize?: number
}

export interface SubmissionListOptions {
  courseId?: string
  assignmentId?: string
  status?: AdminSubmissionStatus
  page?: number
  pageSize?: number
}

export interface InviteUserInput {
  email: string
  fullName: string
}

export interface CourseAccessUpdate {
  status: CourseStatus
  enrollmentMode: EnrollmentMode
  contentVersion: string
  sortOrder: number
}

export interface AdminRepository {
  loadOverview: () => Promise<AdminOverview>
  listUsers: (options?: UserListOptions) => Promise<PageResult<AdminUser>>
  inviteUser: (input: InviteUserInput) => Promise<AdminUser>
  setUserAccountStatus: (userId: string, status: AccountStatus) => Promise<void>
  setUserRole: (userId: string, role: UserRole) => Promise<void>
  deleteUser: (userId: string, confirmation: string) => Promise<void>
  listCourses: () => Promise<AdminCourse[]>
  updateCourseAccess: (courseId: string, update: CourseAccessUpdate) => Promise<AdminCourse>
  listCourseRoster: (courseId: string) => Promise<AdminEnrollment[]>
  listEnrollments: (options?: EnrollmentListOptions) => Promise<PageResult<AdminEnrollment>>
  createEnrollment: (userId: string, courseId: string) => Promise<AdminEnrollment>
  createEnrollments: (userIds: string[], courseId: string) => Promise<AdminEnrollment[]>
  setEnrollmentStatus: (
    userId: string,
    courseId: string,
    status: EnrollmentStatus,
  ) => Promise<void>
  listSubmissions: (options?: SubmissionListOptions) => Promise<PageResult<AdminSubmission>>
  reviewSubmission: (
    submissionId: string,
    status: Exclude<AdminSubmissionStatus, 'submitted'>,
    feedback: string,
  ) => Promise<void>
  listAuditLog: (page?: number, pageSize?: number) => Promise<PageResult<AdminAuditEntry>>
}
