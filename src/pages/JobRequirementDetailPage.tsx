import { useParams, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { ClipboardList, Users, ChevronLeft, Edit2 } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { Card } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { PageShell } from '../components/layout/PageShell'
import { useRecruitmentStorage } from '../hooks/useRecruitmentStorage'
import { JobRequirementForm } from '../components/recruitment/JobRequirementForm'
import { JOB_STATUS_CONFIG, StatusBadge, formatDate } from '../components/recruitment/recruitmentUtils'

export function JobRequirementDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { notify } = useApp()
  const {
    jobRequirements,
    candidates,
    updateJobRequirement,
    hideCandidateForJob,
    unhideCandidateForJob,
  } = useRecruitmentStorage()
  const navigate = useNavigate()

  const jobId = id ?? ''

  const job = jobRequirements.find((j) => j.id === jobId)
  if (!job) {
    return (
      <PageShell
        title="Job Requirement Not Found"
        description="The job requirement record does not exist."
        crumbs={[
          { label: 'Recruitment', to: '/recruitment' },
          { label: 'Job Requirements', to: '/recruitment/job-requirements' },
          { label: 'Job Detail' },
        ]}
        icon={<ClipboardList className="h-6 w-6" />}
      >
        <EmptyState
          icon={<ClipboardList />}
          title="Job Requirement Not Found"
          description="The job requirement may have been deleted or the ID is invalid."
          primaryAction={{
            label: 'Back to Job Requirements',
            onClick: () => navigate('/recruitment/job-requirements'),
            icon: <UsersIcon className="h-4 w-4" />,
          }}
        />
      </PageShell>
    )
  }

  const [showEdit, setShowEdit] = useState(false)
  const [rejectedIds, setRejectedIds] = useState<string[]>(job.rejectedCandidateIds || [])

  const eligibleCandidates = candidates.filter(
    (c) => !rejectedIds.includes(c.candidateId ?? c.id) && !rejectedIds.includes(c.id),
  )

  const toggleHideCandidate = (candidateId: string) => {
    if (rejectedIds.includes(candidateId)) {
      unhideCandidateForJob(jobId, candidateId)
      setRejectedIds(rejectedIds.filter((rid) => rid !== candidateId))
      notify({ tone: 'info', title: 'Candidate Restored', description: 'Candidate is now visible for this job.' })
    } else {
      hideCandidateForJob(jobId, candidateId)
      setRejectedIds([...rejectedIds, candidateId])
      notify({ tone: 'warning', title: 'Candidate Hidden', description: 'Candidate hidden from this job only.' })
    }
  }

  return (
    <PageShell
      title={`Job: ${job.jobTitle}`}
      description={`Job requirement details for ${job.company} at ${job.workSite}. Manage status, applications and candidate visibility.`}
      crumbs={[
        { label: 'Recruitment', to: '/recruitment' },
        { label: 'Job Requirements', to: '/recruitment/job-requirements' },
        { label: 'Job Detail' },
      ]}
      icon={<ClipboardList className="h-6 w-6" />}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <Button variant="secondary" size="sm" onClick={() => navigate('/recruitment/job-requirements')} leadingIcon={<ChevronLeft className="h-4 w-4" />}>
          Back to Jobs
        </Button>
        <div className="flex flex-wrap gap-2">
          <Button variant="primary" size="sm" onClick={() => { setShowEdit(true) }} leadingIcon={<Edit2 className="h-4 w-4" />}>
            Edit Job
          </Button>
          <Button variant="soft" size="sm" onClick={() => navigate('/recruitment/candidates')} leadingIcon={<Users className="h-4 w-4" />}>
            View Candidates
          </Button>
        </div>
      </div>

      {/* Header Card */}
      <Card className="p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <h1 className="font-display text-2xl font-bold text-ink">{job.jobTitle}</h1>
            <p className="text-sm text-muted">{job.company}</p>
            <div className="flex flex-wrap gap-2 mt-3">
              <StatusBadge status={job.status} config={JOB_STATUS_CONFIG} />
              <Badge tone="neutral">{job.vacancies} Vacancy{job.vacancies !== 1 ? 'ies' : ''}</Badge>
              <Badge tone="neutral">{job.applicationCount} Application{job.applicationCount !== 1 ? 's' : ''}</Badge>
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-2 w-full">
            <div className="p-4 rounded-xl border border-line bg-surface">
              <p className="text-xs font-semibold uppercase tracking-wider text-faint">Work Site</p>
              <p className="text-sm font-medium text-ink">{job.workSite}</p>
            </div>
            <div className="p-4 rounded-xl border border-line bg-surface">
              <p className="text-xs font-semibold uppercase tracking-wider text-faint">Salary Structure</p>
              <p className="text-sm font-medium text-ink">{job.salaryStructure}</p>
            </div>
            <div className="p-4 rounded-xl border border-line bg-surface">
              <p className="text-xs font-semibold uppercase tracking-wider text-faint">Required Qualification</p>
              <p className="text-sm font-medium text-ink">{job.requiredQualification}</p>
            </div>
            <div className="p-4 rounded-xl border border-line bg-surface">
              <p className="text-xs font-semibold uppercase tracking-wider text-faint">Experience</p>
              <p className="text-sm font-medium text-ink">{job.experienceRequired || 'Not specified'}</p>
            </div>
            <div className="p-4 rounded-xl border border-line bg-surface">
              <p className="text-xs font-semibold uppercase tracking-wider text-faint">ITI Trade</p>
              <p className="text-sm font-medium text-ink">{job.itiTrade || 'Not specified'}</p>
            </div>
            <div className="p-4 rounded-xl border border-line bg-surface">
              <p className="text-xs font-semibold uppercase tracking-wider text-faint">Assigned Staff</p>
              <p className="text-sm font-medium text-ink">{job.assignedStaff}</p>
            </div>
            <div className="p-4 rounded-xl border border-line bg-surface">
              <p className="text-xs font-semibold uppercase tracking-wider text-faint">Created</p>
              <p className="text-sm font-medium text-ink">{formatDate(job.createdAt)}</p>
            </div>
          </div>
        </div>
      </Card>

      {/* Job Description */}
      <Card>
        <div className="p-5">
          <h3 className="font-display text-base font-semibold text-ink mb-3">Job Description</h3>
          <div className="prose-sm text-muted text-sm leading-relaxed">
            {job.jobDescription || 'No job description provided.'}
          </div>
        </div>
      </Card>

      {/* Required Skills */}
      <Card>
        <div className="p-5">
          <h3 className="font-display text-base font-semibold text-ink mb-3">Required Skills</h3>
          <div className="flex flex-wrap gap-2">
            {job.requiredSkills?.split(/[,;]/).filter(Boolean).map((skill: string) => (
              <Badge key={skill.trim()} tone="brand" dot>
                {skill.trim()}
              </Badge>
            ))}
            {!job.requiredSkills && <p className="text-sm text-muted">No skills specified.</p>}
          </div>
        </div>
      </Card>

      {/* Eligible Candidates for this Job */}
      <Card>
        <div className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-base font-semibold text-ink">
              Eligible Candidates ({eligibleCandidates.length})
            </h3>
            <span className="text-xs text-muted">
              {rejectedIds.length} candidate(s) hidden for this job only
            </span>
          </div>
          {eligibleCandidates.length === 0 ? (
            <div className="text-center py-6 text-sm text-muted">
              No eligible candidates found for this job requirement.
            </div>
          ) : (
            <div className="space-y-2">
              {eligibleCandidates.map((c) => (
                <div key={c.id} className="flex items-center justify-between p-3 rounded-xl border border-line/60 bg-canvas/50">
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-surface text-muted">
                      <UserIcon className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-ink">{c.fullName}</p>
                      <p className="text-xs text-muted">{c.mobile} • {c.candidateId ?? c.id}</p>
                    </div>
                  </div>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => toggleHideCandidate(c.candidateId ?? c.id)}
                  >
                    Not Interested
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      </Card>

      {showEdit && (
        <JobRequirementForm
          initialData={job}
          onSave={(data) => {
            updateJobRequirement(jobId, data)
            notify({ tone: 'success', title: 'Job Updated', description: 'Job requirement has been updated.' })
            setShowEdit(false)
          }}
          onClose={() => setShowEdit(false)}
          mode="edit"
        />
      )}
    </PageShell>
  )
}

function UsersIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-4-4h-3a4 4 0 0 0-4 4v2" />
    </svg>
  )
}

function UserIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  )
}