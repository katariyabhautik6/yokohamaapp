import { useEffect, useMemo, useState } from 'react'
import { Outlet, useLocation, useNavigate, Link } from 'react-router-dom'
import { BottomNav } from './BottomNav'
import { TopNav } from './TopNav'
import {
  ArrowLeft,
  Battery,
  CalendarOff,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  KeyRound,
  LogOut,
  Monitor,
  Moon,
  Plus,
  ShieldAlert,
  Smartphone,
  Sun,
  Wifi,
  XCircle,
} from 'lucide-react'
import { cn } from '../../lib/utils'
import { navSections } from '../../data/navigation'
import { canAccessPath, getAllowedRolesForPath } from '../../data/roles'
import { reviewLeaveRequest, submitLeaveRequest } from '../../lib/hrEngine'
import { readJson } from '../../lib/storage'
import { useApp } from '../../context/AppContext'
import type { Employee, LeaveRequest, LeaveType } from '../../types'
import { Avatar } from '../ui/Avatar'
import { Card } from '../ui/Card'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Modal } from '../ui/Modal'
import { Select } from '../ui/Select'

// Desktop sidebar component
function DesktopSidebar() {
  const location = useLocation()
  const { sidebarCollapsed, toggleSidebar, activeRole, isAuthenticated, isModuleVisible, setPinLoginOpen, logout } = useApp()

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
              src="/crown-logo.svg"
              alt="Crown Pvt. Ltd."
              className="h-8 w-8 shrink-0 rounded-lg"
              onError={(e) => {
                const target = e.currentTarget as HTMLImageElement
                target.style.display = 'none'
                const fallback = document.createElement('span')
                fallback.className = 'text-brand font-bold text-lg'
                fallback.textContent = 'CW'
                target.parentElement?.appendChild(fallback)
              }}
            />
            <div className="min-w-0">
              <h2 className="truncate font-display text-sm font-bold text-ink">Crown Pvt. Ltd.</h2>
              <p className="truncate text-[9.5px] font-bold uppercase tracking-wider text-brand">Enterprise Suite</p>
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
            (item) => (!isAuthenticated || canAccessPath(activeRole.id, item.path)) && isModuleVisible(item.path),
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

      {/* Sidebar Footer: Sign In or Logout */}
      <div className="shrink-0 border-t border-line p-2.5">
        {isAuthenticated ? (
          <button
            type="button"
            onClick={logout}
            className={cn(
              'flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13px] font-semibold text-danger hover:bg-danger/10 transition-colors cursor-pointer',
              sidebarCollapsed && 'justify-center px-0',
            )}
            title="Logout"
            aria-label="Logout"
          >
            <LogOut className="h-[18px] w-[18px] shrink-0" aria-hidden />
            {!sidebarCollapsed && <span>Logout</span>}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setPinLoginOpen(true)}
            className={cn(
              'flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13px] font-semibold text-brand hover:bg-brand-soft/60 transition-colors cursor-pointer',
              sidebarCollapsed && 'justify-center px-0',
            )}
            title="Sign In"
            aria-label="Sign In"
          >
            <KeyRound className="h-[18px] w-[18px] shrink-0" aria-hidden />
            {!sidebarCollapsed && <span>Sign In</span>}
          </button>
        )}
      </div>
    </aside>
  )
}

