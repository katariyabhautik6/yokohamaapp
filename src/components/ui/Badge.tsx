import type { ReactNode } from 'react'
import { cn } from '../../lib/utils'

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
