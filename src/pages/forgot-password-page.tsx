import { useState, type FormEvent } from 'react'
import { ArrowRight, Mail } from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '../components/ui/button'
import { FeedbackBanner } from '../components/ui/feedback-banner'
import { useServices } from '../lib/services/use-services'
import { AuthPageFrame } from './login-page'

export function ForgotPasswordPage() {
  const { auth } = useServices()
  const [email, setEmail] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  async function requestReset(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitting(true)
    try {
      await auth.requestPasswordReset(email.trim().toLowerCase())
    } catch {
      // The response remains neutral so account existence is never disclosed.
    } finally {
      setSubmitted(true)
      setSubmitting(false)
    }
  }

  return (
    <AuthPageFrame eyebrow="Account recovery" title="Reset your password.">
      <p className="mt-3 text-sm leading-6 text-muted">Enter your account email and we’ll send password-reset instructions if the address is eligible.</p>
      {submitted ? (
        <div className="mt-6 space-y-4">
          <FeedbackBanner tone="success">If an eligible account exists for that address, a password-reset email has been sent.</FeedbackBanner>
          <Link className="inline-flex text-xs font-semibold text-foreground underline underline-offset-4" to="/login">Return to sign in</Link>
        </div>
      ) : (
        <form className="mt-7 space-y-4" onSubmit={(event) => void requestReset(event)}>
          <div><label className="text-xs font-semibold" htmlFor="reset-email">Email address</label><div className="relative mt-2"><Mail aria-hidden="true" className="pointer-events-none absolute left-3 top-3 size-4 text-subtle" /><input autoComplete="email" autoFocus className="h-10 w-full rounded-control border border-border-strong bg-background pl-10 pr-3 text-sm text-foreground" id="reset-email" onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" required type="email" value={email} /></div></div>
          <Button className="w-full" disabled={submitting} type="submit">{submitting ? 'Requesting reset…' : 'Send reset instructions'}{!submitting && <ArrowRight aria-hidden="true" className="size-4" />}</Button>
        </form>
      )}
    </AuthPageFrame>
  )
}
