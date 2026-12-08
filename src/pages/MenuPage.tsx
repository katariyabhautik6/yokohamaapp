import { useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  BarChart3,
  CalendarDays,
  HandCoins,
  RefreshCw,
  Search,
  Settings,
  UserPlus,
  Users,
  Wallet,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { navSections } from '../data/navigation'
import { canAccessPath } from '../data/roles'
import { Card } from '../components/ui/Card'

export function MenuPage() {
  const { activeRole, isAuthenticated, isModuleVisible, resetDemoData, setLeaveModalOpen } = useApp()
  const navigate = useNavigate()
  const location = useLocation()
  const [query, setQuery] = useState('')

  const filteredSections = useMemo(() => {
    const q = query.trim().toLowerCase()
    return navSections
      .map((section) => {
        const items = section.items.filter((item) => {
          if (isAuthenticated && !canAccessPath(activeRole.id, item.path)) return false
          if (!isModuleVisible(item.path)) return false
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
  }, [activeRole.id, isAuthenticated, query])

  const quickShortcuts = [
    {
      label: 'Salary & Payroll',
      path: '/hr/payroll',
      icon: Wallet,
      color: 'bg-brand text-white',
      visible: (!isAuthenticated || canAccessPath(activeRole.id, '/hr/payroll')) && isModuleVisible('/hr/payroll'),
    },
    {
      label: 'Advance Salary',
      path: '/support/advance-salary',
      icon: HandCoins,
      color: 'bg-plum text-white',
      visible: (!isAuthenticated || canAccessPath(activeRole.id, '/support/advance-salary')) && isModuleVisible('/support/advance-salary'),
    },
    {
      label: 'HR Reports',
      path: '/reports',
      icon: BarChart3,
      color: 'bg-sage text-white',
      visible: (!isAuthenticated || canAccessPath(activeRole.id, '/reports')) && isModuleVisible('/reports'),
    },
    {
      label: 'Recruitment',
      path: '/recruitment',
      icon: UserPlus,
      color: 'bg-sky text-white',
      visible: (!isAuthenticated || canAccessPath(activeRole.id, '/recruitment')) && isModuleVisible('/recruitment'),
    },
    {
      label: 'Employees',
      path: '/hr/employees',
      icon: Users,
      color: 'bg-[#1B2E3C] text-white',
      visible: (!isAuthenticated || canAccessPath(activeRole.id, '/hr/employees')) && isModuleVisible('/hr/employees'),
    },
    {
      label: 'Attendance',
      path: '/hr/attendance',
      icon: CalendarDays,
      color: 'bg-gold text-white',
      visible: (!isAuthenticated || canAccessPath(activeRole.id, '/hr/attendance')) && isModuleVisible('/hr/attendance'),
    },
  ].filter((s) => s.visible)

  return (
    <div className="space-y-4 max-w-4xl mx-auto">
      {/* Search Modules */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-faint" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search any HR, payroll, recruitment or compliance screen..."
          className="h-11 w-full rounded-2xl border border-line bg-surface pl-10 pr-4 text-sm text-ink placeholder:text-faint focus:outline-none focus:border-brand/60 shadow-card"
        />
      </div>

      {/* Quick Shortcuts Grid */}
      {!query.trim() && (
        <section>
          <div className="flex items-center justify-between mb-2 px-0.5">
            <h2 className="font-display text-xs font-bold uppercase tracking-wider text-faint">
              Frequent Modules
            </h2>
            <button
              type="button"
              onClick={() => setLeaveModalOpen(true)}
              className="text-xs font-semibold text-brand hover:underline"
            >
              Leave Approvals
            </button>
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            {quickShortcuts.map((item) => {
              const Icon = item.icon
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => navigate(item.path)}
                  className="tap-press flex flex-col items-center justify-center gap-2 rounded-2xl border border-line bg-surface p-3 text-center shadow-card hover:border-brand/40"
                >
                  <span className={`flex h-9 w-9 items-center justify-center rounded-xl shadow-sm ${item.color}`}>
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="text-[11px] font-semibold text-ink leading-tight">{item.label}</span>
                </button>
              )
            })}
          </div>
        </section>
      )}

      {/* Categorized All Modules Visual App Grid (Gap-Free 6-Col Flex Span Grid) */}
      <div className="space-y-4">
        {filteredSections.length === 0 ? (
          <Card className="p-8 text-center text-xs text-muted">
            No modules match &ldquo;{query}&rdquo;.
          </Card>
        ) : (
          filteredSections.map((section) => {
            const count = section.items.length
            const rem = count % 3
            const lastRowStart = count - rem
            return (
            <section key={section.id}>
              <h2 className="px-1 mb-2 text-[11px] font-bold uppercase tracking-wider text-faint">
                {section.label}
              </h2>
              <div className="grid grid-cols-6 gap-2.5">
                {section.items.map((item, idx) => {
                  const Icon = item.icon
                  const isOverview = item.path === '/recruitment' || item.path === '/accounting'
                  const isActive = isOverview
                    ? location.pathname === item.path
                    : location.pathname === item.path || location.pathname.startsWith(`${item.path}/`)
                  const pastelTones = [
                    'bg-brand-soft text-brand',
                    'bg-sky-soft text-sky',
                    'bg-sage-soft text-sage',
                    'bg-gold-soft text-gold',
                    'bg-plum/15 text-plum',
                  ]
                  const isLastRow = rem !== 0 && idx >= lastRowStart
                  const spanClass = isLastRow
                    ? rem === 2
                      ? 'col-span-3 flex-col items-center justify-center text-center'
                      : 'col-span-6 flex-row items-center justify-between text-left px-4'
                    : 'col-span-2 flex-col items-center justify-center text-center'
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigate(item.path)}
                      className={`tap-press flex gap-1.5 rounded-2xl border p-3 transition-all ${spanClass} ${
                        isActive
                          ? 'border-brand bg-brand-soft/50 shadow-sm'
                          : 'border-line bg-surface shadow-card hover:border-brand/40'
                      }`}
                    >
                      <div className={`flex ${isLastRow && rem === 1 ? 'flex-row items-center gap-3' : 'flex-col items-center gap-1.5 w-full'}`}>
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                            isActive ? 'bg-brand text-white' : pastelTones[idx % pastelTones.length]
                          }`}
                        >
                          <Icon className="h-[18px] w-[18px]" aria-hidden />
                        </span>
                        <span className={`text-[11px] font-semibold text-ink leading-tight break-words ${isLastRow && rem === 1 ? '' : 'w-full'}`}>
                          {item.label}
                        </span>
                      </div>
                      {isLastRow && rem === 1 && (
                        <span className="text-[11px] font-semibold text-brand shrink-0">Open →</span>
                      )}
                    </button>
                  )
                })}
              </div>
            </section>
            )
          })
        )}
      </div>

      {/* Utility Footer */}
      <Card className="p-3 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => navigate('/settings')}
          className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-line bg-canvas py-2.5 text-xs font-semibold text-ink hover:border-brand/40"
        >
          <Settings className="h-3.5 w-3.5 text-brand" />
          <span>Workspace Settings</span>
        </button>
        <button
          type="button"
          onClick={() => {
            if (window.confirm('Reset all demo data to initial sample values?')) {
              resetDemoData()
            }
          }}
          className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-line bg-canvas py-2.5 text-xs font-semibold text-muted hover:text-ink"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Reset Demo Data</span>
        </button>
      </Card>
    </div>
  )
}
