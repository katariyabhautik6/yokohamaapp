import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { cn } from '../../lib/utils'

const toneStyles = {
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
        const style = toneStyles[toast.tone]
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
