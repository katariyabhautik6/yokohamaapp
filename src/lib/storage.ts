const PREFIX = 'yokohama.hr.'

export const STORAGE_KEYS = {
  theme: 'theme',
  sidebarCollapsed: 'sidebar-collapsed',
  mobilePreview: 'mobile-preview',
  activeRoleId: 'active-role-id',
  dashboard: 'dashboard',
  notifications: 'notifications',
  preferences: 'preferences',
  quickEntries: 'quick-entries',
  candidates: 'candidates',
  jobRequirements: 'job-requirements',
  referrals: 'referrals',
  followUps: 'follow-ups',
  shortlisted: 'shortlisted',
  // HR keys
  hrEmployees: 'hr.employees',
  hrCompanies: 'hr.companies',
  hrSites: 'hr.sites',
  hrAttendance: 'hr.attendance',
  hrLeaveRequests: 'hr.leaveRequests',
  hrSalaryStructures: 'hr.salaryStructures',
  hrPayrollCycles: 'hr.payrollCycles',
  hrPayrollEntries: 'hr.payrollEntries',
  hrPayslips: 'hr.payslips',
  hrAdvanceRequests: 'hr.advanceRequests',
  hrBankDetails: 'hr.bankDetails',
  hrEmployeeQueries: 'hr.employeeQueries',
  hrReportsHistory: 'hr.reportsHistory',
  hrUsers: 'hr.users',
  adminCustomRoles: 'admin.customRoles',
  accountingInvoices: 'accounting.invoices',
  accountingPayments: 'accounting.payments',
  accountingExpenses: 'accounting.expenses',
  accountingGst: 'accounting.gst',
  accountingPfEsic: 'accounting.pfEsic',
  accountingCompliance: 'accounting.compliance',
  notificationsTemplates: 'notifications.templates',
  notificationsHistory: 'notifications.history',
  hrEmployeeDocs: 'hr.employeeDocs',
  authPins: 'auth.pins',
  authAuthenticated: 'auth.authenticated',
  authLoggedOut: 'auth.loggedOut',
  appLanguage: 'app.language',
  appHiddenModules: 'app.hiddenModules',
} as const

// StorageKey is the full key string (with dots for HR keys)
export type StorageKey = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS]

// LegacyStorageKey allows both old format (without dots) and new format (with dots)
export type LegacyStorageKey = StorageKey | `hr.${string}`

export const storageKey = (key: StorageKey): string => `${PREFIX}${key}`

export const isBrowser = typeof window !== 'undefined'

export function isStorageAvailable(): boolean {
  if (!isBrowser) return false
  try {
    const probe = `${PREFIX}probe`
    window.localStorage.setItem(probe, '1')
    window.localStorage.removeItem(probe)
    return true
  } catch {
    return false
  }
}

/**
 * Reads and parses a localStorage value. Corrupted JSON, invalid shapes and
 * storage access errors all fall back safely instead of crashing the app.
 */
export function readJson<T>(
  key: StorageKey | string,
  fallback: T,
  validate?: (value: unknown) => value is T,
): T {
  if (!isBrowser) return fallback

  try {
    const prefixedKey = key.startsWith('hr.') ? `${PREFIX}${key}` : key.startsWith('yokohama.') ? key : `${PREFIX}${key}`
    const raw = window.localStorage.getItem(prefixedKey)
    if (raw === null) return fallback

    const parsed: unknown = JSON.parse(raw)

    if (validate && !validate(parsed)) {
      window.localStorage.removeItem(prefixedKey)
      return fallback
    }

    return parsed as T
  } catch {
    try {
      const prefixedKey = key.startsWith('hr.') ? `${PREFIX}${key}` : key.startsWith('yokohama.') ? key : `${PREFIX}${key}`
      window.localStorage.removeItem(prefixedKey)
    } catch {
      /* storage may be unavailable — ignore */
    }
    return fallback
  }
}

