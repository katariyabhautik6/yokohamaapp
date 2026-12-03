import {
  Users,
  Search,
  Filter,
  UserPlus,
  Trash2,
  Edit2,
  Eye,
  Plus,
} from 'lucide-react'
import { useState, useMemo } from 'react'
import { useApp } from '../context/AppContext'
import { useNavigate } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { Select } from '../components/ui/Select'
import { PageShell } from '../components/layout/PageShell'
import { EmptyState } from '../components/ui/EmptyState'
import { useRecruitmentStorage } from '../hooks/useRecruitmentStorage'
import { CandidateForm } from '../components/recruitment/CandidateForm'
import { ConfirmDialog } from '../components/recruitment/ConfirmDialog'
import { STATUS_CONFIG, StatusBadge, formatDate } from '../components/recruitment/recruitmentUtils'

export function CandidatesPage() {
  const { addQuickEntry, notify } = useApp()
  const {
    candidates,
    addCandidate,
    updateCandidate,
    deleteCandidate,
  } = useRecruitmentStorage()
  const navigate = useNavigate()

  const [showForm, setShowForm] = useState(false)
  const [editMode, setEditMode] = useState(false)
  const [editingCandidate, setEditingCandidate] = useState<any>(null)
  const [showDelete, setShowDelete] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [sourceFilter, setSourceFilter] = useState('')
  const [genderFilter, setGenderFilter] = useState('')
  const [qualificationFilter, setQualificationFilter] = useState('')

  const filtered = useMemo(() => {
    return candidates.filter((c) => {
      const term = search.toLowerCase()
      const matchesSearch =
        !term ||
        c.fullName.toLowerCase().includes(term) ||
        c.mobile.includes(term) ||
        c.candidateId.toLowerCase().includes(term) ||
        (c.email && c.email.toLowerCase().includes(term))
      const matchesStatus = !statusFilter || c.status === statusFilter
      const matchesSource = !sourceFilter || c.source === sourceFilter
      const matchesGender = !genderFilter || c.gender === genderFilter
      const matchesQual = !qualificationFilter || c.qualification?.toLowerCase().includes(qualificationFilter.toLowerCase())
      return matchesSearch && matchesStatus && matchesSource && matchesGender && matchesQual
    })
  }, [candidates, search, statusFilter, sourceFilter, genderFilter, qualificationFilter])

  const handleAdd = () => {
    setEditMode(false)
    setEditingCandidate(null)
    setShowForm(true)
    addQuickEntry('Add Candidate', 'Opened candidate registration form from candidates page.', 'candidate')
  }

  const handleEdit = (id: string) => {
    const c = candidates.find((x) => x.id === id)
    if (c) {
      setEditMode(true)
      setEditingCandidate(c)
      setShowForm(true)
    }
  }

  const handleDelete = (id: string) => {
    setDeleteId(id)
    setShowDelete(true)
  }

  const handleConfirmDelete = () => {
    if (deleteId) {
      deleteCandidate(deleteId)
      notify({ tone: 'success', title: 'Candidate Deleted', description: 'Candidate record removed from the database.' })
      setShowDelete(false)
      setDeleteId(null)
    }
  }

  const handleSave = (data: any) => {
    if (editMode && editingCandidate) {
      updateCandidate(editingCandidate.id, data)
      notify({ tone: 'success', title: 'Candidate Updated', description: 'Candidate record has been updated.' })
    } else {
      addCandidate(data)
      notify({ tone: 'success', title: 'Candidate Added', description: 'New candidate profile saved successfully.' })
    }
    setShowForm(false)
    setEditMode(false)
    setEditingCandidate(null)
  }

  const statusOptions = [
    { value: 'applied', label: 'Applied' },
    { value: 'screening', label: 'Screening' },
    { value: 'shortlisted', label: 'Shortlisted' },
    { value: 'interviewed', label: 'Interviewed' },
    { value: 'selected', label: 'Selected' },
    { value: 'rejected', label: 'Rejected' },
    { value: 'on-hold', label: 'On Hold' },
    { value: 'withdrawn', label: 'Withdrawn' },
  ]

  const sourceOptions = [
    { value: 'direct', label: 'Direct' },
    { value: 'referral', label: 'Referral' },
    { value: 'portal', label: 'Job Portal' },
    { value: 'walk-in', label: 'Walk-in' },
    { value: 'campus', label: 'Campus' },
    { value: 'agency', label: 'Agency' },
  ]

  return (
    <PageShell
      title="Candidates"
      description="Search, filter and manage the candidate database. Each candidate record supports status tracking, follow-ups and shortlisting."
      crumbs={[{ label: 'Recruitment' }, { label: 'Candidates' }]}
      icon={<Users className="h-6 w-6" />}
    >
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
        <div className="flex items-center gap-2">
          <Button variant="primary" onClick={handleAdd} leadingIcon={<Plus className="h-4 w-4" />}>
            Add Candidate
          </Button>
          <Button onClick={() => navigate('/recruitment')}>Back to Overview</Button>
        </div>
        <div className="relative hidden lg:block flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-faint" />
          <input
            type="search"
            placeholder="Search by name, mobile or candidate ID…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-9 pl-9 pr-4 rounded-xl border border-line bg-surface text-sm text-ink placeholder-faint/60 focus:outline-none focus:border-brand/60 w-full"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 mt-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-2">
          <label className="text-xs font-semibold text-faint">Status</label>
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 w-36"
          >
            <option value="">All Status</option>
            {statusOptions.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </Select>
          <label className="text-xs font-semibold text-faint">Source</label>
          <Select
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            className="h-9 w-36"
          >
            <option value="">All Sources</option>
            {sourceOptions.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </Select>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center gap-2">
          <label className="text-xs font-semibold text-faint">Gender</label>
          <Select
            value={genderFilter}
            onChange={(e) => setGenderFilter(e.target.value)}
            className="h-9 w-36"
          >
            <option value="">All Genders</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </Select>
          <label className="text-xs font-semibold text-faint">Qualification</label>
          <input
            type="text"
            value={qualificationFilter}
            onChange={(e) => setQualificationFilter(e.target.value)}
            placeholder="Filter by qualification…"
            className="h-9 rounded-xl border border-line bg-surface px-3 text-sm text-ink focus:outline-none focus:border-brand/60 w-48"
          />
          <Button variant="secondary" size="sm" onClick={() => {
            setSearch('')
            setStatusFilter('')
            setSourceFilter('')
            setGenderFilter('')
            setQualificationFilter('')
          }}>
            <Filter className="h-4 w-4 mr-2" /> Clear All
          </Button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Users />}
          title="No candidates match your filters"
          description="Try adjusting your search or filter criteria to find candidate records."
          primaryAction={{
            label: 'Add Candidate',
            onClick: handleAdd,
            icon: <UserPlus className="h-4 w-4" />,
          }}
          secondaryAction={{
            label: 'Clear All Filters',
            onClick: () => {
              setSearch('')
              setStatusFilter('')
              setSourceFilter('')
              setGenderFilter('')
              setQualificationFilter('')
            },
          }}
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-line bg-canvas/60">
                <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-faint">Candidate ID</th>
                <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-faint">Name</th>
                <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-faint">Mobile</th>
                <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-faint">Email</th>
                <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-faint">Qualification</th>
                <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-faint">Status</th>
                <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-faint">Registered</th>
                <th className="text-right pr-5 text-[11px] font-semibold uppercase tracking-wider text-faint">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => (
                <tr key={c.id} className="border-b border-line/60 hover:bg-canvas/50 transition-colors">
                  <td className="border-b border-line/70 px-5 py-4 align-middle text-ink font-mono text-xs min-w-0">{c.candidateId}</td>
                  <td className="border-b border-line/70 px-5 py-4 align-middle text-ink min-w-0">{c.fullName}</td>
                  <td className="border-b border-line/70 px-5 py-4 align-middle text-ink min-w-0">{c.mobile}</td>
                  <td className="border-b border-line/70 px-5 py-4 align-middle text-muted min-w-0">{c.email || '-'}</td>
                  <td className="border-b border-line/70 px-5 py-4 align-middle text-muted min-w-0">{c.qualification || '-'}</td>
                  <td className="border-b border-line/70 px-5 py-4 align-middle min-w-0">
                    <StatusBadge status={c.status} config={STATUS_CONFIG} />
                  </td>
                  <td className="border-b border-line/70 px-5 py-4 align-middle text-muted text-xs min-w-0">{formatDate(c.registrationDate)}</td>
                  <td className="border-b border-line/70 px-5 py-4 align-middle text-right min-w-0">
                    <div className="flex items-center justify-end gap-2">
                      <Button variant="ghost" size="icon-sm" onClick={() => navigate(`/recruitment/candidates/${c.id}`)} aria-label="View">
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon-sm" onClick={() => handleEdit(c.id)} aria-label="Edit">
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button variant="danger" size="icon-sm" onClick={() => handleDelete(c.id)} aria-label="Delete">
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
        <CandidateForm
          initialData={editingCandidate}
          onSave={handleSave}
          onClose={() => setShowForm(false)}
          mode={editMode ? 'edit' : 'add'}
        />
      )}

      <ConfirmDialog
        open={showDelete}
        onClose={() => setShowDelete(false)}
        onConfirm={handleConfirmDelete}
        title="Delete Candidate"
        description="Are you sure you want to delete this candidate record? This action cannot be undone."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        danger
      />
    </PageShell>
  )
}
