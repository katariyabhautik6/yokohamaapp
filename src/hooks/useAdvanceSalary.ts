import { useState, useCallback, useMemo } from 'react'
import { readJson, writeJson } from '../lib/storage'
import type { 
  Employee, 
  Company, 
  WorkSite,
  AdvanceSalaryEntry,
  AdvanceDeductionEntry,
  AdvanceFormData,
  AdvanceWorkflowStatus,
  AdvanceStatus,
} from '../types'

const ADVANCE_REQUESTS_KEY = 'hr.advanceRequests'

export function useAdvanceSalary() {
  const [entries, setEntries] = useState<AdvanceSalaryEntry[]>(() => {
    return readJson<AdvanceSalaryEntry[]>(ADVANCE_REQUESTS_KEY, [], (v: unknown): v is AdvanceSalaryEntry[] => Array.isArray(v)) || []
  })

  const employees = readJson('hr.employees', [], (v: unknown): v is Employee[] => Array.isArray(v)) || []
  const companies = readJson('hr.companies', [], (v: unknown): v is Company[] => Array.isArray(v)) || []
  const sites = readJson('hr.sites', [], (v: unknown): v is WorkSite[] => Array.isArray(v)) || []

  const saveEntries = useCallback((data: AdvanceSalaryEntry[]) => {
    setEntries(data)
    writeJson(ADVANCE_REQUESTS_KEY, data)
  }, [])

  // Find employee by code
  const findEmployeeByCode = useCallback((code: string) => {
    return employees.find(e => e.employeeCode === code)
  }, [employees])

  // Search employees
  const searchEmployees = useCallback((query: string) => {
    if (!query.trim()) return []
    const q = query.toLowerCase()
    return employees.filter(e =>
      e.employeeCode.toLowerCase().includes(q) ||
      e.fullName.toLowerCase().includes(q) ||
      e.mobile.includes(q.replace(/\D/g, '')) ||
      e.workSite.toLowerCase().includes(q)
    )
  }, [employees])

  // Add new advance entry
  const addAdvance = useCallback((data: AdvanceFormData, currentUser: string) => {
    const employee = findEmployeeByCode(data.employeeCode)
    if (!employee) {
      throw new Error('Employee not found')
    }

    // Check for duplicate reference number
    const allEntries = readJson<AdvanceSalaryEntry[]>(ADVANCE_REQUESTS_KEY, [], (v: unknown): v is AdvanceSalaryEntry[] => Array.isArray(v)) || []
    if (allEntries.find(e => e.referenceNumber === data.referenceNumber)) {
      throw new Error('Reference number already exists')
    }

    const newEntry: AdvanceSalaryEntry = {
      id: crypto.randomUUID(),
      employeeId: employee.id,
      employeeCode: employee.employeeCode,
      employeeName: employee.fullName,
      company: data.company,
      amount: data.amount,
      requestedAt: new Date().toISOString(),
      reason: data.reason,
      status: 'pending',
      // Extended fields
      advanceDate: data.advanceDate,
      site: data.site,
      supervisor: data.supervisor,
      remarks: data.remarks,
      referenceNumber: data.referenceNumber,
      submittedBy: currentUser,
      submittedAt: new Date().toISOString(),
      totalDeducted: 0,
      remainingBalance: data.amount,
      deductionHistory: [],
    }

    const updated = [...allEntries, newEntry]
    saveEntries(updated)
    return newEntry
  }, [findEmployeeByCode, saveEntries])

  // Verify advance (by office staff)
  const verifyAdvance = useCallback((id: string, verifiedBy: string) => {
    const allEntries = readJson<AdvanceSalaryEntry[]>(ADVANCE_REQUESTS_KEY, [], (v: unknown): v is AdvanceSalaryEntry[] => Array.isArray(v)) || []
    const updated = allEntries.map(e =>
      e.id === id && e.status === 'pending'
        ? { ...e, status: 'verified' as AdvanceStatus, verifiedBy, verifiedAt: new Date().toISOString() }
        : e
    )
    saveEntries(updated)
  }, [saveEntries])

  // Approve advance (by authorized user)
  const approveAdvance = useCallback((id: string, approvedBy: string) => {
    const allEntries = readJson<AdvanceSalaryEntry[]>(ADVANCE_REQUESTS_KEY, [], (v: unknown): v is AdvanceSalaryEntry[] => Array.isArray(v)) || []
    const updated = allEntries.map(e =>
      e.id === id && (e.status === 'pending' || e.status === 'verified')
        ? { ...e, status: 'approved' as AdvanceStatus, approvedBy, approvedAt: new Date().toISOString() }
        : e
    )
    saveEntries(updated)
  }, [saveEntries])

  // Reject advance (requires reason)
  const rejectAdvance = useCallback((id: string, rejectedBy: string, rejectionReason: string) => {
    if (!rejectionReason.trim()) {
      throw new Error('Rejection reason is required')
    }
    const allEntries = readJson<AdvanceSalaryEntry[]>(ADVANCE_REQUESTS_KEY, [], (v: unknown): v is AdvanceSalaryEntry[] => Array.isArray(v)) || []
    const updated = allEntries.map(e =>
      e.id === id && (e.status === 'pending' || e.status === 'verified')
        ? { ...e, status: 'rejected' as AdvanceStatus, rejectedBy, rejectedAt: new Date().toISOString(), rejectionReason }
        : e
    )
    saveEntries(updated)
  }, [saveEntries])

  // Mark advance as deducted in payroll
  const deductAdvance = useCallback((
    advanceId: string,
    payrollCycleId: string,
    month: string,
    year: number,
    deductedAmount: number,
    deductedBy: string,
    notes?: string
  ) => {
    const allEntries = readJson<AdvanceSalaryEntry[]>(ADVANCE_REQUESTS_KEY, [], (v: unknown): v is AdvanceSalaryEntry[] => Array.isArray(v)) || []
    const entry = allEntries.find(e => e.id === advanceId)
    if (!entry) throw new Error('Advance not found')
    if (entry.status !== 'approved') throw new Error('Only approved advances can be deducted')
    if (deductedAmount > entry.remainingBalance) {
      throw new Error(`Deduction amount (${deductedAmount}) exceeds remaining balance (${entry.remainingBalance})`)
    }

    const deductionEntry: AdvanceDeductionEntry = {
      id: crypto.randomUUID(),
      advanceId,
      payrollCycleId,
      month,
      year,
      deductedAmount,
      deductedBy,
      deductedAt: new Date().toISOString(),
      notes,
    }

    const newTotalDeducted = entry.totalDeducted + deductedAmount
    const newRemainingBalance = entry.amount - newTotalDeducted

    const updated = allEntries.map(e =>
      e.id === advanceId
        ? {
            ...e,
            totalDeducted: newTotalDeducted,
            remainingBalance: newRemainingBalance,
            status: newRemainingBalance <= 0 ? 'deducted' : 'approved',
            deductionHistory: [...e.deductionHistory, deductionEntry],
            deductedAt: new Date().toISOString(),
            deductedBy,
            deductedAmount: deductedAmount,
            deductedMonth: month,
          } as AdvanceSalaryEntry
        : e
    )
    saveEntries(updated)
  }, [saveEntries])

  // Get advances by employee
  const getAdvancesByEmployee = useCallback((employeeId: string) => {
    return entries.filter(e => e.employeeId === employeeId)
  }, [entries])

  // Get advances by status
  const getAdvancesByStatus = useCallback((status: AdvanceWorkflowStatus) => {
    return entries.filter(e => e.status === status)
  }, [entries])

  // Get pending advances for verification
  const getPendingVerification = useCallback(() => {
    return entries.filter(e => e.status === 'pending')
  }, [entries])

  // Get approved advances for deduction
  const getApprovedForDeduction = useCallback(() => {
    return entries.filter(e => e.status === 'approved' && e.remainingBalance > 0)
  }, [entries])

  // Dashboard stats
  const stats = useMemo(() => {
    const totalAdvances = entries.reduce((sum, e) => sum + e.amount, 0)
    const pendingVerification = entries.filter(e => e.status === 'pending').length
    const approvedAdvances = entries.filter(e => e.status === 'approved').length
    const rejectedAdvances = entries.filter(e => e.status === 'rejected').length
    const currentYear = new Date().getFullYear()
    const currentMonthTotal = entries
      .filter(e => {
        const d = new Date(e.submittedAt)
        return d.getMonth() === new Date().getMonth() && d.getFullYear() === currentYear
      })
      .reduce((sum, e) => sum + e.amount, 0)
    const outstandingBalance = entries
      .filter(e => e.status === 'approved' || e.status === 'deducted')
      .reduce((sum, e) => sum + e.remainingBalance, 0)
    const monthlyDeductions = entries
      .filter(e => {
        const d = new Date(e.deductedAt || '')
        return d.getMonth() === new Date().getMonth() && d.getFullYear() === currentYear
      })
      .reduce((sum, e) => sum + (e.deductedAmount || 0), 0)

    return {
      totalAdvances,
      pendingVerification,
      approvedAdvances,
      rejectedAdvances,
      currentMonthTotal,
      outstandingBalance,
      monthlyDeductions,
    }
  }, [entries])

  // Filter advances
  const filteredAdvances = useMemo(() => {
    return entries
  }, [entries])

  return {
    entries: filteredAdvances,
    stats,
    employees,
    companies,
    sites,
    findEmployeeByCode,
    searchEmployees,
    addAdvance,
    verifyAdvance,
    approveAdvance,
    rejectAdvance,
    deductAdvance,
    getAdvancesByEmployee,
    getAdvancesByStatus,
    getPendingVerification,
    getApprovedForDeduction,
  }
}

// Re-export types for pages
export type { 
  AdvanceSalaryEntry, 
  AdvanceDeductionEntry, 
  AdvanceFormData, 
  AdvanceWorkflowStatus 
} from '../types'