import { readJson, writeJson } from './storage'
import type {
  AdvanceSalaryEntry,
  Attendance,
  AttendanceStatus,
  Employee,
  EmployeeQuery,
  LeaveRequest,
  LeaveType,
  ShiftId,
} from '../types'
import type { ComplianceDocRecord } from '../data/seedDemoWorkspace'

export interface ShiftDefinition {
  id: ShiftId
  label: string
  shortLabel: string
  startTime: string // HH:MM (24h)
  endTime: string
  graceMinutes: number
  standardHours: number
}

export const SHIFTS: Record<ShiftId, ShiftDefinition> = {
  'shift-a': {
    id: 'shift-a',
    label: 'Shift A (06:00 – 14:00)',
    shortLabel: 'Shift A',
    startTime: '06:00',
    endTime: '14:00',
    graceMinutes: 15,
    standardHours: 8,
  },
  general: {
    id: 'general',
    label: 'General (09:00 – 18:00)',
    shortLabel: 'General',
    startTime: '09:00',
    endTime: '18:00',
    graceMinutes: 15,
    standardHours: 9,
  },
  'shift-b': {
    id: 'shift-b',
    label: 'Shift B (14:00 – 22:00)',
    shortLabel: 'Shift B',
    startTime: '14:00',
    endTime: '22:00',
    graceMinutes: 15,
    standardHours: 8,
  },
}

function parseMinutes(hhmm: string): number | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(hhmm.trim())
  if (!match) return null
  const h = Number(match[1])
  const m = Number(match[2])
  if (h < 0 || h > 23 || m < 0 || m > 59) return null
  return h * 60 + m
}

export interface TimingEvaluation {
  lateMinutes: number
  workedHours: number
  overtimeHours: number
  recommendedStatus: AttendanceStatus
  summary: string
}

/**
 * Evaluates check-in / check-out times against shift start and grace period.
 * Automatically flags late arrivals (> 15 min grace) and half-days (< 4.5h worked).
 */
export function evaluateAttendanceTiming(
  shiftId: ShiftId,
  checkInTime?: string,
  checkOutTime?: string,
): TimingEvaluation {
  const shift = SHIFTS[shiftId] ?? SHIFTS.general
  const shiftStart = parseMinutes(shift.startTime) ?? 540
  const inMin = checkInTime ? parseMinutes(checkInTime) : null
  const outMin = checkOutTime ? parseMinutes(checkOutTime) : null

  const lateMinutes = inMin !== null ? Math.max(0, inMin - (shiftStart + shift.graceMinutes)) : 0
  let workedHours = 0
  if (inMin !== null && outMin !== null) {
    const diff = outMin >= inMin ? outMin - inMin : 24 * 60 - inMin + outMin
    workedHours = Math.round((diff / 60) * 10) / 10
  }
  const overtimeHours =
    workedHours > shift.standardHours
      ? Math.round((workedHours - shift.standardHours) * 10) / 10
      : 0

  let recommendedStatus: AttendanceStatus = 'present'
  if (workedHours > 0 && workedHours < 4.5) {
    recommendedStatus = 'half-day'
  } else if (lateMinutes > 0) {
    recommendedStatus = 'late'
  }

  const parts: string[] = []
  if (inMin !== null) parts.push(`In ${checkInTime}`)
  if (outMin !== null) parts.push(`Out ${checkOutTime} (${workedHours}h)`)
  if (lateMinutes > 0) parts.push(`Late +${lateMinutes}m`)
  if (overtimeHours > 0) parts.push(`OT +${overtimeHours}h`)

  return {
    lateMinutes,
    workedHours,
    overtimeHours,
    recommendedStatus,
    summary: parts.length > 0 ? parts.join(' · ') : `${shift.shortLabel} scheduled`,
  }
}

export interface EmployeePayrollSnapshot {
  presentDays: number
  leaveDays: number
  halfDays: number
  lateDays: number
  absentDays: number
  payableDays: number
  overtimeHours: number
  earnedGross: number
  overtimeBonus: number
  advanceEmi: number
  pfEstimate: number
  estimatedNetPay: number
}

