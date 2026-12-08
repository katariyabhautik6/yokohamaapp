import { useState, useMemo, useCallback } from 'react'
import { readFileAsDataUrl } from '../lib/fileDataUrl'
import { readJson, writeJson } from '../lib/storage'
import type { BankDetailExtended, BankDetailFormData, BankDetailWorkflowStatus, Company, WorkSite, Employee as EmployeeType } from '../types'

const BANK_DETAILS_KEY = 'hr.bankDetails'

// Re-export constants from types
export const BANK_DETAIL_STATUSES: { value: BankDetailWorkflowStatus; label: string }[] = [
  { value: 'draft', label: 'Draft' },
  { value: 'submitted', label: 'Submitted' },
  { value: 'pending-verification', label: 'Pending Verification' },
  { value: 'verified', label: 'Verified' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'update-required', label: 'Update Required' },
]

export const ACCOUNT_TYPES = [
  { value: 'savings', label: 'Savings' },
  { value: 'current', label: 'Current' },
  { value: 'other', label: 'Other' },
]

// Mask account number for display
export function maskAccountNumber(accountNumber: string): string {
  if (!accountNumber) return ''
  if (accountNumber.length <= 4) return '*'.repeat(accountNumber.length)
  return '*'.repeat(accountNumber.length - 4) + accountNumber.slice(-4)
}

// Validate IFSC code format (Indian IFSC: 4 letters + 0 + 6 alphanumeric)
export function validateIFSC(ifsc: string): boolean {
  const ifscRegex = /^[A-Z]{4}0[A-Z0-9]{6}$/i
  return ifscRegex.test(ifsc)
}

// Validate account numbers match
export function validateAccountNumbersMatch(accountNumber: string, confirmAccountNumber: string): boolean {
  return accountNumber === confirmAccountNumber
}

