import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import { ArrowLeft, Search, UserPlus } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { Button } from '../../components/ui/button'
import { Card } from '../../components/ui/card'
import { ConfirmationDialog } from '../../components/ui/confirmation-dialog'
import { FeedbackBanner } from '../../components/ui/feedback-banner'
import { ProgressBar } from '../../components/ui/progress-bar'
import { StatusBadge } from '../../components/ui/status-badge'
import { ModalFrame } from '../../components/ui/modal-frame'
import { Pagination } from '../../components/ui/pagination'
import type { AdminEnrollment, AdminUser, EnrollmentStatus, PageResult } from '../../lib/services/admin-types'
import { AdminPageHeader } from '../../components/admin/admin-page-header'
import { courseDisplayName, formatAdminDate, humanize } from '../admin-format'
import { useAdminRepository } from '../use-admin-repository'

export function AdminCourseDetailPage() {
  const { courseId = '' } = useParams()
  const repository = useAdminRepository()
  const [roster, setRoster] = useState<AdminEnrollment[]>([])
  const [userResult, setUserResult] = useState<PageResult<AdminUser> | null>(null)
  const [userQuery, setUserQuery] = useState('')
  const [userSearch, setUserSearch] = useState('')
  const [userLoading, setUserLoading] = useState(false)
  const [userSearchError, setUserSearchError] = useState<string | null>(null)
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [addOpen, setAddOpen] = useState(false)
  const [pending, setPending] = useState(false)
  const [statusChange, setStatusChange] = useState<{ enrollment: AdminEnrollment; status: EnrollmentStatus } | null>(null)
  const [notice, setNotice] = useState<{ tone: 'error' | 'success'; message: string } | null>(null)

  const load = useCallback(async () => {
    try {
      setRoster(await repository.listCourseRoster(courseId))
    } catch (caught) { setNotice({ tone: 'error', message: caught instanceof Error ? caught.message : 'Unable to load course roster.' }) }
  }, [courseId, repository])
  useEffect(() => { void Promise.resolve().then(load) }, [load])

  const activeUserIds = useMemo(() => new Set(roster.filter((item) => item.status === 'active').map((item) => item.userId)), [roster])

  async function findUsers(page = 1, search = userSearch) {
    setUserLoading(true); setUserSearchError(null)
    try { setUserResult(await repository.listUsers({ ...(search ? { search } : {}), accountStatus: 'active', page, pageSize: 20 })) }
    catch (caught) { setUserSearchError(caught instanceof Error ? caught.message : 'Unable to search active users.') }
    finally { setUserLoading(false) }
  }

  function openUserPicker() {
    setSelected(new Set()); setUserQuery(''); setUserSearch(''); setUserResult(null); setUserSearchError(null); setAddOpen(true)
    void findUsers(1, '')
  }

  function submitUserSearch(event: FormEvent) {
    event.preventDefault()
    const search = userQuery.trim()
    setUserSearch(search)
    void findUsers(1, search)
  }

  async function bulkEnroll() {
    if (selected.size === 0) return
    setPending(true); setNotice(null)
    try {
      await repository.createEnrollments([...selected], courseId)
      setNotice({ tone: 'success', message: `${selected.size} student${selected.size === 1 ? '' : 's'} enrolled.` })
      setSelected(new Set()); setAddOpen(false); await load()
    } catch (caught) { setNotice({ tone: 'error', message: caught instanceof Error ? caught.message : 'Unable to add enrollments.' }) }
    finally { setPending(false) }
  }

  async function changeStatus() {
    if (!statusChange) return
    setPending(true); setNotice(null)
    try {
      await repository.setEnrollmentStatus(statusChange.enrollment.userId, courseId, statusChange.status)
      setNotice({ tone: 'success', message: `${statusChange.enrollment.studentName}'s enrollment is now ${statusChange.status}.` })
      setStatusChange(null); await load()
    } catch (caught) { setNotice({ tone: 'error', message: caught instanceof Error ? caught.message : 'Unable to update enrollment.' }) }
    finally { setPending(false) }
  }

  return (
    <>
      <Link className="mb-5 inline-flex items-center gap-2 text-xs font-semibold text-muted hover:text-foreground" to="/admin/courses"><ArrowLeft aria-hidden="true" className="size-4" /> All courses</Link>
      <AdminPageHeader actions={<Button onClick={openUserPicker}><UserPlus aria-hidden="true" className="size-4" /> Add students</Button>} description="Review enrollment, individual progress, and submission workload without editing course content." eyebrow="Course roster" title={courseDisplayName(courseId)} />
      {notice && <FeedbackBanner className="mb-4" tone={notice.tone}>{notice.message}</FeedbackBanner>}
      <Card className="overflow-hidden">
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border bg-card-secondary text-subtle"><tr><th className="px-4 py-3 font-medium">Student</th><th className="px-4 py-3 font-medium">Status</th><th className="px-4 py-3 font-medium">Progress</th><th className="px-4 py-3 font-medium">Review queue</th><th className="px-4 py-3 font-medium">Enrolled</th><th className="px-4 py-3 text-right font-medium">Action</th></tr></thead>
            <tbody className="divide-y divide-border">{roster.map((enrollment) => <RosterRow enrollment={enrollment} key={enrollment.userId} onStatus={setStatusChange} />)}</tbody>
          </table>
        </div>
        <div className="divide-y divide-border md:hidden">{roster.map((enrollment) => <RosterCard enrollment={enrollment} key={enrollment.userId} onStatus={setStatusChange} />)}</div>
        {roster.length === 0 && <p className="p-10 text-center text-sm text-muted">No students are enrolled in this course.</p>}
      </Card>

      {addOpen && (
        <ModalFrame className="flex max-h-[80vh] max-w-xl flex-col overflow-hidden p-0" label="Add existing users" onClose={() => setAddOpen(false)} pending={pending}>
            <div className="border-b border-border p-5">
              <h2 className="text-lg font-semibold">Add existing users</h2>
              <p className="mt-2 text-sm text-muted">Search active accounts, then select one or more for administrator enrollment.</p>
              <form className="relative mt-4 flex gap-2" onSubmit={submitUserSearch}>
                <label className="relative min-w-0 flex-1" htmlFor="course-roster-user-search">
                  <span className="sr-only">Search active users</span>
                  <Search aria-hidden="true" className="absolute left-3 top-3 size-4 text-subtle" />
                  <input id="course-roster-user-search" className="h-10 w-full rounded-control border border-border-strong bg-background pl-9 pr-3 text-sm" onChange={(event) => setUserQuery(event.target.value)} placeholder="Name or email" type="search" value={userQuery} />
                </label>
                <Button disabled={userLoading} type="submit" variant="secondary">Search</Button>
              </form>
            </div>
            <div className="overflow-y-auto p-3">
              {userLoading && <p aria-live="polite" className="p-6 text-center text-sm text-muted">Loading active users…</p>}
              {!userLoading && userResult?.items.map((user) => {
                const alreadyEnrolled = activeUserIds.has(user.id)
                return <label className={`flex items-start gap-3 rounded-control p-3 ${alreadyEnrolled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer hover:bg-card-secondary'}`} key={user.id}><input checked={selected.has(user.id)} className="mt-1 size-4" disabled={alreadyEnrolled} onChange={() => setSelected((current) => { const next = new Set(current); if (next.has(user.id)) next.delete(user.id); else next.add(user.id); return next })} type="checkbox" /><span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{user.fullName}</span><span className="block truncate text-xs text-muted">{user.email}</span>{alreadyEnrolled && <span className="mt-1 block text-[10px] font-semibold uppercase tracking-wider text-subtle">Already active</span>}</span></label>
              })}
              {!userLoading && userResult?.items.length === 0 && <p className="p-6 text-center text-sm text-muted">No active accounts match this search.</p>}
              {userSearchError && <FeedbackBanner className="m-3" tone="error">{userSearchError}</FeedbackBanner>}
              {!userLoading && userResult && <Pagination onPageChange={(page) => void findUsers(page, userSearch)} page={userResult.page} pageSize={userResult.pageSize} total={userResult.total} />}
            </div>
            <div className="flex flex-col-reverse gap-2 border-t border-border p-4 sm:flex-row sm:justify-end"><Button disabled={pending} onClick={() => setAddOpen(false)} variant="ghost">Cancel</Button><Button disabled={pending || selected.size === 0} onClick={() => void bulkEnroll()}>{pending ? 'Adding…' : `Enroll ${selected.size || ''}`}</Button></div>
        </ModalFrame>
      )}
      <ConfirmationDialog confirmLabel={statusChange?.status === 'inactive' ? 'Deactivate enrollment' : 'Reactivate enrollment'} description={statusChange ? `${humanize(statusChange.status)} ${statusChange.enrollment.studentName}'s access to ${courseDisplayName(courseId)}? Their existing progress remains stored.` : ''} destructive={statusChange?.status === 'inactive'} onCancel={() => setStatusChange(null)} onConfirm={() => void changeStatus()} open={Boolean(statusChange)} pending={pending} title="Confirm enrollment change" />
    </>
  )
}