export function computeEmployeeMonthlySnapshot(
  employee: Employee,
  attendanceRecords: Attendance[],
  advances: AdvanceSalaryEntry[],
  monthPrefix = '2026-12',
): EmployeePayrollSnapshot {
  const logs = attendanceRecords.filter(
    (a) =>
      (a.employeeId === employee.id || a.employeeCode === employee.employeeCode) &&
      a.date.startsWith(monthPrefix),
  )

  const presentDays = logs.filter((l) => l.status === 'present').length
  const leaveDays = logs.filter((l) => l.status === 'leave').length
  const halfDays = logs.filter((l) => l.status === 'half-day').length
  const lateDays = logs.filter((l) => l.status === 'late').length
  const absentDays = logs.filter((l) => l.status === 'absent').length
  const overtimeHours = logs.reduce((sum, l) => sum + (l.overtimeHours ?? 0), 0)

  // If sparse month logs exist in demo, extrapolate baseline 26-day cycle minus recorded absences/half-days
  const recordedCount = logs.length
  const baselineDays = recordedCount > 0 ? Math.max(recordedCount - absentDays - halfDays * 0.5, 26 - absentDays - halfDays * 0.5) : 26
  const payableDays = Math.max(0, Math.round(baselineDays * 10) / 10)
  const perDay = employee.perDayWage || 850
  const earnedGross = Math.round(payableDays * perDay)
  const overtimeBonus = Math.round((perDay / 8) * 1.5 * overtimeHours)
  const pfEstimate = Math.round(earnedGross * 0.08)

  const activeAdvances = advances.filter(
    (a) =>
      (a.employeeId === employee.id || a.employeeCode === employee.employeeCode) &&
      a.status === 'approved' &&
      a.remainingBalance > 0,
  )
  const advanceEmi = activeAdvances.reduce(
    (sum, a) => sum + Math.min(a.repaymentSchedule?.amountPerMonth || a.amount, a.remainingBalance),
    0,
  )

  const estimatedNetPay = Math.max(0, earnedGross + overtimeBonus - pfEstimate - advanceEmi)

  return {
    presentDays: presentDays || (employee.employmentStatus === 'active' ? 24 : 20),
    leaveDays: leaveDays || (employee.employmentStatus === 'on-leave' ? 2 : 1),
    halfDays,
    lateDays,
    absentDays,
    payableDays,
    overtimeHours,
    earnedGross,
    overtimeBonus,
    advanceEmi,
    pfEstimate,
    estimatedNetPay,
  }
}

export interface AdvanceEligibility {
  monthlyWage: number
  activeBalance: number
  maxEligible: number
  riskLevel: 'low' | 'medium' | 'high'
  reason: string
}

export function computeAdvanceEligibility(
  employee: Employee,
  advances: AdvanceSalaryEntry[],
): AdvanceEligibility {
  const monthlyWage = Math.round((employee.perDayWage || 850) * 26)
  const activeBalance = advances
    .filter(
      (a) =>
        (a.employeeId === employee.id || a.employeeCode === employee.employeeCode) &&
        (a.status === 'approved' || a.status === 'pending' || a.status === 'verified') &&
        a.remainingBalance > 0,
    )
    .reduce((sum, a) => sum + a.remainingBalance, 0)

  const halfWageCap = Math.round(monthlyWage * 0.5)
  const maxEligible = Math.max(0, halfWageCap - activeBalance)

  let riskLevel: 'low' | 'medium' | 'high' = 'low'
  let reason = `Eligible up to 50% of monthly wage (₹${halfWageCap.toLocaleString('en-IN')}).`
  if (maxEligible === 0) {
    riskLevel = 'high'
    reason = `Active advance balance (₹${activeBalance.toLocaleString('en-IN')}) has reached the 50% monthly wage cap.`
  } else if (activeBalance > 0) {
    riskLevel = 'medium'
    reason = `Existing unpaid balance ₹${activeBalance.toLocaleString('en-IN')} deducted from cap.`
  }

  return { monthlyWage, activeBalance, maxEligible, riskLevel, reason }
}

export function getDateRange(fromDate: string, toDate: string): string[] {
  const start = new Date(`${fromDate}T00:00:00`)
  const end = new Date(`${toDate}T00:00:00`)
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) {
    return [fromDate]
  }
  const dates: string[] = []
  const cursor = new Date(start)
  let guard = 0
  while (cursor <= end && guard < 31) {
    const y = cursor.getFullYear()
    const m = String(cursor.getMonth() + 1).padStart(2, '0')
    const d = String(cursor.getDate()).padStart(2, '0')
    dates.push(`${y}-${m}-${d}`)
    cursor.setDate(cursor.getDate() + 1)
    guard += 1
  }
  return dates
}

export function submitLeaveRequest(input: {
  employee: Employee
  leaveType: LeaveType
  fromDate: string
  toDate: string
  reason: string
}): LeaveRequest {
  const existing = readJson<LeaveRequest[]>('hr.leaveRequests', [], (v): v is LeaveRequest[] => Array.isArray(v)) || []
  const dates = getDateRange(input.fromDate, input.toDate)
  const created: LeaveRequest = {
    id: `lv-${Date.now().toString(36)}`,
    employeeId: input.employee.id,
    employeeCode: input.employee.employeeCode,
    employeeName: input.employee.fullName,
    workSite: input.employee.workSite,
    leaveType: input.leaveType,
    fromDate: input.fromDate,
    toDate: input.toDate,
    days: dates.length,
    reason: input.reason.trim(),
    status: 'pending',
    appliedAt: new Date().toISOString(),
  }
  const updated = [created, ...existing]
  writeJson('hr.leaveRequests', updated)
  window.dispatchEvent(new CustomEvent('yokohama:leave-updated'))
  return created
}

