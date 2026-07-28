import { useState, type FormEvent } from 'react'
import { LockKeyhole } from 'lucide-react'
import { Link, useNavigate } from 'react-router'
import { useAuth } from '../components/auth/use-auth'
import { Button } from '../components/ui/button'
import { FeedbackBanner } from '../components/ui/feedback-banner'
import { passwordValidationMessage } from '../lib/auth'
import { useServices } from '../lib/services/use-services'
import { AuthPageFrame, AuthenticationLoading } from './login-page'

export function ResetPasswordPage() {
  const { auth } = useServices()
  const { error: authError, loading, user } = useAuth()
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (loading) return <AuthenticationLoading label="Opening password recovery…" />

  async function updatePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const passwordError = passwordValidationMessage(password)
    if (passwordError) {
      setError(passwordError)
      return
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    setSubmitting(true)
    setError(null)
    try {
      await auth.updatePassword(password)
      await auth.signOut()
      void navigate('/login?passwordReset=success', { replace: true })
    } catch {
      setError('The password could not be updated. Request a new reset link and try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthPageFrame eyebrow="Account recovery" title="Choose a new password.">
      {!user ? (
        <div className="mt-6 space-y-4">
          <FeedbackBanner tone="error">{authError ?? 'This reset link is invalid or expired. Request a new password-reset email.'}</FeedbackBanner>
          <Link className="inline-flex text-xs font-semibold text-foreground underline underline-offset-4" to="/forgot-password">Request another reset link</Link>
        </div>
      ) : (
        <form className="mt-7 space-y-4" onSubmit={(event) => void updatePassword(event)}>
          <div><label className="text-xs font-semibold" htmlFor="new-password">New password</label><div className="relative mt-2"><LockKeyhole aria-hidden="true" className="pointer-events-none absolute left-3 top-3 size-4 text-subtle" /><input aria-describedby="new-password-hint" autoComplete="new-password" autoFocus className="h-10 w-full rounded-control border border-border-strong bg-background pl-10 pr-3 text-sm text-foreground" id="new-password" onChange={(event) => setPassword(event.target.value)} required type="password" value={password} /></div><p className="mt-2 text-[11px] leading-5 text-subtle" id="new-password-hint">Use at least 10 characters with at least one letter and one number.</p></div>
          <div><label className="text-xs font-semibold" htmlFor="confirm-new-password">Confirm new password</label><div className="relative mt-2"><LockKeyhole aria-hidden="true" className="pointer-events-none absolute left-3 top-3 size-4 text-subtle" /><input autoComplete="new-password" className="h-10 w-full rounded-control border border-border-strong bg-background pl-10 pr-3 text-sm text-foreground" id="confirm-new-password" onChange={(event) => setConfirmPassword(event.target.value)} required type="password" value={confirmPassword} /></div></div>
          {error && <FeedbackBanner tone="error">{error}</FeedbackBanner>}
          <Button className="w-full" disabled={submitting} type="submit">{submitting ? 'Updating password…' : 'Update password'}</Button>
        </form>
      )}
    </AuthPageFrame>
  )
}
