import { useContext } from 'react'
import { EnrollmentContext } from './enrollment-context'

export function useEnrollment() {
  const context = useContext(EnrollmentContext)
  if (!context) throw new Error('EnrollmentGuard is missing')
  return context
}