export function writeJson(key: StorageKey | string, value: unknown): boolean {
  if (!isBrowser) return false
  try {
    const prefixedKey = key.startsWith('hr.') ? `${PREFIX}${key}` : key.startsWith('yokohama.') ? key : `${PREFIX}${key}`
    window.localStorage.setItem(prefixedKey, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

export function removeStored(key: StorageKey | string): void {
  if (!isBrowser) return
  try {
    const prefixedKey = key.startsWith('hr.') ? `${PREFIX}${key}` : key.startsWith('yokohama.') ? key : `${PREFIX}${key}`
    window.localStorage.removeItem(prefixedKey)
  } catch {
    /* ignore */
  }
}

export function clearDemoStorage(): void {
  ; (Object.values(STORAGE_KEYS) as StorageKey[]).forEach(removeStored)
}

/* ----------------------------- Validators ----------------------------- */

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

export const isThemeMode = (value: unknown): value is 'light' | 'dark' | 'system' =>
  value === 'light' || value === 'dark' || value === 'system'

export const isBoolean = (value: unknown): value is boolean => typeof value === 'boolean'

export function isDashboardShape(value: unknown): boolean {
  if (!isRecord(value)) return false
  return (
    Array.isArray(value.kpis) &&
    isRecord(value.recruitment) &&
    isRecord(value.hr) &&
    isRecord(value.accounting) &&
    Array.isArray(value.activity)
  )
}

export function isNotificationsShape(value: unknown): boolean {
  return (
    Array.isArray(value) &&
    value.every(
      (item) =>
        isRecord(item) &&
        typeof item.id === 'string' &&
        typeof item.title === 'string' &&
        typeof item.body === 'string' &&
        typeof item.read === 'boolean',
    )
  )
}

export function isPreferencesShape(value: unknown): boolean {
  if (!isRecord(value)) return false
  return (
    (value.density === 'comfortable' || value.density === 'compact') &&
    typeof value.reduceMotion === 'boolean' &&
    typeof value.desktopAlerts === 'boolean' &&
    typeof value.weeklyDigest === 'boolean' &&
    typeof value.defaultLanding === 'string'
  )
}

/* ----------------------------- Recruitment validators ----------------------------- */
import type { Candidate, JobRequirement, Referral, FollowUp, ShortlistedCandidate } from '../types'

export function isCandidateShape(value: unknown): value is Candidate {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.candidateId === 'string' &&
    typeof value.fullName === 'string' &&
    typeof value.mobile === 'string' &&
    typeof value.status === 'string' &&
    typeof value.source === 'string' &&
    typeof value.registrationDate === 'string' &&
    typeof value.updatedAt === 'string'
  )
}

export function isCandidatesShape(value: unknown): value is Candidate[] {
  return Array.isArray(value) && value.every(isCandidateShape)
}

export function isJobRequirementShape(value: unknown): value is JobRequirement {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.jobTitle === 'string' &&
    typeof value.company === 'string' &&
    typeof value.status === 'string' &&
    typeof value.createdAt === 'string' &&
    typeof value.updatedAt === 'string' &&
    typeof value.workSite === 'string' &&
    typeof value.requiredQualification === 'string' &&
    typeof value.itiTrade === 'string' &&
    typeof value.requiredSkills === 'string' &&
    typeof value.experienceRequired === 'string' &&
    typeof value.salaryStructure === 'string' &&
    typeof value.vacancies === 'number' &&
    typeof value.jobDescription === 'string' &&
    typeof value.assignedStaff === 'string' &&
    typeof value.applicationCount === 'number' &&
    Array.isArray(value.rejectedCandidateIds)
  )
}

export function isJobRequirementsShape(value: unknown): value is JobRequirement[] {
  return Array.isArray(value) && value.every(isJobRequirementShape)
}

export function isReferralShape(value: unknown): value is Referral {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.referralCode === 'string' &&
    typeof value.referrerName === 'string' &&
    typeof value.employeeCode === 'string' &&
    typeof value.status === 'string' &&
    typeof value.createdAt === 'string' &&
    typeof value.updatedAt === 'string'
  )
}

export function isReferralsShape(value: unknown): value is Referral[] {
  return Array.isArray(value) && value.every(isReferralShape)
}

export function isFollowUpShape(value: unknown): value is FollowUp {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.candidateId === 'string' &&
    typeof value.candidateName === 'string' &&
    typeof value.callStatus === 'string' &&
    typeof value.callDate === 'string' &&
    typeof value.followUpDate === 'string' &&
    typeof value.remarks === 'string' &&
    typeof value.assignedStaff === 'string' &&
    typeof value.createdAt === 'string' &&
    typeof value.updatedAt === 'string'
  )
}

export function isFollowUpsShape(value: unknown): value is FollowUp[] {
  return Array.isArray(value) && value.every(isFollowUpShape)
}

export function isShortlistedShape(value: unknown): value is ShortlistedCandidate {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.candidateId === 'string' &&
    typeof value.candidateName === 'string' &&
    typeof value.jobRequirementId === 'string' &&
    typeof value.jobTitle === 'string' &&
    typeof value.shortlistDate === 'string' &&
    typeof value.interviewStatus === 'string' &&
    typeof value.updatedAt === 'string'
  )
}

export function isShortlistedShapeArray(value: unknown): value is ShortlistedCandidate[] {
  return Array.isArray(value) && value.every(isShortlistedShape)
}