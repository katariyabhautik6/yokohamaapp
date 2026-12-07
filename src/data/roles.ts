export type RoleId =
  | 'employee'
  | 'supervisor'
  | 'recruitment-staff'
  | 'hr'
  | 'back-office'
  | 'management-accounts'
  | 'admin'

export interface RoleModuleAccess {
  name: string
  access: 'Full' | 'Manage' | 'Approve' | 'Submit' | 'View'
}

export interface RoleEmployeeProfile {
  employeeCode: string
  mobile: string
  alternateMobile: string
  gender: 'Male' | 'Female' | 'Other'
  dateOfBirth: string
  qualification: string
  company: string
  workSite: string
  designation: string
  joiningDate: string
  supervisor: string
  city: string
  state: string
  address: string
  employmentStatus: 'active' | 'on-leave' | 'inactive'
}

export interface RoleAttendanceSummary {
  month: string
  workingDays: number
  presentDays: number
  absentDays: number
  halfDays: number
  leaveDays: number
  recordedPercent: number
}

export interface RoleSalaryInfo {
  structureName: string
  monthlyGross: number
  basicSalary: number
  hra: number
  conveyance: number
  specialAllowance: number
  pfDeduction: number
  rationDeduction: number
  advanceDeduction: number
  totalDeductions: number
  netPayable: number
  perDayWage: number
  payCycle: string
  paymentStatus: 'Processed' | 'In Progress' | 'Scheduled'
}

export interface RoleBankDetails {
  bankName: string
  branchName: string
  accountNumberMasked: string
  ifscCode: string
  accountType: 'Savings' | 'Current'
  status: 'Verified' | 'Pending' | 'Rejected'
}

export interface RoleAdvanceSummary {
  totalTaken: number
  totalRecovered: number
  remainingBalance: number
  monthlyRecovery: number
  status: 'Clear' | 'Active Recovery' | 'Pending Approval'
}

export interface RoleQuerySummary {
  openCount: number
  resolvedCount: number
  lastSubject: string
}

export interface ProjectRole {
  id: RoleId
  name: string
  avatarCode: string
  userName: string
  userEmail: string
  department: string
  tone: 'brand' | 'sage' | 'sky' | 'plum' | 'gold'
  approvalLimit: string
  modules: RoleModuleAccess[]
  responsibilities: string[]
  profile: RoleEmployeeProfile
  attendance: RoleAttendanceSummary
  salary: RoleSalaryInfo
  bank: RoleBankDetails
  advance: RoleAdvanceSummary
  queries: RoleQuerySummary
}

