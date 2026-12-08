import { useState, useCallback } from 'react'
import { readJson, writeJson } from '../lib/storage'
import type { PayrollCycle, PayrollEntry, Employee, Attendance, SalaryStructure, AdvanceSalaryEntry, AdvanceDeductionEntry, PayrollStatus } from '../types'

const PAYROLL_CYCLES_KEY = 'hr.payrollCycles'
const PAYROLL_ENTRIES_KEY = 'hr.payrollEntries'

export function usePayrollProcessor() {
  const [payrollCycles, setPayrollCycles] = useState<PayrollCycle[]>(() => {
    return readJson<PayrollCycle[]>(
      PAYROLL_CYCLES_KEY,
      [],
      (v: unknown): v is PayrollCycle[] => Array.isArray(v)
    ) || []
  })

  const employees = readJson('hr.employees', [], (v: unknown): v is Employee[] => Array.isArray(v)) || []
  const attendance = readJson('hr.attendance', [], (v: unknown): v is Attendance[] => Array.isArray(v)) || []
  const salaryStructures = readJson('hr.salaryStructures', [], (v: unknown): v is SalaryStructure[] => Array.isArray(v)) || []
  const advanceRequests = readJson('hr.advanceRequests', [], (v: unknown): v is AdvanceSalaryEntry[] => Array.isArray(v)) || []

  const currentMonth = new Date().toLocaleString('default', { month: 'short', year: 'numeric' })
  const currentYear = new Date().getFullYear()

  const currentCycle = payrollCycles.find((c) => {
    return c.month === new Date().toLocaleString('default', { month: 'short' }) ||
           (c.year === currentYear && c.month)
  })

  // Calculate payroll for a cycle with proper advance deduction tracking
  const calculatePayroll = useCallback((cycleId: string, company?: string, site?: string): PayrollEntry[] => {
    const activeEmployees = employees.filter((e) => {
      if (e.employmentStatus !== 'active') return false
      if (company && e.company !== company) return false
      if (site && e.workSite !== site) return false
      return true
    })

    const cycle = payrollCycles.find(c => c.id === cycleId)
    const cycleMonth = cycle?.month || new Date().toLocaleString('default', { month: 'short' })
    const cycleYear = cycle?.year || new Date().getFullYear()

    const monthNames = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']
    const cycleMonthIdx = monthNames.indexOf(cycleMonth.slice(0, 3).toLowerCase())
    const monthMatchedAttendance =
      cycleMonthIdx >= 0
        ? attendance.filter((a) => {
            if (a.status === 'pending') return false
            const parsed = new Date(`${a.date}T00:00:00`)
            return !Number.isNaN(parsed.getTime()) && parsed.getMonth() === cycleMonthIdx && parsed.getFullYear() === cycleYear
          })
        : []
    const cycleAttendance =
      monthMatchedAttendance.length > 0
        ? monthMatchedAttendance
        : attendance.filter((a) => a.status !== 'pending')

    const savedEntries =
      readJson<PayrollEntry[]>(PAYROLL_ENTRIES_KEY, [], (v: unknown): v is PayrollEntry[] => Array.isArray(v)) || []

    return activeEmployees.map((emp) => {
      // Find active salary structure
      const salaryStruct = salaryStructures.find((s) => {
        if (!s.isActive) return false
        if (s.company && s.company !== emp.company) return false
        if (s.site && s.site !== emp.workSite) return false
        return true
      })

      const perDayRate = salaryStruct?.perDayRate || emp.perDayWage || 0
      const basicSalary = salaryStruct?.basicSalary || perDayRate * 26

      // Calculate attendance
      const empAttendance = cycleAttendance.filter((a) => a.employeeId === emp.id || a.employeeCode === emp.employeeCode)
      const presentDays = empAttendance.filter((a) => a.status === 'present').length
      const absentDays = empAttendance.filter((a) => a.status === 'absent').length
      const halfDays = empAttendance.filter((a) => a.status === 'half-day' || a.status === 'late').length
      const leaveDays = empAttendance.filter((a) => a.status === 'leave').length
      const workingDays = 26 // Standard calendar

      // Calculate earnings without double-counting basic salary
      const effectivePaidDays = empAttendance.length > 0
        ? Math.min(workingDays, presentDays + halfDays * 0.5 + leaveDays)
        : workingDays
      const attendanceBasedSalary =
        perDayRate > 0
          ? Math.round(effectivePaidDays * perDayRate)
          : Math.round((basicSalary / workingDays) * effectivePaidDays)
      const hraAllowance = salaryStruct?.allowanceHra || 0
      const conveyanceAllowance = salaryStruct?.allowanceConveyance || 0
      const specialAllowance = salaryStruct?.allowanceSpecial || 0
      const extraAllowances = salaryStruct
        ? Object.values(salaryStruct.otherAllowances || {}).reduce((sum, v) => sum + (v || 0), 0)
        : 0
      const totalAllowances = hraAllowance + conveyanceAllowance + specialAllowance + extraAllowances

      // Calculate deductions
      const pfDeduction = salaryStruct?.pfDeduction || 0
      const rationDeduction = salaryStruct?.rationDeduction || 0
      const otherDeductions = salaryStruct
        ? Object.values(salaryStruct.otherDeductions || {}).reduce((sum, v) => sum + (v || 0), 0)
        : 0

      // Advance deductions - properly track per-cycle deductions
      const empAdvances = advanceRequests.filter((a: AdvanceSalaryEntry) => 
        a.employeeId === emp.id && a.status === 'approved' && a.remainingBalance > 0
      )
      
      // For this cycle, we deduct a portion of each approved advance
      // Standard: deduct up to the monthly repayment amount, or remaining balance
      let totalAdvanceDeduction = 0
      const advanceDeductionDetails: AdvanceDeductionEntry[] = []
      
      empAdvances.forEach(advance => {
        const monthlyRepayment = advance.repaymentSchedule?.amountPerMonth || advance.amount
        const deductAmount = Math.min(monthlyRepayment, advance.remainingBalance)
        totalAdvanceDeduction += deductAmount
        
        // Create deduction entry for tracking
        advanceDeductionDetails.push({
          id: crypto.randomUUID(),
          advanceId: advance.id,
          payrollCycleId: cycleId,
          month: cycleMonth,
          year: cycleYear,
          deductedAmount: deductAmount,
          deductedBy: 'system',
          deductedAt: new Date().toISOString(),
          notes: `Monthly deduction for advance ${advance.referenceNumber}`
        })
      })

      const totalEarnings = attendanceBasedSalary + totalAllowances
      const totalDeductions = pfDeduction + rationDeduction + otherDeductions + totalAdvanceDeduction
      const netPayable = Math.max(0, totalEarnings - totalDeductions)

      const persisted = savedEntries.find(
        (p) => p.payrollCycleId === cycleId && p.employeeId === emp.id,
      )
      const isCycleFinalized = cycle?.status === 'finalized'
      const allowancesMap: Record<string, number> = {}
      if (hraAllowance) allowancesMap.HRA = hraAllowance
      if (conveyanceAllowance) allowancesMap.Conveyance = conveyanceAllowance
      if (specialAllowance) allowancesMap.Special = specialAllowance
      if (extraAllowances) allowancesMap.Other = extraAllowances

      return {
        id: persisted?.id || `pe-${cycleId}-${emp.id}`,
        payrollCycleId: cycleId,
        employeeId: emp.id,
        employeeCode: emp.employeeCode,
        employeeName: emp.fullName,
        company: emp.company,
        workSite: emp.workSite,
        workingDays,
        presentDays,
        absentDays,
        halfDays,
        leaveDays,
        basicSalary,
        allowances: allowancesMap,
        otherEarnings: {},
        totalEarnings,
        pfDeduction,
        rationDeduction,
        otherDeductions: otherDeductions ? { 'Other': otherDeductions } : {},
        advanceDeductions: totalAdvanceDeduction,
        totalDeductions,
        netPayable,
        paymentStatus: isCycleFinalized ? 'paid' : (persisted?.paymentStatus ?? 'pending'),
        status: isCycleFinalized ? 'finalized' : (persisted?.status ?? 'processing'),
        // Store advance deduction details for tracking
        advanceDeductionDetails,
      }
    }).filter(Boolean) as PayrollEntry[]
  }, [payrollCycles, employees, attendance, salaryStructures, advanceRequests])

  const createPayrollCycle = useCallback((company: string, workSite?: string): PayrollCycle => {
    const newCycle: PayrollCycle = {
      id: crypto.randomUUID(),
      month: currentMonth,
      year: currentYear,
      company,
      workSite,
      status: 'processing',
      processed: 0,
      total: 0,
      progress: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    const updated = [...payrollCycles, newCycle]
    setPayrollCycles(updated)
    writeJson(PAYROLL_CYCLES_KEY, updated)
    return newCycle
  }, [payrollCycles])

  const updatePayrollEntry = useCallback((payrollEntry: PayrollEntry & { advanceDeductionDetails?: AdvanceDeductionEntry[] }) => {
    // Store payroll entries in a separate key
    const payrollEntries = readJson<PayrollEntry[]>(PAYROLL_ENTRIES_KEY, [], (v: unknown): v is PayrollEntry[] => Array.isArray(v)) || []
    const updated = [...payrollEntries.filter((p) => p.id !== payrollEntry.id), payrollEntry]
    writeJson(PAYROLL_ENTRIES_KEY, updated)
  }, [])

  // Process advance deductions and update advance records
  const processAdvanceDeductions = useCallback((cycleId: string, userId: string) => {
    const payrollEntries = readJson<PayrollEntry[]>(PAYROLL_ENTRIES_KEY, [], (v: unknown): v is PayrollEntry[] => Array.isArray(v)) || []
    const cycleEntries = payrollEntries.filter(e => e.payrollCycleId === cycleId)
    const allAdvances = readJson<AdvanceSalaryEntry[]>('hr.advanceRequests', [], (v: unknown): v is AdvanceSalaryEntry[] => Array.isArray(v)) || []

    let updatedAdvances = [...allAdvances]
    let hasChanges = false

    cycleEntries.forEach(entry => {
      if (entry.advanceDeductions && entry.advanceDeductions > 0) {
        // Get the advance deduction details from the entry
        const advanceDetails = (entry as any).advanceDeductionDetails as AdvanceDeductionEntry[]
        
        if (advanceDetails && advanceDetails.length > 0) {
          advanceDetails.forEach(detail => {
            const advanceIndex = updatedAdvances.findIndex(a => a.id === detail.advanceId)
            if (advanceIndex >= 0) {
              const advance = updatedAdvances[advanceIndex]
              const newTotalDeducted = advance.totalDeducted + detail.deductedAmount
              const newRemainingBalance = advance.amount - newTotalDeducted
              
              updatedAdvances[advanceIndex] = {
                ...advance,
                totalDeducted: newTotalDeducted,
                remainingBalance: newRemainingBalance,
                status: newRemainingBalance <= 0 ? 'deducted' : 'approved',
                deductionHistory: [...advance.deductionHistory, detail],
                deductedAt: new Date().toISOString(),
                deductedBy: userId,
                deductedAmount: detail.deductedAmount,
                deductedMonth: detail.month,
              }
              hasChanges = true
            }
          })
        }
      }
    })

    if (hasChanges) {
      writeJson('hr.advanceRequests', updatedAdvances)
    }
  }, [])

  const finalizePayroll = useCallback((cycleId: string, userId: string) => {
    const activeCount = employees.filter((e) => e.employmentStatus === 'active').length
    const updated = payrollCycles.map((c) =>
      c.id === cycleId
        ? {
            ...c,
            status: 'finalized' as PayrollStatus,
            processed: activeCount || c.total || 1,
            total: activeCount || c.total || 1,
            progress: 100,
            finalizedBy: userId,
            finalizedAt: new Date().toISOString(),
          }
        : c
    )
    setPayrollCycles(updated)
    writeJson(PAYROLL_CYCLES_KEY, updated)
    const savedEntries =
      readJson<PayrollEntry[]>(PAYROLL_ENTRIES_KEY, [], (v: unknown): v is PayrollEntry[] => Array.isArray(v)) || []
    if (savedEntries.length > 0) {
      writeJson(
        PAYROLL_ENTRIES_KEY,
        savedEntries.map((p) =>
          p.payrollCycleId === cycleId ? { ...p, status: 'finalized', paymentStatus: 'paid' } : p,
        ),
      )
    }
  }, [employees, payrollCycles])

  return {
    payrollCycles,
    currentCycle,
    calculatePayroll,
    createPayrollCycle,
    updatePayrollEntry,
    finalizePayroll,
    processAdvanceDeductions,
    employees,
    attendance,
    salaryStructures,
    advanceRequests,
  }
}

export type { PayrollCycle, PayrollEntry, Employee, Attendance, SalaryStructure } from '../types'