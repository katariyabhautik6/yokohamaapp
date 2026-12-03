import { Sparkles } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '../../lib/utils'

export function EmptyState({
  icon,
  title,
  description,
  primaryAction,
  secondaryAction,
  note,
  className,
}: {
  icon: ReactNode
  title: string
  description: string
  primaryAction?: { label: string; onClick: () => void; icon?: ReactNode }
  secondaryAction?: { label: string; onClick: () => void; icon?: ReactNode }
  note?: string
  className?: string
}) {
  return (
    <div
      className={cn(
        'relative flex flex-col items-center justify-center overflow-hidden rounded-2xl border border-dashed border-line bg-canvas/40 px-6 py-12 text-center sm:py-16',
        className,
      )}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.35] [background-image:radial-gradient(rgb(var(--faint)/0.35)_1px,transparent_1px)] [background-size:18px_18px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_72%)]"
        aria-hidden
      />
      <div className="relative">
        <div className="relative mx-auto mb-5 flex h-20 w-20 items-center justify-center">
          <span className="absolute inset-0 rounded-full border border-line bg-elevated shadow-card" aria-hidden />
          <span className="absolute -inset-3 rounded-full border border-dashed border-line/80" aria-hidden />
          <span className="absolute -right-1 top-1 h-2.5 w-2.5 rounded-full bg-brand/50" aria-hidden />
          <span className="absolute -left-2 bottom-2 h-1.5 w-1.5 rounded-full bg-gold/60" aria-hidden />
          {icon}
        </div>
        <h3 className="font-display text-lg font-semibold tracking-[-0.01em] text-ink">{title}</h3>
        <p className="text-balance mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
          {description}
        </p>
        {(primaryAction || secondaryAction) && (
          <div className="mt-6 flex flex-col items-center justify-center gap-2 sm:flex-row">
            {primaryAction && (
              <button
                type="button"
                onClick={primaryAction.onClick}
                className="focus-ring inline-flex h-10 items-center gap-2 rounded-xl bg-brand px-4 text-sm font-semibold text-white shadow-sm transition-all hover:bg-brand-deep active:translate-y-px"
              >
                {primaryAction.icon}
                {primaryAction.label}
              </button>
            )}
            {secondaryAction && (
              <button
                type="button"
                onClick={secondaryAction.onClick}
                className="focus-ring inline-flex h-10 items-center gap-2 rounded-xl border border-line bg-elevated px-4 text-sm font-semibold text-ink shadow-sm transition-all hover:bg-canvas active:translate-y-px"
              >
                {secondaryAction.icon}
                {secondaryAction.label}
              </button>
            )}
          </div>
        )}
        {note && (
          <p className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-canvas px-3 py-1 text-[11px] font-medium text-faint">
            <Sparkles className="h-3 w-3" aria-hidden />
            {note}
          </p>
        )}
      </div>
    </div>
  )
}
