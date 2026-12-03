import { ChevronRight, Home } from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from '../../lib/utils'

export interface Crumb {
  label: string
  to?: string
}

export function Breadcrumb({ items, className }: { items: Crumb[]; className?: string }) {
  return (
    <nav aria-label="Breadcrumb" className={cn('flex items-center gap-1.5 text-xs', className)}>
      <Link
        to="/dashboard"
        className="focus-ring flex items-center gap-1 rounded text-faint transition-colors hover:text-brand"
        aria-label="Home"
      >
        <Home className="h-3.5 w-3.5" aria-hidden />
      </Link>
      {items.map((item, index) => {
        const isLast = index === items.length - 1
        return (
          <span key={`${item.label}-${index}`} className="flex items-center gap-1.5">
            <ChevronRight className="h-3 w-3 text-faint/60" aria-hidden />
            {item.to && !isLast ? (
              <Link
                to={item.to}
                className="focus-ring rounded font-medium text-faint transition-colors hover:text-brand"
              >
                {item.label}
              </Link>
            ) : (
              <span
                className={cn('font-medium', isLast ? 'text-muted' : 'text-faint')}
                aria-current={isLast ? 'page' : undefined}
              >
                {item.label}
              </span>
            )}
          </span>
        )
      })}
    </nav>
  )
}
