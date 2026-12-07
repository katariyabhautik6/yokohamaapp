import { useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  ChevronRight,
  Monitor,
  Moon,
  RefreshCw,
  Search,
  Settings,
  Sun,
  X,
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { navSections } from '../../data/navigation'
import { canAccessPath, PROJECT_ROLES, type RoleId } from '../../data/roles'
import { Avatar } from '../ui/Avatar'
import { Badge } from '../ui/Badge'

interface AllModulesSheetProps {
  open: boolean
  onClose: () => void
}

export function AllModulesSheet({ open, onClose }: AllModulesSheetProps) {
  const {
    activeRole,
    setActiveRoleId,
    theme,
    setTheme,
    resetDemoData,
    notify,
  } = useApp()
  const navigate = useNavigate()
  const location = useLocation()
  const [query, setQuery] = useState('')

  const filteredSections = useMemo(() => {
    const q = query.trim().toLowerCase()
    return navSections
      .map((section) => {
        const items = section.items.filter((item) => {
          if (!canAccessPath(activeRole.id, item.path)) return false
          if (!q) return true
          return (
            item.label.toLowerCase().includes(q) ||
            item.description.toLowerCase().includes(q) ||
            section.label.toLowerCase().includes(q)
          )
        })
        return { ...section, items }
      })
      .filter((section) => section.items.length > 0)
  }, [activeRole.id, query])

  if (!open) return null

  const goTo = (path: string) => {
    onClose()
    navigate(path)
  }

  return createPortal(
    <div className="fixed inset-0 z-[80] flex items-end justify-center" role="dialog" aria-modal="true" aria-label="All Modules Menu">
      <div className="absolute inset-0 bg-black/55 backdrop-blur-[2px] animate-fade-in" onClick={onClose} aria-hidden />
      <div className="relative z-10 flex max-h-[86vh] w-full max-w-[420px] flex-col rounded-t-3xl border-t border-x border-line bg-surface shadow-pop animate-sheet-up">
        <div className="mx-auto mt-2.5 mb-1 h-1 w-10 rounded-full bg-line shrink-0" aria-hidden />

        {/* Sheet Header */}
        <div className="flex items-center justify-between gap-3 px-4 py-2.5 border-b border-line/70 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <Avatar name={activeRole.userName} label={activeRole.avatarCode} size="sm" />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <p className="text-sm font-bold text-ink truncate">{activeRole.userName}</p>
                <Badge tone={activeRole.tone} dot>
                  {activeRole.name}
                </Badge>
              </div>
              <p className="text-[11px] text-muted truncate">
                {activeRole.profile.employeeCode} · {activeRole.profile.workSite}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-canvas text-muted hover:text-ink"
            aria-label="Close menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Search + Theme & Role Bar */}
        <div className="px-4 pt-3 pb-2 space-y-2.5 border-b border-line/60 shrink-0">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-faint" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search any HR module or page..."
              className="h-9 w-full rounded-xl border border-line bg-canvas pl-9 pr-3 text-xs text-ink placeholder:text-faint focus:outline-none focus:border-brand/60"
            />
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-muted">Appearance</span>
            <div className="inline-flex rounded-xl border border-line bg-canvas p-0.5">
              {(
                [
                  { id: 'light', label: 'Light', icon: Sun },
                  { id: 'dark', label: 'Dark', icon: Moon },
                  { id: 'system', label: 'Auto', icon: Monitor },
                ] as const
              ).map((mode) => {
                const Icon = mode.icon
                const active = theme === mode.id
                return (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setTheme(mode.id)}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                      active ? 'bg-brand text-white shadow-sm' : 'text-muted hover:text-ink'
                    }`}
                  >
                    <Icon className="h-3 w-3" />
                    <span>{mode.label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {PROJECT_ROLES.map((role) => {
              const active = role.id === activeRole.id
              return (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => {
                    setActiveRoleId(role.id as RoleId)
                    notify({
                      tone: 'info',
                      title: `Viewing as ${role.name}`,
                      description: `${role.userName} (${role.profile.employeeCode})`,
                    })
                  }}
                  className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                    active
                      ? 'bg-brand text-white'
                      : 'border border-line bg-canvas text-muted hover:text-ink'
                  }`}
                >
                  {role.name}
                </button>
              )
            })}
          </div>
        </div>

        {/* Scrollable Modules Grid */}
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4 smooth-scroll-region">
          {filteredSections.length === 0 ? (
            <p className="py-8 text-center text-xs text-muted">No modules match &ldquo;{query}&rdquo;.</p>
          ) : (
            filteredSections.map((section) => (
              <div key={section.id}>
                <h3 className="text-[10px] font-bold uppercase tracking-wider text-faint mb-2 px-1">
                  {section.label}
                </h3>
                <div className="space-y-1.5">
                  {section.items.map((item) => {
                    const Icon = item.icon
                    const isOverview = item.path === '/recruitment' || item.path === '/accounting'
                    const isActive = isOverview
                      ? location.pathname === item.path
                      : location.pathname === item.path || location.pathname.startsWith(`${item.path}/`)
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => goTo(item.path)}
                        className={`tap-press w-full flex items-center justify-between gap-3 rounded-2xl border px-3 py-2.5 text-left transition-colors ${
                          isActive
                            ? 'border-brand/40 bg-brand-soft/60 text-brand'
                            : 'border-line/80 bg-canvas/40 text-ink hover:bg-canvas'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                              isActive ? 'bg-brand text-white' : 'bg-surface border border-line text-muted'
                            }`}
                          >
                            <Icon className="h-4 w-4" aria-hidden />
                          </span>
                          <div className="min-w-0">
                            <p className="text-xs font-semibold truncate">{item.label}</p>
                            <p className="text-[11px] text-muted truncate">{item.description}</p>
                          </div>
                        </div>
                        <ChevronRight className="h-4 w-4 shrink-0 text-faint" aria-hidden />
                      </button>
                    )
                  })}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Bottom Utility Footer */}
        <div className="flex items-center gap-2 border-t border-line/70 px-4 py-3 pb-safe shrink-0 bg-canvas/40">
          <button
            type="button"
            onClick={() => goTo('/settings')}
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-line bg-surface py-2 text-xs font-semibold text-ink hover:bg-canvas"
          >
            <Settings className="h-3.5 w-3.5 text-brand" />
            <span>Settings</span>
          </button>
          <button
            type="button"
            onClick={() => {
              if (window.confirm('Reset all demo data to initial sample state?')) {
                resetDemoData()
                onClose()
              }
            }}
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-line bg-surface py-2 text-xs font-semibold text-muted hover:text-ink hover:bg-canvas"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Reset Demo</span>
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
