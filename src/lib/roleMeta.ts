import {
  Briefcase,
  Building2,
  ClipboardCheck,
  Crown,
  UserCheck,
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
  'back-office': {
    icon: Building2,
    shortName: 'Back Office',
    badgeBg: 'bg-brand-soft',
    badgeText: 'text-brand',
    tagline: 'HR Ops · Payroll, Advances & Master Data',
  },
  'management-accounts': {
    icon: Crown,
    shortName: 'Mgmt / Accts',
    badgeBg: 'bg-sage/15',
    badgeText: 'text-sage',
    tagline: 'Executive · Full HR, GST, PF & Approvals',
  },
}

export function getRoleVisualMeta(roleId: RoleId): RoleVisualMeta {
  return ROLE_VISUAL_META[roleId] ?? ROLE_VISUAL_META['back-office']
}
