import {
  BarChart3,
  BookOpen,
  Building2,
  CalendarClock,
  CalendarDays,
  CheckSquare,
  ClipboardList,
  FileText,
  FolderCheck,
  HandCoins,
  Landmark,
  LayoutDashboard,
  Megaphone,
  MessageSquare,
  Percent,
  Receipt,
  Settings,
  Share2,
  Shield,
  ShieldCheck,
  UserCog,
  UserPlus,
  Users,
  Wallet,
  Search,
} from 'lucide-react'
import type { NavSection } from '../types'

export const navSections: NavSection[] = [
  {
    id: 'main',
    label: 'Main',
    items: [
      {
        id: 'dashboard',
        label: 'Dashboard',
        path: '/dashboard',
        icon: LayoutDashboard,
        description: 'A single view of recruitment, people operations and compliance.',
      },
    ],
  },
  {
    id: 'recruitment',
    label: 'Recruitment',
    items: [
      {
        id: 'recruitment-overview',
        label: 'Recruitment Overview',
        path: '/recruitment',
        icon: UserPlus,
        description: 'Pipeline health, hiring priorities and follow-up workload.',
      },
      {
        id: 'candidates',
        label: 'Candidates',
        path: '/recruitment/candidates',
        icon: Users,
        description: 'A growing talent database of candidate profiles and stages.',
      },
      {
        id: 'job-requirements',
        label: 'Job Requirements',
        path: '/recruitment/job-requirements',
        icon: ClipboardList,
        description: 'Open roles, site requirements and hiring specifications.',
      },
      {
        id: 'referrals',
        label: 'Referrals',
        path: '/recruitment/referrals',
        icon: Share2,
        description: 'Employee referrals and their progress through the pipeline.',
      },
      {
        id: 'follow-ups',
        label: 'Follow-ups',
        path: '/recruitment/follow-ups',
        icon: CalendarClock,
        description: 'Scheduled candidate touchpoints and pending actions.',
      },
      {
        id: 'shortlisted',
        label: 'Shortlisted & Interviews',
        path: '/recruitment/shortlisted',
        icon: CheckSquare,
        description: 'Shortlisted applicants and interview round status.',
      },
    ],
  },
  {
    id: 'hr',
    label: 'HR & Wages',
    items: [
      {
        id: 'employees',
        label: 'Employees',
        path: '/hr/employees',
        icon: Users,
        description: 'Employee master records across companies and work sites.',
      },
      {
        id: 'attendance',
        label: 'Attendance',
        path: '/hr/attendance',
        icon: CalendarDays,
        description: 'Daily attendance capture, imports and monthly summaries.',
      },
      {
        id: 'payroll',
        label: 'Salary & Payroll',
        path: '/hr/payroll',
        icon: Wallet,
        description: 'Salary structures, payroll cycles and processing status.',
      },
      {
        id: 'payslips',
        label: 'Payslips',
        path: '/hr/payslips',
        icon: Receipt,
        description: 'Generate, review and distribute employee payslips.',
      },
      {
        id: 'salary-status',
        label: 'Employee Salary Status',
        path: '/hr/salary-status',
        icon: Search,
        description: 'Look up any employee salary, payslip, advance balance and bank details.',
      },
      {
        id: 'reports',
        label: 'HR Reports',
        path: '/reports',
        icon: BarChart3,
        description: 'Generate, preview and export HR, attendance, payroll and compliance reports.',
      },
    ],
  },
  {
    id: 'support',
    label: 'Employee Support',
    items: [
      {
        id: 'advance-salary',
        label: 'Advance Salary',
        path: '/support/advance-salary',
        icon: HandCoins,
        description: 'Advance requests, approvals and recovery tracking.',
      },
      {
        id: 'queries',
        label: 'Employee Queries',
        path: '/support/queries',
        icon: MessageSquare,
        description: 'Employee questions and resolution status in one inbox.',
      },
      {
        id: 'bank-details',
        label: 'Bank Details',
        path: '/support/bank-details',
        icon: Landmark,
        description: 'Bank account verification and pending detail requests.',
      },
    ],
  },
  {
    id: 'accounting',
    label: 'Accounting & Compliance',
    items: [
      {
        id: 'accounting-overview',
        label: 'Accounting Overview',
        path: '/accounting',
        icon: BookOpen,
        description: 'Invoices, statutory records and document readiness.',
      },
      {
        id: 'invoices',
        label: 'Invoices & Billing',
        path: '/accounting/invoices',
        icon: FileText,
        description: 'Client invoices, billing cycles and payment status.',
      },
      {
        id: 'gst',
        label: 'GST Records',
        path: '/accounting/gst',
        icon: Percent,
        description: 'GST filing periods, records and reconciliation notes.',
      },
      {
        id: 'pf-esic',
        label: 'PF & ESIC',
        path: '/accounting/pf-esic',
        icon: ShieldCheck,
        description: 'Provident fund and ESIC contribution records.',
      },
      {
        id: 'compliance',
        label: 'Compliance Documents',
        path: '/accounting/compliance',
        icon: FolderCheck,
        description: 'Licences, registrations and renewal deadlines.',
      },
    ],
  },
  {
    id: 'admin',
    label: 'Administration',
    items: [
      {
        id: 'users',
        label: 'User Management',
        path: '/admin/users',
        icon: UserCog,
        description: 'Application access for HR, accounts and operations teams.',
      },
      {
        id: 'roles',
        label: 'Roles & Permissions',
        path: '/admin/roles',
        icon: Shield,
        description: 'Role definitions, module access and approval authority.',
      },
      {
        id: 'sites',
        label: 'Sites & Companies',
        path: '/admin/sites',
        icon: Building2,
        description: 'Companies, work sites and their operating details.',
      },
      {
        id: 'notifications',
        label: 'Notifications',
        path: '/notifications',
        icon: Megaphone,
        description: 'SMS, in-app & slip notification templates and dispatch history.',
      },
      {
        id: 'settings',
        label: 'Settings',
        path: '/settings',
        icon: Settings,
        description: 'Workspace preferences, appearance and demo data controls.',
      },
    ],
  },
]

export const navItems = navSections.flatMap((section) => section.items)

export const findNavItem = (path: string): (typeof navItems)[number] | undefined =>
  navItems.find((item) => item.path === path)

export const findNavItemById = (id: string): (typeof navItems)[number] | undefined =>
  navItems.find((item) => item.id === id)

export const findNavSection = (id: string) => navSections.find((section) => section.id === id)
