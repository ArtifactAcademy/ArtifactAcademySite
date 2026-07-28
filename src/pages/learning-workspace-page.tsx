import { useEffect } from 'react'
import { ArrowLeft, LockKeyhole } from 'lucide-react'
import { useNavigate, useParams } from 'react-router'
import { LearningControls } from '../components/academy/learning-controls'
import { useEnrollment } from '../components/auth/use-enrollment'
import { LearningContent } from '../components/learning-blocks/learning-content'
import { Button } from '../components/ui/button'
import { Card } from '../components/ui/card'
import { StatusBadge } from '../components/ui/status-badge'
import {
  getArtifactAssignmentBlock,
  getInteractiveLabBlocks,
  getLearningItem,
  getLearningItemState,
  getLearningItems,
} from '../content/course-content'
import { NotFoundPage } from './not-found-page'

export function LearningWorkspacePage() {
  const { itemId } = useParams()
  const navigate = useNavigate()
  const {
    course,
    completedIds,
    completedLabIds,
    completeLab,
    completeItem,
    currentItemId,
    entry,
    pendingAction,
    readOnly,
    submissions,
    submitAssignment,
  } = useEnrollment()
  const learningItems = getLearningItems(course)
  const item = getLearningItem(course, itemId)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [itemId])

  if (!item) return <NotFoundPage />

  const itemIndex = learningItems.findIndex((candidate) => candidate.id === item.id)
  const previousItem = learningItems[itemIndex - 1]
  const nextItem = learningItems[itemIndex + 1]
  const itemState = getLearningItemState(course, item.id, completedIds)
  const submission = submissions[item.id]
  const assignmentBlock = getArtifactAssignmentBlock(item)
  const labBlocks = getInteractiveLabBlocks(item)

  if (itemState === 'locked') {
    return (
      <div className="grid min-h-[65vh] place-items-center">
        <Card className="w-full max-w-md p-6 text-center">
          <span className="mx-auto grid size-11 place-items-center rounded-full bg-card-secondary text-subtle">
            <LockKeyhole aria-hidden="true" className="size-5" />
          </span>
          <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.1em] text-subtle">Locked lesson</p>
          <h1 className="mt-2 text-xl font-semibold">{item.title}</h1>
          <p className="mt-2 text-sm leading-6 text-muted">Complete the current course item before opening this lesson.</p>
          <Button className="mt-5" onClick={() => void navigate(`${entry.route.learningPath}/${currentItemId}`)}>
            <ArrowLeft aria-hidden="true" className="size-4" />
            Return to current lesson
          </Button>
        </Card>
      </div>
    )
  }

  const nextState = nextItem ? getLearningItemState(course, nextItem.id, completedIds) : undefined
  const completed = itemState === 'completed'
  const labsComplete = labBlocks.every((block) => completedLabIds.has(block.id))
  const assignmentCanComplete = !assignmentBlock || submission?.status === 'approved'

  return (
    <article className="mx-auto w-full max-w-4xl space-y-6">
      <header>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-subtle">
            Session {item.sessionNumber} · {item.kind === 'assignment' ? 'Artifact' : `Lesson ${item.position} of 2`}
          </p>
          <StatusBadge accent={completed ? 'success' : item.kind === 'assignment' ? 'ai' : 'neutral'} dot={itemState === 'current'}>
            {completed ? 'Completed' : 'Current'}
          </StatusBadge>
        </div>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">{item.title}</h1>
        <p className="mt-2 text-sm text-muted">
          {item.kind === 'assignment' ? 'Project · External deliverable submission' : `${item.durationMinutes} min video · Reading · Practice`}
        </p>
      </header>

      <LearningContent
        blocks={item.blocks}
        completedLabIds={completedLabIds}
        onLabComplete={(blockId) => completeLab(item.id, blockId)}
        onSubmit={(nextSubmission) => submitAssignment(item.id, nextSubmission)}
        savingLabId={pendingAction?.startsWith('lab:') ? pendingAction.slice(4) : undefined}
        submitting={pendingAction === `submit:${item.id}`}
        submission={submission}
      />

      <LearningControls
        completeDisabled={!assignmentCanComplete || !labsComplete || readOnly}
        completing={pendingAction === `complete:${item.id}`}
        completed={completed}
        hasNext={Boolean(nextItem)}
        hasPrevious={Boolean(previousItem)}
        nextLocked={nextState === 'locked'}
        onComplete={() => void completeItem(item.id)}
        onNext={() => nextItem && void navigate(`${entry.route.learningPath}/${nextItem.id}`)}
        onPrevious={() => previousItem && void navigate(`${entry.route.learningPath}/${previousItem.id}`)}
      />
    </article>
  )
}
