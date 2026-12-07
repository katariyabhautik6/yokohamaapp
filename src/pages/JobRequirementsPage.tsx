import {
  ClipboardList,
  Search,
  Filter,
  Trash2,
  Edit2,
  Eye,
  Plus,
  Briefcase,
  ChevronRight,
} from 'lucide-react'
import { useEffect, useState, useMemo } from 'react'
import { useApp } from '../context/AppContext'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Select } from '../components/ui/Select'
import { PageShell } from '../components/layout/PageShell'
import { EmptyState } from '../components/ui/EmptyState'
import { useRecruitmentStorage } from '../hooks/useRecruitmentStorage'
import { JobRequirementForm } from '../components/recruitment/JobRequirementForm'
import { ConfirmDialog } from '../components/recruitment/ConfirmDialog'
import { JOB_STATUS_CONFIG, StatusBadge } from '../components/recruitment/recruitmentUtils'

export function JobRequirementsPage() {
  const { addQuickEntry, notify, isMobileShell } = useApp()
  const {
    jobRequirements,
    addJobRequirement,
    updateJobRequirement,
    deleteJobRequirement,
  } = useRecruitmentStorage()
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()

  const [showForm, setShowForm] = useState(false)

  useEffect(() => {
    if (searchParams.get('action') === 'add' || location.pathname.endsWith('/add')) {
      setEditMode(false)
      setEditingJob(null)
      setShowForm(true)
      if (searchParams.get('action') === 'add') {
        searchParams.delete('action')
        setSearchParams(searchParams, { replace: true })
      }
    }
  }, [searchParams, setSearchParams, location.pathname])
  const [editMode, setEditMode] = useState(false)
  const [editingJob, setEditingJob] = useState<any>(null)
  const [showDelete, setShowDelete] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  const filtered = useMemo(() => {
    return jobRequirements.filter((j) => {
      const term = search.toLowerCase()
      const matchesSearch =
        !term ||
        j.jobTitle.toLowerCase().includes(term) ||
        j.company.toLowerCase().includes(term) ||
        j.workSite.toLowerCase().includes(term)
      const matchesStatus = !statusFilter || j.status === statusFilter
      return matchesSearch && matchesStatus
    })
  }, [jobRequirements, search, statusFilter])

  const handleAdd = () => {
    setEditMode(false)
    setEditingJob(null)
    setShowForm(true)
    addQuickEntry('Create Job Requirement', 'Opened job requirement form from job requirements page.', 'candidate')
  }

  const handleEdit = (id: string) => {
    const j = jobRequirements.find((x) => x.id === id)
    if (j) {
      setEditMode(true)
      setEditingJob(j)
      setShowForm(true)
    }
  }

  const handleDelete = (id: string) => {
    setDeleteId(id)
    setShowDelete(true)
  }

  const handleConfirmDelete = () => {
    if (deleteId) {
      deleteJobRequirement(deleteId)
      notify({ tone: 'success', title: 'Job Deleted', description: 'Job requirement removed.' })
      setShowDelete(false)
      setDeleteId(null)
    }
  }

  const handleSave = (data: any) => {
    if (editMode && editingJob) {
      updateJobRequirement(editingJob.id, data)
      notify({ tone: 'success', title: 'Job Updated', description: 'Job requirement has been updated.' })
    } else {
      addJobRequirement(data)
      notify({ tone: 'success', title: 'Job Created', description: 'New job requirement saved.' })
    }
    setShowForm(false)
    setEditMode(false)
    setEditingJob(null)
  }

  const statusOptions = [
    { value: 'draft', label: 'Draft' },
    { value: 'open', label: 'Open' },
    { value: 'closed', label: 'Closed' },
    { value: 'filled', label: 'Filled' },
    { value: 'on-hold', label: 'On Hold' },
  ]

  return (
    <PageShell
      title="Job Requirements"
      description="Manage open roles, site requirements and hiring specifications. Track vacancies and applications per job."
      crumbs={[{ label: 'Recruitment' }, { label: 'Job Requirements' }]}
      icon={<ClipboardList className="h-6 w-6" />}
    >
      <div className="flex flex-col gap-3">
        {/* 3-Column Jobs Summary Strip (Matched to Photos 1, 3) */}
        <div className="grid grid-cols-3 gap-2.5">
          <button
            type="button"
            onClick={() => setStatusFilter('')}
            className={`tap-press rounded-2xl border p-3 text-left transition-all ${!statusFilter ? 'border-brand ring-1 ring-brand/40' : 'border-line'} bg-sky-soft/60`}
          >
            <p className="text-[11px] font-medium text-muted">Total Jobs</p>
            <p className="mt-1 font-display text-xl font-bold text-ink tabular-nums">{jobRequirements.length}</p>
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter('open')}
            className={`tap-press rounded-2xl border p-3 text-left transition-all ${statusFilter === 'open' ? 'border-brand ring-1 ring-brand/40' : 'border-line'} bg-sage-soft/60`}
          >
            <p className="text-[11px] font-medium text-muted">Open</p>
            <p className="mt-1 font-display text-xl font-bold text-sage tabular-nums">
              {jobRequirements.filter((j) => j.status === 'open').length}
            </p>
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter('closed')}
            className={`tap-press rounded-2xl border p-3 text-left transition-all ${statusFilter === 'closed' ? 'border-brand ring-1 ring-brand/40' : 'border-line'} bg-danger/10`}
          >
            <p className="text-[11px] font-medium text-muted">Closed</p>
            <p className="mt-1 font-display text-xl font-bold text-danger tabular-nums">
              {jobRequirements.filter((j) => j.status === 'closed').length}
            </p>
          </button>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="primary" size="sm" onClick={handleAdd} leadingIcon={<Plus className="h-4 w-4" />}>
              Create Job
            </Button>
            {!isMobileShell && (
              <Button size="sm" onClick={() => navigate('/recruitment')}>Back to Overview</Button>
            )}
          </div>
          <div className="relative w-full lg:flex-1 lg:max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-faint" />
            <input
              type="search"
              placeholder="Search by job title, company or site…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-9 pl-9 pr-4 rounded-xl border border-line bg-surface text-sm text-ink placeholder-faint/60 focus:outline-none focus:border-brand/60 w-full"
            />
          </div>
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
          icon={<ClipboardList />}
          title="No job requirements match your filters"
          description="Create your first job requirement to start tracking hiring demand."
          primaryAction={{
            label: 'Create Job Requirement',
            onClick: handleAdd,
            icon: <Plus className="h-4 w-4" />,
          }}
        />
      ) : isMobileShell ? (
        <div className="mt-4 space-y-2.5">
          {filtered.map((j) => (
            <Card key={j.id} className="p-3.5 space-y-2.5">
              <div className="flex items-start justify-between gap-2.5">
                <button
                  type="button"
                  onClick={() => navigate(`/recruitment/job-requirements/${j.id}`)}
                  className="flex items-start gap-3 min-w-0 text-left flex-1"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
                    <Briefcase className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-ink truncate">{j.jobTitle}</p>
                    <p className="text-xs text-muted truncate">{j.company}</p>
                    <p className="text-[11px] text-faint truncate">{j.workSite} · {j.vacancies} Vacancies</p>
                  </div>
                </button>
                <div className="flex flex-col items-end gap-1 shrink-0">
                  <StatusBadge status={j.status} config={JOB_STATUS_CONFIG} />
                  <span className="text-[11px] font-semibold text-brand">{j.applicationCount} Applicants</span>
                </div>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-line/70">
                <button
                  type="button"
                  onClick={() => navigate(`/recruitment/job-requirements/${j.id}`)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-brand"
                >
                  <span>View Details</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
                <div className="flex items-center gap-1.5">
                  <Button variant="ghost" size="sm" onClick={() => handleEdit(j.id)}>
                    <Edit2 className="h-3.5 w-3.5 mr-1" /> Edit
                  </Button>
                  <Button variant="ghost" size="sm" className="text-danger hover:text-danger" onClick={() => handleDelete(j.id)}>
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
                <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-faint">Job Title</th>
                <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-faint">Company</th>
                <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-faint">Work Site</th>
                <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-faint">Vacancies</th>
                <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-faint">Applications</th>
                <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-faint">Status</th>
                <th className="text-right pr-5 text-[11px] font-semibold uppercase tracking-wider text-faint">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((j) => (
                <tr key={j.id} className="border-b border-line/60 hover:bg-canvas/50 transition-colors">
                  <td className="border-b border-line/70 px-5 py-4 align-middle text-ink font-medium min-w-0">{j.jobTitle}</td>
                  <td className="border-b border-line/70 px-5 py-4 align-middle text-ink min-w-0">{j.company}</td>
                  <td className="border-b border-line/70 px-5 py-4 align-middle text-muted min-w-0">{j.workSite}</td>
                  <td className="border-b border-line/70 px-5 py-4 align-middle text-ink min-w-0">{j.vacancies}</td>
                  <td className="border-b border-line/70 px-5 py-4 align-middle text-muted min-w-0">{j.applicationCount}</td>
                  <td className="border-b border-line/70 px-5 py-4 align-middle min-w-0">
                    <StatusBadge status={j.status} config={JOB_STATUS_CONFIG} />
                  </td>
                  <td className="border-b border-line/70 px-5 py-4 align-middle text-right min-w-0">
                    <div className="flex items-center justify-end gap-2">
                      <Button variant="ghost" size="icon-sm" onClick={() => navigate(`/recruitment/job-requirements/${j.id}`)} aria-label="View">
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon-sm" onClick={() => handleEdit(j.id)} aria-label="Edit">
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button variant="danger" size="icon-sm" onClick={() => handleDelete(j.id)} aria-label="Delete">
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
        <JobRequirementForm
          initialData={editingJob}
          onSave={handleSave}
          onClose={() => setShowForm(false)}
          mode={editMode ? 'edit' : 'add'}
        />
      )}

      <ConfirmDialog
        open={showDelete}
        onClose={() => setShowDelete(false)}
        onConfirm={handleConfirmDelete}
        title="Delete Job Requirement"
        description="Are you sure you want to delete this job requirement? Shortlisted candidates for this job will also be removed."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        danger
      />
    </PageShell>
  )
}