export function reviewLeaveRequest(
  requestId: string,
  decision: 'approved' | 'rejected',
  reviewerName: string,
  reviewNote?: string,
): LeaveRequest | null {
  const existing = readJson<LeaveRequest[]>('hr.leaveRequests', [], (v): v is LeaveRequest[] => Array.isArray(v)) || []
  const target = existing.find((r) => r.id === requestId)
  if (!target) return null

  const now = new Date().toISOString()
  const updatedReq: LeaveRequest = {
    ...target,
    status: decision,
    reviewedBy: reviewerName,
    reviewedAt: now,
    reviewNote: reviewNote?.trim() || (decision === 'approved' ? 'Approved' : 'Rejected'),
  }

  writeJson(
    'hr.leaveRequests',
    existing.map((r) => (r.id === requestId ? updatedReq : r)),
  )

  // If approved, automatically sync 'leave' attendance entries for every day in range
  if (decision === 'approved') {
    const employees = readJson<Employee[]>('hr.employees', [], (v): v is Employee[] => Array.isArray(v)) || []
    const emp = employees.find((e) => e.id === target.employeeId || e.employeeCode === target.employeeCode)
    const attendance = readJson<Attendance[]>('hr.attendance', [], (v): v is Attendance[] => Array.isArray(v)) || []
    const dates = getDateRange(target.fromDate, target.toDate)

    let nextAttendance = [...attendance]
    dates.forEach((date) => {
      nextAttendance = nextAttendance.filter(
        (a) => !(a.employeeCode === target.employeeCode && a.date === date),
      )
      nextAttendance.unshift({
        id: `att-${Date.now().toString(36)}-${date}`,
        employeeId: target.employeeId,
        employeeCode: target.employeeCode,
        employeeName: target.employeeName,
        company: emp?.company ?? 'comp-yokohama-india',
        workSite: target.workSite,
        date,
        status: 'leave',
        source: 'manual',
        remarks: `Approved ${target.leaveType} leave: ${target.reason}`,
        createdAt: now,
        updatedAt: now,
      })
    })
    writeJson('hr.attendance', nextAttendance)
    window.dispatchEvent(new CustomEvent('yokohama:attendance-updated', { detail: { date: target.fromDate } }))
  }

  window.dispatchEvent(new CustomEvent('yokohama:leave-updated'))
  return updatedReq
}

export interface HrInsightItem {
  id: string
  tone: 'brand' | 'sage' | 'gold' | 'danger' | 'sky'
  title: string
  detail: string
  ctaLabel: string
  actionType: 'leave-modal' | 'route'
  path?: string
}

export function generateHrInsights(params: {
  leaveRequests: LeaveRequest[]
  advances: AdvanceSalaryEntry[]
  queries: EmployeeQuery[]
  complianceDocs: ComplianceDocRecord[]
  absentCount: number
  lateCount: number
}): HrInsightItem[] {
  const insights: HrInsightItem[] = []
  const pendingLeaves = params.leaveRequests.filter((l) => l.status === 'pending').length
  const pendingAdvances = params.advances.filter((a) => a.status === 'pending').length
  const openQueries = params.queries.filter((q) => q.status !== 'resolved' && q.status !== 'rejected').length
  const dueDocs = params.complianceDocs.filter((d) => d.status !== 'valid').length

  if (pendingLeaves > 0) {
    insights.push({
      id: 'insight-leave',
      tone: 'gold',
      title: `${pendingLeaves} Leave Request${pendingLeaves > 1 ? 's' : ''} Pending`,
      detail: 'Approve to auto-sync shift attendance & leave balance.',
      ctaLabel: 'Review',
      actionType: 'leave-modal',
    })
  }
  if (pendingAdvances > 0) {
    insights.push({
      id: 'insight-adv',
      tone: 'brand',
      title: `${pendingAdvances} Advance Approval${pendingAdvances > 1 ? 's' : ''} Waiting`,
      detail: 'Verify eligibility cap & recovery schedule.',
      ctaLabel: 'Open',
      actionType: 'route',
      path: '/support/advance-salary',
    })
  }
  if (params.absentCount > 0 || params.lateCount > 0) {
    insights.push({
      id: 'insight-att',
      tone: 'danger',
      title: `${params.absentCount} Absent · ${params.lateCount} Late Today`,
      detail: 'Review shift logs before payroll lock.',
      ctaLabel: 'Check',
      actionType: 'route',
      path: '/hr/attendance',
    })
  }
  if (openQueries > 0) {
    insights.push({
      id: 'insight-queries',
      tone: 'sky',
      title: `${openQueries} Open Employee Quer${openQueries > 1 ? 'ies' : 'y'}`,
      detail: 'Pending HR or wage clarification response.',
      ctaLabel: 'Reply',
      actionType: 'route',
      path: '/support/queries',
    })
  }
  if (dueDocs > 0) {
    insights.push({
      id: 'insight-comp',
      tone: 'gold',
      title: `${dueDocs} Compliance Doc${dueDocs > 1 ? 's' : ''} Need Renewal`,
      detail: 'Statutory licence or safety audit due.',
      ctaLabel: 'Inspect',
      actionType: 'route',
      path: '/accounting/compliance',
    })
  }

  return insights
}
