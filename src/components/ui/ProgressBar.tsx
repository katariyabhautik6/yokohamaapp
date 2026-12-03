import { cn, clamp } from '../../lib/utils'
import type { Tone } from './Badge'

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
