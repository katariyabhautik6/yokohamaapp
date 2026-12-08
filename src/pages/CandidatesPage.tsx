import {
  Users,
  Search,
  Filter,
  UserPlus,
  Trash2,
  Edit2,
  Eye,
  Plus,
  Download,
  ArrowUpDown,
  ChevronRight,
} from 'lucide-react'
import { useEffect, useState, useMemo } from 'react'
import { useApp } from '../context/AppContext'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { Avatar } from '../components/ui/Avatar'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Select } from '../components/ui/Select'
import { PageShell } from '../components/layout/PageShell'
import { EmptyState } from '../components/ui/EmptyState'
import { useRecruitmentStorage } from '../hooks/useRecruitmentStorage'
import { CandidateForm } from '../components/recruitment/CandidateForm'
import { ConfirmDialog } from '../components/recruitment/ConfirmDialog'
import { STATUS_CONFIG, StatusBadge, formatDate } from '../components/recruitment/recruitmentUtils'

export function CandidatesPage() {
  const { addQuickEntry, notify, isMobileShell } = useApp()
  const [filtersOpen, setFiltersOpen] = useState(false)
  const {
    candidates,
    addCandidate,
    updateCandidate,
    deleteCandidate,
  } = useRecruitmentStorage()
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()

  const [showForm, setShowForm] = useState(false)

  useEffect(() => {
    if (searchParams.get('action') === 'add' || location.pathname.endsWith('/add')) {
      setEditMode(false)
      setEditingCandidate(null)
      setShowForm(true)
      if (searchParams.get('action') === 'add') {
        searchParams.delete('action')
        setSearchParams(searchParams, { replace: true })
      }
    }
  }, [searchParams, setSearchParams, location.pathname])
  const [editMode, setEditMode] = useState(false)
  const [editingCandidate, setEditingCandidate] = useState<any>(null)
  const [showDelete, setShowDelete] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [sourceFilter, setSourceFilter] = useState('')
  const [genderFilter, setGenderFilter] = useState('')
  const [qualificationFilter, setQualificationFilter] = useState('')
  const [skillFilter, setSkillFilter] = useState('')
  const [experienceFilter, setExperienceFilter] = useState('')
  const [locationFilter, setLocationFilter] = useState('')
  const [sortAsc, setSortAsc] = useState(false)

  const filtered = useMemo(() => {
    const list = candidates.filter((c) => {
      const term = search.toLowerCase()
      const matchesSearch =
        !term ||
        c.fullName.toLowerCase().includes(term) ||
        c.mobile.includes(term) ||
        c.candidateId.toLowerCase().includes(term) ||
        (c.skills && c.skills.toLowerCase().includes(term)) ||
        (c.email && c.email.toLowerCase().includes(term))
      const matchesStatus = !statusFilter || c.status === statusFilter
      const matchesSource = !sourceFilter || c.source === sourceFilter
      const matchesGender = !genderFilter || c.gender === genderFilter
      const matchesQual = !qualificationFilter || c.qualification?.toLowerCase().includes(qualificationFilter.toLowerCase())
      const matchesSkill =
        !skillFilter ||
        c.skills?.toLowerCase().includes(skillFilter.toLowerCase()) ||
        c.itiTrade?.toLowerCase().includes(skillFilter.toLowerCase())
      const matchesExp = !experienceFilter || c.experience?.toLowerCase().includes(experienceFilter.toLowerCase())
      const matchesLoc =
        !locationFilter ||
        c.city?.toLowerCase().includes(locationFilter.toLowerCase()) ||
        c.state?.toLowerCase().includes(locationFilter.toLowerCase()) ||
        c.address?.toLowerCase().includes(locationFilter.toLowerCase())
      return matchesSearch && matchesStatus && matchesSource && matchesGender && matchesQual && matchesSkill && matchesExp && matchesLoc
    })
    return [...list].sort((a, b) =>
      sortAsc
        ? a.fullName.localeCompare(b.fullName)
        : (b.registrationDate || '').localeCompare(a.registrationDate || ''),
    )
  }, [candidates, search, statusFilter, sourceFilter, genderFilter, qualificationFilter, skillFilter, experienceFilter, locationFilter, sortAsc])

  const handleExportCsv = () => {
    const rows = [
      ['Candidate ID', 'Name', 'Mobile', 'Email', 'Qualification', 'Status', 'Registered'],
      ...filtered.map((c) => [c.candidateId, c.fullName, c.mobile, c.email || '', c.qualification || '', c.status, c.registrationDate]),
    ]
    const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'crown-candidates.csv'
    a.click()
    URL.revokeObjectURL(url)
    notify({ tone: 'success', title: 'Candidates Exported', description: `${filtered.length} candidate records downloaded.` })
  }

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
      <div className="flex flex-col gap-3">
        {/* 5-Column Pastel Pipeline Summary Strip (Matched to Photos 2 & 4) */}
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5 sm:gap-2.5">
          {[
            { label: 'Total', count: candidates.length, val: '', tone: 'bg-sky-soft/70 text-sky' },
            { label: 'Shortlist', count: candidates.filter((c) => c.status === 'shortlisted').length, val: 'shortlisted', tone: 'bg-sage-soft/70 text-sage' },
            { label: 'Interview', count: candidates.filter((c) => c.status === 'interviewed').length, val: 'interviewed', tone: 'bg-plum/10 text-plum' },
            { label: 'Hired', count: candidates.filter((c) => c.status === 'selected').length, val: 'selected', tone: 'bg-brand-soft/80 text-brand' },
            { label: 'Rejected', count: candidates.filter((c) => c.status === 'rejected').length, val: 'rejected', tone: 'bg-danger/10 text-danger' },
          ].map((stat) => (
            <button
              key={stat.label}
              type="button"
              onClick={() => setStatusFilter(stat.val)}
              className={`tap-press rounded-2xl border p-2 text-center transition-all ${
                statusFilter === stat.val ? 'border-brand ring-1 ring-brand/40' : 'border-line'
              } ${stat.tone}`}
            >
              <p className="text-[10px] font-medium text-muted truncate">{stat.label}</p>
              <p className="mt-0.5 font-display text-sm sm:text-base font-bold text-ink tabular-nums">
                {stat.count}
              </p>
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="primary" size="sm" onClick={handleAdd} leadingIcon={<Plus className="h-4 w-4" />}>
              Add Candidate
            </Button>
            {!isMobileShell && (
              <Button size="sm" onClick={() => navigate('/recruitment')}>Back to Overview</Button>
            )}
          </div>
          <Button
            size="sm"
            variant={filtersOpen ? 'soft' : 'secondary'}
            onClick={() => setFiltersOpen((v) => !v)}
          >
            <Filter className="h-3.5 w-3.5 mr-1" /> Filter
          </Button>
        </div>

        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-faint" />
          <input
            type="search"
            placeholder="Search by name, mobile or candidate ID…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-10 pl-9 pr-4 rounded-xl border border-line bg-surface text-sm text-ink placeholder-faint/60 focus:outline-none focus:border-brand/60 w-full"
          />
        </div>

        {/* Underlined Pipeline Filter Tabs (Matched to Photos 1, 2, 4) */}
        <div className="flex items-center gap-4 overflow-x-auto border-b border-line px-1">
          {[
            { value: '', label: 'All' },
            { value: 'applied', label: 'Applied' },
            { value: 'shortlisted', label: 'Shortlisted' },
            { value: 'interviewed', label: 'Interview' },
            { value: 'selected', label: 'Hired' },
            { value: 'rejected', label: 'Rejected' },
          ].map((tab) => {
            const active = statusFilter === tab.value
            return (
              <button
                key={tab.value || 'all'}
                type="button"
                onClick={() => setStatusFilter(tab.value)}
                className={`relative pb-2.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                  active ? 'text-brand' : 'text-muted hover:text-ink'
                }`}
              >
                {tab.label}
                {active && <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-brand" />}
              </button>
            )
          })}
        </div>
      </div>

      {(!isMobileShell || filtersOpen) && (
      <div className="grid grid-cols-1 sm:flex sm:flex-wrap sm:items-center gap-3 mt-3 p-3 rounded-2xl border border-line bg-surface/70">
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
          <label className="text-xs font-semibold text-faint">Source</label>
          <Select
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            className="h-9 w-full sm:w-36"
          >
            <option value="">All Sources</option>
            {sourceOptions.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </Select>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full sm:w-auto">
          <label className="text-xs font-semibold text-faint">Gender</label>
          <Select
            value={genderFilter}
            onChange={(e) => setGenderFilter(e.target.value)}
            className="h-9 w-full sm:w-36"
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
            placeholder="Qualification (ITI, B.Sc)…"
            className="h-9 rounded-xl border border-line bg-surface px-3 text-sm text-ink focus:outline-none focus:border-brand/60 w-full sm:w-44"
          />
          <input
            type="text"
            value={skillFilter}
            onChange={(e) => setSkillFilter(e.target.value)}
            placeholder="Skill / Trade…"
            className="h-9 rounded-xl border border-line bg-surface px-3 text-sm text-ink focus:outline-none focus:border-brand/60 w-full sm:w-36"
          />
          <input
            type="text"
            value={experienceFilter}
            onChange={(e) => setExperienceFilter(e.target.value)}
            placeholder="Experience (yrs)…"
            className="h-9 rounded-xl border border-line bg-surface px-3 text-sm text-ink focus:outline-none focus:border-brand/60 w-full sm:w-36"
          />
          <input
            type="text"
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            placeholder="City / State…"
            className="h-9 rounded-xl border border-line bg-surface px-3 text-sm text-ink focus:outline-none focus:border-brand/60 w-full sm:w-36"
          />
          <Button variant="secondary" size="sm" onClick={() => {
            setSearch('')
            setStatusFilter('')
            setSourceFilter('')
            setGenderFilter('')
            setQualificationFilter('')
            setSkillFilter('')
            setExperienceFilter('')
            setLocationFilter('')
          }}>
            <Filter className="h-4 w-4 mr-2" /> Clear All
          </Button>
        </div>
      </div>
      )}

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
              setSkillFilter('')
              setExperienceFilter('')
              setLocationFilter('')
            },
          }}
        />
      ) : isMobileShell ? (
        <div className="mt-3 space-y-2.5">
          {filtered.map((c) => (
            <Card key={c.id} className="p-3.5">
              <div className="flex items-start justify-between gap-2.5">
                <button
                  type="button"
                  onClick={() => navigate(`/recruitment/candidates/${c.id}`)}
                  className="flex items-center gap-3 min-w-0 text-left flex-1"
                >
                  <Avatar name={c.fullName} size="md" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-ink truncate">{c.fullName}</p>
                    <p className="text-[11px] text-muted truncate">
                      {c.qualification || c.itiTrade || 'Candidate'} · {c.city || c.candidateId}
                    </p>
                    <p className="text-[11px] text-faint truncate">{c.mobile}</p>
                  </div>
                </button>
                <div className="flex flex-col items-end gap-1 shrink-0">
                  <StatusBadge status={c.status} config={STATUS_CONFIG} />
                  <span className="text-[10px] text-faint">{formatDate(c.registrationDate)}</span>
                </div>
              </div>
              <div className="mt-2.5 flex items-center justify-between pt-2 border-t border-line/60">
                <button
                  type="button"
                  onClick={() => navigate(`/recruitment/candidates/${c.id}`)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-brand"
                >
                  <span>View Profile</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
                <div className="flex items-center gap-1.5">
                  <Button variant="ghost" size="sm" onClick={() => handleEdit(c.id)}>
                    <Edit2 className="h-3.5 w-3.5 mr-1" /> Edit
                  </Button>
                  <Button variant="ghost" size="sm" className="text-danger hover:text-danger" onClick={() => handleDelete(c.id)}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}

          {/* Bottom Export / Total / Sort Strip (Matched to Photos 1 & 4) */}
          <Card className="px-3.5 py-2.5 flex items-center justify-between text-xs font-semibold">
            <button type="button" onClick={handleExportCsv} className="inline-flex items-center gap-1 text-muted hover:text-brand">
              <Download className="h-3.5 w-3.5" /> Export
            </button>
            <span className="text-ink">Total: {filtered.length} Candidates</span>
            <button type="button" onClick={() => setSortAsc((s) => !s)} className="inline-flex items-center gap-1 text-muted hover:text-brand">
              <ArrowUpDown className="h-3.5 w-3.5" /> Sort
            </button>
          </Card>
        </div>
      ) : (
        <div className="overflow-x-auto mt-4">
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
