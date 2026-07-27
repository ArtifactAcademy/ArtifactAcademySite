import { useState, type FormEvent } from 'react'
import { CircleCheck, Mail, ShieldCheck, UserRound } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router'
import { useAccount } from '../components/auth/use-account'
import { useAuth } from '../components/auth/use-auth'
import { Button } from '../components/ui/button'
import { Card } from '../components/ui/card'
import { FeedbackBanner } from '../components/ui/feedback-banner'
import { StatusBadge } from '../components/ui/status-badge'
import { useServices } from '../lib/services/use-services'

interface ProfileLocationState { from?: string }

export function ProfilePage() {
  const { profile, setProfile } = useAccount()
  const { user } = useAuth()
  const { courses } = useServices()
  const location = useLocation()
  const navigate = useNavigate()
  const [fullName, setFullName] = useState(profile.fullName)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)
  const onboarding = !profile.onboardingCompletedAt

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    setError(null)
    setSaved(false)
    try {
      const nextProfile = onboarding
        ? await courses.completeOnboarding(fullName.trim())
        : await courses.updateProfile(fullName.trim())
      setProfile(nextProfile)
      setSaved(true)
      if (onboarding) {
        const from = (location.state as ProfileLocationState | null)?.from
        void navigate(from?.startsWith('/') ? from : '/app', { replace: true })
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to update your profile.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header><p className="font-mono text-[10px] uppercase tracking-[0.1em] text-subtle">Account</p><h1 className="mt-2 text-2xl font-semibold tracking-tight">Your profile</h1><p className="mt-2 text-sm leading-6 text-muted">Keep the name shown in your learning workspace up to date.</p></header>
      {onboarding && <FeedbackBanner tone="info">Confirm your display name to finish account setup.</FeedbackBanner>}
      {error && <FeedbackBanner tone="error">{error}</FeedbackBanner>}
      {saved && <FeedbackBanner tone="success">Your profile has been updated.</FeedbackBanner>}
      <Card className="p-5 sm:p-6">
        <form className="space-y-5" onSubmit={(event) => void save(event)}>
          <div>
            <label className="text-xs font-semibold" htmlFor="profile-full-name">Full name</label>
            <div className="relative mt-2"><UserRound aria-hidden="true" className="pointer-events-none absolute left-3 top-3 size-4 text-subtle" /><input autoComplete="name" className="h-10 w-full rounded-control border border-border-strong bg-background pl-10 pr-3 text-sm text-foreground" id="profile-full-name" maxLength={100} minLength={2} onChange={(event) => setFullName(event.target.value)} required value={fullName} /></div>
          </div>
          <div>
            <p className="text-xs font-semibold">Email address</p>
            <p className="mt-2 flex h-10 items-center gap-2 rounded-control border border-border bg-card-secondary px-3 text-sm text-muted"><Mail aria-hidden="true" className="size-4" />{user?.email}</p>
          </div>
          <Button disabled={saving || fullName.trim().length < 2} type="submit">{saving ? 'Saving…' : onboarding ? 'Finish setup' : 'Save profile'}</Button>
        </form>
      </Card>
      <Card className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
        <div className="flex items-start gap-3"><ShieldCheck aria-hidden="true" className="mt-0.5 size-5 text-success" /><div><p className="text-xs font-semibold">Account status</p><div className="mt-2"><StatusBadge accent="success">{profile.accountStatus}</StatusBadge></div></div></div>
        <div className="flex items-start gap-3"><CircleCheck aria-hidden="true" className="mt-0.5 size-5 text-ai" /><div><p className="text-xs font-semibold">Role</p><div className="mt-2"><StatusBadge accent="ai">{profile.role}</StatusBadge></div></div></div>
      </Card>
    </div>
  )
}
