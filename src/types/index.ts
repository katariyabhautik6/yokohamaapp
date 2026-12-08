import type { LucideIcon } from 'lucide-react'

export type ThemeMode = 'light' | 'dark' | 'system'

export interface NavItem {
  id: string
  label: string
  path: string
  icon: LucideIcon
  description: string
}

export interface NavSection {
  id: string
  label: string
  items: NavItem[]
}

export interface Kpi {
  id: string
  label: string
  value: string
  rawValue?: number
  helper: string
  icon: string
  trend?: string
  trendTone?: 'positive' | 'negative' | 'neutral'
  accent: 'brand' | 'sage' | 'sky' | 'plum' | 'gold'
  progress?: number
  status?: string
}

export interface RecruitmentSummary {
  totalCandidates: number
  newCandidates: number
  shortlisted: number
  pendingFollowUps: number
}

export interface EmployeeSummary {
  totalEmployees: number
  active: number
  onLeave: number
  newJoiners: number
}

export interface AttendanceSummary {
  present: number
  absent: number
  late: number
  onLeave: number
  recordedPercent: number
}

export interface PayrollSummary {
  cycle: string
  status: string
  processed: number
  total: number
  progress: number
}

export interface PayslipSummary {
  generated: number
  pending: number
  total: number
}

export interface InvoiceSummary {
  total: number
  paid: number
  pending: number
  overdue: number
}

export interface ComplianceSummary {
  totalDocuments: number
  valid: number
  expiringSoon: number
  expired: number
}

export interface HrOverview {
  employees: EmployeeSummary
  attendance: AttendanceSummary
  payroll: PayrollSummary
  payslips: PayslipSummary
}

export interface AccountingOverview {
  invoices: InvoiceSummary
  compliance: ComplianceSummary
  pendingBankDetails: number
}

export type ActivityKind =
  | 'candidate'
  | 'followup'
  | 'employee'
  | 'advance'
  | 'document'

export interface ActivityItem {
  id: string
  kind: ActivityKind
  title: string
  detail: string
  time: string
  isNew?: boolean
}

export interface DashboardData {
  kpis: Kpi[]
  recruitment: RecruitmentSummary
  hr: HrOverview
  accounting: AccountingOverview
  activity: ActivityItem[]
}

export type NotificationKind = 'recruitment' | 'payroll' | 'compliance' | 'employee'

export interface AppNotification {
  id: string
  kind: NotificationKind
  title: string
  body: string
  time: string
  read: boolean
  path?: string
}

export interface UserPreferences {
  density: 'comfortable' | 'compact'
  reduceMotion: boolean
  desktopAlerts: boolean
  weeklyDigest: boolean
  defaultLanding: string
}

export interface AppSettings {
  theme: ThemeMode
  sidebarCollapsed: boolean
  preferences: UserPreferences
}

export interface ToastMessage {
  id: string
  title: string
  description?: string
  tone: 'success' | 'info' | 'warning'
  durationMs?: number
}

export interface QuickCaptureEntry {
  id: string
  action: string
  summary: string
  createdAt: string
}

/* ------------------------------------------------------------------
   Recruitment domain types
------------------------------------------------------------------- */

export type CandidateStatus = 'applied' | 'screening' | 'shortlisted' | 'interviewed' | 'selected' | 'rejected' | 'on-hold' | 'withdrawn'

export type CandidateSource = 'direct' | 'referral' | 'portal' | 'walk-in' | 'campus' | 'agency'

export type JobStatus = 'draft' | 'open' | 'closed' | 'filled' | 'on-hold'

export type FollowUpStatus =
  | 'not-contacted'
  | 'called'
  | 'interested'
  | 'not-interested'
  | 'no-response'
  | 'interview-scheduled'
  | 'selected'
  | 'rejected'

export type ReferralStatus = 'pending' | 'contacted' | 'interviewed' | 'hired' | 'rejected'

