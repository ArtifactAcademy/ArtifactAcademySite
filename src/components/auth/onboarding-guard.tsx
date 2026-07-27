import { Navigate, Outlet, useLocation } from 'react-router'
import { useAccount } from './use-account'

export function OnboardingGuard() {
  const { profile } = useAccount()
  const location = useLocation()

  if (!profile.onboardingCompletedAt) {
    return <Navigate replace state={{ from: location.pathname }} to="/app/profile?onboarding=1" />
  }

  return <Outlet />
}
