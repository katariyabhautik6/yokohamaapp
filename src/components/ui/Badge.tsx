import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { clamp, cn } from '../../lib/utils'

export type Tone = 'brand' | 'sage' | 'sky' | 'plum' | 'gold' | 'neutral' | 'danger' | 'success'

const toneClasses: Record<Tone, string> = {
  brand: 'bg-brand-soft text-brand-deep',
  sage: 'bg-sage/10 text-sage',
  sky: 'bg-sky/10 text-sky',
  plum: 'bg-plum/10 text-plum',
  gold: 'bg-gold/10 text-gold',
  neutral: 'bg-canvas text-muted',
  danger: 'bg-danger/10 text-danger',
  success: 'bg-success/10 text-success',
}

const dotClasses: Record<Tone, string> = {
  brand: 'bg-brand',
  sage: 'bg-sage',
  sky: 'bg-sky',
  plum: 'bg-plum',
  gold: 'bg-gold',
  neutral: 'bg-faint',
  danger: 'bg-danger',
  success: 'bg-success',
}

export function Badge({
  tone = 'neutral',
  dot = false,
  children,
  className,
}: {
  tone?: Tone
  dot?: boolean
  children: ReactNode
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none',
        toneClasses[tone],
        className,
      )}
    >
      {dot && <span className={cn('h-1.5 w-1.5 rounded-full', dotClasses[tone])} aria-hidden />}
      {children}
    </span>
  )
}

const tileToneClasses: Record<Tone, string> = {
  brand: 'bg-brand-soft text-brand-deep ring-brand/10',
  sage: 'bg-sage/10 text-sage ring-sage/10',
  sky: 'bg-sky/10 text-sky ring-sky/10',
  plum: 'bg-plum/10 text-plum ring-plum/10',
  gold: 'bg-gold/10 text-gold ring-gold/10',
  neutral: 'bg-canvas text-muted ring-line',
  danger: 'bg-danger/10 text-danger ring-danger/10',
  success: 'bg-success/10 text-success ring-success/10',
}

const tileSizes = {
  sm: 'h-9 w-9 rounded-xl',
  md: 'h-11 w-11 rounded-2xl',
  lg: 'h-14 w-14 rounded-2xl',
} as const

export function IconTile({
  icon: Icon,
  tone = 'brand',
  size = 'md',
  className,
  strokeWidth = 1.8,
}: {
  icon: LucideIcon
  tone?: Tone
  size?: keyof typeof tileSizes
  className?: string
  strokeWidth?: number
}) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center ring-1 ring-inset',
        tileToneClasses[tone],
        tileSizes[size],
        className,
      )}
      aria-hidden
    >
      <Icon
        className={cn(size === 'sm' ? 'h-4 w-4' : size === 'md' ? 'h-5 w-5' : 'h-6 w-6')}
        strokeWidth={strokeWidth}
      />
    </span>
  )
}

const fillClasses: Record<Tone, string> = {
  brand: 'bg-brand',
  sage: 'bg-sage',
  sky: 'bg-sky',
  plum: 'bg-plum',
  gold: 'bg-gold',
  neutral: 'bg-faint',
  danger: 'bg-danger',
  success: 'bg-success',
}

export function ProgressBar({
  value,
  tone = 'brand',
  size = 'md',
  label,
  className,
}: {
  value: number
  tone?: Tone
  size?: 'sm' | 'md'
  label?: string
  className?: string
}) {
  const safeValue = clamp(Math.round(value))
  return (
    <div
      className={cn('w-full overflow-hidden rounded-full bg-line/70', size === 'sm' ? 'h-1.5' : 'h-2', className)}
      role="progressbar"
      aria-valuenow={safeValue}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label ?? 'Progress'}
    >
      <div
        className={cn('h-full rounded-full transition-[width] duration-700 ease-out', fillClasses[tone])}
        style={{ width: `${safeValue}%` }}
      />
    </div>
  )
}
