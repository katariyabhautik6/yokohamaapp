import {
  CalendarClock,
  Search,
  Filter,
  Trash2,
  Edit2,
  Plus,
  AlertCircle,
  XCircle,
} from 'lucide-react'
import { useState, useMemo } from 'react'
import { useApp } from '../context/AppContext'
import { useNavigate } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Select } from '../components/ui/Select'
import { PageShell } from '../components/layout/PageShell'
import { EmptyState } from '../components/ui/EmptyState'
import { useRecruitmentStorage } from '../hooks/useRecruitmentStorage'
import { FollowUpForm } from '../components/recruitment/FollowUpForm'
import { ConfirmDialog } from '../components/recruitment/ConfirmDialog'
import {
  FOLLOWUP_STATUS_CONFIG,
  StatusBadge,
  formatDateTime,
  isOverdue,
} from '../components/recruitment/recruitmentUtils'

export function FollowUpsPage() {
  const { addQuickEntry, notify, isMobileShell } = useApp()
  const {
    candidates,
    jobRequirements,
    followUps,
    addFollowUp,
    updateFollowUp,
    deleteFollowUp,
    hideCandidateForJob,
  } = useRecruitmentStorage()
  const navigate = useNavigate()

  const [showForm, setShowForm] = useState(false)
  const [editMode, setEditMode] = useState(false)
  const [editingFollowUp, setEditingFollowUp] = useState<any>(null)
  const [showDelete, setShowDelete] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [overdueOnly, setOverdueOnly] = useState(false)

  const filtered = useMemo(() => {
    return followUps.filter((f) => {
      const term = search.toLowerCase()
      const matchesSearch =
        !term ||
        f.candidateName.toLowerCase().includes(term) ||
        (f.jobRequirementTitle && f.jobRequirementTitle.toLowerCase().includes(term)) ||
        f.assignedStaff.toLowerCase().includes(term)
      const matchesStatus = !statusFilter || f.callStatus === statusFilter
      const matchesOverdue = !overdueOnly || isOverdue(f.followUpDate)
      return matchesSearch && matchesStatus && matchesOverdue
    })
  }, [followUps, search, statusFilter, overdueOnly])

  const handleAdd = () => {
    setEditMode(false)
    setEditingFollowUp(null)
    setShowForm(true)
    addQuickEntry('Schedule Follow-up', 'Opened follow-up scheduler from follow-ups page.', 'followup')
  }

  const handleEdit = (id: string) => {
    const f = followUps.find((x) => x.id === id)
    if (f) {
      setEditMode(true)
      setEditingFollowUp(f)
      setShowForm(true)
    }
  }

  const handleDelete = (id: string) => {
    setDeleteId(id)
    setShowDelete(true)
  }

  const handleConfirmDelete = () => {
    if (deleteId) {
      deleteFollowUp(deleteId)
      notify({ tone: 'success', title: 'Follow-up Deleted', description: 'Follow-up record removed.' })
      setShowDelete(false)
      setDeleteId(null)
    }
  }

  const handleMarkNotInterested = (f: any) => {
    updateFollowUp(f.id, {
      callStatus: 'not-interested',
      remarks: f.remarks ? `${f.remarks} · Marked Not Interested` : 'Marked Not Interested for this requirement',
    })
    if (f.jobRequirementId && f.candidateId) {
      hideCandidateForJob(f.jobRequirementId, f.candidateId)
    }
    notify({
      tone: 'info',
      title: 'Marked Not Interested',
      description: `${f.candidateName} hidden for this requirement (profile stays in database for future jobs).`,
    })
  }

  const handleSave = (data: any) => {
    if (editMode && editingFollowUp) {
      updateFollowUp(editingFollowUp.id, data)
      notify({ tone: 'success', title: 'Follow-up Updated', description: 'Follow-up record has been updated.' })
    } else {
      addFollowUp(data)
      notify({ tone: 'success', title: 'Follow-up Added', description: 'Follow-up record saved.' })
    }
    setShowForm(false)
    setEditMode(false)
    setEditingFollowUp(null)
  }

  const statusOptions = [
    { value: 'not-contacted', label: 'Not Contacted' },
    { value: 'called', label: 'Called' },
    { value: 'interested', label: 'Interested' },
    { value: 'not-interested', label: 'Not Interested' },
    { value: 'no-response', label: 'No Response' },
    { value: 'interview-scheduled', label: 'Interview Scheduled' },
    { value: 'selected', label: 'Selected' },
    { value: 'rejected', label: 'Rejected' },
  ]

  const overdueCount = followUps.filter((f) => isOverdue(f.followUpDate) && f.callStatus !== 'selected' && f.callStatus !== 'rejected').length

  return (
    <PageShell
      title="Follow-ups"
      description="Manage candidate touchpoints and follow-up actions. Track call status, remarks and next follow-up dates."
      crumbs={[{ label: 'Recruitment' }, { label: 'Follow-ups' }]}
      icon={<CalendarClock className="h-6 w-6" />}
    >
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="primary" onClick={handleAdd} leadingIcon={<Plus className="h-4 w-4" />}>
            Schedule Follow-up
          </Button>
          <Button onClick={() => navigate('/recruitment')}>Back to Overview</Button>
        </div>
        <div className="relative w-full lg:flex-1 lg:max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-faint" />
          <input
            type="search"
            placeholder="Search by candidate, job or staff…"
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
        <Button
          variant={overdueOnly ? 'secondary' : 'ghost'}
          size="sm"
          onClick={() => setOverdueOnly(!overdueOnly)}
        >
          <AlertCircle className="h-4 w-4 mr-2" />
          Show Overdue Only ({overdueCount})
        </Button>
        <Button variant="secondary" size="sm" onClick={() => {
          setSearch('')
          setStatusFilter('')
          setOverdueOnly(false)
        }}>
          <Filter className="h-4 w-4 mr-2" /> Clear All
        </Button>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<CalendarClock />}
          title="No follow-ups match your filters"
          description="Schedule your first follow-up to start tracking candidate touchpoints."
          primaryAction={{
            label: 'Schedule Follow-up',
            onClick: handleAdd,
            icon: <Plus className="h-4 w-4" />,
          }}
        />
      ) : isMobileShell ? (
        <div className="mt-4 space-y-2.5">
          {filtered.map((f) => {
            const overdue = isOverdue(f.followUpDate) && f.callStatus !== 'selected' && f.callStatus !== 'rejected'
            return (
              <Card key={f.id} className={`p-3.5 space-y-2 ${overdue ? 'border-danger/40 bg-danger/5' : ''}`}>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-ink truncate">{f.candidateName}</p>
                    <p className="text-xs text-muted truncate">{f.jobRequirementTitle || 'General Pipeline'} · {f.assignedStaff}</p>
                  </div>
                  <StatusBadge status={f.callStatus} config={FOLLOWUP_STATUS_CONFIG} />
                </div>
                <div className="flex items-center justify-between text-[11px] text-muted">
                  <span>{formatDateTime(f.followUpDate)}</span>
                  {overdue && (
                    <span className="inline-flex items-center gap-1 font-bold text-danger">
                      <AlertCircle className="h-3 w-3" /> Overdue
                    </span>
                  )}
                </div>
                {f.remarks && <p className="text-xs text-ink/80 bg-canvas/50 rounded-xl px-2.5 py-1.5">{f.remarks}</p>}
                <div className="flex items-center justify-end gap-2 pt-1">
                  {f.callStatus !== 'not-interested' && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-danger hover:bg-danger/10"
                      onClick={() => handleMarkNotInterested(f)}
                    >
                      <XCircle className="h-3.5 w-3.5 mr-1" /> Not Interested
                    </Button>
                  )}
                  <Button variant="secondary" size="sm" onClick={() => handleEdit(f.id)}>
                    <Edit2 className="h-3.5 w-3.5 mr-1" /> Update
                  </Button>
                  <Button variant="ghost" size="sm" className="text-danger hover:text-danger" onClick={() => handleDelete(f.id)}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </Card>
            )
          })}
        </div>
      ) : (
        <div className="overflow-x-auto mt-4">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-line bg-canvas/60">
                <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-faint">Candidate</th>
                <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-faint">Job</th>
                <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-faint">Follow-Up Date</th>
                <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-faint">Call Status</th>
                <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-faint">Assigned Staff</th>
                <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-faint">Remarks</th>
                <th className="text-right pr-5 text-[11px] font-semibold uppercase tracking-wider text-faint">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((f) => {
                const overdue = isOverdue(f.followUpDate) && f.callStatus !== 'selected' && f.callStatus !== 'rejected'
                return (
                  <tr
                    key={f.id}
                    className={`border-b border-line/60 hover:bg-canvas/50 transition-colors ${overdue ? 'bg-danger/5' : ''}`}
                  >
                    <td className="border-b border-line/70 px-5 py-4 align-middle text-ink min-w-0">{f.candidateName}</td>
                    <td className="border-b border-line/70 px-5 py-4 align-middle text-muted min-w-0">{f.jobRequirementTitle || '-'}</td>
                    <td className="border-b border-line/70 px-5 py-4 align-middle text-ink text-xs min-w-0">
                      {formatDateTime(f.followUpDate)}
                      {overdue && <span className="ml-1 inline-flex items-center gap-1 text-danger"><AlertCircle className="h-3 w-3" /><span className="text-[10px] font-bold">Overdue</span></span>}
                    </td>
                    <td className="border-b border-line/70 px-5 py-4 align-middle min-w-0">
                      <StatusBadge status={f.callStatus} config={FOLLOWUP_STATUS_CONFIG} />
                    </td>
                    <td className="border-b border-line/70 px-5 py-4 align-middle text-muted text-xs min-w-0">{f.assignedStaff}</td>
                    <td className="border-b border-line/70 px-5 py-4 align-middle text-muted min-w-0">{f.remarks || '-'}</td>
                    <td className="border-b border-line/70 px-5 py-4 align-middle text-right min-w-0">
                      <div className="flex items-center justify-end gap-2">
                        {f.callStatus !== 'not-interested' && (
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            className="text-danger hover:bg-danger/10"
                            onClick={() => handleMarkNotInterested(f)}
                            title="Mark Not Interested & hide for this job"
                            aria-label="Mark Not Interested"
                          >
                            <XCircle className="h-4 w-4" />
                          </Button>
                        )}
                        <Button variant="ghost" size="icon-sm" onClick={() => handleEdit(f.id)} aria-label="Edit">
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button variant="danger" size="icon-sm" onClick={() => handleDelete(f.id)} aria-label="Delete">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {showForm && (
        <FollowUpForm
          initialData={editingFollowUp}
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
        title="Delete Follow-up"
        description="Are you sure you want to delete this follow-up record?"
        confirmLabel="Delete"
        cancelLabel="Cancel"
        danger
      />
    </PageShell>
  )
}