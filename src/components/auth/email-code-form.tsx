import { useEffect, useState, type FormEvent } from 'react'
import { Check, RefreshCcw } from 'lucide-react'
import { Button } from '../ui/button'
import { FeedbackBanner } from '../ui/feedback-banner'

const resendCooldownSeconds = import.meta.env.MODE === 'test' ? 2 : 60

export function EmailCodeForm({
  busy,
  email,
  error,
  onChangeEmail,
  onResend,
  onVerify,
}: {
  busy: boolean
  email: string
  error: string | null
  onChangeEmail: () => void
  onResend: () => Promise<void>
  onVerify: (token: string) => Promise<void>
}) {
  const [token, setToken] = useState('')
  const [cooldown, setCooldown] = useState(resendCooldownSeconds)
  const [resendError, setResendError] = useState<string | null>(null)
  const [resendSuccess, setResendSuccess] = useState(false)
  const [resending, setResending] = useState(false)

  useEffect(() => {
    if (cooldown <= 0) return
    const timer = window.setInterval(() => setCooldown((value) => Math.max(0, value - 1)), 1000)
    return () => window.clearInterval(timer)
  }, [cooldown])

  async function verify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!/^\d{6}$/.test(token)) return
    await onVerify(token)
  }

  async function resend() {
    setResendError(null)
    setResendSuccess(false)
    setResending(true)
    try {
      await onResend()
      setCooldown(resendCooldownSeconds)
      setResendSuccess(true)
    } catch (caught) {
      setResendError(caught instanceof Error ? caught.message : 'Unable to resend the code.')
    } finally {
      setResending(false)
    }
  }

  return (
    <div className="mt-5">
      <div className="rounded-card border border-success/30 bg-success-soft p-4">
        <span className="grid size-9 place-items-center rounded-full bg-success text-white"><Check aria-hidden="true" className="size-4" /></span>
        <h2 className="mt-3 text-sm font-semibold">Check your email</h2>
        <p className="mt-1 text-xs leading-5 text-muted">Enter the six-digit code sent to <strong className="text-foreground">{email}</strong>.</p>
        <button className="mt-3 cursor-pointer text-xs font-semibold text-foreground underline underline-offset-4" disabled={busy} onClick={onChangeEmail} type="button">Use a different email</button>
      </div>
      <form className="mt-5 space-y-4" onSubmit={(event) => void verify(event)}>
        <div>
          <label className="text-xs font-semibold" htmlFor="email-verification-code">Verification code</label>
          <input
            aria-describedby="verification-code-hint"
            autoComplete="one-time-code"
            autoFocus
            className="mt-2 h-12 w-full rounded-control border border-border-strong bg-background px-3 text-center font-mono text-xl tracking-[0.45em] text-foreground placeholder:text-subtle"
            id="email-verification-code"
            inputMode="numeric"
            maxLength={6}
            onChange={(event) => setToken(event.target.value.replace(/\D/g, '').slice(0, 6))}
            pattern="[0-9]{6}"
            placeholder="000000"
            required
            value={token}
          />
          <p className="mt-2 text-[11px] leading-5 text-subtle" id="verification-code-hint">Codes expire for your security. Paste or type all six digits.</p>
        </div>
        {error && <FeedbackBanner tone="error">{error}</FeedbackBanner>}
        {resendError && <FeedbackBanner tone="error">{resendError}</FeedbackBanner>}
        {resendSuccess && <FeedbackBanner tone="success">A new code was sent.</FeedbackBanner>}
        <Button className="w-full" disabled={busy || token.length !== 6} type="submit">{busy ? 'Verifying…' : 'Verify code'}</Button>
      </form>
      <Button className="mt-3 w-full" disabled={busy || resending || cooldown > 0} onClick={() => void resend()} variant="ghost">
        <RefreshCcw aria-hidden="true" className="size-4" />{resending ? 'Sending new code…' : cooldown > 0 ? `Resend code in ${cooldown}s` : 'Resend code'}
      </Button>
    </div>
  )
}
