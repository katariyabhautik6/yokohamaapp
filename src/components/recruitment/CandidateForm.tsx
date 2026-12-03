import { useState, useCallback } from 'react'
import { FileText, User, Phone, Mail, Briefcase, MapPin, Link2, Upload, Hash, Building2, Clock } from 'lucide-react'
import { Button } from '../ui/Button'
import { Select } from '../ui/Select'
import { makeId, cn } from '../../lib/utils'

export interface CandidateFormProps {
  initialData?: any
  onSave: (data: any) => void
  onClose: () => void
  mode: 'add' | 'edit'
}

export function CandidateForm({ initialData, onSave, onClose, mode }: CandidateFormProps) {
  const [form, setForm] = useState({
    fullName: initialData?.fullName || '',
    mobile: initialData?.mobile || '',
    email: initialData?.email || '',
    qualification: initialData?.qualification || '',
    gender: initialData?.gender || '',
    experience: initialData?.experience || '',
    skills: initialData?.skills || '',
    itiTrade: initialData?.itiTrade || '',
    state: initialData?.state || '',
    city: initialData?.city || '',
    address: initialData?.address || '',
    referralCode: initialData?.referralCode || '',
    resume: initialData?.resumeFileName || null,
  } as any)
  const [resumeFile, setResumeFile] = useState<File | null>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)

  const validate = useCallback((): boolean => {
    const next: Record<string, string> = {}
    if (!form.fullName.trim()) next.fullName = 'Full name is required'
    if (!form.mobile.trim()) next.mobile = 'Mobile number is required'
    else if (!/^[6-9]\d{9}$/.test(form.mobile)) next.mobile = 'Enter a valid 10-digit mobile number'
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = 'Enter a valid email address'
    if (resumeFile && !resumeFile.type.includes('pdf') && !resumeFile.type.includes('word')) {
      next.resume = 'Only PDF or Word documents are allowed'
    }
    if (resumeFile && resumeFile.size > 5 * 1024 * 1024) {
      next.resume = 'File size must be under 5 MB'
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }, [form, resumeFile])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    setSubmitting(true)
    const resumeUrl = resumeFile ? URL.createObjectURL(resumeFile) : undefined
    const now = new Date().toISOString()
    const candidateId = `CAND-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`
    onSave({
      ...form,
      resume: resumeFile,
      resumeFileName: resumeFile?.name || initialData?.resumeFileName,
      resumeUrl,
      candidateId: mode === 'edit' ? initialData?.candidateId : candidateId,
      registrationDate: mode === 'edit' ? initialData?.registrationDate : now,
      id: mode === 'edit' ? initialData?.id : makeId('cand'),
      status: mode === 'edit' ? initialData?.status : 'applied',
      updatedAt: now,
    })
    setSubmitting(false)
  }

  const handleResumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null
    setResumeFile(file)
    setErrors((prev) => ({ ...prev, resume: '' }))
  }

  const fields = [
    { key: 'fullName', label: 'Full Name', icon: <User className="h-4 w-4" />, type: 'text', required: true },
    { key: 'mobile', label: 'Mobile Number', icon: <Phone className="h-4 w-4" />, type: 'tel', required: true },
    { key: 'email', label: 'Email Address', icon: <Mail className="h-4 w-4" />, type: 'email', required: false },
    { key: 'qualification', label: 'Qualification', icon: <Briefcase className="h-4 w-4" />, type: 'text', required: false },
    { key: 'gender', label: 'Gender', icon: <Hash className="h-4 w-4" />, type: 'select', required: false },
    { key: 'experience', label: 'Experience', icon: <Clock className="h-4 w-4" />, type: 'text', required: false },
    { key: 'skills', label: 'Skills', icon: <Briefcase className="h-4 w-4" />, type: 'text', required: false },
    { key: 'itiTrade', label: 'ITI Trade', icon: <Building2 className="h-4 w-4" />, type: 'text', required: false },
    { key: 'state', label: 'State', icon: <MapPin className="h-4 w-4" />, type: 'text', required: false },
    { key: 'city', label: 'City', icon: <MapPin className="h-4 w-4" />, type: 'text', required: false },
    { key: 'address', label: 'Full Address', icon: <Building2 className="h-4 w-4" />, type: 'textarea', required: false },
    { key: 'referralCode', label: 'Referral Code', icon: <Link2 className="h-4 w-4" />, type: 'text', required: false },
  ]

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2 border-b border-line pb-4">
        <FileText className="h-5 w-5 text-brand" />
        <h3 className="font-display text-lg font-semibold text-ink">
          {mode === 'add' ? 'Add New Candidate' : 'Edit Candidate'}
        </h3>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {fields.map((field) => {
            if (field.key === 'gender') {
              return (
                <div key={field.key} className="flex flex-col gap-2">
                  <label className="text-xs font-semibold text-faint">{field.label}</label>
                  <Select
                    value={form.gender}
                    onChange={(e) => setForm({ ...form, gender: e.target.value })}
                    className="h-9"
                  >
                    <option value="">Select gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </Select>
                  {errors.gender && <p className="text-xs text-danger">{errors.gender}</p>}
                </div>
              )
            }
            if (field.key === 'address') {
              return (
                <div key={field.key} className="flex flex-col gap-2 md:col-span-2 lg:col-span-3">
                  <label className="text-xs font-semibold text-faint">{field.label}</label>
                  <textarea
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    rows={3}
                    className="h-24 rounded-xl border border-line bg-surface px-3 py-2 text-sm text-ink focus:outline-none focus:border-brand/60"
                  />
                  {errors.address && <p className="text-xs text-danger">{errors.address}</p>}
                </div>
              )
            }
            if (field.key === 'resume') {
              return null // handled separately
            }
            return (
              <div key={field.key} className="flex flex-col gap-2">
                <label className="flex items-center gap-2 text-xs font-semibold text-faint">
                  {field.icon}
                  {field.label}
                  {field.required && <span className="text-danger">*</span>}
                </label>
                <input
                  type={field.type}
                  value={form[field.key]}
                  onChange={(e) => setForm({ ...form, [field.key]: e.target.value })}
                  placeholder={`Enter ${field.label.toLowerCase()}`}
                  className={cn(
                    'h-9 rounded-xl border border-line bg-surface pl-9 pr-3 text-sm text-ink focus:outline-none focus:border-brand/60',
                    errors[field.key] && 'border-danger',
                  )}
                />
                {errors[field.key] && <p className="text-xs text-danger">{errors[field.key]}</p>}
              </div>
            )
          })}

          <div className="flex flex-col gap-2 md:col-span-2 lg:col-span-3">
            <label className="flex items-center gap-2 text-xs font-semibold text-faint">
              <Upload className="h-4 w-4" />
              Resume Upload{form.resume ? ` — ${form.resume}` : ''}
            </label>
            <input
              type="file"
              accept=".pdf,.doc,.docx"
              onChange={handleResumeChange}
              className="h-9 rounded-xl border border-line bg-surface px-3 text-sm text-ink focus:outline-none focus:border-brand/60"
            />
            {errors.resume && <p className="text-xs text-danger">{errors.resume}</p>}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:justify-end gap-3 pt-4 border-t border-line/80">
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button
            variant="primary"
            type="submit"
            disabled={submitting}
            isLoading={submitting}
          >
            {mode === 'add' ? 'Save Candidate' : 'Update Candidate'}
          </Button>
        </div>
      </form>
    </div>
  )
}
