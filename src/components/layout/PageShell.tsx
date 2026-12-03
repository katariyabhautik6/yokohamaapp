import type { ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { Info } from 'lucide-react'
import { PageHeader } from '../ui/PageHeader'
import { getModuleGuide } from '../../data/moduleGuides'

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
  const { pathname } = useLocation()
  const guide = getModuleGuide(pathname)

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={title}
        description={description}
        crumbs={crumbs}
        icon={icon}
        tone={tone}
      />

      {guide && (
        <div className="rounded-2xl border border-line bg-surface px-4 py-3 shadow-sm flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-2.5 min-w-0">
            <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand-deep">
              <Info className="h-3.5 w-3.5" aria-hidden />
            </span>
            <p className="text-xs leading-relaxed text-muted">
              <span className="font-semibold text-ink">Use: </span>
              {guide.use}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 lg:shrink-0 lg:justify-end">
            {guide.details.map((detail) => (
              <span
                key={detail}
                className="inline-flex items-center rounded-lg border border-line bg-canvas/70 px-2 py-0.5 text-[11px] font-medium text-ink"
              >
                {detail}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="flex-1">{children}</div>
    </div>
  )
}
