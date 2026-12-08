import { useParams, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { Mail, Phone, Building2, Briefcase, MapPin, FileText, Link2, Edit2, ChevronLeft, Clock, Plus, Upload, Trash2 } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { Card } from '../components/ui/Card'
import { PageShell } from '../components/layout/PageShell'
import { EmptyState } from '../components/ui/EmptyState'
import { useRecruitmentStorage } from '../hooks/useRecruitmentStorage'
import { readFileAsDataUrl } from '../lib/fileDataUrl'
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
  const { notify, isMobileShell } = useApp()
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
  const [docCategory, setDocCategory] = useState('Aadhaar / ID Proof')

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
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <Button variant="secondary" size="sm" onClick={() => navigate('/recruitment/candidates')} leadingIcon={<ChevronLeft className="h-4 w-4" />}>
          Back to Candidates
        </Button>
        <div className="flex flex-wrap gap-2">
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

          <div className={`grid gap-3 w-full ${isMobileShell ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-2'}`}>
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
      <div className={`grid ${isMobileShell ? 'grid-cols-1 gap-4' : 'gap-6 md:grid-cols-2 lg:grid-cols-3'}`}>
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

        {/* Resume & Supporting Documents */}
        <Card>
          <div className="p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-base font-semibold text-ink flex items-center gap-2">
                <FileText className="h-4 w-4" /> Resume &amp; Documents
              </h3>
              <label className="cursor-pointer inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-2.5 py-1 text-xs font-semibold text-brand hover:bg-brand-soft">
                <Upload className="h-3.5 w-3.5" />
                <span>{candidate.resumeFileName ? 'Replace Resume' : 'Upload Resume'}</span>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0]
                    if (!file) return
                    const url = await readFileAsDataUrl(file)
                    updateCandidate(candidate.id, { resumeFileName: file.name, resumeUrl: url })
                    notify({ tone: 'success', title: 'Resume uploaded', description: file.name })
                  }}
                />
              </label>
            </div>

            {candidate.resumeFileName ? (
              <div className="flex items-center justify-between gap-2 rounded-xl border border-line bg-canvas/50 p-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink truncate">{candidate.resumeFileName}</p>
                  <button
                    type="button"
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
              <p className="text-xs text-muted">No resume uploaded yet.</p>
            )}

            {/* Supporting Documents (ID, Certificates, etc.) */}
            <div className="pt-3 border-t border-line/70 space-y-2.5">
              <p className="text-xs font-semibold text-faint">Other Documents (ID / Certificates)</p>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={docCategory}
                  onChange={(e) => setDocCategory(e.target.value)}
                  className="h-8 rounded-lg border border-line bg-surface px-2 text-xs text-ink"
                >
                  <option value="Aadhaar / ID Proof">Aadhaar / ID Proof</option>
                  <option value="ITI / Education Cert">ITI / Education Cert</option>
                  <option value="Experience Letter">Experience Letter</option>
                  <option value="Other Document">Other Document</option>
                </select>
                <label className="cursor-pointer inline-flex items-center gap-1 rounded-lg bg-brand text-white px-2.5 py-1.5 text-xs font-semibold hover:bg-brand-deep">
                  <Upload className="h-3.5 w-3.5" />
                  <span>Upload Document</span>
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0]
                      if (!file) return
                      const url = await readFileAsDataUrl(file)
                      const nextDocs = [
                        ...(candidate.documents || []),
                        {
                          id: `cdoc-${Date.now().toString(36)}`,
                          name: file.name,
                          category: docCategory,
                          uploadedAt: new Date().toLocaleDateString('en-IN'),
                          url,
                        },
                      ]
                      updateCandidate(candidate.id, { documents: nextDocs })
                      notify({ tone: 'success', title: 'Document attached', description: `${docCategory}: ${file.name}` })
                    }}
                  />
                </label>
              </div>
              {(candidate.documents || []).length > 0 && (
                <div className="space-y-1.5">
                  {(candidate.documents || []).map((doc) => (
                    <div key={doc.id} className="flex items-center justify-between gap-2 rounded-lg border border-line bg-canvas/50 px-2.5 py-1.5 text-xs">
                      <div className="min-w-0">
                        <p className="font-medium text-ink truncate">{doc.name}</p>
                        <p className="text-[10px] text-muted">{doc.category} · {doc.uploadedAt}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {doc.url && (
                          <a
                            href={doc.url}
                            download={doc.name}
                            className="text-[11px] font-semibold text-brand hover:underline"
                          >
                            View
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            const nextDocs = (candidate.documents || []).filter((d) => d.id !== doc.id)
                            updateCandidate(candidate.id, { documents: nextDocs })
                          }}
                          className="text-danger hover:opacity-80"
                          aria-label="Remove document"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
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

      {/* Bottom Primary Decision Bar: Shortlist / Reject / Schedule Interview (Matched to Photo 1 & 3) */}
      <Card className="p-3 mt-4 grid grid-cols-3 gap-2">
        <Button
          variant="primary"
          size="sm"
          className="bg-sage hover:bg-sage/90 border-0 text-white"
          onClick={() => {
            handleStatusChange('shortlisted')
            setShowShortlist(true)
          }}
        >
          Shortlist
        </Button>
        <Button
          variant="danger"
          size="sm"
          onClick={() => handleStatusChange('rejected')}
        >
          Reject
        </Button>
        <Button
          variant="primary"
          size="sm"
          onClick={() => setShowShortlist(true)}
        >
          Interview
        </Button>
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
          initialData={{ candidateId: candidate.id }}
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
          initialData={{ candidateId: candidate.id }}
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