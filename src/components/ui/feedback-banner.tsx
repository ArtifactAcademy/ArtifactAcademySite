import { AlertCircle, CheckCircle2, Info } from 'lucide-react'
import { cn } from '../../lib/cn'

type FeedbackTone = 'error' | 'info' | 'success'

const styles: Record<FeedbackTone, string> = {
  error: 'border-error/30 bg-card-secondary text-error',
  info: 'border-info/30 bg-card-secondary text-info',
  success: 'border-success/30 bg-success-soft text-success',
}

const icons = {
  error: AlertCircle,
  info: Info,
  success: CheckCircle2,
}

export function FeedbackBanner({
  children,
  className,
  tone = 'info',
}: {
  children: React.ReactNode
  className?: string
  tone?: FeedbackTone
}) {
  const Icon = icons[tone]
  return (
    <div
      aria-live={tone === 'error' ? 'assertive' : 'polite'}
      className={cn('flex items-start gap-2 rounded-control border px-3 py-2 text-xs leading-5', styles[tone], className)}
      role={tone === 'error' ? 'alert' : 'status'}
    >
      <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <span className="text-foreground">{children}</span>
    </div>
  )
}
