import type { LearningSubmission } from '../../content/types'
import type {
  AppServices,
  AuthUser,
  CourseAccess,
  CourseEnrollment,
  StudentCourseState,
  StudentProfile,
  WaitlistSignupInput,
} from '../services/types'

export type TestUserKey = 'enrolled' | 'unenrolled' | 'student-b' | 'multi-course' | 'registered' | 'suspended' | 'admin' | 'suspended-admin' | 'instructor'

interface TestProgress {
  completedItemIds: string[]
  completedLabIds: string[]
}

export interface TestLearningState {
  progress: TestProgress
  submissions: Record<string, LearningSubmission | undefined>
}

export interface TestStudent {
  user: AuthUser
  profile: StudentProfile
  enrollments: CourseEnrollment[]
  learning: Record<string, TestLearningState>
}

export interface TestStore {
  currentUserKey: TestUserKey | null
  pendingAuth: { email: string; mode: 'login' | 'register'; fullName?: string } | null
  pendingPasswordRegistration: { email: string; fullName: string; password: string } | null
  passwordResetEmail: string | null
  passwordRecoveryActive: boolean
  passwords: Partial<Record<TestUserKey, string>>
  oauthDestination: string | null
  students: Record<TestUserKey, TestStudent>
  courses: CourseAccess[]
  onboardingResult: 'success' | 'server-error'
  waitlistResult: 'success' | 'server-error'
  waitlistSignups: WaitlistSignupInput[]
}

export interface ArtifactAcademyTestHarness {
  authSnapshot: (user: TestUserKey) => { hasPassword: boolean; oauthDestination: string | null; passwordResetEmail: string | null }
  beginPasswordRecovery: (user: TestUserKey) => void
  confirmPasswordRegistration: () => void
  reset: () => void
  signInAs: (user: TestUserKey) => void
  signOut: () => void
  seedProgress: (user: TestUserKey, progress: Partial<TestProgress>, courseId?: string) => void
  seedSubmission: (user: TestUserKey, assignmentId: string, submission: LearningSubmission, courseId?: string) => void
  setAccountStatus: (user: TestUserKey, status: StudentProfile['accountStatus']) => void
  setCourseStatus: (courseId: string, status: CourseAccess['status']) => void
  setEnrollment: (user: TestUserKey, courseId: string, status: CourseEnrollment['status']) => void
  setOnboardingResult: (result: TestStore['onboardingResult']) => void
  setRole: (user: TestUserKey, role: StudentProfile['role']) => void
  setWaitlistResult: (result: TestStore['waitlistResult']) => void
  snapshot: (user: TestUserKey, courseId?: string) => TestStudent & TestLearningState
  waitlistSnapshot: () => WaitlistSignupInput[]
}

declare global {
  interface Window {
    __ARTIFACT_ACADEMY_TEST__?: ArtifactAcademyTestHarness
  }
}

export const testStorageKey = 'artifact-academy-test-repository-v2'
export const testVerificationCode = '123456'
const bootcampId = 'ai-creator-bootcamp'
const bootcampV2Id = 'ai-creator-bootcamp-v2'
const aiAdStudioId = 'ai-ad-studio'
const workflowCourseId = 'artifact-workflows-lab'
const initialTimestamp = '2026-07-01T12:00:00.000Z'

function emptyLearningState(): TestLearningState {
  return { progress: { completedItemIds: [], completedLabIds: [] }, submissions: {} }
}

function enrollment(userId: string, courseId: string, source: 'admin' | 'self' = 'admin'): CourseEnrollment {
  return {
    userId,
    courseId,
    status: 'active',
    enrollmentSource: source,
    enrolledBy: source === 'admin' ? '00000000-0000-0000-0000-000000000100' : null,
    enrolledAt: initialTimestamp,
    completedAt: null,
    createdAt: initialTimestamp,
    updatedAt: initialTimestamp,
  }
}

function profile(id: string, fullName: string, role: StudentProfile['role'] = 'student', accountStatus: StudentProfile['accountStatus'] = 'active'): StudentProfile {
  return {
    id,
    fullName,
    role,
    accountStatus,
    onboardingCompletedAt: initialTimestamp,
    createdAt: initialTimestamp,
    updatedAt: initialTimestamp,
  }
}

