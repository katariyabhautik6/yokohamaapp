import { useState } from 'react'
import { Share2, Link2 } from 'lucide-react'
import { Button } from '../ui/Button'
import { Select } from '../ui/Select'
import { makeId } from '../../lib/utils'
import { REFERRAL_STATUS_CONFIG } from './recruitmentUtils'

export interface ReferralFormProps {
  initialData?: any
  onSave: (data: any) => void
  onClose: () => void
  mode: 'add' | 'edit'
  generateReferralCode: (employeeCode: string) => string
}

export function ReferralForm({ initialData, onSave, onClose, mode, generateReferralCode }: ReferralFormProps) {
  const [form, setForm] = useState({
    referrerName: initialData?.referrerName || '',
    employeeCode: initialData?.employeeCode || '',
    referredCandidateName: initialData?.referredCandidateName || '',
    status: initialData?.status || 'pending',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)
  const previewReferralCode =
    mode === 'edit' && initialData?.referralCode
      ? initialData.referralCode
      : generateReferralCode(form.employeeCode.trim() || 'EMP')

  const validate = (): boolean => {
    const next: Record<string, string> = {}
    if (!form.referrerName.trim()) next.referrerName = 'Referrer name is required'
    if (!form.employeeCode.trim()) next.employeeCode = 'Employee code is required'
    if (!form.referredCandidateName.trim()) next.referredCandidateName = 'Referred candidate name is required'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    setSubmitting(true)
    const now = new Date().toISOString()
    const code = mode === 'add' ? generateReferralCode(form.employeeCode) : previewReferralCode
    onSave({
      ...form,
      referralCode: code,
      id: mode === 'edit' ? initialData?.id : makeId('ref'),
      createdAt: mode === 'edit' ? initialData?.createdAt : now,
      updatedAt: now,
    })
    setSubmitting(false)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2 border-b border-line pb-4">
        <Share2 className="h-5 w-5 text-brand" />
        <h3 className="font-display text-lg font-semibold text-ink">
          {mode === 'add' ? 'Create Referral' : 'Edit Referral'}
        </h3>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-faint">Referrer Name</label>
            <input
              type="text"
              value={form.referrerName}
              onChange={(e) => setForm({ ...form, referrerName: e.target.value })}
              placeholder="Referrer full name"
              className="h-9 rounded-xl border border-line bg-surface px-3 text-sm text-ink focus:outline-none focus:border-brand/60"
            />
            {errors.referrerName && <p className="text-xs text-danger">{errors.referrerName}</p>}
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-faint">Employee Code</label>
            <input
              type="text"
              value={form.employeeCode}
              onChange={(e) => setForm({ ...form, employeeCode: e.target.value })}
              placeholder="Employee code"
              className="h-9 rounded-xl border border-line bg-surface px-3 text-sm text-ink focus:outline-none focus:border-brand/60"
            />
            {errors.employeeCode && <p className="text-xs text-danger">{errors.employeeCode}</p>}
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-faint">Referred Candidate Name</label>
            <input
              type="text"
              value={form.referredCandidateName}
              onChange={(e) => setForm({ ...form, referredCandidateName: e.target.value })}
              placeholder="Candidate full name"
              className="h-9 rounded-xl border border-line bg-surface px-3 text-sm text-ink focus:outline-none focus:border-brand/60"
            />
            {errors.referredCandidateName && <p className="text-xs text-danger">{errors.referredCandidateName}</p>}
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-faint">Referral Code (Generated)</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={previewReferralCode}
                readOnly
                className="h-9 rounded-xl border border-line bg-surface pl-3 pr-10 text-sm text-ink font-mono text-brand"
              />
              <button
                type="button"
                onClick={() => {
                  const shareUrl = `${window.location.origin}/public-referral?ref=${previewReferralCode}`
                  navigator.clipboard.writeText(shareUrl)
                  setErrors((prev) => ({ ...prev, copied: 'Application link copied' }))
                  setTimeout(() => setErrors((prev) => ({ ...prev, copied: '' })), 2000)
                }}
                className="focus-ring h-9 w-9 rounded-xl border border-line bg-surface flex items-center justify-center text-faint hover:bg-canvas hover:text-ink"
                aria-label="Copy referral application link"
              >
                <Link2 className="h-4 w-4" />
              </button>
            </div>
            {errors.copied && <p className="text-xs text-sage">{errors.copied}</p>}
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-faint">Referral Status</label>
            <Select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="h-9"
            >
              {Object.entries(REFERRAL_STATUS_CONFIG).map(([key, cfg]) => (
                <option key={key} value={key}>
                  {cfg.label}
                </option>
              ))}
            </Select>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:justify-end gap-3 pt-4 border-t border-line/80">
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button variant="primary" type="submit" disabled={submitting} isLoading={submitting}>
            {mode === 'add' ? 'Create Referral' : 'Update Referral'}
          </Button>
        </div>
      </form>
    </div>
  )
}
