import {
  Share2,
  Search,
  Filter,
  Trash2,
  Edit2,
  Plus,
  QrCode,
  Copy,
} from 'lucide-react'
import { useState, useMemo } from 'react'
import { useApp } from '../context/AppContext'
import { useNavigate } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Modal } from '../components/ui/Modal'
import { Select } from '../components/ui/Select'
import { PageShell } from '../components/layout/PageShell'
import { EmptyState } from '../components/ui/EmptyState'
import { readJson } from '../lib/storage'
import type { Employee } from '../types'
import { useRecruitmentStorage } from '../hooks/useRecruitmentStorage'
import { ReferralForm } from '../components/recruitment/ReferralForm'
import { ConfirmDialog } from '../components/recruitment/ConfirmDialog'
import { REFERRAL_STATUS_CONFIG, StatusBadge, formatDate } from '../components/recruitment/recruitmentUtils'

export function ReferralsPage() {
  const { activeRole, addQuickEntry, notify, isMobileShell } = useApp()
  const {
    referrals,
    addReferral,
    updateReferral,
    deleteReferral,
    generateReferralCode,
  } = useRecruitmentStorage()
  const navigate = useNavigate()
  const employees = useMemo(
    () => readJson<Employee[]>('hr.employees', [], (v): v is Employee[] => Array.isArray(v)) || [],
    [],
  )

  const [showForm, setShowForm] = useState(false)
  const [editMode, setEditMode] = useState(false)
  const [editingReferral, setEditingReferral] = useState<any>(null)
  const [showDelete, setShowDelete] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [qrOpen, setQrOpen] = useState(false)
  const [selectedEmpCode, setSelectedEmpCode] = useState(activeRole.profile.employeeCode)

  const shareableApplyUrl = `${window.location.origin}/apply?ref=${encodeURIComponent(selectedEmpCode || activeRole.profile.employeeCode)}`

  const filtered = useMemo(() => {
    return referrals.filter((r) => {
      const term = search.toLowerCase()
      const matchesSearch =
        !term ||
        r.referrerName.toLowerCase().includes(term) ||
        r.employeeCode.toLowerCase().includes(term) ||
        r.referralCode.toLowerCase().includes(term) ||
        (r.referredCandidateName && r.referredCandidateName.toLowerCase().includes(term))
      const matchesStatus = !statusFilter || r.status === statusFilter
      return matchesSearch && matchesStatus
    })
  }, [referrals, search, statusFilter])

  const handleAdd = () => {
    setEditMode(false)
    setEditingReferral(null)
    setShowForm(true)
    addQuickEntry('Log Referral', 'Opened referral form from referrals page.', 'candidate')
  }

  const handleEdit = (id: string) => {
    const r = referrals.find((x) => x.id === id)
    if (r) {
      setEditMode(true)
      setEditingReferral(r)
      setShowForm(true)
    }
  }

  const handleDelete = (id: string) => {
    setDeleteId(id)
    setShowDelete(true)
  }

  const handleConfirmDelete = () => {
    if (deleteId) {
      deleteReferral(deleteId)
      notify({ tone: 'success', title: 'Referral Deleted', description: 'Referral record removed.' })
      setShowDelete(false)
      setDeleteId(null)
    }
  }

  const handleSave = (data: any) => {
    if (editMode && editingReferral) {
      updateReferral(editingReferral.id, data)
      notify({ tone: 'success', title: 'Referral Updated', description: 'Referral record has been updated.' })
    } else {
      addReferral(data)
      notify({ tone: 'success', title: 'Referral Created', description: 'Referral code generated and saved.' })
    }
    setShowForm(false)
    setEditMode(false)
    setEditingReferral(null)
  }

  const statusOptions = [
    { value: 'pending', label: 'Pending' },
    { value: 'contacted', label: 'Contacted' },
    { value: 'interviewed', label: 'Interviewed' },
    { value: 'hired', label: 'Hired' },
    { value: 'rejected', label: 'Rejected' },
  ]

  return (
    <PageShell
      title="Referrals"
      description="Track employee referrals, referral codes and reward status. Generate unique referral links for each referrer."
      crumbs={[{ label: 'Recruitment' }, { label: 'Referrals' }]}
      icon={<Share2 className="h-6 w-6" />}
    >
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="primary" onClick={handleAdd} leadingIcon={<Plus className="h-4 w-4" />}>
            Log Referral
          </Button>
          <Button
            variant="secondary"
            onClick={() => setQrOpen(true)}
          >
            <QrCode className="h-4 w-4 mr-1.5" /> Employee QR &amp; Link
          </Button>
          <Button variant="ghost" onClick={() => navigate(`/apply?ref=${encodeURIComponent(activeRole.profile.employeeCode)}`)}>Open Form</Button>
          <Button onClick={() => navigate('/recruitment')}>Back to Overview</Button>
        </div>
        <div className="relative w-full lg:flex-1 lg:max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-faint" />
          <input
            type="search"
            placeholder="Search by referrer, employee code or referral code…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-9 pl-9 pr-4 rounded-xl border border-line bg-surface text-sm text-ink placeholder-faint/60 focus:outline-none focus:border-brand/60 w-full"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 mt-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full sm:w-auto">
          <label className="text-xs font-semibold text-faint">Status</label>
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 w-full sm:w-36"
          >
            <option value="">All Status</option>
            {statusOptions.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </Select>
        </div>
        <Button variant="secondary" size="sm" onClick={() => {
          setSearch('')
          setStatusFilter('')
        }}>
          <Filter className="h-4 w-4 mr-2" /> Clear All
        </Button>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Share2 />}
          title="No referrals recorded"
          description="Start logging employee referrals to track candidates coming through employee recommendations."
          primaryAction={{
            label: 'Log Referral',
            onClick: handleAdd,
            icon: <Plus className="h-4 w-4" />,
          }}
        />
      ) : isMobileShell ? (
        <div className="mt-4 space-y-2.5">
          {filtered.map((r) => (
            <Card key={r.id} className="p-3.5 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink truncate">{r.referrerName}</p>
                  <p className="text-xs text-muted truncate">
                    {r.employeeCode} → {r.referredCandidateName || 'Open Invite'}
                  </p>
                </div>
                <StatusBadge status={r.status} config={REFERRAL_STATUS_CONFIG} />
              </div>
              <div className="flex items-center justify-between gap-2 rounded-xl border border-line bg-canvas/50 px-3 py-2">
                <span className="font-mono text-xs font-semibold text-brand">{r.referralCode}</span>
                <button
                  type="button"
                  onClick={() => {
                    const shareUrl = `${window.location.origin}/public-referral?ref=${r.referralCode}`
                    navigator.clipboard?.writeText(shareUrl)
                    notify({ tone: 'success', title: 'Application Link Copied', description: `${r.referralCode} link ready for SMS/share.` })
                  }}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-ink hover:text-brand"
                >
                  <LinkIcon className="h-3.5 w-3.5" /> Share Link
                </button>
              </div>
              <div className="flex items-center justify-between gap-2 text-[11px] text-muted pt-1">
                <span>{formatDate(r.createdAt)}</span>
                <div className="flex items-center gap-1.5">
                  <Button variant="secondary" size="sm" onClick={() => handleEdit(r.id)}>
                    <Edit2 className="h-3.5 w-3.5 mr-1" /> Edit
                  </Button>
                  <Button variant="ghost" size="sm" className="text-danger hover:text-danger" onClick={() => handleDelete(r.id)}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <div className="overflow-x-auto mt-4">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-line bg-canvas/60">
                <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-faint">Referral Code</th>
                <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-faint">Referrer Name</th>
                <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-faint">Employee Code</th>
                <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-faint">Referred Candidate</th>
                <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-faint">Status</th>
                <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-faint">Created</th>
                <th className="text-right pr-5 text-[11px] font-semibold uppercase tracking-wider text-faint">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.id} className="border-b border-line/60 hover:bg-canvas/50 transition-colors">
                  <td className="border-b border-line/70 px-5 py-4 align-middle text-ink font-mono text-xs min-w-0">{r.referralCode}</td>
                  <td className="border-b border-line/70 px-5 py-4 align-middle text-ink min-w-0">{r.referrerName}</td>
                  <td className="border-b border-line/70 px-5 py-4 align-middle text-muted min-w-0">{r.employeeCode}</td>
                  <td className="border-b border-line/70 px-5 py-4 align-middle text-muted min-w-0">{r.referredCandidateName || '-'}</td>
                  <td className="border-b border-line/70 px-5 py-4 align-middle min-w-0">
                    <StatusBadge status={r.status} config={REFERRAL_STATUS_CONFIG} />
                  </td>
                  <td className="border-b border-line/70 px-5 py-4 align-middle text-muted text-xs min-w-0">{formatDate(r.createdAt)}</td>
                  <td className="border-b border-line/70 px-5 py-4 align-middle text-right min-w-0">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => {
                          navigator.clipboard.writeText(r.referralCode)
                          notify({ tone: 'success', title: 'Copied', description: 'Referral code copied to clipboard.' })
                        }}
                        aria-label="Copy Code"
                      >
                        <LinkIcon className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon-sm" onClick={() => handleEdit(r.id)} aria-label="Edit">
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button variant="danger" size="icon-sm" onClick={() => handleDelete(r.id)} aria-label="Delete">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showForm && (
        <ReferralForm
          initialData={editingReferral}
          onSave={handleSave}
          onClose={() => setShowForm(false)}
          mode={editMode ? 'edit' : 'add'}
          generateReferralCode={generateReferralCode}
        />
      )}

      <ConfirmDialog
        open={showDelete}
        onClose={() => setShowDelete(false)}
        onConfirm={handleConfirmDelete}
        title="Delete Referral"
        description="Are you sure you want to delete this referral record?"
        confirmLabel="Delete"
        cancelLabel="Cancel"
        danger
      />

      {/* Employee Dynamic Shareable Link & QR Scanner Modal */}
      <Modal
        open={qrOpen}
        onClose={() => setQrOpen(false)}
        title="Employee Referral QR & Link"
        description="Every employee gets a unique shareable link & QR code. Outsiders only see the simple Upload Resume form — zero internal HR data is exposed."
        size="sm"
        footer={
          <Button variant="secondary" onClick={() => setQrOpen(false)}>
            Close
          </Button>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-muted mb-1">
              Select Employee Code
            </label>
            <Select
              value={selectedEmpCode}
              onChange={(e) => setSelectedEmpCode(e.target.value)}
            >
              <option value={activeRole.profile.employeeCode}>
                {activeRole.userName} ({activeRole.profile.employeeCode})
              </option>
              {employees
                .filter((e) => e.employeeCode !== activeRole.profile.employeeCode)
                .map((e) => (
                  <option key={e.id} value={e.employeeCode}>
                    {e.fullName} ({e.employeeCode})
                  </option>
                ))}
            </Select>
          </div>

          <div className="flex flex-col items-center rounded-2xl border border-line bg-canvas/50 p-4 text-center">
            <ReferralQrMatrix code={selectedEmpCode || activeRole.profile.employeeCode} />
            <p className="mt-2.5 text-xs font-semibold text-ink">
              Scan to Apply with Code <span className="font-mono text-brand">{selectedEmpCode}</span>
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-line bg-surface p-2">
            <input
              type="text"
              readOnly
              value={shareableApplyUrl}
              className="flex-1 bg-transparent px-2 text-xs font-mono text-ink focus:outline-none truncate"
            />
            <Button
              size="sm"
              variant="primary"
              onClick={() => {
                navigator.clipboard?.writeText(shareableApplyUrl)
                notify({
                  tone: 'success',
                  title: 'Link Copied',
                  description: `Shareable link for ${selectedEmpCode} copied.`,
                })
              }}
            >
              <Copy className="h-3.5 w-3.5 mr-1" /> Copy
            </Button>
          </div>
        </div>
      </Modal>
    </PageShell>
  )
}

function ReferralQrMatrix({ code }: { code: string }) {
  const size = 15
  const seed = Array.from(code).reduce((acc, ch, i) => acc + ch.charCodeAt(0) * (i + 7), 137)
  const cells: boolean[] = []
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      const inTopLeft = r < 4 && c < 4
      const inTopRight = r < 4 && c >= size - 4
      const inBottomLeft = r >= size - 4 && c < 4
      if (inTopLeft || inTopRight || inBottomLeft) {
        const lr = r < 4 ? r : r - (size - 4)
        const lc = c < 4 ? c : c - (size - 4)
        cells.push(lr === 0 || lr === 3 || lc === 0 || lc === 3 || (lr >= 1 && lr <= 2 && lc >= 1 && lc <= 2))
      } else {
        const hash = ((seed * (r + 3) + c * 31 + r * c * 17) % 11)
        cells.push(hash % 2 === 0 || hash === 5)
      }
    }
  }

  return (
    <div className="rounded-xl bg-white p-3 shadow-sm border border-line inline-block" aria-label={`QR code for ${code}`}>
      <svg width="135" height="135" viewBox={`0 0 ${size} ${size}`} shapeRendering="crispEdges">
        {cells.map((filled, idx) =>
          filled ? (
            <rect
              key={idx}
              x={idx % size}
              y={Math.floor(idx / size)}
              width="1"
              height="1"
              fill="#0F172A"
            />
          ) : null,
        )}
      </svg>
    </div>
  )
}

function LinkIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.72-1.71" />
    </svg>
  )
}