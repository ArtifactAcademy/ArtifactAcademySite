import { getCourseRegistryEntry, loadCourseContent } from '../../content/course-registry'
import type {
  AccountStatus,
  AdminAuditEntry,
  AdminCourse,
  AdminEnrollment,
  AdminOverview,
  AdminRepository,
  AdminSubmission,
  AdminSubmissionStatus,
  AdminUser,
  CourseAccessUpdate,
  EnrollmentListOptions,
  EnrollmentStatus,
  InviteUserInput,
  PageResult,
  SubmissionListOptions,
  UserListOptions,
  UserRole,
} from '../services/admin-types'
import { getSupabaseClient } from './client'

type UnknownRecord = Record<string, unknown>

const rosterPageSize = 500
const rosterUserChunkSize = 50

function record(value: unknown): UnknownRecord {
  return typeof value === 'object' && value !== null ? value as UnknownRecord : {}
}

function stringValue(value: unknown, fallback = '') {
  return typeof value === 'string' ? value : fallback
}

function nullableString(value: unknown) {
  return typeof value === 'string' ? value : null
}

function numberValue(value: unknown, fallback = 0) {
  return typeof value === 'number' ? value : fallback
}

function firstRecord(value: unknown): unknown {
  return Array.isArray(value) ? (value as unknown[])[0] : value
}

function chunksOf<T>(values: readonly T[], size: number) {
  return Array.from(
    { length: Math.ceil(values.length / size) },
    (_, index) => values.slice(index * size, (index + 1) * size),
  )
}

function mapEnrollmentSummary(value: unknown) {
  const item = record(value)
  const courseId = stringValue(item.courseId ?? item.course_id)
  return {
    courseId,
    courseTitle: stringValue(item.courseTitle ?? item.course_title, getCourseRegistryEntry(courseId)?.title ?? courseId),
    status: stringValue(item.status, 'inactive') as EnrollmentStatus,
    enrolledAt: stringValue(item.enrolledAt ?? item.enrolled_at),
  }
}

function mapAdminUser(value: unknown): AdminUser {
  const user = record(value)
  const enrollmentValues = Array.isArray(user.enrollments) ? user.enrollments : []
  return {
    id: stringValue(user.id),
    email: stringValue(user.email),
    fullName: stringValue(user.fullName ?? user.full_name, 'Unnamed user'),
    role: stringValue(user.role, 'student') as UserRole,
    accountStatus: stringValue(user.accountStatus ?? user.account_status, 'active') as AccountStatus,
    createdAt: stringValue(user.createdAt ?? user.created_at),
    lastSignInAt: nullableString(user.lastSignInAt ?? user.last_sign_in_at),
    enrollments: enrollmentValues.map(mapEnrollmentSummary),
  }
}

function mapPage<T>(value: unknown, mapper: (item: unknown) => T, fallbackPage = 1, fallbackSize = 20): PageResult<T> {
  const response = record(value)
  const values = Array.isArray(response.items) ? response.items : Array.isArray(response.users) ? response.users : []
  return {
    items: values.map(mapper),
    page: numberValue(response.page, fallbackPage),
    pageSize: numberValue(response.pageSize ?? response.page_size ?? response.perPage, fallbackSize),
    total: numberValue(response.total, values.length),
  }
}

function requireFunctionConfiguration() {
  const url: unknown = import.meta.env.VITE_SUPABASE_URL
  const publishableKey: unknown = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
  if (typeof url !== 'string' || !url || typeof publishableKey !== 'string' || !publishableKey) {
    throw new Error('Supabase is not configured for administrator operations.')
  }
  return { publishableKey, url }
}

