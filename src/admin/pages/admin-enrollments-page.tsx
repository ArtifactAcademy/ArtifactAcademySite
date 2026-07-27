import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Plus, Search } from 'lucide-react'
import { Button } from '../../components/ui/button'
import { Card } from '../../components/ui/card'
import { ConfirmationDialog } from '../../components/ui/confirmation-dialog'
import { FeedbackBanner } from '../../components/ui/feedback-banner'
import { Pagination } from '../../components/ui/pagination'
import { StatusBadge } from '../../components/ui/status-badge'
import { ModalFrame } from '../../components/ui/modal-frame'
import type { AdminCourse, AdminEnrollment, AdminUser, EnrollmentStatus, PageResult } from '../../lib/services/admin-types'
import { AdminPageHeader } from '../../components/admin/admin-page-header'
import { courseDisplayName, formatAdminDate, humanize } from '../admin-format'
import { useAdminRepository } from '../use-admin-repository'

const controlClass = 'h-10 rounded-control border border-border-strong bg-background px-3 text-sm text-foreground'

export function AdminEnrollmentsPage() {
  const repository = useAdminRepository()
  const [result, setResult] = useState<PageResult<AdminEnrollment> | null>(null)
  const [courses, setCourses] = useState<AdminCourse[]>([])
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [courseId, setCourseId] = useState('')
  const [status, setStatus] = useState<EnrollmentStatus | ''>('')
  const [page, setPage] = useState(1)
  const [addOpen, setAddOpen] = useState(false)
  const [change, setChange] = useState<{ enrollment: AdminEnrollment; status: EnrollmentStatus } | null>(null)
  const [pending, setPending] = useState(false)
  const [notice, setNotice] = useState<{ tone: 'error' | 'success'; message: string } | null>(null)

  const load = useCallback(async () => {
    try {
      const [next, nextCourses] = await Promise.all([
        repository.listEnrollments({ ...(search ? { search } : {}), ...(courseId ? { courseId } : {}), ...(status ? { status } : {}), page, pageSize: 15 }),
        repository.listCourses(),
      ])
      setResult(next); setCourses(nextCourses)
    } catch (caught) { setNotice({ tone: 'error', message: caught instanceof Error ? caught.message : 'Unable to load enrollments.' }) }
  }, [courseId, page, repository, search, status])
  useEffect(() => { void Promise.resolve().then(load) }, [load])

  async function applyStatus() {
    if (!change) return
    setPending(true); setNotice(null)
    try {
      await repository.setEnrollmentStatus(change.enrollment.userId, change.enrollment.courseId, change.status)
      setNotice({ tone: 'success', message: `${change.enrollment.studentName}'s enrollment is now ${change.status}.` })
      setChange(null); await load()
    } catch (caught) { setNotice({ tone: 'error', message: caught instanceof Error ? caught.message : 'Unable to update enrollment.' }) }
    finally { setPending(false) }
  }

  return (
    <>
      <AdminPageHeader actions={<Button onClick={() => setAddOpen(true)}><Plus aria-hidden="true" className="size-4" /> Add enrollment</Button>} description="Search and maintain course access while retaining each student’s learning history." eyebrow="Access operations" title="Enrollments" />
      {notice && <FeedbackBanner className="mb-4" tone={notice.tone}>{notice.message}</FeedbackBanner>}
      <Card className="mb-4 p-3 sm:p-4"><form className="grid gap-3 lg:grid-cols-[minmax(14rem,1fr)_13rem_11rem_auto]" onSubmit={(event) => { event.preventDefault(); setPage(1); setSearch(searchInput.trim()) }}><label className="relative"><span className="sr-only">Search enrollments</span><Search aria-hidden="true" className="absolute left-3 top-3 size-4 text-subtle" /><input className={`${controlClass} w-full pl-9`} onChange={(event) => setSearchInput(event.target.value)} placeholder="Student name or email" type="search" value={searchInput} /></label><select aria-label="Filter by course" className={controlClass} onChange={(event) => { setPage(1); setCourseId(event.target.value) }} value={courseId}><option value="">All courses</option>{courses.map((course) => <option key={course.id} value={course.id}>{courseDisplayName(course.id)}</option>)}</select><select aria-label="Filter by enrollment status" className={controlClass} onChange={(event) => { setPage(1); setStatus(event.target.value as EnrollmentStatus | '') }} value={status}><option value="">All statuses</option><option value="active">Active</option><option value="inactive">Inactive</option><option value="completed">Completed</option></select><Button type="submit" variant="secondary">Filter</Button></form></Card>
      <Card className="overflow-hidden">
        <div className="hidden overflow-x-auto md:block"><table className="w-full text-left text-xs"><thead className="border-b border-border bg-card-secondary text-subtle"><tr><th className="px-4 py-3 font-medium">Student</th><th className="px-4 py-3 font-medium">Course</th><th className="px-4 py-3 font-medium">Status</th><th className="px-4 py-3 font-medium">Source</th><th className="px-4 py-3 font-medium">Enrolled</th><th className="px-4 py-3 text-right font-medium">Action</th></tr></thead><tbody className="divide-y divide-border">{result?.items.map((enrollment) => <EnrollmentRow enrollment={enrollment} key={`${enrollment.userId}:${enrollment.courseId}`} onChange={setChange} />)}</tbody></table></div>
        <div className="divide-y divide-border md:hidden">{result?.items.map((enrollment) => <EnrollmentCard enrollment={enrollment} key={`${enrollment.userId}:${enrollment.courseId}`} onChange={setChange} />)}</div>
        {result?.items.length === 0 && <p className="p-10 text-center text-sm text-muted">No enrollments match these filters.</p>}
        {result && <Pagination onPageChange={setPage} page={result.page} pageSize={result.pageSize} total={result.total} />}
      </Card>
      {addOpen && <AddEnrollmentDialog courses={courses} onClose={() => setAddOpen(false)} onCreated={async (message) => { setAddOpen(false); setNotice({ tone: 'success', message }); await load() }} repository={repository} />}
      <ConfirmationDialog confirmLabel={change?.status === 'inactive' ? 'Deactivate' : 'Update enrollment'} description={change ? `${humanize(change.status)} ${change.enrollment.studentName}'s ${courseDisplayName(change.enrollment.courseId)} enrollment? Existing progress is preserved.` : ''} destructive={change?.status === 'inactive'} onCancel={() => setChange(null)} onConfirm={() => void applyStatus()} open={Boolean(change)} pending={pending} title="Confirm enrollment status" />
    </>
  )
}

