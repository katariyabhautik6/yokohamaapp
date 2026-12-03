import { Outlet, useLocation, useNavigate, Link } from 'react-router-dom'
import { MobileSidebarOverlay, MobileSidebar } from './Sidebar'
import { TopNav } from './TopNav'
import { Settings, ChevronLeft, ChevronRight, ShieldAlert, ArrowLeft } from 'lucide-react'
import { cn } from '../../lib/utils'
import { navSections } from '../../data/navigation'
import { canAccessPath, getAllowedRolesForPath } from '../../data/roles'
import { useApp } from '../../context/AppContext'
import { Card } from '../ui/Card'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'

// Desktop sidebar component
function DesktopSidebar() {
  const location = useLocation()
  const { sidebarCollapsed, toggleSidebar, activeRole } = useApp()

  return (
    <aside
      className={cn(
        'hidden lg:flex lg:flex-col lg:shrink-0 lg:border-r lg:border-line lg:bg-sidebar lg:transition-all lg:duration-300 overflow-hidden',
        // Collapsed: 64px, Expanded: 250px
        sidebarCollapsed ? 'lg:w-[64px]' : 'lg:w-[250px]',
      )}
    >
      {/* Brand / Header */}
      <div
        className={cn(
          'flex h-16 shrink-0 items-center border-b border-line px-4',
          sidebarCollapsed ? 'justify-center' : 'justify-between gap-2',
        )}
      >
        {!sidebarCollapsed && (
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src="/yokohama-logo.svg"
              alt="Yokohama"
              className="h-8 w-8 shrink-0 rounded-lg"
              onError={(e) => {
                const target = e.currentTarget as HTMLImageElement
                target.style.display = 'none'
                const fallback = document.createElement('span')
                fallback.className = 'text-brand font-bold text-lg'
                fallback.textContent = 'Y'
                target.parentElement?.appendChild(fallback)
              }}
            />
            <div className="min-w-0">
              <h2 className="truncate font-display text-sm font-bold text-ink">Yokohama HR</h2>
              <p className="truncate text-[10px] font-medium uppercase tracking-wider text-faint">Management</p>
            </div>
          </div>
        )}
        <button
          onClick={toggleSidebar}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted hover:bg-canvas hover:text-ink transition-colors"
          aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {sidebarCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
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
                className={cn(
                  'flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13px] transition-all duration-150',
                  isActive
                    ? 'bg-brand-soft text-brand font-semibold'
                    : 'text-muted hover:bg-canvas hover:text-ink font-medium',
                  sidebarCollapsed && 'justify-center px-0'
                )}
              >
                <span className="shrink-0 flex h-7 w-7 items-center justify-center rounded-lg">
                  <Icon className="h-[18px] w-[18px]" strokeWidth={1.7} />
                </span>
                {!sidebarCollapsed && <span className="min-w-0 truncate">{item.label}</span>}
              </Link>
            )
          })

          return (
            <div key={section.id} className="mb-3">
              {!sidebarCollapsed && (
                <h3 className="px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-faint">
                  {section.label}
                </h3>
              )}
              <div className="space-y-0.5">{items}</div>
            </div>
          )
        })}
      </nav>

      {/* Footer */}
      <div className={cn('border-t border-line px-3 py-3 flex items-center', sidebarCollapsed ? 'justify-center' : 'justify-between')}>
        {!sidebarCollapsed && (
          <Link
            to="/settings"
            className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13px] font-medium text-muted hover:bg-canvas hover:text-ink transition-colors"
          >
            <Settings className="h-[18px] w-[18px]" strokeWidth={1.7} />
            <span>Settings</span>
          </Link>
        )}
        {sidebarCollapsed && (
          <Link
            to="/settings"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-canvas hover:text-ink transition-colors"
            aria-label="Settings"
          >
            <Settings className="h-[18px] w-[18px]" strokeWidth={1.7} />
          </Link>
        )}
      </div>
    </aside>
  )
}

function AccessRestrictedView() {
  const { activeRole } = useApp()
  const location = useLocation()
  const navigate = useNavigate()
  const allowedRoles = getAllowedRolesForPath(location.pathname)

  return (
    <div className="mx-auto max-w-xl py-10">
      <Card className="p-6 sm:p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-danger/10 text-danger">
          <ShieldAlert className="h-7 w-7" aria-hidden />
        </div>
        <div className="mt-4 flex justify-center">
          <Badge tone="danger" dot>
            Permission Denied
          </Badge>
        </div>
        <h1 className="mt-3 font-display text-xl font-semibold text-ink">
          Access restricted for {activeRole.name}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          You are currently viewing as <strong className="text-ink">{activeRole.name}</strong> ({activeRole.userName}), which does not have permission to open <code className="rounded bg-canvas px-1.5 py-0.5 text-xs text-ink">{location.pathname}</code>.
        </p>

        {allowedRoles.length > 0 && (
          <div className="mt-4 rounded-xl border border-line bg-canvas/50 p-3 text-xs text-muted">
            <p className="font-semibold uppercase tracking-wider text-[10px] text-faint mb-2">
              Allowed Roles for this page
            </p>
            <div className="flex flex-wrap justify-center gap-1.5">
              {allowedRoles.map((role) => (
                <Badge key={role.id} tone={role.tone} dot>
                  {role.name}
                </Badge>
              ))}
            </div>
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          <Button
            variant="primary"
            onClick={() => navigate('/dashboard')}
            leadingIcon={<ArrowLeft className="h-4 w-4" />}
          >
            Back to Dashboard
          </Button>
        </div>
      </Card>
    </div>
  )
}

export function Layout() {
  const { activeRole } = useApp()
  const location = useLocation()
  const hasAccess = canAccessPath(activeRole.id, location.pathname)

  return (
    <div className="flex h-screen overflow-hidden bg-canvas text-ink">
      {/* Mobile sidebar overlay */}
      <MobileSidebarOverlay />
      {/* Mobile sidebar drawer */}
      <MobileSidebar />
      {/* Desktop sidebar */}
      <DesktopSidebar />
      {/* Main content area */}
      <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
        <TopNav />
        <main className="flex-1 overflow-y-auto scroll-smooth p-4 sm:p-6 lg:p-8">
          {hasAccess ? <Outlet /> : <AccessRestrictedView />}
        </main>
      </div>
    </div>
  )
}