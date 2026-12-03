import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowUpRight,
  Calendar,
  CalendarClock,
  CalendarOff,
  CheckCircle2,
  Clock,
  Download,
  FolderCheck,
  HandCoins,
  Home,
  Plus,
  Search,
  TrendingDown,
  TrendingUp,
  UserCheck,
  UserX,
  Users,
  Wallet,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { canAccessPath } from '../data/roles'
import type { ComplianceDocRecord, InvoiceRecord } from '../data/seedDemoWorkspace'
import { useHRDashboard } from '../hooks/useHRDashboard'
import { readJson, writeJson } from '../lib/storage'
import type {
  AdvanceSalaryEntry,
  Attendance,
  AttendanceStatus,
  Employee,
  EmployeeQuery,
  PayrollCycle,
  WorkSite,
} from '../types'
import { Avatar } from '../components/ui/Avatar'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { Modal } from '../components/ui/Modal'
import { ScrollReveal } from '../components/ui/ScrollReveal'
import { Select } from '../components/ui/Select'

interface KpiCardItem {
  id: string
  label: string
  value: string
  trend: string
  trendUp: boolean
  linkLabel: string
  onClick: () => void
  iconBg: string
  icon: typeof Users
}

const STATUS_LABEL: Record<AttendanceStatus, string> = {
  present: 'Present',
  absent: 'Absent',
  'half-day': 'Half-Day',
  leave: 'On Leave',
  late: 'Late',
  pending: 'Pending',
}

