import { useEffect, useState, type ReactNode } from 'react'
import { useLocation } from 'react-router'
import type { AdminRepository } from '../lib/services/admin-types'
import { AuthenticationLoading } from '../pages/login-page'
import { ForbiddenPage } from '../pages/forbidden-page'
import { useAccount } from '../components/auth/use-account'
import { AdminServiceProvider } from './admin-service-context'

export function AdminServiceBoundary({ children }: { children: ReactNode }) {
  const { profile } = useAccount()
  const location = useLocation()
  const [repository, setRepository] = useState<AdminRepository | null>(null)
  const [forbidden, setForbidden] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    const instructorReview = profile.role === 'instructor' && location.pathname === '/admin/submissions'
    if ((profile.role !== 'admin' && !instructorReview) || profile.accountStatus !== 'active') return () => { active = false }
    async function load() {
      try {
        const { createAdminRepository } = await import('../lib/services/create-admin-repository')
        const nextRepository = await createAdminRepository()
        if (instructorReview) await nextRepository.listSubmissions({ page: 1, pageSize: 1 })
        else await nextRepository.loadOverview()
        if (active) setRepository(nextRepository)
      } catch (caught) {
        if (!active) return
        const message = caught instanceof Error ? caught.message : 'Unable to open administration.'
        if (/forbidden|administrator|permission|not authorized/i.test(message)) setForbidden(true)
        else setError(message)
      }
    }
    void load()
    return () => { active = false }
  }, [location.pathname, profile.accountStatus, profile.role])

  const instructorReview = profile.role === 'instructor' && location.pathname === '/admin/submissions'
  if ((profile.role !== 'admin' && !instructorReview) || profile.accountStatus !== 'active') return <ForbiddenPage />
  if (forbidden) return <ForbiddenPage />
  if (error) {
    return (
      <main className="grid min-h-screen place-items-center bg-page px-5 text-foreground">
        <div className="w-full max-w-md rounded-card border border-border bg-card p-6 text-center">
          <h1 className="text-xl font-semibold">Administration is unavailable.</h1>
          <p className="mt-2 text-sm leading-6 text-muted">{error}</p>
        </div>
      </main>
    )
  }
  if (!repository) return <AuthenticationLoading label="Verifying staff access…" />
  return <AdminServiceProvider repository={repository}>{children}</AdminServiceProvider>
}
