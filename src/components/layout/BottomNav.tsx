import { useState } from 'react'
import { createPortal } from 'react-dom'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  CalendarCheck2,
  CalendarDays,
  CalendarPlus,
  FileSpreadsheet,
  HandCoins,
  Home,
  LayoutGrid,
  MessageSquarePlus,
  Moon,
  Plus,
  Sun,
  UserPlus,
  Users,
  Wallet,
  X,
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { canAccessPath } from '../../data/roles'
import { getLabels } from '../../lib/i18n'
import { readJson, writeJson } from '../../lib/storage'
import { cn } from '../../lib/utils'
import type { Attendance, AttendanceStatus, Employee } from '../../types'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Modal } from '../ui/Modal'
import { Select } from '../ui/Select'

const STATUS_LABEL: Record<AttendanceStatus, string> = {
  present: 'Present',
  absent: 'Absent',
  'half-day': 'Half-Day',
  leave: 'On Leave',
  late: 'Late',
  pending: 'Pending',
}

function QuickActionSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { activeRole, resolvedTheme, toggleTheme, notify, addQuickEntry, setLeaveModalOpen } = useApp()
  const navigate = useNavigate()

  const employees = readJson<Employee[]>('hr.employees', [], (v): v is Employee[] => Array.isArray(v)) || []
  const [markModalOpen, setMarkModalOpen] = useState(false)
  const [markEmpId, setMarkEmpId] = useState(employees[0]?.id ?? '')
  const [markDate, setMarkDate] = useState('2026-12-02')
  const [markStatus, setMarkStatus] = useState<AttendanceStatus>('present')
  const [markRemarks, setMarkRemarks] = useState('')

  const canMarkAttendance =
    canAccessPath(activeRole.id, '/hr/attendance/import') ||
    activeRole.id === 'back-office' ||
    activeRole.id === 'management-accounts'

  const go = (path: string) => {
    onClose()
    navigate(path)
  }

  const handleSaveQuickAttendance = () => {
    const list = readJson<Employee[]>('hr.employees', [], (v): v is Employee[] => Array.isArray(v)) || []
    const emp = list.find((e) => e.id === markEmpId) || list[0]
    if (!emp) return
    const existing = readJson<Attendance[]>('hr.attendance', [], (v): v is Attendance[] => Array.isArray(v)) || []
    const now = new Date().toISOString()
    const remaining = existing.filter((a) => !(a.employeeId === emp.id && a.date === markDate))
    const nextRecord: Attendance = {
      id: `att-${Date.now().toString(36)}`,
      employeeId: emp.id,
      employeeCode: emp.employeeCode,
      employeeName: emp.fullName,
      company: emp.company,
      workSite: emp.workSite,
      date: markDate,
      status: markStatus,
      source: 'manual',
      remarks: markRemarks.trim() || `${STATUS_LABEL[markStatus]} marked via Quick Action`,
      createdAt: now,
      updatedAt: now,
    }
    const updated = [nextRecord, ...remaining]
    writeJson('hr.attendance', updated)
    window.dispatchEvent(new CustomEvent('crown:attendance-updated', { detail: { date: markDate } }))
    addQuickEntry('Attendance Updated', `${emp.fullName} marked ${STATUS_LABEL[markStatus]} (${markDate})`, 'employee')
    setMarkModalOpen(false)
    setMarkRemarks('')
    notify({
      tone: 'success',
      title: 'Attendance updated',
      description: `${emp.fullName} marked as ${STATUS_LABEL[markStatus]} for ${markDate}.`,
    })
  }

  const actions = [
    {
      id: 'mark-attendance',
      label: 'Mark Attendance',
      subtitle: 'Present, leave or half-day',
      icon: CalendarCheck2,
      color: 'bg-brand text-white',
      visible: canMarkAttendance,
      onClick: () => {
        onClose()
        const latestEmps = readJson<Employee[]>('hr.employees', [], (v): v is Employee[] => Array.isArray(v)) || []
        if (latestEmps[0] && !markEmpId) setMarkEmpId(latestEmps[0].id)
        setMarkModalOpen(true)
      },
    },
    {
      id: 'apply-leave',
      label: 'Leave & Approvals',
      subtitle: 'Apply or review leaves',
      icon: CalendarPlus,
      color: 'bg-sky text-white',
      visible: true,
      onClick: () => {
        onClose()
        setLeaveModalOpen(true)
      },
    },
    {
      id: 'add-employee',
      label: 'Add Employee',
      subtitle: 'New master record',
      icon: Users,
      color: 'bg-sage text-white',
      visible: canAccessPath(activeRole.id, '/hr/employees'),
      onClick: () => go('/hr/employees?action=add'),
    },
    {
      id: 'request-advance',
      label: 'Advance Request',
      subtitle: 'Salary advance entry',
      icon: HandCoins,
      color: 'bg-plum text-white',
      visible: canAccessPath(activeRole.id, '/support/advance-salary'),
      onClick: () => go('/support/advance-salary?action=add'),
    },
    {
      id: 'raise-query',
      label: 'Raise Query',
      subtitle: 'Employee support ticket',
      icon: MessageSquarePlus,
      color: 'bg-sky text-white',
      visible: canAccessPath(activeRole.id, '/support/queries'),
      onClick: () => go('/support/queries?action=add'),
    },
    {
      id: 'add-candidate',
      label: 'Add Candidate',
      subtitle: 'Register talent profile',
      icon: UserPlus,
      color: 'bg-gold text-white',
      visible: canAccessPath(activeRole.id, '/recruitment/candidates'),
      onClick: () => go('/recruitment/candidates?action=add'),
    },
    {
      id: 'import-attendance',
      label: 'Import Sheet',
      subtitle: 'Upload biometric CSV',
      icon: CalendarPlus,
      color: 'bg-brand-deep text-white',
      visible: canAccessPath(activeRole.id, '/hr/attendance/import'),
      onClick: () => go('/hr/attendance/import'),
    },
    {
      id: 'monthly-payroll',
      label: 'Monthly Payroll',
      subtitle: 'Process salary cycle',
      icon: Wallet,
      color: 'bg-[#1B2E3C] text-white',
      visible: canAccessPath(activeRole.id, '/hr/payroll/monthly'),
      onClick: () => go('/hr/payroll/monthly'),
    },
    {
      id: 'hr-reports',
      label: 'HR Reports',
      subtitle: 'Export attendance & pay',
      icon: FileSpreadsheet,
      color: 'bg-sage text-white',
      visible: canAccessPath(activeRole.id, '/reports'),
      onClick: () => go('/reports'),
    },
  ].filter((item) => item.visible)

  return (
    <>
      {open &&
        createPortal(
          <div className="fixed inset-0 z-[80] flex items-end justify-center" role="dialog" aria-modal="true" aria-label="Quick Actions">
            <div className="absolute inset-0 bg-black/55 backdrop-blur-[2px] animate-fade-in" onClick={onClose} aria-hidden />
            <div className="relative z-10 w-full max-w-[420px] rounded-t-3xl border-t border-x border-line bg-surface px-4 pt-3 pb-safe shadow-pop animate-sheet-up">
              <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-line" aria-hidden />

              <div className="flex items-center justify-between gap-2 pb-3 border-b border-line/70">
                <div className="flex items-center gap-2">
                  <h2 className="font-display text-base font-bold text-ink">Quick Actions</h2>
                  <Badge tone={activeRole.tone} dot>
                    {activeRole.name}
                  </Badge>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={toggleTheme}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-line bg-canvas text-muted hover:text-ink"
                    aria-label="Toggle theme"
                  >
                    {resolvedTheme === 'dark' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-canvas text-muted hover:text-ink"
                    aria-label="Close quick actions"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="mt-3.5 pb-2 grid grid-cols-2 gap-2.5">
                {actions.map((action) => {
                  const Icon = action.icon
                  return (
                    <button
                      key={action.id}
                      type="button"
                      onClick={action.onClick}
                      className="tap-press flex items-center gap-3 rounded-2xl border border-line bg-canvas/50 p-3 text-left transition-colors hover:border-brand/40 hover:bg-canvas"
                    >
                      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl shadow-sm ${action.color}`}>
                        <Icon className="h-5 w-5" aria-hidden />
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-ink truncate">{action.label}</p>
                        <p className="text-[11px] text-muted truncate">{action.subtitle}</p>
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>,
          document.body,
        )}

      <Modal
        open={markModalOpen}
        onClose={() => setMarkModalOpen(false)}
        title="Mark / Update Attendance"
        description="Update daily employee attendance status immediately across the workspace."
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setMarkModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleSaveQuickAttendance} disabled={!markEmpId && employees.length === 0}>
              Save Attendance
            </Button>
          </>
        }
      >
        <div className="space-y-3.5">
          <div>
            <label className="text-xs font-medium text-ink mb-1 block">Employee *</label>
            <Select
              value={markEmpId}
              onChange={(e) => setMarkEmpId(e.target.value)}
              options={employees.map((emp) => ({
                value: emp.id,
                label: `${emp.fullName} (${emp.employeeCode})`,
              }))}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-ink mb-1 block">Date *</label>
              <Input type="date" value={markDate} onChange={(e) => setMarkDate(e.target.value)} />
            </div>
            <div>
              <label className="text-xs font-medium text-ink mb-1 block">Status *</label>
              <Select
                value={markStatus}
                onChange={(e) => setMarkStatus(e.target.value as AttendanceStatus)}
              >
                <option value="present">Present</option>
                <option value="leave">On Leave</option>
                <option value="absent">Absent</option>
                <option value="half-day">Half-Day</option>
                <option value="late">Late</option>
              </Select>
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-ink mb-1 block">Remarks</label>
            <Input
              placeholder="Shift, gate or leave reason..."
              value={markRemarks}
              onChange={(e) => setMarkRemarks(e.target.value)}
            />
          </div>
        </div>
      </Modal>
    </>
  )
}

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
