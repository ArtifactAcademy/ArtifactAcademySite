import { ArrowLeft, Clock3, LogOut } from 'lucide-react'
import { Link } from 'react-router'
import { ArtifactAcademyLogo } from '../components/brand/ArtifactAcademyLogo'
import { Button } from '../components/ui/button'

export function AccessPendingPage({ courseTitle = 'this course', onSignOut }: { courseTitle?: string; onSignOut?: () => Promise<void> }) {
  return (
    <main className="grid min-h-screen place-items-center bg-page px-5 py-10 text-foreground">
      <div className="w-full max-w-lg rounded-card border border-border bg-card p-6 shadow-panel sm:p-8">
        <ArtifactAcademyLogo size={40} />
        <div className="mt-6 flex items-center gap-2 text-clay">
          <Clock3 aria-hidden="true" className="size-4" />
          <p className="font-mono text-[10px] uppercase tracking-[0.12em]">Access pending</p>
        </div>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">This course is not active yet.</h1>
        <p className="mt-3 text-sm leading-6 text-muted">
          Your Artifact Academy account is active, but you do not currently have learning access to {courseTitle}.
        </p>
        <div className="mt-7 flex flex-wrap gap-2">
          <Link className="inline-flex h-10 items-center justify-center gap-2 rounded-control border border-transparent bg-primary px-4 text-sm font-semibold text-primary-foreground" to="/app"><ArrowLeft aria-hidden="true" className="size-4" />Student home</Link>
          {onSignOut && <Button onClick={() => void onSignOut()} variant="secondary"><LogOut aria-hidden="true" className="size-4" />Sign out</Button>}
        </div>
      </div>
    </main>
  )
}
