import { CircleOff, LogOut } from 'lucide-react'
import { ArtifactAcademyLogo } from '../components/brand/ArtifactAcademyLogo'
import { Button } from '../components/ui/button'

export function SuspendedAccountPage({ onSignOut }: { onSignOut: () => Promise<void> }) {
  return (
    <main className="grid min-h-screen place-items-center bg-page px-5 py-10 text-foreground">
      <div className="w-full max-w-lg rounded-card border border-error/30 bg-card p-6 text-center shadow-panel sm:p-8">
        <ArtifactAcademyLogo className="mx-auto" size={40} />
        <CircleOff aria-hidden="true" className="mx-auto mt-6 size-7 text-error" />
        <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.12em] text-error">Account suspended</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">Learning access is paused.</h1>
        <p className="mt-3 text-sm leading-6 text-muted">Your account is still on file, but it cannot open courses or change enrollments. Contact Artifact Academy support if you believe this is a mistake.</p>
        <Button className="mt-6" onClick={() => void onSignOut()} variant="secondary"><LogOut aria-hidden="true" className="size-4" />Sign out</Button>
      </div>
    </main>
  )
}
