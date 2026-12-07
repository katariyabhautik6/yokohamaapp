import { Outlet, useLocation, useNavigate, Link } from 'react-router-dom'
import { BottomNav } from './BottomNav'
import { TopNav } from './TopNav'
import { LeaveRequestsModal } from '../hr/LeaveRequestsModal'
import { ChevronLeft, ChevronRight, Monitor, Moon, ShieldAlert, ArrowLeft, Smartphone, Sun, Wifi, Battery } from 'lucide-react'
import { cn } from '../../lib/utils'
import { navSections } from '../../data/navigation'
import { canAccessPath, getAllowedRolesForPath, PROJECT_ROLES, type RoleId } from '../../data/roles'
import { getRoleVisualMeta } from '../../lib/roleMeta'
import { useApp } from '../../context/AppContext'
import { Card } from '../ui/Card'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'

// Desktop sidebar component
function DesktopSidebar() {
  const location = useLocation()
  const { sidebarCollapsed, toggleSidebar, activeRole, isAuthenticated } = useApp()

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
          const allowedItems = section.items.filter(
            (item) => !isAuthenticated || canAccessPath(activeRole.id, item.path),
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
  const {
    activeRole,
    isAuthenticated,
    setActiveRoleId,
    isMobileShell,
    mobilePreview,
    isNarrowViewport,
    toggleMobilePreview,
    resolvedTheme,
    toggleTheme,
    notify,
  } = useApp()
  const location = useLocation()
  const navigate = useNavigate()
  const hasAccess = !isAuthenticated || canAccessPath(activeRole.id, location.pathname)

  const showDesktopFrame = !isNarrowViewport && mobilePreview

  return (
    <div
      className={cn(
        'min-h-screen w-full transition-colors duration-300',
        showDesktopFrame
          ? 'bg-gradient-to-br from-[#EEF1F6] via-[#F7F8FA] to-[#E9EDF4] dark:from-[#070B11] dark:via-[#0B1018] dark:to-[#111824] flex flex-col lg:items-center lg:justify-center lg:py-4 lg:px-4'
          : 'h-screen overflow-hidden bg-canvas text-ink',
      )}
    >
      {/* Desktop Frame Switcher Toolbar (only on >=1024px when Mobile Frame is active) */}
      {showDesktopFrame && (
        <div className="mb-3 hidden lg:flex w-full max-w-[920px] items-center justify-between gap-3 rounded-2xl border border-line bg-surface/90 backdrop-blur-md px-4 py-2 shadow-sm">
          <div className="flex items-center gap-2.5 min-w-0">
            <img src="/yokohama-logo.svg" alt="Yokohama" className="h-7 w-7 rounded-lg" />
            <div className="min-w-0">
              <p className="font-display text-xs font-bold text-ink truncate">
                YOKOHAMA HR · Mobile App Mode
              </p>
              <p className="text-[10px] text-muted truncate">
                Interactive live mobile app preview · Switch roles or expand to full desktop anytime
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center gap-1 rounded-xl border border-line bg-canvas p-0.5">
              {PROJECT_ROLES.map((r) => {
                const RIcon = getRoleVisualMeta(r.id).icon
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => {
                      setActiveRoleId(r.id as RoleId)
                      if (!canAccessPath(r.id, location.pathname)) {
                        navigate('/dashboard')
                      }
                      notify({
                        tone: 'info',
                        title: `Viewing as ${r.name}`,
                        description: `${r.userName} (${r.profile.employeeCode})`,
                      })
                    }}
                    className={cn(
                      'inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-semibold transition-colors',
                      r.id === activeRole.id ? 'bg-brand text-white shadow-sm' : 'text-muted hover:text-ink',
                    )}
                  >
                    <RIcon className="h-3 w-3 shrink-0" aria-hidden />
                    <span>{r.name.split('/')[0]}</span>
                  </button>
                )
              })}
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex h-8 items-center gap-1.5 rounded-xl border border-line bg-canvas px-2.5 text-xs font-semibold text-ink hover:border-brand/40"
              title="Toggle Light / Dark Mode"
            >
              {resolvedTheme === 'dark' ? <Moon className="h-3.5 w-3.5 text-brand" /> : <Sun className="h-3.5 w-3.5 text-brand" />}
              <span>{resolvedTheme === 'dark' ? 'Dark' : 'Light'}</span>
            </button>

            <button
              type="button"
              onClick={toggleMobilePreview}
              className="inline-flex h-8 items-center gap-1.5 rounded-xl bg-brand px-3 text-xs font-semibold text-white shadow-sm hover:bg-brand-deep"
            >
              <Monitor className="h-3.5 w-3.5" />
              <span>Desktop View</span>
            </button>
          </div>
        </div>
      )}

      {/* App Shell Container */}
      <div
        className={cn(
          'relative flex overflow-hidden bg-canvas text-ink',
          showDesktopFrame
            ? 'w-full max-w-[420px] h-[min(835px,calc(100vh-5.5rem))] flex-col rounded-[2.25rem] border-[6px] border-[#1B2533] dark:border-[#2A374A] shadow-[0_24px_70px_-16px_rgba(15,23,42,0.45)]'
            : 'h-screen w-full',
        )}
      >
        {/* Mobile Status Bar inside Desktop Mobile Frame */}
        {showDesktopFrame && (
          <div className="flex h-7 shrink-0 items-center justify-between bg-surface px-5 pt-1 text-[11px] font-semibold text-ink select-none">
            <span>9:41</span>
            <div className="h-3.5 w-20 rounded-full bg-[#0F172A] dark:bg-black/80" aria-hidden />
            <div className="flex items-center gap-1.5 text-ink">
              <Wifi className="h-3 w-3" />
              <Battery className="h-3.5 w-3.5" />
            </div>
          </div>
        )}

        {/* Desktop sidebar (only when in Desktop View) */}
        {!isMobileShell && <DesktopSidebar />}

        {/* Main content area */}
        <div className="flex flex-1 flex-col min-w-0 min-h-0 overflow-hidden">
          <TopNav />
          <main
            className={cn(
              'flex-1 overflow-y-auto smooth-scroll-region',
              isMobileShell ? 'px-3.5 pt-3.5 pb-6' : 'p-4 sm:p-6 lg:p-8',
            )}
          >
            {hasAccess ? <Outlet /> : <AccessRestrictedView />}
          </main>
          {isMobileShell && <BottomNav />}
        </div>
      </div>

      {/* Floating Mobile Mode Trigger when in Desktop Full View */}
      {!isNarrowViewport && !mobilePreview && (
        <button
          type="button"
          onClick={toggleMobilePreview}
          className="fixed bottom-5 right-5 z-40 hidden lg:inline-flex items-center gap-2 rounded-full bg-[#182230] dark:bg-brand px-4 py-2.5 text-xs font-semibold text-white shadow-pop hover:scale-105 transition-transform"
          title="Switch to Mobile App View"
        >
          <Smartphone className="h-4 w-4" />
          <span>Mobile App View</span>
        </button>
      )}

      <LeaveRequestsModal />
    </div>
  )
}