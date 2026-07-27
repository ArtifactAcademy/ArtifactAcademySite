import { BookOpen, GraduationCap, LogOut, Shield, UserRound } from 'lucide-react'
import { NavLink, Outlet } from 'react-router'
import { cn } from '../../lib/cn'
import { useAccount } from '../auth/use-account'
import { useAuth } from '../auth/use-auth'
import { ArtifactAcademyLogo } from '../brand/ArtifactAcademyLogo'
import { Button } from '../ui/button'

const navigation = [
  { to: '/app', label: 'Learning home', icon: GraduationCap, end: true },
  { to: '/app/profile', label: 'Profile', icon: UserRound, end: false },
] as const

export function StudentAppShell() {
  const { profile } = useAccount()
  const { signOut } = useAuth()

  return (
    <div className="min-h-screen bg-page text-foreground">
      <header className="border-b border-border bg-background">
        <div className="mx-auto flex min-h-16 max-w-7xl flex-wrap items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <NavLink aria-label="Artifact Academy learning home" className="flex items-center gap-2.5" to="/app">
            <ArtifactAcademyLogo decorative size={30} />
            <span className="text-sm font-semibold tracking-tight">Artifact Academy</span>
          </NavLink>
          <nav aria-label="Student application" className="order-3 flex w-full items-center gap-1 border-t border-border pt-3 sm:order-none sm:ml-6 sm:w-auto sm:border-0 sm:pt-0">
            {navigation.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                className={({ isActive }) => cn(
                  'inline-flex h-9 flex-1 items-center justify-center gap-2 rounded-control px-3 text-xs font-semibold text-muted hover:bg-card-secondary hover:text-foreground sm:flex-none',
                  isActive && 'bg-card-secondary text-foreground',
                )}
                end={end}
                key={to}
                to={to}
              >
                <Icon aria-hidden="true" className="size-4" />{label}
              </NavLink>
            ))}
            {profile.role === 'admin' && (
              <NavLink className="inline-flex h-9 flex-1 items-center justify-center gap-2 rounded-control px-3 text-xs font-semibold text-muted hover:bg-card-secondary hover:text-foreground sm:flex-none" to="/admin">
                <Shield aria-hidden="true" className="size-4" />Admin
              </NavLink>
            )}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <span className="hidden max-w-48 truncate text-xs text-muted md:inline">{profile.fullName}</span>
            <Button aria-label="Sign out" onClick={() => void signOut()} size="icon" variant="ghost"><LogOut aria-hidden="true" className="size-4" /></Button>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-7xl px-4 py-7 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
        <Outlet />
      </main>
      <footer className="mx-auto flex max-w-7xl items-center gap-2 border-t border-border px-4 py-6 text-xs text-subtle sm:px-6 lg:px-8">
        <BookOpen aria-hidden="true" className="size-3.5" />Artifact Learning OS
      </footer>
    </div>
  )
}
