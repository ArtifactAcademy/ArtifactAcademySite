import { useEffect, useMemo, useState } from 'react'
import { Navigate, Outlet, useParams } from 'react-router'
import { getCourseRegistryEntry } from '../../content/course-registry'
import { getLearningItems } from '../../content/course-content'
import type { LearningCourse, LearningSubmission } from '../../content/types'
import { getCourseItemLearningUrl, resolveCourseAccess } from '../../lib/student-courses'
import { useServices } from '../../lib/services/use-services'
import type { StudentCourseState } from '../../lib/services/types'
import { AccessPendingPage } from '../../pages/access-pending-page'
import { AuthenticationLoading } from '../../pages/login-page'
import { NotFoundPage } from '../../pages/not-found-page'
import { EnrollmentContext, type EnrollmentContextValue } from './enrollment-context'
import { useAccount } from './use-account'

interface LoadedCourse {
  content: LearningCourse
  state: StudentCourseState
}

export function EnrollmentGuard() {
  const { courseId } = useParams()
  if (!courseId) return <NotFoundPage />
  return <CourseEnrollmentGuard courseId={courseId} key={courseId} />
}

function CourseEnrollmentGuard({ courseId }: { courseId: string }) {
  const { courses, learning } = useServices()
  const { profile } = useAccount()
  const entry = getCourseRegistryEntry(courseId)
  const [loaded, setLoaded] = useState<LoadedCourse | null>(null)
  const [legacyRedirect, setLegacyRedirect] = useState<string | null>(null)
  const [notFound, setNotFound] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [pendingAction, setPendingAction] = useState<string | null>(null)

  useEffect(() => {
    let active = true

    if (!entry) {
      const bootcamp = getCourseRegistryEntry('ai-creator-bootcamp')
      void bootcamp?.loadContent().then((content) => {
        if (!active) return
        const legacyItem = getLearningItems(content).find((item) => item.id === courseId)
        if (legacyItem) setLegacyRedirect(`/learn/ai-creator-bootcamp/${legacyItem.id}`)
        else setNotFound(true)
      }).catch(() => { if (active) setNotFound(true) })
      return () => { active = false }
    }

    void courses.listCourses()
      .then(async (accessRecords) => {
        const access = accessRecords.find((course) => course.id === entry.id)
        if (!access) return null
        const [content, state] = await Promise.all([entry.loadContent(), learning.loadCourseState(entry.id)])
        const completedIds = new Set(state.completedItemIds)
        const items = getLearningItems(content)
        const currentItem = items.find((item) => !completedIds.has(item.id)) ?? items.at(-1)
        const learningUrl = currentItem ? getCourseItemLearningUrl(entry, content, currentItem.id) : null
        if (!learningUrl) throw new Error('This course has no valid learning route.')
        const hasProgress = state.completedItemIds.length > 0
          || state.completedLabIds.length > 0
          || Object.values(state.submissions).some(Boolean)
        const decision = resolveCourseAccess({
          courseId: access.id,
          enrollmentMode: access.enrollmentMode,
          enrollmentStatus: state.enrollmentStatus,
          hasProgress,
          learningUrl,
          role: profile.role,
          status: access.status,
        })
        if (decision.kind === 'preview' || decision.kind === 'unavailable') return null
        return { content, state }
      })
      .then((result) => {
        if (!active) return
        if (!result) {
          setNotFound(true)
          return
        }
        const { content, state } = result
        if (content.id !== entry.id) {
          setLoadError('This course content does not match its access configuration.')
          return
        }
        setLoaded({ content, state })
      })
      .catch((caught: unknown) => {
        if (active) setLoadError(caught instanceof Error ? caught.message : 'Unable to load this course.')
      })

    return () => { active = false }
  }, [courseId, courses, entry, learning, profile.role])

  const value = useMemo<EnrollmentContextValue | null>(() => {
    if (!entry || !loaded) return null
    const completedIds = new Set(loaded.state.completedItemIds)
    const completedLabIds = new Set(loaded.state.completedLabIds)
    const items = getLearningItems(loaded.content)
    const currentItemId = items.find((item) => !completedIds.has(item.id))?.id ?? items.at(-1)?.id ?? ''

    async function runAction(action: string, operation: () => Promise<void>) {
      setActionError(null)
      setPendingAction(action)
      try { await operation() } catch (caught) {
        const message = caught instanceof Error ? caught.message : 'Unable to save this change.'
        setActionError(message)
      } finally { setPendingAction(null) }
    }

    return {
      course: loaded.content,
      entry,
      state: loaded.state,
      completedIds,
      completedLabIds,
      currentItemId,
      submissions: loaded.state.submissions,
      actionError,
      pendingAction,
      readOnly: loaded.state.enrollmentStatus === 'completed',
      async completeItem(itemId) {
        await runAction(`complete:${itemId}`, async () => {
          await learning.completeLesson(entry.id, itemId)
          setLoaded((current) => current ? ({ ...current, state: { ...current.state, completedItemIds: current.state.completedItemIds.includes(itemId) ? current.state.completedItemIds : [...current.state.completedItemIds, itemId] } }) : current)
        })
      },
      async completeLab(itemId, blockId) {
        await runAction(`lab:${blockId}`, async () => {
          await learning.completeLab(entry.id, itemId, blockId)
          setLoaded((current) => current ? ({ ...current, state: { ...current.state, completedLabIds: current.state.completedLabIds.includes(blockId) ? current.state.completedLabIds : [...current.state.completedLabIds, blockId] } }) : current)
        })
      },
      async submitAssignment(itemId, submission: LearningSubmission) {
        await runAction(`submit:${itemId}`, async () => {
          const saved = await learning.submitArtifact(entry.id, itemId, {
            imageUrl: submission.imageUrl,
            videoUrl: submission.videoUrl,
            projectUrl: submission.projectUrl,
            sourceUrl: submission.sourceUrl,
            note: submission.note,
          })
          setLoaded((current) => current ? ({ ...current, state: { ...current.state, submissions: { ...current.state.submissions, [itemId]: saved } } }) : current)
        })
      },
    }
  }, [actionError, entry, learning, loaded, pendingAction])

  if (legacyRedirect) return <Navigate replace to={legacyRedirect} />
  if (notFound) return <NotFoundPage />
  if (loadError) {
    return <main className="grid min-h-screen place-items-center bg-page px-5 text-foreground"><div className="w-full max-w-md rounded-card border border-border bg-card p-6 text-center"><h1 className="text-xl font-semibold">We couldn’t load this course.</h1><p className="mt-2 text-sm leading-6 text-muted">{loadError}</p></div></main>
  }
  if (!value) return <AuthenticationLoading label="Opening your course…" />
  if (value.state.enrollmentStatus !== 'active' && value.state.enrollmentStatus !== 'completed') {
    return <AccessPendingPage courseTitle={value.entry.title} />
  }

  return <EnrollmentContext.Provider value={value}><Outlet /></EnrollmentContext.Provider>
}