export function useBankDetails() {
  const [details, setDetails] = useState<BankDetailExtended[]>(() => {
    return readJson<BankDetailExtended[]>(BANK_DETAILS_KEY, [], (v: unknown): v is BankDetailExtended[] => Array.isArray(v)) || []
  })

  const employeesData = readJson<EmployeeType[]>('hr.employees', [], (v: unknown): v is EmployeeType[] => Array.isArray(v)) || []
  const companies = readJson<Company[]>('hr.companies', [], (v: unknown): v is Company[] => Array.isArray(v)) || []
  const sites = readJson<WorkSite[]>('hr.sites', [], (v: unknown): v is WorkSite[] => Array.isArray(v)) || []

  const saveDetails = useCallback((data: BankDetailExtended[]) => {
    setDetails(data)
    writeJson(BANK_DETAILS_KEY, data)
  }, [])

  // Find employee by code
  const findEmployeeByCode = useCallback((code: string) => {
    return employeesData.find(e => e.employeeCode === code)
  }, [employeesData])

  // Search employees
  const searchEmployees = useCallback((query: string) => {
    if (!query.trim()) return []
    const q = query.toLowerCase()
    return employeesData.filter(e =>
      e.employeeCode.toLowerCase().includes(q) ||
      e.fullName.toLowerCase().includes(q) ||
      e.mobile.includes(q.replace(/\D/g, ''))
    )
  }, [employeesData])

  // Get bank detail for employee
  const getBankDetailByEmployee = useCallback((employeeId: string) => {
    return details.find(d => d.employeeId === employeeId)
  }, [details])

  // Get bank detail by ID
  const getBankDetailById = useCallback((id: string) => {
    return details.find(d => d.id === id)
  }, [details])

  // Add new bank detail (draft)
  const addBankDetail = useCallback((data: BankDetailFormData, currentUser: string) => {
    const employee = findEmployeeByCode(data.employeeCode)
    if (!employee) {
      throw new Error('Employee not found')
    }

    // Validate account numbers match
    if (!validateAccountNumbersMatch(data.accountNumber, data.confirmAccountNumber)) {
      throw new Error('Account numbers do not match')
    }

    // Validate IFSC
    if (!validateIFSC(data.ifscCode)) {
      throw new Error('Invalid IFSC code format')
    }

    // Check if employee already has bank details
    const existing = details.find(d => d.employeeId === employee.id)
    if (existing && existing.status === 'verified') {
      throw new Error('Employee already has verified bank details. Use update instead.')
    }

    const maskedAccount = maskAccountNumber(data.accountNumber)

    const newDetail: BankDetailExtended = {
      id: crypto.randomUUID(),
      employeeId: employee.id,
      employeeCode: employee.employeeCode,
      employeeName: employee.fullName,
      company: data.company,
      site: data.site,
      accountHolderName: data.accountHolderName,
      bankName: data.bankName,
      branchName: data.branchName,
      accountNumber: maskedAccount,
      confirmAccountNumber: '', // Not stored
      ifscCode: data.ifscCode.toUpperCase(),
      accountType: data.accountType,
      documentFileName: data.document?.name,
      documentUrl: data.document ? URL.createObjectURL(data.document) : undefined,
      status: 'draft',
      createdAt: new Date().toISOString(),
      history: [{
        id: crypto.randomUUID(),
        bankDetailId: '',
        action: 'created',
        performedBy: currentUser,
        performedAt: new Date().toISOString(),
      }],
    }

    // Update history with correct ID
    newDetail.history[0].bankDetailId = newDetail.id

    if (data.document) {
      void readFileAsDataUrl(data.document).then((dataUrl) => {
        const current = readJson<BankDetailExtended[]>(BANK_DETAILS_KEY, [], (v: unknown): v is BankDetailExtended[] => Array.isArray(v)) || []
        saveDetails(current.map((d) => (d.id === newDetail.id ? { ...d, documentUrl: dataUrl } : d)))
      })
    }

    const allDetails = readJson<BankDetailExtended[]>(BANK_DETAILS_KEY, [], (v: unknown): v is BankDetailExtended[] => Array.isArray(v)) || []
    const updated = [...allDetails.filter(d => d.employeeId !== employee.id), newDetail]
    saveDetails(updated)
    return newDetail
  }, [findEmployeeByCode, details, saveDetails])

  // Submit for verification
  const submitBankDetail = useCallback((id: string, submittedBy: string) => {
    const allDetails = readJson<BankDetailExtended[]>(BANK_DETAILS_KEY, [], (v: unknown): v is BankDetailExtended[] => Array.isArray(v)) || []
    const detail = allDetails.find(d => d.id === id)
    if (!detail) throw new Error('Bank detail not found')
    if (detail.status !== 'draft' && detail.status !== 'rejected' && detail.status !== 'update-required') {
      throw new Error('Only draft, rejected, or update-required details can be submitted')
    }

    const updated = allDetails.map(d =>
      d.id === id
        ? {
            ...d,
            status: 'pending-verification' as BankDetailWorkflowStatus,
            submittedBy,
            submittedAt: new Date().toISOString(),
            history: [...d.history, {
              id: crypto.randomUUID(),
              bankDetailId: id,
              action: d.status === 'draft' ? 'submitted' : 'resubmitted',
              performedBy: submittedBy,
              performedAt: new Date().toISOString(),
            }],
          } as BankDetailExtended
        : d
    )
    saveDetails(updated)
  }, [saveDetails])

  // Verify bank detail (by office staff)
  const verifyBankDetail = useCallback((id: string, verifiedBy: string) => {
    const allDetails = readJson<BankDetailExtended[]>(BANK_DETAILS_KEY, [], (v: unknown): v is BankDetailExtended[] => Array.isArray(v)) || []
    const detail = allDetails.find(d => d.id === id)
    if (!detail) throw new Error('Bank detail not found')
    if (detail.status !== 'pending-verification' && detail.status !== 'submitted') {
      throw new Error('Only pending verification details can be verified')
    }

    const updated = allDetails.map(d =>
      d.id === id
        ? {
            ...d,
            status: 'verified' as BankDetailWorkflowStatus,
            verifiedBy,
            verifiedAt: new Date().toISOString(),
            history: [...d.history, {
              id: crypto.randomUUID(),
              bankDetailId: id,
              action: 'verified',
              performedBy: verifiedBy,
              performedAt: new Date().toISOString(),
            }],
          } as BankDetailExtended
        : d
    )
    saveDetails(updated)
  }, [saveDetails])

  // Reject bank detail (requires reason)
  const rejectBankDetail = useCallback((id: string, rejectedBy: string, rejectionReason: string) => {
    if (!rejectionReason.trim()) {
      throw new Error('Rejection reason is required')
    }
    const allDetails = readJson<BankDetailExtended[]>(BANK_DETAILS_KEY, [], (v: unknown): v is BankDetailExtended[] => Array.isArray(v)) || []
    const detail = allDetails.find(d => d.id === id)
    if (!detail) throw new Error('Bank detail not found')
    if (detail.status !== 'pending-verification' && detail.status !== 'submitted') {
      throw new Error('Only pending verification details can be rejected')
    }

    const updated = allDetails.map(d =>
      d.id === id
        ? {
            ...d,
            status: 'rejected' as BankDetailWorkflowStatus,
            rejectedBy,
            rejectedAt: new Date().toISOString(),
            rejectionReason,
            history: [...d.history, {
              id: crypto.randomUUID(),
              bankDetailId: id,
              action: 'rejected',
              performedBy: rejectedBy,
              performedAt: new Date().toISOString(),
              details: rejectionReason,
            }],
          } as BankDetailExtended
        : d
    )
    saveDetails(updated)
  }, [saveDetails])

  // Update bank detail (for corrections)
  const updateBankDetail = useCallback((id: string, data: Partial<BankDetailFormData>, updatedBy: string) => {
    const allDetails = readJson<BankDetailExtended[]>(BANK_DETAILS_KEY, [], (v: unknown): v is BankDetailExtended[] => Array.isArray(v)) || []
    const detail = allDetails.find(d => d.id === id)
    if (!detail) throw new Error('Bank detail not found')
    if (detail.status === 'verified') {
      throw new Error('Verified bank details cannot be updated directly. Mark as update-required first.')
    }

    // Validate account numbers whenever either field is filled during edit
    if (data.accountNumber || data.confirmAccountNumber) {
      if (!data.accountNumber || !data.confirmAccountNumber || !validateAccountNumbersMatch(data.accountNumber, data.confirmAccountNumber)) {
        throw new Error('Both Account Number and Confirm Account Number must match')
      }
    }

    // Validate IFSC if provided
    if (data.ifscCode && !validateIFSC(data.ifscCode)) {
      throw new Error('Invalid IFSC code format')
    }

    const previousData = { ...detail }
    const maskedAccount = data.accountNumber ? maskAccountNumber(data.accountNumber) : detail.accountNumber

    const updated = allDetails.map(d =>
      d.id === id
        ? {
            ...d,
            ...(data.accountHolderName && { accountHolderName: data.accountHolderName }),
            ...(data.bankName && { bankName: data.bankName }),
            ...(data.branchName && { branchName: data.branchName }),
            ...(data.accountNumber && { accountNumber: maskedAccount }),
            ...(data.ifscCode && { ifscCode: data.ifscCode.toUpperCase() }),
            ...(data.accountType && { accountType: data.accountType }),
            ...(data.document && { documentFileName: data.document.name, documentUrl: URL.createObjectURL(data.document) }),
            status: detail.status === 'rejected' ? 'draft' : (detail.status === 'update-required' ? 'draft' : detail.status),
            updatedBy,
            updatedAt: new Date().toISOString(),
            history: [...d.history, {
              id: crypto.randomUUID(),
              bankDetailId: id,
              action: 'updated',
              performedBy: updatedBy,
              performedAt: new Date().toISOString(),
              previousData: {
                accountHolderName: previousData.accountHolderName,
                bankName: previousData.bankName,
                branchName: previousData.branchName,
                accountNumber: previousData.accountNumber,
                ifscCode: previousData.ifscCode,
                accountType: previousData.accountType,
              },
            }],
          } as BankDetailExtended
        : d
    )
    saveDetails(updated)
    if (data.document) {
      void readFileAsDataUrl(data.document).then((dataUrl) => {
        const current = readJson<BankDetailExtended[]>(BANK_DETAILS_KEY, [], (v: unknown): v is BankDetailExtended[] => Array.isArray(v)) || []
        saveDetails(current.map((d) => (d.id === id ? { ...d, documentUrl: dataUrl } : d)))
      })
    }
  }, [saveDetails])

  // Mark as update required
  const markUpdateRequired = useCallback((id: string, updatedBy: string, reason: string) => {
    const allDetails = readJson<BankDetailExtended[]>(BANK_DETAILS_KEY, [], (v: unknown): v is BankDetailExtended[] => Array.isArray(v)) || []
    const detail = allDetails.find(d => d.id === id)
    if (!detail) throw new Error('Bank detail not found')
    if (detail.status !== 'verified') {
      throw new Error('Only verified details can be marked as update required')
    }

    const updated = allDetails.map(d =>
      d.id === id
        ? {
            ...d,
            status: 'update-required' as BankDetailWorkflowStatus,
            updatedBy,
            updatedAt: new Date().toISOString(),
            history: [...d.history, {
              id: crypto.randomUUID(),
              bankDetailId: id,
              action: 'updated',
              performedBy: updatedBy,
              performedAt: new Date().toISOString(),
              details: reason,
            }],
          } as BankDetailExtended
        : d
    )
    saveDetails(updated)
  }, [saveDetails])

  // Get pending verification by supervisor
  const getPendingBySupervisor = useCallback((supervisor: string) => {
    const supervisedEmployees = employeesData.filter(e => e.supervisor === supervisor).map(e => e.id)
    return details.filter(d => supervisedEmployees.includes(d.employeeId) && (d.status === 'pending-verification' || d.status === 'submitted'))
  }, [details, employeesData])

  // Get pending verification by site
  const getPendingBySite = useCallback((site: string) => {
    return details.filter(d => d.site === site && (d.status === 'pending-verification' || d.status === 'submitted'))
  }, [details])

  // Get pending verification by company
  const getPendingByCompany = useCallback((company: string) => {
    return details.filter(d => d.company === company && (d.status === 'pending-verification' || d.status === 'submitted'))
  }, [details])

  // Dashboard stats
  const stats = useMemo(() => {
    const pendingVerification = details.filter(d => d.status === 'pending-verification' || d.status === 'submitted').length
    const verified = details.filter(d => d.status === 'verified').length
    const rejected = details.filter(d => d.status === 'rejected').length
    const draft = details.filter(d => d.status === 'draft').length
    const updateRequired = details.filter(d => d.status === 'update-required').length
    const total = details.length

    // Supervisor-wise pending
    const supervisorPending: Record<string, number> = {}
    employeesData.forEach(e => {
      if (e.supervisor) {
        const count = details.filter(d => d.employeeId === e.id && (d.status === 'pending-verification' || d.status === 'submitted')).length
        if (count > 0) supervisorPending[e.supervisor] = (supervisorPending[e.supervisor] || 0) + count
      }
    })

    // Site-wise pending
    const sitePending: Record<string, number> = {}
    sites.forEach(s => {
      const count = details.filter(d => d.site === s.id && (d.status === 'pending-verification' || d.status === 'submitted')).length
      if (count > 0) sitePending[s.name] = count
    })

    return {
      total,
      pendingVerification,
      verified,
      rejected,
      draft,
      updateRequired,
      supervisorPending,
      sitePending,
    }
  }, [details, employeesData, sites])

  return {
    details,
    stats,
    employees: employeesData,
    companies,
    sites,
    findEmployeeByCode,
    searchEmployees,
    getBankDetailByEmployee,
    getBankDetailById,
    addBankDetail,
    submitBankDetail,
    verifyBankDetail,
    rejectBankDetail,
    updateBankDetail,
    markUpdateRequired,
    getPendingBySupervisor,
    getPendingBySite,
    getPendingByCompany,
    maskAccountNumber,
    validateIFSC,
    validateAccountNumbersMatch,
  }
}

// Re-export types for pages
export type { 
  BankDetailExtended, 
  BankDetailFormData, 
  BankDetailHistoryEntry, 
  BankDetailWorkflowStatus,
  Employee
} from '../types'