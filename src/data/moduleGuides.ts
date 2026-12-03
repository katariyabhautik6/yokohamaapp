export interface ModuleGuide {
  path: string
  use: string
  details: string[]
}

export const MODULE_GUIDES: ModuleGuide[] = [
  {
    path: '/recruitment',
    use: 'Tracks the complete hiring pipeline — open vacancies, candidate intake, call follow-ups and interview shortlists.',
    details: ['Open Job Requirements', 'Candidate Pipeline Counts', 'Shortlisted Applicants', 'Pending Follow-ups'],
  },
  {
    path: '/recruitment/candidates',
    use: 'Central talent database to register, search, filter and track candidates from application to selection.',
    details: ['Candidate ID & Mobile', 'Qualification & ITI Trade', 'Skills & Experience', 'Resume & Stage Status'],
  },
  {
    path: '/recruitment/job-requirements',
    use: 'Manages plant and client hiring openings with required trade, skills, salary structure and vacancy count.',
    details: ['Job Title & Company', 'Work Site & Vacancies', 'Salary Structure', 'Assigned Staff & Applicants'],
  },
  {
    path: '/recruitment/referrals',
    use: 'Tracks employee-referred candidates and public referral links through screening and hiring.',
    details: ['Referral Code', 'Referrer Employee Code', 'Referred Candidate', 'Referral Status'],
  },
  {
    path: '/recruitment/follow-ups',
    use: 'Manages recruiter call logs, candidate interest status, interview schedules and next follow-up dates.',
    details: ['Call & Follow-up Date', 'Call Status', 'Remarks & Notes', 'Assigned Recruiter'],
  },
  {
    path: '/recruitment/shortlisted',
    use: 'Lists candidates shortlisted for specific job openings along with interview status and outcomes.',
    details: ['Shortlisted Candidate', 'Target Job Role', 'Interview Status', 'Shortlist Date'],
  },
  {
    path: '/hr/employees',
    use: 'Employee Master registry across all companies and work sites with unique employee codes and status tracking.',
    details: ['Employee Code & Mobile', 'Company & Work Site', 'Department & Designation', 'Joining Date & Per-Day Wage'],
  },
  {
    path: '/hr/attendance',
    use: 'Tracks daily worker attendance (Present, Absent, Half-Day, Leave) and imports company attendance sheets.',
    details: ['Employee & Work Site', 'Attendance Date', 'Present / Absent / Leave', 'Manual or Company Import Source'],
  },
  {
    path: '/hr/attendance/import',
    use: 'Bulk imports company attendance CSV/Excel sheets and validates employee codes before saving.',
    details: ['CSV / Sheet Upload', 'Employee Code Validation', 'Conflict Check', 'Import Summary'],
  },
  {
    path: '/hr/payroll',
    use: 'Hub for configuring salary structures, running monthly payroll cycles and reviewing processing progress.',
    details: ['Salary Structures', 'Monthly Payroll Cycles', 'Attendance & Advance Deductions', 'Net Payable Summary'],
  },
  {
    path: '/hr/payroll/monthly',
    use: 'Calculates monthly salaries from attendance, salary structures and approved advance recoveries.',
    details: ['Working & Present Days', 'Basic & Allowances', 'PF / Ration / Advance Deductions', 'Finalize & Mark Paid'],
  },
  {
    path: '/hr/payroll/structures',
    use: 'Defines company and site-wise salary templates including basic pay, per-day rate, allowances and deductions.',
    details: ['Structure Name', 'Basic & Per-Day Rate', 'HRA / Conveyance / Special', 'PF & Ration Deductions'],
  },
  {
    path: '/hr/payslips',
    use: 'Generates, previews and prints monthly employee payslips from calculated payroll entries.',
    details: ['Pay Period & Attendance', 'Earnings Breakdown', 'Deductions Breakdown', 'Net Payable & Print/Export'],
  },
  {
    path: '/hr/salary-status',
    use: 'Quick lookup to check an employee’s current salary status, net payable, advance deductions and bank verification.',
    details: ['Employee & Site', 'Basic & Net Pay', 'Payroll Processing Status', 'Bank Verification Status'],
  },
  {
    path: '/reports',
    use: 'Generates, previews and exports CSV/Print HR reports across employees, attendance, payroll, advances, recruitment and compliance.',
    details: ['Company & Site Filters', 'Live Table Preview', 'One-Click CSV Export', 'Print / PDF & Export History'],
  },
  {
    path: '/support/advance-salary',
    use: 'Manages employee salary advance requests, supervisor/HR approvals and monthly EMI recovery schedules.',
    details: ['Reference No & Amount', 'Reason & Site', 'Approval Workflow', 'Recovered vs Remaining Balance'],
  },
  {
    path: '/support/queries',
    use: 'Support inbox for employee issues (attendance, salary, advance, ration, bank details) with reply tracking.',
    details: ['Query Category & Priority', 'Employee & Site', 'Status Workflow', 'Staff Replies & Resolution'],
  },
  {
    path: '/support/bank-details',
    use: 'Collects and verifies employee bank account numbers, IFSC codes and passbook documents before salary payout.',
    details: ['Account Holder & Bank', 'Masked Account No & IFSC', 'Branch & Account Type', 'Verification & Audit History'],
  },
  {
    path: '/accounting',
    use: 'Accounting & statutory overview covering client billing, GST filings, PF/ESIC challans and compliance renewals.',
    details: ['Client Invoices Summary', 'GST Filing Status', 'PF & ESIC Contributions', 'Expiring Compliance Docs'],
  },
  {
    path: '/accounting/invoices',
    use: 'Tracks client invoices, billing cycles, taxable amounts and paid/pending/overdue payment status.',
    details: ['Invoice No & Client', 'Billing Period & Amount', 'Due Date', 'Paid / Pending / Overdue Status'],
  },
  {
    path: '/accounting/gst',
    use: 'Maintains monthly/quarterly GST return periods (GSTR-1 / GSTR-3B), tax totals and filing status.',
    details: ['Return Period & Type', 'Taxable Value & GST Amount', 'Filing Due Date', 'Filed / Draft Status'],
  },
  {
    path: '/accounting/pf-esic',
    use: 'Tracks monthly Provident Fund (PF) and ESIC challans, covered employee counts and payment status.',
    details: ['Cycle & Company', 'Covered Employees', 'PF & ESIC Contribution', 'Challan / Filing Status'],
  },
  {
    path: '/accounting/compliance',
    use: 'Stores statutory licences, labour registrations and contracts with expiry dates and renewal alerts.',
    details: ['Document & Licence Name', 'Company / Site Mapping', 'Expiry Date', 'Valid / Expiring / Expired Status'],
  },
  {
    path: '/admin/users',
    use: 'Manages workspace user accounts, assigned roles (Employee, Supervisor, Recruitment Staff, Back Office, Management/Accounts) and access status.',
    details: ['User Name & Email', 'Assigned Role', 'Company / Work Site', 'Active / Invited Status'],
  },
  {
    path: '/admin/roles',
    use: 'Defines the 5 project roles, their responsibilities, module access levels and approval limits.',
    details: ['Role Name & Code', 'Module Permissions', 'Approval Authority', 'Employee Profile & Salary Mapping'],
  },
  {
    path: '/admin/sites',
    use: 'Configures client companies and physical work sites so employees, job openings and attendance stay organised.',
    details: ['Company Name & GST', 'Work Site Name & Code', 'Site Manager & Address', 'Assigned Employee Count'],
  },
  {
    path: '/settings',
    use: 'Controls workspace theme (Light/Dark), sidebar collapse, accessibility preferences and LocalStorage demo data reset.',
    details: ['Theme & Appearance', 'Sidebar & Motion Settings', 'LocalStorage Info', 'Reset Demo Data'],
  },
]

export function getModuleGuide(pathname: string): ModuleGuide | undefined {
  const normalized = pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname
  return MODULE_GUIDES.find((guide) => guide.path === normalized)
}
