import {
  UserPlus,
  Users,
  ClipboardList,
  CalendarClock,
  Activity,
  BarChart3,
  CheckCircle2,
  FileText,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { useNavigate } from 'react-router-dom'
import { Card, SectionCard } from '../components/ui/Card'
import { IconTile } from '../components/ui/IconTile'
import { PageShell } from '../components/layout/PageShell'
import { Button } from '../components/ui/Button'
import { useRecruitmentStorage } from '../hooks/useRecruitmentStorage'
import { FOLLOWUP_STATUS_CONFIG, formatDate, STATUS_CONFIG, StatusBadge } from '../components/recruitment/recruitmentUtils'
import type { ActivityKind } from '../types'

export function RecruitmentOverviewPage() {
  const { addQuickEntry, notify, isMobileShell } = useApp()
  const {
    candidates,
    jobRequirements,
    followUps,
    shortlisted,
  } = useRecruitmentStorage()
  const navigate = useNavigate()

  const totalCandidates = candidates.length
  const newCandidates = candidates.filter((c) => c.status === 'applied').length
  const shortlistedCount = shortlisted.length
  const pendingFollowUps = followUps.filter(
    (f) => f.callStatus !== 'selected' && f.callStatus !== 'rejected',
  ).length
  const openJobs = jobRequirements.filter((j) => j.status === 'open').length

  const recentCandidates = candidates.slice(0, 5)
  const recentFollowUps = followUps.slice(0, 5)

  const handleQuickAction = (label: string, path: string | null, kind: ActivityKind, summary: string) => {
    addQuickEntry(label, summary, kind as any)
    if (path) {
      navigate(path)
    }
  }

  return (
    <PageShell
      title="Recruitment Overview"
      description="Pipeline health, hiring priorities and follow-up workload across all open roles and sites."
      crumbs={[{ label: 'Recruitment' }, { label: 'Overview' }]}
      icon={<UserPlus className="h-6 w-6" />}
    >
      {/* KPI Cards */}
      <div className={`grid gap-3 mb-4 ${isMobileShell ? 'grid-cols-2' : 'md:grid-cols-2 lg:grid-cols-4 gap-4'}`}>
        <Card className="p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-faint">Total Candidates</p>
              <p className="mt-1 font-display text-2xl font-bold text-ink">{totalCandidates}</p>
              <p className="mt-2 text-xs text-muted text-sage">+{newCandidates} new this month</p>
            </div>
            <IconTile icon={UserPlus} tone="brand" size="sm" />
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-faint">Open Job Requirements</p>
              <p className="mt-1 font-display text-2xl font-bold text-ink">{openJobs}</p>
              <p className="mt-2 text-xs text-muted text-faint">Active hiring roles</p>
            </div>
            <IconTile icon={ClipboardList} tone="sky" size="sm" />
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-faint">Shortlisted Candidates</p>
              <p className="mt-1 font-display text-2xl font-bold text-ink">{shortlistedCount}</p>
              <p className="mt-2 text-xs text-muted text-gold">Awaiting interview decision</p>
            </div>
            <IconTile icon={CheckCircle2} tone="gold" size="sm" />
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-faint">Pending Follow-ups</p>
              <p className="mt-1 font-display text-2xl font-bold text-ink">{pendingFollowUps}</p>
              <p className="mt-2 text-xs text-muted text-gold">Due soon</p>
            </div>
            <IconTile icon={CalendarClock} tone="gold" size="sm" />
          </div>
        </Card>
      </div>

      {/* Recruitment Activity */}
      <SectionCard
        title="Recruitment Activity"
        subtitle="Latest candidate and follow-up updates"
        icon={<Activity className="h-5 w-5" />}
        action={
          <div className="flex gap-2">
            <Button size="sm" variant="primary" onClick={() => navigate('/recruitment/candidates')}>
              View All Candidates
            </Button>
          </div>
        }
      >
        <div className="space-y-3">
          {recentFollowUps.length > 0 ? (
            recentFollowUps.map((item) => (
              <div key={item.id} className="flex items-start gap-3 p-3 rounded-xl border border-line/60 bg-canvas/50">
                <div className="shrink-0 flex h-9 w-9 items-center justify-center rounded-lg bg-brand-soft text-brand-deep">
                  <CalendarClock className="h-4 w-4" strokeWidth={1.8} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-ink">Follow-up: {item.candidateName}</p>
                  <p className="text-xs text-muted">
                    {item.callStatus} • {formatDate(item.followUpDate)}
                  </p>
                </div>
                <StatusBadge status={item.callStatus} config={FOLLOWUP_STATUS_CONFIG} />
              </div>
            ))
          ) : (
            <div className="text-center py-8 text-sm text-muted">
              No follow-up activity yet. Start by adding a candidate and scheduling a follow-up.
            </div>
          )}
        </div>
      </SectionCard>

      {/* Recent Candidates */}
      <SectionCard
        title="Recent Candidates"
        subtitle="Most recently added candidate profiles"
        icon={<Users className="h-5 w-5" />}
        action={
          <div className="flex gap-2">
            <Button size="sm" variant="primary" onClick={() => navigate('/recruitment/candidates/add')}>
              Add Candidate
            </Button>
          </div>
        }
      >
        <div className="space-y-3">
          {recentCandidates.length > 0 ? (
            recentCandidates.map((c) => (
              <div key={c.id} className="flex items-start gap-3 p-3 rounded-xl border border-line/60 bg-canvas/50">
                <div className="shrink-0 flex h-9 w-9 items-center justify-center rounded-lg bg-surface text-muted">
                  <UserPlus className="h-4 w-4" strokeWidth={1.8} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-ink">{c.fullName}</p>
                  <p className="text-xs text-muted">
                    {c.candidateId} • {c.mobile} • {c.status}
                  </p>
                </div>
                <StatusBadge status={c.status} config={STATUS_CONFIG} />
              </div>
            ))
          ) : (
            <div className="text-center py-8 text-sm text-muted">
              No candidates yet. Add your first candidate to begin building the talent pipeline.
            </div>
          )}
        </div>
      </SectionCard>

      {/* Quick Actions */}
      <SectionCard
        title="Quick Actions"
        subtitle="Common recruitment tasks"
        icon={<FileText className="h-5 w-5" />}
      >
        <div className={`grid gap-3 ${isMobileShell ? 'grid-cols-2' : 'md:grid-cols-2 lg:grid-cols-4'}`}>
          <button
            type="button"
            onClick={() => {
              handleQuickAction('Add Candidate', '/recruitment/candidates/add', 'candidate', 'Opened add candidate form from quick actions.')
              notify({ tone: 'info', title: 'Add Candidate', description: 'Opening candidate registration form.' })
            }}
            className="focus-ring flex flex-col items-center gap-2 rounded-xl border border-line bg-surface p-4 text-left transition-all hover:bg-canvas hover:border-brand/40"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-soft text-brand-deep">
              <UserPlus className="h-4 w-4" strokeWidth={2} />
            </div>
            <span className="text-sm font-semibold text-ink">Add Candidate</span>
          </button>
          <button
            type="button"
            onClick={() => {
              handleQuickAction('Create Job Requirement', '/recruitment/job-requirements/add', 'candidate', 'Opened job requirement form from quick actions.')
            }}
            className="focus-ring flex flex-col items-center gap-2 rounded-xl border border-line bg-surface p-4 text-left transition-all hover:bg-canvas hover:border-brand/40"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-soft text-brand-deep">
              <ClipboardList className="h-4 w-4" strokeWidth={2} />
            </div>
            <span className="text-sm font-semibold text-ink">Create Job</span>
          </button>
          <button
            type="button"
            onClick={() => {
              handleQuickAction('Schedule Follow-up', '/recruitment/follow-ups', 'followup', 'Opened follow-up scheduler from quick actions.')
            }}
            className="focus-ring flex flex-col items-center gap-2 rounded-xl border border-line bg-surface p-4 text-left transition-all hover:bg-canvas hover:border-brand/40"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-soft text-brand-deep">
              <CalendarClock className="h-4 w-4" strokeWidth={2} />
            </div>
            <span className="text-sm font-semibold text-ink">Schedule Follow-up</span>
          </button>
          <button
            type="button"
            onClick={() => {
              handleQuickAction('View Shortlist', '/recruitment/shortlisted', 'candidate', 'Viewed shortlisted candidates from quick actions.')
            }}
            className="focus-ring flex flex-col items-center gap-2 rounded-xl border border-line bg-surface p-4 text-left transition-all hover:bg-canvas hover:border-brand/40"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-soft text-brand-deep">
              <CheckCircle2 className="h-4 w-4" strokeWidth={2} />
            </div>
            <span className="text-sm font-semibold text-ink">View Shortlist</span>
          </button>
        </div>
      </SectionCard>

      {/* Recruitment Analytics Funnel */}
      <SectionCard
        title="Recruitment Analytics"
        subtitle="Stage-by-stage hiring funnel & vacancy conversion"
        icon={<BarChart3 className="h-5 w-5" />}
      >
        <div className="space-y-3">
          {[
            { label: 'Total Candidates', count: candidates.length, color: 'bg-brand' },
            { label: 'Applied / Screening', count: candidates.filter((c) => c.status === 'applied' || c.status === 'screening').length, color: 'bg-sky' },
            { label: 'Shortlisted', count: shortlisted.length, color: 'bg-gold' },
            { label: 'Selected / Hired', count: candidates.filter((c) => c.status === 'selected').length, color: 'bg-sage' },
            { label: 'Rejected', count: candidates.filter((c) => c.status === 'rejected').length, color: 'bg-danger' },
          ].map((stage) => {
            const pct = totalCandidates > 0 ? Math.round((stage.count / totalCandidates) * 100) : 0
            return (
              <div key={stage.label} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-ink">{stage.label}</span>
                  <span className="text-muted tabular-nums">{stage.count} ({pct}%)</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-canvas overflow-hidden">
                  <div className={`h-full rounded-full ${stage.color} transition-all duration-500`} style={{ width: `${Math.max(4, pct)}%` }} />
                </div>
              </div>
            )
          })}
        </div>
      </SectionCard>
    </PageShell>
  )
}