import { useCallback, useEffect, useState } from 'react'
import { BookOpenCheck, CircleCheck, Sparkles } from 'lucide-react'
import { useNavigate } from 'react-router'
import { AvailableCourseCard } from '../components/academy/available-course-card'
import { ContinueLearningCard } from '../components/academy/continue-learning-card'
import { EnrolledCourseCard } from '../components/academy/enrolled-course-card'
import { useAccount } from '../components/auth/use-account'
import { EmptyState } from '../components/ui/empty-state'
import { FeedbackBanner } from '../components/ui/feedback-banner'
import { LoadingSkeleton } from '../components/ui/loading-skeleton'
import { useServices } from '../lib/services/use-services'
import {
  canOpenEnrollment,
  hasLearningAccess,
  loadStudentCourseCatalog,
  type StudentCourseView,
} from '../lib/student-courses'

export function StudentHomePage() {
  const { profile } = useAccount()
  const { courses, learning } = useServices()
  const navigate = useNavigate()
  const [catalog, setCatalog] = useState<StudentCourseView[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [enrollingCourseId, setEnrollingCourseId] = useState<string | null>(null)

  const loadCatalog = useCallback(async () => {
    setError(null)
    const nextCatalog = await loadStudentCourseCatalog(courses, learning, profile.role)
    setCatalog(nextCatalog)
  }, [courses, learning, profile.role])

  useEffect(() => {
    let active = true
    void loadStudentCourseCatalog(courses, learning, profile.role)
      .then((nextCatalog) => { if (active) setCatalog(nextCatalog) })
      .catch((caught: unknown) => {
        if (active) setError(caught instanceof Error ? caught.message : 'Unable to load your courses.')
      })
    return () => { active = false }
  }, [courses, learning, profile.role])

  async function enroll(course: StudentCourseView) {
    setEnrollingCourseId(course.access.id)
    setError(null)
    setSuccess(null)
    try {
      await courses.selfEnroll(course.access.id)
      await loadCatalog()
      setSuccess(`You’re enrolled in ${course.entry.title}.`)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to enroll in this course.')
    } finally {
      setEnrollingCourseId(null)
    }
  }

  if (!catalog && !error) {
    return <div className="grid gap-5 lg:grid-cols-2"><LoadingSkeleton lines={4} /><LoadingSkeleton lines={4} /></div>
  }

  const enrolled = (catalog ?? []).filter((course) => course.enrollment)
  const accessible = enrolled.filter(hasLearningAccess)
  const available = (catalog ?? []).filter(canOpenEnrollment)
  const continueCourse = accessible.find((course) => course.hasProgress && course.progress < 100)
  const firstName = profile.fullName.trim().split(/\s+/)[0] || 'there'

  return (
    <div className="space-y-10">
      <header className="max-w-2xl">
        <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-subtle">Student home</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Welcome back, {firstName}.</h1>
        <p className="mt-2 text-sm leading-6 text-muted">Pick up the next useful step or review the courses attached to your account.</p>
      </header>

      {error && <FeedbackBanner tone="error">{error}</FeedbackBanner>}
      {success && <FeedbackBanner tone="success">{success}</FeedbackBanner>}

      {continueCourse && (
        <section aria-labelledby="continue-learning-heading">
          <h2 className="sr-only" id="continue-learning-heading">Continue learning</h2>
          <ContinueLearningCard
            courseTitle={continueCourse.entry.title}
            itemLabel={`Session ${continueCourse.nextItem.sessionNumber} · ${continueCourse.nextItem.kind === 'assignment' ? 'Artifact' : `Lesson ${continueCourse.nextItem.position}`}`}
            lesson={continueCourse.nextItem.position}
            lessonTitle={continueCourse.nextItem.title}
            minutesRemaining={continueCourse.nextItem.durationMinutes}
            onResume={() => { if (continueCourse.decision.kind === 'learning') void navigate(continueCourse.decision.href) }}
            onViewCourse={() => void navigate(continueCourse.entry.route.appPath)}
            progress={continueCourse.progress}
            session={continueCourse.nextItem.sessionNumber}
          />
        </section>
      )}

      <section aria-labelledby="enrolled-courses-heading">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-success">Your learning</p>
            <h2 className="mt-1 text-lg font-semibold" id="enrolled-courses-heading">Enrolled courses</h2>
          </div>
          {accessible.length > 0 && <span className="text-xs text-subtle">{accessible.length} with access</span>}
        </div>
        {enrolled.length ? (
          <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {enrolled.map((course) => <EnrolledCourseCard course={course} key={course.access.id} />)}
          </div>
        ) : (
          <div className="mt-4">
            <EmptyState
              description="Your account is active, but no courses have been assigned yet. An administrator can enroll you when a cohort is ready."
              icon={BookOpenCheck}
              title="Your account is ready"
            />
          </div>
        )}
      </section>

      {available.length > 0 && (
        <section aria-labelledby="available-courses-heading">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-ai">Explore</p>
            <h2 className="mt-1 text-lg font-semibold" id="available-courses-heading">Available courses</h2>
            <p className="mt-1 text-xs leading-5 text-muted">Only published courses with open enrollment appear here.</p>
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {available.map((course) => (
              <AvailableCourseCard course={course} enrolling={enrollingCourseId === course.access.id} key={course.access.id} onEnroll={() => enroll(course)} />
            ))}
          </div>
        </section>
      )}

      {enrolled.length > 0 && enrolled.every((course) => course.progress === 100) && (
        <div className="flex items-start gap-3 rounded-card border border-success/30 bg-success-soft p-4">
          <CircleCheck aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-success" />
          <div><p className="text-sm font-semibold">Coursework complete</p><p className="mt-1 text-xs leading-5 text-muted">Your completed courses remain available for review.</p></div>
        </div>
      )}

      {enrolled.length === 0 && available.length === 0 && (
        <p className="flex items-center gap-2 text-xs text-subtle"><Sparkles aria-hidden="true" className="size-3.5" />New open-enrollment courses will appear here when published.</p>
      )}
    </div>
  )
}
