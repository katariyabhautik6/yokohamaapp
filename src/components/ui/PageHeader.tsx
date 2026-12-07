import type { ReactNode } from 'react'
import { useApp } from '../../context/AppContext'
import { Breadcrumb, type Crumb } from './Breadcrumb'
import { cn } from '../../lib/utils'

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
              <div className={cn(
                'flex h-11 w-11 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-2xl',
                tone === 'brand' ? 'bg-brand-soft text-brand-deep' : 'bg-line text-muted'
              )}>
                {icon}
              </div>
            )}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand">
                  Yokohama HR
                </span>
              </div>
              <h1 className="font-display text-2xl font-semibold text-ink sm:text-[30px] tracking-[-0.03em] break-words">{title}</h1>
              <p className="mt-1.5 max-w-2xl text-sm text-muted leading-relaxed">{description}</p>
              {meta && <div className="mt-3">{meta}</div>}
            </div>
          </div>
        ) : (
          meta ? <div className="mt-1">{meta}</div> : null
        )}
        {actions && (
          <div className="flex flex-wrap items-center gap-2 md:shrink-0 md:justify-end">{actions}</div>
        )}
      </div>
    </header>
  )
}