export type InterviewStatus = 'scheduled' | 'completed' | 'passed' | 'failed' | 'pending'

export interface CandidateDocument {
  id: string
  name: string
  category: string
  uploadedAt: string
  url?: string
}

export interface Candidate {
  id: string
  candidateId: string
  fullName: string
  mobile: string
  email?: string
  qualification?: string
  itiTrade?: string
  skills?: string
  experience?: string
  gender?: 'male' | 'female' | 'other'
  state?: string
  city?: string
  address?: string
  referralCode?: string
  registrationDate: string
  source: CandidateSource
  status: CandidateStatus
  resumeFileName?: string
  resumeUrl?: string
  documents?: CandidateDocument[]
  updatedAt: string
}

export interface CandidateFormData {
  fullName: string
  mobile: string
  email: string
  qualification: string
  gender: 'male' | 'female' | 'other' | ''
  experience: string
  skills: string
  itiTrade: string
  state: string
  city: string
  address: string
  referralCode: string
  resume: File | null
}

export interface JobRequirement {
  id: string
  jobTitle: string
  company: string
  workSite: string
  requiredQualification: string
  itiTrade: string
  requiredSkills: string
  experienceRequired: string
  gender?: 'male' | 'female' | 'other' | ''
  salaryStructure: string
  vacancies: number
  jobDescription: string
  assignedStaff: string
  status: JobStatus
  createdAt: string
  updatedAt: string
  applicationCount: number
  rejectedCandidateIds: string[] // candidate IDs hidden for THIS job only
}

export interface JobRequirementFormData {
  jobTitle: string
  company: string
  workSite: string
  requiredQualification: string
  itiTrade: string
  requiredSkills: string
  experienceRequired: string
  gender: 'male' | 'female' | 'other' | ''
  salaryStructure: string
  vacancies: string
  jobDescription: string
  assignedStaff: string
  status: JobStatus
}

export interface Referral {
  id: string
  referralCode: string
  referrerName: string
  employeeCode: string
  referredCandidateId?: string
  referredCandidateName?: string
  status: ReferralStatus
  createdAt: string
  updatedAt: string
}

export interface ReferralFormData {
  referrerName: string
  employeeCode: string
  referredCandidateName: string
  status: ReferralStatus
}

export interface FollowUp {
  id: string
  candidateId: string
  candidateName: string
  jobRequirementId?: string
  jobRequirementTitle?: string
  callDate: string
  followUpDate: string
  callStatus: FollowUpStatus
  remarks: string
  assignedStaff: string
  nextFollowUpDate?: string
  createdAt: string
  updatedAt: string
}

export interface FollowUpFormData {
  candidateId: string
  jobRequirementId?: string
  callDate: string
  followUpDate: string
  callStatus: FollowUpStatus
  remarks: string
  assignedStaff: string
  nextFollowUpDate?: string
}

export interface ShortlistedCandidate {
  id: string
  candidateId: string
  candidateName: string
  jobRequirementId: string
  jobTitle: string
  qualification: string
  skills: string
  experience: string
  assignedStaff: string
  shortlistDate: string
  interviewStatus: InterviewStatus
  interviewDate?: string
  interviewer?: string
  interviewVenue?: string
  updatedAt: string
}

export interface ShortlistFormData {
  candidateId: string
  jobRequirementId: string
  interviewStatus: InterviewStatus
  interviewDate?: string
  interviewer?: string
  interviewVenue?: string
}

/* ------------------------------------------------------------------
   HR Management domain types
   ----------------------------------------------------------------- */

export type EmploymentStatus = 'active' | 'inactive' | 'on-leave' | 'terminated' | 'on-hold'

export type AttendanceStatus = 'present' | 'absent' | 'half-day' | 'leave' | 'pending' | 'late'

export type AttendanceSource = 'manual' | 'company'

export type PayrollStatus = 'draft' | 'processing' | 'finalized' | 'paid' | 'failed'

export type PaymentStatus = 'pending' | 'processing' | 'paid' | 'failed'

