import { useCallback, useEffect, useState } from 'react'
import { ArrowRight, Eye, Settings2 } from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '../../components/ui/button'
import { Card } from '../../components/ui/card'
import { ConfirmationDialog } from '../../components/ui/confirmation-dialog'
import { FeedbackBanner } from '../../components/ui/feedback-banner'
import { StatusBadge } from '../../components/ui/status-badge'
import { ModalFrame } from '../../components/ui/modal-frame'
import { getCourseRegistryEntry } from '../../content/course-registry'
import type { AdminCourse, CourseAccessUpdate, CourseStatus, EnrollmentMode } from '../../lib/services/admin-types'
import { AdminPageHeader } from '../../components/admin/admin-page-header'
import { courseDisplayName, formatAdminDate, humanize } from '../admin-format'
import { useAdminRepository } from '../use-admin-repository'

export function AdminCoursesPage() {
  const repository = useAdminRepository()
  const [courses, setCourses] = useState<AdminCourse[]>([])
  const [editing, setEditing] = useState<AdminCourse | null>(null)
  const [draft, setDraft] = useState<CourseAccessUpdate | null>(null)
  const [confirming, setConfirming] = useState(false)
  const [pending, setPending] = useState(false)
  const [notice, setNotice] = useState<{ tone: 'error' | 'success'; message: string } | null>(null)

  const load = useCallback(async () => {
    try { setCourses(await repository.listCourses()) }
    catch (caught) { setNotice({ tone: 'error', message: caught instanceof Error ? caught.message : 'Unable to load courses.' }) }
  }, [repository])
  useEffect(() => { void Promise.resolve().then(load) }, [load])

  function beginEdit(course: AdminCourse) {
    setEditing(course)
    setConfirming(false)
    setDraft({ status: course.status, enrollmentMode: course.enrollmentMode, contentVersion: course.contentVersion, sortOrder: course.sortOrder })
  }

  async function save() {
    if (!editing || !draft) return
    setPending(true); setNotice(null)
    try {
      await repository.updateCourseAccess(editing.id, draft)
      setNotice({ tone: 'success', message: `${courseDisplayName(editing.id)} access configuration was updated.` })
      setEditing(null); setDraft(null); await load()
    } catch (caught) { setNotice({ tone: 'error', message: caught instanceof Error ? caught.message : 'Unable to update course.' }) }
    finally { setPending(false) }
  }

  return (
    <>
      <AdminPageHeader description="Control publishing and enrollment access. Lesson bodies remain typed and version-controlled in the repository." eyebrow="Course operations" title="Courses" />
      {notice && <FeedbackBanner className="mb-4" tone={notice.tone}>{notice.message}</FeedbackBanner>}
      <div className="space-y-3">
        {courses.map((course) => (
          <Card className="p-4 sm:p-5" key={course.id}>
            <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto_auto_auto] lg:items-center">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-semibold">{courseDisplayName(course.id)}</h2>
                  <StatusBadge accent={course.status === 'published' ? 'success' : course.status === 'archived' ? 'warning' : 'neutral'}>{humanize(course.status)}</StatusBadge>
                  <StatusBadge accent={course.enrollmentMode === 'open' ? 'success' : course.enrollmentMode === 'admin' ? 'ai' : 'neutral'}>{humanize(course.enrollmentMode)} enrollment</StatusBadge>
                </div>
                <p className="mt-2 font-mono text-[10px] text-subtle">{course.id} · {course.contentKey}@{course.contentVersion}</p>
                <p className="mt-2 text-xs text-muted">{course.activeEnrollmentCount} active enrollments · Updated {formatAdminDate(course.updatedAt)}</p>
              </div>
              {getCourseRegistryEntry(course.id) ? (
                <Link className="inline-flex h-8 items-center justify-center gap-2 rounded-control border border-border-strong bg-card-secondary px-3 text-xs font-semibold text-foreground hover:bg-elevated" to={`/admin/courses/${course.id}/preview`}><Eye aria-hidden="true" className="size-4" /> Preview</Link>
              ) : (
                <span className="px-3 text-center text-[10px] text-subtle">Content not registered</span>
              )}
              <Button onClick={() => beginEdit(course)} size="sm" variant="secondary"><Settings2 aria-hidden="true" className="size-4" /> Edit access</Button>
              <Link className="inline-flex h-8 items-center justify-center gap-2 rounded-control px-3 text-xs font-semibold text-muted hover:bg-card-secondary hover:text-foreground" to={`/admin/courses/${course.id}`}>Roster <ArrowRight aria-hidden="true" className="size-4" /></Link>
            </div>
          </Card>
        ))}
        {courses.length === 0 && <Card className="p-8 text-center text-sm text-muted">No registered courses were found.</Card>}
      </div>

      {editing && draft && !confirming && (
        <ModalFrame className="max-w-lg" label={`Edit ${courseDisplayName(editing.id)}`} onClose={() => setEditing(null)} pending={pending}>
            <h2 className="text-lg font-semibold">Edit {courseDisplayName(editing.id)}</h2>
            <p className="mt-2 text-sm text-muted">This changes access configuration only, never lesson content.</p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="text-xs font-semibold">Publishing status<select className="mt-2 h-10 w-full rounded-control border border-border-strong bg-background px-3 text-sm" onChange={(event) => setDraft({ ...draft, status: event.target.value as CourseStatus })} value={draft.status}><option value="draft">Draft</option><option value="published">Published</option><option value="archived">Archived</option></select></label>
              <label className="text-xs font-semibold">Enrollment mode<select className="mt-2 h-10 w-full rounded-control border border-border-strong bg-background px-3 text-sm" onChange={(event) => setDraft({ ...draft, enrollmentMode: event.target.value as EnrollmentMode })} value={draft.enrollmentMode}><option value="admin">Administrator</option><option value="open">Open</option><option value="closed">Closed</option><option disabled value="paid">Paid (reserved)</option><option disabled value="application">Application (reserved)</option></select></label>
              <label className="text-xs font-semibold">Content version<input className="mt-2 h-10 w-full rounded-control border border-border-strong bg-background px-3 text-sm" onChange={(event) => setDraft({ ...draft, contentVersion: event.target.value })} required value={draft.contentVersion} /></label>
              <label className="text-xs font-semibold">Sort order<input className="mt-2 h-10 w-full rounded-control border border-border-strong bg-background px-3 text-sm" min="0" onChange={(event) => setDraft({ ...draft, sortOrder: Number(event.target.value) })} type="number" value={draft.sortOrder} /></label>
            </div>
            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end"><Button disabled={pending} onClick={() => setEditing(null)} variant="ghost">Cancel</Button><Button disabled={pending} onClick={() => setConfirming(true)}>Review change</Button></div>
        </ModalFrame>
      )}
      <ConfirmationDialog
        confirmLabel="Update course"
        description={editing && draft ? `Set ${courseDisplayName(editing.id)} to ${draft.status} with ${draft.enrollmentMode} enrollment? Existing student progress will remain intact.` : ''}
        onCancel={() => setConfirming(false)}
        onConfirm={() => void save()}
        open={Boolean(editing && draft && confirming)}
        pending={pending}
        title="Confirm course access change"
      />
    </>
  )
}