const adminFunctionErrors: Record<string, string> = {
  admin_service_unavailable: 'Administrator account operations are temporarily unavailable. Try again shortly.',
  authentication_status_update_failed: 'The authentication account could not be updated. No access change was completed; try again.',
  confirmation_mismatch: 'The deletion confirmation did not match. Type the exact confirmation shown and try again.',
  deletion_failed: 'The account could not be permanently deleted. It remains available; try again or suspend it instead.',
  deletion_not_authorized: 'This account cannot be deleted in its current state. Verify your administrator access and try again.',
  forbidden: 'Your account is not authorized for this administrator operation.',
  invalid_request: 'The administrator request was invalid. Refresh the page and try again.',
  invite_audit_failed: 'The invitation was cancelled because its audit entry could not be recorded. Try again shortly.',
  invite_failed: 'The invitation could not be sent. Check whether the email already has an account, then try again.',
  invited_user_unavailable: 'The invitation was created, but its user record could not be loaded. Refresh the user list.',
  operation_failed: 'The administrator operation could not be completed. Nothing sensitive was returned; try again shortly.',
  origin_not_allowed: 'Administrator operations are unavailable from this site origin.',
  profile_status_update_failed: 'The account status could not be updated. Refresh the user record and try again.',
  self_action_not_allowed: 'You cannot suspend, reactivate, or delete your own administrator account.',
  unauthorized: 'Your session is no longer valid. Sign in again to continue.',
  user_list_too_large: 'The user directory is too large for this search. Narrow the name or email query and try again.',
  user_list_unavailable: 'The user directory is temporarily unavailable. Try again shortly.',
  user_records_unavailable: 'Application records for these users could not be loaded. Try again shortly.',
}