export function DashboardPage() {
  const { activeRole, notify } = useApp()
  const navigate = useNavigate()
  const dashboardData = useHRDashboard()
  const { hr } = dashboardData

  // Live LocalStorage workspace data
  const employeesList = readJson<Employee[]>('hr.employees', [], (v): v is Employee[] => Array.isArray(v)) || []
  const sitesList = readJson<WorkSite[]>('hr.sites', [], (v): v is WorkSite[] => Array.isArray(v)) || []
  const [attendanceList, setAttendanceList] = useState<Attendance[]>(
    () => readJson<Attendance[]>('hr.attendance', [], (v): v is Attendance[] => Array.isArray(v)) || [],
  )
  const payrollCycles = readJson<PayrollCycle[]>('hr.payrollCycles', [], (v): v is PayrollCycle[] => Array.isArray(v)) || []
  const advanceList = readJson<AdvanceSalaryEntry[]>('hr.advanceRequests', [], (v): v is AdvanceSalaryEntry[] => Array.isArray(v)) || []
  const queryList = readJson<EmployeeQuery[]>('hr.employeeQueries', [], (v): v is EmployeeQuery[] => Array.isArray(v)) || []
  const invoiceList = readJson<InvoiceRecord[]>('accounting.invoices', [], (v): v is InvoiceRecord[] => Array.isArray(v)) || []
  const complianceList = readJson<ComplianceDocRecord[]>('accounting.compliance', [], (v): v is ComplianceDocRecord[] => Array.isArray(v)) || []

  // Available dates in attendance logs
  const availableDates = useMemo(() => {
    const dates = Array.from(new Set(attendanceList.map((a) => a.date))).sort((a, b) => b.localeCompare(a))
    if (dates.length === 0) return ['2026-12-02']
    return dates
  }, [attendanceList])

  // Interactive dashboard state
  const [selectedDate, setSelectedDate] = useState<string>(() => availableDates[0] ?? '2026-12-02')
  const [siteChartMode, setSiteChartMode] = useState<'count' | 'percent'>('count')
  const [attFilterStatus, setAttFilterStatus] = useState<'all' | 'present' | 'leave' | 'absent'>('all')
  const [attFilterSite, setAttFilterSite] = useState('all')
  const [rosterSearch, setRosterSearch] = useState('')
  const [expandedEmpId, setExpandedEmpId] = useState<string | null>(employeesList[0]?.id ?? null)

  // Quick Mark Attendance Modal state
  const [markOpen, setMarkOpen] = useState(false)
  const [markEmpId, setMarkEmpId] = useState(employeesList[0]?.id ?? '')
  const [markDate, setMarkDate] = useState(availableDates[0] ?? '2026-12-02')
  const [markStatus, setMarkStatus] = useState<AttendanceStatus>('present')
  const [markRemarks, setMarkRemarks] = useState('')

  // Scroll animation states
  const [barsAnimated, setBarsAnimated] = useState(false)
  const [gaugeAnimated, setGaugeAnimated] = useState(false)
  const barsRef = useRef<HTMLDivElement>(null)
  const gaugeRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const observeOnce = (el: HTMLElement | null, onEnter: () => void) => {
      if (!el || typeof IntersectionObserver === 'undefined') {
        onEnter()
        return () => {}
      }
      const obs = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            onEnter()
            obs.disconnect()
          }
        },
        { threshold: 0.12 },
      )
      obs.observe(el)
      return () => obs.disconnect()
    }

    const stopBars = observeOnce(barsRef.current, () => setBarsAnimated(true))
    const stopGauge = observeOnce(gaugeRef.current, () => setGaugeAnimated(true))
    return () => {
      stopBars()
      stopGauge()
    }
  }, [])

  const siteName = (id: string) => sitesList.find((s) => s.id === id)?.name ?? id

  // Per-employee attendance snapshot across ALL employees for selected date
  const employeeAttendanceRows = useMemo(() => {
    const dateLogs = attendanceList.filter((a) => a.date === selectedDate)
    return employeesList.map((emp) => {
      const log = dateLogs.find((a) => a.employeeId === emp.id || a.employeeCode === emp.employeeCode)
      const fallbackStatus: AttendanceStatus =
        emp.employmentStatus === 'on-leave' ? 'leave' : emp.employmentStatus === 'inactive' ? 'absent' : 'present'
      const status: AttendanceStatus = log?.status ?? fallbackStatus
      return {
        employee: emp,
        status,
        source: log?.source ?? 'manual',
        remarks:
          log?.remarks ??
          (status === 'leave'
            ? 'On Leave'
            : status === 'present'
              ? 'Checked in on shift'
              : 'Not marked'),
        date: log?.date ?? selectedDate,
        siteLabel: siteName(emp.workSite),
      }
    })
  }, [employeesList, attendanceList, selectedDate, sitesList])

  // Live company-wide attendance & leave counts
  const attendanceStats = useMemo(() => {
    const total = employeeAttendanceRows.length
    const presentList = employeeAttendanceRows.filter((r) => r.status === 'present')
    const leaveList = employeeAttendanceRows.filter((r) => r.status === 'leave')
    const absentList = employeeAttendanceRows.filter((r) => r.status === 'absent')
    const halfLateList = employeeAttendanceRows.filter((r) => r.status === 'half-day' || r.status === 'late')

    const presentCount = presentList.length
    const leaveCount = leaveList.length
    const absentCount = absentList.length
    const halfLateCount = halfLateList.length
    const attendedPercent = total > 0 ? Math.round(((presentCount + halfLateCount * 0.5) / total) * 100) : 0

    const pct = (n: number) => (total > 0 ? Math.round((n / total) * 100) : 0)

    return {
      total,
      presentList,
      leaveList,
      absentList,
      halfLateList,
      awayList: [...leaveList, ...absentList, ...halfLateList],
      presentCount,
      leaveCount,
      absentCount,
      halfLateCount,
      attendedPercent,
      presentPct: pct(presentCount),
      leavePct: pct(leaveCount),
      absentPct: pct(absentCount),
      halfLatePct: pct(halfLateCount),
    }
  }, [employeeAttendanceRows])

  // Site-wise live attendance breakdown
  const siteBars = useMemo(() => {
    return sitesList.map((site) => {
      const siteRows = employeeAttendanceRows.filter((r) => r.employee.workSite === site.id)
      const total = siteRows.length
      const present = siteRows.filter((r) => r.status === 'present').length
      const leave = siteRows.filter((r) => r.status === 'leave').length
      const percent = total > 0 ? Math.round((present / total) * 100) : 0
      const barWidth =
        siteChartMode === 'percent'
          ? percent
          : total > 0
            ? Math.max(12, Math.round((present / Math.max(attendanceStats.total, 1)) * 100))
            : 0
      return {
        id: site.id,
        label: site.name.split('·')[0].trim(),
        fullName: site.name,
        present,
        leave,
        total,
        percent,
        barWidth,
      }
    })
  }, [sitesList, employeeAttendanceRows, siteChartMode, attendanceStats.total])

  const canMarkAttendance =
    canAccessPath(activeRole.id, '/hr/attendance/import') ||
    activeRole.id === 'back-office' ||
    activeRole.id === 'management-accounts'
  const safePath = (preferred: string, fallback = '/hr/attendance') =>
    canAccessPath(activeRole.id, preferred) ? preferred : fallback

  const activeCycleRecord = payrollCycles.find((c) => c.status !== 'finalized') ?? payrollCycles[0]
  const salaryProgress = activeCycleRecord?.progress ?? hr.payroll.progress
  const pendingAdvancesCount = advanceList.filter((a) => a.status === 'pending').length
  const openQueriesCount = queryList.filter((q) => q.status !== 'resolved' && q.status !== 'rejected').length

  const roleTitle =
    activeRole.id === 'management-accounts' ? 'Admin Dashboard' : `${activeRole.name} Dashboard`

  const leaveNamesPreview =
    attendanceStats.leaveList.length > 0
      ? attendanceStats.leaveList.map((r) => r.employee.fullName).join(', ')
      : 'None'

  // Company-wide 8 KPI cards for all roles (Attendance + Leave + Workforce Overview)
  const kpiCards: KpiCardItem[] = [
    {
      id: 'att-present',
      label: 'Employees Present Today',
      value: `${attendanceStats.presentCount}/${attendanceStats.total}`,
      trend: `${attendanceStats.presentPct}% attending`,
      trendUp: true,
      linkLabel: 'Filter Present',
      onClick: () => setAttFilterStatus('present'),
      iconBg: 'bg-[#16A34A]',
      icon: UserCheck,
    },
    {
      id: 'att-leave',
      label: 'On Leave Today',
      value: `${attendanceStats.leaveCount}`,
      trend: attendanceStats.leaveList[0]?.employee.fullName || 'No one on leave',
      trendUp: attendanceStats.leaveCount === 0,
      linkLabel: 'See Who is on Leave',
      onClick: () => setAttFilterStatus('leave'),
      iconBg: 'bg-[#F59E0B]',
      icon: CalendarOff,
    },
    {
      id: 'att-absent',
      label: 'Absent Today',
      value: `${attendanceStats.absentCount}`,
      trend: `${attendanceStats.absentPct}% absent`,
      trendUp: attendanceStats.absentCount === 0,
      linkLabel: 'Filter Absent',
      onClick: () => setAttFilterStatus('absent'),
      iconBg: 'bg-[#EF4444]',
      icon: UserX,
    },
    {
      id: 'att-half-late',
      label: 'Half-Day / Late',
      value: `${attendanceStats.halfLateCount}`,
      trend: `${attendanceStats.halfLatePct}% of team`,
      trendUp: attendanceStats.halfLateCount === 0,
      linkLabel: 'Open Attendance',
      onClick: () => navigate('/hr/attendance'),
      iconBg: 'bg-[#2563EB]',
      icon: Clock,
    },
    {
      id: 'att-rate',
      label: 'Attendance Rate',
      value: `${attendanceStats.attendedPercent}%`,
      trend: selectedDate,
      trendUp: attendanceStats.attendedPercent >= 80,
      linkLabel: 'Full Log',
      onClick: () => navigate('/hr/attendance'),
      iconBg: 'bg-[#F26522]',
      icon: CalendarClock,
    },
    {
      id: 'total-emp',
      label: 'Total Employees',
      value: `${attendanceStats.total}`,
      trend: `${sitesList.length} work sites`,
      trendUp: true,
      linkLabel: canAccessPath(activeRole.id, '/hr/employees') ? 'Employee Roster' : 'Today Roster',
      onClick: () =>
        canAccessPath(activeRole.id, '/hr/employees')
          ? navigate('/hr/employees')
          : setAttFilterStatus('all'),
      iconBg: 'bg-[#1B2E3C]',
      icon: Users,
    },
    {
      id: 'advance-req',
      label: 'Advance Requests',
      value: `${advanceList.length}`,
      trend: `${pendingAdvancesCount} pending`,
      trendUp: pendingAdvancesCount === 0,
      linkLabel: 'View Advances',
      onClick: () => navigate('/support/advance-salary'),
      iconBg: 'bg-[#9333EA]',
      icon: HandCoins,
    },
    {
      id: 'payroll-queries',
      label: 'Payroll & Queries',
      value: `${salaryProgress}% / ${openQueriesCount}`,
      trend: activeCycleRecord ? `${activeCycleRecord.month} ${activeCycleRecord.year}` : 'Nov 2026',
      trendUp: openQueriesCount === 0,
      linkLabel: canAccessPath(activeRole.id, '/hr/payroll') ? 'Open Payroll' : 'Open Queries',
      onClick: () => navigate(safePath('/hr/payroll', '/support/queries')),
      iconBg: 'bg-[#374151]',
      icon: Wallet,
    },
  ]

  // Filtered live attendance log for Today's Roster
  const filteredAttendanceLog = useMemo(() => {
    const q = rosterSearch.trim().toLowerCase()
    return employeeAttendanceRows.filter((row) => {
      if (attFilterSite !== 'all' && row.employee.workSite !== attFilterSite) return false
      if (attFilterStatus === 'present' && row.status !== 'present') return false
      if (attFilterStatus === 'leave' && row.status !== 'leave') return false
      if (attFilterStatus === 'absent' && row.status !== 'absent' && row.status !== 'half-day' && row.status !== 'late') {
        return false
      }
      if (
        q &&
        !row.employee.fullName.toLowerCase().includes(q) &&
        !row.employee.employeeCode.toLowerCase().includes(q) &&
        !row.siteLabel.toLowerCase().includes(q)
      ) {
        return false
      }
      return true
    })
  }, [employeeAttendanceRows, attFilterSite, attFilterStatus, rosterSearch])

  const handleSaveAttendance = () => {
    const emp = employeesList.find((e) => e.id === markEmpId)
    if (!emp) return
    const now = new Date().toISOString()
    const remaining = attendanceList.filter(
      (a) => !(a.employeeId === emp.id && a.date === markDate),
    )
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
      remarks: markRemarks.trim() || `${STATUS_LABEL[markStatus]} marked from Dashboard`,
      createdAt: now,
      updatedAt: now,
    }
    const updated = [nextRecord, ...remaining]
    setAttendanceList(updated)
    writeJson('hr.attendance', updated)
    setSelectedDate(markDate)
    setMarkOpen(false)
    setMarkRemarks('')
    notify({
      tone: 'success',
      title: 'Attendance updated',
      description: `${emp.fullName} marked as ${STATUS_LABEL[markStatus]} on ${markDate}.`,
    })
  }

  const handleExportSummary = () => {
    const rows = [
      ['Date', selectedDate, 'Viewed As', activeRole.name],
      ['Total Employees', attendanceStats.total, 'Present Today', attendanceStats.presentCount],
      ['On Leave', attendanceStats.leaveCount, 'Absent', attendanceStats.absentCount],
      [],
      ['Employee Code', 'Full Name', 'Work Site', 'Designation', 'Attendance Status', 'Remarks'],
      ...employeeAttendanceRows.map((r) => [
        r.employee.employeeCode,
        r.employee.fullName,
        r.siteLabel,
        r.employee.designation || '—',
        STATUS_LABEL[r.status],
        r.remarks,
      ]),
    ]
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `yokohama-attendance-${selectedDate}.csv`
    link.click()
    URL.revokeObjectURL(url)
    notify({
      tone: 'success',
      title: 'Attendance summary exported',
      description: `Downloaded CSV for ${selectedDate} (${employeeAttendanceRows.length} employees).`,
    })
  }

  return (
    <div className="min-w-0">
      <div className="max-w-7xl mx-auto space-y-5">
        {/* Top Title + Breadcrumb + Export / Attendance Date Selector */}
        <ScrollReveal delay={0}>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="font-display text-2xl font-bold tracking-[-0.02em] text-ink">
                {roleTitle}
              </h1>
              <div className="mt-1 flex items-center gap-1.5 text-xs text-muted">
                <button
                  type="button"
                  onClick={() => navigate('/dashboard')}
                  className="hover:text-brand inline-flex items-center"
                  aria-label="Dashboard Home"
                >
                  <Home className="h-3.5 w-3.5 text-faint" aria-hidden />
                </button>
                <span>/</span>
                <span>Dashboard</span>
                <span>/</span>
                <span className="font-medium text-ink">Today&apos;s Attendance & Leave</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleExportSummary}
                className="focus-ring inline-flex h-9 items-center gap-1.5 rounded-xl border border-line bg-surface px-3 text-xs font-semibold text-ink shadow-sm transition-colors hover:bg-canvas"
              >
                <Download className="h-3.5 w-3.5 text-muted" aria-hidden />
                <span>Export Attendance</span>
              </button>
              <div className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-brand shrink-0" aria-hidden />
                <Select
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="h-9 w-auto min-w-[9.5rem] text-xs font-semibold shadow-sm"
                  aria-label="Select attendance date"
                  options={availableDates.map((d) => ({ value: d, label: `Date: ${d}` }))}
                />
              </div>
            </div>
          </div>
        </ScrollReveal>

        {/* Daily Workforce Attendance & Leave Banner */}
        <ScrollReveal delay={60}>
          <Card className="p-4 sm:p-5 transition-shadow duration-300 hover:shadow-lift">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="flex items-center gap-3.5 min-w-0">
                <button
                  type="button"
                  onClick={() => navigate('/hr/salary-status')}
                  className="shrink-0 rounded-full transition-transform hover:scale-105"
                  title="View Salary & Profile Status"
                >
                  <Avatar name={activeRole.userName} label={activeRole.avatarCode} size="lg" />
                </button>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-lg font-bold text-ink truncate">
                      Welcome Back, {activeRole.userName}
                    </h2>
                    <Badge tone={activeRole.tone} dot>
                      {activeRole.name}
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs sm:text-sm text-muted">
                    On <strong className="text-ink">{selectedDate}</strong>:{' '}
                    <button
                      type="button"
                      onClick={() => setAttFilterStatus('present')}
                      className="font-semibold text-sage underline decoration-sage/40 underline-offset-2"
                    >
                      {attendanceStats.presentCount} of {attendanceStats.total} Employees Present
                    </button>{' '}
                    ·{' '}
                    <button
                      type="button"
                      onClick={() => setAttFilterStatus('leave')}
                      className="font-semibold text-brand underline decoration-brand/40 underline-offset-2"
                    >
                      {attendanceStats.leaveCount} On Leave ({leaveNamesPreview})
                    </button>{' '}
                    ·{' '}
                    <button
                      type="button"
                      onClick={() => setAttFilterStatus('absent')}
                      className="font-semibold text-danger underline decoration-danger/40 underline-offset-2"
                    >
                      {attendanceStats.absentCount} Absent
                    </button>
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                {canMarkAttendance && (
                  <button
                    type="button"
                    onClick={() => setMarkOpen(true)}
                    className="focus-ring inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#1B2E3C] px-4 text-xs font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#13222d]"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden />
                    <span>Mark Attendance / Leave</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => navigate('/hr/attendance')}
                  className="focus-ring inline-flex h-10 items-center gap-1.5 rounded-xl bg-brand px-4 text-xs font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-brand-deep"
                >
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                  <span>Full Attendance Log</span>
                </button>
              </div>
            </div>
          </Card>
        </ScrollReveal>

        {/* Middle Split Row: 8 KPI Cards (left 8 cols) + Site-Wise Attendance Chart (right 4 cols) */}
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          {/* 2x4 Clickable KPI Grid */}
          <div className="xl:col-span-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {kpiCards.map((kpi, idx) => {
              const Icon = kpi.icon
              return (
                <ScrollReveal key={kpi.id} delay={80 + idx * 40} direction="scale" className="h-full">
                  <Card
                    onClick={kpi.onClick}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        kpi.onClick()
                      }
                    }}
                    className="group h-full p-4 flex flex-col justify-between gap-3 cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-lift hover:border-brand/40 focus-ring"
                  >
                    <div className="space-y-2.5">
                      <div
                        className={`inline-flex h-10 w-10 items-center justify-center rounded-full text-white shadow-sm transition-transform duration-300 group-hover:scale-110 ${kpi.iconBg}`}
                      >
                        <Icon className="h-[18px] w-[18px]" aria-hidden />
                      </div>
                      <div>
                        <p className="text-xs font-medium text-muted truncate">{kpi.label}</p>
                        <div className="mt-1 flex flex-wrap items-baseline gap-1.5">
                          <span className="font-display text-lg font-bold text-ink">{kpi.value}</span>
                          <span
                            className={`inline-flex items-center gap-0.5 text-[11px] font-semibold truncate max-w-[7rem] ${
                              kpi.trendUp ? 'text-sage' : 'text-danger'
                            }`}
                          >
                            {kpi.trendUp ? (
                              <TrendingUp className="h-3 w-3 shrink-0" aria-hidden />
                            ) : (
                              <TrendingDown className="h-3 w-3 shrink-0" aria-hidden />
                            )}
                            <span className="truncate">{kpi.trend}</span>
                          </span>
                        </div>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-muted underline-offset-2 group-hover:text-brand group-hover:underline w-fit transition-colors">
                      <span>{kpi.linkLabel}</span>
                      <ArrowUpRight className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
                    </span>
                  </Card>
                </ScrollReveal>
              )
            })}
          </div>

          {/* Site-Wise Live Attendance Bar Chart */}
          <ScrollReveal delay={160} direction="right" className="xl:col-span-4 h-full">
            <Card className="h-full p-5 flex flex-col justify-between">
              <div ref={barsRef}>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <h3 className="font-display text-base font-bold text-ink">Attendance By Site</h3>
                  <button
                    type="button"
                    onClick={() => setSiteChartMode((m) => (m === 'count' ? 'percent' : 'count'))}
                    className="inline-flex items-center gap-1 rounded-lg border border-line bg-canvas px-2.5 py-1 text-[11px] font-semibold text-ink hover:border-brand/50 transition-colors"
                    title="Toggle between Present Count and Attendance %"
                  >
                    <Calendar className="h-3 w-3 text-brand" aria-hidden />
                    <span>{siteChartMode === 'count' ? 'Present Count' : 'Rate %'}</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {siteBars.map((bar, idx) => (
                    <button
                      key={bar.id}
                      type="button"
                      onClick={() => {
                        setAttFilterSite(bar.id)
                        notify({
                          tone: 'info',
                          title: bar.fullName,
                          description: `${bar.present}/${bar.total} attending · ${bar.leave} on leave`,
                        })
                      }}
                      className="w-full grid grid-cols-12 items-center gap-2 text-xs rounded-lg py-0.5 hover:bg-canvas/70 transition-colors text-left group"
                      title={`${bar.fullName}: ${bar.present}/${bar.total} present, ${bar.leave} on leave`}
                    >
                      <span className="col-span-4 text-right font-medium text-muted truncate pr-1 group-hover:text-ink transition-colors">
                        {bar.label}
                      </span>
                      <div className="col-span-8 flex items-center gap-2">
                        <div className="h-3.5 flex-1 rounded-full bg-canvas overflow-hidden">
                          <div
                            className="h-full rounded-full bg-brand transition-all duration-700 ease-out"
                            style={{
                              width: barsAnimated ? `${bar.barWidth}%` : '0%',
                              transitionDelay: `${idx * 70}ms`,
                            }}
                          />
                        </div>
                        <span className="text-[10px] font-semibold text-ink w-10 text-right shrink-0">
                          {siteChartMode === 'percent' ? `${bar.percent}%` : `${bar.present}/${bar.total}`}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-line/70 flex items-center justify-between gap-2 text-xs text-muted">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-sage shrink-0 animate-pulse" aria-hidden />
                  <span>
                    <strong className="text-ink">{attendanceStats.presentCount}</strong> attending across{' '}
                    <strong className="text-ink">{sitesList.length}</strong> sites
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setAttFilterSite('all')
                    setAttFilterStatus('all')
                    setRosterSearch('')
                  }}
                  className="font-semibold text-brand hover:underline shrink-0"
                >
                  Reset Filter
                </button>
              </div>
            </Card>
          </ScrollReveal>
        </div>

        {/* Bottom 3-Column Row: Who is On Leave, Attendance Gauge, All Employees Today Roster */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {/* Card 1: Leave & Absence Tracker (Who is on Leave) */}
          <ScrollReveal delay={60} className="h-full">
            <Card className="h-full p-5 flex flex-col justify-between gap-4 transition-shadow duration-300 hover:shadow-lift">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-base font-bold text-ink">Who is On Leave Today</h3>
                  <Badge tone="gold" dot>
                    {selectedDate}
                  </Badge>
                </div>

                <div className="flex items-baseline justify-between">
                  <span className="text-xs font-medium text-muted">Total Employees Tracked</span>
                  <span className="font-display text-xl font-bold text-ink">{attendanceStats.total}</span>
                </div>

                {/* Live Stacked Bar */}
                <div className="flex h-3 w-full overflow-hidden rounded-full bg-canvas gap-0.5">
                  <div
                    className="h-full bg-[#16A34A] transition-all duration-700"
                    style={{ width: `${attendanceStats.presentPct}%` }}
                    title={`Present: ${attendanceStats.presentCount}`}
                  />
                  <div
                    className="h-full bg-[#F59E0B] transition-all duration-700"
                    style={{ width: `${attendanceStats.leavePct}%` }}
                    title={`On Leave: ${attendanceStats.leaveCount}`}
                  />
                  <div
                    className="h-full bg-[#2563EB] transition-all duration-700"
                    style={{ width: `${attendanceStats.halfLatePct}%` }}
                    title={`Half-Day / Late: ${attendanceStats.halfLateCount}`}
                  />
                  <div
                    className="h-full bg-[#EF4444] transition-all duration-700"
                    style={{ width: `${attendanceStats.absentPct}%` }}
                    title={`Absent: ${attendanceStats.absentCount}`}
                  />
                </div>

                {/* 2x2 Live Counts */}
                <div className="grid grid-cols-2 border border-line rounded-xl overflow-hidden divide-x divide-y divide-line">
                  <button
                    type="button"
                    onClick={() => setAttFilterStatus('present')}
                    className="p-3 bg-surface text-left transition-colors hover:bg-canvas/70"
                  >
                    <div className="flex items-center gap-1.5 text-[11px] text-muted">
                      <span className="h-2 w-2 rounded-sm bg-[#16A34A]" />
                      <span>Present ({attendanceStats.presentPct}%)</span>
                    </div>
                    <p className="mt-1 font-display text-xl font-bold text-sage">{attendanceStats.presentCount}</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAttFilterStatus('leave')}
                    className="p-3 bg-surface text-left transition-colors hover:bg-canvas/70"
                  >
                    <div className="flex items-center gap-1.5 text-[11px] text-muted">
                      <span className="h-2 w-2 rounded-sm bg-[#F59E0B]" />
                      <span>On Leave ({attendanceStats.leavePct}%)</span>
                    </div>
                    <p className="mt-1 font-display text-xl font-bold text-gold">{attendanceStats.leaveCount}</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAttFilterStatus('absent')}
                    className="p-3 bg-surface text-left transition-colors hover:bg-canvas/70"
                  >
                    <div className="flex items-center gap-1.5 text-[11px] text-muted">
                      <span className="h-2 w-2 rounded-sm bg-[#EF4444]" />
                      <span>Absent ({attendanceStats.absentPct}%)</span>
                    </div>
                    <p className="mt-1 font-display text-xl font-bold text-danger">{attendanceStats.absentCount}</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAttFilterStatus('all')}
                    className="p-3 bg-surface text-left transition-colors hover:bg-canvas/70"
                  >
                    <div className="flex items-center gap-1.5 text-[11px] text-muted">
                      <span className="h-2 w-2 rounded-sm bg-[#2563EB]" />
                      <span>Half-Day / Late</span>
                    </div>
                    <p className="mt-1 font-display text-xl font-bold text-ink">{attendanceStats.halfLateCount}</p>
                  </button>
                </div>

                {/* Who is On Leave / Away Today */}
                <div>
                  <p className="text-xs font-semibold text-ink mb-2">
                    On Leave / Away List ({attendanceStats.awayList.length})
                  </p>
                  {attendanceStats.awayList.length === 0 ? (
                    <div className="rounded-xl border border-sage/30 bg-sage/10 p-3 flex items-center gap-2 text-xs text-sage font-medium">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      <span>100% attendance — nobody is on leave or absent!</span>
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-40 overflow-y-auto">
                      {attendanceStats.awayList.map((row) => (
                        <div
                          key={row.employee.id}
                          className="flex items-center justify-between gap-2 rounded-xl border border-brand/30 bg-brand-soft/45 p-2.5"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <Avatar name={row.employee.fullName} size="sm" />
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-ink truncate">
                                {row.employee.fullName} ({row.employee.employeeCode})
                              </p>
                              <p className="text-[11px] text-muted truncate">
                                {row.siteLabel} · {row.remarks}
                              </p>
                            </div>
                          </div>
                          <Badge tone={row.status === 'leave' ? 'gold' : 'danger'}>
                            {STATUS_LABEL[row.status]}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate('/hr/attendance')}
                className="w-full rounded-xl border border-line bg-canvas/60 py-2 text-xs font-semibold text-ink transition-colors hover:bg-canvas"
              >
                Open Full Leave & Attendance Log
              </button>
            </Card>
          </ScrollReveal>

          {/* Card 2: Attendance Overview Semi-Circle Gauge */}
          <ScrollReveal delay={140} className="h-full">
            <Card className="h-full p-5 flex flex-col justify-between gap-4 transition-shadow duration-300 hover:shadow-lift">
              <div className="space-y-3" ref={gaugeRef}>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-base font-bold text-ink">Attendance Overview</h3>
                  <Badge tone="sage" dot>
                    {attendanceStats.attendedPercent}% Attending
                  </Badge>
                </div>

                {/* Live Semi-Circle Arc Gauge */}
                <button
                  type="button"
                  onClick={() => navigate('/hr/attendance')}
                  className="relative mx-auto block w-full max-w-[250px] pt-2 cursor-pointer transition-transform duration-300 hover:scale-[1.03]"
                  title="Click to open Attendance module"
                >
                  <svg viewBox="0 0 260 140" className="w-full overflow-visible" aria-hidden>
                    <path
                      d="M 25 130 A 105 105 0 0 1 130 25"
                      fill="none"
                      stroke="#16A34A"
                      strokeWidth="26"
                      strokeLinecap="round"
                      pathLength={100}
                      strokeDasharray={100}
                      strokeDashoffset={gaugeAnimated ? 0 : 100}
                      style={{ transition: 'stroke-dashoffset 700ms cubic-bezier(0.22, 1, 0.36, 1) 100ms' }}
                    />
                    <path
                      d="M 144 26 A 105 105 0 0 1 198 52"
                      fill="none"
                      stroke="#1B4353"
                      strokeWidth="26"
                      strokeLinecap="round"
                      pathLength={100}
                      strokeDasharray={100}
                      strokeDashoffset={gaugeAnimated ? 0 : 100}
                      style={{ transition: 'stroke-dashoffset 700ms cubic-bezier(0.22, 1, 0.36, 1) 240ms' }}
                    />
                    <path
                      d="M 208 64 A 105 105 0 0 1 230 100"
                      fill="none"
                      stroke="#F59E0B"
                      strokeWidth="26"
                      strokeLinecap="round"
                      pathLength={100}
                      strokeDasharray={100}
                      strokeDashoffset={gaugeAnimated ? 0 : 100}
                      style={{ transition: 'stroke-dashoffset 700ms cubic-bezier(0.22, 1, 0.36, 1) 380ms' }}
                    />
                    <path
                      d="M 233 114 A 105 105 0 0 1 235 130"
                      fill="none"
                      stroke="#EF4444"
                      strokeWidth="26"
                      strokeLinecap="round"
                      pathLength={100}
                      strokeDasharray={100}
                      strokeDashoffset={gaugeAnimated ? 0 : 100}
                      style={{ transition: 'stroke-dashoffset 700ms cubic-bezier(0.22, 1, 0.36, 1) 520ms' }}
                    />
                  </svg>
                  <div className="absolute inset-x-0 bottom-2 text-center">
                    <p className="text-xs text-muted">Attending Today</p>
                    <p className="font-display text-2xl font-bold text-ink">
                      {attendanceStats.presentCount}/{attendanceStats.total}
                    </p>
                  </div>
                </button>

                {/* Live Status Breakdown */}
                <div className="space-y-1 pt-2">
                  <p className="text-xs font-semibold text-ink mb-1">Breakdown ({selectedDate})</p>
                  {[
                    {
                      label: 'Present (Attending)',
                      value: `${attendanceStats.presentCount} (${attendanceStats.presentPct}%)`,
                      color: '#16A34A',
                      filter: 'present' as const,
                    },
                    {
                      label: 'On Leave',
                      value: `${attendanceStats.leaveCount} (${attendanceStats.leavePct}%)`,
                      color: '#F59E0B',
                      filter: 'leave' as const,
                    },
                    {
                      label: 'Half-Day / Late',
                      value: `${attendanceStats.halfLateCount} (${attendanceStats.halfLatePct}%)`,
                      color: '#1B4353',
                      filter: 'absent' as const,
                    },
                    {
                      label: 'Absent',
                      value: `${attendanceStats.absentCount} (${attendanceStats.absentPct}%)`,
                      color: '#EF4444',
                      filter: 'absent' as const,
                    },
                  ].map((row) => (
                    <button
                      key={row.label}
                      type="button"
                      onClick={() => setAttFilterStatus(row.filter)}
                      className="w-full flex items-center justify-between text-xs rounded-lg px-2 py-1 hover:bg-canvas transition-colors"
                    >
                      <span className="flex items-center gap-2 text-muted">
                        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: row.color }} />
                        {row.label}
                      </span>
                      <span className="font-semibold text-ink">{row.value}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-line/70 text-xs">
                <span className="text-muted">Click any status to filter roster</span>
                <button
                  type="button"
                  onClick={() => navigate('/hr/attendance')}
                  className="font-semibold text-brand hover:underline"
                >
                  View Details
                </button>
              </div>
            </Card>
          </ScrollReveal>

          {/* Card 3: Live All-Employee Today Roster (Present / On Leave / Absent) */}
          <ScrollReveal delay={220} className="h-full">
            <Card className="h-full p-5 flex flex-col justify-between gap-4 transition-shadow duration-300 hover:shadow-lift">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-base font-bold text-ink">All Employees Today</h3>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <Select
                      value={attFilterSite}
                      onChange={(e) => setAttFilterSite(e.target.value)}
                      className="h-8 w-[6.8rem] px-2 text-[11px] font-medium bg-canvas rounded-lg"
                      aria-label="Filter roster by site"
                    >
                      <option value="all">All Sites</option>
                      {sitesList.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name.split('·')[0].trim()}
                        </option>
                      ))}
                    </Select>
                    <Select
                      value={attFilterStatus}
                      onChange={(e) => setAttFilterStatus(e.target.value as 'all' | 'present' | 'leave' | 'absent')}
                      className="h-8 w-[5.8rem] px-2 text-[11px] font-medium bg-canvas rounded-lg"
                      aria-label="Filter roster by status"
                    >
                      <option value="all">All</option>
                      <option value="present">Present</option>
                      <option value="leave">On Leave</option>
                      <option value="absent">Absent</option>
                    </Select>
                  </div>
                </div>

                {/* Quick search inside Today's Roster */}
                <div className="relative">
                  <Search className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-faint" />
                  <input
                    type="search"
                    value={rosterSearch}
                    onChange={(e) => setRosterSearch(e.target.value)}
                    placeholder="Check employee present / leave..."
                    className="h-8 w-full rounded-lg border border-line bg-canvas pl-8 pr-3 text-xs text-ink placeholder-faint/70 focus:outline-none focus:border-brand/60"
                  />
                </div>

                <div className="space-y-2 max-h-[265px] overflow-y-auto pr-0.5">
                  {filteredAttendanceLog.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-line p-6 text-center text-xs text-muted">
                      No employees match this filter.
                    </div>
                  ) : (
                    filteredAttendanceLog.map((row) => {
                      const isExpanded = expandedEmpId === row.employee.id
                      const isPresent = row.status === 'present'
                      const isLeave = row.status === 'leave'
                      return (
                        <div
                          key={row.employee.id}
                          className="rounded-xl border border-line bg-surface transition-colors hover:border-brand/40"
                        >
                          <button
                            type="button"
                            onClick={() => setExpandedEmpId(isExpanded ? null : row.employee.id)}
                            className="w-full p-2.5 flex items-center justify-between gap-2 text-left"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <Avatar name={row.employee.fullName} size="sm" />
                              <div className="min-w-0">
                                <p className="text-xs font-semibold text-ink truncate">
                                  {row.employee.fullName}
                                </p>
                                <p className="text-[11px] text-muted truncate">
                                  {row.employee.employeeCode} · {row.siteLabel}
                                </p>
                              </div>
                            </div>
                            <span
                              className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold shrink-0 ${
                                isPresent
                                  ? 'bg-sage/15 text-sage'
                                  : isLeave
                                    ? 'bg-gold/15 text-gold'
                                    : 'bg-danger/15 text-danger'
                              }`}
                            >
                              <Clock className="h-3 w-3" aria-hidden />
                              {STATUS_LABEL[row.status]}
                            </span>
                          </button>

                          {isExpanded && (
                            <div className="mx-2.5 mb-2.5 rounded-lg bg-canvas/70 px-2.5 py-2 text-[11px] space-y-1">
                              <div className="flex justify-between gap-2">
                                <span className="text-faint">Designation:</span>
                                <span className="font-semibold text-ink truncate">{row.employee.designation || 'Staff'}</span>
                              </div>
                              <div className="flex justify-between gap-2">
                                <span className="text-faint">Note:</span>
                                <span className="font-medium text-ink truncate">{row.remarks}</span>
                              </div>
                            </div>
                          )}
                        </div>
                      )
                    })
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2">
                {canMarkAttendance && (
                  <button
                    type="button"
                    onClick={() => setMarkOpen(true)}
                    className="flex-1 rounded-xl bg-brand py-2 text-xs font-semibold text-white transition-colors hover:bg-brand-deep"
                  >
                    + Mark / Update
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => navigate('/hr/attendance')}
                  className="flex-1 rounded-xl border border-line bg-canvas/60 py-2 text-xs font-semibold text-ink transition-colors hover:bg-canvas"
                >
                  Full Log
                </button>
              </div>
            </Card>
          </ScrollReveal>
        </div>

        {/* Accounting & Statutory Compliance Strip for Management/Accounts */}
        {activeRole.id === 'management-accounts' && (
          <ScrollReveal delay={100}>
            <Card
              onClick={() => navigate('/accounting')}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  navigate('/accounting')
                }
              }}
              className="p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between cursor-pointer hover:border-brand/40 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lift"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-soft text-brand">
                  <FolderCheck className="h-5 w-5" aria-hidden />
                </span>
                <div>
                  <p className="text-sm font-semibold text-ink">
                    Accounting & Statutory Compliance Ready
                  </p>
                  <p className="text-xs text-muted">
                    {invoiceList.length} invoices · {complianceList.filter((d) => d.status !== 'valid').length} compliance docs need renewal
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface px-3 py-2 text-xs font-semibold text-ink">
                <span>Open Accounting</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
              </span>
            </Card>
          </ScrollReveal>
        )}
      </div>

      {/* Quick Mark Attendance / Leave Modal */}
      <Modal
        open={markOpen}
        onClose={() => setMarkOpen(false)}
        title="Mark Employee Attendance / Leave"
        description="Update an employee's Present, On Leave, Absent or Half-Day status — the dashboard updates immediately."
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setMarkOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleSaveAttendance} disabled={!markEmpId}>
              Save Status
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <div>
            <label className="text-xs font-medium text-ink mb-1 block">Employee *</label>
            <Select
              value={markEmpId}
              onChange={(e) => setMarkEmpId(e.target.value)}
              options={employeesList.map((emp) => ({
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
                <option value="present">Present (Attending)</option>
                <option value="leave">On Leave</option>
                <option value="absent">Absent</option>
                <option value="half-day">Half-Day</option>
                <option value="late">Late</option>
              </Select>
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-ink mb-1 block">Remarks / Leave Reason</label>
            <Input
              placeholder="e.g. Approved medical leave, Shift A..."
              value={markRemarks}
              onChange={(e) => setMarkRemarks(e.target.value)}
            />
          </div>
        </div>
      </Modal>
    </div>
  )
}
