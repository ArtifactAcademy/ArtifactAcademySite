import { useEffect, useState } from 'react'
import { BookOpen, ClipboardCheck, GraduationCap, Users } from 'lucide-react'
import type { AdminOverview } from '../../lib/services/admin-types'
import { Card } from '../../components/ui/card'
import { FeedbackBanner } from '../../components/ui/feedback-banner'
import { LoadingSkeleton } from '../../components/ui/loading-skeleton'
import { AdminPageHeader } from '../../components/admin/admin-page-header'
import { formatAdminDate, humanize } from '../admin-format'
import { useAdminRepository } from '../use-admin-repository'

const metrics = [
  { key: 'activeStudents', label: 'Active students', icon: Users },
  { key: 'publishedCourses', label: 'Published courses', icon: BookOpen },
  { key: 'activeEnrollments', label: 'Active enrollments', icon: GraduationCap },
  { key: 'submissionsAwaitingReview', label: 'Awaiting review', icon: ClipboardCheck },
] as const

export function AdminOverviewPage() {
  const repository = useAdminRepository()
  const [overview, setOverview] = useState<AdminOverview | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    void repository.loadOverview()
      .then((data) => { if (active) setOverview(data) })
      .catch((caught) => { if (active) setError(caught instanceof Error ? caught.message : 'Unable to load overview.') })
    return () => { active = false }
  }, [repository])

  return (
    <>
      <AdminPageHeader
        description="A concise operational view of access, publishing, and review work."
        eyebrow="Administration"
        title="Academy overview"
      />
      {error && <FeedbackBanner className="mb-5" tone="error">{error}</FeedbackBanner>}
      {!overview ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {metrics.map(({ key }) => <LoadingSkeleton className="h-28" key={key} />)}
        </div>
      ) : (
        <>
          <section aria-label="Academy metrics" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {metrics.map(({ icon: Icon, key, label }) => (
              <Card className="p-4" key={key}>
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs font-medium text-muted">{label}</p>
                  <Icon aria-hidden="true" className="size-4 text-subtle" />
                </div>
                <p className="mt-4 font-mono text-3xl font-semibold tracking-tight">{overview[key]}</p>
              </Card>
            ))}
          </section>

          <Card className="mt-6 overflow-hidden">
            <div className="border-b border-border px-4 py-4 sm:px-5">
              <h2 className="text-sm font-semibold">Recent privileged actions</h2>
              <p className="mt-1 text-xs text-muted">Security-relevant changes made by administrators.</p>
            </div>
            {overview.recentActions.length === 0 ? (
              <p className="px-5 py-8 text-sm text-muted">No privileged actions have been recorded yet.</p>
            ) : (
              <ol className="divide-y divide-border">
                {overview.recentActions.map((entry) => (
                  <li className="grid gap-1 px-4 py-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:px-5" key={entry.id}>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{humanize(entry.action)}</p>
                      <p className="mt-0.5 truncate text-xs text-muted">{entry.actorName} · {entry.targetType}{entry.targetId ? ` ${entry.targetId}` : ''}</p>
                    </div>
                    <time className="font-mono text-[10px] text-subtle" dateTime={entry.createdAt}>{formatAdminDate(entry.createdAt)}</time>
                  </li>
                ))}
              </ol>
            )}
          </Card>
        </>
      )}
    </>
  )
}
