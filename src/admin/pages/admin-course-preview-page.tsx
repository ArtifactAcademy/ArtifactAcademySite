import { useEffect, useState } from 'react'
import { ArrowLeft, FileCheck2, Play } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { Card } from '../../components/ui/card'
import { FeedbackBanner } from '../../components/ui/feedback-banner'
import { LoadingSkeleton } from '../../components/ui/loading-skeleton'
import { StatusBadge } from '../../components/ui/status-badge'
import { LearningContent } from '../../components/learning-blocks/learning-content'
import { getLearningItem, getLearningItems } from '../../content/course-content'
import { getCourseRegistryEntry, type CourseRegistryEntry } from '../../content/course-registry'
import type { LearningCourse } from '../../content/types'
import type { AdminCourse } from '../../lib/services/admin-types'
import { NotFoundPage } from '../../pages/not-found-page'
import { useAdminRepository } from '../use-admin-repository'

interface LoadedPreview {
  access: AdminCourse
  content: LearningCourse
  entry: CourseRegistryEntry
}

export function AdminCoursePreviewPage() {
  const { courseId = '', itemId } = useParams()
  const repository = useAdminRepository()
  const entry = getCourseRegistryEntry(courseId)
  const [loaded, setLoaded] = useState<LoadedPreview | null | undefined>(undefined)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    if (!entry) return () => { active = false }

    void Promise.all([repository.listCourses(), entry.loadContent()])
      .then(([courses, content]) => {
        if (!active) return
        const access = courses.find((course) => course.id === courseId)
        if (!access || content.id !== courseId) setLoaded(null)
        else setLoaded({ access, content, entry })
      })
      .catch((caught: unknown) => {
        if (active) setError(caught instanceof Error ? caught.message : 'Unable to load this course preview.')
      })

    return () => { active = false }
  }, [courseId, entry, repository])

  if (!entry) return <NotFoundPage />
  if (loaded === undefined && !error) return <LoadingSkeleton className="mx-auto max-w-5xl" lines={6} />
  if (error) return <FeedbackBanner tone="error">{error}</FeedbackBanner>
  if (!loaded) return <NotFoundPage />

  const items = getLearningItems(loaded.content)
  const selectedItem = itemId ? getLearningItem(loaded.content, itemId) : items[0]
  if (!selectedItem) return <NotFoundPage />

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <Link className="inline-flex items-center gap-2 text-xs font-semibold text-muted hover:text-foreground" to="/admin/courses">
        <ArrowLeft aria-hidden="true" className="size-4" /> Back to courses
      </Link>

      <FeedbackBanner tone="info">
        Administrator preview mode is read-only. This course remains {loaded.access.status}; preview activity cannot create student progress or submissions.
      </FeedbackBanner>

      <header className="rounded-card border border-border bg-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge accent={loaded.access.status === 'draft' ? 'neutral' : loaded.access.status === 'published' ? 'success' : 'warning'}>{loaded.access.status}</StatusBadge>
          <StatusBadge accent="ai">Administrator preview</StatusBadge>
        </div>
        <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.1em] text-subtle">{loaded.entry.artwork.eyebrow}</p>
        <h1 className="mt-2 max-w-4xl text-2xl font-semibold tracking-tight sm:text-3xl">{loaded.entry.title}</h1>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-muted">{loaded.entry.shortDescription}</p>
        <p className="mt-4 font-mono text-[10px] text-subtle">{loaded.entry.id} · {loaded.access.contentKey}@{loaded.access.contentVersion}</p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[18rem_minmax(0,1fr)] lg:items-start">
        <Card className="p-3 lg:sticky lg:top-20">
          <h2 className="px-2 py-2 text-sm font-semibold">Typed course scaffold</h2>
          <div className="space-y-3">
            {loaded.content.sessions.map((session) => (
              <section key={session.id}>
                <p className="px-2 py-1 font-mono text-[9px] uppercase tracking-[0.08em] text-subtle">Session {session.number}</p>
                <div className="space-y-1">
                  {session.items.map((item) => {
                    const Icon = item.kind === 'assignment' ? FileCheck2 : Play
                    return (
                      <Link
                        className={`flex items-start gap-2 rounded-control px-2 py-2 text-xs ${selectedItem.id === item.id ? 'bg-elevated text-foreground' : 'text-muted hover:bg-card-secondary hover:text-foreground'}`}
                        key={item.id}
                        to={`/admin/courses/${loaded.entry.id}/preview/${item.id}`}
                      >
                        <Icon aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
                        <span>{item.title}</span>
                      </Link>
                    )
                  })}
                </div>
              </section>
            ))}
          </div>
        </Card>

        <article className="min-w-0 space-y-6">
          <header>
            <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-subtle">
              Session {selectedItem.sessionNumber} · {selectedItem.kind === 'assignment' ? 'Artifact' : `Lesson ${selectedItem.position} of 2`}
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight">{selectedItem.title}</h2>
          </header>

          {selectedItem.blocks.length > 0 ? (
            <LearningContent
              blocks={selectedItem.blocks}
              completedLabIds={new Set()}
              onLabComplete={() => Promise.resolve()}
              onSubmit={() => Promise.resolve()}
              preview
              submission={undefined}
            />
          ) : (
            <Card className="p-6 text-center">
              <h3 className="text-base font-semibold">Curriculum not authored</h3>
              <p className="mt-2 text-sm leading-6 text-muted">This typed slot is intentionally empty. Add reviewed lesson or assignment blocks in the matching session module before publication.</p>
            </Card>
          )}
        </article>
      </div>
    </div>
  )
}
