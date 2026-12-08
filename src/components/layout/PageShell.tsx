import type { ReactNode } from 'react'
import { ChevronRight, Home } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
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

export function PageHeader({
  title,
  description,
  crumbs,
  icon,
  actions,
  meta,
  tone = 'line',
}: {
  title: string
  description: string
  crumbs: Crumb[]
  icon?: ReactNode
  actions?: ReactNode
  meta?: ReactNode
  showDemoBadge?: boolean
  tone?: 'brand' | 'line'
}) {
  const { isMobileShell } = useApp()

  return (
    <header className={cn('animate-fade-up', isMobileShell ? (meta || actions ? 'mb-3' : 'mb-1') : 'mb-4 lg:mb-6')}>
      {!isMobileShell && <Breadcrumb items={crumbs} />}
      <div className={cn('flex flex-col justify-between gap-2 md:flex-row md:items-start', !isMobileShell && 'mt-4')}>
        {!isMobileShell ? (
          <div className="flex min-w-0 items-start gap-3.5 sm:gap-4">
            {icon && (
              <div
                className={cn(
                  'flex h-11 w-11 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-2xl',
                  tone === 'brand' ? 'bg-brand-soft text-brand-deep' : 'bg-line text-muted',
                )}
              >
                {icon}
              </div>
            )}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand">
                  Crown Pvt. Ltd. · Enterprise Suite
                </span>
              </div>
              <h1 className="font-display text-2xl font-semibold text-ink sm:text-[30px] tracking-[-0.03em] break-words">
                {title}
              </h1>
              <p className="mt-1.5 max-w-2xl text-sm text-muted leading-relaxed">{description}</p>
              {meta && <div className="mt-3">{meta}</div>}
            </div>
          </div>
        ) : meta ? (
          <div className="mt-1">{meta}</div>
        ) : null}
        {actions && (
          <div className="flex flex-wrap items-center gap-2 md:shrink-0 md:justify-end">{actions}</div>
        )}
      </div>
    </header>
  )
}

export interface PageShellProps {
  title: string
  description: string
  crumbs: { label: string; to?: string }[]
  icon: ReactNode
  showDemoBadge?: boolean
  tone?: 'brand' | 'line'
  children: ReactNode
}

export function PageShell({ title, description, crumbs, icon, tone = 'line', children }: PageShellProps) {
  return (
    <div className="flex flex-col min-w-0">
      <PageHeader title={title} description={description} crumbs={crumbs} icon={icon} tone={tone} />
      <div className="flex-1 min-w-0">{children}</div>
    </div>
  )
}
