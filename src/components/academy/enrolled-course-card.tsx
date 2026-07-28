import { ArrowRight, BookOpen, Check } from 'lucide-react'
import { useNavigate } from 'react-router'
import type { StudentCourseView } from '../../lib/student-courses'
import { Button } from '../ui/button'
import { Card } from '../ui/card'
import { ProgressBar } from '../ui/progress-bar'
import { StatusBadge } from '../ui/status-badge'

export function EnrolledCourseCard({ course }: { course: StudentCourseView }) {
  const navigate = useNavigate()
  const completed = course.enrollment?.status === 'completed' || course.progress === 100
  const action = course.decision.kind === 'preview'
    ? course.decision
    : { href: course.entry.route.appPath, label: course.decision.kind === 'unavailable' ? 'View course status' : 'View course' }

  return (
    <Card className="flex h-full flex-col p-5">
      <div className="flex items-start justify-between gap-4">
        <span className="grid size-10 place-items-center rounded-control bg-ai-soft text-ai">
          {completed ? <Check aria-hidden="true" className="size-5" /> : <BookOpen aria-hidden="true" className="size-5" />}
        </span>
        <StatusBadge accent={completed ? 'success' : course.enrollment?.status === 'inactive' ? 'warning' : 'neutral'}>
          {completed ? 'Completed' : course.enrollment?.status ?? 'Not enrolled'}
        </StatusBadge>
      </div>
      <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.1em] text-subtle">{course.entry.artwork.eyebrow}</p>
      <h2 className="mt-2 text-lg font-semibold">{course.entry.title}</h2>
      <p className="mt-2 flex-1 text-xs leading-5 text-muted">{course.entry.shortDescription}</p>
      <div className="mt-4 rounded-control border border-border bg-card-secondary px-3 py-2.5">
        <p className="font-mono text-[9px] uppercase tracking-[0.1em] text-subtle">{completed ? 'Review course' : 'Next item'}</p>
        <p className="mt-1 line-clamp-2 text-xs font-semibold">Session {course.nextItem.sessionNumber} · {course.nextItem.title}</p>
      </div>
      <ProgressBar className="mt-5" label={`${course.entry.title} progress`} value={course.progress} />
      <div className="mt-3 flex items-center justify-between gap-3 text-xs text-muted">
        <span>{course.completedCount} of {course.totalCount} items</span>
        <span>{course.progress}%</span>
      </div>
      <Button className="mt-5 w-full" onClick={() => void navigate(action.href)} variant="secondary">
        {action.label} <ArrowRight aria-hidden="true" className="size-4" />
      </Button>
    </Card>
  )
}