function EnrollmentRow({ enrollment, onChange }: { enrollment: AdminEnrollment; onChange: (value: { enrollment: AdminEnrollment; status: EnrollmentStatus }) => void }) { return <tr><td className="px-4 py-3"><p className="font-semibold">{enrollment.studentName}</p><p className="text-muted">{enrollment.studentEmail}</p></td><td className="px-4 py-3">{courseDisplayName(enrollment.courseId)}</td><td className="px-4 py-3"><StatusBadge accent={enrollment.status === 'active' ? 'success' : enrollment.status === 'completed' ? 'ai' : 'warning'}>{humanize(enrollment.status)}</StatusBadge></td><td className="px-4 py-3 text-muted">{humanize(enrollment.source)}</td><td className="whitespace-nowrap px-4 py-3 text-muted">{formatAdminDate(enrollment.enrolledAt)}</td><td className="px-4 py-3 text-right"><Button onClick={() => onChange({ enrollment, status: enrollment.status === 'active' ? 'inactive' : 'active' })} size="sm" variant="ghost">{enrollment.status === 'active' ? 'Deactivate' : 'Reactivate'}</Button></td></tr> }
function EnrollmentCard({ enrollment, onChange }: { enrollment: AdminEnrollment; onChange: (value: { enrollment: AdminEnrollment; status: EnrollmentStatus }) => void }) { return <article className="p-4"><div className="flex justify-between gap-3"><div><h2 className="text-sm font-semibold">{enrollment.studentName}</h2><p className="text-xs text-muted">{enrollment.studentEmail}</p></div><StatusBadge accent={enrollment.status === 'active' ? 'success' : 'warning'}>{humanize(enrollment.status)}</StatusBadge></div><p className="mt-3 text-xs">{courseDisplayName(enrollment.courseId)} · {humanize(enrollment.source)}</p><div className="mt-4 flex justify-end"><Button onClick={() => onChange({ enrollment, status: enrollment.status === 'active' ? 'inactive' : 'active' })} size="sm" variant="ghost">{enrollment.status === 'active' ? 'Deactivate' : 'Reactivate'}</Button></div></article> }

