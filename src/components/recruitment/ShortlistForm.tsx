import { useState } from 'react'
import { ClipboardList, FileText, User } from 'lucide-react'
import { Button } from '../ui/Button'
import { Select } from '../ui/Select'
import { INTERVIEW_STATUS_CONFIG } from './recruitmentUtils'

export interface ShortlistFormProps {
  initialData?: any
  candidates: any[]
  jobs: any[]
  onSave: (data: any) => void
  onClose: () => void
  mode: 'add' | 'edit'
}

export function ShortlistForm({ initialData, candidates, jobs, onSave, onClose, mode }: ShortlistFormProps) {
  const [form, setForm] = useState({
    candidateId: initialData?.candidateId || '',
    jobRequirementId: initialData?.jobRequirementId || '',
    interviewStatus: initialData?.interviewStatus || 'scheduled',
    interviewDate: initialData?.interviewDate || new Date(Date.now() + 86400000).toISOString().slice(0, 16),
    interviewer: initialData?.interviewer || 'HR Panel / Site Lead',
    interviewVenue: initialData?.interviewVenue || 'Plant HR Office / Gate 1',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)

  const validate = (): boolean => {
    const next: Record<string, string> = {}
    if (!form.candidateId) next.candidateId = 'Candidate is required'
    if (!form.jobRequirementId) next.jobRequirementId = 'Job requirement is required'
    if (!form.interviewStatus) next.interviewStatus = 'Interview status is required'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    setSubmitting(true)
    const now = new Date().toISOString()
    onSave({
      ...form,
      id: mode === 'edit' ? initialData?.id : `short-${Date.now()}`,
      shortlistDate: mode === 'edit' ? initialData?.shortlistDate : now,
      updatedAt: now,
    })
    setSubmitting(false)
  }

  const candidate = candidates.find((c) => c.id === form.candidateId || c.candidateId === form.candidateId)
  const job = jobs.find((j) => j.id === form.jobRequirementId)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2 border-b border-line pb-4">
        <ClipboardList className="h-5 w-5 text-brand" />
        <h3 className="font-display text-lg font-semibold text-ink">
          {mode === 'add' ? 'Add to Shortlist' : 'Edit Shortlist Entry'}
        </h3>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-faint">Candidate</label>
            <Select
              value={form.candidateId}
              onChange={(e) => setForm({ ...form, candidateId: e.target.value })}
              className="h-9"
            >
              <option value="">Select candidate</option>
              {candidates.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.fullName} ({c.candidateId})
                </option>
              ))}
            </Select>
            {errors.candidateId && <p className="text-xs text-danger">{errors.candidateId}</p>}
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-faint">Job Requirement</label>
            <Select
              value={form.jobRequirementId}
              onChange={(e) => setForm({ ...form, jobRequirementId: e.target.value })}
              className="h-9"
            >
              <option value="">Select job</option>
              {jobs.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.jobTitle} ({j.company})
                </option>
              ))}
            </Select>
            {errors.jobRequirementId && <p className="text-xs text-danger">{errors.jobRequirementId}</p>}
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-faint">Interview Status</label>
            <Select
              value={form.interviewStatus}
              onChange={(e) => setForm({ ...form, interviewStatus: e.target.value })}
              className="h-9"
            >
              {Object.entries(INTERVIEW_STATUS_CONFIG).map(([key, cfg]) => (
                <option key={key} value={key}>
                  {cfg.label}
                </option>
              ))}
            </Select>
            {errors.interviewStatus && <p className="text-xs text-danger">{errors.interviewStatus}</p>}
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-faint">Interview Date &amp; Time</label>
            <input
              type="datetime-local"
              value={form.interviewDate}
              onChange={(e) => setForm({ ...form, interviewDate: e.target.value })}
              className="h-9 rounded-xl border border-line bg-surface px-3 text-sm text-ink focus:outline-none focus:border-brand/60"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-faint">Interviewer Name</label>
            <input
              type="text"
              value={form.interviewer}
              onChange={(e) => setForm({ ...form, interviewer: e.target.value })}
              placeholder="Interviewer / Site Manager"
              className="h-9 rounded-xl border border-line bg-surface px-3 text-sm text-ink focus:outline-none focus:border-brand/60"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-faint">Venue / Mode</label>
            <input
              type="text"
              value={form.interviewVenue}
              onChange={(e) => setForm({ ...form, interviewVenue: e.target.value })}
              placeholder="Site Office / Phone Interview"
              className="h-9 rounded-xl border border-line bg-surface px-3 text-sm text-ink focus:outline-none focus:border-brand/60"
            />
          </div>
        </div>

        {(candidate || job) && (
          <div className="p-3 rounded-xl bg-canvas/40 border border-line/60">
            {candidate && (
              <div className="flex items-center gap-3 mb-2">
                <User className="h-4 w-4 text-faint" />
                <span className="text-sm font-medium text-ink">{candidate.fullName}</span>
                <span className="ml-auto text-xs text-faint">{candidate.candidateId}</span>
              </div>
            )}
            {job && (
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-faint" />
                <span className="text-sm font-medium text-ink">{job.jobTitle}</span>
                <span className="ml-auto text-xs text-faint">{job.company}</span>
              </div>
            )}
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:justify-end gap-3 pt-4 border-t border-line/80">
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button variant="primary" type="submit" disabled={submitting} isLoading={submitting}>
            {mode === 'add' ? 'Add to Shortlist' : 'Update Shortlist'}
          </Button>
        </div>
      </form>
    </div>
  )
}
