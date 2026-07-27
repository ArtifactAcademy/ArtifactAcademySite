export type AdminUserRole = 'student' | 'instructor' | 'admin'
export type AdminAccountStatus = 'active' | 'suspended'
export type AdminEnrollmentStatus = 'active' | 'inactive' | 'completed'

export interface AdminUserEnrollment {
  courseId: string
  status: AdminEnrollmentStatus
  enrolledAt: string
}

export interface AdminUserItem {
  id: string
  email: string
  fullName: string
  role: AdminUserRole
  accountStatus: AdminAccountStatus
  createdAt: string
  lastSignInAt: string | null
  enrollments: AdminUserEnrollment[]
}

export interface AdminCaller {
  id: string
  role: AdminUserRole
  accountStatus: AdminAccountStatus
}

export interface AdminUserListInput {
  page: number
  pageSize: number
  search?: string
  role?: AdminUserRole
  accountStatus?: AdminAccountStatus
  ids?: string[]
}

export interface AdminUserListResult {
  items: AdminUserItem[]
  page: number
  pageSize: number
  total: number
}

export interface AdminUserOperations {
  listUsers: (input: AdminUserListInput) => Promise<AdminUserListResult>
  inviteUser: (email: string, fullName: string) => Promise<AdminUserItem>
  suspendUser: (userId: string) => Promise<void>
  reactivateUser: (userId: string) => Promise<void>
  prepareUserDeletion: (userId: string, confirmation: string) => Promise<void>
  deleteUser: (userId: string) => Promise<void>
}

type AuthenticateCaller = (accessToken: string) => Promise<AdminCaller | null>
type CreateAdminOperations = (
  accessToken: string,
  caller: AdminCaller,
) => Promise<AdminUserOperations> | AdminUserOperations

const allowedOrigins = new Set([
  'https://theartifactacademy.com',
  'https://www.theartifactacademy.com',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:4173',
  'http://127.0.0.1:4173',
])

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const roles = new Set<AdminUserRole>(['student', 'instructor', 'admin'])
const accountStatuses = new Set<AdminAccountStatus>(['active', 'suspended'])

export class AdminUserOperationError extends Error {
  constructor(
    readonly code: string,
    readonly status: number,
  ) {
    super(code)
  }
}