function progress(enrollment: AdminEnrollment) { return enrollment.totalItemCount > 0 ? (enrollment.completedItemCount / enrollment.totalItemCount) * 100 : 0 }

function RosterRow({ enrollment, onStatus }: { enrollment: AdminEnrollment; onStatus: (value: { enrollment: AdminEnrollment; status: EnrollmentStatus }) => void }) {
  return <tr><td className="px-4 py-3"><p className="font-semibold">{enrollment.studentName}</p><p className="mt-0.5 text-muted">{enrollment.studentEmail}</p></td><td className="px-4 py-3"><StatusBadge accent={enrollment.status === 'active' ? 'success' : enrollment.status === 'completed' ? 'ai' : 'warning'}>{humanize(enrollment.status)}</StatusBadge></td><td className="min-w-40 px-4 py-3"><ProgressBar label={`${enrollment.completedItemCount} of ${enrollment.totalItemCount} items`} showValue value={progress(enrollment)} /></td><td className="px-4 py-3 text-muted"><span className="block">{enrollment.submissionStatuses.submitted} awaiting</span><span className="mt-0.5 block text-[10px] text-subtle">{enrollment.submissionStatuses.needsRevision} revision · {enrollment.submissionStatuses.approved} approved</span></td><td className="whitespace-nowrap px-4 py-3 text-muted">{formatAdminDate(enrollment.enrolledAt)}</td><td className="px-4 py-3 text-right"><Button onClick={() => onStatus({ enrollment, status: enrollment.status === 'active' ? 'inactive' : 'active' })} size="sm" variant="ghost">{enrollment.status === 'active' ? 'Deactivate' : 'Reactivate'}</Button></td></tr>
}

function RosterCard({ enrollment, onStatus }: { enrollment: AdminEnrollment; onStatus: (value: { enrollment: AdminEnrollment; status: EnrollmentStatus }) => void }) {
  return <article className="p-4"><div className="flex justify-between gap-3"><div className="min-w-0"><h2 className="truncate text-sm font-semibold">{enrollment.studentName}</h2><p className="truncate text-xs text-muted">{enrollment.studentEmail}</p></div><StatusBadge accent={enrollment.status === 'active' ? 'success' : 'warning'}>{humanize(enrollment.status)}</StatusBadge></div><ProgressBar className="mt-4" label={`${enrollment.completedItemCount} of ${enrollment.totalItemCount} items`} showValue value={progress(enrollment)} /><div className="mt-4 flex items-center justify-between gap-3"><p className="text-xs text-muted">{enrollment.submissionStatuses.submitted} awaiting · {enrollment.submissionStatuses.needsRevision} revision · {enrollment.submissionStatuses.approved} approved</p><Button onClick={() => onStatus({ enrollment, status: enrollment.status === 'active' ? 'inactive' : 'active' })} size="sm" variant="ghost">{enrollment.status === 'active' ? 'Deactivate' : 'Reactivate'}</Button></div></article>
}
