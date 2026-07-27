import { BookOpen, LockKeyhole } from 'lucide-react'
import type { StudentCourseView } from '../../lib/student-courses'
import { Button } from '../ui/button'
import { Card } from '../ui/card'
import { StatusBadge } from '../ui/status-badge'

export function AvailableCourseCard({
  course,
  enrolling,
  onEnroll,
}: {
  course: StudentCourseView
  enrolling: boolean
  onEnroll: () => Promise<void>
}) {
  const open = course.access.enrollmentMode === 'open'
  return (
    <Card className="flex h-full flex-col p-5">
      <div className="flex items-start justify-between gap-4">
        <span className="grid size-10 place-items-center rounded-control bg-card-secondary text-muted"><BookOpen aria-hidden="true" className="size-5" /></span>
        <StatusBadge accent={open ? 'success' : 'neutral'}>{open ? 'Open enrollment' : 'Enrollment managed'}</StatusBadge>
      </div>
      <h2 className="mt-5 text-base font-semibold">{course.entry.title}</h2>
      <p className="mt-2 flex-1 text-xs leading-5 text-muted">{course.entry.shortDescription}</p>
      <Button className="mt-5 w-full" disabled={!open || enrolling} onClick={() => void onEnroll()}>
        {open ? (enrolling ? 'Enrolling…' : 'Enroll in course') : <><LockKeyhole aria-hidden="true" className="size-4" />Enrollment unavailable</>}
      </Button>
    </Card>
  )
}