function corsHeaders(origin: string | null) {
  const headers = new Headers({
    Vary: 'Origin',
    'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  })
  if (origin && allowedOrigins.has(origin)) headers.set('Access-Control-Allow-Origin', origin)
  return headers
}

function jsonResponse(body: unknown, status: number, origin: string | null) {
  const headers = corsHeaders(origin)
  headers.set('Content-Type', 'application/json; charset=utf-8')
  return new Response(JSON.stringify(body), { headers, status })
}

function errorResponse(code: string, status: number, origin: string | null) {
  return jsonResponse({ ok: false, error: code }, status, origin)
}

function readPositiveInteger(value: string | null, fallback: number, maximum: number) {
  if (value === null || value === '') return fallback
  if (!/^\d+$/.test(value)) return null
  const parsed = Number(value)
  if (!Number.isSafeInteger(parsed) || parsed < 1 || parsed > maximum) return null
  return parsed
}

function hasOnlyKeys(payload: Record<string, unknown>, allowed: Set<string>) {
  return Object.keys(payload).every((key) => allowed.has(key))
}

function hasControlCharacter(value: string) {
  return [...value].some((character) => {
    const code = character.charCodeAt(0)
    return code <= 31 || code === 127
  })
}

function bearerToken(request: Request) {
  const authorization = request.headers.get('Authorization')
  if (!authorization) return null
  const match = /^Bearer\s+(.+)$/i.exec(authorization)
  return match?.[1]?.trim() || null
}

function parseListInput(url: URL): AdminUserListInput | null {
  const page = readPositiveInteger(url.searchParams.get('page'), 1, 1_000_000)
  const pageSize = readPositiveInteger(url.searchParams.get('pageSize'), 25, 100)
  if (page === null || pageSize === null) return null

  const rawSearch = url.searchParams.get('search')?.trim()
  if (rawSearch && (rawSearch.length > 200 || hasControlCharacter(rawSearch))) return null

  const rawRole = url.searchParams.get('role')?.trim()
  if (rawRole && !roles.has(rawRole as AdminUserRole)) return null

  const rawAccountStatus = url.searchParams.get('accountStatus')?.trim()
  if (rawAccountStatus && !accountStatuses.has(rawAccountStatus as AdminAccountStatus)) return null

  const rawIds = url.searchParams.get('ids')
  let ids: string[] | undefined
  if (rawIds !== null) {
    const candidates = [...new Set(rawIds.split(',').map((id) => id.trim().toLowerCase()))]
    if (
      candidates.length < 1 || candidates.length > 100 ||
      candidates.some((id) => !uuidPattern.test(id))
    ) {
      return null
    }
    ids = candidates
  }

  return {
    page,
    pageSize,
    ...(rawSearch ? { search: rawSearch } : {}),
    ...(rawRole ? { role: rawRole as AdminUserRole } : {}),
    ...(rawAccountStatus ? { accountStatus: rawAccountStatus as AdminAccountStatus } : {}),
    ...(ids ? { ids } : {}),
  }
}

async function readJsonObject(request: Request) {
  const contentLength = Number(request.headers.get('Content-Length') ?? '0')
  if (Number.isFinite(contentLength) && contentLength > 10_000) return null
  if (!request.headers.get('Content-Type')?.toLowerCase().includes('application/json')) return null

  try {
    const parsed: unknown = await request.json()
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null
    return parsed as Record<string, unknown>
  } catch {
    return null
  }
}

export function createAdminUsersHandler(
  authenticateCaller: AuthenticateCaller,
  createAdminOperations: CreateAdminOperations,
) {
  return async function handleAdminUsers(request: Request) {
    const origin = request.headers.get('Origin')

    if (origin && !allowedOrigins.has(origin)) {
      return errorResponse('origin_not_allowed', 403, null)
    }

    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders(origin), status: 204 })
    }

    if (request.method !== 'GET' && request.method !== 'POST') {
      const response = errorResponse('method_not_allowed', 405, origin)
      response.headers.set('Allow', 'GET, POST, OPTIONS')
      return response
    }

    const accessToken = bearerToken(request)
    if (!accessToken) return errorResponse('unauthorized', 401, origin)

    let caller: AdminCaller | null
    try {
      caller = await authenticateCaller(accessToken)
    } catch {
      return errorResponse('unauthorized', 401, origin)
    }

    if (!caller) return errorResponse('unauthorized', 401, origin)
    if (caller.role !== 'admin' || caller.accountStatus !== 'active') {
      return errorResponse('forbidden', 403, origin)
    }

    try {
      if (request.method === 'GET') {
        const input = parseListInput(new URL(request.url))
        if (!input) return errorResponse('invalid_request', 400, origin)

        const operations = await createAdminOperations(accessToken, caller)
        const result = await operations.listUsers(input)
        return jsonResponse(result, 200, origin)
      }

      const payload = await readJsonObject(request)
      if (!payload || typeof payload.action !== 'string') {
        return errorResponse('invalid_request', 400, origin)
      }

      if (payload.action === 'invite') {
        if (!hasOnlyKeys(payload, new Set(['action', 'email', 'fullName']))) {
          return errorResponse('invalid_request', 400, origin)
        }

        if (typeof payload.email !== 'string' || typeof payload.fullName !== 'string') {
          return errorResponse('invalid_request', 400, origin)
        }

        const email = payload.email.trim().toLowerCase()
        const fullName = payload.fullName.trim()
        if (
          email.length > 254 || !emailPattern.test(email) ||
          fullName.length < 1 || fullName.length > 100 || hasControlCharacter(fullName)
        ) {
          return errorResponse('invalid_request', 400, origin)
        }

        const operations = await createAdminOperations(accessToken, caller)
        const user = await operations.inviteUser(email, fullName)
        return jsonResponse({ user }, 201, origin)
      }

      if (payload.action === 'suspend' || payload.action === 'reactivate') {
        if (
          !hasOnlyKeys(payload, new Set(['action', 'userId'])) ||
          typeof payload.userId !== 'string' || !uuidPattern.test(payload.userId)
        ) {
          return errorResponse('invalid_request', 400, origin)
        }
        if (payload.userId === caller.id) {
          return errorResponse('self_action_not_allowed', 400, origin)
        }

        const operations = await createAdminOperations(accessToken, caller)
        if (payload.action === 'suspend') await operations.suspendUser(payload.userId)
        else await operations.reactivateUser(payload.userId)
        return jsonResponse({ ok: true }, 200, origin)
      }

      if (payload.action === 'delete') {
        if (
          !hasOnlyKeys(payload, new Set(['action', 'userId', 'confirmation'])) ||
          typeof payload.userId !== 'string' || !uuidPattern.test(payload.userId) ||
          typeof payload.confirmation !== 'string'
        ) {
          return errorResponse('invalid_request', 400, origin)
        }
        if (payload.userId === caller.id) {
          return errorResponse('self_action_not_allowed', 400, origin)
        }
        if (payload.confirmation !== `DELETE ${payload.userId}`) {
          return errorResponse('confirmation_mismatch', 400, origin)
        }

        const operations = await createAdminOperations(accessToken, caller)
        await operations.prepareUserDeletion(payload.userId, payload.confirmation)
        await operations.deleteUser(payload.userId)
        return jsonResponse({ ok: true }, 200, origin)
      }

      return errorResponse('invalid_action', 400, origin)
    } catch (error) {
      if (error instanceof AdminUserOperationError) {
        return errorResponse(error.code, error.status, origin)
      }
      return errorResponse('operation_failed', 502, origin)
    }
  }
}
