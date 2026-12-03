import type { LucideIcon } from 'lucide-react'
import { cn } from '../../lib/utils'
import type { Tone } from './Badge'

const toneClasses: Record<Tone, string> = {
  brand: 'bg-brand-soft text-brand-deep ring-brand/10',
  sage: 'bg-sage/10 text-sage ring-sage/10',
  sky: 'bg-sky/10 text-sky ring-sky/10',
  plum: 'bg-plum/10 text-plum ring-plum/10',
  gold: 'bg-gold/10 text-gold ring-gold/10',
  neutral: 'bg-canvas text-muted ring-line',
  danger: 'bg-danger/10 text-danger ring-danger/10',
  success: 'bg-success/10 text-success ring-success/10',
}

const sizes = {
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
  size?: keyof typeof sizes
  className?: string
  strokeWidth?: number
}) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center ring-1 ring-inset',
        toneClasses[tone],
        sizes[size],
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
