import {
  type AdminCaller,
  type AdminUserItem,
  AdminUserOperationError,
  type AdminUserOperations,
  createAdminUsersHandler,
} from './handler.ts'

const adminId = '00000000-0000-4000-8000-000000000001'
const studentId = '00000000-0000-4000-8000-000000000002'
const productionOrigin = 'https://theartifactacademy.com'

const activeAdmin: AdminCaller = { id: adminId, role: 'admin', accountStatus: 'active' }
const listedUser: AdminUserItem = {
  id: studentId,
  email: 'student@example.com',
  fullName: 'Student Example',
  role: 'student',
  accountStatus: 'active',
  createdAt: '2026-07-27T00:00:00.000Z',
  lastSignInAt: null,
  enrollments: [{
    courseId: 'ai-creator-bootcamp',
    status: 'active',
    enrolledAt: '2026-07-27T00:00:00.000Z',
  }],
}

function assertEquals(actual: unknown, expected: unknown, message = 'values differ') {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    throw new Error(
      `${message}: expected ${JSON.stringify(expected)}, received ${JSON.stringify(actual)}`,
    )
  }
}

function assert(condition: unknown, message: string) {
  if (!condition) throw new Error(message)
}

function request(
  path = '',
  init: RequestInit = {},
) {
  return new Request(`http://localhost/functions/v1/admin-users${path}`, {
    ...init,
    headers: {
      Authorization: 'Bearer valid-token',
      Origin: productionOrigin,
      ...init.headers,
    },
  })
}