function AddEnrollmentDialog({ courses, onClose, onCreated, repository }: { courses: AdminCourse[]; onClose: () => void; onCreated: (message: string) => Promise<void>; repository: ReturnType<typeof useAdminRepository> }) {
  const [query, setQuery] = useState('')
  const [users, setUsers] = useState<AdminUser[]>([])
  const [userId, setUserId] = useState('')
  const [courseId, setCourseId] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  async function findUsers(event: FormEvent) { event.preventDefault(); setPending(true); setError(null); try { const found = await repository.listUsers({ search: query, accountStatus: 'active', page: 1, pageSize: 20 }); setUsers(found.items) } catch (caught) { setError(caught instanceof Error ? caught.message : 'Unable to search users.') } finally { setPending(false) } }
  const selectedCourseId = courseId || courses[0]?.id || ''
  async function create() { if (!userId || !selectedCourseId) return; setPending(true); setError(null); try { const user = users.find((item) => item.id === userId); await repository.createEnrollment(userId, selectedCourseId); await onCreated(`${user?.fullName ?? 'User'} enrolled in ${courseDisplayName(selectedCourseId)}.`); setQuery(''); setUsers([]); setUserId('') } catch (caught) { setError(caught instanceof Error ? caught.message : 'Unable to create enrollment.') } finally { setPending(false) } }
  return (
    <ModalFrame className="max-w-lg" label="Add enrollment" onClose={onClose} pending={pending}>
      <h2 className="text-lg font-semibold">Add enrollment</h2>
      <form className="mt-5 flex gap-2" onSubmit={(event) => void findUsers(event)}>
        <label className="min-w-0 flex-1" htmlFor="admin-enrollment-user-search">
          <span className="sr-only">Find user</span>
          <input id="admin-enrollment-user-search" className={`${controlClass} w-full`} onChange={(event) => setQuery(event.target.value)} placeholder="Name or email" required value={query} />
        </label>
        <Button disabled={pending} type="submit" variant="secondary">Find</Button>
      </form>
      <label className="mt-4 block text-xs font-semibold" htmlFor="admin-enrollment-user">User</label>
      <select id="admin-enrollment-user" className={`${controlClass} mt-2 w-full`} onChange={(event) => setUserId(event.target.value)} value={userId}>
        <option value="">Select a user</option>
        {users.map((user) => <option key={user.id} value={user.id}>{user.fullName} · {user.email}</option>)}
      </select>
      <label className="mt-4 block text-xs font-semibold" htmlFor="admin-enrollment-course">Course</label>
      <select id="admin-enrollment-course" className={`${controlClass} mt-2 w-full`} onChange={(event) => setCourseId(event.target.value)} value={selectedCourseId}>
        {courses.map((course) => <option key={course.id} value={course.id}>{courseDisplayName(course.id)}</option>)}
      </select>
      {error && <FeedbackBanner className="mt-4" tone="error">{error}</FeedbackBanner>}
      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button disabled={pending} onClick={onClose} variant="ghost">Cancel</Button>
        <Button disabled={pending || !userId || !selectedCourseId} onClick={() => void create()}>{pending ? 'Saving…' : 'Add enrollment'}</Button>
      </div>
    </ModalFrame>
  )
}
