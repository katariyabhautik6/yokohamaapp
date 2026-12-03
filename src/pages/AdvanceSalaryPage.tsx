import { useState, useMemo } from 'react'
import { HandCoins, Search, Eye, CheckCircle, XCircle, AlertTriangle, FileText } from 'lucide-react'
import { useAdvanceSalary, type AdvanceSalaryEntry, type AdvanceFormData } from '../hooks/useAdvanceSalary'
import { useEmployeeMaster } from '../hooks/useEmployeeMaster'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { Card } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { Select } from '../components/ui/Select'
import { Modal } from '../components/ui/Modal'
import { PageShell } from '../components/layout/PageShell'
import type { Employee } from '../types'

const STATUS_OPTIONS = [
  { value: 'all', label: 'All Status' },
  { value: 'pending', label: 'Pending' },
  { value: 'verified', label: 'Verified' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'deducted', label: 'Deducted' },
]

const STATUS_TONES: Record<string, 'sage' | 'sky' | 'plum' | 'gold' | 'danger' | 'neutral'> = {
  pending: 'neutral',
  verified: 'sky',
  approved: 'sage',
  rejected: 'danger',
  deducted: 'plum',
}

export function AdvanceSalaryPage() {
  const {
    entries,
    stats,
    searchEmployees,
    addAdvance,
    verifyAdvance,
    approveAdvance,
    rejectAdvance,
  } = useAdvanceSalary()

  const { companies, sites } = useEmployeeMaster()

  // State
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [companyFilter, setCompanyFilter] = useState('all')
  const [siteFilter, setSiteFilter] = useState('all')

  // Modals
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [isViewOpen, setIsViewOpen] = useState(false)
  const [selectedEntry, setSelectedEntry] = useState<AdvanceSalaryEntry | null>(null)
  const [isRejectOpen, setIsRejectOpen] = useState(false)
  const [rejectionReason, setRejectionReason] = useState('')

  // Form state
  const [formData, setFormData] = useState<AdvanceFormData>({
    employeeCode: '',
    employeeName: '',
    company: '',
    site: '',
    supervisor: '',
    amount: 0,
    advanceDate: new Date().toISOString().split('T')[0],
    reason: '',
    remarks: '',
    referenceNumber: '',
  })

  const [employeeSuggestions, setEmployeeSuggestions] = useState<Employee[]>([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formErrors, setFormErrors] = useState<Record<keyof AdvanceFormData, string>>({} as Record<keyof AdvanceFormData, string>)

  // Filtered entries
  const filteredEntries = useMemo(() => {
    return entries.filter((entry: any) => {
      const matchesSearch = !searchQuery ||
        entry.employeeCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
        entry.employeeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        entry.referenceNumber.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesStatus = statusFilter === 'all' || entry.status === statusFilter
      const matchesCompany = companyFilter === 'all' || entry.company === companyFilter
      const matchesSite = siteFilter === 'all' || entry.site === siteFilter
      return matchesSearch && matchesStatus && matchesCompany && matchesSite
    })
  }, [entries, searchQuery, statusFilter, companyFilter, siteFilter])

  // Handle employee code change with suggestions
  const handleEmployeeCodeChange = (value: string) => {
    setFormData(prev => ({ ...prev, employeeCode: value }))
    if (value.length >= 2) {
      const suggestions = searchEmployees(value)
      setEmployeeSuggestions(suggestions)
      setShowSuggestions(true)
    } else {
      setEmployeeSuggestions([])
      setShowSuggestions(false)
    }
  }

  // Validate form
  const validateForm = (): boolean => {
    const errors: Record<keyof AdvanceFormData, string> = {} as Record<keyof AdvanceFormData, string>
    if (!formData.employeeCode) errors.employeeCode = 'Employee is required'
    if (!formData.amount || formData.amount <= 0) errors.amount = 'Valid amount is required'
    if (!formData.advanceDate) errors.advanceDate = 'Advance date is required'
    if (!formData.reason?.trim()) errors.reason = 'Reason is required'
    if (!formData.referenceNumber?.trim()) errors.referenceNumber = 'Reference number is required'
    if (!formData.company) errors.company = 'Company is required'
    if (!formData.site) errors.site = 'Site is required'
    if (!formData.supervisor) errors.supervisor = 'Supervisor is required'
    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  // Reset form
  const resetForm = () => {
    setFormData({
      employeeCode: '',
      employeeName: '',
      company: '',
      site: '',
      supervisor: '',
      amount: 0,
      advanceDate: new Date().toISOString().split('T')[0],
      reason: '',
      remarks: '',
      referenceNumber: '',
    })
    setFormErrors({
      employeeCode: '',
      employeeName: '',
      company: '',
      site: '',
      supervisor: '',
      amount: '',
      advanceDate: '',
      reason: '',
      remarks: '',
      referenceNumber: '',
    })
    setEmployeeSuggestions([])
    setShowSuggestions(false)
  }

  // Handle employee selection from suggestions
  const handleEmployeeSelect = (emp: Employee) => {
    setFormData(prev => ({
      ...prev,
      employeeCode: emp.employeeCode,
      employeeName: emp.fullName,
      company: emp.company,
      site: emp.workSite,
      supervisor: emp.supervisor || '',
    }))
    setShowSuggestions(false)
  }

  // Get status badge
  const getStatusBadge = (status: string) => (
    <Badge tone={STATUS_TONES[status] as any} dot>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </Badge>
  )

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount)
  }

  // Format date
  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
  }

  // Handle submit
  const handleSubmit = () => {
    if (!validateForm()) return
    setIsSubmitting(true)
    try {
      addAdvance(formData, 'current-user')
      setIsAddOpen(false)
      resetForm()
    } catch (error: any) {
      alert(error.message || 'Failed to add advance')
    } finally {
      setIsSubmitting(false)
    }
  }

  // Handle reject confirm
  const handleRejectConfirm = () => {
    if (!rejectionReason.trim()) {
      alert('Rejection reason is required')
      return
    }
    if (selectedEntry) {
      rejectAdvance(selectedEntry.id, 'current-user', rejectionReason)
      setIsRejectOpen(false)
    }
  }

  return (
    <PageShell
      title="Advance Salary"
      description="Advance requests, approvals and recovery tracking. Requests are reviewed, approved and recovered against future salary."
      crumbs={[{ label: 'Employee Support' }, { label: 'Advance Salary' }]}
      icon={<HandCoins className="h-6 w-6" />}
    >
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <div />
          <Button variant="primary" onClick={() => { resetForm(); setIsAddOpen(true); }}>
            <svg className="h-4 w-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
            Enter Advance
          </Button>
        </div>
        {/* Stats Cards */}
        <div className="grid grid-cols-1 gap-4 mb-6 sm:grid-cols-2 lg:grid-cols-7">
          <Card className="p-4">
            <p className="text-xs text-muted mb-1">Total Advances</p>
            <p className="font-medium text-ink font-display">{formatCurrency(stats.totalAdvances)}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-muted mb-1">Pending Verification</p>
            <p className="font-medium text-ink">{stats.pendingVerification}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-muted mb-1">Approved</p>
            <p className="font-medium text-ink">{stats.approvedAdvances}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-muted mb-1">Rejected</p>
            <p className="font-medium text-ink">{stats.rejectedAdvances}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-muted mb-1">This Month</p>
            <p className="font-medium text-ink font-display">{formatCurrency(stats.currentMonthTotal)}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-muted mb-1">Outstanding Balance</p>
            <p className="font-medium text-ink font-display text-brand">{formatCurrency(stats.outstandingBalance)}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-muted mb-1">Monthly Deductions</p>
            <p className="font-medium text-ink">{formatCurrency(stats.monthlyDeductions)}</p>
          </Card>
        </div>

        {/* Filters */}
        <Card className="p-4 mb-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
              <Input
                placeholder="Search by employee, reference..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                options={STATUS_OPTIONS}
                placeholder="All Status"
              />
              <Select
                value={companyFilter}
                onChange={(e) => setCompanyFilter(e.target.value)}
                options={[{ value: 'all', label: 'All Companies' }, ...companies.map((c: any) => ({ value: c.id, label: c.name }))]}
                placeholder="All Companies"
              />
              <Select
                value={siteFilter}
                onChange={(e) => setSiteFilter(e.target.value)}
                options={[{ value: 'all', label: 'All Sites' }, ...sites.map((s: any) => ({ value: s.id, label: s.name }))]}
                placeholder="All Sites"
              />
            </div>
          </div>
        </Card>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full table-auto border-collapse">
            <thead>
              <tr className="border-b border-line/60 bg-surface/30">
                <th className="px-4 py-3 text-left text-xs font-medium text-muted">Ref #</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted">Date</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted">Employee</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted">Company / Site</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-muted">Amount</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-muted">Balance</th>
                <th className="px-4 py-3 text-center text-xs font-medium text-muted">Status</th>
                <th className="px-4 py-3 text-center text-xs font-medium text-muted">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredEntries.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-muted">
                    No advance requests found
                  </td>
                </tr>
              ) : (
                filteredEntries.map((entry: any) => (
                  <tr key={entry.id} className="border-b border-line/30 hover:bg-surface/30">
                    <td className="px-4 py-3 font-mono text-sm min-w-0">{entry.referenceNumber}</td>
                    <td className="px-4 py-3 text-sm min-w-0">{formatDate(entry.submittedAt)}</td>
                    <td className="px-4 py-3 min-w-0">
                      <div className="font-medium">{entry.employeeName}</div>
                      <div className="text-xs text-muted">{entry.employeeCode}</div>
                    </td>
                    <td className="px-4 py-3 min-w-0">
                      <div className="text-sm">{entry.company}</div>
                      <div className="text-xs text-muted">{entry.site}</div>
                    </td>
                    <td className="px-4 py-3 text-right font-medium text-ink min-w-0">{formatCurrency(entry.amount)}</td>
                    <td className="px-4 py-3 text-right min-w-0">
                      <span className={entry.remainingBalance > 0 ? 'text-danger' : 'text-sage'}>
                        {formatCurrency(entry.remainingBalance)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center min-w-0">
                      {getStatusBadge(entry.status)}
                    </td>
                    <td className="px-4 py-3 text-center min-w-0">
                      <div className="flex items-center justify-center gap-1">
                        <Button size="icon-sm" variant="ghost" title="View Details" onClick={() => { setSelectedEntry(entry); setIsViewOpen(true); }}>
                          <Eye className="h-4 w-4" />
                        </Button>
                        {entry.status === 'pending' && (
                          <Button size="icon-sm" variant="soft" title="Verify" onClick={() => verifyAdvance(entry.id, 'current-user')}>
                            <CheckCircle className="h-4 w-4" />
                          </Button>
                        )}
                        {entry.status === 'verified' && (
                          <Button size="icon-sm" variant="soft" title="Approve" onClick={() => approveAdvance(entry.id, 'current-user')}>
                            <CheckCircle className="h-4 w-4 text-sage" />
                          </Button>
                        )}
                        {(entry.status === 'pending' || entry.status === 'verified') && (
                          <Button size="icon-sm" variant="danger" title="Reject" onClick={() => { setSelectedEntry(entry); setIsRejectOpen(true); }}>
                            <XCircle className="h-4 w-4" />
                          </Button>
                        )}
                        {entry.status === 'approved' && entry.remainingBalance > 0 && (
                          <Button size="icon-sm" variant="soft" title="Deduct" onClick={() => {/* deduct */}}>
                            <FileText className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Add Advance Modal */}
        <Modal open={isAddOpen} onClose={() => setIsAddOpen(false)} title="Enter Advance Salary" size="lg">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {/* Employee Selection */}
            <div className="md:col-span-2">
              <label className="text-xs text-muted mb-1 block">Employee *</label>
              <div className="relative">
                <Input
                  placeholder="Search by code, name, or mobile..."
                  value={formData.employeeCode}
                  onChange={(e) => handleEmployeeCodeChange(e.target.value)}
                  onFocus={() => formData.employeeCode.length >= 2 && setEmployeeSuggestions(searchEmployees(formData.employeeCode))}
                  onBlur={() => setTimeout(() => setEmployeeSuggestions([]), 200)}
                  error={!!formErrors.employeeCode}
                />
                {formErrors.employeeCode && <p className="text-xs text-danger mt-1">{formErrors.employeeCode}</p>}
                {showSuggestions && employeeSuggestions.length > 0 && (
                  <div className="absolute z-10 w-full mt-1 surface-card border border-line rounded-xl shadow-lg max-h-60 overflow-auto">
                    {employeeSuggestions.map((emp: Employee) => (
                      <button
                        key={emp.id}
                        onClick={() => handleEmployeeSelect(emp)}
                        className="w-full px-4 py-3 text-left hover:bg-surface/50 border-b border-line/30 last:border-0"
                      >
                        <div className="font-medium">{emp.fullName}</div>
                        <div className="text-xs text-muted">{emp.employeeCode} • {emp.workSite}</div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div>
              <label className="text-xs text-muted mb-1 block">Advance Date *</label>
              <Input
                type="date"
                value={formData.advanceDate}
                onChange={(e) => setFormData(prev => ({ ...prev, advanceDate: e.target.value }))}
                error={!!formErrors.advanceDate}
              />
              {formErrors.advanceDate && <p className="text-xs text-danger mt-1">{formErrors.advanceDate}</p>}
            </div>

            <div>
              <label className="text-xs text-muted mb-1 block">Amount *</label>
              <Input
                type="number"
                min="1"
                step="1"
                placeholder="0"
                value={formData.amount}
                onChange={(e) => setFormData(prev => ({ ...prev, amount: Number(e.target.value) }))}
                error={!!formErrors.amount}
              />
              {formErrors.amount && <p className="text-xs text-danger mt-1">{formErrors.amount}</p>}
            </div>

            <div className="md:col-span-2">
              <label className="text-xs text-muted mb-1 block">Reason *</label>
              <textarea
                className="flex h-20 w-full rounded-xl border bg-surface px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand/30"
                placeholder="Reason for advance..."
                value={formData.reason}
                onChange={(e) => setFormData(prev => ({ ...prev, reason: e.target.value }))}
              />
              {formErrors.reason && <p className="text-xs text-danger mt-1">{formErrors.reason}</p>}
            </div>

            <div>
              <label className="text-xs text-muted mb-1 block">Reference Number *</label>
              <Input
                placeholder="ADV-2026-001"
                value={formData.referenceNumber}
                onChange={(e) => setFormData(prev => ({ ...prev, referenceNumber: e.target.value }))}
                error={!!formErrors.referenceNumber}
              />
              {formErrors.referenceNumber && <p className="text-xs text-danger mt-1">{formErrors.referenceNumber}</p>}
            </div>

            <div>
              <label className="text-xs text-muted mb-1 block">Company</label>
              <Input value={formData.company} readOnly />
            </div>

            <div>
              <label className="text-xs text-muted mb-1 block">Site</label>
              <Input value={formData.site} readOnly />
            </div>

            <div>
              <label className="text-xs text-muted mb-1 block">Supervisor</label>
              <Input value={formData.supervisor} readOnly />
            </div>

            <div className="md:col-span-2">
              <label className="text-xs text-muted mb-1 block">Remarks</label>
              <textarea
                className="flex h-20 w-full rounded-xl border bg-surface px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand/30"
                placeholder="Additional remarks..."
                value={formData.remarks}
                onChange={(e) => setFormData(prev => ({ ...prev, remarks: e.target.value }))}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 mt-6">
            <Button variant="secondary" onClick={() => { setIsAddOpen(false); resetForm(); }}>Cancel</Button>
            <Button variant="primary" onClick={handleSubmit} isLoading={isSubmitting}>Submit Advance</Button>
          </div>
        </Modal>

        {/* View Advance Modal */}
        <Modal open={isViewOpen} onClose={() => setIsViewOpen(false)} title="Advance Details" size="lg">
          {selectedEntry && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <p className="text-xs text-muted">Reference Number</p>
                  <p className="font-mono font-medium">{selectedEntry.referenceNumber}</p>
                </div>
                <div>
                  <p className="text-xs text-muted">Status</p>
                  <p>{getStatusBadge(selectedEntry.status)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted">Employee</p>
                  <p className="font-medium">{selectedEntry.employeeName} ({selectedEntry.employeeCode})</p>
                </div>
                <div>
                  <p className="text-xs text-muted">Company / Site</p>
                  <p>{selectedEntry.company} / {selectedEntry.site}</p>
                </div>
                <div>
                  <p className="text-xs text-muted">Advance Date</p>
                  <p>{formatDate(selectedEntry.advanceDate)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted">Amount</p>
                  <p className="font-medium text-ink font-display">{formatCurrency(selectedEntry.amount)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted">Remaining Balance</p>
                  <p className="font-medium text-ink font-display">{formatCurrency(selectedEntry.remainingBalance)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted">Supervisor</p>
                  <p>{selectedEntry.supervisor}</p>
                </div>
                {selectedEntry.verifiedAt && (
                  <div>
                    <p className="text-xs text-muted">Verified</p>
                    <p>{formatDate(selectedEntry.verifiedAt)} by {selectedEntry.verifiedBy}</p>
                  </div>
                )}
                {selectedEntry.approvedAt && (
                  <div>
                    <p className="text-xs text-muted">Approved</p>
                    <p>{formatDate(selectedEntry.approvedAt)} by {selectedEntry.approvedBy}</p>
                  </div>
                )}
                {selectedEntry.rejectedAt && (
                  <div>
                    <p className="text-xs text-muted">Rejected</p>
                    <p>{formatDate(selectedEntry.rejectedAt)} by {selectedEntry.rejectedBy}</p>
                    <p className="text-xs text-danger">{selectedEntry.rejectionReason}</p>
                  </div>
                )}
              </div>

              <div>
                <p className="text-xs text-muted mb-2">Reason</p>
                <p className="text-sm">{selectedEntry.reason}</p>
              </div>

              {selectedEntry.remarks && (
                <div>
                  <p className="text-xs text-muted mb-2">Remarks</p>
                  <p className="text-sm">{selectedEntry.remarks}</p>
                </div>
              )}
            </div>
          )}
          <Button variant="secondary" onClick={() => setIsViewOpen(false)}>Close</Button>
        </Modal>

        {/* Reject Modal */}
        <Modal open={isRejectOpen} onClose={() => setIsRejectOpen(false)} title="Reject Advance Request" icon={<AlertTriangle className="h-5 w-5 text-danger" />}>
          <p className="text-sm text-muted mb-4">Please provide a reason for rejecting this advance request.</p>
          <textarea
            className="flex h-24 w-full rounded-xl border bg-surface px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand/30"
            placeholder="Rejection reason..."
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
          />
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="secondary" onClick={() => setIsRejectOpen(false)}>Cancel</Button>
            <Button variant="danger" onClick={handleRejectConfirm}>Reject</Button>
          </div>
        </Modal>
      </div>
    </PageShell>
  )
}