function post(body: unknown) {
  return request('', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

function operations(overrides: Partial<AdminUserOperations> = {}): AdminUserOperations {
  return {
    listUsers: () => Promise.resolve({ items: [listedUser], page: 1, pageSize: 25, total: 1 }),
    inviteUser: () => Promise.resolve(listedUser),
    suspendUser: () => Promise.resolve(),
    reactivateUser: () => Promise.resolve(),
    prepareUserDeletion: () => Promise.resolve(),
    deleteUser: () => Promise.resolve(),
    ...overrides,
  }
}

Deno.test('rejects an unauthenticated request before creating admin operations', async () => {
  let factoryCalls = 0
  const handler = createAdminUsersHandler(
    () => Promise.resolve(activeAdmin),
    () => {
      factoryCalls += 1
      return operations()
    },
  )

  const response = await handler(new Request('http://localhost/functions/v1/admin-users'))
  assertEquals(response.status, 401)
  assertEquals(await response.json(), { ok: false, error: 'unauthorized' })
  assertEquals(factoryCalls, 0)
})

Deno.test('rejects a non-admin before creating admin operations', async () => {
  let factoryCalls = 0
  const handler = createAdminUsersHandler(
    () => Promise.resolve({ id: studentId, role: 'student', accountStatus: 'active' }),
    () => {
      factoryCalls += 1
      return operations()
    },
  )

  const response = await handler(request())
  assertEquals(response.status, 403)
  assertEquals(await response.json(), { ok: false, error: 'forbidden' })
  assertEquals(factoryCalls, 0)
})

Deno.test('rejects a suspended admin before creating admin operations', async () => {
  let factoryCalls = 0
  const handler = createAdminUsersHandler(
    () => Promise.resolve({ ...activeAdmin, accountStatus: 'suspended' }),
    () => {
      factoryCalls += 1
      return operations()
    },
  )

  const response = await handler(request())
  assertEquals(response.status, 403)
  assertEquals(factoryCalls, 0)
})

Deno.test('passes bounded pagination and search filters to the server operation', async () => {
  let received: unknown
  const handler = createAdminUsersHandler(
    () => Promise.resolve(activeAdmin),
    () =>
      operations({
        listUsers(input) {
          received = input
          return Promise.resolve({ items: [listedUser], page: 2, pageSize: 10, total: 14 })
        },
      }),
  )

  const response = await handler(request(
    '?page=2&pageSize=10&search=Student&role=student&accountStatus=active',
  ))
  assertEquals(response.status, 200)
  assertEquals(received, {
    page: 2,
    pageSize: 10,
    search: 'Student',
    role: 'student',
    accountStatus: 'active',
  })
  assertEquals(await response.json(), { items: [listedUser], page: 2, pageSize: 10, total: 14 })
})

Deno.test('supports a deduplicated batch id lookup and enforces its 100-id bound', async () => {
  let receivedIds: string[] | undefined
  const handler = createAdminUsersHandler(
    () => Promise.resolve(activeAdmin),
    () =>
      operations({
        listUsers(input) {
          receivedIds = input.ids
          return Promise.resolve({ items: [listedUser], page: 1, pageSize: 25, total: 1 })
        },
      }),
  )

  const valid = await handler(request(`?ids=${studentId},${studentId}`))
  assertEquals(valid.status, 200)
  assertEquals(receivedIds, [studentId])

  const tooManyIds = Array.from(
    { length: 101 },
    (_, index) => `00000000-0000-4000-8000-${index.toString().padStart(12, '0')}`,
  )
  const invalid = await handler(request(`?ids=${tooManyIds.join(',')}`))
  assertEquals(invalid.status, 400)
  assertEquals(await invalid.json(), { ok: false, error: 'invalid_request' })
})

Deno.test('invites with display metadata only and returns a safe domain user', async () => {
  let received: unknown
  const handler = createAdminUsersHandler(
    () => Promise.resolve(activeAdmin),
    () =>
      operations({
        inviteUser(email, fullName) {
          received = { email, fullName }
          return Promise.resolve(listedUser)
        },
      }),
  )

  const response = await handler(post({
    action: 'invite',
    email: ' STUDENT@Example.com ',
    fullName: ' Student Example ',
  }))
  assertEquals(response.status, 201)
  assertEquals(received, { email: 'student@example.com', fullName: 'Student Example' })
  assertEquals(await response.json(), { user: listedUser })

  const privilegeAttempt = await handler(post({
    action: 'invite',
    email: 'student@example.com',
    fullName: 'Student Example',
    role: 'admin',
  }))
  assertEquals(privilegeAttempt.status, 400)
})

Deno.test('routes suspend and reactivate operations and blocks self-action', async () => {
  const calls: string[] = []
  const handler = createAdminUsersHandler(
    () => Promise.resolve(activeAdmin),
    () =>
      operations({
        suspendUser(userId) {
          calls.push(`suspend:${userId}`)
          return Promise.resolve()
        },
        reactivateUser(userId) {
          calls.push(`reactivate:${userId}`)
          return Promise.resolve()
        },
      }),
  )

  assertEquals((await handler(post({ action: 'suspend', userId: studentId }))).status, 200)
  assertEquals((await handler(post({ action: 'reactivate', userId: studentId }))).status, 200)
  assertEquals(calls, [`suspend:${studentId}`, `reactivate:${studentId}`])
  assertEquals((await handler(post({ action: 'suspend', userId: adminId }))).status, 400)
})

Deno.test('requires exact danger-zone confirmation before an audited deletion', async () => {
  const calls: string[] = []
  const handler = createAdminUsersHandler(
    () => Promise.resolve(activeAdmin),
    () =>
      operations({
        prepareUserDeletion(userId) {
          calls.push(`prepare:${userId}`)
          return Promise.resolve()
        },
        deleteUser(userId) {
          calls.push(`delete:${userId}`)
          return Promise.resolve()
        },
      }),
  )

  const rejected = await handler(post({
    action: 'delete',
    userId: studentId,
    confirmation: 'DELETE',
  }))
  assertEquals(rejected.status, 400)
  assertEquals(calls, [])

  const accepted = await handler(post({
    action: 'delete',
    userId: studentId,
    confirmation: `DELETE ${studentId}`,
  }))
  assertEquals(accepted.status, 200)
  assertEquals(calls, [`prepare:${studentId}`, `delete:${studentId}`])
})

Deno.test('never reflects secrets or upstream error details', async () => {
  const handler = createAdminUsersHandler(
    () => Promise.resolve(activeAdmin),
    () =>
      operations({
        listUsers() {
          throw new Error('SUPABASE_SERVICE_ROLE_KEY=super-secret')
        },
      }),
  )

  const response = await handler(request())
  const body = await response.text()
  assertEquals(response.status, 502)
  assert(!body.includes('super-secret'), 'response reflected a server secret')
  assertEquals(JSON.parse(body), { ok: false, error: 'operation_failed' })
})

Deno.test('returns explicit safe operation failures', async () => {
  const handler = createAdminUsersHandler(
    () => Promise.resolve(activeAdmin),
    () =>
      operations({
        inviteUser() {
          throw new AdminUserOperationError('invite_failed', 409)
        },
      }),
  )

  const response = await handler(post({
    action: 'invite',
    email: 'student@example.com',
    fullName: 'Student Example',
  }))
  assertEquals(response.status, 409)
  assertEquals(await response.json(), { ok: false, error: 'invite_failed' })
})
