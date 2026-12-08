import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { CalendarDays, Home, LayoutGrid, Plus, Users } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { canAccessPath } from '../../data/roles'
import { getLabels } from '../../lib/i18n'
import { cn } from '../../lib/utils'
import { QuickActionSheet } from './QuickActionSheet'

export function BottomNav() {
  const location = useLocation()
  const navigate = useNavigate()
  const { activeRole, isAuthenticated, isModuleVisible, language } = useApp()
  const labels = getLabels(language)

  const [quickOpen, setQuickOpen] = useState(false)

  const isDashboard = location.pathname === '/' || location.pathname === '/dashboard'
  const isAttendance = location.pathname.startsWith('/hr/attendance')
  const showAttendanceTab =
    (!isAuthenticated || canAccessPath(activeRole.id, '/hr/attendance')) &&
    isModuleVisible('/hr/attendance')
  const showEmployeesOption =
    (!isAuthenticated || canAccessPath(activeRole.id, '/hr/employees')) &&
    isModuleVisible('/hr/employees')
  const showSalaryOption =
    (!isAuthenticated || canAccessPath(activeRole.id, '/hr/salary-status')) &&
    isModuleVisible('/hr/salary-status')
  const showEmployeesTab = showEmployeesOption || showSalaryOption
  const employeesTarget = showEmployeesOption ? '/hr/employees' : '/hr/salary-status'
  const isEmployees =
    location.pathname.startsWith('/hr/employees') ||
    location.pathname.startsWith('/hr/salary-status')
  const isMenu = location.pathname === '/menu'

  const navItemClass = (active: boolean) =>
    cn(
      'tap-press flex flex-1 flex-col items-center justify-center gap-1 py-2 text-[10px] font-semibold transition-colors',
      active ? 'text-brand' : 'text-muted hover:text-ink',
    )

  return (
    <>
      <nav
        aria-label="Mobile bottom navigation"
        className="shrink-0 z-30 border-t border-line bg-surface/95 backdrop-blur-md pb-safe shadow-[0_-8px_24px_-12px_rgba(15,23,42,0.12)] dark:bg-[#141B25]/95 dark:shadow-[0_-10px_28px_-12px_rgba(0,0,0,0.65)]"
      >
        <div className="mx-auto flex h-16 max-w-lg items-center justify-around px-2">
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className={navItemClass(isDashboard)}
            aria-current={isDashboard ? 'page' : undefined}
          >
            <Home
              className="h-5 w-5"
              strokeWidth={isDashboard ? 2.2 : 1.75}
              fill={isDashboard ? 'currentColor' : 'none'}
              aria-hidden
            />
            <span>{labels.dashboard}</span>
          </button>

          {showAttendanceTab && (
            <button
              type="button"
              onClick={() => navigate('/hr/attendance')}
              className={navItemClass(isAttendance)}
              aria-current={isAttendance ? 'page' : undefined}
            >
              <CalendarDays
                className="h-5 w-5"
                strokeWidth={isAttendance ? 2.2 : 1.75}
                aria-hidden
              />
              <span>{labels.attendance}</span>
            </button>
          )}

          {/* Elevated Center Floating Action Button (+) */}
          <div className="flex flex-1 items-center justify-center">
            <button
              type="button"
              onClick={() => setQuickOpen(true)}
              className="-mt-6 flex h-14 w-14 items-center justify-center rounded-full bg-brand text-white shadow-[0_8px_22px_-4px_rgba(242,101,34,0.72)] ring-4 ring-surface dark:ring-[#141B25] transition-all duration-200 hover:bg-brand-deep active:scale-95 focus-ring"
              aria-label="Open quick actions"
            >
              <Plus className="h-7 w-7" strokeWidth={2.5} aria-hidden />
            </button>
          </div>

          {showEmployeesTab && (
            <button
              type="button"
              onClick={() => navigate(employeesTarget)}
              className={navItemClass(isEmployees)}
              aria-current={isEmployees ? 'page' : undefined}
            >
              <Users
                className="h-5 w-5"
                strokeWidth={isEmployees ? 2.2 : 1.75}
                aria-hidden
              />
              <span>{showEmployeesOption ? labels.employees : labels.mySalary}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => navigate('/menu')}
            className={navItemClass(isMenu)}
            aria-current={isMenu ? 'page' : undefined}
          >
            <LayoutGrid
              className="h-5 w-5"
              strokeWidth={isMenu ? 2.2 : 1.75}
              aria-hidden
            />
            <span>{labels.more}</span>
          </button>
        </div>
      </nav>

      <QuickActionSheet open={quickOpen} onClose={() => setQuickOpen(false)} />
    </>
  )
}