export type BankDetailStatus = 'pending' | 'verified' | 'rejected'

export type AdvanceStatus = 'pending' | 'verified' | 'approved' | 'rejected' | 'recovered' | 'deducted'

export interface Employee {
  id: string
  employeeCode: string
  fullName: string
  mobile: string
  alternateMobile?: string
  gender?: 'male' | 'female' | 'other'
  dateOfBirth?: string
  qualification?: string
  joiningDate: string
  company: string
  workSite: string
  department?: string
  designation?: string
  supervisor?: string
  employmentStatus: EmploymentStatus
  salaryStructureId?: string
  perDayWage?: number
  bankDetailsStatus: BankDetailStatus
  photoUrl?: string
  // Address fields
  state?: string
  city?: string
  address?: string
  // Timestamps
  createdAt: string
  updatedAt: string
  // History
  profileHistory?: EmployeeHistoryEntry[]
}

export interface EmployeeHistoryEntry {
  id: string
  employeeId: string
  field: string
  oldValue?: string
  newValue?: string
  changedAt: string
  changedBy?: string
}

export interface EmployeeFormData {
  employeeCode: string
  fullName: string
  mobile: string
  alternateMobile: string
  gender: 'male' | 'female' | 'other' | ''
  dateOfBirth: string
  qualification: string
  joiningDate: string
  company: string
  workSite: string
  department: string
  designation: string
  supervisor: string
  employmentStatus: EmploymentStatus
  salaryStructureId: string
  perDayWage: string
  bankDetailsStatus: BankDetailStatus
}

export interface Company {
  id: string
  name: string
  code: string
  email?: string
  phone?: string
  address?: string
  gstNumber?: string
  // Calculated fields
  employeeCount?: number
}

export interface WorkSite {
  id: string
  name: string
  code: string
  company: string
  address?: string
  siteManager?: string
  // Calculated fields
  employeeCount?: number
  attendanceRate?: number
}

export type ShiftId = 'shift-a' | 'general' | 'shift-b'

export type LeaveType = 'casual' | 'sick' | 'earned'
export type LeaveRequestStatus = 'pending' | 'approved' | 'rejected'

export interface LeaveRequest {
  id: string
  employeeId: string
  employeeCode: string
  employeeName: string
  workSite: string
  leaveType: LeaveType
  fromDate: string
  toDate: string
  days: number
  reason: string
  status: LeaveRequestStatus
  appliedAt: string
  reviewedBy?: string
  reviewedAt?: string
  reviewNote?: string
}

export interface Attendance {
  id: string
  employeeId: string
  employeeCode: string
  employeeName: string
  company: string
  workSite: string
  date: string
  status: AttendanceStatus
  source: AttendanceSource
  shift?: ShiftId
  checkInTime?: string
  checkOutTime?: string
  workedHours?: number
  overtimeHours?: number
  lateMinutes?: number
  remarks?: string
  createdAt: string
  updatedAt: string
}

export interface AttendanceFormData {
  employeeId: string
  date: string
  status: AttendanceStatus
  remarks: string
}

export interface AttendanceImportRow {
  employeeCode: string
  date: string
  status: AttendanceStatus
  isValid: boolean
  error?: string
  sourceRecordIndex: number
}

