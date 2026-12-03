import { Badge } from '../ui/Badge'

export const STATUS_CONFIG: Record<string, { tone: string; label: string }> = {
  applied: { tone: 'brand', label: 'Applied' },
  screening: { tone: 'sky', label: 'Screening' },
  shortlisted: { tone: 'gold', label: 'Shortlisted' },
  interviewed: { tone: 'plum', label: 'Interviewed' },
  selected: { tone: 'sage', label: 'Selected' },
  rejected: { tone: 'danger', label: 'Rejected' },
  'on-hold': { tone: 'neutral', label: 'On Hold' },
  withdrawn: { tone: 'neutral', label: 'Withdrawn' },
} as const

export const FOLLOWUP_STATUS_CONFIG: Record<string, { tone: string; label: string }> = {
  'not-contacted': { tone: 'neutral', label: 'Not Contacted' },
  called: { tone: 'sky', label: 'Called' },
  interested: { tone: 'sage', label: 'Interested' },
  'not-interested': { tone: 'danger', label: 'Not Interested' },
  'no-response': { tone: 'neutral', label: 'No Response' },
  'interview-scheduled': { tone: 'gold', label: 'Interview Scheduled' },
  selected: { tone: 'brand', label: 'Selected' },
  rejected: { tone: 'plum', label: 'Rejected' },
} as const

export const JOB_STATUS_CONFIG: Record<string, { tone: string; label: string }> = {
  draft: { tone: 'neutral', label: 'Draft' },
  open: { tone: 'sage', label: 'Open' },
  closed: { tone: 'danger', label: 'Closed' },
  filled: { tone: 'brand', label: 'Filled' },
  'on-hold': { tone: 'gold', label: 'On Hold' },
} as const

export const REFERRAL_STATUS_CONFIG: Record<string, { tone: string; label: string }> = {
  pending: { tone: 'neutral', label: 'Pending' },
  contacted: { tone: 'sky', label: 'Contacted' },
  interviewed: { tone: 'gold', label: 'Interviewed' },
  hired: { tone: 'sage', label: 'Hired' },
  rejected: { tone: 'danger', label: 'Rejected' },
} as const

export const INTERVIEW_STATUS_CONFIG: Record<string, { tone: string; label: string }> = {
  scheduled: { tone: 'gold', label: 'Scheduled' },
  completed: { tone: 'sky', label: 'Completed' },
  passed: { tone: 'sage', label: 'Passed' },
  failed: { tone: 'danger', label: 'Failed' },
  pending: { tone: 'neutral', label: 'Pending' },
} as const

export function StatusBadge({
  status,
  config = STATUS_CONFIG,
}: {
  status: string
  config?: Record<string, { tone: string; label: string }>
}) {
  const entry = config[status] || { tone: 'neutral', label: status }
  return (
    <Badge tone={entry.tone as any} dot>
      {entry.label}
    </Badge>
  )
}

export function formatDate(dateString: string): string {
  if (!dateString) return '-'
  return new Date(dateString).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function formatDateTime(dateString: string): string {
  if (!dateString) return '-'
  return new Date(dateString).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function isOverdue(dateString: string): boolean {
  if (!dateString) return false
  return new Date(dateString) < new Date()
}

export function truncate(text: string, length = 30): string {
  if (!text) return '-'
  return text.length > length ? `${text.slice(0, length)}…` : text
}

export function genderLabel(gender?: string): string {
  const map: Record<string, string> = {
    male: 'Male',
    female: 'Female',
    other: 'Other',
  }
  return map[gender || ''] || '-'
}

export function sourceLabel(source?: string): string {
  const map: Record<string, string> = {
    direct: 'Direct',
    referral: 'Referral',
    portal: 'Job Portal',
    'walk-in': 'Walk-in',
    campus: 'Campus',
    agency: 'Agency',
  }
  return map[source || ''] || '-'
}