async function callAdminUsers(method: 'GET' | 'POST', query?: URLSearchParams, body?: UnknownRecord) {
  const client = getSupabaseClient()
  const { data, error } = await client.auth.getSession()
  if (error || !data.session?.access_token) throw error ?? new Error('You must be signed in.')
  const { publishableKey, url } = requireFunctionConfiguration()
  const endpoint = new URL(`${url.replace(/\/$/, '')}/functions/v1/admin-users`)
  if (query) endpoint.search = query.toString()
  const response = await fetch(endpoint, {
    method,
    headers: {
      apikey: publishableKey,
      Authorization: `Bearer ${data.session.access_token}`,
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  })
  const payload: unknown = await response.json().catch(() => ({}))
  if (!response.ok) {
    const code = stringValue(record(payload).error ?? record(payload).message)
    throw new Error(adminFunctionErrors[code] ?? 'The administrator operation could not be completed. Try again shortly.')
  }
  return payload
}

async function listAuthUsers(options: UserListOptions = {}) {
  const page = options.page ?? 1
  const pageSize = options.pageSize ?? 20
  const query = new URLSearchParams({ page: String(page), pageSize: String(pageSize) })
  if (options.search) query.set('search', options.search)
  if (options.role) query.set('role', options.role)
  if (options.accountStatus) query.set('accountStatus', options.accountStatus)
  return mapPage(await callAdminUsers('GET', query), mapAdminUser, page, pageSize)
}

async function listAuthUsersByIds(ids: string[]) {
  if (ids.length === 0) return new Map<string, AdminUser>()
  const uniqueIds = [...new Set(ids)]
  const chunks = chunksOf(uniqueIds, 100)
  const results = await Promise.all(chunks.map(async (chunk) => {
    const query = new URLSearchParams({ ids: chunk.join(','), page: '1', pageSize: '100' })
    return mapPage(await callAdminUsers('GET', query), mapAdminUser, 1, 100).items
  }))
  return new Map(results.flat().map((user) => [user.id, user]))
}

async function listMatchingUserIds(search: string) {
  const first = await listAuthUsers({ search, page: 1, pageSize: 100 })
  const pageCount = Math.ceil(first.total / first.pageSize)
  if (pageCount <= 1) return first.items.map((user) => user.id)
  const remaining = await Promise.all(Array.from({ length: pageCount - 1 }, (_, index) => listAuthUsers({ search, page: index + 2, pageSize: 100 })))
  return [first, ...remaining].flatMap((result) => result.items.map((user) => user.id))
}

function mapAdminCourse(value: unknown, activeEnrollmentCount = 0): AdminCourse {
  const course = record(value)
  return {
    id: stringValue(course.id),
    status: stringValue(course.status, 'draft') as AdminCourse['status'],
    enrollmentMode: stringValue(course.enrollment_mode ?? course.enrollmentMode, 'closed') as AdminCourse['enrollmentMode'],
    contentKey: stringValue(course.content_key ?? course.contentKey),
    contentVersion: stringValue(course.content_version ?? course.contentVersion),
    sortOrder: numberValue(course.sort_order ?? course.sortOrder),
    createdAt: stringValue(course.created_at ?? course.createdAt),
    updatedAt: stringValue(course.updated_at ?? course.updatedAt),
    activeEnrollmentCount,
  }
}

function mapAdminAudit(value: unknown, actorName = 'Administrator'): AdminAuditEntry {
  const item = record(value)
  const metadata = record(item.metadata)
  return {
    id: typeof item.id === 'string' || typeof item.id === 'number' ? String(item.id) : '',
    actorId: stringValue(item.actor_id ?? item.actorId),
    actorName,
    action: stringValue(item.action),
    targetType: stringValue(item.target_type ?? item.targetType),
    targetId: nullableString(item.target_id ?? item.targetId),
    courseId: nullableString(item.course_id ?? item.courseId),
    userId: nullableString(item.user_id ?? item.userId),
    metadata,
    createdAt: stringValue(item.created_at ?? item.createdAt),
  }
}

export function createSupabaseAdminRepository(): AdminRepository {
  const client = getSupabaseClient()

  async function listSubmissionUsersByIds(ids: string[]) {
    if (ids.length === 0) return new Map<string, AdminUser>()
    const { data: authData, error: authError } = await client.auth.getUser()
    if (authError || !authData.user) throw authError ?? new Error('You must be signed in.')
    const { data: callerProfile, error: callerError } = await client
      .from('profiles')
      .select('role')
      .eq('id', authData.user.id)
      .single()
    if (callerError) throw callerError
    if (stringValue(record(callerProfile).role) === 'admin') return listAuthUsersByIds(ids)

    const profiles: AdminUser[] = []
    for (const idChunk of chunksOf([...new Set(ids)], 100)) {
      const { data, error } = await client
        .from('profiles')
        .select('id, full_name, role, account_status, created_at, updated_at')
        .in('id', idChunk)
      if (error) throw error
      for (const value of data ?? []) {
        const profile = record(value)
        profiles.push({
          id: stringValue(profile.id),
          email: '',
          fullName: stringValue(profile.full_name, 'Unnamed student'),
          role: stringValue(profile.role, 'student') as UserRole,
          accountStatus: stringValue(profile.account_status, 'active') as AccountStatus,
          createdAt: stringValue(profile.created_at),
          lastSignInAt: null,
          enrollments: [],
        })
      }
    }
    return new Map(profiles.map((profile) => [profile.id, profile]))
  }

  async function listAllCourseEnrollmentRows(courseId: string) {
    const rows: unknown[] = []

    for (let from = 0; ; from += rosterPageSize) {
      const { data, error } = await client
        .from('enrollments')
        .select('user_id, course_id, status, enrollment_source, enrolled_by, enrolled_at, completed_at, created_at, updated_at')
        .eq('course_id', courseId)
        .order('enrolled_at', { ascending: false })
        .order('user_id', { ascending: true })
        .range(from, from + rosterPageSize - 1)
      if (error) throw error

      const pageRows = Array.isArray(data) ? (data as unknown[]) : []
      rows.push(...pageRows)
      if (pageRows.length < rosterPageSize) break
    }

    return rows
  }

  async function listCourseProgressRows(courseId: string, userIds: string[]) {
    const rows: unknown[] = []

    for (const userIdChunk of chunksOf([...new Set(userIds)], rosterUserChunkSize)) {
      for (let from = 0; ; from += rosterPageSize) {
        const { data, error } = await client
          .from('lesson_progress')
          .select('user_id, item_id, completed_at')
          .eq('course_id', courseId)
          .in('user_id', userIdChunk)
          .order('user_id', { ascending: true })
          .order('item_id', { ascending: true })
          .range(from, from + rosterPageSize - 1)
        if (error) throw error

        const pageRows = Array.isArray(data) ? (data as unknown[]) : []
        rows.push(...pageRows)
        if (pageRows.length < rosterPageSize) break
      }
    }

    return rows
  }

  async function listCourseSubmissionRows(courseId: string, userIds: string[]) {
    const rows: unknown[] = []

    for (const userIdChunk of chunksOf([...new Set(userIds)], rosterUserChunkSize)) {
      for (let from = 0; ; from += rosterPageSize) {
        const { data, error } = await client
          .from('submissions')
          .select('user_id, assignment_id, status')
          .eq('course_id', courseId)
          .in('user_id', userIdChunk)
          .order('user_id', { ascending: true })
          .order('assignment_id', { ascending: true })
          .range(from, from + rosterPageSize - 1)
        if (error) throw error

        const pageRows = Array.isArray(data) ? (data as unknown[]) : []
        rows.push(...pageRows)
        if (pageRows.length < rosterPageSize) break
      }
    }

    return rows
  }

  async function listCourses() {
    const { data: courseData, error: courseError } = await client.from('courses').select('id, status, enrollment_mode, content_key, content_version, sort_order, created_at, updated_at').order('sort_order')
    if (courseError) throw courseError
    const countResults = await Promise.all((courseData ?? []).map(async (course) => {
      const courseId = stringValue(record(course).id)
      const { count, error } = await client.from('enrollments').select('user_id', { count: 'exact', head: true }).eq('course_id', courseId).eq('status', 'active')
      if (error) throw error
      return [courseId, count ?? 0] as const
    }))
    const counts = new Map(countResults)
    return (courseData ?? []).map((course) => mapAdminCourse(course, counts.get(stringValue(record(course).id)) ?? 0))
  }

  async function listAuditLog(page = 1, pageSize = 20) {
    const from = (page - 1) * pageSize
    const { data, error, count } = await client
      .from('admin_audit_log')
      .select('id, actor_id, action, target_type, target_id, course_id, user_id, metadata, created_at', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(from, from + pageSize - 1)
    if (error) throw error
    const actorIds = [...new Set((data ?? []).map((item) => stringValue(record(item).actor_id)).filter(Boolean))]
    const actorMap = new Map<string, string>()
    if (actorIds.length) {
      const { data: profiles, error: profileError } = await client.from('profiles').select('id, full_name').in('id', actorIds)
      if (profileError) throw profileError
      for (const profile of profiles ?? []) actorMap.set(stringValue(record(profile).id), stringValue(record(profile).full_name, 'Administrator'))
    }
    return {
      items: (data ?? []).map((item) => {
        const actorId = stringValue(record(item).actor_id)
        return mapAdminAudit(item, actorMap.get(actorId) ?? 'Administrator')
      }),
      page,
      pageSize,
      total: count ?? 0,
    }
  }

  async function listCourseRoster(courseId: string) {
    const values = await listAllCourseEnrollmentRows(courseId)
    const userIds = values.map((item) => stringValue(record(item).user_id))
    const [users, progressRows, submissionRows, course] = await Promise.all([
      listAuthUsersByIds(userIds),
      listCourseProgressRows(courseId, userIds),
      listCourseSubmissionRows(courseId, userIds),
      loadCourseContent(courseId),
    ])
    const completedItems = new Map<string, Set<string>>()
    for (const item of progressRows) if (record(item).completed_at) {
      const userId = stringValue(record(item).user_id)
      const ids = completedItems.get(userId) ?? new Set<string>()
      ids.add(stringValue(record(item).item_id)); completedItems.set(userId, ids)
    }
    const submissionStatuses = new Map<string, { submitted: number; needsRevision: number; approved: number }>()
    for (const item of submissionRows) {
      const userId = stringValue(record(item).user_id)
      const summary = submissionStatuses.get(userId) ?? { submitted: 0, needsRevision: 0, approved: 0 }
      const status = stringValue(record(item).status)
      if (status === 'submitted') summary.submitted += 1
      if (status === 'needs_revision') summary.needsRevision += 1
      if (status === 'approved') {
        summary.approved += 1
        const ids = completedItems.get(userId) ?? new Set<string>()
        ids.add(stringValue(record(item).assignment_id)); completedItems.set(userId, ids)
      }
      submissionStatuses.set(userId, summary)
    }
    const totalItemCount = course?.sessions.flatMap((session) => session.items).length ?? 0
    const completed = new Map([...completedItems].map(([userId, ids]) => [userId, ids.size]))
    return values.map((value) => mapAdminEnrollment(value, users, completed, submissionStatuses, totalItemCount))
  }

  async function listEnrollments(options: EnrollmentListOptions = {}) {
    const page = options.page ?? 1
    const pageSize = options.pageSize ?? 20
    let matchingIds: string[] | undefined
    if (options.search) matchingIds = await listMatchingUserIds(options.search)
    if (matchingIds?.length === 0) return { items: [], page, pageSize, total: 0 }
    const from = (page - 1) * pageSize
    let query = client.from('enrollments').select('user_id, course_id, status, enrollment_source, enrolled_by, enrolled_at, completed_at, created_at, updated_at', { count: 'exact' })
    if (options.courseId) query = query.eq('course_id', options.courseId)
    if (options.status) query = query.eq('status', options.status)
    if (matchingIds) query = query.in('user_id', matchingIds)
    const { data, error, count } = await query.order('enrolled_at', { ascending: false }).range(from, from + pageSize - 1)
    if (error) throw error
    const ids = (data ?? []).map((item) => stringValue(record(item).user_id))
    const users = await listAuthUsersByIds(ids)
    return { items: (data ?? []).map((item) => mapAdminEnrollment(item, users)), page, pageSize, total: count ?? 0 }
  }

  async function listSubmissions(options: SubmissionListOptions = {}) {
    const page = options.page ?? 1
    const pageSize = options.pageSize ?? 20
    const from = (page - 1) * pageSize
    let query = client.from('submissions').select('id, user_id, course_id, assignment_id, image_url, video_url, project_url, live_url, source_url, note, status, feedback, submitted_at, reviewed_at', { count: 'exact' })
    if (options.courseId) query = query.eq('course_id', options.courseId)
    if (options.assignmentId) query = query.ilike('assignment_id', `%${options.assignmentId}%`)
    if (options.status) query = query.eq('status', options.status === 'needs-revision' ? 'needs_revision' : options.status)
    const { data, error, count } = await query.order('submitted_at', { ascending: false }).range(from, from + pageSize - 1)
    if (error) throw error
    const ids = (data ?? []).map((item) => stringValue(record(item).user_id))
    const users = await listSubmissionUsersByIds(ids)
    return { items: (data ?? []).map((item) => mapAdminSubmission(item, users)), page, pageSize, total: count ?? 0 }
  }

  return {
    async loadOverview(): Promise<AdminOverview> {
      const [students, courses, enrollments, submissions, audit] = await Promise.all([
        client.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'student').eq('account_status', 'active'),
        client.from('courses').select('id', { count: 'exact', head: true }).eq('status', 'published'),
        client.from('enrollments').select('user_id', { count: 'exact', head: true }).eq('status', 'active'),
        client.from('submissions').select('id', { count: 'exact', head: true }).eq('status', 'submitted'),
        listAuditLog(1, 8),
      ])
      const failure = [students, courses, enrollments, submissions].find((result) => result.error)
      if (failure?.error) throw failure.error
      return { activeStudents: students.count ?? 0, publishedCourses: courses.count ?? 0, activeEnrollments: enrollments.count ?? 0, submissionsAwaitingReview: submissions.count ?? 0, recentActions: audit.items }
    },
    listUsers: listAuthUsers,
    async inviteUser(input: InviteUserInput) {
      const payload = record(await callAdminUsers('POST', undefined, { action: 'invite', ...input }))
      return mapAdminUser(payload.user ?? payload)
    },
    async setUserAccountStatus(userId, status) { await callAdminUsers('POST', undefined, { action: status === 'suspended' ? 'suspend' : 'reactivate', userId }) },
    async setUserRole(userId, role) {
      const { error } = await client.rpc('admin_set_user_role', { target_user_id: userId, target_role: role })
      if (error) throw error
    },
    async deleteUser(userId, confirmation) { await callAdminUsers('POST', undefined, { action: 'delete', userId, confirmation }) },
    listCourses,
    async updateCourseAccess(courseId: string, update: CourseAccessUpdate) {
      const response: unknown = await client.rpc('admin_update_course', { target_course_id: courseId, target_status: update.status, target_enrollment_mode: update.enrollmentMode, target_content_version: update.contentVersion, target_sort_order: update.sortOrder })
      const result = record(response)
      if (result.error) throw new Error(stringValue(record(result.error).message, 'The course could not be updated.'))
      const data = firstRecord(result.data)
      if (!data) throw new Error('The course update returned no record.')
      return mapAdminCourse(data)
    },
    listCourseRoster,
    listEnrollments,
    async createEnrollment(userId, courseId) {
      const response: unknown = await client.rpc('admin_upsert_enrollment', { target_user_id: userId, target_course_id: courseId, target_status: 'active' })
      const result = record(response)
      if (result.error) throw new Error(stringValue(record(result.error).message, 'The enrollment could not be created.'))
      const data = firstRecord(result.data)
      if (!data) throw new Error('The enrollment operation returned no record.')
      return mapAdminEnrollment(data, new Map())
    },
    async createEnrollments(userIds, courseId) {
      const response: unknown = await client.rpc('admin_bulk_enroll', { target_user_ids: userIds, target_course_id: courseId })
      const result = record(response)
      if (result.error) throw new Error(stringValue(record(result.error).message, 'The enrollments could not be created.'))
      const values = Array.isArray(result.data) ? result.data : result.data ? [result.data] : []
      return values.map((item) => mapAdminEnrollment(item, new Map()))
    },
    async setEnrollmentStatus(userId, courseId, status) {
      const { error } = await client.rpc('admin_upsert_enrollment', { target_user_id: userId, target_course_id: courseId, target_status: status })
      if (error) throw error
    },
    listSubmissions,
    async reviewSubmission(submissionId, status, feedback) {
      const { error } = await client.rpc('review_submission', { target_submission_id: submissionId, target_status: status === 'needs-revision' ? 'needs_revision' : status, target_feedback: feedback })
      if (error) throw error
    },
    listAuditLog,
  }
}

function mapAdminEnrollment(value: unknown, users: Map<string, AdminUser>, completed = new Map<string, number>(), statuses = new Map<string, { submitted: number; needsRevision: number; approved: number }>(), totalItemCount = 0): AdminEnrollment {
  const item = record(value)
  const userId = stringValue(item.user_id)
  const user = users.get(userId)
  return {
    userId,
    courseId: stringValue(item.course_id),
    studentName: user?.fullName ?? 'Unnamed student',
    studentEmail: user?.email ?? '',
    status: stringValue(item.status, 'inactive') as EnrollmentStatus,
    source: stringValue(item.enrollment_source, 'admin') as AdminEnrollment['source'],
    enrolledBy: nullableString(item.enrolled_by),
    enrolledAt: stringValue(item.enrolled_at),
    completedAt: nullableString(item.completed_at),
    createdAt: stringValue(item.created_at),
    updatedAt: stringValue(item.updated_at),
    completedItemCount: completed.get(userId) ?? 0,
    totalItemCount,
    submissionsAwaitingReview: statuses.get(userId)?.submitted ?? 0,
    submissionStatuses: statuses.get(userId) ?? { submitted: 0, needsRevision: 0, approved: 0 },
  }
}

function mapAdminSubmission(value: unknown, users: Map<string, AdminUser>): AdminSubmission {
  const item = record(value)
  const userId = stringValue(item.user_id)
  const user = users.get(userId)
  const dbStatus = stringValue(item.status, 'submitted')
  return {
    id: stringValue(item.id), userId, courseId: stringValue(item.course_id), assignmentId: stringValue(item.assignment_id),
    studentName: user?.fullName ?? 'Unnamed student', studentEmail: user?.email ?? '',
    imageUrl: stringValue(item.image_url), videoUrl: stringValue(item.video_url),
    projectUrl: stringValue(item.project_url, stringValue(item.live_url)), sourceUrl: stringValue(item.source_url), note: stringValue(item.note),
    status: (dbStatus === 'needs_revision' ? 'needs-revision' : dbStatus) as AdminSubmissionStatus,
    feedback: nullableString(item.feedback), submittedAt: stringValue(item.submitted_at), reviewedAt: nullableString(item.reviewed_at),
  }
}