function AccessRestrictedView() {
  const { activeRole, isModuleVisible } = useApp()
  const location = useLocation()
  const navigate = useNavigate()
  const allowedRoles = getAllowedRolesForPath(location.pathname)
  const hiddenByAccess = !isModuleVisible(location.pathname)

  return (
    <div className="mx-auto max-w-xl py-10">
      <Card className="p-6 sm:p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-danger/10 text-danger">
          <ShieldAlert className="h-7 w-7" aria-hidden />
        </div>
        <div className="mt-4 flex justify-center">
          <Badge tone={hiddenByAccess ? 'gold' : 'danger'} dot>
            {hiddenByAccess ? 'Module Hidden' : 'Permission Denied'}
          </Badge>
        </div>
        <h1 className="mt-3 font-display text-xl font-semibold text-ink">
          {hiddenByAccess
            ? 'This module is currently hidden'
            : `Access restricted for ${activeRole.name}`}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          {hiddenByAccess ? (
            <>
              The module at <code className="rounded bg-canvas px-1.5 py-0.5 text-xs text-ink">{location.pathname}</code> has been hidden in{' '}
              <strong className="text-ink">Settings → Access</strong>. Click Show there to make it visible again.
            </>
          ) : (
            <>
              You are currently viewing as <strong className="text-ink">{activeRole.name}</strong> ({activeRole.userName}), which does not have permission to open <code className="rounded bg-canvas px-1.5 py-0.5 text-xs text-ink">{location.pathname}</code>.
            </>
          )}
        </p>

        {!hiddenByAccess && allowedRoles.length > 0 && (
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
          {hiddenByAccess && (
            <Button variant="secondary" onClick={() => navigate('/settings')}>
              Open Access Settings
            </Button>
          )}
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
    isModuleVisible,
    setPinLoginOpen,
    logout,
    isMobileShell,
    mobilePreview,
    isNarrowViewport,
    toggleMobilePreview,
    resolvedTheme,
    toggleTheme,
  } = useApp()
  const location = useLocation()
  const hasAccess =
    (!isAuthenticated || canAccessPath(activeRole.id, location.pathname)) &&
    isModuleVisible(location.pathname)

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
            <img src="/crown-logo.svg" alt="Crown Pvt. Ltd." className="h-7 w-7 rounded-lg" />
            <div className="min-w-0">
              <p className="font-display text-xs font-bold text-ink truncate">
                Crown Pvt. Ltd. · Enterprise Suite
              </p>
              <p className="text-[10px] text-muted truncate">
                Interactive live mobile app preview · Switch roles or expand to full desktop anytime
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setPinLoginOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-canvas px-3 py-1.5 text-xs font-semibold text-ink hover:border-brand/50 hover:text-brand transition-colors cursor-pointer"
            >
              <KeyRound className="h-3.5 w-3.5 text-brand" aria-hidden />
              <span>{isAuthenticated ? 'Switch Role' : 'Sign In'}</span>
            </button>

            {isAuthenticated && (
              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center gap-1.5 rounded-xl border border-danger/30 bg-danger/10 px-3 py-1.5 text-xs font-semibold text-danger hover:bg-danger/15 transition-colors cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden />
                <span>Logout</span>
              </button>
            )}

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
              'flex-1 overflow-y-auto overflow-x-hidden smooth-scroll-region',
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

function LeaveRequestsModal() {
  const { leaveModalOpen, setLeaveModalOpen, activeRole, notify, addQuickEntry } = useApp()
  const [requests, setRequests] = useState<LeaveRequest[]>(
    () => readJson<LeaveRequest[]>('hr.leaveRequests', [], (v): v is LeaveRequest[] => Array.isArray(v)) || [],
  )
  const employees = useMemo(
    () => readJson<Employee[]>('hr.employees', [], (v): v is Employee[] => Array.isArray(v)) || [],
    [leaveModalOpen],
  )

  const [tab, setTab] = useState<'list' | 'apply'>('list')
  const [empId, setEmpId] = useState('')
  const [leaveType, setLeaveType] = useState<LeaveType>('casual')
  const [fromDate, setFromDate] = useState('2026-12-03')
  const [toDate, setToDate] = useState('2026-12-03')
  const [reason, setReason] = useState('')

  useEffect(() => {
    const sync = () => {
      const latest = readJson<LeaveRequest[]>('hr.leaveRequests', [], (v): v is LeaveRequest[] => Array.isArray(v)) || []
      setRequests(latest)
    }
    if (leaveModalOpen) {
      sync()
      const selfEmp = employees.find((e) => e.employeeCode === activeRole.profile.employeeCode)
      setEmpId(selfEmp?.id ?? employees[0]?.id ?? '')
    }
    window.addEventListener('crown:leave-updated', sync)
    return () => window.removeEventListener('crown:leave-updated', sync)
  }, [leaveModalOpen, employees, activeRole.profile.employeeCode])

  const canApprove =
    canAccessPath(activeRole.id, '/hr/attendance/import') ||
    activeRole.id === 'back-office' ||
    activeRole.id === 'management-accounts'

  const handleApply = () => {
    const emp = employees.find((e) => e.id === empId) || employees[0]
    if (!emp) return
    if (!reason.trim()) {
      notify({ tone: 'warning', title: 'Reason required', description: 'Please enter a leave reason.' })
      return
    }
    const created = submitLeaveRequest({
      employee: emp,
      leaveType,
      fromDate,
      toDate: toDate < fromDate ? fromDate : toDate,
      reason,
    })
    addQuickEntry('Leave Applied', `${emp.fullName} requested ${created.days}d ${leaveType} leave`, 'employee')
    setReason('')
    setTab('list')
    notify({
      tone: 'success',
      title: 'Leave request submitted',
      description: `${emp.fullName} · ${created.fromDate} (${created.days} day${created.days > 1 ? 's' : ''})`,
    })
  }

  const handleReview = (id: string, decision: 'approved' | 'rejected') => {
    const updated = reviewLeaveRequest(id, decision, activeRole.userName)
    if (!updated) return
    addQuickEntry(
      `Leave ${decision === 'approved' ? 'Approved' : 'Rejected'}`,
      `${updated.employeeName} (${updated.fromDate} to ${updated.toDate})`,
      'employee',
    )
    notify({
      tone: decision === 'approved' ? 'success' : 'info',
      title: decision === 'approved' ? 'Leave approved & synced' : 'Leave rejected',
      description:
        decision === 'approved'
          ? `${updated.employeeName}'s attendance automatically updated to On Leave.`
          : `${updated.employeeName}'s request was declined.`,
    })
  }

  return (
    <Modal
      open={leaveModalOpen}
      onClose={() => setLeaveModalOpen(false)}
      title="Leave Requests & Approvals"
      description="Approving a leave request automatically syncs On Leave records in Attendance & Dashboard."
      size="md"
      footer={
        tab === 'apply' ? (
          <>
            <Button variant="secondary" onClick={() => setTab('list')}>
              Back to List
            </Button>
            <Button variant="primary" onClick={handleApply}>
              Submit Leave Request
            </Button>
          </>
        ) : (
          <>
            <Button variant="secondary" onClick={() => setLeaveModalOpen(false)}>
              Close
            </Button>
            <Button variant="primary" onClick={() => setTab('apply')}>
              <Plus className="h-4 w-4 mr-1.5" /> Apply Leave
            </Button>
          </>
        )
      }
    >
      {tab === 'apply' ? (
        <div className="space-y-3.5">
          <div>
            <label className="text-xs font-medium text-ink mb-1 block">Employee</label>
            <Select
              value={empId}
              onChange={(e) => setEmpId(e.target.value)}
              disabled={activeRole.id === 'employee'}
              options={employees.map((e) => ({
                value: e.id,
                label: `${e.fullName} (${e.employeeCode})`,
              }))}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-ink mb-1 block">Leave Type</label>
            <Select value={leaveType} onChange={(e) => setLeaveType(e.target.value as LeaveType)}>
              <option value="casual">Casual Leave (CL)</option>
              <option value="sick">Sick Leave (SL)</option>
              <option value="earned">Earned Leave (EL)</option>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-ink mb-1 block">From Date</label>
              <Input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
            </div>
            <div>
              <label className="text-xs font-medium text-ink mb-1 block">To Date</label>
              <Input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} />
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-ink mb-1 block">Reason *</label>
            <Input
              placeholder="e.g. Medical checkup, family travel..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </div>
        </div>
      ) : (
        <div className="space-y-2.5">
          {requests.length === 0 ? (
            <div className="rounded-xl border border-dashed border-line p-6 text-center text-xs text-muted">
              <CalendarOff className="mx-auto h-7 w-7 text-faint mb-2" />
              No leave requests submitted yet.
            </div>
          ) : (
            requests.map((req) => (
              <div key={req.id} className="rounded-2xl border border-line bg-canvas/50 p-3 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Avatar name={req.employeeName} size="sm" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-ink truncate">
                        {req.employeeName} ({req.employeeCode})
                      </p>
                      <p className="text-[11px] text-muted">
                        {req.fromDate === req.toDate ? req.fromDate : `${req.fromDate} → ${req.toDate}`} ·{' '}
                        <span className="capitalize font-medium">{req.leaveType}</span> ({req.days}d)
                      </p>
                    </div>
                  </div>
                  <Badge
                    tone={
                      req.status === 'approved' ? 'sage' : req.status === 'rejected' ? 'danger' : 'gold'
                    }
                    dot
                  >
                    {req.status.charAt(0).toUpperCase() + req.status.slice(1)}
                  </Badge>
                </div>

                <p className="text-xs text-ink/90 bg-surface rounded-xl px-2.5 py-2 border border-line/60">
                  {req.reason}
                </p>

                {req.status === 'pending' && canApprove && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleReview(req.id, 'approved')}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-sage py-1.5 text-xs font-semibold text-white hover:brightness-95"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Approve &amp; Sync
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReview(req.id, 'rejected')}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-danger/40 bg-danger/10 py-1.5 text-xs font-semibold text-danger hover:bg-danger/20"
                    >
                      <XCircle className="h-3.5 w-3.5" /> Reject
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </Modal>
  )
}