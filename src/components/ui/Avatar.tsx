import { cn, initials } from '../../lib/utils'

const sizes = {
  sm: 'h-8 w-8 text-[11px]',
  md: 'h-10 w-10 text-xs',
  lg: 'h-12 w-12 text-sm',
} as const

export function Avatar({
  name,
  label,
  size = 'md',
  className,
}: {
  name: string
  label?: string
  size?: keyof typeof sizes
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand to-brand-deep font-semibold uppercase tracking-wide text-white shadow-sm ring-2 ring-elevated',
        sizes[size],
        className,
      )}
      aria-hidden
    >
      {label ?? initials(name)}
    </span>
  )
}
