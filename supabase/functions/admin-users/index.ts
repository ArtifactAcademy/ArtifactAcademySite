import { createClient, type SupabaseClient, type User } from '@supabase/supabase-js'
import {
  type AdminAccountStatus,
  type AdminCaller,
  type AdminEnrollmentStatus,
  type AdminUserItem,
  type AdminUserListInput,
  AdminUserOperationError,
  type AdminUserOperations,
  type AdminUserRole,
  createAdminUsersHandler,
} from './handler.ts'

interface ProfileRecord {
  id: string
  full_name: string
  role: AdminUserRole
  account_status: AdminAccountStatus
}

interface EnrollmentRecord {
  user_id: string
  course_id: string
  status: AdminEnrollmentStatus
  enrolled_at: string
}

const supabaseUrl = Deno.env.get('SUPABASE_URL')
const publicKey = Deno.env.get('SUPABASE_ANON_KEY')
const publicSiteUrl = (Deno.env.get('PUBLIC_SITE_URL') ?? 'https://theartifactacademy.com').replace(/\/$/, '')

if (!supabaseUrl || !publicKey) {
  throw new Error('Required Supabase public server configuration is missing.')
}

function createCallerClient(accessToken: string) {
  return createClient(supabaseUrl!, publicKey!, {
    global: { headers: { Authorization: `Bearer ${accessToken}` } },
    auth: { autoRefreshToken: false, persistSession: false },
  })
}

async function authenticateCaller(accessToken: string): Promise<AdminCaller | null> {
  const client = createCallerClient(accessToken)
  const { data: userData, error: userError } = await client.auth.getUser(accessToken)
  if (userError || !userData.user) return null

  const { data: profileData, error: profileError } = await client
    .from('profiles')
    .select('id, role, account_status')
    .eq('id', userData.user.id)
    .maybeSingle()

  if (profileError || !profileData) return null
  const profile = profileData as Pick<ProfileRecord, 'id' | 'role' | 'account_status'>
  return {
    id: profile.id,
    role: profile.role,
    accountStatus: profile.account_status,
  }
}

function chunks<T>(values: T[], size: number) {
  const result: T[][] = []
  for (let index = 0; index < values.length; index += size) {
    result.push(values.slice(index, index + size))
  }
  return result
}

async function loadApplicationRecords(client: SupabaseClient, userIds: string[]) {
  const profiles: ProfileRecord[] = []
  const enrollments: EnrollmentRecord[] = []

  for (const idBatch of chunks(userIds, 100)) {
    const [profileResult, enrollmentResult] = await Promise.all([
      client
        .from('profiles')
        .select('id, full_name, role, account_status')
        .in('id', idBatch),
      client
        .from('enrollments')
        .select('user_id, course_id, status, enrolled_at')
        .in('user_id', idBatch),
    ])

    if (profileResult.error || enrollmentResult.error) {
      throw new AdminUserOperationError('user_records_unavailable', 503)
    }
    profiles.push(...(profileResult.data as ProfileRecord[] ?? []))
    enrollments.push(...(enrollmentResult.data as EnrollmentRecord[] ?? []))
  }

  return { profiles, enrollments }
}

async function mapUsers(client: SupabaseClient, users: User[]): Promise<AdminUserItem[]> {
  if (users.length === 0) return []
  const { profiles, enrollments } = await loadApplicationRecords(
    client,
    users.map((user) => user.id),
  )
  const profilesById = new Map(profiles.map((profile) => [profile.id, profile]))
  const enrollmentsByUserId = new Map<string, EnrollmentRecord[]>()
  for (const enrollment of enrollments) {
    const existing = enrollmentsByUserId.get(enrollment.user_id) ?? []
    existing.push(enrollment)
    enrollmentsByUserId.set(enrollment.user_id, existing)
  }

  return users.map((user) => {
    const profile = profilesById.get(user.id)
    const fallbackName = typeof user.user_metadata?.full_name === 'string'
      ? user.user_metadata.full_name
      : ''
    return {
      id: user.id,
      email: user.email ?? '',
      fullName: profile?.full_name ?? fallbackName,
      role: profile?.role ?? 'student',
      accountStatus: profile?.account_status ?? 'active',
      createdAt: user.created_at,
      lastSignInAt: user.last_sign_in_at ?? null,
      enrollments: (enrollmentsByUserId.get(user.id) ?? [])
        .sort((left, right) => left.course_id.localeCompare(right.course_id))
        .map((enrollment) => ({
          courseId: enrollment.course_id,
          status: enrollment.status,
          enrolledAt: enrollment.enrolled_at,
        })),
    }
  })
}

async function fetchAllAuthUsers(adminClient: SupabaseClient) {
  const users: User[] = []
  const pageSize = 1000

  for (let page = 1; page <= 10; page += 1) {
    const { data, error } = await adminClient.auth.admin.listUsers({ page, perPage: pageSize })
    if (error) throw new AdminUserOperationError('user_list_unavailable', 503)
    users.push(...data.users)

    if (data.users.length < pageSize || (data.total > 0 && users.length >= data.total)) return users
  }

  throw new AdminUserOperationError('user_list_too_large', 422)
}

