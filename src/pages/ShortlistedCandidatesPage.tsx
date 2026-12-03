import {
  ClipboardList,
  Search,
  Filter,
  Trash2,
  Edit2,
  Plus,
  CheckCircle2,
} from 'lucide-react'
import { useState, useMemo } from 'react'
import { useApp } from '../context/AppContext'
import { useNavigate } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { Select } from '../components/ui/Select'
import { PageShell } from '../components/layout/PageShell'
import { EmptyState } from '../components/ui/EmptyState'
import { useRecruitmentStorage } from '../hooks/useRecruitmentStorage'
import { ShortlistForm } from '../components/recruitment/ShortlistForm'
import { ConfirmDialog } from '../components/recruitment/ConfirmDialog'
import {
  INTERVIEW_STATUS_CONFIG,
  StatusBadge,
  formatDate,
} from '../components/recruitment/recruitmentUtils'

export function ShortlistedCandidatesPage() {
  const { addQuickEntry, notify } = useApp()
  const {
    shortlisted,
    addToShortlist,
    updateShortlistInterviewStatus,
    removeFromShortlist,
    candidates,
    jobRequirements,
  } = useRecruitmentStorage()
  const navigate = useNavigate()

  const [showForm, setShowForm] = useState(false)
  const [editMode, setEditMode] = useState(false)
  const [editingEntry, setEditingEntry] = useState<any>(null)
  const [showDelete, setShowDelete] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [interviewStatusFilter, setInterviewStatusFilter] = useState('')

  const filtered = useMemo(() => {
    return shortlisted.filter((s) => {
      const term = search.toLowerCase()
      const matchesSearch =
        !term ||
        s.candidateName.toLowerCase().includes(term) ||
        s.jobTitle.toLowerCase().includes(term) ||
        s.assignedStaff.toLowerCase().includes(term)
      const matchesStatus = !interviewStatusFilter || s.interviewStatus === interviewStatusFilter
      return matchesSearch && matchesStatus
    })
  }, [shortlisted, search, interviewStatusFilter])

  const handleAdd = () => {
    setEditMode(false)
    setEditingEntry(null)
    setShowForm(true)
    addQuickEntry('Add to Shortlist', 'Opened shortlist form from shortlisted candidates page.', 'candidate')
  }

  const handleEdit = (id: string) => {
    const s = shortlisted.find((x) => x.id === id)
    if (s) {
      setEditMode(true)
      setEditingEntry(s)
      setShowForm(true)
    }
  }

  const handleDelete = (id: string) => {
    setDeleteId(id)
    setShowDelete(true)
  }

  const handleConfirmDelete = () => {
    if (deleteId) {
      removeFromShortlist(deleteId)
      notify({ tone: 'success', title: 'Removed from Shortlist', description: 'Candidate removed from shortlist.' })
      setShowDelete(false)
      setDeleteId(null)
    }
  }

  const handleSave = (data: any) => {
    if (editMode && editingEntry) {
      updateShortlistInterviewStatus(editingEntry.id, data.interviewStatus)
      notify({ tone: 'success', title: 'Shortlist Updated', description: 'Interview status has been updated.' })
    } else {
      addToShortlist(data)
      notify({ tone: 'success', title: 'Added to Shortlist', description: 'Candidate added to shortlist.' })
    }
    setShowForm(false)
    setEditMode(false)
    setEditingEntry(null)
  }

  const statusOptions = [
    { value: 'scheduled', label: 'Scheduled' },
    { value: 'completed', label: 'Completed' },
    { value: 'passed', label: 'Passed' },
    { value: 'failed', label: 'Failed' },
    { value: 'pending', label: 'Pending' },
  ]

  return (
    <PageShell
      title="Shortlisted Candidates"
      description="Manage candidates who have been shortlisted for job requirements. Track interview status and hiring progress."
      crumbs={[{ label: 'Recruitment' }, { label: 'Shortlisted Candidates' }]}
      icon={<ClipboardList className="h-6 w-6" />}
    >
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
        <div className="flex items-center gap-2">
          <Button variant="primary" onClick={handleAdd} leadingIcon={<Plus className="h-4 w-4" />}>
            Add to Shortlist
          </Button>
          <Button onClick={() => navigate('/recruitment')}>Back to Overview</Button>
        </div>
        <div className="relative hidden lg:block flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-faint" />
          <input
            type="search"
            placeholder="Search by candidate name or job title…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-9 pl-9 pr-4 rounded-xl border border-line bg-surface text-sm text-ink placeholder-faint/60 focus:outline-none focus:border-brand/60 w-full"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 mt-4">
        <label className="text-xs font-semibold text-faint">Interview Status</label>
        <Select
          value={interviewStatusFilter}
          onChange={(e) => setInterviewStatusFilter(e.target.value)}
          className="h-9 w-40"
        >
          <option value="">All Status</option>
          {statusOptions.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </Select>
        <Button variant="secondary" size="sm" onClick={() => {
          setSearch('')
          setInterviewStatusFilter('')
        }}>
          <Filter className="h-4 w-4 mr-2" /> Clear All
        </Button>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<CheckCircle2 />}
          title="No shortlisted candidates"
          description="Shortlist candidates from their profile page or add them directly here."
          primaryAction={{
            label: 'Add to Shortlist',
            onClick: handleAdd,
            icon: <Plus className="h-4 w-4" />,
          }}
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-line bg-canvas/60">
                <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-faint">Candidate</th>
                <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-faint">Job Title</th>
                <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-faint">Qualification</th>
                <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-faint">Skills</th>
                <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-faint">Experience</th>
                <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-faint">Assigned Staff</th>
                <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-faint">Shortlist Date</th>
                <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-faint">Interview Status</th>
                <th className="text-right pr-5 text-[11px] font-semibold uppercase tracking-wider text-faint">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((s) => (
                <tr key={s.id} className="border-b border-line/60 hover:bg-canvas/50 transition-colors">
                  <td className="border-b border-line/70 px-5 py-4 align-middle text-ink min-w-0">{s.candidateName}</td>
                  <td className="border-b border-line/70 px-5 py-4 align-middle text-ink min-w-0">{s.jobTitle}</td>
                  <td className="border-b border-line/70 px-5 py-4 align-middle text-muted min-w-0">{s.qualification || '-'}</td>
                  <td className="border-b border-line/70 px-5 py-4 align-middle text-muted text-xs min-w-0">{s.skills || '-'}</td>
                  <td className="border-b border-line/70 px-5 py-4 align-middle text-muted text-xs min-w-0">{s.experience || '-'}</td>
                  <td className="border-b border-line/70 px-5 py-4 align-middle text-muted text-xs min-w-0">{s.assignedStaff}</td>
                  <td className="border-b border-line/70 px-5 py-4 align-middle text-muted text-xs min-w-0">{formatDate(s.shortlistDate)}</td>
                  <td className="border-b border-line/70 px-5 py-4 align-middle min-w-0">
                    <StatusBadge status={s.interviewStatus} config={INTERVIEW_STATUS_CONFIG} />
                  </td>
                  <td className="border-b border-line/70 px-5 py-4 align-middle text-right min-w-0">
                    <div className="flex items-center justify-end gap-2">
                      <Button variant="ghost" size="icon-sm" onClick={() => handleEdit(s.id)} aria-label="Edit">
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button variant="danger" size="icon-sm" onClick={() => handleDelete(s.id)} aria-label="Remove">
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
        <ShortlistForm
          initialData={editingEntry}
          candidates={candidates}
          jobs={jobRequirements}
          onSave={handleSave}
          onClose={() => setShowForm(false)}
          mode={editMode ? 'edit' : 'add'}
        />
      )}

      <ConfirmDialog
        open={showDelete}
        onClose={() => setShowDelete(false)}
        onConfirm={handleConfirmDelete}
        title="Remove from Shortlist"
        description="Are you sure you want to remove this candidate from the shortlist?"
        confirmLabel="Remove"
        cancelLabel="Cancel"
        danger
      />
    </PageShell>
  )
}
