import { Button } from './button'
import { ModalFrame } from './modal-frame'

export function ConfirmationDialog({
  cancelLabel = 'Cancel',
  confirmLabel,
  description,
  destructive = false,
  onCancel,
  onConfirm,
  open,
  pending = false,
  title,
}: {
  cancelLabel?: string
  confirmLabel: string
  description: string
  destructive?: boolean
  onCancel: () => void
  onConfirm: () => void
  open: boolean
  pending?: boolean
  title: string
}) {
  if (!open) return null

  return (
    <ModalFrame label={title} onClose={onCancel} pending={pending} role="alertdialog">
        <h2 className="text-base font-semibold" id="confirmation-title">{title}</h2>
        <p className="mt-2 text-sm leading-6 text-muted" id="confirmation-description">{description}</p>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button disabled={pending} onClick={onCancel} variant="ghost">
            {cancelLabel}
          </Button>
          <Button
            className={destructive ? 'border-error/40 bg-error text-white hover:opacity-90' : undefined}
            disabled={pending}
            onClick={onConfirm}
          >
            {pending ? 'Working…' : confirmLabel}
          </Button>
        </div>
    </ModalFrame>
  )
}
