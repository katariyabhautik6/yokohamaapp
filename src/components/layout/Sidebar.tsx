import { Link, useLocation } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import { navSections } from '../../data/navigation'
import { canAccessPath } from '../../data/roles'
import { cn } from '../../lib/utils'
import { Settings, X } from 'lucide-react'

export function MobileSidebarOverlay() {
  const { mobileNavOpen, setMobileNavOpen } = useApp()
  if (!mobileNavOpen) return null

  return (
    <div
      className="fixed inset-0 z-40 bg-black/50 lg:hidden"
      onClick={() => setMobileNavOpen(false)}
      aria-hidden
    />
  )
}

// Mobile sidebar drawer
export function MobileSidebar() {
  const { mobileNavOpen, setMobileNavOpen, activeRole } = useApp()
  const location = useLocation()

  return (
    <aside
      className={cn(
        'fixed inset-y-0 left-0 z-50 w-[250px] border-r border-line bg-sidebar flex flex-col transition-transform duration-300 ease-out lg:hidden',
        mobileNavOpen ? 'translate-x-0' : '-translate-x-full'
      )}
    >
      {/* Brand / Header */}
      <div className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-line px-4">
        <div className="flex items-center gap-2.5 min-w-0">
          <img
            src="/yokohama-logo.svg"
            alt="Yokohama"
            className="h-8 w-8 shrink-0 rounded-lg"
          />
          <div className="min-w-0">
            <h2 className="truncate font-display text-sm font-bold text-ink">Yokohama HR</h2>
            <p className="truncate text-[10px] font-medium uppercase tracking-wider text-faint">Management</p>
          </div>
        </div>
        <button
          onClick={() => setMobileNavOpen(false)}
          className="rounded-lg p-2 text-muted hover:bg-canvas hover:text-ink transition-colors"
          aria-label="Close navigation"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-2.5 py-3">
        {navSections.map((section) => {
          const allowedItems = section.items.filter((item) =>
            canAccessPath(activeRole.id, item.path),
          )
          if (allowedItems.length === 0) return null

          const items = allowedItems.map((item) => {
            const isOverview = item.path === '/recruitment' || item.path === '/accounting'
            const isActive = isOverview
              ? location.pathname === item.path
              : location.pathname === item.path || location.pathname.startsWith(`${item.path}/`)
            const Icon = item.icon
            return (
              <Link
                key={item.id}
                to={item.path}
                onClick={() => setMobileNavOpen(false)}
                className={cn(
                  'flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13px] transition-all duration-150',
                  isActive
                    ? 'bg-brand-soft text-brand font-semibold'
                    : 'text-muted hover:bg-canvas hover:text-ink font-medium'
                )}
              >
                <span className="shrink-0 flex h-7 w-7 items-center justify-center rounded-lg">
                  <Icon className="h-[18px] w-[18px]" strokeWidth={1.7} />
                </span>
                <span className="min-w-0 truncate">{item.label}</span>
              </Link>
            )
          })

          return (
            <div key={section.id} className="mb-3">
              <h3 className="px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-faint">
                {section.label}
              </h3>
              <div className="space-y-0.5">{items}</div>
            </div>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="border-t border-line px-3 py-3">
        <Link
          to="/settings"
          onClick={() => setMobileNavOpen(false)}
          className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13px] font-medium text-muted hover:bg-canvas hover:text-ink transition-colors"
        >
          <Settings className="h-[18px] w-[18px]" strokeWidth={1.7} />
          <span>Settings</span>
        </Link>
      </div>
    </aside>
  )
}