export const PROJECT_ROLES: ProjectRole[] = [
  {
    id: 'employee',
    name: 'Employee',
    avatarCode: 'EM',
    userName: 'Ramesh Kumar',
    userEmail: 'ramesh.kumar@yokohama-hr.demo',
    department: 'Plant Operations',
    tone: 'sky',
    approvalLimit: 'Self-service requests only',
    modules: [
      { name: 'Attendance', access: 'View' },
      { name: 'Payslips & Salary', access: 'View' },
      { name: 'Advance Salary', access: 'Submit' },
      { name: 'Employee Queries', access: 'Submit' },
    ],
    responsibilities: [
      'Check daily attendance, monthly salary status and download payslips.',
      'Submit advance salary requests and track monthly recovery balance.',
      'Submit bank account details and raise salary or attendance queries.',
    ],
    profile: {
      employeeCode: 'YOK-EMP-108',
      mobile: '+91 98114 55201',
      alternateMobile: '+91 98114 55209',
      gender: 'Male',
      dateOfBirth: '11 Apr 1996',
      qualification: 'ITI (Fitter)',
      company: 'Yokohama India Pvt. Ltd.',
      workSite: 'Bahadurgarh Plant · Line 2',
      designation: 'Machine Operator',
      joiningDate: '08 Jun 2024',
      supervisor: 'Vikram Patel',
      city: 'Jhajjar',
      state: 'Haryana',
      address: 'Linepar Colony, Bahadurgarh',
      employmentStatus: 'active',
    },
    attendance: {
      month: 'Nov 2026',
      workingDays: 26,
      presentDays: 24,
      absentDays: 1,
      halfDays: 0,
      leaveDays: 1,
      recordedPercent: 92,
    },
    salary: {
      structureName: 'Plant Operator · Grade D',
      monthlyGross: 21500,
      basicSalary: 14500,
      hra: 3500,
      conveyance: 1500,
      specialAllowance: 2000,
      pfDeduction: 1740,
      rationDeduction: 800,
      advanceDeduction: 1000,
      totalDeductions: 3540,
      netPayable: 17960,
      perDayWage: 827,
      payCycle: 'Nov 2026',
      paymentStatus: 'Processed',
    },
    bank: {
      bankName: 'State Bank of India',
      branchName: 'Bahadurgarh Industrial',
      accountNumberMasked: '•••• •••• 7412',
      ifscCode: 'SBIN0006421',
      accountType: 'Savings',
      status: 'Verified',
    },
    advance: {
      totalTaken: 4000,
      totalRecovered: 2000,
      remainingBalance: 2000,
      monthlyRecovery: 1000,
      status: 'Active Recovery',
    },
    queries: {
      openCount: 1,
      resolvedCount: 2,
      lastSubject: 'Overtime hours verification for Nov week 2',
    },
  },
  {
    id: 'supervisor',
    name: 'Supervisor',
    avatarCode: 'SU',
    userName: 'Vikram Patel',
    userEmail: 'supervisor@yokohama-hr.demo',
    department: 'Site Operations',
    tone: 'gold',
    approvalLimit: 'Site-level attendance & advance verification',
    modules: [
      { name: 'Attendance', access: 'Manage' },
      { name: 'Advance Salary', access: 'Submit' },
      { name: 'Employee Queries', access: 'Submit' },
      { name: 'Referrals', access: 'Submit' },
    ],
    responsibilities: [
      'Record and verify daily shift attendance for assigned plant workers.',
      'Submit field advance salary requests and escalate worker queries.',
      'Coordinate site-level bank detail updates and local referrals.',
    ],
    profile: {
      employeeCode: 'YOK-SUP-042',
      mobile: '+91 99240 66105',
      alternateMobile: '+91 99240 66109',
      gender: 'Male',
      dateOfBirth: '29 Sep 1995',
      qualification: 'ITI (Mechanical) + Diploma',
      company: 'Yokohama Industrial Services',
      workSite: 'Dahej Plant · Gate 2',
      designation: 'Site Operations Supervisor',
      joiningDate: '15 Feb 2025',
      supervisor: 'Priya Sharma',
      city: 'Bharuch',
      state: 'Gujarat',
      address: 'GIDC Phase II, Dahej, Bharuch',
      employmentStatus: 'active',
    },
    attendance: {
      month: 'Nov 2026',
      workingDays: 26,
      presentDays: 24,
      absentDays: 1,
      halfDays: 1,
      leaveDays: 0,
      recordedPercent: 94,
    },
    salary: {
      structureName: 'Site Supervisor · Grade C',
      monthlyGross: 32000,
      basicSalary: 20000,
      hra: 6500,
      conveyance: 2500,
      specialAllowance: 3000,
      pfDeduction: 1800,
      rationDeduction: 1200,
      advanceDeduction: 1750,
      totalDeductions: 4750,
      netPayable: 27250,
      perDayWage: 1231,
      payCycle: 'Nov 2026',
      paymentStatus: 'Scheduled',
    },
    bank: {
      bankName: 'Bank of Baroda',
      branchName: 'Dahej GIDC',
      accountNumberMasked: '•••• •••• 2198',
      ifscCode: 'BARB0DAHEJX',
      accountType: 'Savings',
      status: 'Pending',
    },
    advance: {
      totalTaken: 7000,
      totalRecovered: 3500,
      remainingBalance: 3500,
      monthlyRecovery: 1750,
      status: 'Active Recovery',
    },
    queries: {
      openCount: 1,
      resolvedCount: 2,
      lastSubject: 'Bank passbook verification pending at Dahej',
    },
  },
  {
    id: 'recruitment-staff',
    name: 'Recruitment',
    avatarCode: 'RS',
    userName: 'Rahul Verma',
    userEmail: 'recruitment@yokohama-hr.demo',
    department: 'Talent Acquisition',
    tone: 'plum',
    approvalLimit: 'Candidate shortlisting & interview scheduling',
    modules: [
      { name: 'Recruitment Overview', access: 'Full' },
      { name: 'Candidates', access: 'Manage' },
      { name: 'Job Requirements', access: 'Manage' },
      { name: 'Follow-ups & Referrals', access: 'Manage' },
    ],
    responsibilities: [
      'Publish open Job Requirements across companies and work sites.',
      'Register candidates, log call follow-ups and shortlist applicants.',
      'Track employee referrals and public referral submissions.',
    ],
    profile: {
      employeeCode: 'YOK-REC-028',
      mobile: '+91 97112 44890',
      alternateMobile: '+91 97112 44891',
      gender: 'Male',
      dateOfBirth: '22 Feb 1994',
      qualification: 'B.Tech + HR Certification',
      company: 'Yokohama Staffing Solutions',
      workSite: 'Manesar Hub · Site B',
      designation: 'Recruitment Executive',
      joiningDate: '19 Jul 2024',
      supervisor: 'Priya Sharma',
      city: 'Manesar',
      state: 'Haryana',
      address: 'IMT Sector 3, Manesar',
      employmentStatus: 'active',
    },
    attendance: {
      month: 'Nov 2026',
      workingDays: 26,
      presentDays: 23,
      absentDays: 1,
      halfDays: 1,
      leaveDays: 1,
      recordedPercent: 90,
    },
    salary: {
      structureName: 'Recruitment Staff · Grade C+',
      monthlyGross: 42000,
      basicSalary: 25000,
      hra: 10000,
      conveyance: 3200,
      specialAllowance: 3800,
      pfDeduction: 2160,
      rationDeduction: 0,
      advanceDeduction: 0,
      totalDeductions: 2160,
      netPayable: 39840,
      perDayWage: 1615,
      payCycle: 'Nov 2026',
      paymentStatus: 'In Progress',
    },
    bank: {
      bankName: 'State Bank of India',
      branchName: 'IMT Manesar',
      accountNumberMasked: '•••• •••• 3376',
      ifscCode: 'SBIN0011562',
      accountType: 'Savings',
      status: 'Verified',
    },
    advance: {
      totalTaken: 0,
      totalRecovered: 0,
      remainingBalance: 0,
      monthlyRecovery: 0,
      status: 'Clear',
    },
    queries: {
      openCount: 0,
      resolvedCount: 1,
      lastSubject: 'Nov referral incentive payout check',
    },
  },
  {
    id: 'hr',
    name: 'HR',
    avatarCode: 'HR',
    userName: 'Meera Joshi',
    userEmail: 'hr@yokohama-hr.demo',
    department: 'Human Resources',
    tone: 'brand',
    approvalLimit: 'HR Ops, Recruitment, Payroll & Compliance Challans',
    modules: [
      { name: 'Employees & Attendance', access: 'Full' },
      { name: 'Recruitment Pipeline', access: 'Full' },
      { name: 'Payroll & Payslips', access: 'Manage' },
      { name: 'Advance & Queries', access: 'Approve' },
    ],
    responsibilities: [
      'Oversee employee onboarding, attendance logs and daily workforce attendance.',
      'Manage job requirements, candidates, interviews, payroll runs and payslips.',
      'Resolve employee queries, approve advance salary requests and review challans.',
    ],
    profile: {
      employeeCode: 'YOK-HR-009',
      mobile: '+91 98188 33401',
      alternateMobile: '+91 98188 33402',
      gender: 'Female',
      dateOfBirth: '19 Sep 1991',
      qualification: 'MBA (HR)',
      company: 'Yokohama India Pvt. Ltd.',
      workSite: 'Head Office · Gurugram',
      designation: 'HR Manager',
      joiningDate: '15 Feb 2023',
      supervisor: 'Sandeep Nair',
      city: 'Gurugram',
      state: 'Haryana',
      address: 'DLF Phase IV, Gurugram',
      employmentStatus: 'active',
    },
    attendance: {
      month: 'Nov 2026',
      workingDays: 26,
      presentDays: 25,
      absentDays: 0,
      halfDays: 1,
      leaveDays: 0,
      recordedPercent: 98,
    },
    salary: {
      structureName: 'HR Management · Grade B+',
      monthlyGross: 68000,
      basicSalary: 40000,
      hra: 16000,
      conveyance: 4000,
      specialAllowance: 8000,
      pfDeduction: 3600,
      rationDeduction: 0,
      advanceDeduction: 0,
      totalDeductions: 3600,
      netPayable: 64400,
      perDayWage: 2615,
      payCycle: 'Nov 2026',
      paymentStatus: 'Processed',
    },
    bank: {
      bankName: 'HDFC Bank',
      branchName: 'Golf Course Road, Gurugram',
      accountNumberMasked: '•••• •••• 7742',
      ifscCode: 'HDFC0001248',
      accountType: 'Savings',
      status: 'Verified',
    },
    advance: {
      totalTaken: 0,
      totalRecovered: 0,
      remainingBalance: 0,
      monthlyRecovery: 0,
      status: 'Clear',
    },
    queries: {
      openCount: 0,
      resolvedCount: 6,
      lastSubject: 'Monthly HR audit completed',
    },
  },
  {
    id: 'back-office',
    name: 'Back Office',
    avatarCode: 'BO',
    userName: 'Priya Sharma',
    userEmail: 'backoffice@yokohama-hr.demo',
    department: 'HR & Back Office Operations',
    tone: 'brand',
    approvalLimit: 'Up to ₹50,000 advances & payroll processing',
    modules: [
      { name: 'Employees & Attendance', access: 'Full' },
      { name: 'Salary & Payslips', access: 'Manage' },
      { name: 'Employee Support', access: 'Approve' },
      { name: 'Bank Details', access: 'Approve' },
    ],
    responsibilities: [
      'Maintain Employee Master, attendance imports and salary structures.',
      'Process monthly payroll cycles, generate payslips and handle queries.',
      'Verify employee bank details and process advance salary requests.',
    ],
    profile: {
      employeeCode: 'YOK-BO-014',
      mobile: '+91 98204 22310',
      alternateMobile: '+91 98204 22319',
      gender: 'Female',
      dateOfBirth: '06 Nov 1992',
      qualification: 'PGDM (Human Resources)',
      company: 'Yokohama India Pvt. Ltd.',
      workSite: 'Head Office · Gurugram',
      designation: 'Back Office HR Executive',
      joiningDate: '04 Mar 2024',
      supervisor: 'Anjali Mehta',
      city: 'Gurugram',
      state: 'Haryana',
      address: 'Sector 44, Institutional Area, Gurugram',
      employmentStatus: 'active',
    },
    attendance: {
      month: 'Nov 2026',
      workingDays: 26,
      presentDays: 25,
      absentDays: 0,
      halfDays: 0,
      leaveDays: 1,
      recordedPercent: 96,
    },
    salary: {
      structureName: 'Back Office · Grade B',
      monthlyGross: 54000,
      basicSalary: 32000,
      hra: 12800,
      conveyance: 3600,
      specialAllowance: 5600,
      pfDeduction: 2880,
      rationDeduction: 0,
      advanceDeduction: 0,
      totalDeductions: 2880,
      netPayable: 51120,
      perDayWage: 2077,
      payCycle: 'Nov 2026',
      paymentStatus: 'Processed',
    },
    bank: {
      bankName: 'ICICI Bank',
      branchName: 'DLF Cyber City',
      accountNumberMasked: '•••• •••• 9104',
      ifscCode: 'ICIC0000819',
      accountType: 'Savings',
      status: 'Verified',
    },
    advance: {
      totalTaken: 0,
      totalRecovered: 0,
      remainingBalance: 0,
      monthlyRecovery: 0,
      status: 'Clear',
    },
    queries: {
      openCount: 0,
      resolvedCount: 4,
      lastSubject: 'Conveyance reimbursement update',
    },
  },
  {
    id: 'management-accounts',
    name: 'Accounting',
    avatarCode: 'AC',
    userName: 'Anjali Mehta',
    userEmail: 'accounts@yokohama-hr.demo',
    department: 'Management & Accounting',
    tone: 'sage',
    approvalLimit: 'Unlimited (Payroll, Advances, Billing & Admin)',
    modules: [
      { name: 'Accounting & GST', access: 'Full' },
      { name: 'PF, ESIC & Compliance', access: 'Full' },
      { name: 'Payroll & Advances', access: 'Approve' },
      { name: 'Administration', access: 'Full' },
    ],
    responsibilities: [
      'Give final approval for monthly payroll runs and salary advances.',
      'Manage client invoices, GST records, PF & ESIC and compliance docs.',
      'Oversee user management, roles, permissions and company/site setup.',
    ],
    profile: {
      employeeCode: 'YOK-MGT-003',
      mobile: '+91 98990 77412',
      alternateMobile: '+91 98990 77415',
      gender: 'Female',
      dateOfBirth: '14 May 1990',
      qualification: 'M.Com, CA',
      company: 'Yokohama India Pvt. Ltd.',
      workSite: 'Head Office · Gurugram',
      designation: 'Head - Accounts & Management',
      joiningDate: '12 Jan 2023',
      supervisor: 'Managing Director',
      city: 'Delhi',
      state: 'Delhi NCR',
      address: 'Dwarka Sector 10, New Delhi',
      employmentStatus: 'active',
    },
    attendance: {
      month: 'Nov 2026',
      workingDays: 26,
      presentDays: 25,
      absentDays: 0,
      halfDays: 0,
      leaveDays: 1,
      recordedPercent: 96,
    },
    salary: {
      structureName: 'Management · Grade A',
      monthlyGross: 88000,
      basicSalary: 52000,
      hra: 20800,
      conveyance: 5200,
      specialAllowance: 10000,
      pfDeduction: 3600,
      rationDeduction: 0,
      advanceDeduction: 0,
      totalDeductions: 3600,
      netPayable: 84400,
      perDayWage: 3385,
      payCycle: 'Nov 2026',
      paymentStatus: 'Processed',
    },
    bank: {
      bankName: 'HDFC Bank',
      branchName: 'Cyber Hub, Gurugram',
      accountNumberMasked: '•••• •••• 6650',
      ifscCode: 'HDFC0001248',
      accountType: 'Savings',
      status: 'Verified',
    },
    advance: {
      totalTaken: 0,
      totalRecovered: 0,
      remainingBalance: 0,
      monthlyRecovery: 0,
      status: 'Clear',
    },
    queries: {
      openCount: 0,
      resolvedCount: 3,
      lastSubject: 'PF UAN seeding verification',
    },
  },
  {
    id: 'admin',
    name: 'Admin',
    avatarCode: 'AD',
    userName: 'Sandeep Nair',
    userEmail: 'admin@yokohama-hr.demo',
    department: 'System Administration',
    tone: 'brand',
    approvalLimit: 'Full Access (All Modules, Security, Roles & Sites)',
    modules: [
      { name: 'User & Role Control', access: 'Full' },
      { name: 'HR, Payroll & Attendance', access: 'Full' },
      { name: 'Recruitment & Referrals', access: 'Full' },
      { name: 'Accounting & Compliance', access: 'Full' },
    ],
    responsibilities: [
      'Full access to all 15 HR, recruitment, payroll, accounting & compliance modules.',
      'Manage users, single-device sessions, PIN resets, role permissions & sites.',
      'Configure SMS notifications, working-hours access rules & audit exports.',
    ],
    profile: {
      employeeCode: 'YOK-ADM-001',
      mobile: '+91 98100 11001',
      alternateMobile: '+91 98100 11002',
      gender: 'Male',
      dateOfBirth: '18 Aug 1988',
      qualification: 'MBA (Operations & HR)',
      company: 'Yokohama India Pvt. Ltd.',
      workSite: 'Head Office · Gurugram',
      designation: 'System & HR Administrator',
      joiningDate: '01 Jan 2022',
      supervisor: 'Board of Directors',
      city: 'Gurugram',
      state: 'Haryana',
      address: 'DLF Phase III, Gurugram',
      employmentStatus: 'active',
    },
    attendance: {
      month: 'Nov 2026',
      workingDays: 26,
      presentDays: 26,
      absentDays: 0,
      halfDays: 0,
      leaveDays: 0,
      recordedPercent: 100,
    },
    salary: {
      structureName: 'Executive · Admin',
      monthlyGross: 110000,
      basicSalary: 66000,
      hra: 26400,
      conveyance: 6000,
      specialAllowance: 11600,
      pfDeduction: 3600,
      rationDeduction: 0,
      advanceDeduction: 0,
      totalDeductions: 3600,
      netPayable: 106400,
      perDayWage: 4230,
      payCycle: 'Nov 2026',
      paymentStatus: 'Processed',
    },
    bank: {
      bankName: 'HDFC Bank',
      branchName: 'Cyber Hub, Gurugram',
      accountNumberMasked: '•••• •••• 1001',
      ifscCode: 'HDFC0001248',
      accountType: 'Savings',
      status: 'Verified',
    },
    advance: {
      totalTaken: 0,
      totalRecovered: 0,
      remainingBalance: 0,
      monthlyRecovery: 0,
      status: 'Clear',
    },
    queries: {
      openCount: 0,
      resolvedCount: 5,
      lastSubject: 'Multi-site access audit',
    },
  },
]