async function fetchUsersById(adminClient: SupabaseClient, ids: string[]) {
  const users: User[] = []
  for (const idBatch of chunks(ids, 10)) {
    const results = await Promise.all(
      idBatch.map((id) => adminClient.auth.admin.getUserById(id)),
    )
    for (const result of results) {
      if (result.error) {
        if (result.error.status === 404) continue
        throw new AdminUserOperationError('user_list_unavailable', 503)
      }
      if (result.data.user) users.push(result.data.user)
    }
  }
  return users
}

function applyFilters(items: AdminUserItem[], input: AdminUserListInput) {
  const search = input.search?.toLocaleLowerCase()
  return items
    .filter((item) =>
      !search ||
      item.email.toLocaleLowerCase().includes(search) ||
      item.fullName.toLocaleLowerCase().includes(search)
    )
    .filter((item) => !input.role || item.role === input.role)
    .filter((item) => !input.accountStatus || item.accountStatus === input.accountStatus)
    .sort((left, right) => left.email.localeCompare(right.email))
}

function createAdminOperations(
  accessToken: string,
  _caller: AdminCaller,
): AdminUserOperations {
  // This secret is intentionally read and the administrative client initialized only after the
  // request JWT and active administrator profile have both been verified by the handler.
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  if (!serviceRoleKey) throw new AdminUserOperationError('admin_service_unavailable', 503)

  const adminClient = createClient(supabaseUrl!, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
  const callerClient = createCallerClient(accessToken)

  async function updateProfileStatus(userId: string, accountStatus: AdminAccountStatus) {
    const { error } = await callerClient.rpc('admin_set_account_status', {
      target_user_id: userId,
      target_status: accountStatus,
    })
    if (error) throw new AdminUserOperationError('profile_status_update_failed', 409)
  }

  async function readProfileStatus(userId: string) {
    const { data, error } = await callerClient
      .from('profiles')
      .select('account_status')
      .eq('id', userId)
      .maybeSingle()
    if (error || !data) throw new AdminUserOperationError('user_records_unavailable', 503)
    return (data as Pick<ProfileRecord, 'account_status'>).account_status
  }

  async function updateAuthBan(userId: string, suspended: boolean) {
    const { error } = await adminClient.auth.admin.updateUserById(userId, {
      ban_duration: suspended ? '876000h' : 'none',
    })
    if (error) throw new AdminUserOperationError('authentication_status_update_failed', 502)
  }

  async function listUsers(input: AdminUserListInput) {
    const hasServerFilters = Boolean(
      input.ids || input.search || input.role || input.accountStatus,
    )

    if (!hasServerFilters) {
      const { data, error } = await adminClient.auth.admin.listUsers({
        page: input.page,
        perPage: input.pageSize,
      })
      if (error) throw new AdminUserOperationError('user_list_unavailable', 503)
      return {
        items: await mapUsers(callerClient, data.users),
        page: input.page,
        pageSize: input.pageSize,
        total: data.total || data.users.length,
      }
    }

    const authUsers = input.ids
      ? await fetchUsersById(adminClient, input.ids)
      : await fetchAllAuthUsers(adminClient)
    const filtered = applyFilters(await mapUsers(callerClient, authUsers), input)
    const start = (input.page - 1) * input.pageSize
    return {
      items: filtered.slice(start, start + input.pageSize),
      page: input.page,
      pageSize: input.pageSize,
      total: filtered.length,
    }
  }

  return {
    listUsers,

    async inviteUser(email, fullName) {
      const { data, error } = await adminClient.auth.admin.inviteUserByEmail(email, {
        data: { full_name: fullName },
        redirectTo: `${publicSiteUrl}/login`,
      })
      if (error || !data.user) {
        throw new AdminUserOperationError('invite_failed', error?.status === 422 ? 409 : 502)
      }

      const { error: auditError } = await callerClient.rpc('admin_record_user_invitation', {
        target_user_id: data.user.id,
      })
      if (auditError) {
        await adminClient.auth.admin.deleteUser(data.user.id, false)
        throw new AdminUserOperationError('invite_audit_failed', 503)
      }

      const [user] = await mapUsers(callerClient, [data.user])
      if (!user) throw new AdminUserOperationError('invited_user_unavailable', 503)
      return user
    },

    async suspendUser(userId) {
      const previousStatus = await readProfileStatus(userId)
      await updateProfileStatus(userId, 'suspended')
      try {
        await updateAuthBan(userId, true)
      } catch (error) {
        try {
          await updateProfileStatus(userId, previousStatus)
        } catch {
          // A failed rollback leaves the database suspended, which is the safer partial state.
        }
        throw error
      }
    },

    async reactivateUser(userId) {
      const previousStatus = await readProfileStatus(userId)
      await updateAuthBan(userId, false)
      try {
        await updateProfileStatus(userId, 'active')
      } catch (error) {
        if (previousStatus === 'suspended') {
          try {
            await updateAuthBan(userId, true)
          } catch {
            // Database RLS remains suspended even if re-banning fails.
          }
        }
        throw error
      }
    },

    async prepareUserDeletion(userId, confirmation) {
      const { error } = await callerClient.rpc('admin_prepare_user_deletion', {
        target_user_id: userId,
        target_confirmation: confirmation,
      })
      if (error) throw new AdminUserOperationError('deletion_not_authorized', 409)
    },

    async deleteUser(userId) {
      const { error } = await adminClient.auth.admin.deleteUser(userId, false)
      if (error) throw new AdminUserOperationError('deletion_failed', 502)
    },
  }
}

const handler = createAdminUsersHandler(authenticateCaller, createAdminOperations)
Deno.serve(handler)
