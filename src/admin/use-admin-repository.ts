import { useContext } from 'react'
import { AdminServiceContext } from './admin-service-context'

export function useAdminRepository() {
  const repository = useContext(AdminServiceContext)
  if (!repository) throw new Error('AdminServiceProvider is missing')
  return repository
}
