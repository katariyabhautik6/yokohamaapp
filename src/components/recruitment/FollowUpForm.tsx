import { useState } from 'react'
import { CalendarClock } from 'lucide-react'
import { Button } from '../ui/Button'
import { Select } from '../ui/Select'
import { FOLLOWUP_STATUS_CONFIG } from './recruitmentUtils'

export interface FollowUpFormProps {
  initialData?: any
  candidates: any[]
  jobs: any[]
  onSave: (data: any) => void
  onClose: () => void
  mode: 'add' | 'edit'
}

export function FollowUpForm({ initialData, candidates, jobs, onSave, onClose, mode }: FollowUpFormProps) {
  const [form, setForm] = useState({
    candidateId: initialData?.candidateId || '',
    jobRequirementId: initialData?.jobRequirementId || '',
    callDate: initialData?.callDate || new Date().toISOString().slice(0, 16),
    followUpDate: initialData?.followUpDate || new Date().toISOString().slice(0, 16),
    callStatus: initialData?.callStatus || 'not-contacted',
    remarks: initialData?.remarks || '',
    assignedStaff: initialData?.assignedStaff || '',
    nextFollowUpDate: initialData?.nextFollowUpDate || '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)

  const validate = (): boolean => {
    const next: Record<string, string> = {}
    if (!form.candidateId) next.candidateId = 'Candidate is required'
    if (!form.callDate) next.callDate = 'Call date is required'
    if (!form.followUpDate) next.followUpDate = 'Follow-up date is required'
    if (!form.callStatus) next.callStatus = 'Call status is required'
    if (!form.assignedStaff.trim()) next.assignedStaff = 'Assigned staff is required'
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
      id: mode === 'edit' ? initialData?.id : `fu-${Date.now()}`,
      createdAt: mode === 'edit' ? initialData?.createdAt : now,
      updatedAt: now,
    })
    setSubmitting(false)
  }

  const candidate = candidates.find((c) => c.id === form.candidateId || c.candidateId === form.candidateId)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2 border-b border-line pb-4">
        <CalendarClock className="h-5 w-5 text-brand" />
        <h3 className="font-display text-lg font-semibold text-ink">
          {mode === 'add' ? 'Add Follow-Up' : 'Edit Follow-Up'}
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
              <option value="">No job linked</option>
              {jobs.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.jobTitle} ({j.company})
                </option>
              ))}
            </Select>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-faint">Call Date</label>
            <input
              type="datetime-local"
              value={form.callDate}
              onChange={(e) => setForm({ ...form, callDate: e.target.value })}
              className="h-9 rounded-xl border border-line bg-surface px-3 text-sm text-ink focus:outline-none focus:border-brand/60"
            />
            {errors.callDate && <p className="text-xs text-danger">{errors.callDate}</p>}
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-faint">Follow-Up Date</label>
            <input
              type="datetime-local"
              value={form.followUpDate}
              onChange={(e) => setForm({ ...form, followUpDate: e.target.value })}
              className="h-9 rounded-xl border border-line bg-surface px-3 text-sm text-ink focus:outline-none focus:border-brand/60"
            />
            {errors.followUpDate && <p className="text-xs text-danger">{errors.followUpDate}</p>}
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-faint">Call Status</label>
            <Select
              value={form.callStatus}
              onChange={(e) => setForm({ ...form, callStatus: e.target.value })}
              className="h-9"
            >
              {Object.entries(FOLLOWUP_STATUS_CONFIG).map(([key, cfg]) => (
                <option key={key} value={key}>
                  {cfg.label}
                </option>
              ))}
            </Select>
            {errors.callStatus && <p className="text-xs text-danger">{errors.callStatus}</p>}
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-faint">Assigned Staff</label>
            <input
              type="text"
              value={form.assignedStaff}
              onChange={(e) => setForm({ ...form, assignedStaff: e.target.value })}
              placeholder="Staff name"
              className="h-9 rounded-xl border border-line bg-surface px-3 text-sm text-ink focus:outline-none focus:border-brand/60"
            />
            {errors.assignedStaff && <p className="text-xs text-danger">{errors.assignedStaff}</p>}
          </div>

          <div className="flex flex-col gap-2 md:col-span-2 lg:col-span-3">
            <label className="text-xs font-semibold text-faint">Remarks</label>
            <textarea
              value={form.remarks}
              onChange={(e) => setForm({ ...form, remarks: e.target.value })}
              rows={3}
              className="h-24 rounded-xl border border-line bg-surface px-3 py-2 text-sm text-ink focus:outline-none focus:border-brand/60"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-faint">Next Follow-Up Date</label>
            <input
              type="datetime-local"
              value={form.nextFollowUpDate}
              onChange={(e) => setForm({ ...form, nextFollowUpDate: e.target.value })}
              className="h-9 rounded-xl border border-line bg-surface px-3 text-sm text-ink focus:outline-none focus:border-brand/60"
            />
          </div>
        </div>

        {candidate && (
          <div className="p-3 rounded-xl bg-canvas/40 border border-line/60">
            <p className="text-xs font-semibold text-faint uppercase tracking-wider">Selected Candidate</p>
            <p className="text-sm text-ink">{candidate.fullName}</p>
            <p className="text-xs text-muted">{candidate.mobile} • {candidate.email || 'No email'}</p>
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:justify-end gap-3 pt-4 border-t border-line/80">
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button variant="primary" type="submit" disabled={submitting} isLoading={submitting}>
            {mode === 'add' ? 'Save Follow-Up' : 'Update Follow-Up'}
          </Button>
        </div>
      </form>
    </div>
  )
}
