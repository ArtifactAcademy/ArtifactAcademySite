import { useCallback, useEffect, useMemo, useState } from 'react'
import { Outlet } from 'react-router'
import type { StudentProfile } from '../../lib/services/types'
import { useServices } from '../../lib/services/use-services'
import { AuthenticationLoading } from '../../pages/login-page'
import { SuspendedAccountPage } from '../../pages/suspended-account-page'
import { useAuth } from './use-auth'
import { AccountContext, type AccountContextValue } from './account-context'

export function AccountBoundary() {
  const { courses } = useServices()
  const { signOut, user } = useAuth()
  const [profile, setProfile] = useState<StudentProfile | null>(null)
  const [error, setError] = useState<string | null>(null)

  const refreshProfile = useCallback(async () => {
    const nextProfile = await courses.getProfile()
    setProfile(nextProfile)
    return nextProfile
  }, [courses])

  useEffect(() => {
    let active = true
    if (!user) return () => { active = false }

    void courses.getProfile()
      .then((nextProfile) => {
        if (active) {
          setError(null)
          setProfile(nextProfile)
        }
      })
      .catch((caught: unknown) => {
        if (active) {
          setError(caught instanceof Error ? caught.message : 'Unable to load your account.')
        }
      })

    return () => { active = false }
  }, [courses, user])

  const value = useMemo<AccountContextValue | null>(() => profile ? ({
    profile,
    refreshProfile,
    setProfile,
  }) : null, [profile, refreshProfile])

  if (error) {
    return (
      <main className="grid min-h-screen place-items-center bg-page px-5 text-foreground">
        <div className="w-full max-w-md rounded-card border border-border bg-card p-6 text-center shadow-panel">
          <h1 className="text-xl font-semibold">We couldn’t load your account.</h1>
          <p className="mt-2 text-sm leading-6 text-muted">{error}</p>
          <button className="mt-5 cursor-pointer text-sm font-semibold underline underline-offset-4" onClick={() => void signOut()} type="button">Sign out</button>
        </div>
      </main>
    )
  }

  if (!value || profile?.id !== user?.id) return <AuthenticationLoading />
  if (profile?.accountStatus === 'suspended') return <SuspendedAccountPage onSignOut={signOut} />

  return <AccountContext.Provider value={value}><Outlet /></AccountContext.Provider>
}
