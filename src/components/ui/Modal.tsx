import { AlertTriangle, ArrowRight, CheckCircle2, Info, Sparkles, X } from 'lucide-react'
import { useEffect, useId, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useApp } from '../../context/AppContext'
import { cn } from '../../lib/utils'
import { Badge } from './Badge'
import { Button } from './Button'

const sizes = {
  sm: 'max-w-md',
  md: 'max-w-xl',
  lg: 'max-w-3xl',
} as const

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = 'md',
  icon,
}: {
  open: boolean
  onClose: () => void
  title: string
  description?: string
  children: ReactNode
  footer?: ReactNode
  size?: keyof typeof sizes
  icon?: ReactNode
}) {
  const { isMobileShell } = useApp()
  const panelRef = useRef<HTMLDivElement>(null)
  const previouslyFocused = useRef<HTMLElement | null>(null)
  const closeRef = useRef(onClose)
  const titleId = useId()
  const descriptionId = useId()

  useEffect(() => {
    closeRef.current = onClose
  }, [onClose])

  useEffect(() => {
    if (!open) return

    previouslyFocused.current = document.activeElement as HTMLElement | null
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'

    const focusFirst = window.setTimeout(() => {
      const panel = panelRef.current
      if (!panel) return
      const focusable = panel.querySelector<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      )
      ;(focusable ?? panel).focus()
    }, 20)

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation()
        closeRef.current()
        return
      }
      if (event.key !== 'Tab') return

      const panel = panelRef.current
      if (!panel) return
      const focusable = Array.from(
        panel.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.offsetParent !== null)

      if (focusable.length === 0) {
        event.preventDefault()
        return
      }

      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      const active = document.activeElement

      if (event.shiftKey && (active === first || !panel.contains(active))) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && active === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown, true)
    return () => {
      window.clearTimeout(focusFirst)
      document.removeEventListener('keydown', handleKeyDown, true)
      document.body.style.overflow = overflow
      previouslyFocused.current?.focus?.()
    }
  }, [open])

  if (!open) return null

  return createPortal(
    <div
      className={cn(
        'fixed inset-0 z-[90] flex justify-center',
        isMobileShell ? 'items-end p-0' : 'items-end p-0 sm:items-center sm:p-6',
      )}
      role="presentation"
    >
      <div
        className="absolute inset-0 animate-fade-in bg-[rgb(15_23_42_/_0.55)] backdrop-blur-[3px]"
        onClick={onClose}
        aria-hidden
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
        className={cn(
          'relative z-10 flex max-h-[90vh] w-full flex-col overflow-hidden border border-line bg-surface shadow-pop',
          isMobileShell
            ? 'max-w-[420px] animate-sheet-up rounded-t-3xl rounded-b-none pb-safe'
            : cn('animate-scale-in rounded-t-3xl sm:rounded-3xl', sizes[size]),
        )}
      >
        {isMobileShell && (
          <div className="flex justify-center pt-2.5 pb-0.5 shrink-0" aria-hidden>
            <span className="h-1 w-10 rounded-full bg-line" />
          </div>
        )}
        <header className="flex items-start gap-3 border-b border-line/80 px-5 py-3.5 sm:px-6">
          {icon}
          <div className="min-w-0 flex-1">
            <h2 id={titleId} className="font-display text-lg font-semibold tracking-[-0.02em] text-ink">
              {title}
            </h2>
            {description && (
              <p id={descriptionId} className="mt-1 text-sm leading-relaxed text-muted">
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="focus-ring -mr-1 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-canvas hover:text-ink"
            aria-label="Close dialog"
          >
            <X className="h-5 w-5" />
          </button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
        {footer && (
          <footer className="flex flex-col-reverse gap-2 border-t border-line/80 bg-canvas/40 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
            {footer}
          </footer>
        )}
      </div>
    </div>,
    document.body,
  )
}

export function ComingSoonDialog() {
  const { comingSoon, closeComingSoon } = useApp()

  return (
    <Modal
      open={comingSoon.open}
      onClose={closeComingSoon}
      title="Planned for a later step"
      description="This area is a Step 1 interface preview. The working module will be delivered in an upcoming step."
      size="sm"
      icon={
        <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand-deep">
          <Sparkles className="h-5 w-5" aria-hidden />
        </span>
      }
      footer={
        <Button variant="primary" onClick={closeComingSoon} trailingIcon={<ArrowRight className="h-4 w-4" />}>
          Got it
        </Button>
      }
    >
      <div className="rounded-2xl border border-line bg-canvas/50 p-4">
        <Badge tone="gold" dot>
          STEP 1 · UI PREVIEW
        </Badge>
        <h3 className="mt-3 font-display text-base font-semibold text-ink">{comingSoon.title}</h3>
        <p className="mt-1.5 text-sm leading-relaxed text-muted">{comingSoon.description}</p>
      </div>
      <p className="mt-4 text-xs leading-relaxed text-faint">
        No records have been changed. Quick actions on the dashboard are fully interactive for this
        preview and save demo activity locally in your browser.
      </p>
    </Modal>
  )
}

const toastToneStyles = {
  success: { icon: CheckCircle2, ring: 'text-sage bg-sage/10' },
  info: { icon: Info, ring: 'text-sky bg-sky/10' },
  warning: { icon: AlertTriangle, ring: 'text-gold bg-gold/10' },
} as const

export function ToastViewport() {
  const { toasts, dismissToast, isMobileShell } = useApp()

  return (
    <div
      className={`pointer-events-none fixed inset-x-3 z-[100] flex flex-col items-center gap-2 ${
        isMobileShell ? 'bottom-20 sm:bottom-24' : 'sm:inset-x-auto sm:bottom-5 sm:right-5 sm:items-end bottom-20'
      }`}
      aria-live="polite"
      aria-atomic="false"
    >
      {toasts.map((toast) => {
        const style = toastToneStyles[toast.tone]
        const Icon = style.icon
        return (
          <div
            key={toast.id}
            className="pointer-events-auto flex w-full max-w-sm animate-scale-in items-start gap-3 rounded-2xl border border-line bg-elevated p-3.5 shadow-pop"
            role="status"
          >
            <span className={cn('mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg', style.ring)}>
              <Icon className="h-4 w-4" aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-ink">{toast.title}</p>
              {toast.description && (
                <p className="mt-0.5 text-xs leading-relaxed text-muted">{toast.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="focus-ring -mr-1 -mt-1 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-faint transition-colors hover:bg-canvas hover:text-ink"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
