import { Navigate, Outlet, useLocation } from 'react-router'
import { AuthenticationLoading } from '../../pages/login-page'
import { useAuth } from './use-auth'

export function AuthenticatedRoute() {
  const location = useLocation()
  const { loading, user } = useAuth()

  if (loading) return <AuthenticationLoading />
  if (!user) {
    const from = `${location.pathname}${location.search}${location.hash}`
    return <Navigate replace state={{ from }} to="/login" />
  }

  return <Outlet />
}
