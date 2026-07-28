import { useCallback, useEffect, useState } from 'react'
import { ExternalLink } from 'lucide-react'
import { Button } from '../../components/ui/button'
import { Card } from '../../components/ui/card'
import { FeedbackBanner } from '../../components/ui/feedback-banner'
import { Pagination } from '../../components/ui/pagination'
import { StatusBadge } from '../../components/ui/status-badge'
import { ModalFrame } from '../../components/ui/modal-frame'
import type { AdminCourse, AdminSubmission, AdminSubmissionStatus, PageResult } from '../../lib/services/admin-types'
import { AdminPageHeader } from '../../components/admin/admin-page-header'
import { courseDisplayName, formatAdminDate, humanize } from '../admin-format'
import { useAdminRepository } from '../use-admin-repository'

const controlClass = 'h-10 rounded-control border border-border-strong bg-background px-3 text-sm text-foreground'

export function AdminSubmissionsPage() {
  const repository = useAdminRepository()
  const [result, setResult] = useState<PageResult<AdminSubmission> | null>(null)
  const [courses, setCourses] = useState<AdminCourse[]>([])
  const [courseId, setCourseId] = useState('')
  const [assignmentId, setAssignmentId] = useState('')
  const [status, setStatus] = useState<AdminSubmissionStatus | ''>('submitted')
  const [page, setPage] = useState(1)
  const [reviewing, setReviewing] = useState<AdminSubmission | null>(null)
  const [reviewStatus, setReviewStatus] = useState<'needs-revision' | 'approved'>('approved')
  const [feedback, setFeedback] = useState('')
  const [pending, setPending] = useState(false)
  const [notice, setNotice] = useState<{ tone: 'error' | 'success'; message: string } | null>(null)

  const load = useCallback(async () => {
    try {
      const [next, nextCourses] = await Promise.all([
        repository.listSubmissions({ ...(courseId ? { courseId } : {}), ...(assignmentId.trim() ? { assignmentId: assignmentId.trim() } : {}), ...(status ? { status } : {}), page, pageSize: 15 }),
        repository.listCourses(),
      ])
      setResult(next); setCourses(nextCourses)
    } catch (caught) { setNotice({ tone: 'error', message: caught instanceof Error ? caught.message : 'Unable to load submissions.' }) }
  }, [assignmentId, courseId, page, repository, status])
  useEffect(() => { void Promise.resolve().then(load) }, [load])

  function beginReview(submission: AdminSubmission) {
    setReviewing(submission)
    setReviewStatus(submission.status === 'needs-revision' ? 'needs-revision' : 'approved')
    setFeedback(submission.feedback ?? '')
  }

  async function saveReview() {
    if (!reviewing) return
    setPending(true); setNotice(null)
    try {
      await repository.reviewSubmission(reviewing.id, reviewStatus, feedback.trim())
      setNotice({ tone: 'success', message: `${reviewing.studentName}'s submission was marked ${reviewStatus}.` })
      setReviewing(null); setFeedback(''); await load()
    } catch (caught) { setNotice({ tone: 'error', message: caught instanceof Error ? caught.message : 'Unable to save review.' }) }
    finally { setPending(false) }
  }

  return (
    <>
      <AdminPageHeader description="Filter the review queue, inspect student work, and return clear approval or revision feedback." eyebrow="Learning operations" title="Submissions" />
      {notice && <FeedbackBanner className="mb-4" tone={notice.tone}>{notice.message}</FeedbackBanner>}
      <Card className="mb-4 grid gap-3 p-3 sm:grid-cols-3 sm:p-4"><select aria-label="Filter submissions by course" className={controlClass} onChange={(event) => { setPage(1); setCourseId(event.target.value) }} value={courseId}><option value="">All courses</option>{courses.map((course) => <option key={course.id} value={course.id}>{courseDisplayName(course.id)}</option>)}</select><input aria-label="Filter submissions by assignment" className={controlClass} onChange={(event) => { setPage(1); setAssignmentId(event.target.value) }} placeholder="Assignment ID" value={assignmentId} /><select aria-label="Filter submissions by review status" className={controlClass} onChange={(event) => { setPage(1); setStatus(event.target.value as AdminSubmissionStatus | '') }} value={status}><option value="">All statuses</option><option value="submitted">Awaiting review</option><option value="needs-revision">Needs revision</option><option value="approved">Approved</option></select></Card>
      <Card className="overflow-hidden">
        <div className="hidden overflow-x-auto lg:block"><table className="w-full text-left text-xs"><thead className="border-b border-border bg-card-secondary text-subtle"><tr><th className="px-4 py-3 font-medium">Student</th><th className="px-4 py-3 font-medium">Course / assignment</th><th className="px-4 py-3 font-medium">Status</th><th className="px-4 py-3 font-medium">Submitted</th><th className="px-4 py-3 font-medium">Work</th><th className="px-4 py-3 text-right font-medium">Review</th></tr></thead><tbody className="divide-y divide-border">{result?.items.map((submission) => <SubmissionRow key={submission.id} onReview={beginReview} submission={submission} />)}</tbody></table></div>
        <div className="divide-y divide-border lg:hidden">{result?.items.map((submission) => <SubmissionCard key={submission.id} onReview={beginReview} submission={submission} />)}</div>
        {result?.items.length === 0 && <p className="p-10 text-center text-sm text-muted">No submissions match these filters.</p>}
        {result && <Pagination onPageChange={setPage} page={result.page} pageSize={result.pageSize} total={result.total} />}
      </Card>
      {reviewing && <ModalFrame className="max-w-xl" label={`Review ${reviewing.studentName}'s submission`} onClose={() => setReviewing(null)} pending={pending}><p className="font-mono text-[10px] uppercase tracking-[0.1em] text-subtle">{reviewing.assignmentId}</p><h2 className="mt-2 text-lg font-semibold">Review {reviewing.studentName}'s submission</h2><p className="mt-2 text-sm leading-6 text-muted">{reviewing.note || 'No submission note was provided.'}</p><SubmissionLinks className="mt-4" submission={reviewing} /><label className="mt-5 block text-xs font-semibold">Decision<select className={`${controlClass} mt-2 w-full`} onChange={(event) => setReviewStatus(event.target.value as typeof reviewStatus)} value={reviewStatus}><option value="approved">Approve</option><option value="needs-revision">Request revision</option></select></label><label className="mt-4 block text-xs font-semibold" htmlFor="review-feedback">Feedback</label><textarea className="mt-2 min-h-32 w-full rounded-control border border-border-strong bg-background p-3 text-sm" id="review-feedback" onChange={(event) => setFeedback(event.target.value)} required value={feedback} /><div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end"><Button disabled={pending} onClick={() => setReviewing(null)} variant="ghost">Cancel</Button><Button disabled={pending || !feedback.trim()} onClick={() => void saveReview()}>{pending ? 'Saving…' : 'Save review'}</Button></div></ModalFrame>}
    </>
  )
}

function statusAccent(status: AdminSubmissionStatus) { return status === 'approved' ? 'success' as const : status === 'needs-revision' ? 'warning' as const : 'ai' as const }
function SubmissionRow({ onReview, submission }: { onReview: (submission: AdminSubmission) => void; submission: AdminSubmission }) { return <tr><td className="px-4 py-3"><p className="font-semibold">{submission.studentName}</p><p className="text-muted">{submission.studentEmail}</p></td><td className="px-4 py-3"><p>{courseDisplayName(submission.courseId)}</p><p className="mt-0.5 font-mono text-[10px] text-subtle">{submission.assignmentId}</p></td><td className="px-4 py-3"><StatusBadge accent={statusAccent(submission.status)}>{humanize(submission.status)}</StatusBadge></td><td className="whitespace-nowrap px-4 py-3 text-muted">{formatAdminDate(submission.submittedAt)}</td><td className="px-4 py-3"><SubmissionLinks iconOnly submission={submission} /></td><td className="px-4 py-3 text-right"><Button onClick={() => onReview(submission)} size="sm" variant="secondary">Review</Button></td></tr> }
function SubmissionCard({ onReview, submission }: { onReview: (submission: AdminSubmission) => void; submission: AdminSubmission }) { return <article className="p-4"><div className="flex justify-between gap-3"><div><h2 className="text-sm font-semibold">{submission.studentName}</h2><p className="text-xs text-muted">{courseDisplayName(submission.courseId)} · {submission.assignmentId}</p></div><StatusBadge accent={statusAccent(submission.status)}>{humanize(submission.status)}</StatusBadge></div><p className="mt-3 line-clamp-2 text-xs leading-5 text-muted">{submission.note}</p><div className="mt-4 flex justify-end"><Button onClick={() => onReview(submission)} size="sm" variant="secondary">Review submission</Button></div></article> }

function safeHttpUrl(value: string) {
  try {
    const parsed = new URL(value)
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.toString() : null
  } catch { return null }
}

function SafeSubmissionLink({ iconOnly = false, label, url }: { iconOnly?: boolean; label: string; url: string }) {
  const safeUrl = safeHttpUrl(url)
  if (!safeUrl) return <span className="text-xs text-error" title="Unsafe or invalid URL">{iconOnly ? 'Invalid' : `${label} unavailable`}</span>
  return <a aria-label={label} className="inline-flex items-center gap-1 text-xs font-semibold underline underline-offset-4" href={safeUrl} rel="noopener noreferrer" target="_blank">{!iconOnly && label}<ExternalLink aria-hidden="true" className="size-3" /></a>
}

function SubmissionLinks({ className = '', iconOnly = false, submission }: { className?: string; iconOnly?: boolean; submission: AdminSubmission }) {
  const links = [
    { label: 'Image', url: submission.imageUrl },
    { label: 'Video', url: submission.videoUrl },
    { label: 'Project', url: submission.projectUrl },
    { label: 'Source', url: submission.sourceUrl },
  ].filter((link) => link.url)

  if (links.length === 0) return <span className="text-xs text-muted">Notes only</span>
  return (
    <div className={`flex flex-wrap gap-3 ${className}`}>
      {links.map((link) => (
        <SafeSubmissionLink
          iconOnly={iconOnly}
          key={link.label}
          label={iconOnly ? `Open ${link.label.toLowerCase()} for ${submission.studentName}` : link.label}
          url={link.url}
        />
      ))}
    </div>
  )
}
