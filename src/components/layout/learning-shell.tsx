import { useState } from 'react'
import { Outlet, useParams } from 'react-router'
import type { EnrollmentContextValue } from '../auth/enrollment-context'
import { useEnrollment } from '../auth/use-enrollment'
import { useAccount } from '../auth/use-account'
import { useAuth } from '../auth/use-auth'
import { getLearningItem } from '../../content/course-content'
import { CourseNavigator } from './course-navigator'
import { LearningTopBar } from './learning-top-bar'

export type LearningShellContext = EnrollmentContextValue

export function LearningShell() {
  const { itemId } = useParams()
  const context = useEnrollment()
  const { profile } = useAccount()
  const { signOut } = useAuth()
  const [navigatorCollapsed, setNavigatorCollapsed] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const activeItem = getLearningItem(context.course, itemId ?? context.currentItemId)

  return (
    <div className="min-h-screen bg-page text-foreground">
      <LearningTopBar
        onOpenNavigator={() => setDrawerOpen(true)}
        onSignOut={signOut}
        profile={profile}
        sessionNumber={activeItem?.sessionNumber ?? 1}
        totalSessions={context.course.sessions.length}
      />
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-[1600px] bg-background">
        <CourseNavigator
          activeItemId={activeItem?.id ?? context.currentItemId}
          basePath={context.entry.route.learningPath}
          collapsed={navigatorCollapsed}
          completedIds={context.completedIds}
          course={context.course}
          onCloseDrawer={() => setDrawerOpen(false)}
          onToggleCollapsed={() => setNavigatorCollapsed((value) => !value)}
          open={drawerOpen}
        />
        <main className="min-w-0 flex-1 px-4 pb-24 pt-5 sm:px-6 sm:pt-7 lg:px-8 lg:pb-10">
          {context.actionError && <p aria-live="assertive" className="mx-auto mb-4 w-full max-w-4xl rounded-control border border-error/30 bg-card-secondary px-3 py-2 text-xs text-error">{context.actionError}</p>}
          {context.readOnly && <p className="mx-auto mb-4 w-full max-w-4xl rounded-control border border-success/30 bg-success-soft px-3 py-2 text-xs text-foreground">This completed course is available in review mode.</p>}
          <Outlet />
        </main>
      </div>
    </div>
  )
}
