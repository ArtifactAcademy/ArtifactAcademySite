import { useState, type FormEvent } from 'react'
import { ArrowRight, LockKeyhole, Mail, UserRound } from 'lucide-react'
import { Link, Navigate, useNavigate } from 'react-router'
import { EmailCodeForm } from '../components/auth/email-code-form'
import { useAuth } from '../components/auth/use-auth'
import { Button } from '../components/ui/button'
import { FeedbackBanner } from '../components/ui/feedback-banner'
import { passwordValidationMessage } from '../lib/auth'
import { useServices } from '../lib/services/use-services'
import { AuthPageFrame, AuthenticationLoading } from './login-page'

export function RegisterPage() {
  const { auth, courses } = useServices()
  const { error: authError, loading, user } = useAuth()
  const navigate = useNavigate()
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [step, setStep] = useState<'details' | 'confirmation' | 'profile'>('details')
  const [accepted, setAccepted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (loading) return <AuthenticationLoading />
  if (user && step === 'details') return <Navigate replace to="/app" />

  async function register(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!accepted) {
      setError('Accept the Terms and Privacy notices to create an account.')
      return
    }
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
      const result = await auth.registerWithPassword({
        email: email.trim().toLowerCase(),
        fullName: fullName.trim(),
        password,
      })
      if (result.confirmationRequired) {
        setStep('confirmation')
        return
      }
      setStep('profile')
      await courses.completeOnboarding(fullName.trim())
      void navigate('/app', { replace: true })
    } catch {
      setError('We could not complete registration. Check your details or try again shortly.')
    } finally {
      setSubmitting(false)
    }
  }

  async function retryProfileSetup() {
    setSubmitting(true)
    setError(null)
    try {
      await courses.completeOnboarding(fullName.trim())
      void navigate('/app', { replace: true })
    } catch {
      setError('Your email is confirmed, but profile setup could not finish. Try again.')
    } finally {
      setSubmitting(false)
    }
  }

  async function confirmRegistration(token: string) {
    setSubmitting(true)
    setError(null)
    try {
      await auth.confirmPasswordRegistration(email.trim().toLowerCase(), token)
    } catch {
      setError('That confirmation code is invalid or expired. Check the six digits and try again.')
      setSubmitting(false)
      return
    }

    setStep('profile')
    try {
      await courses.completeOnboarding(fullName.trim())
      void navigate('/app', { replace: true })
    } catch {
      setError('Your email is confirmed, but profile setup could not finish. Try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthPageFrame eyebrow="Open registration" title="Create your account.">
      {step === 'details' ? (
        <>
          <p className="mt-3 text-sm leading-6 text-muted">Registration creates only a student account. Course enrollment is handled separately.</p>
          <form className="mt-7 space-y-4" onSubmit={(event) => void register(event)}>
            <div><label className="text-xs font-semibold" htmlFor="register-full-name">Full name</label><div className="relative mt-2"><UserRound aria-hidden="true" className="pointer-events-none absolute left-3 top-3 size-4 text-subtle" /><input autoComplete="name" autoFocus className="h-10 w-full rounded-control border border-border-strong bg-background pl-10 pr-3 text-sm text-foreground" id="register-full-name" maxLength={100} minLength={2} onChange={(event) => setFullName(event.target.value)} required value={fullName} /></div></div>
            <div><label className="text-xs font-semibold" htmlFor="register-email">Email address</label><div className="relative mt-2"><Mail aria-hidden="true" className="pointer-events-none absolute left-3 top-3 size-4 text-subtle" /><input autoComplete="email" className="h-10 w-full rounded-control border border-border-strong bg-background pl-10 pr-3 text-sm text-foreground" id="register-email" onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" required type="email" value={email} /></div></div>
            <div><label className="text-xs font-semibold" htmlFor="register-password">Password</label><div className="relative mt-2"><LockKeyhole aria-hidden="true" className="pointer-events-none absolute left-3 top-3 size-4 text-subtle" /><input aria-describedby="register-password-hint" autoComplete="new-password" className="h-10 w-full rounded-control border border-border-strong bg-background pl-10 pr-3 text-sm text-foreground" id="register-password" onChange={(event) => setPassword(event.target.value)} required type="password" value={password} /></div><p className="mt-2 text-[11px] leading-5 text-subtle" id="register-password-hint">Use at least 10 characters with at least one letter and one number.</p></div>
            <div><label className="text-xs font-semibold" htmlFor="register-confirm-password">Confirm password</label><div className="relative mt-2"><LockKeyhole aria-hidden="true" className="pointer-events-none absolute left-3 top-3 size-4 text-subtle" /><input autoComplete="new-password" className="h-10 w-full rounded-control border border-border-strong bg-background pl-10 pr-3 text-sm text-foreground" id="register-confirm-password" onChange={(event) => setConfirmPassword(event.target.value)} required type="password" value={confirmPassword} /></div></div>
            <label className="flex cursor-pointer items-start gap-3 rounded-control border border-border bg-card-secondary p-3 text-xs leading-5 text-muted"><input checked={accepted} className="mt-0.5 size-4 accent-[var(--ds-ai)]" onChange={(event) => setAccepted(event.target.checked)} required type="checkbox" /><span>I accept the <Link className="font-semibold text-foreground underline underline-offset-4" rel="noreferrer" target="_blank" to="/terms">Terms notice</Link> and <Link className="font-semibold text-foreground underline underline-offset-4" rel="noreferrer" target="_blank" to="/privacy">Privacy notice</Link>.</span></label>
            {(error || authError) && <FeedbackBanner tone="error">{error ?? authError}</FeedbackBanner>}
            <Button className="w-full" disabled={submitting || !accepted || fullName.trim().length < 2} type="submit">{submitting ? 'Creating account…' : 'Create account'}{!submitting && <ArrowRight aria-hidden="true" className="size-4" />}</Button>
          </form>
          <p className="mt-6 text-center text-xs text-muted">Already registered? <Link className="font-semibold text-foreground underline underline-offset-4" to="/login">Sign in</Link></p>
        </>
      ) : step === 'confirmation' ? (
        <div className="mt-6 space-y-4">
          <FeedbackBanner tone="success">If this address can be registered, a confirmation email has been sent. Follow its link in this browser or enter its six-digit code.</FeedbackBanner>
          <EmailCodeForm
            busy={submitting}
            email={email.trim().toLowerCase()}
            error={error ?? authError}
            onChangeEmail={() => { setStep('details'); setError(null) }}
            onResend={async () => { try { await auth.resendPasswordRegistration(email.trim().toLowerCase()) } catch { /* Keep the resend response neutral. */ } }}
            onVerify={confirmRegistration}
          />
        </div>
      ) : (
        <div className="mt-6">
          <FeedbackBanner tone={error ? 'error' : 'success'}>{error ?? 'Your email is confirmed. Finish creating your student profile.'}</FeedbackBanner>
          <Button className="mt-4 w-full" disabled={submitting} onClick={() => void retryProfileSetup()}>{submitting ? 'Finishing setup…' : 'Finish account setup'}</Button>
        </div>
      )}
    </AuthPageFrame>
  )
}
