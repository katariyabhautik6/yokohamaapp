import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { FileText, ArrowRight, ShieldCheck } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { useRecruitmentStorage } from '../hooks/useRecruitmentStorage'

export function PublicReferralPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const initialRef = searchParams.get('ref') || ''
  const { addCandidate } = useRecruitmentStorage()
  const [form, setForm] = useState({
    fullName: '',
    mobile: '',
    email: '',
    qualification: '',
    skills: '',
    experience: '',
    referralCode: initialRef,
    resumeFile: null as File | null,
    resumeFileName: '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [createdId, setCreatedId] = useState('')

  const validate = (): boolean => {
    const next: Record<string, string> = {}
    if (!form.fullName.trim()) next.fullName = 'Full name is required'
    if (!form.mobile.trim()) next.mobile = 'Mobile number is required'
    else if (!/^[6-9]\d{9}$/.test(form.mobile)) next.mobile = 'Enter a valid mobile number'
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = 'Enter a valid email'
    if (!form.resumeFile) next.resume = 'Resume upload is required'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    setSubmitting(true)
    const created = addCandidate({
      fullName: form.fullName.trim(),
      mobile: form.mobile.trim(),
      email: form.email.trim(),
      qualification: form.qualification.trim(),
      skills: form.skills.trim(),
      experience: form.experience.trim(),
      gender: '',
      itiTrade: '',
      state: '',
      city: '',
      address: '',
      referralCode: form.referralCode.trim(),
      resume: form.resumeFile,
    })
    setCreatedId(created.candidateId)
    setSubmitting(false)
    setSubmitted(true)
  }

  const handleResumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null
    setForm({ ...form, resumeFile: file, resumeFileName: file?.name || '' })
    setErrors((prev) => ({ ...prev, resume: '' }))
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center p-4">
        <div className="max-w-md w-full">
          <div className="flex flex-col items-center text-center py-12">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-sage/10 text-sage mb-6">
              <ShieldCheck className="h-8 w-8" />
            </div>
            <h1 className="font-display text-2xl font-bold text-ink mb-2">Application Submitted</h1>
            <p className="text-sm text-muted mb-6">
              Thank you for your interest in CROWN PVT. LTD. · ENTERPRISE SUITE. Your application has been received
              and will be reviewed by our recruitment team.
            </p>
            <div className="p-4 rounded-xl border border-line bg-surface mb-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-faint">Reference ID</p>
              <p className="text-sm font-mono text-ink">{createdId || `YHR-${Date.now().toString(36).toUpperCase().slice(0, 8)}`}</p>
            </div>
            <Button variant="primary" onClick={() => { setSubmitted(false); navigate('/') }} className="w-full">
              <ArrowRight className="h-4 w-4 mr-2" />
              Return to Portal
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-canvas flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        {/* Company Branding Header */}
        <div className="flex flex-col items-center text-center mb-10">
          <img
            src="/crown-logo.svg"
            alt="Crown Pvt. Ltd."
            className="h-14 w-14 rounded-2xl mb-4 shadow-sm"
          />
          <h1 className="font-display text-3xl font-bold text-ink tracking-tight">Crown Pvt. Ltd.</h1>
          <p className="text-xs uppercase tracking-[0.2em] text-brand font-semibold">Enterprise Suite · Recruitment Portal</p>
          <p className="mt-2 text-sm text-muted max-w-xs">
            Apply for career opportunities with us. Submit your details and resume below.
          </p>
        </div>

        <CardPublic>
          <div className="p-8">
            <h2 className="font-display text-xl font-semibold text-ink mb-6">Candidate Application Form</h2>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-semibold text-faint">Full Name <span className="text-danger">*</span></label>
                  <input
                    type="text"
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    placeholder="Enter full name"
                    className={cn('h-10 rounded-xl border border-line bg-surface px-4 text-sm text-ink focus:outline-none focus:border-brand/60', errors.fullName && 'border-danger')}
                  />
                  {errors.fullName && <p className="text-xs text-danger">{errors.fullName}</p>}
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-xs font-semibold text-faint">Mobile Number <span className="text-danger">*</span></label>
                  <input
                    type="tel"
                    value={form.mobile}
                    onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                    placeholder="Enter mobile number"
                    className={cn('h-10 rounded-xl border border-line bg-surface px-4 text-sm text-ink focus:outline-none focus:border-brand/60', errors.mobile && 'border-danger')}
                  />
                  {errors.mobile && <p className="text-xs text-danger">{errors.mobile}</p>}
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-xs font-semibold text-faint">Email Address (Optional)</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="email@example.com"
                    className={cn('h-10 rounded-xl border border-line bg-surface px-4 text-sm text-ink focus:outline-none focus:border-brand/60', errors.email && 'border-danger')}
                  />
                  {errors.email && <p className="text-xs text-danger">{errors.email}</p>}
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-xs font-semibold text-faint">Qualification</label>
                  <input
                    type="text"
                    value={form.qualification}
                    onChange={(e) => setForm({ ...form, qualification: e.target.value })}
                    placeholder="e.g. ITI, Diploma, B.Tech"
                    className="h-10 rounded-xl border border-line bg-surface px-4 text-sm text-ink focus:outline-none focus:border-brand/60"
                  />
                </div>

                <div className="flex flex-col gap-2 md:col-span-2">
                  <label className="text-xs font-semibold text-faint">Skills</label>
                  <input
                    type="text"
                    value={form.skills}
                    onChange={(e) => setForm({ ...form, skills: e.target.value })}
                    placeholder="e.g. Welding, Fitter, Electrician, CNC Operator"
                    className="h-10 rounded-xl border border-line bg-surface px-4 text-sm text-ink focus:outline-none focus:border-brand/60"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-xs font-semibold text-faint">Experience</label>
                  <input
                    type="text"
                    value={form.experience}
                    onChange={(e) => setForm({ ...form, experience: e.target.value })}
                    placeholder="e.g. 2 years, Fresher"
                    className="h-10 rounded-xl border border-line bg-surface px-4 text-sm text-ink focus:outline-none focus:border-brand/60"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-xs font-semibold text-faint">Referral Employee Code (Optional)</label>
                  <input
                    type="text"
                    value={form.referralCode}
                    onChange={(e) => setForm({ ...form, referralCode: e.target.value.toUpperCase() })}
                    placeholder="e.g. CW-EMP-108"
                    className="h-10 rounded-xl border border-line bg-surface px-4 text-sm font-mono text-ink focus:outline-none focus:border-brand/60"
                  />
                </div>

                <div className="flex flex-col gap-2 md:col-span-2">
                  <label className="text-xs font-semibold text-faint">Resume <span className="text-danger">*</span></label>
                  <div className="flex items-center gap-3">
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={handleResumeChange}
                      className="h-10 rounded-xl border border-line bg-surface px-4 text-sm text-ink focus:outline-none focus:border-brand/60"
                    />
                    {form.resumeFileName && (
                      <span className="text-xs text-muted truncate max-w-xs">{form.resumeFileName}</span>
                    )}
                  </div>
                  {errors.resume && <p className="text-xs text-danger">{errors.resume}</p>}
                  <p className="text-[10px] text-faint mt-1">
                    Accepted formats: PDF, DOC, DOCX. Max size: 5 MB.
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-line/80">
                <Button
                  variant="primary"
                  type="submit"
                  disabled={submitting}
                  isLoading={submitting}
                  className="w-full"
                >
                  <FileText className="h-4 w-4 mr-2" />
                  Submit Application
                </Button>
              </div>
            </form>
          </div>
        </CardPublic>
      </div>
    </div>
  )
}

function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ')
}

function CardPublic({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-line bg-elevated shadow-card">
      {children}
    </div>
  )
}