export interface SalaryStructure {
  id: string
  name: string
  company?: string
  site?: string
  // Basic salary components
  basicSalary: number
  perDayRate: number
  // Allowances
  allowanceHra?: number
  allowanceConveyance?: number
  allowanceSpecial?: number
  // Other earnings
  otherAllowances?: Record<string, number>
  // Deductions
  pfDeduction?: number
  rationDeduction?: number
  otherDeductions?: Record<string, number>
  // Metadata
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface SalaryStructureFormData {
  name: string
  company: string
  site: string
  basicSalary: string
  perDayRate: string
  allowanceHra: string
  allowanceConveyance: string
  allowanceSpecial: string
  otherAllowances: Record<string, string>
  pfDeduction: string
  rationDeduction: string
  otherDeductions: Record<string, string>
  isActive: boolean
}

export interface PayrollCycle {
  id: string
  month: string
  year: number
  company: string
  workSite?: string
  // Status
  status: PayrollStatus
  processed: number
  total: number
  progress: number
  // Metadata
  createdAt: string
  updatedAt: string
  finalizedBy?: string
  finalizedAt?: string
}

export interface PayrollEntry {
  id: string
  payrollCycleId: string
  employeeId: string
  employeeCode: string
  employeeName: string
  company: string
  workSite: string
  // Attendance
  workingDays: number
  presentDays: number
  absentDays: number
  halfDays?: number
  leaveDays?: number
  // Earnings
  basicSalary: number
  allowances: Record<string, number>
  otherEarnings: Record<string, number>
  totalEarnings: number
  // Deductions
  pfDeduction: number
  rationDeduction: number
  otherDeductions: Record<string, number>
  advanceDeductions: number
  totalDeductions: number
  // Net pay
  netPayable: number
  // Payment
  paymentStatus: PaymentStatus
  paymentDate?: string
  paymentReference?: string
  // Metadata
  status: PayrollStatus
}

export interface Payslip {
  id: string
  employeeId: string
  payrollCycleId: string
  period: string
  attendanceSummary: {
    presentDays: number
    absentDays: number
    halfDays: number
    leaveDays: number
    totalDays: number
  }
  earnings: {
    basicSalary: number
    allowances: Record<string, number>
    otherEarnings: Record<string, number>
    total: number
  }
  deductions: {
    pf: number
    ration: number
    other: Record<string, number>
    advance: number
    total: number
  }
  netPayable: number
  generatedAt: string
}

export interface AdvanceRequest {
  id: string
  employeeId: string
  employeeCode: string
  employeeName: string
  company: string
  amount: number
  requestedAt: string
  reason?: string
  status: AdvanceStatus
  approvedBy?: string
  approvedAt?: string
  repaymentSchedule?: {
    amountPerMonth: number
    months: number
  }
}

export interface BankDetail {
  id: string
  employeeId: string
  employeeCode: string
  accountNumber: string
  accountHolderName: string
  bankName: string
  branchName?: string
  ifscCode?: string
  status: BankDetailStatus
  requestedAt: string
  verifiedAt?: string
  verifiedBy?: string
  rejectionReason?: string
}

/* ------------------------------------------------------------------
   Advance Salary domain types (Prompt 5)
   ----------------------------------------------------------------- */

export type AdvanceWorkflowStatus = 'pending' | 'verified' | 'approved' | 'rejected' | 'deducted'

export interface AdvanceDeductionEntry {
  id: string
  advanceId: string
  payrollCycleId: string
  month: string
  year: number
  deductedAmount: number
  deductedBy: string
  deductedAt: string
  notes?: string
}

export interface AdvanceSalaryEntry extends AdvanceRequest {
  // Extended fields
  advanceDate: string
  site: string
  company: string
  supervisor: string
  reason: string
  remarks: string
  referenceNumber: string
  submittedBy: string
  submittedAt: string
  verifiedBy?: string
  verifiedAt?: string
  approvedBy?: string
  approvedAt?: string
  rejectedBy?: string
  rejectedAt?: string
  rejectionReason?: string
  deductedAt?: string
  deductedBy?: string
  deductedAmount?: number
  deductedMonth?: string
  // Deduction tracking
  totalDeducted: number
  remainingBalance: number
  deductionHistory: AdvanceDeductionEntry[]
}

export interface AdvanceFormData {
  employeeCode: string
  employeeName: string
  company: string
  site: string
  supervisor: string
  amount: number
  advanceDate: string
  reason: string
  remarks: string
  referenceNumber: string
}

/* ------------------------------------------------------------------
   Employee Queries domain types (Prompt 5)
   ----------------------------------------------------------------- */

export type QueryCategory =
  | 'attendance-issue'
  | 'salary-issue'
  | 'advance-deduction'
  | 'ration-deduction'
  | 'payslip-request'
  | 'bank-details-issue'
  | 'other'

export type QueryPriority = 'low' | 'medium' | 'high' | 'urgent'

export type QueryStatus = 'open' | 'in-progress' | 'waiting-for-employee' | 'resolved' | 'rejected'

export interface QueryReply {
  id: string
  queryId: string
  author: string
  authorRole: 'employee' | 'staff'
  message: string
  isInternal: boolean
  createdAt: string
  attachments?: string[]
  senderName?: string
}

export interface EmployeeQuery {
  id: string
  employeeId: string
  employeeCode: string
  employeeName: string
  company: string
  site: string
  subject: string
  description: string
  category: QueryCategory
  priority: QueryPriority
  status: QueryStatus
  assignedTo?: string
  assignedAt?: string
  createdAt: string
  updatedAt: string
  resolvedAt?: string
  resolvedBy?: string
  internalRemarks?: string
  replies: QueryReply[]
  attachments?: string[]
}

export interface QueryFormData {
  employeeCode: string
  subject: string
  description: string
  category: QueryCategory
  priority: QueryPriority
  attachments?: File[]
}

/* ------------------------------------------------------------------
   Bank Details domain types (Prompt 5)
   ----------------------------------------------------------------- */

export type BankDetailWorkflowStatus = 'draft' | 'submitted' | 'pending-verification' | 'verified' | 'rejected' | 'update-required'

export interface BankDetailHistoryEntry {
  id: string
  bankDetailId: string
  action: 'created' | 'submitted' | 'verified' | 'rejected' | 'updated' | 'resubmitted'
  performedBy: string
  performedAt: string
  details?: string
  previousData?: Partial<BankDetailExtended>
}

export interface BankDetailExtended {
  id: string
  employeeId: string
  employeeCode: string
  employeeName: string
  company: string
  site: string
  // Account details
  accountHolderName: string
  bankName: string
  branchName: string
  accountNumber: string // Masked for storage
  confirmAccountNumber: string // Used only during entry, not stored
  ifscCode: string
  accountType: 'savings' | 'current' | 'other'
  // Document
  documentFileName?: string
  documentUrl?: string
  // Workflow
  status: BankDetailWorkflowStatus
  submittedBy?: string
  submittedAt?: string
  verifiedBy?: string
  verifiedAt?: string
  rejectedBy?: string
  rejectedAt?: string
  rejectionReason?: string
  updatedBy?: string
  updatedAt?: string
  createdAt: string
  // History
  history: BankDetailHistoryEntry[]
}

export interface BankDetailFormData {
  employeeCode: string
  employeeName: string
  company: string
  site: string
  accountHolderName: string
  bankName: string
  branchName: string
  accountNumber: string
  confirmAccountNumber: string
  ifscCode: string
  accountType: 'savings' | 'current' | 'other'
  document?: File
}

/* ------------------------------------------------------------------
   Employee Salary Status types (Prompt 5)
   ----------------------------------------------------------------- */

export interface EmployeeSalaryStatus {
  employeeId: string
  employeeCode: string
  employeeName: string
  company: string
  site: string
  // Current payroll cycle
  currentCycleMonth?: string
  currentCycleYear?: number
  currentCycleStatus?: PayrollStatus
  // Current payslip
  currentPayslipId?: string
  currentNetPayable?: number
  currentPaymentStatus?: PaymentStatus
  currentPaymentDate?: string
  // Advance info
  pendingAdvanceBalance: number
  approvedAdvanceBalance: number
  deductedThisMonth: number
  // Bank details
  bankDetailsStatus: BankDetailWorkflowStatus
  bankAccountVerified: boolean
  // Summary
  lastGeneratedPayslipAt?: string
  nextPayDate?: string
}
