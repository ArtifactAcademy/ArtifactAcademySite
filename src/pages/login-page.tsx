import { useState, type FormEvent } from 'react'
import { ArrowRight, LockKeyhole, Mail } from 'lucide-react'
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router'
import { EmailCodeForm } from '../components/auth/email-code-form'
import { useAuth } from '../components/auth/use-auth'
import { ArtifactAcademyLogo } from '../components/brand/ArtifactAcademyLogo'
import { Button } from '../components/ui/button'
import { FeedbackBanner } from '../components/ui/feedback-banner'
import { isGoogleAuthEnabled, safeInternalDestination } from '../lib/auth'
import { useServices } from '../lib/services/use-services'

interface LoginLocationState { from?: string }

export function LoginPage() {
  const { auth } = useServices()
  const { error: authError, loading, user } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const stateFrom = (location.state as LoginLocationState | null)?.from
  const redirectTo = safeInternalDestination(stateFrom ?? searchParams.get('from'))
  const googleEnabled = isGoogleAuthEnabled()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submittedEmail, setSubmittedEmail] = useState('')
  const [step, setStep] = useState<'password' | 'code'>('password')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (loading) return <AuthenticationLoading />
  if (user) return <Navigate replace to={redirectTo} />

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      await auth.signInWithPassword(email.trim().toLowerCase(), password)
      void navigate(redirectTo, { replace: true })
    } catch {
      setError('Email or password is incorrect. Try again, request a reset, or use an email sign-in code.')
    } finally {
      setSubmitting(false)
    }
  }

  async function sendCode() {
    const normalizedEmail = email.trim().toLowerCase()
    if (!normalizedEmail) {
      setError('Enter your email address before requesting a sign-in code.')
      return
    }
    setSubmitting(true)
    setError(null)
    try {
      await auth.sendLoginCode(normalizedEmail)
      setSubmittedEmail(normalizedEmail)
      setStep('code')
    } catch {
      setError('If this email belongs to an account, a sign-in code can be requested again shortly.')
    } finally {
      setSubmitting(false)
    }
  }

  async function verifyCode(token: string) {
    setSubmitting(true)
    setError(null)
    try {
      await auth.verifyEmailCode(submittedEmail, token)
      void navigate(redirectTo, { replace: true })
    } catch {
      setError('That code is invalid or expired. Check the six digits and try again.')
    } finally {
      setSubmitting(false)
    }
  }

  async function beginGoogleSignIn() {
    setSubmitting(true)
    setError(null)
    try {
      await auth.beginGoogleSignIn(redirectTo)
    } catch {
      setSubmitting(false)
      setError('Google sign-in could not be started. Try again or use email and password.')
    }
  }

  return (
    <AuthPageFrame eyebrow="Student access" title="Sign in to keep learning.">
      {step === 'password' ? (
        <>
          <p className="mt-3 text-sm leading-6 text-muted">Use the email and password attached to your account.</p>
          {searchParams.get('passwordReset') === 'success' && <div className="mt-5"><FeedbackBanner tone="success">Your password has been updated. Sign in with the new password.</FeedbackBanner></div>}
          <form className="mt-7 space-y-4" onSubmit={(event) => void signIn(event)}>
            <div>
              <label className="text-xs font-semibold" htmlFor="login-email">Email address</label>
              <div className="relative mt-2"><Mail aria-hidden="true" className="pointer-events-none absolute left-3 top-3 size-4 text-subtle" /><input autoComplete="email" autoFocus className="h-10 w-full rounded-control border border-border-strong bg-background pl-10 pr-3 text-sm text-foreground placeholder:text-subtle" id="login-email" onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" required type="email" value={email} /></div>
            </div>
            <div>
              <div className="flex items-center justify-between gap-3"><label className="text-xs font-semibold" htmlFor="login-password">Password</label><Link className="text-xs font-semibold text-muted underline underline-offset-4 hover:text-foreground" to="/forgot-password">Forgot password?</Link></div>
              <div className="relative mt-2"><LockKeyhole aria-hidden="true" className="pointer-events-none absolute left-3 top-3 size-4 text-subtle" /><input autoComplete="current-password" className="h-10 w-full rounded-control border border-border-strong bg-background pl-10 pr-3 text-sm text-foreground" id="login-password" onChange={(event) => setPassword(event.target.value)} required type="password" value={password} /></div>
            </div>
            {(error || authError) && <FeedbackBanner tone="error">{error ?? authError}</FeedbackBanner>}
            <Button className="w-full" disabled={submitting} type="submit">{submitting ? 'Signing in…' : 'Sign in'}{!submitting && <ArrowRight aria-hidden="true" className="size-4" />}</Button>
          </form>
          {googleEnabled && <Button className="mt-3 w-full" disabled={submitting} onClick={() => void beginGoogleSignIn()} variant="outline"><span aria-hidden="true" className="font-semibold">G</span>Continue with Google</Button>}
          <Button className="mt-3 w-full" disabled={submitting} onClick={() => void sendCode()} variant="secondary"><Mail aria-hidden="true" className="size-4" />Email me a sign-in code</Button>
          <p className="mt-6 text-center text-xs text-muted">New to Artifact Academy? <Link className="font-semibold text-foreground underline underline-offset-4" to="/register">Create an account</Link></p>
        </>
      ) : (
        <EmailCodeForm
          busy={submitting}
          email={submittedEmail}
          error={error ?? authError}
          onChangeEmail={() => { setStep('password'); setError(null) }}
          onResend={async () => { setError(null); await auth.sendLoginCode(submittedEmail) }}
          onVerify={verifyCode}
        />
      )}
    </AuthPageFrame>
  )
}

export function AuthPageFrame({ eyebrow, title, children }: { eyebrow: string; title: string; children: React.ReactNode }) {
  return (
    <main className="grid min-h-screen place-items-center bg-page px-5 py-10 text-foreground">
      <div className="w-full max-w-md rounded-card border border-border bg-card p-6 shadow-panel sm:p-8">
        <Link aria-label="Artifact Academy home" className="inline-flex" to="/"><ArtifactAcademyLogo size={40} /></Link>
        <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.12em] text-subtle">{eyebrow}</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">{title}</h1>
        {children}
      </div>
    </main>
  )
}

export function AuthenticationLoading({ label = 'Restoring your learning workspace…' }: { label?: string } = {}) {
  return (
    <main aria-busy="true" className="grid min-h-screen place-items-center bg-page px-5 text-foreground">
      <div className="text-center"><ArtifactAcademyLogo className="animate-pulse motion-reduce:animate-none" size={40} /><p className="mt-4 text-sm font-medium">{label}</p></div>
    </main>
  )
}
