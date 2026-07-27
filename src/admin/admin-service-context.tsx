import { createContext, type ReactNode } from 'react'
import type { AdminRepository } from '../lib/services/admin-types'

const AdminServiceContext = createContext<AdminRepository | null>(null)

export function AdminServiceProvider({ children, repository }: { children: ReactNode; repository: AdminRepository }) {
  return <AdminServiceContext.Provider value={repository}>{children}</AdminServiceContext.Provider>
}

export { AdminServiceContext }
