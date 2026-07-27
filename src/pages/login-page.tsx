import { useState, type FormEvent } from 'react'
import { ArrowRight, Mail } from 'lucide-react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { EmailCodeForm } from '../components/auth/email-code-form'
import { useAuth } from '../components/auth/use-auth'
import { ArtifactAcademyLogo } from '../components/brand/ArtifactAcademyLogo'
import { Button } from '../components/ui/button'
import { FeedbackBanner } from '../components/ui/feedback-banner'
import { useServices } from '../lib/services/use-services'

interface LoginLocationState { from?: string }

function safeRedirect(locationState: unknown) {
  const from = (locationState as LoginLocationState | null)?.from
  return from?.startsWith('/') && !from.startsWith('//') ? from : '/app'
}

export function LoginPage() {
  const { auth } = useServices()
  const { error: authError, loading, user } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const redirectTo = safeRedirect(location.state)
  const [email, setEmail] = useState('')
  const [submittedEmail, setSubmittedEmail] = useState('')
  const [step, setStep] = useState<'email' | 'code'>('email')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (loading) return <AuthenticationLoading />
  if (user) return <Navigate replace to={redirectTo} />

  async function sendCode(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault()
    setSubmitting(true)
    setError(null)
    const normalizedEmail = email.trim().toLowerCase()
    try {
      await auth.sendLoginCode(normalizedEmail)
      setSubmittedEmail(normalizedEmail)
      setStep('code')
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to send a sign-in code. Check that this account exists and try again.')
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
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'That code could not be verified. Check the six digits and try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthPageFrame eyebrow="Student access" title="Sign in to keep learning.">
      {step === 'email' ? (
        <>
          <p className="mt-3 text-sm leading-6 text-muted">Enter the email attached to your account. We’ll send a six-digit sign-in code.</p>
          <form className="mt-7 space-y-4" onSubmit={(event) => void sendCode(event)}>
            <div>
              <label className="text-xs font-semibold" htmlFor="login-email">Email address</label>
              <div className="relative mt-2">
                <Mail aria-hidden="true" className="pointer-events-none absolute left-3 top-3 size-4 text-subtle" />
                <input autoComplete="email" autoFocus className="h-10 w-full rounded-control border border-border-strong bg-background pl-10 pr-3 text-sm text-foreground placeholder:text-subtle" id="login-email" onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" required type="email" value={email} />
              </div>
            </div>
            {(error || authError) && <FeedbackBanner tone="error">{error ?? authError}</FeedbackBanner>}
            <Button className="w-full" disabled={submitting} type="submit">{submitting ? 'Sending…' : 'Send sign-in code'}{!submitting && <ArrowRight aria-hidden="true" className="size-4" />}</Button>
          </form>
          <p className="mt-6 text-center text-xs text-muted">New to Artifact Academy? <Link className="font-semibold text-foreground underline underline-offset-4" to="/register">Create an account</Link></p>
        </>
      ) : (
        <EmailCodeForm
          busy={submitting}
          email={submittedEmail}
          error={error ?? authError}
          onChangeEmail={() => { setStep('email'); setError(null) }}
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
