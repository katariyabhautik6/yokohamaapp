import { useParams, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { Mail, Phone, Building2, Briefcase, MapPin, FileText, Link2, Edit2, ChevronLeft, Clock, Plus } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { Card } from '../components/ui/Card'
import { PageShell } from '../components/layout/PageShell'
import { EmptyState } from '../components/ui/EmptyState'
import { useRecruitmentStorage } from '../hooks/useRecruitmentStorage'
import { CandidateForm } from '../components/recruitment/CandidateForm'
import { FollowUpForm } from '../components/recruitment/FollowUpForm'
import { ShortlistForm } from '../components/recruitment/ShortlistForm'
import {
  STATUS_CONFIG,
  StatusBadge,
  formatDate,
  formatDateTime,
  genderLabel,
  sourceLabel,
} from '../components/recruitment/recruitmentUtils'

export function CandidateProfilePage() {
  const { id } = useParams<{ id: string }>()
  const { notify } = useApp()
  const {
    candidates,
    jobRequirements,
    followUps,
    updateCandidate,
    changeCandidateStatus,
    addFollowUp,
    addToShortlist,
  } = useRecruitmentStorage()
  const navigate = useNavigate()

  const candidate = candidates.find((c) => c.id === id)

  if (!candidate) {
    return (
      <PageShell
        title="Candidate Not Found"
        description="The candidate record you are looking for does not exist."
        crumbs={[{ label: 'Recruitment' }, { label: 'Candidates' }, { label: 'Candidate' }]}
        icon={<User className="h-6 w-6" />}
      >
        <EmptyState
          icon={<User />}
          title="Candidate Record Not Found"
          description="The candidate profile may have been deleted or the ID is invalid."
          primaryAction={{
            label: 'Back to Candidates',
            onClick: () => navigate('/recruitment/candidates'),
            icon: <UsersIcon className="h-4 w-4" />,
          }}
        />
      </PageShell>
    )
  }

  const candidateFollowUps = followUps.filter((f) => f.candidateId === candidate.id)
  const [showEdit, setShowEdit] = useState(false)
  const [showFollowUp, setShowFollowUp] = useState(false)
  const [showShortlist, setShowShortlist] = useState(false)

  const handleStatusChange = (status: string) => {
    changeCandidateStatus(candidate.id, status as any)
    notify({ tone: 'success', title: 'Status Updated', description: `Candidate status changed to ${status}.` })
  }

  return (
    <PageShell
      title={`Candidate Profile — ${candidate.candidateId}`}
      description={`Detailed profile for ${candidate.fullName}. Manage status, follow-ups and shortlisting from this page.`}
      crumbs={[
        { label: 'Recruitment', to: '/recruitment' },
        { label: 'Candidates', to: '/recruitment/candidates' },
        { label: 'Candidate Profile' },
      ]}
      icon={<User className="h-6 w-6" />}
    >
      <div className="flex items-center justify-between gap-4 mb-6">
        <Button variant="secondary" size="sm" onClick={() => navigate('/recruitment/candidates')} leadingIcon={<ChevronLeft className="h-4 w-4" />}>
          Back to Candidates
        </Button>
        <div className="flex gap-2">
          <Button variant="primary" size="sm" onClick={() => setShowEdit(true)} leadingIcon={<Edit2 className="h-4 w-4" />}>
            Edit Profile
          </Button>
          <Button variant="soft" size="sm" onClick={() => setShowFollowUp(true)} leadingIcon={<Clock className="h-4 w-4" />}>
            Add Follow-up
          </Button>
          <Button variant="soft" size="sm" onClick={() => setShowShortlist(true)} leadingIcon={<ClipboardIcon className="h-4 w-4" />}>
            Shortlist Candidate
          </Button>
        </div>
      </div>

      {/* Header Card */}
      <Card className="p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex flex-col items-center lg:items-start gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-soft text-brand-deep font-bold text-xl">
              {candidate.fullName.split(' ').map((n) => n[0]).join('')}
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold text-ink">{candidate.fullName}</h1>
              <p className="text-sm text-muted font-mono">{candidate.candidateId}</p>
              <div className="flex flex-wrap gap-2 mt-2">
                <StatusBadge status={candidate.status} config={STATUS_CONFIG} />
                <Badge tone="neutral">{sourceLabel(candidate.source)}</Badge>
              </div>
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-2 w-full">
            <div className="p-4 rounded-xl border border-line bg-surface">
              <p className="text-xs font-semibold uppercase tracking-wider text-faint">Mobile</p>
              <p className="text-sm font-medium text-ink">{candidate.mobile}</p>
            </div>
            <div className="p-4 rounded-xl border border-line bg-surface">
              <p className="text-xs font-semibold uppercase tracking-wider text-faint">Email</p>
              <p className="text-sm font-medium text-ink">{candidate.email || 'Not provided'}</p>
            </div>
            <div className="p-4 rounded-xl border border-line bg-surface">
              <p className="text-xs font-semibold uppercase tracking-wider text-faint">Gender</p>
              <p className="text-sm font-medium text-ink">{genderLabel(candidate.gender)}</p>
            </div>
            <div className="p-4 rounded-xl border border-line bg-surface">
              <p className="text-xs font-semibold uppercase tracking-wider text-faint">Registered</p>
              <p className="text-sm font-medium text-ink">{formatDate(candidate.registrationDate)}</p>
            </div>
          </div>
        </div>
      </Card>

      {/* Details Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Contact Details */}
        <Card>
          <div className="p-5">
            <h3 className="font-display text-base font-semibold text-ink mb-4 flex items-center gap-2">
              <Phone className="h-4 w-4" /> Contact Details
            </h3>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <Mail className="h-4 w-4 shrink-0 text-faint mt-0.5" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-faint">Email Address</p>
                  <p className="text-sm text-ink">{candidate.email || 'Not provided'}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="h-4 w-4 shrink-0 text-faint mt-0.5" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-faint">Location</p>
                  <p className="text-sm text-ink">
                    {candidate.city}, {candidate.state}
                  </p>
                  <p className="text-xs text-muted">{candidate.address || 'No address provided'}</p>
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Education */}
        <Card>
          <div className="p-5">
            <h3 className="font-display text-base font-semibold text-ink mb-4 flex items-center gap-2">
              <Briefcase className="h-4 w-4" /> Education
            </h3>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <Building2 className="h-4 w-4 shrink-0 text-faint mt-0.5" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-faint">Qualification</p>
                  <p className="text-sm text-ink">{candidate.qualification || 'Not specified'}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Building2 className="h-4 w-4 shrink-0 text-faint mt-0.5" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-faint">ITI Trade</p>
                  <p className="text-sm text-ink">{candidate.itiTrade || 'Not specified'}</p>
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Skills & Experience */}
        <Card>
          <div className="p-5">
            <h3 className="font-display text-base font-semibold text-ink mb-4 flex items-center gap-2">
              <Briefcase className="h-4 w-4" /> Skills & Experience
            </h3>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <FileText className="h-4 w-4 shrink-0 text-faint mt-0.5" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-faint">Skills</p>
                  <p className="text-sm text-ink">{candidate.skills || 'Not specified'}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="h-4 w-4 shrink-0 text-faint mt-0.5" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-faint">Experience</p>
                  <p className="text-sm text-ink">{candidate.experience || 'Not specified'}</p>
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Resume */}
        <Card>
          <div className="p-5">
            <h3 className="font-display text-base font-semibold text-ink mb-4 flex items-center gap-2">
              <FileText className="h-4 w-4" /> Resume
            </h3>
            {candidate.resumeFileName ? (
              <div className="flex items-center gap-3">
                <FileText className="h-5 w-5 text-brand" />
                <div>
                  <p className="text-sm font-semibold text-ink">{candidate.resumeFileName}</p>
                  <button
                    onClick={() => {
                      const url = candidate.resumeUrl
                      const fileName = candidate.resumeFileName || 'resume'
                      if (url) {
                        const link = document.createElement('a')
                        link.href = url
                        link.download = fileName
                        link.click()
                      }
                    }}
                    className="text-xs font-medium text-brand hover:underline"
                  >
                    Download Resume
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted">No resume uploaded.</p>
            )}
          </div>
        </Card>

        {/* Referral */}
        <Card>
          <div className="p-5">
            <h3 className="font-display text-base font-semibold text-ink mb-4 flex items-center gap-2">
              <Link2 className="h-4 w-4" /> Referral
            </h3>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <User className="h-4 w-4 shrink-0 text-faint mt-0.5" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-faint">Referral Code</p>
                  <p className="text-sm font-mono text-ink">{candidate.referralCode || 'None'}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Link2 className="h-4 w-4 shrink-0 text-faint mt-0.5" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-faint">Source</p>
                  <p className="text-sm text-ink">{sourceLabel(candidate.source)}</p>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Status Change */}
      <Card>
        <div className="p-5">
          <h3 className="font-display text-base font-semibold text-ink mb-4">Change Candidate Status</h3>
          <div className="flex flex-wrap gap-2">
            {['applied', 'screening', 'shortlisted', 'interviewed', 'selected', 'rejected', 'on-hold'].map((s) => (
              <Button
                key={s}
                variant={candidate.status === s ? 'primary' : 'secondary'}
                size="sm"
                onClick={() => handleStatusChange(s)}
              >
                {STATUS_CONFIG[s]?.label || s}
              </Button>
            ))}
          </div>
        </div>
      </Card>

      {/* Follow-up History */}
      <Card>
        <div className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-base font-semibold text-ink">Follow-up History</h3>
            <Button size="sm" variant="primary" onClick={() => setShowFollowUp(true)} leadingIcon={<Plus className="h-4 w-4" />}>
              Add Follow-up
            </Button>
          </div>
          {candidateFollowUps.length === 0 ? (
            <div className="text-center py-6 text-sm text-muted">No follow-up records yet.</div>
          ) : (
            <div className="space-y-3">
              {candidateFollowUps.map((f) => (
                <div key={f.id} className="p-3 rounded-xl border border-line/60 bg-canvas/50">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-ink">{f.callStatus}</p>
                      <p className="text-xs text-muted">{f.remarks || 'No remarks'} • {formatDateTime(f.followUpDate)}</p>
                    </div>
                    <span className="text-xs text-faint">{f.assignedStaff}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </Card>

      {showEdit && (
        <CandidateForm
          initialData={candidate}
          onSave={(data) => {
            updateCandidate(candidate.id, data)
            notify({ tone: 'success', title: 'Profile Updated', description: 'Candidate profile has been updated.' })
            setShowEdit(false)
          }}
          onClose={() => setShowEdit(false)}
          mode="edit"
        />
      )}

      {showFollowUp && (
        <FollowUpForm
          initialData={undefined}
          candidates={candidates}
          jobs={jobRequirements}
          onSave={(data) => {
            addFollowUp(data)
            notify({ tone: 'success', title: 'Follow-up Added', description: 'Follow-up record saved.' })
            setShowFollowUp(false)
          }}
          onClose={() => setShowFollowUp(false)}
          mode="add"
        />
      )}

      {showShortlist && (
        <ShortlistForm
          initialData={undefined}
          candidates={candidates}
          jobs={jobRequirements}
          onSave={(data) => {
            addToShortlist(data)
            notify({ tone: 'success', title: 'Shortlisted', description: 'Candidate added to shortlist.' })
            setShowShortlist(false)
          }}
          onClose={() => setShowShortlist(false)}
          mode="add"
        />
      )}
    </PageShell>
  )
}

function User({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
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

function ClipboardIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
      <path d="M12 10h4" />
      <path d="M12 14h.01" />
    </svg>
  )
}