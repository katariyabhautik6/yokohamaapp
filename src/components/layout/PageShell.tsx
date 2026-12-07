import type { ReactNode } from 'react'
import { PageHeader } from '../ui/PageHeader'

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
      <PageHeader
        title={title}
        description={description}
        crumbs={crumbs}
        icon={icon}
        tone={tone}
      />

      <div className="flex-1 min-w-0">{children}</div>
    </div>
  )
}
