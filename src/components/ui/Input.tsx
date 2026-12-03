import { cn } from '../../lib/utils'

interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  className?: string
  error?: boolean
}

export function Input({ className, type = 'text', ...props }: InputProps) {
  return (
    <input
      type={type}
      className={cn(
        'flex h-10 w-full rounded-xl border bg-surface px-3 py-2 text-sm text-ink',
        'placeholder:text-muted/60',
        'focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand/30',
        'disabled:cursor-not-allowed disabled:opacity-50',
        'dark:bg-elevated dark:border-line dark:focus:ring-brand/40',
        className,
      )}
      {...props}
    />
  )
}