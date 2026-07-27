import { useEffect, useRef, type ReactNode } from 'react'
import { cn } from '../../lib/cn'

const focusableSelector = 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

export function ModalFrame({
  children,
  className,
  label,
  onClose,
  pending = false,
  role = 'dialog',
}: {
  children: ReactNode
  className?: string
  label: string
  onClose: () => void
  pending?: boolean
  role?: 'alertdialog' | 'dialog'
}) {
  const surfaceRef = useRef<HTMLElement>(null)
  const closeRef = useRef(onClose)
  const pendingRef = useRef(pending)

  useEffect(() => {
    closeRef.current = onClose
    pendingRef.current = pending
  }, [onClose, pending])

  useEffect(() => {
    const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const surface = surfaceRef.current
    const focusables = surface?.querySelectorAll<HTMLElement>(focusableSelector)
    focusables?.[0]?.focus()

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && !pendingRef.current) {
        event.preventDefault()
        closeRef.current()
        return
      }
      if (event.key !== 'Tab' || !surface) return
      const elements = [...surface.querySelectorAll<HTMLElement>(focusableSelector)]
      if (elements.length === 0) {
        event.preventDefault()
        surface.focus()
        return
      }
      const first = elements[0]
      const last = elements.at(-1)
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault(); last?.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault(); first?.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      previouslyFocused?.focus()
    }
  }, [])

  return (
    <div className="fixed inset-0 z-[70] grid place-items-center p-4">
      <button aria-label={`Close ${label}`} className="absolute inset-0 cursor-default bg-black/70" disabled={pending} onClick={onClose} tabIndex={-1} type="button" />
      <section
        aria-label={label}
        aria-modal="true"
        className={cn('relative w-full max-w-md rounded-card border border-border bg-card p-5 shadow-floating', className)}
        ref={surfaceRef}
        role={role}
        tabIndex={-1}
      >
        {children}
      </section>
    </div>
  )
}