export const DEFAULT_ROLE_ID: RoleId = 'admin'

export function getRoleById(id: string): ProjectRole {
  return PROJECT_ROLES.find((role) => role.id === id) ?? PROJECT_ROLES[PROJECT_ROLES.length - 1]
}

export function isProjectRoleId(value: unknown): value is RoleId {
  return typeof value === 'string' && PROJECT_ROLES.some((role) => role.id === value)
}

interface RouteRule {
  pattern: string
  exact?: boolean
  allowedRoles: RoleId[]
}

const ROUTE_RULES: RouteRule[] = [
  // Shared dashboard & settings
  { pattern: '/', exact: true, allowedRoles: ['employee', 'supervisor', 'recruitment-staff', 'hr', 'back-office', 'management-accounts', 'admin'] },
  { pattern: '/dashboard', allowedRoles: ['employee', 'supervisor', 'recruitment-staff', 'hr', 'back-office', 'management-accounts', 'admin'] },
  { pattern: '/menu', allowedRoles: ['employee', 'supervisor', 'recruitment-staff', 'hr', 'back-office', 'management-accounts', 'admin'] },
  { pattern: '/settings', allowedRoles: ['employee', 'supervisor', 'recruitment-staff', 'hr', 'back-office', 'management-accounts', 'admin'] },

  // Employee self-service & shared support modules
  { pattern: '/hr/attendance/import', allowedRoles: ['supervisor', 'hr', 'back-office', 'management-accounts', 'admin'] },
  { pattern: '/hr/attendance', allowedRoles: ['employee', 'supervisor', 'recruitment-staff', 'hr', 'back-office', 'management-accounts', 'admin'] },
  { pattern: '/hr/payslips', allowedRoles: ['employee', 'supervisor', 'recruitment-staff', 'hr', 'back-office', 'management-accounts', 'admin'] },
  { pattern: '/hr/salary-status', allowedRoles: ['employee', 'supervisor', 'recruitment-staff', 'hr', 'back-office', 'management-accounts', 'admin'] },
  { pattern: '/support/advance-salary', allowedRoles: ['employee', 'supervisor', 'recruitment-staff', 'hr', 'back-office', 'management-accounts', 'admin'] },
  { pattern: '/support/queries', allowedRoles: ['employee', 'supervisor', 'recruitment-staff', 'hr', 'back-office', 'management-accounts', 'admin'] },
  { pattern: '/support/bank-details', allowedRoles: ['employee', 'supervisor', 'recruitment-staff', 'hr', 'back-office', 'management-accounts', 'admin'] },

  // Referrals & Notifications (available to all roles incl. Employee)
  { pattern: '/recruitment/referrals', allowedRoles: ['employee', 'supervisor', 'recruitment-staff', 'hr', 'back-office', 'management-accounts', 'admin'] },
  { pattern: '/notifications', allowedRoles: ['employee', 'supervisor', 'recruitment-staff', 'hr', 'back-office', 'management-accounts', 'admin'] },

  // Supervisor + HR + higher roles
  { pattern: '/hr/employees', allowedRoles: ['supervisor', 'recruitment-staff', 'hr', 'back-office', 'management-accounts', 'admin'] },
  { pattern: '/recruitment/job-requirements', allowedRoles: ['supervisor', 'recruitment-staff', 'hr', 'back-office', 'management-accounts', 'admin'] },

  // Recruitment + HR + Back Office + Admin
  { pattern: '/recruitment', exact: true, allowedRoles: ['recruitment-staff', 'hr', 'back-office', 'admin'] },
  { pattern: '/recruitment/candidates', allowedRoles: ['recruitment-staff', 'hr', 'back-office', 'admin'] },
  { pattern: '/recruitment/follow-ups', allowedRoles: ['recruitment-staff', 'hr', 'back-office', 'admin'] },
  { pattern: '/recruitment/shortlisted', allowedRoles: ['recruitment-staff', 'hr', 'back-office', 'admin'] },

  // HR + Back Office + Accounting + Admin
  { pattern: '/hr/payroll', allowedRoles: ['hr', 'back-office', 'management-accounts', 'admin'] },
  { pattern: '/reports', allowedRoles: ['supervisor', 'recruitment-staff', 'hr', 'back-office', 'management-accounts', 'admin'] },
  { pattern: '/admin/users', allowedRoles: ['hr', 'back-office', 'admin'] },
  { pattern: '/admin/roles', allowedRoles: ['back-office', 'admin'] },
  { pattern: '/admin/sites', allowedRoles: ['hr', 'back-office', 'management-accounts', 'admin'] },

  // Challans & Compliance Docs (Supervisors & HR can view & share Challans/C1-C8 per client requirement)
  { pattern: '/accounting/pf-esic', allowedRoles: ['supervisor', 'hr', 'management-accounts', 'admin'] },
  { pattern: '/accounting/compliance', allowedRoles: ['supervisor', 'hr', 'management-accounts', 'admin'] },

  // Accounting Overview, Invoices & GST (Accounting & Admin)
  { pattern: '/accounting', allowedRoles: ['management-accounts', 'admin'] },
]

function normalizePath(pathname: string): string {
  if (pathname.length > 1 && pathname.endsWith('/')) {
    return pathname.slice(0, -1)
  }
  return pathname
}

export function getAllowedRoleIdsForPath(pathname: string): RoleId[] {
  const path = normalizePath(pathname)
  for (const rule of ROUTE_RULES) {
    if (rule.exact) {
      if (path === rule.pattern) return rule.allowedRoles
    } else if (path === rule.pattern || path.startsWith(`${rule.pattern}/`)) {
      return rule.allowedRoles
    }
  }
  return ['management-accounts', 'admin']
}

export function canAccessPath(roleId: RoleId, pathname: string): boolean {
  return getAllowedRoleIdsForPath(pathname).includes(roleId)
}

export function getAllowedRolesForPath(pathname: string): ProjectRole[] {
  const ids = getAllowedRoleIdsForPath(pathname)
  return PROJECT_ROLES.filter((role) => ids.includes(role.id))
}

