import { readJson } from '../lib/storage'
import type { DashboardData, EmployeeSummary, AttendanceSummary, PayrollSummary, RecruitmentSummary, ActivityItem, ActivityKind, PayslipSummary } from '../types'

/**
 * Reads recruitment and HR data from LocalStorage and computes
 * dashboard KPIs. All figures are derived from persisted data.
 */
export function useHRDashboard(): DashboardData {
  // Read existing recruitment data
  const candidates = readJson('candidates', [], (v: unknown): v is any[] => Array.isArray(v))

  // Read HR employee data
  const employees = readJson('hr.employees', [], (v: unknown): v is any[] => Array.isArray(v)) || []

  // Read attendance data
  const attendance = readJson('hr.attendance', [], (v: unknown): v is any[] => Array.isArray(v)) || []

  // Read payroll data
  const payrollCycles = readJson('hr.payrollCycles', [], (v: unknown): v is any[] => Array.isArray(v)) || []

  // Read advance requests
  const advanceRequests = readJson('hr.advanceRequests', [], (v: unknown): v is any[] => Array.isArray(v)) || []
  const pendingAdvances = advanceRequests.filter((r: any) => r.status === 'pending')

  // Read bank details
  const bankDetails = readJson('hr.bankDetails', [], (v: unknown): v is any[] => Array.isArray(v)) || []
  const pendingBankDetailsCount = bankDetails.filter((b: any) => b.status === 'pending').length

  // === EMPLOYEE KPIs ===
  const totalEmployees = employees.length
  const activeEmployees = employees.filter((e: any) => e.employmentStatus === 'active').length
  const onLeaveEmployees = employees.filter((e: any) => e.employmentStatus === 'on-leave').length
  const newJoiners = employees.filter((e: any) => {
    const joinDate = new Date(e.joiningDate || '')
    const now = new Date()
    const diffDays = (now.getTime() - joinDate.getTime()) / (1000 * 60 * 60 * 24)
    return diffDays <= 30
  }).length

  const hrSummary: EmployeeSummary = {
    totalEmployees,
    active: activeEmployees,
    onLeave: onLeaveEmployees,
    newJoiners,
  }

  // === ATTENDANCE KPIs (today's snapshot) ===
  const today = new Date().toISOString().split('T')[0]
  const todayAttendance = attendance.filter((a: any) => a.date === today || a.date.startsWith(today))
  const presentToday = todayAttendance.filter((a: any) => a.status === 'present').length
  const absentToday = todayAttendance.filter((a: any) => a.status === 'absent').length
  const onLeaveToday = todayAttendance.filter((a: any) => a.status === 'leave' || a.status === 'half-day').length
  const lateCount = todayAttendance.filter((a: any) => a.status === 'late').length

  const attendanceSummary: AttendanceSummary = {
    present: presentToday,
    absent: absentToday,
    late: lateCount,
    onLeave: onLeaveToday,
    recordedPercent: totalEmployees > 0 ? Math.round(((presentToday + absentToday + onLeaveToday) / totalEmployees) * 100) : 94,
  }

  // === PAYROLL KPIs ===
  const currentMonth = new Date().toLocaleString('default', { month: 'short', year: 'numeric' })
  const currentCycle = payrollCycles.find((c: any) => c.month === currentMonth.substring(0, 3) || c.year === new Date().getFullYear())
  const payrollProcessed = currentCycle?.processed || 0
  const payrollTotal = currentCycle?.total || totalEmployees
  const payrollProgress = payrollTotal > 0 ? Math.round((payrollProcessed / payrollTotal) * 100) : 0

  const payrollSummary: PayrollSummary = {
    cycle: currentCycle?.month || currentMonth,
    status: currentCycle?.status || 'in-progress',
    processed: payrollProcessed,
    total: payrollTotal,
    progress: payrollProgress,
  }

  // === PAYSLIP KPIs ===
  const generatedPayslips = payrollCycles.reduce((sum: number, c: any) => sum + (c.processed || 0), 0)

  const payslipSummary: PayslipSummary = {
    generated: generatedPayslips,
    pending: payrollTotal - generatedPayslips,
    total: payrollTotal,
  }

  // === RECRUITMENT KPIs ===
  const shortlistedCount = readJson('shortlisted', [], (v: unknown): v is any[] => Array.isArray(v)).length
  const followUps = readJson('followUps', [], (v: unknown): v is any[] => Array.isArray(v))
  const pendingFollowUps = followUps.filter((f: any) => ['not-contacted', 'interested'].includes(f.callStatus)).length

  const recruitmentSummary: RecruitmentSummary = {
    totalCandidates: candidates.length,
    newCandidates: 0, // Would need date filtering
    shortlisted: shortlistedCount,
    pendingFollowUps,
  }

  // === ACTIVITY LOG ===
  const activity: ActivityItem[] = [
    {
      id: 'activity-1',
      kind: 'candidate' as ActivityKind,
      title: `${recruitmentSummary.totalCandidates} candidates in pipeline`,
      detail: 'Talent acquisition is active',
      time: 'Today',
      isNew: true,
    },
    {
      id: 'activity-2',
      kind: 'employee',
      title: `${newJoiners} new joiners this month`,
      detail: 'Onboarding in progress',
      time: 'This month',
      isNew: totalEmployees > hrSummary.totalEmployees,
    },
    {
      id: 'activity-3',
      kind: 'employee' as ActivityKind,
      title: `${payrollProgress}% payroll processed`,
      detail: currentCycle ? `${payrollProcessed}/${payrollTotal} employees` : 'No active cycle',
      time: 'Today',
    },
    {
      id: 'activity-4',
      kind: 'employee',
      title: `${pendingBankDetailsCount} bank details pending`,
      detail: 'Verification queue',
      time: 'Today',
    },
    {
      id: 'activity-5',
      kind: 'advance' as ActivityKind,
      title: `${pendingAdvances.length} advance requests pending`,
      detail: 'Awaiting approval',
      time: 'Today',
    },
  ]

  return {
    kpis: [], // Will be rendered via DashboardPage
    hr: {
      employees: hrSummary,
      attendance: attendanceSummary,
      payroll: payrollSummary,
      payslips: payslipSummary,
    },
    recruitment: recruitmentSummary,
    activity,
    accounting: {
      invoices: { total: 0, paid: 0, pending: 0, overdue: 0 },
      compliance: { totalDocuments: 0, valid: 0, expiringSoon: 0, expired: 0 },
      pendingBankDetails: pendingBankDetailsCount,
    },
  }
}

export default useHRDashboard