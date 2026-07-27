import type { AdminRepository } from './admin-types'

export async function createAdminRepository(): Promise<AdminRepository> {
  if (import.meta.env.MODE === 'test') {
    const { createInMemoryAdminRepository } = await import('../testing/in-memory-admin-repository')
    return createInMemoryAdminRepository()
  }

  const { createSupabaseAdminRepository } = await import('../supabase/admin-repository')
  return createSupabaseAdminRepository()
}
