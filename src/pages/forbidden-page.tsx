import { ShieldX } from 'lucide-react'
import { Link } from 'react-router'
import { ArtifactAcademyLogo } from '../components/brand/ArtifactAcademyLogo'

export function ForbiddenPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-page px-5 py-10 text-foreground">
      <div className="w-full max-w-md rounded-card border border-border bg-card p-6 text-center shadow-panel">
        <ArtifactAcademyLogo className="mx-auto" size={40} />
        <ShieldX aria-hidden="true" className="mx-auto mt-6 size-7 text-error" />
        <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.12em] text-subtle">403 · Forbidden</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">You don’t have access to this area.</h1>
        <p className="mt-3 text-sm leading-6 text-muted">Administrator access is controlled by your account role.</p>
        <Link className="mt-6 inline-block text-sm font-semibold underline underline-offset-4" to="/app">Return to student home</Link>
      </div>
    </main>
  )
}
