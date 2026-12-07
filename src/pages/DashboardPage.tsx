import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowUpRight,
  Briefcase,
  Building2,
  Calendar,
  CalendarCheck2,
  CalendarClock,
  CalendarOff,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  Clock,
  Download,
  FileText,
  FolderCheck,
  HandCoins,
  Home,
  IndianRupee,
  Landmark,
  LogIn,
  LogOut,
  MapPin,
  Plus,
  Receipt,
  Search,
  ShieldAlert,
  Sparkles,
  TrendingDown,
  TrendingUp,
  UserCheck,
  UserPlus,
  UserX,
  Users,
  Wallet,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { canAccessPath } from '../data/roles'
import type { ComplianceDocRecord, GstRecord, InvoiceRecord, PfEsicRecord } from '../data/seedDemoWorkspace'
import { useHRDashboard } from '../hooks/useHRDashboard'
import { evaluateAttendanceTiming, generateHrInsights, SHIFTS } from '../lib/hrEngine'
import { getRoleVisualMeta } from '../lib/roleMeta'
import { getLabels } from '../lib/i18n'
import { readJson, writeJson } from '../lib/storage'
import type {
  AdvanceSalaryEntry,
  Attendance,
  AttendanceStatus,
  Candidate,
  Employee,
  EmployeeQuery,
  FollowUp,
  JobRequirement,
  LeaveRequest,
  PayrollCycle,
  Referral,
  ShiftId,
  ShortlistedCandidate,
  WorkSite,
} from '../types'
import { HrGreetingIllustration } from '../components/hr/HrGreetingIllustration'
import { Avatar } from '../components/ui/Avatar'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { Modal } from '../components/ui/Modal'
import {
  CountUpValue,
  ScrollParallax,
  ScrollReveal,
} from '../components/ui/ScrollReveal'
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
  const { activeRole, notify, isMobileShell, setLeaveModalOpen, addQuickEntry, dashboard, language } = useApp()
  const labels = getLabels(language)
  const navigate = useNavigate()
  const dashboardData = useHRDashboard()
  const { hr } = dashboardData

  // Live LocalStorage workspace data (memoized so filters/scroll never re-parse JSON)
  const employeesList = useMemo(
    () => readJson<Employee[]>('hr.employees', [], (v): v is Employee[] => Array.isArray(v)) || [],
    [],
  )
  const sitesList = useMemo(
    () => readJson<WorkSite[]>('hr.sites', [], (v): v is WorkSite[] => Array.isArray(v)) || [],
    [],
  )
  const [attendanceList, setAttendanceList] = useState<Attendance[]>(
    () => readJson<Attendance[]>('hr.attendance', [], (v): v is Attendance[] => Array.isArray(v)) || [],
  )
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>(
    () => readJson<LeaveRequest[]>('hr.leaveRequests', [], (v): v is LeaveRequest[] => Array.isArray(v)) || [],
  )
  const payrollCycles = useMemo(
    () => readJson<PayrollCycle[]>('hr.payrollCycles', [], (v): v is PayrollCycle[] => Array.isArray(v)) || [],
    [],
  )
  const advanceList = useMemo(
    () => readJson<AdvanceSalaryEntry[]>('hr.advanceRequests', [], (v): v is AdvanceSalaryEntry[] => Array.isArray(v)) || [],
    [],
  )
  const queryList = useMemo(
    () => readJson<EmployeeQuery[]>('hr.employeeQueries', [], (v): v is EmployeeQuery[] => Array.isArray(v)) || [],
    [],
  )
  const invoiceList = useMemo(
    () => readJson<InvoiceRecord[]>('accounting.invoices', [], (v): v is InvoiceRecord[] => Array.isArray(v)) || [],
    [],
  )
  const complianceList = useMemo(
    () => readJson<ComplianceDocRecord[]>('accounting.compliance', [], (v): v is ComplianceDocRecord[] => Array.isArray(v)) || [],
    [],
  )
  const gstList = useMemo(
    () => readJson<GstRecord[]>('accounting.gst', [], (v): v is GstRecord[] => Array.isArray(v)) || [],
    [],
  )
  const pfEsicList = useMemo(
    () => readJson<PfEsicRecord[]>('accounting.pfEsic', [], (v): v is PfEsicRecord[] => Array.isArray(v)) || [],
    [],
  )
  const candidatesList = useMemo(
    () => readJson<Candidate[]>('candidates', [], (v): v is Candidate[] => Array.isArray(v)) || [],
    [],
  )
  const jobRequirementsList = useMemo(
    () => readJson<JobRequirement[]>('job-requirements', [], (v): v is JobRequirement[] => Array.isArray(v)) || [],
    [],
  )
  const referralsList = useMemo(
    () => readJson<Referral[]>('referrals', [], (v): v is Referral[] => Array.isArray(v)) || [],
    [],
  )
  const followUpsList = useMemo(
    () => readJson<FollowUp[]>('follow-ups', [], (v): v is FollowUp[] => Array.isArray(v)) || [],
    [],
  )
  const shortlistedList = useMemo(
    () => readJson<ShortlistedCandidate[]>('shortlisted', [], (v): v is ShortlistedCandidate[] => Array.isArray(v)) || [],
    [],
  )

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

  // Quick Mark Attendance & Drilldown Modal state
  const [markOpen, setMarkOpen] = useState(false)
  const [leaveListOpen, setLeaveListOpen] = useState(false)
  const [drillSiteId, setDrillSiteId] = useState<string | null>(null)
  const [activeShift, setActiveShift] = useState<ShiftId>('general')
  const [markEmpId, setMarkEmpId] = useState(employeesList[0]?.id ?? '')
  const [markDate, setMarkDate] = useState(availableDates[0] ?? '2026-12-02')
  const [markStatus, setMarkStatus] = useState<AttendanceStatus>('present')
  const [markRemarks, setMarkRemarks] = useState('')

  // Sync live attendance & leave changes across workspace
  useEffect(() => {
    const syncAttendance = () => {
      const latest = readJson<Attendance[]>('hr.attendance', [], (v): v is Attendance[] => Array.isArray(v)) || []
      setAttendanceList(latest)
    }
    const syncLeaves = () => {
      const latest = readJson<LeaveRequest[]>('hr.leaveRequests', [], (v): v is LeaveRequest[] => Array.isArray(v)) || []
      setLeaveRequests(latest)
    }
    window.addEventListener('yokohama:attendance-updated', syncAttendance)
    window.addEventListener('yokohama:leave-updated', syncLeaves)
    return () => {
      window.removeEventListener('yokohama:attendance-updated', syncAttendance)
      window.removeEventListener('yokohama:leave-updated', syncLeaves)
    }
  }, [])

  // Scroll animation states
  const [barsAnimated, setBarsAnimated] = useState(false)
  const [gaugeAnimated, setGaugeAnimated] = useState(false)
  const [pulseAnimated, setPulseAnimated] = useState(false)
  const barsRef = useRef<HTMLDivElement>(null)
  const gaugeRef = useRef<HTMLDivElement>(null)
  const pulseRef = useRef<HTMLDivElement>(null)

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
    const stopPulse = observeOnce(pulseRef.current, () => setPulseAnimated(true))
    return () => {
      stopBars()
      stopGauge()
      stopPulse()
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

  const roleVisual = getRoleVisualMeta(activeRole.id)
  const RoleIcon = roleVisual.icon

  // Active user's shift record for live Punch-In / Punch-Out & role cards
  const selfEmployee = useMemo(
    () => employeesList.find((e) => e.employeeCode === activeRole.profile.employeeCode) ?? employeesList[0],
    [employeesList, activeRole.profile.employeeCode],
  )
  const selfTodayRecord = useMemo(
    () =>
      selfEmployee
        ? attendanceList.find(
            (a) =>
              (a.employeeId === selfEmployee.id || a.employeeCode === selfEmployee.employeeCode) &&
              a.date === selectedDate,
          )
        : undefined,
    [attendanceList, selfEmployee, selectedDate],
  )

  const roleTitle =
    activeRole.id === 'management-accounts' ? 'Admin & Accounts Dashboard' : `${activeRole.name} Dashboard`

  const leaveNamesPreview =
    attendanceStats.leaveList.length > 0
      ? attendanceStats.leaveList.map((r) => r.employee.fullName).join(', ')
      : 'None'

  // Role-scoped metrics computed from persisted workspace stores
  const supervisorSite = useMemo(() => {
    const profileSiteKey = activeRole.profile.workSite.split('·')[0].trim().toLowerCase()
    return (
      sitesList.find(
        (s) =>
          s.name.toLowerCase().includes(profileSiteKey) ||
          s.id.toLowerCase().includes(profileSiteKey),
      ) ?? sitesList[0]
    )
  }, [sitesList, activeRole.profile.workSite])

  const supervisorTeamStats = useMemo(() => {
    const rows = supervisorSite
      ? employeeAttendanceRows.filter((r) => r.employee.workSite === supervisorSite.id)
      : employeeAttendanceRows
    const total = rows.length
    const present = rows.filter((r) => r.status === 'present').length
    const leave = rows.filter((r) => r.status === 'leave').length
    const absent = rows.filter((r) => r.status === 'absent').length
    const halfLate = rows.filter((r) => r.status === 'half-day' || r.status === 'late').length
    const rate = total > 0 ? Math.round(((present + halfLate * 0.5) / total) * 100) : 0
    return { rows, total, present, leave, absent, halfLate, rate }
  }, [employeeAttendanceRows, supervisorSite])

  const empMyAdvances = useMemo(
    () => advanceList.filter((a) => a.employeeCode === activeRole.profile.employeeCode),
    [advanceList, activeRole.profile.employeeCode],
  )
  const empMyQueries = useMemo(
    () => queryList.filter((q) => q.employeeCode === activeRole.profile.employeeCode),
    [queryList, activeRole.profile.employeeCode],
  )
  const empMyLeaves = useMemo(
    () => leaveRequests.filter((l) => l.employeeCode === activeRole.profile.employeeCode),
    [leaveRequests, activeRole.profile.employeeCode],
  )
  const pendingLeavesCount = leaveRequests.filter((l) => l.status === 'pending').length

  const recruitmentStats = useMemo(() => {
    const totalCandidates = candidatesList.length
    const openJobs = jobRequirementsList.filter((j) => j.status === 'open').length
    const totalJobs = jobRequirementsList.length
    const shortlisted = shortlistedList.length
    const scheduledInterviews = shortlistedList.filter((s) => s.interviewStatus === 'scheduled').length
    const pendingFollowUps = followUpsList.filter(
      (f) => f.callStatus === 'not-contacted' || f.callStatus === 'interested',
    ).length
    const referrals = referralsList.length
    const shortlistRate = totalCandidates > 0 ? Math.round((shortlisted / totalCandidates) * 100) : 0
    return {
      totalCandidates,
      openJobs,
      totalJobs,
      shortlisted,
      scheduledInterviews,
      pendingFollowUps,
      referrals,
      shortlistRate,
    }
  }, [candidatesList, jobRequirementsList, shortlistedList, followUpsList, referralsList])

  const accountingStats = useMemo(() => {
    const pendingInvoices = invoiceList.filter((i) => i.status !== 'paid')
    const pendingAmount = pendingInvoices.reduce((sum, i) => sum + (i.amount || 0), 0)
    const dueGst = gstList.filter((g) => g.status !== 'filed').length
    const pendingPf = pfEsicList.filter((p) => p.status !== 'filed').length
    const complianceAlerts = complianceList.filter((c) => c.status !== 'valid').length
    return {
      pendingInvoicesCount: pendingInvoices.length,
      totalInvoicesCount: invoiceList.length,
      pendingAmount,
      dueGst,
      pendingPf,
      complianceAlerts,
      totalCompliance: complianceList.length,
    }
  }, [invoiceList, gstList, pfEsicList, complianceList])

  const orderedSiteBars = useMemo(() => {
    if (activeRole.id !== 'supervisor' || !supervisorSite) return siteBars
    return [...siteBars].sort((a, b) => (a.id === supervisorSite.id ? -1 : b.id === supervisorSite.id ? 1 : 0))
  }, [siteBars, activeRole.id, supervisorSite])

  // Role-adapted 8 Desktop KPI cards
  const baseCompanyKpiCards: KpiCardItem[] = [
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

  const kpiCards: KpiCardItem[] = (() => {
    if (activeRole.id === 'employee') {
      return [
        {
          id: 'emp-present',
          label: 'My Present Days',
          value: `${activeRole.attendance.presentDays}/${activeRole.attendance.workingDays}`,
          trend: `${activeRole.attendance.recordedPercent}% monthly`,
          trendUp: true,
          linkLabel: 'My Attendance',
          onClick: () => navigate('/hr/attendance'),
          iconBg: 'bg-[#16A34A]',
          icon: UserCheck,
        },
        {
          id: 'emp-salary',
          label: 'Net Salary Payable',
          value: `₹${activeRole.salary.netPayable.toLocaleString('en-IN')}`,
          trend: activeRole.salary.paymentStatus,
          trendUp: true,
          linkLabel: 'Salary Breakdown',
          onClick: () => navigate('/hr/salary-status'),
          iconBg: 'bg-[#F26522]',
          icon: IndianRupee,
        },
        {
          id: 'emp-leaves',
          label: 'Leave Applications',
          value: `${empMyLeaves.length}`,
          trend: `${activeRole.attendance.leaveDays} used this mo.`,
          trendUp: true,
          linkLabel: 'Apply Leave',
          onClick: () => setLeaveModalOpen(true),
          iconBg: 'bg-[#F59E0B]',
          icon: CalendarOff,
        },
        {
          id: 'emp-half',
          label: 'Half Days / Absent',
          value: `${activeRole.attendance.halfDays} / ${activeRole.attendance.absentDays}`,
          trend: activeRole.attendance.month,
          trendUp: activeRole.attendance.absentDays === 0,
          linkLabel: 'Attendance Log',
          onClick: () => navigate('/hr/attendance'),
          iconBg: 'bg-[#2563EB]',
          icon: Clock,
        },
        {
          id: 'emp-payslips',
          label: 'Monthly Payslips',
          value: '2 Ready',
          trend: activeRole.salary.payCycle,
          trendUp: true,
          linkLabel: 'Download Payslip',
          onClick: () => navigate('/hr/payslips'),
          iconBg: 'bg-[#0F766E]',
          icon: FileText,
        },
        {
          id: 'emp-advances',
          label: 'My Advance Requests',
          value: `${empMyAdvances.length}`,
          trend: `₹${activeRole.salary.advanceDeduction.toLocaleString('en-IN')}/mo EMI`,
          trendUp: true,
          linkLabel: 'Advance Salary',
          onClick: () => navigate('/support/advance-salary'),
          iconBg: 'bg-[#9333EA]',
          icon: HandCoins,
        },
        {
          id: 'emp-bank',
          label: 'Bank Verification',
          value: activeRole.bank.status,
          trend: activeRole.bank.bankName,
          trendUp: activeRole.bank.status === 'Verified',
          linkLabel: 'Bank Details',
          onClick: () => navigate('/support/bank-details'),
          iconBg: 'bg-[#1B2E3C]',
          icon: Landmark,
        },
        {
          id: 'emp-queries',
          label: 'My HR Queries',
          value: `${empMyQueries.length}`,
          trend: `Supervisor: ${activeRole.profile.supervisor.split('(')[0].trim()}`,
          trendUp: empMyQueries.length === 0,
          linkLabel: 'Raise Query',
          onClick: () => navigate('/support/queries'),
          iconBg: 'bg-[#374151]',
          icon: Sparkles,
        },
      ]
    }
    if (activeRole.id === 'supervisor') {
      const siteShort = supervisorSite?.name.split('·')[0].trim() ?? 'My Site'
      return [
        {
          id: 'sup-present',
          label: `${siteShort} Present`,
          value: `${supervisorTeamStats.present}/${supervisorTeamStats.total}`,
          trend: `${supervisorTeamStats.rate}% site rate`,
          trendUp: true,
          linkLabel: 'Inspect Site',
          onClick: () => supervisorSite && setDrillSiteId(supervisorSite.id),
          iconBg: 'bg-[#16A34A]',
          icon: ClipboardCheck,
        },
        ...baseCompanyKpiCards.slice(1, 5),
        {
          id: 'sup-pending-leaves',
          label: 'Pending Leave Approvals',
          value: `${pendingLeavesCount}`,
          trend: 'Awaiting review',
          trendUp: pendingLeavesCount === 0,
          linkLabel: 'Review Leaves',
          onClick: () => setLeaveListOpen(true),
          iconBg: 'bg-[#1B2E3C]',
          icon: CalendarCheck2,
        },
        baseCompanyKpiCards[6],
        {
          id: 'sup-jobs',
          label: 'Open Site Roles',
          value: `${recruitmentStats.openJobs}`,
          trend: `${recruitmentStats.totalCandidates} candidates`,
          trendUp: true,
          linkLabel: 'Job Requirements',
          onClick: () => navigate('/recruitment/job-requirements'),
          iconBg: 'bg-[#0F766E]',
          icon: Briefcase,
        },
      ]
    }
    if (activeRole.id === 'recruitment-staff') {
      return [
        {
          id: 'rec-cand',
          label: 'Total Candidates',
          value: `${recruitmentStats.totalCandidates}`,
          trend: `${recruitmentStats.shortlistRate}% shortlisted`,
          trendUp: true,
          linkLabel: 'Candidate Pool',
          onClick: () => navigate('/recruitment/candidates'),
          iconBg: 'bg-[#7C3AED]',
          icon: Users,
        },
        {
          id: 'rec-jobs',
          label: 'Open Job Roles',
          value: `${recruitmentStats.openJobs}/${recruitmentStats.totalJobs}`,
          trend: 'Active requisitions',
          trendUp: true,
          linkLabel: 'Job Requirements',
          onClick: () => navigate('/recruitment/job-requirements'),
          iconBg: 'bg-[#F26522]',
          icon: Briefcase,
        },
        {
          id: 'rec-short',
          label: 'Shortlisted & Interviews',
          value: `${recruitmentStats.shortlisted}`,
          trend: `${recruitmentStats.scheduledInterviews} scheduled`,
          trendUp: true,
          linkLabel: 'Interview Board',
          onClick: () => navigate('/recruitment/shortlisted'),
          iconBg: 'bg-[#16A34A]',
          icon: UserCheck,
        },
        {
          id: 'rec-follow',
          label: 'Pending Follow-Ups',
          value: `${recruitmentStats.pendingFollowUps}`,
          trend: `${followUpsList.length} total logs`,
          trendUp: recruitmentStats.pendingFollowUps === 0,
          linkLabel: 'Open Follow-Ups',
          onClick: () => navigate('/recruitment/follow-ups'),
          iconBg: 'bg-[#F59E0B]',
          icon: Clock,
        },
        {
          id: 'rec-ref',
          label: 'Employee Referrals',
          value: `${recruitmentStats.referrals}`,
          trend: 'Bonus pipeline',
          trendUp: true,
          linkLabel: 'View Referrals',
          onClick: () => navigate('/recruitment/referrals'),
          iconBg: 'bg-[#2563EB]',
          icon: UserPlus,
        },
        baseCompanyKpiCards[0],
        {
          id: 'rec-salary',
          label: 'My Net Salary',
          value: `₹${activeRole.salary.netPayable.toLocaleString('en-IN')}`,
          trend: activeRole.salary.paymentStatus,
          trendUp: true,
          linkLabel: 'Salary Status',
          onClick: () => navigate('/hr/salary-status'),
          iconBg: 'bg-[#1B2E3C]',
          icon: IndianRupee,
        },
        baseCompanyKpiCards[1],
      ]
    }
    if (activeRole.id === 'management-accounts') {
      return [
        ...baseCompanyKpiCards.slice(0, 4),
        {
          id: 'mgt-payroll',
          label: 'Payroll Cycle Progress',
          value: `${salaryProgress}%`,
          trend: activeCycleRecord ? `${activeCycleRecord.month} ${activeCycleRecord.year}` : 'Nov 2026',
          trendUp: salaryProgress >= 70,
          linkLabel: 'Run Payroll',
          onClick: () => navigate('/hr/payroll'),
          iconBg: 'bg-[#F26522]',
          icon: Wallet,
        },
        {
          id: 'mgt-inv',
          label: 'Client Billing Due',
          value: `${accountingStats.pendingInvoicesCount}/${accountingStats.totalInvoicesCount}`,
          trend: `₹${Math.round(accountingStats.pendingAmount / 1000)}k pending`,
          trendUp: accountingStats.pendingInvoicesCount === 0,
          linkLabel: 'Client Invoices',
          onClick: () => navigate('/accounting/invoices'),
          iconBg: 'bg-[#2563EB]',
          icon: Receipt,
        },
        {
          id: 'mgt-gst-pf',
          label: 'GST & PF/ESIC Due',
          value: `${accountingStats.dueGst} / ${accountingStats.pendingPf}`,
          trend: 'Statutory filings',
          trendUp: accountingStats.dueGst + accountingStats.pendingPf === 0,
          linkLabel: 'GST & PF Filings',
          onClick: () => navigate('/accounting/gst'),
          iconBg: 'bg-[#7C3AED]',
          icon: Landmark,
        },
        {
          id: 'mgt-comp',
          label: 'Compliance Alerts',
          value: `${accountingStats.complianceAlerts}/${accountingStats.totalCompliance}`,
          trend: accountingStats.complianceAlerts > 0 ? 'Renewal due' : 'All valid',
          trendUp: accountingStats.complianceAlerts === 0,
          linkLabel: 'Compliance Tracker',
          onClick: () => navigate('/accounting/compliance'),
          iconBg: 'bg-[#DC2626]',
          icon: ShieldAlert,
        },
      ]
    }
    return baseCompanyKpiCards
  })()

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

  const formattedSelectedDate = useMemo(() => {
    const parsed = new Date(`${selectedDate}T00:00:00`)
    if (Number.isNaN(parsed.getTime())) return selectedDate
    return parsed.toLocaleDateString('en-GB', {
      weekday: 'long',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
  }, [selectedDate])

  const shortSelectedDate = useMemo(() => {
    const parsed = new Date(`${selectedDate}T00:00:00`)
    if (Number.isNaN(parsed.getTime())) return selectedDate
    return parsed.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
    })
  }, [selectedDate])

  interface MobileHeroStat {
    id: string
    value: string | number
    label: string
    toneClass: string
    onClick: () => void
  }

  interface MobileOverviewCard {
    id: string
    title: string
    value: string
    sub: string
    subTone: string
    dotColor?: string
    iconBg: string
    icon: typeof Users
    onClick: () => void
  }

  const heroStats: MobileHeroStat[] = (() => {
    if (activeRole.id === 'employee') {
      return [
        {
          id: 'h-emp-pres',
          value: activeRole.attendance.presentDays,
          label: 'My Present',
          toneClass: 'text-sage',
          onClick: () => navigate('/hr/attendance'),
        },
        {
          id: 'h-emp-leave',
          value: activeRole.attendance.leaveDays,
          label: 'My Leaves',
          toneClass: 'text-brand',
          onClick: () => setLeaveModalOpen(true),
        },
        {
          id: 'h-emp-abs',
          value: activeRole.attendance.absentDays,
          label: 'Absent',
          toneClass: 'text-danger',
          onClick: () => navigate('/hr/attendance'),
        },
        {
          id: 'h-emp-rate',
          value: `${activeRole.attendance.recordedPercent}%`,
          label: 'Att. Rate',
          toneClass: 'text-sky',
          onClick: () => navigate('/hr/salary-status'),
        },
      ]
    }
    if (activeRole.id === 'supervisor') {
      return [
        {
          id: 'h-sup-pres',
          value: supervisorTeamStats.present,
          label: 'Site Present',
          toneClass: 'text-sage',
          onClick: () => supervisorSite && setDrillSiteId(supervisorSite.id),
        },
        {
          id: 'h-sup-leave',
          value: supervisorTeamStats.leave,
          label: 'Site Leave',
          toneClass: 'text-brand',
          onClick: () => setLeaveListOpen(true),
        },
        {
          id: 'h-sup-pend',
          value: pendingLeavesCount,
          label: 'Approvals',
          toneClass: 'text-danger',
          onClick: () => setLeaveListOpen(true),
        },
        {
          id: 'h-sup-rate',
          value: `${supervisorTeamStats.rate}%`,
          label: 'Site Rate',
          toneClass: 'text-sky',
          onClick: () => navigate('/hr/attendance'),
        },
      ]
    }
    if (activeRole.id === 'recruitment-staff') {
      return [
        {
          id: 'h-rec-cand',
          value: recruitmentStats.totalCandidates,
          label: 'Candidates',
          toneClass: 'text-sage',
          onClick: () => navigate('/recruitment/candidates'),
        },
        {
          id: 'h-rec-jobs',
          value: recruitmentStats.openJobs,
          label: 'Open Jobs',
          toneClass: 'text-brand',
          onClick: () => navigate('/recruitment/job-requirements'),
        },
        {
          id: 'h-rec-short',
          value: recruitmentStats.shortlisted,
          label: 'Shortlisted',
          toneClass: 'text-sky',
          onClick: () => navigate('/recruitment/shortlisted'),
        },
        {
          id: 'h-rec-follow',
          value: recruitmentStats.pendingFollowUps,
          label: 'Follow-Ups',
          toneClass: 'text-danger',
          onClick: () => navigate('/recruitment/follow-ups'),
        },
      ]
    }
    return [
      {
        id: 'h-present',
        value: attendanceStats.presentCount,
        label: 'Present',
        toneClass: 'text-sage',
        onClick: () => {
          setAttFilterStatus('present')
          document.getElementById('dash-analytics')?.scrollIntoView({ behavior: 'smooth' })
        },
      },
      {
        id: 'h-leave',
        value: attendanceStats.leaveCount,
        label: 'On Leave',
        toneClass: 'text-brand',
        onClick: () => setLeaveListOpen(true),
      },
      {
        id: 'h-absent',
        value: attendanceStats.absentCount,
        label: 'Absent',
        toneClass: 'text-danger',
        onClick: () => {
          setAttFilterStatus('absent')
          document.getElementById('dash-analytics')?.scrollIntoView({ behavior: 'smooth' })
        },
      },
      {
        id: 'h-half',
        value: attendanceStats.halfLateCount,
        label: 'Half Day',
        toneClass: 'text-sky',
        onClick: () => navigate('/hr/attendance'),
      },
    ]
  })()

  const defaultOverviewCards: MobileOverviewCard[] = [
    {
      id: 'm-present',
      title: 'Employees Present',
      value: `${attendanceStats.presentCount}/${attendanceStats.total}`,
      sub: `↑ ${attendanceStats.presentPct}%`,
      subTone: 'text-sage',
      iconBg: 'bg-[#16A34A]',
      icon: UserCheck,
      onClick: () => {
        setAttFilterStatus('present')
        document.getElementById('dash-analytics')?.scrollIntoView({ behavior: 'smooth' })
      },
    },
    {
      id: 'm-leave',
      title: 'On Leave Today',
      value: `${attendanceStats.leaveCount}`,
      sub: attendanceStats.leaveList[0]?.employee.fullName || 'None away',
      subTone: attendanceStats.leaveCount > 0 ? 'text-danger' : 'text-sage',
      dotColor: attendanceStats.leaveCount > 0 ? 'bg-danger' : 'bg-sage',
      iconBg: 'bg-[#F26522]',
      icon: CalendarOff,
      onClick: () => setLeaveListOpen(true),
    },
    {
      id: 'm-absent',
      title: 'Absent Today',
      value: `${attendanceStats.absentCount}`,
      sub: `${attendanceStats.absentPct}% Absent`,
      subTone: attendanceStats.absentCount === 0 ? 'text-sage' : 'text-danger',
      dotColor: attendanceStats.absentCount === 0 ? 'bg-sage' : 'bg-danger',
      iconBg: 'bg-[#EF4444]',
      icon: UserX,
      onClick: () => {
        setAttFilterStatus('absent')
        document.getElementById('dash-analytics')?.scrollIntoView({ behavior: 'smooth' })
      },
    },
    {
      id: 'm-rate',
      title: 'Attendance Rate',
      value: `${attendanceStats.attendedPercent}%`,
      sub: `↑ from ${shortSelectedDate}`,
      subTone: 'text-sage',
      iconBg: 'bg-[#2563EB]',
      icon: Clock,
      onClick: () => navigate('/hr/attendance'),
    },
    {
      id: 'm-total',
      title: 'Total Employees',
      value: `${attendanceStats.total}`,
      sub: `${sitesList.length} Work Sites`,
      subTone: 'text-sage',
      dotColor: 'bg-sage',
      iconBg: 'bg-[#7C3AED]',
      icon: Users,
      onClick: () => navigate(safePath('/hr/employees', '/hr/attendance')),
    },
    {
      id: 'm-half',
      title: 'Half-Day / Late',
      value: `${attendanceStats.halfLateCount}`,
      sub: `${attendanceStats.halfLatePct}% of team`,
      subTone: 'text-sage',
      dotColor: 'bg-sage',
      iconBg: 'bg-[#0F766E]',
      icon: Building2,
      onClick: () => navigate('/hr/attendance'),
    },
    {
      id: 'm-adv',
      title: 'Advance Requests',
      value: `${advanceList.length}`,
      sub: `${pendingAdvancesCount} Pending`,
      subTone: 'text-muted',
      iconBg: 'bg-[#9333EA]',
      icon: HandCoins,
      onClick: () => navigate(safePath('/support/advance-salary', '/hr/attendance')),
    },
    {
      id: 'm-pay',
      title: 'Payroll & Queries',
      value: `${salaryProgress}% / ${openQueriesCount}`,
      sub: activeCycleRecord ? `${activeCycleRecord.month} ${activeCycleRecord.year}` : 'Nov 2026',
      subTone: 'text-muted',
      iconBg: 'bg-[#D97706]',
      icon: Wallet,
      onClick: () => navigate(safePath('/hr/payroll', '/support/queries')),
    },
    {
      id: 'm-list',
      title: 'On Leave List',
      value: `${attendanceStats.awayList.length}`,
      sub: 'View List',
      subTone: 'text-sage',
      iconBg: 'bg-[#16A34A]',
      icon: CalendarCheck2,
      onClick: () => setLeaveListOpen(true),
    },
  ]

  const mobileOverviewCards: MobileOverviewCard[] = (() => {
    if (activeRole.id === 'employee') {
      const todayLabel = selfTodayRecord?.status ? STATUS_LABEL[selfTodayRecord.status] : 'Present'
      return [
        {
          id: 'me-today',
          title: "Today's Shift",
          value: todayLabel,
          sub: selfTodayRecord?.checkInTime ? `In ${selfTodayRecord.checkInTime}` : SHIFTS[activeShift].shortLabel,
          subTone: 'text-sage',
          dotColor: 'bg-sage',
          iconBg: 'bg-[#16A34A]',
          icon: UserCheck,
          onClick: () => navigate('/hr/attendance'),
        },
        {
          id: 'me-netpay',
          title: 'Net Payable',
          value: `₹${(activeRole.salary.netPayable / 1000).toFixed(1)}k`,
          sub: activeRole.salary.paymentStatus,
          subTone: 'text-sage',
          dotColor: 'bg-sage',
          iconBg: 'bg-[#F26522]',
          icon: IndianRupee,
          onClick: () => navigate('/hr/salary-status'),
        },
        {
          id: 'me-rate',
          title: 'Monthly Att.',
          value: `${activeRole.attendance.recordedPercent}%`,
          sub: `${activeRole.attendance.presentDays}/${activeRole.attendance.workingDays} Days`,
          subTone: 'text-sage',
          iconBg: 'bg-[#2563EB]',
          icon: Clock,
          onClick: () => navigate('/hr/attendance'),
        },
        {
          id: 'me-payslips',
          title: 'My Payslips',
          value: '2 Ready',
          sub: activeRole.salary.payCycle,
          subTone: 'text-muted',
          iconBg: 'bg-[#0F766E]',
          icon: FileText,
          onClick: () => navigate('/hr/payslips'),
        },
        {
          id: 'me-leave',
          title: 'My Leaves',
          value: `${empMyLeaves.length}`,
          sub: 'Apply Leave',
          subTone: 'text-brand',
          dotColor: 'bg-brand',
          iconBg: 'bg-[#D97706]',
          icon: CalendarOff,
          onClick: () => setLeaveModalOpen(true),
        },
        {
          id: 'me-adv',
          title: 'My Advances',
          value: `${empMyAdvances.length}`,
          sub: `₹${activeRole.salary.advanceDeduction}/mo EMI`,
          subTone: 'text-muted',
          iconBg: 'bg-[#9333EA]',
          icon: HandCoins,
          onClick: () => navigate('/support/advance-salary'),
        },
        {
          id: 'me-bank',
          title: 'Bank KYC',
          value: activeRole.bank.status,
          sub: activeRole.bank.bankName.split(' ')[0],
          subTone: activeRole.bank.status === 'Verified' ? 'text-sage' : 'text-gold',
          dotColor: activeRole.bank.status === 'Verified' ? 'bg-sage' : 'bg-gold',
          iconBg: 'bg-[#1B2E3C]',
          icon: Landmark,
          onClick: () => navigate('/support/bank-details'),
        },
        {
          id: 'me-query',
          title: 'HR Queries',
          value: `${empMyQueries.length}`,
          sub: 'Raise Support',
          subTone: 'text-muted',
          iconBg: 'bg-[#7C3AED]',
          icon: Sparkles,
          onClick: () => navigate('/support/queries'),
        },
        {
          id: 'me-site',
          title: 'Work Site',
          value: activeRole.profile.city,
          sub: activeRole.profile.workSite.split('·')[0].trim(),
          subTone: 'text-muted',
          iconBg: 'bg-[#16A34A]',
          icon: MapPin,
          onClick: () => navigate('/hr/salary-status'),
        },
      ]
    }
    if (activeRole.id === 'supervisor') {
      const siteShort = supervisorSite?.name.split('·')[0].trim() ?? 'My Site'
      return [
        {
          id: 'ms-present',
          title: `${siteShort} Team`,
          value: `${supervisorTeamStats.present}/${supervisorTeamStats.total}`,
          sub: `${supervisorTeamStats.rate}% Present`,
          subTone: 'text-sage',
          dotColor: 'bg-sage',
          iconBg: 'bg-[#16A34A]',
          icon: ClipboardCheck,
          onClick: () => supervisorSite && setDrillSiteId(supervisorSite.id),
        },
        defaultOverviewCards[1],
        {
          id: 'ms-leaves',
          title: 'Leave Requests',
          value: `${pendingLeavesCount}`,
          sub: 'Needs Approval',
          subTone: pendingLeavesCount > 0 ? 'text-brand' : 'text-sage',
          dotColor: pendingLeavesCount > 0 ? 'bg-brand' : 'bg-sage',
          iconBg: 'bg-[#F26522]',
          icon: CalendarCheck2,
          onClick: () => setLeaveListOpen(true),
        },
        defaultOverviewCards[3],
        defaultOverviewCards[4],
        defaultOverviewCards[5],
        defaultOverviewCards[6],
        {
          id: 'ms-queries',
          title: 'Site Queries',
          value: `${openQueriesCount}`,
          sub: 'Open Tickets',
          subTone: openQueriesCount > 0 ? 'text-brand' : 'text-sage',
          iconBg: 'bg-[#D97706]',
          icon: Sparkles,
          onClick: () => navigate('/support/queries'),
        },
        {
          id: 'ms-jobs',
          title: 'Open Site Jobs',
          value: `${recruitmentStats.openJobs}`,
          sub: 'Hiring Active',
          subTone: 'text-sage',
          iconBg: 'bg-[#0F766E]',
          icon: Briefcase,
          onClick: () => navigate('/recruitment/job-requirements'),
        },
      ]
    }
    if (activeRole.id === 'recruitment-staff') {
      return [
        {
          id: 'mr-cand',
          title: 'Candidates',
          value: `${recruitmentStats.totalCandidates}`,
          sub: 'Active Pool',
          subTone: 'text-sage',
          dotColor: 'bg-sage',
          iconBg: 'bg-[#7C3AED]',
          icon: Users,
          onClick: () => navigate('/recruitment/candidates'),
        },
        {
          id: 'mr-jobs',
          title: 'Open Jobs',
          value: `${recruitmentStats.openJobs}/${recruitmentStats.totalJobs}`,
          sub: 'Requirements',
          subTone: 'text-brand',
          dotColor: 'bg-brand',
          iconBg: 'bg-[#F26522]',
          icon: Briefcase,
          onClick: () => navigate('/recruitment/job-requirements'),
        },
        {
          id: 'mr-short',
          title: 'Shortlisted',
          value: `${recruitmentStats.shortlisted}`,
          sub: `${recruitmentStats.scheduledInterviews} Interviews`,
          subTone: 'text-sage',
          iconBg: 'bg-[#16A34A]',
          icon: UserCheck,
          onClick: () => navigate('/recruitment/shortlisted'),
        },
        {
          id: 'mr-follow',
          title: 'Follow-Ups',
          value: `${recruitmentStats.pendingFollowUps}`,
          sub: 'Pending Calls',
          subTone: recruitmentStats.pendingFollowUps > 0 ? 'text-danger' : 'text-sage',
          dotColor: recruitmentStats.pendingFollowUps > 0 ? 'bg-danger' : 'bg-sage',
          iconBg: 'bg-[#D97706]',
          icon: Clock,
          onClick: () => navigate('/recruitment/follow-ups'),
        },
        {
          id: 'mr-ref',
          title: 'Referrals',
          value: `${recruitmentStats.referrals}`,
          sub: 'Staff Referred',
          subTone: 'text-muted',
          iconBg: 'bg-[#2563EB]',
          icon: UserPlus,
          onClick: () => navigate('/recruitment/referrals'),
        },
        {
          id: 'mr-rate',
          title: 'Conversion',
          value: `${recruitmentStats.shortlistRate}%`,
          sub: 'Shortlist Rate',
          subTone: 'text-sage',
          iconBg: 'bg-[#0F766E]',
          icon: TrendingUp,
          onClick: () => navigate('/recruitment'),
        },
        defaultOverviewCards[0],
        {
          id: 'mr-pay',
          title: 'My Net Pay',
          value: `₹${(activeRole.salary.netPayable / 1000).toFixed(1)}k`,
          sub: activeRole.salary.paymentStatus,
          subTone: 'text-sage',
          iconBg: 'bg-[#1B2E3C]',
          icon: Wallet,
          onClick: () => navigate('/hr/salary-status'),
        },
        defaultOverviewCards[8],
      ]
    }
    if (activeRole.id === 'management-accounts') {
      return [
        defaultOverviewCards[0],
        defaultOverviewCards[1],
        defaultOverviewCards[3],
        {
          id: 'mm-pay',
          title: 'Payroll Run',
          value: `${salaryProgress}%`,
          sub: activeCycleRecord ? `${activeCycleRecord.month} ${activeCycleRecord.year}` : 'Nov 2026',
          subTone: 'text-sage',
          iconBg: 'bg-[#F26522]',
          icon: Wallet,
          onClick: () => navigate('/hr/payroll'),
        },
        {
          id: 'mm-inv',
          title: 'Invoices Due',
          value: `${accountingStats.pendingInvoicesCount}`,
          sub: `₹${Math.round(accountingStats.pendingAmount / 1000)}k Pending`,
          subTone: accountingStats.pendingInvoicesCount > 0 ? 'text-brand' : 'text-sage',
          dotColor: accountingStats.pendingInvoicesCount > 0 ? 'bg-brand' : 'bg-sage',
          iconBg: 'bg-[#2563EB]',
          icon: Receipt,
          onClick: () => navigate('/accounting/invoices'),
        },
        {
          id: 'mm-gst',
          title: 'GST Returns',
          value: `${accountingStats.dueGst}`,
          sub: 'Due / Draft',
          subTone: accountingStats.dueGst > 0 ? 'text-danger' : 'text-sage',
          iconBg: 'bg-[#7C3AED]',
          icon: Landmark,
          onClick: () => navigate('/accounting/gst'),
        },
        {
          id: 'mm-pf',
          title: 'PF / ESIC',
          value: `${accountingStats.pendingPf}`,
          sub: 'Pending Challan',
          subTone: accountingStats.pendingPf > 0 ? 'text-brand' : 'text-sage',
          iconBg: 'bg-[#0F766E]',
          icon: FolderCheck,
          onClick: () => navigate('/accounting/pf-esic'),
        },
        {
          id: 'mm-comp',
          title: 'Compliance',
          value: `${accountingStats.complianceAlerts}`,
          sub: `${accountingStats.totalCompliance} Total Docs`,
          subTone: accountingStats.complianceAlerts > 0 ? 'text-danger' : 'text-sage',
          dotColor: accountingStats.complianceAlerts > 0 ? 'bg-danger' : 'bg-sage',
          iconBg: 'bg-[#DC2626]',
          icon: ShieldAlert,
          onClick: () => navigate('/accounting/compliance'),
        },
        defaultOverviewCards[6],
      ]
    }
    return defaultOverviewCards
  })()

  const handleSelfPunch = () => {
    if (!selfEmployee) return
    const nowTime = new Date()
    const hhmm = `${String(nowTime.getHours()).padStart(2, '0')}:${String(nowTime.getMinutes()).padStart(2, '0')}`
    const nowIso = nowTime.toISOString()

    // If already checked in without checkout -> Punch Out
    if (selfTodayRecord?.checkInTime && !selfTodayRecord.checkOutTime) {
      const evalResult = evaluateAttendanceTiming(
        selfTodayRecord.shift ?? activeShift,
        selfTodayRecord.checkInTime,
        hhmm,
      )
      const updatedRecord: Attendance = {
        ...selfTodayRecord,
        checkOutTime: hhmm,
        workedHours: evalResult.workedHours,
        overtimeHours: evalResult.overtimeHours,
        status: evalResult.recommendedStatus,
        remarks: evalResult.summary,
        updatedAt: nowIso,
      }
      const next = [updatedRecord, ...attendanceList.filter((a) => a.id !== selfTodayRecord.id)]
      setAttendanceList(next)
      writeJson('hr.attendance', next)
      window.dispatchEvent(new CustomEvent('yokohama:attendance-updated', { detail: { date: selectedDate } }))
      addQuickEntry('Shift Punched Out', `${selfEmployee.fullName} checked out at ${hhmm}`, 'employee')
      notify({
        tone: 'success',
        title: `Punched Out at ${hhmm}`,
        description: `${evalResult.summary} · Status: ${STATUS_LABEL[evalResult.recommendedStatus]}`,
      })
      return
    }

    // Punch In
    const evalResult = evaluateAttendanceTiming(activeShift, hhmm)
    const remaining = attendanceList.filter(
      (a) => !(a.employeeId === selfEmployee.id && a.date === selectedDate),
    )
    const nextRecord: Attendance = {
      id: `att-${Date.now().toString(36)}`,
      employeeId: selfEmployee.id,
      employeeCode: selfEmployee.employeeCode,
      employeeName: selfEmployee.fullName,
      company: selfEmployee.company,
      workSite: selfEmployee.workSite,
      date: selectedDate,
      status: evalResult.recommendedStatus,
      source: 'manual',
      shift: activeShift,
      checkInTime: hhmm,
      lateMinutes: evalResult.lateMinutes,
      remarks: evalResult.summary,
      createdAt: nowIso,
      updatedAt: nowIso,
    }
    const next = [nextRecord, ...remaining]
    setAttendanceList(next)
    writeJson('hr.attendance', next)
    window.dispatchEvent(new CustomEvent('yokohama:attendance-updated', { detail: { date: selectedDate } }))
    addQuickEntry('Shift Punched In', `${selfEmployee.fullName} checked in at ${hhmm}`, 'employee')
    notify({
      tone: evalResult.lateMinutes > 0 ? 'warning' : 'success',
      title: `Punched In at ${hhmm}`,
      description:
        evalResult.lateMinutes > 0
          ? `Marked Late (+${evalResult.lateMinutes}m after ${SHIFTS[activeShift].shortLabel} grace window)`
          : `On time for ${SHIFTS[activeShift].label}`,
    })
  }

  const handleMarkSiteAllPresent = (siteId: string) => {
    const siteEmployees = employeesList.filter((e) => e.workSite === siteId)
    const nowIso = new Date().toISOString()
    let updated = [...attendanceList]
    siteEmployees.forEach((emp) => {
      updated = updated.filter((a) => !(a.employeeId === emp.id && a.date === selectedDate))
      updated.unshift({
        id: `att-${Date.now().toString(36)}-${emp.id}`,
        employeeId: emp.id,
        employeeCode: emp.employeeCode,
        employeeName: emp.fullName,
        company: emp.company,
        workSite: emp.workSite,
        date: selectedDate,
        status: 'present',
        source: 'manual',
        shift: 'general',
        checkInTime: '09:00',
        remarks: `Bulk marked present for ${siteName(siteId)}`,
        createdAt: nowIso,
        updatedAt: nowIso,
      })
    })
    setAttendanceList(updated)
    writeJson('hr.attendance', updated)
    window.dispatchEvent(new CustomEvent('yokohama:attendance-updated', { detail: { date: selectedDate } }))
    notify({
      tone: 'success',
      title: 'Site attendance updated',
      description: `All ${siteEmployees.length} employees at ${siteName(siteId)} marked Present.`,
    })
  }

  const hrInsights = useMemo(
    () =>
      generateHrInsights({
        leaveRequests,
        advances: advanceList,
        queries: queryList,
        complianceDocs: complianceList,
        absentCount: attendanceStats.absentCount,
        lateCount: attendanceStats.halfLateCount,
      }),
    [leaveRequests, advanceList, queryList, complianceList, attendanceStats.absentCount, attendanceStats.halfLateCount],
  )

  const drillSite = sitesList.find((s) => s.id === drillSiteId)
  const drillSiteRows = useMemo(
    () => (drillSiteId ? employeeAttendanceRows.filter((r) => r.employee.workSite === drillSiteId) : []),
    [drillSiteId, employeeAttendanceRows],
  )

  return (
    <div className="min-w-0">
      {/* ==================== MOBILE REFERENCE DASHBOARD (Matched to Photos 1-4) ==================== */}
      {isMobileShell && (
      <div className="space-y-4">
        {/* Greeting Hero Card */}
        <Card className="p-4 overflow-hidden">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0 flex-1 space-y-1">
              <p className="text-xs font-medium text-muted">{labels.goodMorning}</p>
              <div className="flex flex-wrap items-center gap-1.5">
                <h1 className="font-display text-lg font-bold tracking-tight text-ink leading-tight">
                  {activeRole.userName} 👋
                </h1>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${roleVisual.badgeBg} ${roleVisual.badgeText}`}
                >
                  <RoleIcon className="h-3 w-3 shrink-0" aria-hidden />
                  <span>{activeRole.name}</span>
                </span>
              </div>
              <p className="text-[11px] text-muted">{labels.welcomeBack}</p>
            </div>

            <div className="shrink-0 w-[86px] h-[72px] -mr-1">
              <HrGreetingIllustration className="w-full h-full" />
            </div>
          </div>

          {/* Full-width Clean Date Selector Bar */}
          <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-line bg-canvas/70 px-3 py-2">
            <div className="flex items-center gap-2 text-xs font-medium text-ink">
              <Calendar className="h-4 w-4 text-brand shrink-0" aria-hidden />
              <span>Today, {formattedSelectedDate}</span>
            </div>
            {availableDates.length > 0 && (
              <Select
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="h-7 w-auto px-2 text-[11px] font-semibold bg-surface rounded-lg border-line"
                aria-label="Select date"
                options={availableDates.map((d) => ({ value: d, label: d }))}
              />
            )}
          </div>

          <div className="mt-3 pt-3 border-t border-line/70 grid grid-cols-4 divide-x divide-line/70 text-center">
            {heroStats.map((stat) => (
              <button
                key={stat.id}
                type="button"
                onClick={stat.onClick}
                className="tap-press px-1 py-0.5"
              >
                <p className={`font-display text-base font-bold tabular-nums leading-tight ${stat.toneClass}`}>
                  {stat.value}
                </p>
                <p className="text-[10px] font-medium text-muted mt-0.5 truncate">{stat.label}</p>
              </button>
            ))}
          </div>
        </Card>

        {/* Quick Actions 4-Tile Strip (Matched to Photos 1-4) */}
        <section aria-label="Quick Actions">
          <h2 className="font-display text-sm font-bold text-ink mb-2.5 px-0.5">{labels.quickActions}</h2>
          <div className="grid grid-cols-4 gap-2">
            {activeRole.id === 'employee' ? (
              <>
                <button
                  type="button"
                  onClick={() => setLeaveModalOpen(true)}
                  className="tap-press flex flex-col items-center gap-1.5 rounded-2xl border border-line bg-surface py-3 px-1 shadow-card hover:border-brand/40"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-soft text-sky">
                    <CalendarOff className="h-4 w-4" />
                  </span>
                  <span className="text-[10.5px] font-semibold text-ink text-center leading-tight">{labels.applyLeave}</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/hr/payslips')}
                  className="tap-press flex flex-col items-center gap-1.5 rounded-2xl border border-line bg-surface py-3 px-1 shadow-card hover:border-brand/40"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sage-soft text-sage">
                    <FileText className="h-4 w-4" />
                  </span>
                  <span className="text-[10.5px] font-semibold text-ink text-center leading-tight">{labels.myPayslips}</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/support/queries')}
                  className="tap-press flex flex-col items-center gap-1.5 rounded-2xl border border-line bg-surface py-3 px-1 shadow-card hover:border-brand/40"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-soft text-brand">
                    <Sparkles className="h-4 w-4" />
                  </span>
                  <span className="text-[10.5px] font-semibold text-ink text-center leading-tight">{labels.myQueries}</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/menu')}
                  className="tap-press flex flex-col items-center gap-1.5 rounded-2xl border border-line bg-surface py-3 px-1 shadow-card hover:border-brand/40"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gold-soft text-gold">
                    <Briefcase className="h-4 w-4" />
                  </span>
                  <span className="text-[10.5px] font-semibold text-ink text-center leading-tight">{labels.viewAll}</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => navigate(safePath('/recruitment/candidates/add', '/recruitment/referrals'))}
                  className="tap-press flex flex-col items-center gap-1.5 rounded-2xl border border-line bg-surface py-3 px-1 shadow-card hover:border-brand/40"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-soft text-sky">
                    <UserPlus className="h-4 w-4" />
                  </span>
                  <span className="text-[10.5px] font-semibold text-ink text-center leading-tight">{labels.addCandidate}</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate(safePath('/hr/employees?action=add', '/hr/attendance'))}
                  className="tap-press flex flex-col items-center gap-1.5 rounded-2xl border border-line bg-surface py-3 px-1 shadow-card hover:border-brand/40"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sage-soft text-sage">
                    <Users className="h-4 w-4" />
                  </span>
                  <span className="text-[10.5px] font-semibold text-ink text-center leading-tight">{labels.addEmployee}</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate(safePath('/recruitment/job-requirements/add', '/recruitment/job-requirements'))}
                  className="tap-press flex flex-col items-center gap-1.5 rounded-2xl border border-line bg-surface py-3 px-1 shadow-card hover:border-brand/40"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-soft text-brand">
                    <Briefcase className="h-4 w-4" />
                  </span>
                  <span className="text-[10.5px] font-semibold text-ink text-center leading-tight">{labels.createJob}</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/menu')}
                  className="tap-press flex flex-col items-center gap-1.5 rounded-2xl border border-line bg-surface py-3 px-1 shadow-card hover:border-brand/40"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gold-soft text-gold">
                    <FolderCheck className="h-4 w-4" />
                  </span>
                  <span className="text-[10.5px] font-semibold text-ink text-center leading-tight">{labels.viewAll}</span>
                </button>
              </>
            )}
          </div>
        </section>

        {/* Overview 2-Column Metric Grid (Matched to Photos 1-4: Title + Bold Number + Tinted Icon + View Details) */}
        <section aria-label="Overview">
          <div className="flex items-center justify-between mb-2.5 px-0.5">
            <h2 className="font-display text-sm font-bold text-ink">{labels.overview}</h2>
            <button
              type="button"
              onClick={() => navigate(safePath('/reports', '/hr/attendance'))}
              className="inline-flex items-center gap-0.5 text-xs font-semibold text-brand hover:underline"
            >
              <span>{labels.viewAll}</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {(activeRole.id === 'employee'
              ? mobileOverviewCards.slice(0, 6)
              : activeRole.id === 'back-office'
                ? [
                    {
                      id: 'ov-cand',
                      title: 'Total Candidates',
                      value: `${recruitmentStats.totalCandidates}`,
                      iconBg: 'bg-sky-soft text-sky',
                      icon: UserPlus,
                      onClick: () => navigate('/recruitment/candidates'),
                    },
                    {
                      id: 'ov-emp',
                      title: 'Total Employees',
                      value: `${attendanceStats.total}`,
                      iconBg: 'bg-sage-soft text-sage',
                      icon: Users,
                      onClick: () => navigate('/hr/employees'),
                    },
                    {
                      id: 'ov-jobs',
                      title: 'Open Jobs',
                      value: `${recruitmentStats.openJobs}`,
                      iconBg: 'bg-gold-soft text-gold',
                      icon: Briefcase,
                      onClick: () => navigate('/recruitment/job-requirements'),
                    },
                    {
                      id: 'ov-att',
                      title: "Today's Attendance",
                      value: `${attendanceStats.presentCount}/${attendanceStats.total}`,
                      iconBg: 'bg-brand-soft text-brand',
                      icon: CalendarCheck2,
                      onClick: () => navigate('/hr/attendance'),
                    },
                    {
                      id: 'ov-adv',
                      title: 'Pending Advances',
                      value: `${pendingAdvancesCount}`,
                      iconBg: 'bg-danger/10 text-danger',
                      icon: IndianRupee,
                      onClick: () => navigate('/support/advance-salary'),
                    },
                    {
                      id: 'ov-qry',
                      title: 'Open Queries',
                      value: `${openQueriesCount}`,
                      iconBg: 'bg-plum/15 text-plum',
                      icon: Sparkles,
                      onClick: () => navigate('/support/queries'),
                    },
                  ]
                : mobileOverviewCards.slice(0, 6).map((c) => ({
                    ...c,
                    iconBg: `${c.iconBg} text-white`,
                  }))
            ).map((item) => {
              const Icon = item.icon
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={item.onClick}
                  className="tap-press flex flex-col justify-between rounded-2xl border border-line bg-surface p-3.5 text-left shadow-card transition-colors hover:border-brand/40"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-[11px] font-medium text-muted block truncate">
                        {item.title}
                      </span>
                      <p className="mt-1 font-display text-xl font-bold tracking-tight text-ink tabular-nums leading-none">
                        {item.value}
                      </p>
                    </div>
                    <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${item.iconBg}`}>
                      <Icon className="h-4 w-4" aria-hidden />
                    </span>
                  </div>
                  <p className="mt-2.5 text-[11px] font-semibold text-brand">{labels.viewDetails} →</p>
                </button>
              )
            })}
          </div>
        </section>

        {/* Role-Contextual Focus Card (Employee: Site & Salary · Recruitment: Pipeline · Admin/Sup/BO: Site Attendance) */}
        {activeRole.id === 'employee' ? (
          <Card className="p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className={`flex h-8 w-8 items-center justify-center rounded-xl ${roleVisual.badgeBg} ${roleVisual.badgeText}`}>
                  <MapPin className="h-4 w-4" aria-hidden />
                </span>
                <div>
                  <h2 className="font-display text-sm font-bold text-ink">My Work Site &amp; Pay</h2>
                  <p className="text-[11px] text-muted truncate">{activeRole.profile.workSite}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigate('/hr/salary-status')}
                className="text-[11px] font-semibold text-brand hover:underline"
              >
                Full Details
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-xl border border-line bg-canvas/60 px-3 py-2">
                <p className="text-[10px] font-medium text-muted">Reporting To</p>
                <p className="font-semibold text-ink truncate">{activeRole.profile.supervisor}</p>
              </div>
              <div className="rounded-xl border border-line bg-canvas/60 px-3 py-2">
                <p className="text-[10px] font-medium text-muted">Monthly Gross / Net</p>
                <p className="font-semibold text-sage tabular-nums">
                  ₹{activeRole.salary.monthlyGross.toLocaleString('en-IN')} / ₹{activeRole.salary.netPayable.toLocaleString('en-IN')}
                </p>
              </div>
            </div>
          </Card>
        ) : activeRole.id === 'recruitment-staff' ? (
          <Card className="p-4">
            <div className="flex items-center justify-between gap-2 mb-3.5">
              <h2 className="font-display text-sm font-bold text-ink">Hiring Pipeline Overview</h2>
              <button
                type="button"
                onClick={() => navigate('/recruitment')}
                className="inline-flex items-center gap-1 rounded-lg border border-line bg-canvas px-2.5 py-1 text-[11px] font-semibold text-brand hover:underline"
              >
                <span>Open Board</span>
                <ChevronRight className="h-3 w-3" />
              </button>
            </div>
            <div className="space-y-3">
              {[
                { label: 'Candidate Pool', count: recruitmentStats.totalCandidates, max: Math.max(recruitmentStats.totalCandidates, 10), path: '/recruitment/candidates' },
                { label: 'Open Requisitions', count: recruitmentStats.openJobs, max: Math.max(recruitmentStats.totalJobs, 5), path: '/recruitment/job-requirements' },
                { label: 'Shortlisted', count: recruitmentStats.shortlisted, max: Math.max(recruitmentStats.totalCandidates, 5), path: '/recruitment/shortlisted' },
                { label: 'Pending Follow-Ups', count: recruitmentStats.pendingFollowUps, max: Math.max(followUpsList.length, 5), path: '/recruitment/follow-ups' },
                { label: 'Referrals', count: recruitmentStats.referrals, max: Math.max(recruitmentStats.totalCandidates, 5), path: '/recruitment/referrals' },
              ].map((stage) => (
                <button
                  key={stage.label}
                  type="button"
                  onClick={() => navigate(stage.path)}
                  className="w-full grid grid-cols-12 items-center gap-2 text-left group"
                >
                  <span className="col-span-5 text-[11px] font-medium text-muted truncate group-hover:text-ink">
                    {stage.label}
                  </span>
                  <div className="col-span-5 h-2 rounded-full bg-canvas overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#7C3AED] to-[#F26522] transition-[width] duration-500 ease-out"
                      style={{ width: `${Math.max(12, Math.min(100, Math.round((stage.count / stage.max) * 100)))}%` }}
                    />
                  </div>
                  <span className="col-span-2 text-right text-[11px] font-semibold text-ink tabular-nums">
                    {stage.count}
                  </span>
                </button>
              ))}
            </div>
          </Card>
        ) : (
          <Card className="p-4">
            <div className="flex items-center justify-between gap-2 mb-3.5">
              <div className="flex items-center gap-2">
                <h2 className="font-display text-sm font-bold text-ink">Attendance By Site</h2>
                {activeRole.id === 'supervisor' && supervisorSite && (
                  <span className="rounded-full bg-gold-soft px-2 py-0.5 text-[10px] font-semibold text-gold">
                    My Site First
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => setSiteChartMode((m) => (m === 'count' ? 'percent' : 'count'))}
                className="inline-flex items-center gap-1 rounded-lg border border-line bg-canvas px-2.5 py-1 text-[11px] font-semibold text-muted hover:text-ink transition-colors"
              >
                <span>{siteChartMode === 'count' ? 'Present Count' : 'Rate %'}</span>
                <ChevronDown className="h-3 w-3" />
              </button>
            </div>

            <div className="space-y-3">
              {orderedSiteBars.map((bar) => (
                <button
                  key={bar.id}
                  type="button"
                  onClick={() => setDrillSiteId(bar.id)}
                  className="w-full grid grid-cols-12 items-center gap-2 text-left group"
                >
                  <span className="col-span-4 text-[11px] font-medium text-muted truncate group-hover:text-ink inline-flex items-center gap-1">
                    <span className="truncate">{bar.label}</span>
                    {activeRole.id === 'supervisor' && supervisorSite?.id === bar.id && (
                      <span className="h-1.5 w-1.5 rounded-full bg-gold shrink-0" title="Assigned Site" />
                    )}
                  </span>
                  <div className="col-span-6 h-2 rounded-full bg-canvas overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#F26522] to-[#FF8A4C] transition-[width] duration-500 ease-out"
                      style={{ width: `${bar.barWidth}%` }}
                    />
                  </div>
                  <span className="col-span-2 text-right text-[11px] font-semibold text-ink tabular-nums">
                    {siteChartMode === 'percent' ? `${bar.percent}%` : `${bar.present}/${bar.total}`}
                  </span>
                </button>
              ))}
            </div>
          </Card>
        )}

        {/* Live Shift Punch-In / Out Card */}
        {selfEmployee && (
          <Card className="p-4">
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <div>
                <h2 className="font-display text-sm font-bold text-ink">Smart Shift Punch</h2>
                <p className="text-[11px] text-muted">
                  {selfTodayRecord?.checkInTime
                    ? selfTodayRecord.checkOutTime
                      ? `In ${selfTodayRecord.checkInTime} · Out ${selfTodayRecord.checkOutTime} (${selfTodayRecord.workedHours ?? 8}h)`
                      : `Checked in at ${selfTodayRecord.checkInTime}${selfTodayRecord.lateMinutes ? ` · Late +${selfTodayRecord.lateMinutes}m` : ' · On time'}`
                    : `Auto-detects late arrival (>15m grace) & overtime`}
                </p>
              </div>
              <Select
                value={activeShift}
                onChange={(e) => setActiveShift(e.target.value as ShiftId)}
                className="h-8 w-auto px-2 text-[11px] font-semibold bg-canvas rounded-lg"
                aria-label="Select shift"
              >
                <option value="shift-a">Shift A</option>
                <option value="general">General</option>
                <option value="shift-b">Shift B</option>
              </Select>
            </div>

            <button
              type="button"
              onClick={handleSelfPunch}
              className={`tap-press flex h-11 w-full items-center justify-center gap-2 rounded-xl text-xs font-semibold text-white shadow-sm transition-colors ${
                selfTodayRecord?.checkInTime && !selfTodayRecord.checkOutTime
                  ? 'bg-[#1B2E3C] hover:bg-[#13222d]'
                  : 'bg-brand hover:bg-brand-deep'
              }`}
            >
              {selfTodayRecord?.checkInTime && !selfTodayRecord.checkOutTime ? (
                <>
                  <LogOut className="h-4 w-4" />
                  <span>Punch Out ({selfEmployee.employeeCode})</span>
                </>
              ) : (
                <>
                  <LogIn className="h-4 w-4" />
                  <span>
                    {selfTodayRecord?.checkOutTime ? 'Re-Punch In' : 'Punch In Now'} ({SHIFTS[activeShift].shortLabel})
                  </span>
                </>
              )}
            </button>
          </Card>
        )}

        {/* Smart HR Insights Strip */}
        {hrInsights.length > 0 && (
          <Card className="p-4">
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <div className="flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-brand" />
                <h2 className="font-display text-sm font-bold text-ink">Smart Action Queue</h2>
              </div>
              <Badge tone="brand">{hrInsights.length} active</Badge>
            </div>
            <div className="space-y-2">
              {hrInsights.map((insight) => (
                <div
                  key={insight.id}
                  className="flex items-center justify-between gap-2.5 rounded-xl border border-line bg-canvas/50 px-3 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-ink truncate">{insight.title}</p>
                    <p className="text-[11px] text-muted truncate">{insight.detail}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (insight.actionType === 'leave-modal') {
                        setLeaveModalOpen(true)
                      } else if (insight.path) {
                        navigate(safePath(insight.path, '/hr/attendance'))
                      }
                    }}
                    className="shrink-0 rounded-lg bg-brand-soft px-2.5 py-1 text-[11px] font-semibold text-brand hover:bg-brand hover:text-white transition-colors"
                  >
                    {insight.ctaLabel}
                  </button>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Role-Contextual 2-col Summary Strip */}
        {activeRole.id === 'employee' ? (
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => navigate('/hr/payslips')}
              className="tap-press rounded-2xl border border-line bg-surface p-3.5 text-left shadow-card hover:border-brand/40"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-soft text-brand">
                  <FileText className="h-4 w-4" />
                </span>
                <span className="text-[11px] font-bold text-sage">{activeRole.salary.paymentStatus}</span>
              </div>
              <p className="mt-2 font-display text-sm font-bold text-ink">My Payslips</p>
              <p className="text-[11px] text-muted truncate">
                Net ₹{activeRole.salary.netPayable.toLocaleString('en-IN')} · {activeRole.salary.payCycle}
              </p>
            </button>

            <button
              type="button"
              onClick={() => navigate('/support/advance-salary')}
              className="tap-press rounded-2xl border border-line bg-surface p-3.5 text-left shadow-card hover:border-brand/40"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-plum/15 text-plum">
                  <HandCoins className="h-4 w-4" />
                </span>
                <span className="text-[11px] font-bold text-brand">{empMyAdvances.length} active</span>
              </div>
              <p className="mt-2 font-display text-sm font-bold text-ink">Advance &amp; Loans</p>
              <p className="text-[11px] text-muted truncate">
                Deduction ₹{activeRole.salary.advanceDeduction.toLocaleString('en-IN')}/mo
              </p>
            </button>
          </div>
        ) : activeRole.id === 'management-accounts' ? (
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => navigate('/accounting/invoices')}
              className="tap-press rounded-2xl border border-line bg-surface p-3.5 text-left shadow-card hover:border-brand/40"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-soft text-sky">
                  <Receipt className="h-4 w-4" />
                </span>
                <span className="text-[11px] font-bold text-brand">
                  {accountingStats.pendingInvoicesCount} due
                </span>
              </div>
              <p className="mt-2 font-display text-sm font-bold text-ink">Client Billing</p>
              <p className="text-[11px] text-muted truncate">
                ₹{Math.round(accountingStats.pendingAmount / 1000)}k pending · {accountingStats.totalInvoicesCount} inv
              </p>
            </button>

            <button
              type="button"
              onClick={() => navigate('/accounting/compliance')}
              className="tap-press rounded-2xl border border-line bg-surface p-3.5 text-left shadow-card hover:border-brand/40"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sage-soft text-sage">
                  <ShieldAlert className="h-4 w-4" />
                </span>
                <span className="text-[11px] font-bold text-danger">
                  {accountingStats.dueGst + accountingStats.complianceAlerts} alerts
                </span>
              </div>
              <p className="mt-2 font-display text-sm font-bold text-ink">Tax &amp; Compliance</p>
              <p className="text-[11px] text-muted truncate">
                {accountingStats.dueGst} GST · {accountingStats.pendingPf} PF/ESIC
              </p>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => navigate(safePath('/hr/payroll', '/hr/salary-status'))}
              className="tap-press rounded-2xl border border-line bg-surface p-3.5 text-left shadow-card hover:border-brand/40"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-soft text-brand">
                  <Wallet className="h-4 w-4" />
                </span>
                <span className="text-[11px] font-bold text-sage">{salaryProgress}%</span>
              </div>
              <p className="mt-2 font-display text-sm font-bold text-ink">Payroll Cycle</p>
              <p className="text-[11px] text-muted truncate">
                {activeCycleRecord ? `${activeCycleRecord.month} ${activeCycleRecord.year}` : 'Nov 2026'} · {activeCycleRecord?.processed ?? hr.payroll.processed}/{activeCycleRecord?.total ?? attendanceStats.total}
              </p>
            </button>

            <button
              type="button"
              onClick={() => navigate(safePath('/support/advance-salary', '/hr/attendance'))}
              className="tap-press rounded-2xl border border-line bg-surface p-3.5 text-left shadow-card hover:border-brand/40"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-plum/15 text-plum">
                  <HandCoins className="h-4 w-4" />
                </span>
                <span className="text-[11px] font-bold text-brand">{pendingAdvancesCount} pending</span>
              </div>
              <p className="mt-2 font-display text-sm font-bold text-ink">Advance Salary</p>
              <p className="text-[11px] text-muted truncate">{advanceList.length} total requests</p>
            </button>
          </div>
        )}

        {/* Recent Activities (Matched to Photos 1-4: Initials Avatar + Title + Subtitle + Time) */}
        <Card className="p-4">
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <h2 className="font-display text-sm font-bold text-ink">{labels.recentActivities}</h2>
            <button
              type="button"
              onClick={() => navigate(safePath('/notifications', '/menu'))}
              className="text-[11px] font-semibold text-brand hover:underline"
            >
              {labels.viewAll}
            </button>
          </div>
          <div className="divide-y divide-line/60">
            {dashboard.activity.slice(0, 4).map((act, idx) => {
              const badgeTones = ['bg-sage-soft text-sage', 'bg-brand-soft text-brand', 'bg-sky-soft text-sky', 'bg-gold-soft text-gold']
              const words = act.title.split(' ').filter(Boolean)
              const initials = words.slice(0, 2).map((w) => w[0]?.toUpperCase() ?? '').join('') || 'HR'
              return (
                <div key={act.id} className="py-2.5 flex items-center gap-3">
                  <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${badgeTones[idx % badgeTones.length]}`}>
                    {initials}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-ink truncate">{act.title}</p>
                    <p className="text-[11px] text-muted truncate">{act.detail}</p>
                  </div>
                  <span className="text-[10px] text-faint shrink-0">{act.time}</span>
                </div>
              )
            })}
          </div>
        </Card>

        {/* Quick Action Shortcuts (role-aware) */}
        <div className="grid grid-cols-4 gap-2">
          {activeRole.id === 'employee' ? (
            <>
              <button
                type="button"
                onClick={() => navigate('/hr/salary-status')}
                className="tap-press flex flex-col items-center gap-1.5 rounded-2xl border border-line bg-surface py-3 px-1 shadow-card"
              >
                <IndianRupee className="h-4 w-4 text-brand" />
                <span className="text-[10px] font-semibold text-ink">Salary</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('/hr/payslips')}
                className="tap-press flex flex-col items-center gap-1.5 rounded-2xl border border-line bg-surface py-3 px-1 shadow-card"
              >
                <FileText className="h-4 w-4 text-sky" />
                <span className="text-[10px] font-semibold text-ink">Payslips</span>
              </button>
              <button
                type="button"
                onClick={() => setLeaveModalOpen(true)}
                className="tap-press flex flex-col items-center gap-1.5 rounded-2xl border border-line bg-surface py-3 px-1 shadow-card"
              >
                <CalendarOff className="h-4 w-4 text-gold" />
                <span className="text-[10px] font-semibold text-ink">Leaves</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('/support/queries')}
                className="tap-press flex flex-col items-center gap-1.5 rounded-2xl border border-line bg-surface py-3 px-1 shadow-card"
              >
                <Sparkles className="h-4 w-4 text-sage" />
                <span className="text-[10px] font-semibold text-ink">Queries</span>
              </button>
            </>
          ) : activeRole.id === 'recruitment-staff' ? (
            <>
              <button
                type="button"
                onClick={() => navigate('/recruitment/candidates')}
                className="tap-press flex flex-col items-center gap-1.5 rounded-2xl border border-line bg-surface py-3 px-1 shadow-card"
              >
                <Users className="h-4 w-4 text-brand" />
                <span className="text-[10px] font-semibold text-ink">Candidates</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('/recruitment/job-requirements')}
                className="tap-press flex flex-col items-center gap-1.5 rounded-2xl border border-line bg-surface py-3 px-1 shadow-card"
              >
                <Briefcase className="h-4 w-4 text-sky" />
                <span className="text-[10px] font-semibold text-ink">Jobs</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('/recruitment/shortlisted')}
                className="tap-press flex flex-col items-center gap-1.5 rounded-2xl border border-line bg-surface py-3 px-1 shadow-card"
              >
                <UserCheck className="h-4 w-4 text-gold" />
                <span className="text-[10px] font-semibold text-ink">Shortlist</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('/recruitment/follow-ups')}
                className="tap-press flex flex-col items-center gap-1.5 rounded-2xl border border-line bg-surface py-3 px-1 shadow-card"
              >
                <Clock className="h-4 w-4 text-sage" />
                <span className="text-[10px] font-semibold text-ink">Follow-Up</span>
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => navigate(safePath('/hr/payroll', '/hr/salary-status'))}
                className="tap-press flex flex-col items-center gap-1.5 rounded-2xl border border-line bg-surface py-3 px-1 shadow-card"
              >
                <Wallet className="h-4 w-4 text-brand" />
                <span className="text-[10px] font-semibold text-ink">Payroll</span>
              </button>
              <button
                type="button"
                onClick={() => navigate(safePath('/hr/employees', '/hr/salary-status'))}
                className="tap-press flex flex-col items-center gap-1.5 rounded-2xl border border-line bg-surface py-3 px-1 shadow-card"
              >
                <Users className="h-4 w-4 text-sky" />
                <span className="text-[10px] font-semibold text-ink">Team</span>
              </button>
              <button
                type="button"
                onClick={() => setLeaveModalOpen(true)}
                className="tap-press flex flex-col items-center gap-1.5 rounded-2xl border border-line bg-surface py-3 px-1 shadow-card"
              >
                <CalendarOff className="h-4 w-4 text-gold" />
                <span className="text-[10px] font-semibold text-ink">Leaves</span>
              </button>
              <button
                type="button"
                onClick={handleExportSummary}
                className="tap-press flex flex-col items-center gap-1.5 rounded-2xl border border-line bg-surface py-3 px-1 shadow-card"
              >
                <Download className="h-4 w-4 text-sage" />
                <span className="text-[10px] font-semibold text-ink">Export</span>
              </button>
            </>
          )}
        </div>
      </div>
      )}

      {/* ==================== DESKTOP HEADER + SHARED LOWER SECTIONS ==================== */}
      {!isMobileShell && (
      <div className="max-w-7xl mx-auto space-y-5 mt-0">
        {/* Top Title + Breadcrumb + Export / Attendance Date Selector (Desktop) */}
        {!isMobileShell && (
        <section id="dash-hero" className="scroll-mt-6 space-y-5">
          <ScrollReveal direction="down" delay={0}>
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
                  className="focus-ring inline-flex h-9 items-center gap-1.5 rounded-xl border border-line bg-surface px-3 text-xs font-semibold text-ink shadow-sm transition-all duration-200 hover:border-brand/40 hover:bg-canvas"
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

          {/* Daily Workforce Attendance & Leave Banner with Zero-Blur Radial Parallax Glow */}
          <ScrollReveal direction="scale" delay={30}>
            <Card className="relative overflow-hidden p-4 sm:p-5 dashboard-card-glow bg-gradient-to-br from-brand/[0.05] via-surface to-surface">
              {/* Top Coral Brand Hairline */}
              <div
                className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-brand via-[#FF8A4C] to-[#1B2E3C]"
                aria-hidden
              />
              {/* Scroll-Linked Parallax Coral Orb (radial-gradient avoids GPU blur repaint) */}
              <ScrollParallax
                speed={-0.14}
                className="pointer-events-none absolute -right-12 -top-14 h-48 w-48 rounded-full"
                style={{
                  background: 'radial-gradient(circle, rgb(var(--brand) / 0.16) 0%, transparent 70%)',
                }}
              />
              <ScrollParallax
                speed={0.1}
                className="pointer-events-none absolute right-20 -bottom-12 h-32 w-32 rounded-full"
                style={{
                  background: 'radial-gradient(circle, rgb(var(--sky) / 0.12) 0%, transparent 70%)',
                }}
              />

              <div className="relative flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div className="flex items-center gap-3.5 min-w-0">
                  <button
                    type="button"
                    onClick={() => navigate('/hr/salary-status')}
                    className="shrink-0 rounded-full ring-2 ring-brand/20 transition-transform duration-300 hover:scale-105"
                    title="View Salary & Profile Status"
                  >
                    <Avatar name={activeRole.userName} label={activeRole.avatarCode} size="lg" />
                  </button>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display text-lg font-bold text-ink truncate">
                        Welcome Back, {activeRole.userName}
                      </h2>
                      <Badge tone={activeRole.tone}>
                        <RoleIcon className="h-3 w-3 shrink-0" aria-hidden />
                        <span>{activeRole.name}</span>
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs sm:text-sm text-muted">
                      On <strong className="text-ink">{selectedDate}</strong>:{' '}
                      <button
                        type="button"
                        onClick={() => setAttFilterStatus('present')}
                        className="font-semibold text-sage underline decoration-sage/40 underline-offset-2"
                      >
                        <CountUpValue value={attendanceStats.presentCount} /> of{' '}
                        <CountUpValue value={attendanceStats.total} /> Employees Present
                      </button>{' '}
                      ·{' '}
                      <button
                        type="button"
                        onClick={() => setAttFilterStatus('leave')}
                        className="font-semibold text-brand underline decoration-brand/40 underline-offset-2"
                      >
                        <CountUpValue value={attendanceStats.leaveCount} /> On Leave ({leaveNamesPreview})
                      </button>{' '}
                      ·{' '}
                      <button
                        type="button"
                        onClick={() => setAttFilterStatus('absent')}
                        className="font-semibold text-danger underline decoration-danger/40 underline-offset-2"
                      >
                        <CountUpValue value={attendanceStats.absentCount} /> Absent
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
        </section>
        )}

        {/* Middle Split Row: 8 KPI Cards (left 8 cols) + Site-Wise Attendance Chart (right 4 cols) - Desktop */}
        {!isMobileShell && (
        <section id="dash-kpis" className="scroll-mt-16 grid grid-cols-1 gap-5 xl:grid-cols-12">
          {/* 2x4 Clickable KPI Grid */}
          <div className="xl:col-span-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {kpiCards.map((kpi, idx) => {
              const Icon = kpi.icon
              return (
                <ScrollReveal key={kpi.id} delay={Math.min(idx, 5) * 30} direction="scale" className="h-full">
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
                    className="group relative overflow-hidden h-full p-4 flex flex-col justify-between gap-3 cursor-pointer dashboard-card-glow hover:-translate-y-1 focus-ring"
                  >
                    <span
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 bg-gradient-to-r from-brand via-[#FF8A4C] to-brand-deep transition-transform duration-300 group-hover:scale-x-100"
                      aria-hidden
                    />
                    <div className="space-y-2.5">
                      <div
                        className={`inline-flex h-10 w-10 items-center justify-center rounded-full text-white shadow-sm transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3 ${kpi.iconBg}`}
                      >
                        <Icon className="h-[18px] w-[18px]" aria-hidden />
                      </div>
                      <div>
                        <p className="text-xs font-medium text-muted truncate">{kpi.label}</p>
                        <div className="mt-1 flex flex-wrap items-baseline gap-1.5">
                          <span className="font-display text-lg font-bold text-ink">
                            <CountUpValue value={kpi.value} />
                          </span>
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
          <ScrollReveal delay={80} direction="up" className="xl:col-span-4 h-full">
            <Card className="h-full p-5 flex flex-col justify-between dashboard-card-glow">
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
                            className={`h-full rounded-full bg-gradient-to-r from-brand via-[#FF7E3E] to-[#FF9B66] transition-[width] duration-500 ease-out ${
                              barsAnimated ? 'animate-shimmer-sweep' : ''
                            }`}
                            style={{
                              width: barsAnimated ? `${bar.barWidth}%` : '0%',
                              transitionDelay: `${idx * 45}ms`,
                            }}
                          />
                        </div>
                        <span className="text-[10px] font-semibold text-ink w-10 text-right shrink-0">
                          {siteChartMode === 'percent' ? (
                            <>
                              <CountUpValue value={bar.percent} />%
                            </>
                          ) : (
                            <CountUpValue value={`${bar.present}/${bar.total}`} />
                          )}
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
                    <strong className="text-ink">
                      <CountUpValue value={attendanceStats.presentCount} />
                    </strong>{' '}
                    attending across <strong className="text-ink">{sitesList.length}</strong> sites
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
        </section>
        )}

        {/* Bottom 3-Column Row: Who is On Leave, Attendance Gauge, All Employees Today Roster */}
        <section id="dash-analytics" className={`scroll-mt-16 grid grid-cols-1 gap-5 ${isMobileShell ? '' : 'lg:grid-cols-3'}`}>
          {/* Card 1: Leave & Absence Tracker (Who is on Leave) */}
          <ScrollReveal delay={40} direction="up" className="h-full">
            <Card className="h-full p-5 flex flex-col justify-between gap-4 dashboard-card-glow">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-base font-bold text-ink">Who is On Leave Today</h3>
                  <Badge tone="gold" dot>
                    {selectedDate}
                  </Badge>
                </div>

                <div className="flex items-baseline justify-between">
                  <span className="text-xs font-medium text-muted">Total Employees Tracked</span>
                  <span className="font-display text-xl font-bold text-ink">
                    <CountUpValue value={attendanceStats.total} />
                  </span>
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
                    <p className="mt-1 font-display text-xl font-bold text-sage">
                      <CountUpValue value={attendanceStats.presentCount} />
                    </p>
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
                    <p className="mt-1 font-display text-xl font-bold text-gold">
                      <CountUpValue value={attendanceStats.leaveCount} />
                    </p>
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
                    <p className="mt-1 font-display text-xl font-bold text-danger">
                      <CountUpValue value={attendanceStats.absentCount} />
                    </p>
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
                    <p className="mt-1 font-display text-xl font-bold text-ink">
                      <CountUpValue value={attendanceStats.halfLateCount} />
                    </p>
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
                          className="flex items-center justify-between gap-2 rounded-xl border border-brand/30 bg-brand-soft/45 p-2.5 transition-transform duration-200 hover:translate-x-0.5"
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
                className="w-full rounded-xl border border-line bg-canvas/60 py-2 text-xs font-semibold text-ink transition-colors hover:border-brand/40 hover:bg-canvas"
              >
                Open Full Leave & Attendance Log
              </button>
            </Card>
          </ScrollReveal>

          {/* Card 2: Attendance Overview Semi-Circle Gauge */}
          <ScrollReveal delay={80} direction="scale" className="h-full">
            <Card className="h-full p-5 flex flex-col justify-between gap-4 dashboard-card-glow">
              <div className="space-y-3" ref={gaugeRef}>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-base font-bold text-ink">Attendance Overview</h3>
                  <Badge tone="sage" dot>
                    <CountUpValue value={attendanceStats.attendedPercent} />% Attending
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
                      <CountUpValue value={`${attendanceStats.presentCount}/${attendanceStats.total}`} />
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
          <ScrollReveal delay={120} direction="up" className="h-full">
            <Card className="h-full p-5 flex flex-col justify-between gap-4 dashboard-card-glow">
              <div className="space-y-3">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <h3 className="font-display text-base font-bold text-ink">All Employees Today</h3>
                  <div className="grid grid-cols-2 gap-1.5 sm:flex sm:items-center sm:shrink-0">
                    <Select
                      value={attFilterSite}
                      onChange={(e) => setAttFilterSite(e.target.value)}
                      className="h-8 w-full sm:w-[6.8rem] px-2 text-[11px] font-medium bg-canvas rounded-lg"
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
                      className="h-8 w-full sm:w-[5.8rem] px-2 text-[11px] font-medium bg-canvas rounded-lg"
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
                          className="rounded-xl border border-line bg-surface transition-all duration-200 hover:border-brand/40"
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
                            <div className="mx-2.5 mb-2.5 rounded-lg bg-canvas/70 px-2.5 py-2 text-[11px] space-y-1 animate-fade-in">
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
        </section>

        {/* Scroll-Depth Lower Band: Payroll Cycle, Live Action Queues & Compliance Pulse */}
        <section id="dash-pulse" ref={pulseRef} className={`scroll-mt-16 grid grid-cols-1 gap-5 ${isMobileShell ? '' : 'lg:grid-cols-3'}`}>
          {/* Payroll Cycle Scroll-Animated Card */}
          <ScrollReveal delay={40} direction="up" className="h-full">
            <Card className="h-full p-5 flex flex-col justify-between gap-4 dashboard-card-glow">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
                      <Wallet className="h-4 w-4" aria-hidden />
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-display text-base font-bold text-ink truncate">Payroll Cycle Pulse</h3>
                      <p className="text-[11px] text-muted truncate">
                        {activeCycleRecord ? `${activeCycleRecord.month} ${activeCycleRecord.year}` : 'Current Cycle'}
                      </p>
                    </div>
                  </div>
                  <Badge tone={salaryProgress >= 90 ? 'sage' : 'brand'} dot>
                    <CountUpValue value={salaryProgress} />%
                  </Badge>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="text-muted">Processed Salaries</span>
                    <span className="font-semibold text-ink">
                      <CountUpValue
                        value={`${activeCycleRecord?.processed ?? hr.payroll.processed}/${activeCycleRecord?.total ?? attendanceStats.total}`}
                      />
                    </span>
                  </div>
                  <div className="h-3 w-full overflow-hidden rounded-full bg-canvas">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r from-brand via-[#FF7E3E] to-[#FF9B66] transition-[width] duration-500 ease-out ${
                        pulseAnimated ? 'animate-shimmer-sweep' : ''
                      }`}
                      style={{ width: pulseAnimated ? `${Math.min(100, Math.max(salaryProgress, 6))}%` : '0%' }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div className="rounded-xl border border-line bg-canvas/50 p-3">
                    <p className="text-[11px] text-muted">Active Cycles</p>
                    <p className="mt-1 font-display text-lg font-bold text-ink">
                      <CountUpValue value={payrollCycles.length} />
                    </p>
                  </div>
                  <div className="rounded-xl border border-line bg-canvas/50 p-3">
                    <p className="text-[11px] text-muted">Advance Requests</p>
                    <p className="mt-1 font-display text-lg font-bold text-brand">
                      <CountUpValue value={pendingAdvancesCount} /> pending
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate(safePath('/hr/payroll/monthly', '/hr/salary-status'))}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#1B2E3C] py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#13222d]"
              >
                <span>{canAccessPath(activeRole.id, '/hr/payroll/monthly') ? 'Manage Monthly Payroll' : 'Check Salary Status'}</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
              </button>
            </Card>
          </ScrollReveal>

          {/* Operations & Support Action Queue */}
          <ScrollReveal delay={80} direction="up" className="h-full">
            <Card className="h-full p-5 flex flex-col justify-between gap-4 dashboard-card-glow">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-base font-bold text-ink">Live Action Queues</h3>
                  <Badge tone="brand" dot>
                    Workspace
                  </Badge>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => navigate(safePath('/support/advance-salary', '/hr/attendance'))}
                    className="rounded-xl border border-line bg-canvas/50 p-3 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/45"
                  >
                    <div className="flex items-center justify-between">
                      <HandCoins className="h-4 w-4 text-brand" aria-hidden />
                      <ArrowUpRight className="h-3.5 w-3.5 text-faint" aria-hidden />
                    </div>
                    <p className="mt-2 font-display text-lg font-bold text-ink">
                      <CountUpValue value={pendingAdvancesCount} />
                    </p>
                    <p className="text-[11px] text-muted truncate">Pending Advances</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => navigate(safePath('/support/bank-details', '/hr/attendance'))}
                    className="rounded-xl border border-line bg-canvas/50 p-3 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/45"
                  >
                    <div className="flex items-center justify-between">
                      <Landmark className="h-4 w-4 text-sky" aria-hidden />
                      <ArrowUpRight className="h-3.5 w-3.5 text-faint" aria-hidden />
                    </div>
                    <p className="mt-2 font-display text-lg font-bold text-ink">
                      <CountUpValue value={dashboardData.accounting.pendingBankDetails} />
                    </p>
                    <p className="text-[11px] text-muted truncate">Bank Verifications</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => navigate(safePath('/support/queries', '/hr/attendance'))}
                    className="rounded-xl border border-line bg-canvas/50 p-3 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/45"
                  >
                    <div className="flex items-center justify-between">
                      <CalendarClock className="h-4 w-4 text-gold" aria-hidden />
                      <ArrowUpRight className="h-3.5 w-3.5 text-faint" aria-hidden />
                    </div>
                    <p className="mt-2 font-display text-lg font-bold text-ink">
                      <CountUpValue value={openQueriesCount} />
                    </p>
                    <p className="text-[11px] text-muted truncate">Open Queries</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => navigate(safePath('/recruitment/candidates', '/hr/employees'))}
                    className="rounded-xl border border-line bg-canvas/50 p-3 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/45"
                  >
                    <div className="flex items-center justify-between">
                      <UserPlus className="h-4 w-4 text-sage" aria-hidden />
                      <ArrowUpRight className="h-3.5 w-3.5 text-faint" aria-hidden />
                    </div>
                    <p className="mt-2 font-display text-lg font-bold text-ink">
                      <CountUpValue value={dashboardData.recruitment.totalCandidates} />
                    </p>
                    <p className="text-[11px] text-muted truncate">Candidates Pool</p>
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate(safePath('/reports', '/hr/attendance'))}
                className="w-full rounded-xl border border-line bg-canvas/60 py-2 text-xs font-semibold text-ink transition-colors hover:border-brand/40 hover:bg-canvas"
              >
                {canAccessPath(activeRole.id, '/reports') ? 'Generate HR & Attendance Reports' : 'View Attendance Log'}
              </button>
            </Card>
          </ScrollReveal>

          {/* Compliance & Work Sites Summary Card */}
          <ScrollReveal delay={120} direction="up" className="h-full">
            <Card className="h-full p-5 flex flex-col justify-between gap-4 dashboard-card-glow">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
                      <FolderCheck className="h-4 w-4" aria-hidden />
                    </span>
                    <h3 className="font-display text-base font-bold text-ink truncate">Sites & Compliance</h3>
                  </div>
                  <Badge tone="sage" dot>
                    <CountUpValue value={sitesList.length} /> Sites
                  </Badge>
                </div>

                <div className="space-y-2">
                  {siteBars.slice(0, 3).map((site, idx) => (
                    <div
                      key={site.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-line bg-canvas/50 px-3 py-2 text-xs transition-transform duration-200 hover:translate-x-0.5"
                      style={{ transitionDelay: `${idx * 45}ms` }}
                    >
                      <span className="font-medium text-ink truncate">{site.label}</span>
                      <span className="shrink-0 font-semibold text-brand">
                        {site.present}/{site.total} present
                      </span>
                    </div>
                  ))}
                </div>

                <div className="rounded-xl border border-line bg-surface p-3 flex items-center justify-between gap-2 text-xs">
                  <span className="text-muted">Compliance & Invoices</span>
                  <span className="font-semibold text-ink">
                    {invoiceList.length} inv · {complianceList.filter((d) => d.status !== 'valid').length} due
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate(safePath('/accounting', '/hr/attendance'))}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand py-2.5 text-xs font-semibold text-white transition-colors hover:bg-brand-deep"
              >
                <span>
                  {canAccessPath(activeRole.id, '/accounting') ? 'Open Accounting & Compliance' : 'Open Attendance'}
                </span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
              </button>
            </Card>
          </ScrollReveal>
        </section>

        {/* Accounting & Statutory Compliance Strip for Management/Accounts */}
        {activeRole.id === 'management-accounts' && (
          <ScrollReveal delay={60} direction="up">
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
              className="p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between cursor-pointer dashboard-card-glow hover:-translate-y-0.5"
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
      )}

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

      {/* On Leave / Away Today Modal */}
      <Modal
        open={leaveListOpen}
        onClose={() => setLeaveListOpen(false)}
        title="On Leave / Away Today"
        description={`Employees marked On Leave, Absent or Half-Day on ${selectedDate}.`}
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setLeaveListOpen(false)}>
              Close
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                setLeaveListOpen(false)
                setLeaveModalOpen(true)
              }}
            >
              Leave Approvals ({leaveRequests.filter((l) => l.status === 'pending').length})
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                setLeaveListOpen(false)
                navigate('/hr/attendance')
              }}
            >
              Open Attendance
            </Button>
          </>
        }
      >
        {attendanceStats.awayList.length === 0 ? (
          <div className="rounded-xl border border-sage/30 bg-sage/10 p-4 flex items-center gap-2.5 text-xs text-sage font-medium">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>100% attendance — nobody is on leave or absent on {selectedDate}.</span>
          </div>
        ) : (
          <div className="space-y-2.5">
            {attendanceStats.awayList.map((row) => (
              <div
                key={row.employee.id}
                className="flex items-center justify-between gap-2.5 rounded-xl border border-line bg-canvas/60 p-3"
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
      </Modal>

      {/* Site Drill-Down Modal */}
      <Modal
        open={Boolean(drillSite)}
        onClose={() => setDrillSiteId(null)}
        title={drillSite?.name ?? 'Site Attendance'}
        description={drillSite ? `Site Manager: ${drillSite.siteManager || 'Assigned Lead'} · ${drillSite.address || ''}` : ''}
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDrillSiteId(null)}>
              Close
            </Button>
            {drillSite && canMarkAttendance && (
              <Button
                variant="primary"
                onClick={() => {
                  handleMarkSiteAllPresent(drillSite.id)
                  setDrillSiteId(null)
                }}
              >
                Mark All Present
              </Button>
            )}
          </>
        }
      >
        <div className="space-y-2.5">
          {drillSite && (
            <div className="flex items-center gap-2 rounded-xl border border-line bg-canvas/50 px-3 py-2 text-xs text-muted">
              <MapPin className="h-3.5 w-3.5 text-brand shrink-0" />
              <span className="truncate">{drillSite.address || drillSite.code}</span>
            </div>
          )}
          {drillSiteRows.length === 0 ? (
            <p className="py-4 text-center text-xs text-muted">No employees assigned to this site.</p>
          ) : (
            drillSiteRows.map((row) => (
              <div
                key={row.employee.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-line bg-surface p-2.5"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Avatar name={row.employee.fullName} size="sm" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-ink truncate">{row.employee.fullName}</p>
                    <p className="text-[11px] text-muted truncate">
                      {row.employee.employeeCode} · {row.employee.designation}
                    </p>
                  </div>
                </div>
                <Badge tone={row.status === 'present' ? 'sage' : row.status === 'leave' ? 'gold' : 'danger'} dot>
                  {STATUS_LABEL[row.status]}
                </Badge>
              </div>
            ))
          )}
        </div>
      </Modal>
    </div>
  )
}
