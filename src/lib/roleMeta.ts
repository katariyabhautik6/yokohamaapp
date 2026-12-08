import {
  Briefcase,
  Building2,
  ClipboardCheck,
  Crown,
  ShieldCheck,
  UserCheck,
  UserCog,
  type LucideIcon,
} from 'lucide-react'
import type { RoleId } from '../data/roles'

export interface RoleVisualMeta {
  icon: LucideIcon
  shortName: string
  badgeBg: string
  badgeText: string
  tagline: string
}

export const ROLE_VISUAL_META: Record<RoleId, RoleVisualMeta> = {
  employee: {
    icon: UserCheck,
    shortName: 'Employee',
    badgeBg: 'bg-sky/15',
    badgeText: 'text-sky',
    tagline: 'Self-service · Attendance, Salary & Queries',
  },
  supervisor: {
    icon: ClipboardCheck,
    shortName: 'Supervisor',
    badgeBg: 'bg-gold/15',
    badgeText: 'text-gold',
    tagline: 'Site Operations · Shift Attendance & Leave',
  },
  'recruitment-staff': {
    icon: Briefcase,
    shortName: 'Recruitment',
    badgeBg: 'bg-plum/15',
    badgeText: 'text-plum',
    tagline: 'Hiring · Candidates, Jobs & Interviews',
  },
  hr: {
    icon: UserCog,
    shortName: 'HR',
    badgeBg: 'bg-brand-soft',
    badgeText: 'text-brand',
    tagline: 'HR · Employees, Payroll, Hiring & Support',
  },
  'back-office': {
    icon: Building2,
    shortName: 'Back Office',
    badgeBg: 'bg-gold/15',
    badgeText: 'text-gold',
    tagline: 'Back Office · Master Data & Operations',
  },
  'management-accounts': {
    icon: Crown,
    shortName: 'Accounting',
    badgeBg: 'bg-sage/15',
    badgeText: 'text-sage',
    tagline: 'Accounting · Invoices, GST, PF/ESIC & C1–C8',
  },
  admin: {
    icon: ShieldCheck,
    shortName: 'Admin',
    badgeBg: 'bg-brand/15',
    badgeText: 'text-brand',
    tagline: 'Full System Access · All Modules & Security',
  },
}

export function getRoleVisualMeta(roleId: RoleId): RoleVisualMeta {
  return ROLE_VISUAL_META[roleId] ?? ROLE_VISUAL_META['back-office']
}

export const DEFAULT_ROLE_CREDENTIALS: Record<RoleId, { pin: string; password: string }> = {
  employee: { pin: '1234', password: 'Emp@1234' },
  supervisor: { pin: '2345', password: 'Sup@2345' },
  'recruitment-staff': { pin: '3456', password: 'Rec@3456' },
  hr: { pin: '6789', password: 'Hr@6789' },
  'back-office': { pin: '4567', password: 'Bo@4567' },
  'management-accounts': { pin: '5678', password: 'Acc@5678' },
  admin: { pin: '9999', password: 'Adm@9999' },
}
