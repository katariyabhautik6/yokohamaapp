import { useState } from 'react'
import { ClipboardList, Building2, Landmark, Briefcase, Hash, Wallet, Users, FileText } from 'lucide-react'
import { Button } from '../ui/Button'
import { Select } from '../ui/Select'
import { makeId } from '../../lib/utils'

export interface JobRequirementFormProps {
  initialData?: any
  onSave: (data: any) => void
  onClose: () => void
  mode: 'add' | 'edit'
}

export function JobRequirementForm({ initialData, onSave, onClose, mode }: JobRequirementFormProps) {
  const [form, setForm] = useState<Record<string, any>>({
    jobTitle: initialData?.jobTitle || '',
    company: initialData?.company || '',
    workSite: initialData?.workSite || '',
    requiredQualification: initialData?.requiredQualification || '',
    itiTrade: initialData?.itiTrade || '',
    requiredSkills: initialData?.requiredSkills || '',
    experienceRequired: initialData?.experienceRequired || '',
    gender: initialData?.gender || '',
    salaryStructure: initialData?.salaryStructure || '',
    vacancies: initialData?.vacancies?.toString() || '',
    jobDescription: initialData?.jobDescription || '',
    assignedStaff: initialData?.assignedStaff || '',
    status: initialData?.status || 'open',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)

  const validate = (): boolean => {
    const next: Record<string, string> = {}
    if (!form.jobTitle.trim()) next.jobTitle = 'Job title is required'
    if (!form.company.trim()) next.company = 'Company is required'
    if (!form.workSite.trim()) next.workSite = 'Work site is required'
    if (!form.requiredQualification.trim()) next.requiredQualification = 'Required qualification is required'
    if (!form.salaryStructure.trim()) next.salaryStructure = 'Salary structure is required'
    if (!form.vacancies.trim() || isNaN(Number(form.vacancies)) || Number(form.vacancies) < 1) {
      next.vacancies = 'Enter a valid number of vacancies'
    }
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
      vacancies: Number(form.vacancies),
      id: mode === 'edit' ? initialData?.id : makeId('job'),
      createdAt: mode === 'edit' ? initialData?.createdAt : now,
      updatedAt: now,
      applicationCount: mode === 'edit' ? initialData?.applicationCount : 0,
      rejectedCandidateIds: mode === 'edit' ? initialData?.rejectedCandidateIds : [],
    })
    setSubmitting(false)
  }

  const fields = [
    { key: 'jobTitle', label: 'Job Title', icon: <ClipboardList className="h-4 w-4" />, type: 'text', required: true },
    { key: 'company', label: 'Company', icon: <Building2 className="h-4 w-4" />, type: 'text', required: true },
    { key: 'workSite', label: 'Work Site / Location', icon: <Landmark className="h-4 w-4" />, type: 'text', required: true },
    { key: 'requiredQualification', label: 'Required Qualification', icon: <Briefcase className="h-4 w-4" />, type: 'text', required: true },
    { key: 'itiTrade', label: 'ITI Trade', icon: <Building2 className="h-4 w-4" />, type: 'text', required: false },
    { key: 'requiredSkills', label: 'Required Skills', icon: <Briefcase className="h-4 w-4" />, type: 'text', required: false },
    { key: 'experienceRequired', label: 'Experience Required', icon: <Hash className="h-4 w-4" />, type: 'text', required: false },
    { key: 'gender', label: 'Gender (if applicable)', icon: <Hash className="h-4 w-4" />, type: 'select', required: false },
    { key: 'salaryStructure', label: 'Salary Structure', icon: <Wallet className="h-4 w-4" />, type: 'text', required: true },
    { key: 'vacancies', label: 'Number of Vacancies', icon: <Users className="h-4 w-4" />, type: 'number', required: true },
    { key: 'jobDescription', label: 'Job Description', icon: <FileText className="h-4 w-4" />, type: 'textarea', required: false },
    { key: 'assignedStaff', label: 'Assigned Recruitment Staff', icon: <Users className="h-4 w-4" />, type: 'text', required: false },
    { key: 'status', label: 'Job Status', icon: <ClipboardList className="h-4 w-4" />, type: 'select', required: false },
  ]

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2 border-b border-line pb-4">
        <ClipboardList className="h-5 w-5 text-brand" />
        <h3 className="font-display text-lg font-semibold text-ink">
          {mode === 'add' ? 'Create Job Requirement' : 'Edit Job Requirement'}
        </h3>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {fields.map((field) => {
            if (field.type === 'select') {
              const options =
                field.key === 'gender'
                  ? [
                      { value: '', label: 'Any / Not specified' },
                      { value: 'male', label: 'Male' },
                      { value: 'female', label: 'Female' },
                      { value: 'other', label: 'Other' },
                    ]
                  : [
                      { value: 'draft', label: 'Draft' },
                      { value: 'open', label: 'Open' },
                      { value: 'closed', label: 'Closed' },
                      { value: 'filled', label: 'Filled' },
                      { value: 'on-hold', label: 'On Hold' },
                    ]
              return (
                <div key={field.key} className="flex flex-col gap-2">
                  <label className="text-xs font-semibold text-faint">{field.label}</label>
                  <Select
                    value={form[field.key]}
                    onChange={(e) => setForm({ ...form, [field.key]: e.target.value })}
                    className="h-9"
                  >
                    {options.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </Select>
                  {errors[field.key] && <p className="text-xs text-danger">{errors[field.key]}</p>}
                </div>
              )
            }
            if (field.type === 'textarea') {
              return (
                <div key={field.key} className="flex flex-col gap-2 md:col-span-2 lg:col-span-3">
                  <label className="text-xs font-semibold text-faint">{field.label}</label>
                  <textarea
                    value={form[field.key]}
                    onChange={(e) => setForm({ ...form, [field.key]: e.target.value })}
                    rows={3}
                    className="h-24 rounded-xl border border-line bg-surface px-3 py-2 text-sm text-ink focus:outline-none focus:border-brand/60"
                  />
                  {errors[field.key] && <p className="text-xs text-danger">{errors[field.key]}</p>}
                </div>
              )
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
        </div>

        <div className="flex flex-col sm:flex-row sm:justify-end gap-3 pt-4 border-t border-line/80">
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button variant="primary" type="submit" disabled={submitting} isLoading={submitting}>
            {mode === 'add' ? 'Create Job Requirement' : 'Update Job Requirement'}
          </Button>
        </div>
      </form>
    </div>
  )
}

function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ')
}
