import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  BookOpen,
  ClipboardCheck,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react'
import { NavLink } from 'react-router'
import { useAuth } from '../components/auth/use-auth'
import { useAccount } from '../components/auth/use-account'
import { ArtifactAcademyLogo } from '../components/brand/ArtifactAcademyLogo'
import { cn } from '../lib/cn'

const navigation = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/users', label: 'Users', icon: Users, end: false },
  { to: '/admin/courses', label: 'Courses', icon: BookOpen, end: false },
  { to: '/admin/enrollments', label: 'Enrollments', icon: GraduationCap, end: false },
  { to: '/admin/submissions', label: 'Submissions', icon: ClipboardCheck, end: false },
] as const

function AdminNavigation({ instructor = false, onNavigate }: { instructor?: boolean; onNavigate?: () => void }) {
  const visibleNavigation = instructor ? navigation.filter((item) => item.to === '/admin/submissions') : navigation
  return (
    <nav aria-label={instructor ? 'Submission review' : 'Administration'} className="space-y-1 p-3">
      {visibleNavigation.map(({ end, icon: Icon, label, to }) => (
        <NavLink
          className={({ isActive }) => cn(
            'flex items-center gap-3 rounded-control border border-transparent px-3 py-2.5 text-sm font-medium text-muted hover:bg-card-secondary hover:text-foreground',
            isActive && 'border-border bg-elevated text-foreground',
          )}
          end={end}
          key={to}
          onClick={onNavigate}
          to={to}
        >
          <Icon aria-hidden="true" className="size-4" />
          {label}
        </NavLink>
      ))}
    </nav>
  )
}

export function AdminShell({ children }: { children: ReactNode }) {
  const { signOut, user } = useAuth()
  const { profile } = useAccount()
  const instructor = profile.role === 'instructor'
  const [mobileOpen, setMobileOpen] = useState(false)
  const closeRef = useRef<HTMLButtonElement>(null)
  const openRef = useRef<HTMLButtonElement>(null)
  const drawerRef = useRef<HTMLElement>(null)

  useEffect(() => {
    if (!mobileOpen) return
    const openingButton = openRef.current
    closeRef.current?.focus()
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setMobileOpen(false)
      if (event.key !== 'Tab' || !drawerRef.current) return
      const focusable = [...drawerRef.current.querySelectorAll<HTMLElement>('button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])')]
      const first = focusable[0]
      const last = focusable.at(-1)
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus() }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus() }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => { window.removeEventListener('keydown', onKeyDown); openingButton?.focus() }
  }, [mobileOpen])

  return (
    <div className="min-h-screen bg-page text-foreground">
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-md">
        <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
          <button
            aria-label="Open administration navigation"
            className="grid size-9 place-items-center rounded-control border border-border text-muted lg:hidden"
            onClick={() => setMobileOpen(true)}
            ref={openRef}
            type="button"
          >
            <Menu aria-hidden="true" className="size-4" />
          </button>
          <NavLink className="flex items-center gap-2.5" to={instructor ? '/admin/submissions' : '/admin'}>
            <ArtifactAcademyLogo decorative size={28} />
            <span className="text-sm font-semibold">Artifact Academy</span>
          </NavLink>
          <span className="hidden items-center gap-1.5 rounded-full border border-ai/20 bg-ai-soft px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.08em] text-ai sm:flex">
            <ShieldCheck aria-hidden="true" className="size-3" /> {instructor ? 'Instructor' : 'Admin'}
          </span>
          <div className="ml-auto flex min-w-0 items-center gap-3">
            <span className="hidden max-w-56 truncate text-xs text-muted md:block">{user?.email}</span>
            <button
              className="inline-flex items-center gap-2 rounded-control px-2 py-2 text-xs font-semibold text-muted hover:bg-card-secondary hover:text-foreground"
              onClick={() => void signOut()}
              type="button"
            >
              <LogOut aria-hidden="true" className="size-4" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1800px]">
        <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-60 shrink-0 border-r border-border bg-card lg:block">
          <div className="border-b border-border px-5 py-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-subtle">{instructor ? 'Review workspace' : 'Operations console'}</p>
            <p className="mt-1 text-xs text-muted">{instructor ? 'Student submission feedback' : 'Access and learning operations'}</p>
          </div>
          <AdminNavigation instructor={instructor} />
        </aside>
        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button aria-label="Close administration navigation" className="absolute inset-0 bg-black/70" onClick={() => setMobileOpen(false)} tabIndex={-1} type="button" />
          <aside aria-label="Administration navigation" aria-modal="true" className="absolute inset-y-0 left-0 w-[min(19rem,88vw)] border-r border-border bg-card shadow-floating" ref={drawerRef} role="dialog">
            <div className="flex h-16 items-center gap-2 border-b border-border px-4">
              <ArtifactAcademyLogo decorative size={28} />
              <span className="text-sm font-semibold">{instructor ? 'Submission review' : 'Administration'}</span>
              <button aria-label="Close administration navigation" className="ml-auto grid size-9 place-items-center rounded-control border border-border" onClick={() => setMobileOpen(false)} ref={closeRef} type="button">
                <X aria-hidden="true" className="size-4" />
              </button>
            </div>
            <AdminNavigation instructor={instructor} onNavigate={() => setMobileOpen(false)} />
          </aside>
        </div>
      )}
    </div>
  )
}
