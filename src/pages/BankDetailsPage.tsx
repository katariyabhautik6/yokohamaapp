import { useState, useMemo } from 'react'
import { Landmark, Search, Eye, XCircle, AlertTriangle, CheckCircle, Edit2, Send } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { useBankDetails, type BankDetailExtended, type BankDetailFormData } from '../hooks/useBankDetails'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { Select } from '../components/ui/Select'
import { Modal } from '../components/ui/Modal'
import { PageShell } from '../components/layout/PageShell'
import type { Employee } from '../types'

const STATUS_TONES: Record<string, 'brand' | 'sage' | 'sky' | 'plum' | 'gold' | 'neutral' | 'danger'> = {
  draft: 'neutral',
  submitted: 'sky',
  'pending-verification': 'sky',
  verified: 'sage',
  rejected: 'danger',
  'update-required': 'gold',
}

export function BankDetailsPage() {
  const { notify, isMobileShell, activeRole } = useApp()
  const {
    details,
    stats,
    companies,
    sites,
    searchEmployees,
    addBankDetail,
    submitBankDetail,
    updateBankDetail,
    verifyBankDetail,
    rejectBankDetail,
  } = useBankDetails()

  // Filters
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [companyFilter, setCompanyFilter] = useState('all')
  const [siteFilter, setSiteFilter] = useState('all')

  // Modals
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [editingDetailId, setEditingDetailId] = useState<string | null>(null)
  const [isViewOpen, setIsViewOpen] = useState(false)
  const [selectedDetail, setSelectedDetail] = useState<BankDetailExtended | null>(null)
  const [isRejectOpen, setIsRejectOpen] = useState(false)
  const [rejectionReason, setRejectionReason] = useState('')

  // Form state
  const [formData, setFormData] = useState<BankDetailFormData>({
    employeeCode: '',
    employeeName: '',
    company: '',
    site: '',
    accountHolderName: '',
    bankName: '',
    branchName: '',
    accountNumber: '',
    confirmAccountNumber: '',
    ifscCode: '',
    accountType: 'savings',
    document: undefined,
  })

  const [employeeSuggestions, setEmployeeSuggestions] = useState<Employee[]>([])
  const [showSuggestions, setShowSuggestions] = useState(false)

  // Filtered details
  const filteredDetails = useMemo(() => {
    return details.filter((detail) => {
      const matchesSearch = !searchQuery ||
        detail.employeeCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
        detail.employeeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        detail.bankName.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesStatus = statusFilter === 'all' || detail.status === statusFilter
      const matchesCompany = companyFilter === 'all' || detail.company === companyFilter
      const matchesSite = siteFilter === 'all' || detail.site === siteFilter
      return matchesSearch && matchesStatus && matchesCompany && matchesSite
    })
  }, [details, searchQuery, statusFilter, companyFilter, siteFilter])

  // Handle employee code change with suggestions
  const handleEmployeeCodeChange = (value: string) => {
    setFormData(prev => ({ ...prev, employeeCode: value }))
    if (value.length >= 2) {
      const suggestions = searchEmployees(value)
      setEmployeeSuggestions(suggestions)
      setShowSuggestions(true)
    } else {
      setShowSuggestions(false)
    }
  }

  // Handle employee selection from suggestions
  const handleEmployeeSelect = (emp: Employee) => {
    setFormData(prev => ({
      ...prev,
      employeeCode: emp.employeeCode,
      employeeName: emp.fullName,
      company: emp.company,
      site: emp.workSite,
    }))
    setEmployeeSuggestions([])
    setShowSuggestions(false)
  }

  // Reset form
  const resetForm = () => {
    setFormData({
      employeeCode: '',
      employeeName: '',
      company: '',
      site: '',
      accountHolderName: '',
      bankName: '',
      branchName: '',
      accountNumber: '',
      confirmAccountNumber: '',
      ifscCode: '',
      accountType: 'savings',
      document: undefined,
    })
    setEmployeeSuggestions([])
    setShowSuggestions(false)
    setEditingDetailId(null)
  }

  const openEditModal = (detail: BankDetailExtended) => {
    setEditingDetailId(detail.id)
    setFormData({
      employeeCode: detail.employeeCode,
      employeeName: detail.employeeName,
      company: detail.company,
      site: detail.site,
      accountHolderName: detail.accountHolderName,
      bankName: detail.bankName,
      branchName: detail.branchName,
      accountNumber: '',
      confirmAccountNumber: '',
      ifscCode: detail.ifscCode,
      accountType: detail.accountType,
      document: undefined,
    })
    setIsAddOpen(true)
  }

  // Handle submit (automatically transitions newly created records to pending-verification or updates existing)
  const handleSubmit = () => {
    try {
      if (editingDetailId) {
        updateBankDetail(editingDetailId, formData, 'current-user')
        setIsAddOpen(false)
        resetForm()
        notify({
          tone: 'success',
          title: 'Bank details updated',
          description: `Updated bank account record for ${formData.employeeName || formData.employeeCode}.`,
        })
        return
      }
      const created = addBankDetail(formData, 'current-user')
      submitBankDetail(created.id, 'current-user')
      setIsAddOpen(false)
      resetForm()
      notify({
        tone: 'success',
        title: 'Bank details submitted',
        description: `Submitted ${formData.employeeName || formData.employeeCode}'s bank account for verification.`,
      })
    } catch (error: any) {
      notify({ tone: 'warning', title: 'Could not save bank details', description: error.message || 'Failed to save bank details' })
    }
  }

  // Handle reject confirm
  const handleRejectConfirm = () => {
    if (!rejectionReason.trim()) {
      notify({ tone: 'warning', title: 'Reason required', description: 'Please enter a rejection reason.' })
      return
    }
    if (selectedDetail) {
      rejectBankDetail(selectedDetail.id, 'current-user', rejectionReason)
      setIsRejectOpen(false)
      notify({ tone: 'info', title: 'Bank details rejected', description: `Marked ${selectedDetail.employeeName}'s record as rejected.` })
    }
  }

  // Get status tone class
  const getStatusTone = (status: string): string => {
    return STATUS_TONES[status] || 'neutral'
  }

  return (
    <PageShell
      title="Bank Details"
      description="Manage employee bank details with verification workflow"
      crumbs={[{ label: 'Employee Support' }, { label: 'Bank Details' }]}
      icon={<Landmark className="h-6 w-6" />}
    >
      <div className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-end gap-2">
          <Button variant="primary" onClick={() => { resetForm(); setIsAddOpen(true); }}>
            <svg className="h-4 w-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
            Add Bank Details
          </Button>
        </div>

        {/* Active Profile Bank Summary Card (Matched to Photos 1, 2, 3 Screen 9 / 15) */}
        <Card className="p-4 space-y-3">
          <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-line/70">
            <div>
              <p className="text-sm font-bold text-ink">{activeRole.userName}</p>
              <p className="text-xs text-muted">{activeRole.profile.employeeCode} · Bank Information</p>
            </div>
            <Badge tone={activeRole.bank.status === 'Verified' ? 'sage' : 'gold'} dot>
              {activeRole.bank.status}
            </Badge>
          </div>
          <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-xs">
            <div className="flex justify-between col-span-2 sm:col-span-1">
              <span className="text-muted">Bank Name</span>
              <span className="font-semibold text-ink">{activeRole.bank.bankName}</span>
            </div>
            <div className="flex justify-between col-span-2 sm:col-span-1">
              <span className="text-muted">Account Number</span>
              <span className="font-mono font-semibold text-ink">{activeRole.bank.accountNumberMasked}</span>
            </div>
            <div className="flex justify-between col-span-2 sm:col-span-1">
              <span className="text-muted">IFSC Code</span>
              <span className="font-mono font-semibold text-ink">{activeRole.bank.ifscCode}</span>
            </div>
            <div className="flex justify-between col-span-2 sm:col-span-1">
              <span className="text-muted">Account Holder</span>
              <span className="font-semibold text-ink">{activeRole.userName}</span>
            </div>
          </div>
          <p className="text-[11px] text-faint">Changes will be subject to HR verification.</p>
        </Card>

        {/* Stats Cards */}
        <div className={`grid gap-3 mb-2 ${isMobileShell ? 'grid-cols-2' : 'grid-cols-1 gap-4 mb-6 sm:grid-cols-2 lg:grid-cols-7'}`}>
          <Card className="p-4">
            <p className="text-xs text-muted mb-1">Total Details</p>
            <p className="font-medium text-ink font-display">{stats.total}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-muted mb-1">Pending Verification</p>
            <p className="font-medium text-ink text-sky">{stats.pendingVerification}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-muted mb-1">Verified</p>
            <p className="font-medium text-ink text-sage">{stats.verified}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-muted mb-1">Rejected</p>
            <p className="font-medium text-ink text-danger">{stats.rejected}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-muted mb-1">Update Required</p>
            <p className="font-medium text-ink text-gold">{stats.updateRequired}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-muted mb-1">Draft</p>
            <p className="font-medium text-ink text-neutral">{stats.draft}</p>
          </Card>
        </div>

        {/* Filters */}
        <Card className="p-4 mb-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
            <div className="relative flex-1 min-w-0">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
              <Input
                placeholder="Search by employee code, name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:flex lg:flex-wrap">
              <Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                options={[
                  { value: 'all', label: 'All Status' },
                  { value: 'draft', label: 'Draft' },
                  { value: 'submitted', label: 'Submitted' },
                  { value: 'pending-verification', label: 'Pending Verification' },
                  { value: 'verified', label: 'Verified' },
                  { value: 'rejected', label: 'Rejected' },
                  { value: 'update-required', label: 'Update Required' },
                ]}
                placeholder="All Status"
                className="w-full lg:w-40"
              />
              <Select
                value={companyFilter}
                onChange={(e) => setCompanyFilter(e.target.value)}
                options={[{ value: 'all', label: 'All Companies' }, ...companies.map((c: any) => ({ value: c.id, label: c.name }))]}
                placeholder="All Companies"
                className="w-full lg:w-44"
              />
              <Select
                value={siteFilter}
                onChange={(e) => setSiteFilter(e.target.value)}
                options={[{ value: 'all', label: 'All Sites' }, ...sites.map((s: any) => ({ value: s.id, label: s.name }))]}
                placeholder="All Sites"
                className="w-full lg:w-40"
              />
            </div>
          </div>
        </Card>

        {/* Mobile Card List / Desktop Table */}
        {isMobileShell ? (
          <div className="space-y-2.5">
            {filteredDetails.length === 0 ? (
              <Card className="p-8 text-center text-xs text-muted">No bank details found</Card>
            ) : (
              filteredDetails.map((detail) => (
                <Card key={detail.id} className="p-3.5 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-ink truncate">{detail.employeeName}</p>
                      <p className="text-[11px] text-muted truncate">{detail.employeeCode} · {detail.bankName}</p>
                    </div>
                    <Badge tone={getStatusTone(detail.status) as any} dot>{detail.status}</Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-2 rounded-xl border border-line bg-canvas/50 p-2.5 text-xs">
                    <div>
                      <span className="text-[10px] text-muted block">Account</span>
                      <span className="font-mono font-semibold text-ink">{detail.accountNumber}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-muted block">IFSC</span>
                      <span className="font-mono font-semibold text-ink">{detail.ifscCode || '—'}</span>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-end gap-1.5 pt-1">
                    <Button size="sm" variant="secondary" onClick={() => { setSelectedDetail(detail); setIsViewOpen(true); }}>
                      <Eye className="h-3.5 w-3.5 mr-1" /> Details
                    </Button>
                    {detail.status !== 'verified' && (
                      <Button size="sm" variant="ghost" onClick={() => openEditModal(detail)}>
                        <Edit2 className="h-3.5 w-3.5 mr-1" /> Edit
                      </Button>
                    )}
                    {detail.status === 'draft' && (
                      <Button size="sm" variant="soft" onClick={() => { submitBankDetail(detail.id, 'current-user'); notify({ tone: 'success', title: 'Submitted for verification' }) }}>
                        <Send className="h-3.5 w-3.5 mr-1" /> Submit
                      </Button>
                    )}
                    {(detail.status === 'submitted' || detail.status === 'pending-verification') && (
                      <>
                        <Button size="sm" variant="primary" onClick={() => { verifyBankDetail(detail.id, 'current-user'); notify({ tone: 'success', title: 'Bank verified', description: `${detail.employeeName}'s bank account verified.` }) }}>
                          Verify
                        </Button>
                        <Button size="sm" variant="danger" onClick={() => { setSelectedDetail(detail); setIsRejectOpen(true); }}>
                          Reject
                        </Button>
                      </>
                    )}
                    {detail.status === 'rejected' && (
                      <Button size="sm" variant="soft" onClick={() => { resetForm(); setFormData((p) => ({ ...p, employeeCode: detail.employeeCode, employeeName: detail.employeeName, company: detail.company, site: detail.site })); setIsAddOpen(true); }}>
                        Resubmit
                      </Button>
                    )}
                  </div>
                </Card>
              ))
            )}
          </div>
        ) : (
        <div className="overflow-x-auto">
          <table className="w-full table-auto border-collapse">
            <thead>
              <tr className="border-b border-line/60 bg-surface/30">
                <th className="px-4 py-3 text-left text-xs font-medium text-muted">Employee</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted">Bank</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted">Account</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted">IFSC</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted">Status</th>
                <th className="px-4 py-3 text-center text-xs font-medium text-muted">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredDetails.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-muted">
                    No bank details found
                  </td>
                </tr>
              ) : (
                filteredDetails.map((detail) => (
                  <tr key={detail.id} className="border-b border-line/30 hover:bg-surface/30">
                    <td className="px-4 py-3 min-w-0">
                      <div className="font-medium">{detail.employeeName}</div>
                      <div className="text-xs text-muted">{detail.employeeCode}</div>
                    </td>
                    <td className="px-4 py-3 min-w-0">
                      <div className="text-sm">{detail.bankName}</div>
                      <div className="text-xs text-muted">{detail.branchName || '-'}</div>
                    </td>
                    <td className="px-4 py-3 min-w-0">
                      <div className="font-mono text-xs mask-account-number">{detail.accountNumber}</div>
                    </td>
                    <td className="px-4 py-3 min-w-0">
                      <div className="text-sm">{detail.ifscCode || '-'}</div>
                    </td>
                    <td className="px-4 py-3 min-w-0">
                      <Badge tone={STATUS_TONES[detail.status] ?? 'neutral'} dot>
                        {detail.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-center min-w-0">
                      <div className="flex items-center justify-center gap-1">
                        <Button size="icon-sm" variant="ghost" title="View" onClick={() => { setSelectedDetail(detail); setIsViewOpen(true); }}>
                          <Eye className="h-4 w-4" />
                        </Button>
                        {detail.status !== 'verified' && (
                          <Button size="icon-sm" variant="ghost" title="Edit Bank Details" onClick={() => openEditModal(detail)}>
                            <Edit2 className="h-4 w-4" />
                          </Button>
                        )}
                        {detail.status === 'draft' && (
                          <Button size="icon-sm" variant="soft" title="Submit for Verification" onClick={() => { submitBankDetail(detail.id, 'current-user'); notify({ tone: 'success', title: 'Submitted for verification' }) }}>
                            <Send className="h-4 w-4" />
                          </Button>
                        )}
                        {(detail.status === 'submitted' || detail.status === 'pending-verification') && (
                          <Button size="icon-sm" variant="soft" title="Verify" onClick={() => { verifyBankDetail(detail.id, 'current-user'); notify({ tone: 'success', title: 'Bank verified' }) }}>
                            <CheckCircle className="h-4 w-4" />
                          </Button>
                        )}
                        {(detail.status === 'submitted' || detail.status === 'pending-verification') && (
                          <Button size="icon-sm" variant="danger" title="Reject" onClick={() => { setSelectedDetail(detail); setIsRejectOpen(true); }}>
                            <XCircle className="h-4 w-4" />
                          </Button>
                        )}
                        {detail.status === 'rejected' && (
                          <Button size="icon-sm" variant="secondary" title="Resubmit" onClick={() => { resetForm(); setFormData((p) => ({ ...p, employeeCode: detail.employeeCode, employeeName: detail.employeeName, company: detail.company, site: detail.site })); setIsAddOpen(true); }}>
                            <AlertTriangle className="h-4 w-4" />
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
        )}

        {/* Add / Edit Bank Details Modal */}
        <Modal open={isAddOpen} onClose={() => { setIsAddOpen(false); resetForm(); }} title={editingDetailId ? 'Edit Bank Details' : 'Add Bank Details'} size="lg">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {/* Employee Selection */}
            <div className="md:col-span-2">
              <label className="text-xs text-muted mb-1 block">Employee *</label>
              <div className="relative">
                <Input
                  placeholder="Search by code, name, or mobile..."
                  value={formData.employeeCode}
                  onChange={(e) => handleEmployeeCodeChange(e.target.value)}
                  onFocus={() => formData.employeeCode.length >= 2 && setShowSuggestions(true)}
                  onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                />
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
              <label className="text-xs text-muted mb-1 block">Account Holder Name *</label>
              <Input
                value={formData.accountHolderName}
                onChange={(e) => setFormData(prev => ({ ...prev, accountHolderName: e.target.value }))}
              />
            </div>

            <div>
              <label className="text-xs text-muted mb-1 block">Bank Name *</label>
              <Input
                value={formData.bankName}
                onChange={(e) => setFormData(prev => ({ ...prev, bankName: e.target.value }))}
              />
            </div>

            <div>
              <label className="text-xs text-muted mb-1 block">Branch Name *</label>
              <Input
                value={formData.branchName}
                onChange={(e) => setFormData(prev => ({ ...prev, branchName: e.target.value }))}
              />
            </div>

            <div>
              <label className="text-xs text-muted mb-1 block">Account Number *</label>
              <Input
                type="text"
                placeholder="Account number"
                value={formData.accountNumber}
                onChange={(e) => setFormData(prev => ({ ...prev, accountNumber: e.target.value }))}
              />
            </div>

            <div>
              <label className="text-xs text-muted mb-1 block">Confirm Account Number *</label>
              <Input
                type="text"
                placeholder="Confirm account number"
                value={formData.confirmAccountNumber}
                onChange={(e) => setFormData(prev => ({ ...prev, confirmAccountNumber: e.target.value }))}
              />
            </div>

            <div>
              <label className="text-xs text-muted mb-1 block">IFSC Code *</label>
              <Input
                placeholder="XXXX0XXXXXX"
                value={formData.ifscCode}
                onChange={(e) => setFormData(prev => ({ ...prev, ifscCode: e.target.value }))}
              />
            </div>

            <div className="md:col-span-2">
              <label className="text-xs text-muted mb-1 block">Account Type</label>
              <Select
                value={formData.accountType}
                onChange={(e) => setFormData(prev => ({ ...prev, accountType: e.target.value as any }))}
                options={[
                  { value: 'savings', label: 'Savings' },
                  { value: 'current', label: 'Current' },
                  { value: 'other', label: 'Other' },
                ]}
                placeholder="Account Type"
              />
            </div>

            <div className="md:col-span-2">
              <label className="text-xs text-muted mb-1 block">Passbook / Cancelled Cheque Proof (Optional)</label>
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={(e) => setFormData(prev => ({ ...prev, document: e.target.files?.[0] }))}
                className="w-full rounded-xl border border-line bg-surface px-3 py-2 text-xs text-ink"
              />
              {formData.document && (
                <p className="mt-1 text-[11px] text-sage font-medium">Selected: {formData.document.name}</p>
              )}
            </div>

            <div className="md:col-span-2">
              <label className="text-xs text-muted mb-1 block">Company</label>
              <Input value={formData.company} readOnly />
            </div>

            <div className="md:col-span-2">
              <label className="text-xs text-muted mb-1 block">Site</label>
              <Input value={formData.site} readOnly />
            </div>
          </div>
          <div className="flex justify-end gap-2 mt-6">
            <Button variant="secondary" onClick={() => { setIsAddOpen(false); resetForm(); }}>Cancel</Button>
            <Button variant="primary" onClick={handleSubmit}>{editingDetailId ? 'Save Changes' : 'Add Bank Details'}</Button>
          </div>
        </Modal>

        {/* View Modal */}
        <Modal open={isViewOpen} onClose={() => setIsViewOpen(false)} title="Bank Details Details" size="lg">
          {selectedDetail && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <p className="text-xs text-muted">Employee</p>
                  <p className="font-medium">{selectedDetail.employeeName} ({selectedDetail.employeeCode})</p>
                </div>
                <div>
                  <p className="text-xs text-muted">Bank</p>
                  <p className="font-medium">{selectedDetail.bankName}</p>
                </div>
                <div>
                  <p className="text-xs text-muted">Account Number</p>
                  <p className="font-mono mask-account-number">{selectedDetail.accountNumber}</p>
                </div>
                <div>
                  <p className="text-xs text-muted">IFSC Code</p>
                  <p className="font-mono">{selectedDetail.ifscCode || 'Not provided'}</p>
                </div>
                <div>
                  <p className="text-xs text-muted">Branch</p>
                  <p className="font-medium">{selectedDetail.branchName || '-'}</p>
                </div>
                <div>
                  <p className="text-xs text-muted">Account Type</p>
                  <p>{selectedDetail.accountType}</p>
                </div>
                <div>
                  <p className="text-xs text-muted">Status</p>
                  <Badge tone={STATUS_TONES[selectedDetail.status] ?? 'neutral'} dot>
                    {selectedDetail.status}
                  </Badge>
                </div>
                <div>
                  <p className="text-xs text-muted">Created</p>
                  <p>{new Date(selectedDetail.createdAt).toLocaleDateString()}</p>
                </div>
                {selectedDetail.documentFileName && (
                  <div className="md:col-span-2 flex items-center justify-between rounded-xl border border-line bg-canvas/50 px-3 py-2 text-xs">
                    <span className="truncate font-medium text-ink">{selectedDetail.documentFileName}</span>
                    {selectedDetail.documentUrl && (
                      <a
                        href={selectedDetail.documentUrl}
                        download={selectedDetail.documentFileName}
                        className="font-semibold text-brand hover:underline shrink-0 ml-2"
                      >
                        Download Proof
                      </a>
                    )}
                  </div>
                )}
              </div>

              <div>
                <p className="text-xs text-muted mb-2">History</p>
                <div className="space-y-2">
                  {selectedDetail.history?.map((entry) => (
                    <div key={entry.id} className="flex items-center justify-between p-2 bg-surface/50 rounded">
                      <div>
                        <p className="text-sm font-medium">{entry.action}</p>
                        <p className="text-xs text-muted">{entry.performedBy}</p>
                        <p className="text-xs text-muted">{new Date(entry.performedAt).toLocaleDateString()}</p>
                      </div>
                      {entry.details && <p className="text-xs text-brand">{entry.details}</p>}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
          <Button variant="secondary" onClick={() => setIsViewOpen(false)}>Close</Button>
        </Modal>

        {/* Reject Modal */}
        <Modal open={isRejectOpen} onClose={() => setIsRejectOpen(false)} title="Reject Bank Details" icon={<AlertTriangle className="h-5 w-5 text-danger" />}>
          <p className="text-sm text-muted mb-4">Please provide a reason for rejecting these bank details.</p>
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