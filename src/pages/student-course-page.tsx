import { useEffect, useState } from 'react'
import { ArrowRight, Check, FileCheck2, LockKeyhole, Play } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router'
import { useAccount } from '../components/auth/use-account'
import { Button } from '../components/ui/button'
import { Card } from '../components/ui/card'
import { FeedbackBanner } from '../components/ui/feedback-banner'
import { LoadingSkeleton } from '../components/ui/loading-skeleton'
import { ProgressBar } from '../components/ui/progress-bar'
import { StatusBadge } from '../components/ui/status-badge'
import { getLearningItemState } from '../content/course-content'
import { cn } from '../lib/cn'
import { useServices } from '../lib/services/use-services'
import { canOpenEnrollment, getCourseItemLearningUrl, hasLearningAccess, loadStudentCourseCatalog, type StudentCourseView } from '../lib/student-courses'
import { NotFoundPage } from './not-found-page'

export function StudentCoursePage() {
  const { courseId } = useParams()
  const { profile } = useAccount()
  const { courses, learning } = useServices()
  const navigate = useNavigate()
  const [course, setCourse] = useState<StudentCourseView | null | undefined>(undefined)
  const [error, setError] = useState<string | null>(null)
  const [enrolling, setEnrolling] = useState(false)

  useEffect(() => {
    let active = true
    void loadStudentCourseCatalog(courses, learning, profile.role)
      .then((catalog) => { if (active) setCourse(catalog.find((item) => item.access.id === courseId) ?? null) })
      .catch((caught: unknown) => {
        if (active) setError(caught instanceof Error ? caught.message : 'Unable to load this course.')
      })
    return () => { active = false }
  }, [courseId, courses, learning, profile.role])

  async function selfEnroll() {
    if (!course) return
    setEnrolling(true)
    setError(null)
    try {
      await courses.selfEnroll(course.access.id)
      const catalog = await loadStudentCourseCatalog(courses, learning, profile.role)
      setCourse(catalog.find((item) => item.access.id === course.access.id) ?? null)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to enroll in this course.')
    } finally {
      setEnrolling(false)
    }
  }

  if (course === undefined && !error) return <LoadingSkeleton className="mx-auto max-w-4xl" lines={5} />
  if (!course) return error ? <FeedbackBanner tone="error">{error}</FeedbackBanner> : <NotFoundPage />

  const completedIds = new Set(course.state?.completedItemIds ?? [])
  const accessible = hasLearningAccess(course)
  const openEnrollment = canOpenEnrollment(course)
  const directAction = course.decision.kind === 'learning' || course.decision.kind === 'preview'
    ? course.decision
    : null
  const unavailableMessage = course.decision.kind === 'pending' || course.decision.kind === 'unavailable'
    ? course.decision.message
    : null

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <Link className="text-xs font-semibold text-muted underline underline-offset-4 hover:text-foreground" to="/app">Back to learning home</Link>
      {error && <FeedbackBanner tone="error">{error}</FeedbackBanner>}
      <Card className="overflow-hidden">
        <div aria-hidden="true" className={cn('h-1.5', course.entry.artwork.accent === 'ai' ? 'bg-ai' : course.entry.artwork.accent === 'clay' ? 'bg-clay' : 'bg-success')} />
        <div className="grid gap-7 p-5 sm:p-7 lg:grid-cols-[minmax(0,1fr)_17rem] lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge>{course.access.status}</StatusBadge>
              <StatusBadge accent={course.enrollment?.status === 'completed' ? 'success' : 'neutral'}>{course.enrollment?.status ?? 'Not enrolled'}</StatusBadge>
            </div>
            <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.1em] text-subtle">{course.entry.artwork.eyebrow}</p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">{course.entry.title}</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">{course.entry.shortDescription}</p>
            <p className="mt-4 text-xs text-subtle">Instructor: {course.content.instructor} · Content version {course.access.contentVersion}</p>
          </div>
          <div>
            <ProgressBar label="Overall course progress" showValue value={course.progress} />
            {directAction ? (
              <Button className="mt-5 w-full" onClick={() => void navigate(directAction.href)}>
                {directAction.label} <ArrowRight aria-hidden="true" className="size-4" />
              </Button>
            ) : openEnrollment ? (
              <Button className="mt-5 w-full" disabled={enrolling} onClick={() => void selfEnroll()}>{enrolling ? 'Enrolling…' : 'Enroll in course'}</Button>
            ) : (
              <p className="mt-5 rounded-control border border-border bg-card-secondary p-3 text-xs leading-5 text-muted">{unavailableMessage}</p>
            )}
          </div>
        </div>
      </Card>

      {course.access.status === 'published' ? <section aria-labelledby="course-curriculum-heading">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div><p className="font-mono text-[10px] uppercase tracking-[0.1em] text-success">Course path</p><h2 className="mt-1 text-lg font-semibold" id="course-curriculum-heading">Curriculum</h2></div>
          <p className="text-xs text-subtle">{course.completedCount} of {course.totalCount} items complete</p>
        </div>
        <div className="mt-4 space-y-3">
          {course.content.sessions.map((session) => (
            <Card className="p-3 sm:p-4" key={session.id}>
              <div className="flex items-center gap-3 px-1 pb-3">
                <span className="grid size-7 shrink-0 place-items-center rounded-full border border-border-strong bg-background text-[10px] font-semibold text-muted">{session.number}</span>
                <div><h3 className="text-sm font-semibold">Session {session.number} · {session.title}</h3><p className="mt-0.5 text-[11px] text-subtle">Two lessons and one artifact</p></div>
              </div>
              <div className="space-y-1 border-t border-border pt-2">
                {session.items.map((item) => {
                  const itemHref = getCourseItemLearningUrl(course.entry, course.content, item.id)
                  const state = accessible && itemHref ? getLearningItemState(course.content, item.id, completedIds) : 'locked'
                  const Icon = state === 'completed' ? Check : state === 'locked' ? LockKeyhole : item.kind === 'assignment' ? FileCheck2 : Play
                  return (
                    <button
                      className="flex w-full items-center gap-3 rounded-control px-3 py-2.5 text-left text-xs text-muted hover:bg-card-secondary hover:text-foreground disabled:cursor-not-allowed disabled:opacity-60"
                      disabled={state === 'locked' || !itemHref}
                      key={item.id}
                      onClick={() => { if (itemHref) void navigate(itemHref) }}
                      type="button"
                    >
                      <span className={cn('grid size-8 shrink-0 place-items-center rounded-full border border-border bg-card-secondary', state === 'completed' && 'border-success bg-success text-white', state === 'current' && 'border-ai text-ai')}><Icon aria-hidden="true" className="size-3.5" /></span>
                      <span className="min-w-0 flex-1"><span className="block font-semibold text-foreground">{item.title}</span><span className="mt-0.5 block text-[11px] text-subtle">{item.kind === 'assignment' ? 'Artifact' : `Lesson ${item.position}`} · {item.durationMinutes} min</span></span>
                      <StatusBadge accent={state === 'completed' ? 'success' : 'neutral'} className="hidden sm:inline-flex">{state}</StatusBadge>
                    </button>
                  )
                })}
              </div>
            </Card>
          ))}
        </div>
      </section> : (
        <Card className="p-5 sm:p-6">
          <h2 className="text-base font-semibold">Student learning unavailable</h2>
          <p className="mt-2 text-sm leading-6 text-muted">{unavailableMessage ?? 'Use the administrator preview to review this draft course.'}</p>
        </Card>
      )}
      <p className="text-xs leading-5 text-subtle">This course is assigned to {profile.fullName}. Progress and submissions remain private to your account.</p>
    </div>
  )
}