function student(id: string, email: string, fullName: string, enrollments: CourseEnrollment[] = [], role: StudentProfile['role'] = 'student', accountStatus: StudentProfile['accountStatus'] = 'active'): TestStudent {
  return {
    user: { id, email },
    profile: profile(id, fullName, role, accountStatus),
    enrollments,
    learning: { [bootcampId]: emptyLearningState(), [bootcampV2Id]: emptyLearningState(), [aiAdStudioId]: emptyLearningState(), [workflowCourseId]: emptyLearningState() },
  }
}

export function createInitialTestStore(): TestStore {
  const enrolledId = '00000000-0000-0000-0000-000000000001'
  const unenrolledId = '00000000-0000-0000-0000-000000000002'
  const studentBId = '00000000-0000-0000-0000-000000000003'
  const multiId = '00000000-0000-0000-0000-000000000004'
  const registeredId = '00000000-0000-0000-0000-000000000005'
  const suspendedId = '00000000-0000-0000-0000-000000000006'
  const adminId = '00000000-0000-0000-0000-000000000100'
  const suspendedAdminId = '00000000-0000-0000-0000-000000000101'
  const instructorId = '00000000-0000-0000-0000-000000000102'

  const multi = student(multiId, 'multi@example.com', 'Morgan Lee', [enrollment(multiId, bootcampId), enrollment(multiId, workflowCourseId)])
  multi.learning[bootcampId]?.progress.completedItemIds.push('how-context-shapes-an-output')
  multi.learning[workflowCourseId]?.progress.completedItemIds.push('workflow-intake')

  const registered = student(registeredId, 'new@example.com', 'New Student')
  registered.profile.onboardingCompletedAt = null

  return {
    currentUserKey: null,
    pendingAuth: null,
    pendingPasswordRegistration: null,
    passwordResetEmail: null,
    passwordRecoveryActive: false,
    passwords: {
      enrolled: 'Learning1234',
      'student-b': 'Creator1234',
      suspended: 'Suspended1234',
      admin: 'Administrator1234',
      'suspended-admin': 'Administrator1234',
      instructor: 'Instructor1234',
    },
    oauthDestination: null,
    onboardingResult: 'success',
    waitlistResult: 'success',
    waitlistSignups: [],
    courses: [
      {
        id: bootcampId,
        status: 'published',
        enrollmentMode: 'admin',
        contentKey: bootcampId,
        contentVersion: '1.0.0',
        sortOrder: 10,
        createdAt: initialTimestamp,
        updatedAt: initialTimestamp,
      },
      {
        id: bootcampV2Id,
        status: 'draft',
        enrollmentMode: 'admin',
        contentKey: bootcampV2Id,
        contentVersion: '2.0.0',
        sortOrder: 15,
        createdAt: initialTimestamp,
        updatedAt: initialTimestamp,
      },
      {
        id: workflowCourseId,
        status: 'published',
        enrollmentMode: 'open',
        contentKey: workflowCourseId,
        contentVersion: 'test-1',
        sortOrder: 20,
        createdAt: initialTimestamp,
        updatedAt: initialTimestamp,
      },
      {
        id: aiAdStudioId,
        status: 'draft',
        enrollmentMode: 'admin',
        contentKey: aiAdStudioId,
        contentVersion: '0.2.0',
        sortOrder: 20,
        createdAt: initialTimestamp,
        updatedAt: initialTimestamp,
      },
    ],
    students: {
      enrolled: student(enrolledId, 'jordan@example.com', 'Jordan Diaz', [enrollment(enrolledId, bootcampId)]),
      unenrolled: student(unenrolledId, 'pending@example.com', 'Pending Student'),
      'student-b': student(studentBId, 'casey@example.com', 'Casey Morgan', [enrollment(studentBId, bootcampId)]),
      'multi-course': multi,
      registered,
      suspended: student(suspendedId, 'suspended@example.com', 'Suspended Student', [enrollment(suspendedId, bootcampId)], 'student', 'suspended'),
      admin: student(adminId, 'owner@example.com', 'Academy Owner', [], 'admin'),
      'suspended-admin': student(suspendedAdminId, 'paused-admin@example.com', 'Paused Admin', [], 'admin', 'suspended'),
      instructor: student(instructorId, 'instructor@example.com', 'Course Instructor', [], 'instructor'),
    },
  }
}

export function readTestStore(): TestStore {
  const stored = window.sessionStorage.getItem(testStorageKey)
  if (!stored) return createInitialTestStore()
  try { return JSON.parse(stored) as TestStore } catch { return createInitialTestStore() }
}

