import type { LearningSubmission } from '../../content/types'

export type ProfileRole = 'student' | 'instructor' | 'admin'
export type AccountStatus = 'active' | 'suspended'
export type CourseStatus = 'draft' | 'published' | 'archived'
export type EnrollmentMode = 'admin' | 'open' | 'closed' | 'paid' | 'application'
export type EnrollmentStatus = 'active' | 'inactive' | 'completed'
export type EnrollmentSource = 'admin' | 'self'

export interface AuthUser {
  id: string
  email: string
}

export interface RegistrationCodeInput {
  email: string
  fullName: string
}

export interface PasswordRegistrationInput {
  email: string
  fullName: string
  password: string
}

export interface PasswordRegistrationResult {
  confirmationRequired: boolean
}

export interface AuthService {
  beginGoogleSignIn: (destination: string) => Promise<void>
  confirmPasswordRegistration: (email: string, token: string) => Promise<AuthUser>
  handleCallback: () => Promise<void>
  getCurrentUser: () => Promise<AuthUser | null>
  onAuthStateChange: (listener: (user: AuthUser | null) => void) => () => void
  registerWithPassword: (input: PasswordRegistrationInput) => Promise<PasswordRegistrationResult>
  requestPasswordReset: (email: string) => Promise<void>
  resendPasswordRegistration: (email: string) => Promise<void>
  sendLoginCode: (email: string) => Promise<void>
  sendRegistrationCode: (input: RegistrationCodeInput) => Promise<void>
  signInWithPassword: (email: string, password: string) => Promise<AuthUser>
  updatePassword: (password: string) => Promise<void>
  verifyEmailCode: (email: string, token: string) => Promise<AuthUser>
  signOut: () => Promise<void>
}

export interface StudentProfile {
  id: string
  fullName: string
  role: ProfileRole
  accountStatus: AccountStatus
  onboardingCompletedAt: string | null
  createdAt: string
  updatedAt: string
}

export interface CourseAccess {
  id: string
  status: CourseStatus
  enrollmentMode: EnrollmentMode
  contentKey: string
  contentVersion: string
  sortOrder: number
  createdAt: string
  updatedAt: string
}

export interface CourseEnrollment {
  userId: string
  courseId: string
  status: EnrollmentStatus
  enrollmentSource: EnrollmentSource
  enrolledBy: string | null
  enrolledAt: string
  completedAt: string | null
  createdAt: string
  updatedAt: string
}

export interface CourseRepository {
  getProfile: () => Promise<StudentProfile>
  completeOnboarding: (fullName: string) => Promise<StudentProfile>
  updateProfile: (fullName: string) => Promise<StudentProfile>
  listCourses: () => Promise<CourseAccess[]>
  listEnrollments: () => Promise<CourseEnrollment[]>
  selfEnroll: (courseId: string) => Promise<CourseEnrollment>
}

export interface StudentCourseState {
  enrollmentStatus: EnrollmentStatus | null
  completedItemIds: string[]
  completedLabIds: string[]
  submissions: Record<string, LearningSubmission | undefined>
}

export interface SubmissionInput {
  imageUrl: string
  videoUrl: string
  projectUrl: string
  sourceUrl: string
  note: string
}

export interface LearningRepository {
  loadCourseState: (courseId: string) => Promise<StudentCourseState>
  completeLab: (courseId: string, itemId: string, labId: string) => Promise<void>
  completeLesson: (courseId: string, itemId: string) => Promise<void>
  submitArtifact: (
    courseId: string,
    assignmentId: string,
    submission: SubmissionInput,
  ) => Promise<LearningSubmission>
}

export interface WaitlistSignupInput {
  email: string
  source?: 'landing-hero' | 'landing-footer'
  utmSource?: string
  utmMedium?: string
  utmCampaign?: string
  website?: string
}

export interface WaitlistService {
  join: (signup: WaitlistSignupInput) => Promise<void>
}

export interface AppServices {
  auth: AuthService
  courses: CourseRepository
  learning: LearningRepository
  waitlist: WaitlistService
}

export type ProtectedServices = Pick<AppServices, 'auth' | 'courses' | 'learning'>

export interface AppServiceBootstrap {
  waitlist: WaitlistService
  loadProtectedServices: () => Promise<ProtectedServices>
}