export function writeTestStore(store: TestStore) {
  window.sessionStorage.setItem(testStorageKey, JSON.stringify(store))
}

function cloneStudent(studentRecord: TestStudent, courseId = bootcampId): TestStudent & TestLearningState {
  const clone = structuredClone(studentRecord)
  return { ...clone, ...structuredClone(studentRecord.learning[courseId] ?? emptyLearningState()) }
}

export function createInMemoryAppServices(): AppServices {
  let store = readTestStore()
  const authListeners = new Set<(user: AuthUser | null) => void>()

  function persist() { writeTestStore(store) }
  function currentStudent() {
    if (!store.currentUserKey) throw new Error('You must be signed in.')
    return store.students[store.currentUserKey]
  }
  function emitAuthChange() {
    const user = store.currentUserKey ? store.students[store.currentUserKey].user : null
    authListeners.forEach((listener) => listener(user))
  }
  function learningState(studentRecord: TestStudent, courseId: string) {
    studentRecord.learning[courseId] ??= emptyLearningState()
    return studentRecord.learning[courseId]
  }
  function enrollmentFor(studentRecord: TestStudent, courseId: string) {
    return studentRecord.enrollments.find((item) => item.courseId === courseId) ?? null
  }

  const services: AppServices = {
    auth: {
      beginGoogleSignIn(destination) {
        store.oauthDestination = destination.startsWith('/') && !destination.startsWith('//') ? destination : '/app'
        persist()
        return Promise.resolve()
      },
      confirmPasswordRegistration(email, token) {
        const pending = store.pendingPasswordRegistration
        if (token !== testVerificationCode || pending?.email !== email.toLowerCase()) {
          return Promise.reject(new Error('The confirmation code is invalid or expired.'))
        }
        const next = store.students.registered
        next.user.email = pending.email
        next.profile.fullName = pending.fullName
        next.profile.onboardingCompletedAt = null
        next.enrollments = []
        next.learning = { [bootcampId]: emptyLearningState(), [bootcampV2Id]: emptyLearningState(), [aiAdStudioId]: emptyLearningState(), [workflowCourseId]: emptyLearningState() }
        store.passwords.registered = pending.password
        store.pendingPasswordRegistration = null
        store.currentUserKey = 'registered'
        persist()
        emitAuthChange()
        return Promise.resolve(next.user)
      },
      handleCallback: () => Promise.resolve(),
      getCurrentUser: () => Promise.resolve(store.currentUserKey ? store.students[store.currentUserKey].user : null),
      onAuthStateChange(listener) { authListeners.add(listener); return () => authListeners.delete(listener) },
      registerWithPassword({ email, fullName, password }) {
        const normalizedEmail = email.toLowerCase()
        const existing = Object.values(store.students).some((value) => value.user.email.toLowerCase() === normalizedEmail)
        store.pendingPasswordRegistration = existing ? null : { email: normalizedEmail, fullName: fullName.trim(), password }
        persist()
        return Promise.resolve({ confirmationRequired: true })
      },
      requestPasswordReset(email) {
        store.passwordResetEmail = email.toLowerCase()
        persist()
        return Promise.resolve()
      },
      resendPasswordRegistration(email) {
        if (store.pendingPasswordRegistration?.email !== email.toLowerCase()) {
          return Promise.reject(new Error('Registration confirmation is unavailable.'))
        }
        return Promise.resolve()
      },
      sendLoginCode(email) {
        const match = Object.entries(store.students).find(([, value]) => value.user.email.toLowerCase() === email.toLowerCase())
        if (!match) return Promise.reject(new Error('No account exists for this email. Create an account first.'))
        store.pendingAuth = { email: email.toLowerCase(), mode: 'login' }
        persist()
        return Promise.resolve()
      },
      sendRegistrationCode({ email, fullName }) {
        store.pendingAuth = { email: email.toLowerCase(), fullName, mode: 'register' }
        persist()
        return Promise.resolve()
      },
      signInWithPassword(email, password) {
        const match = Object.entries(store.students).find(([key, value]) => (
          value.user.email.toLowerCase() === email.toLowerCase() && store.passwords[key as TestUserKey] === password
        ))
        if (!match) return Promise.reject(new Error('Invalid login credentials'))
        store.currentUserKey = match[0] as TestUserKey
        persist()
        emitAuthChange()
        return Promise.resolve(currentStudent().user)
      },
      updatePassword(password) {
        if (!store.currentUserKey) return Promise.reject(new Error('You must be signed in.'))
        store.passwords[store.currentUserKey] = password
        store.passwordRecoveryActive = false
        persist()
        return Promise.resolve()
      },
      verifyEmailCode(email, token) {
        if (token !== testVerificationCode || store.pendingAuth?.email !== email.toLowerCase()) {
          return Promise.reject(new Error('The verification code is invalid or has expired.'))
        }
        if (store.pendingAuth.mode === 'login') {
          const match = Object.entries(store.students).find(([, value]) => value.user.email.toLowerCase() === email.toLowerCase())
          if (!match) return Promise.reject(new Error('No account exists for this email.'))
          store.currentUserKey = match[0] as TestUserKey
        } else {
          const next = store.students.registered
          next.user.email = email.toLowerCase()
          next.profile.fullName = store.pendingAuth.fullName?.trim() || email.split('@')[0] || 'Student'
          next.profile.onboardingCompletedAt = null
          next.enrollments = []
          next.learning = { [bootcampId]: emptyLearningState(), [bootcampV2Id]: emptyLearningState(), [aiAdStudioId]: emptyLearningState(), [workflowCourseId]: emptyLearningState() }
          store.currentUserKey = 'registered'
        }
        store.pendingAuth = null
        persist()
        emitAuthChange()
        return Promise.resolve(currentStudent().user)
      },
      signOut() { store.currentUserKey = null; persist(); emitAuthChange(); return Promise.resolve() },
    },
    courses: {
      getProfile() { return Promise.resolve(structuredClone(currentStudent().profile)) },
      completeOnboarding(fullName) {
        if (store.onboardingResult === 'server-error') return Promise.reject(new Error('Profile setup is temporarily unavailable.'))
        const current = currentStudent()
        current.profile.fullName = fullName.trim()
        current.profile.onboardingCompletedAt = new Date().toISOString()
        current.profile.updatedAt = new Date().toISOString()
        persist()
        return Promise.resolve(structuredClone(current.profile))
      },
      updateProfile(fullName) {
        const current = currentStudent()
        current.profile.fullName = fullName.trim()
        current.profile.updatedAt = new Date().toISOString()
        persist()
        return Promise.resolve(structuredClone(current.profile))
      },
      listCourses() {
        const current = currentStudent()
        const visible = current.profile.role === 'admin'
          ? store.courses
          : store.courses.filter((course) => course.status === 'published')
        return Promise.resolve(structuredClone(visible))
      },
      listEnrollments() { return Promise.resolve(structuredClone(currentStudent().enrollments)) },
      selfEnroll(courseId) {
        const current = currentStudent()
        if (current.profile.accountStatus !== 'active') return Promise.reject(new Error('Suspended accounts cannot enroll.'))
        const course = store.courses.find((item) => item.id === courseId)
        if (!course || course.status !== 'published' || course.enrollmentMode !== 'open') {
          return Promise.reject(new Error('This course is not open for enrollment.'))
        }
        let currentEnrollment = enrollmentFor(current, courseId)
        if (!currentEnrollment) {
          currentEnrollment = enrollment(current.user.id, courseId, 'self')
          current.enrollments.push(currentEnrollment)
        } else {
          currentEnrollment.status = 'active'
          currentEnrollment.updatedAt = new Date().toISOString()
        }
        persist()
        return Promise.resolve(structuredClone(currentEnrollment))
      },
    },
    learning: {
      loadCourseState(courseId): Promise<StudentCourseState> {
        const current = currentStudent()
        const currentEnrollment = enrollmentFor(current, courseId)
        const state = learningState(current, courseId)
        return Promise.resolve({
          enrollmentStatus: currentEnrollment?.status ?? null,
          completedItemIds: [...state.progress.completedItemIds],
          completedLabIds: [...state.progress.completedLabIds],
          submissions: structuredClone(state.submissions),
        })
      },
      completeLab(courseId, _itemId, labId) {
        const current = currentStudent()
        if (enrollmentFor(current, courseId)?.status !== 'active') throw new Error('Active enrollment required.')
        const state = learningState(current, courseId)
        if (!state.progress.completedLabIds.includes(labId)) state.progress.completedLabIds.push(labId)
        persist()
        return Promise.resolve()
      },
      completeLesson(courseId, itemId) {
        const current = currentStudent()
        if (enrollmentFor(current, courseId)?.status !== 'active') throw new Error('Active enrollment required.')
        const state = learningState(current, courseId)
        if (!state.progress.completedItemIds.includes(itemId)) state.progress.completedItemIds.push(itemId)
        persist()
        return Promise.resolve()
      },
      submitArtifact(courseId, assignmentId, submission) {
        const current = currentStudent()
        if (enrollmentFor(current, courseId)?.status !== 'active') throw new Error('Active enrollment required.')
        const state = learningState(current, courseId)
        const existing = state.submissions[assignmentId]
        if (existing && existing.status !== 'needs-revision') throw new Error('This artifact cannot be revised in its current state.')
        const nextSubmission: LearningSubmission = { ...submission, status: 'submitted' }
        state.submissions[assignmentId] = nextSubmission
        persist()
        return Promise.resolve(structuredClone(nextSubmission))
      },
    },
    waitlist: {
      join(signup) {
        if (store.waitlistResult === 'server-error') return Promise.reject(new Error('Waitlist signup is temporarily unavailable.'))
        const normalizedEmail = signup.email.trim().toLowerCase()
        if (!store.waitlistSignups.some((item) => item.email === normalizedEmail)) store.waitlistSignups.push({ ...structuredClone(signup), email: normalizedEmail })
        persist()
        return Promise.resolve()
      },
    },
  }

  window.__ARTIFACT_ACADEMY_TEST__ = {
    authSnapshot(user) {
      return {
        hasPassword: Boolean(store.passwords[user]),
        oauthDestination: store.oauthDestination,
        passwordResetEmail: store.passwordResetEmail,
      }
    },
    beginPasswordRecovery(user) {
      store.currentUserKey = user
      store.passwordRecoveryActive = true
      persist()
      emitAuthChange()
    },
    confirmPasswordRegistration() {
      const pending = store.pendingPasswordRegistration
      if (!pending) return
      const next = store.students.registered
      next.user.email = pending.email
      next.profile.fullName = pending.fullName
      next.profile.onboardingCompletedAt = null
      next.enrollments = []
      next.learning = { [bootcampId]: emptyLearningState(), [bootcampV2Id]: emptyLearningState(), [aiAdStudioId]: emptyLearningState(), [workflowCourseId]: emptyLearningState() }
      store.passwords.registered = pending.password
      store.pendingPasswordRegistration = null
      store.currentUserKey = 'registered'
      persist()
      emitAuthChange()
    },
    reset() { store = createInitialTestStore(); persist(); emitAuthChange() },
    signInAs(user) { store.currentUserKey = user; persist(); emitAuthChange() },
    signOut() { store.currentUserKey = null; persist(); emitAuthChange() },
    seedProgress(user, progress, courseId = bootcampId) {
      const state = learningState(store.students[user], courseId)
      state.progress = {
        completedItemIds: progress.completedItemIds ? [...progress.completedItemIds] : state.progress.completedItemIds,
        completedLabIds: progress.completedLabIds ? [...progress.completedLabIds] : state.progress.completedLabIds,
      }
      persist()
    },
    seedSubmission(user, assignmentId, submission, courseId = bootcampId) { learningState(store.students[user], courseId).submissions[assignmentId] = structuredClone(submission); persist() },
    setAccountStatus(user, status) { store.students[user].profile.accountStatus = status; persist() },
    setCourseStatus(courseId, status) { const course = store.courses.find((item) => item.id === courseId); if (course) course.status = status; persist() },
    setEnrollment(user, courseId, status) {
      const target = store.students[user]
      let current = enrollmentFor(target, courseId)
      if (!current) {
        current = enrollment(target.user.id, courseId)
        target.enrollments.push(current)
      }
      current.status = status
      current.updatedAt = new Date().toISOString()
      persist()
    },
    setOnboardingResult(result) { store.onboardingResult = result; persist() },
    setRole(user, role) { store.students[user].profile.role = role; persist() },
    setWaitlistResult(result) { store.waitlistResult = result; persist() },
    snapshot(user, courseId = bootcampId) { return cloneStudent(store.students[user], courseId) },
    waitlistSnapshot() { return structuredClone(store.waitlistSignups) },
  }

  return services
}
