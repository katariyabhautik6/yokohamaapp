import { useEffect, useMemo, useState } from 'react'
import { CalendarOff, CheckCircle2, Plus, XCircle } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { canAccessPath } from '../../data/roles'
import { reviewLeaveRequest, submitLeaveRequest } from '../../lib/hrEngine'
import { readJson } from '../../lib/storage'
import type { Employee, LeaveRequest, LeaveType } from '../../types'
import { Avatar } from '../ui/Avatar'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Modal } from '../ui/Modal'
import { Select } from '../ui/Select'

export function LeaveRequestsModal() {
  const { leaveModalOpen, setLeaveModalOpen, activeRole, notify, addQuickEntry } = useApp()
  const [requests, setRequests] = useState<LeaveRequest[]>(
    () => readJson<LeaveRequest[]>('hr.leaveRequests', [], (v): v is LeaveRequest[] => Array.isArray(v)) || [],
  )
  const employees = useMemo(
    () => readJson<Employee[]>('hr.employees', [], (v): v is Employee[] => Array.isArray(v)) || [],
    [leaveModalOpen],
  )

  const [tab, setTab] = useState<'list' | 'apply'>('list')
  const [empId, setEmpId] = useState('')
  const [leaveType, setLeaveType] = useState<LeaveType>('casual')
  const [fromDate, setFromDate] = useState('2026-12-03')
  const [toDate, setToDate] = useState('2026-12-03')
  const [reason, setReason] = useState('')

  useEffect(() => {
    const sync = () => {
      const latest = readJson<LeaveRequest[]>('hr.leaveRequests', [], (v): v is LeaveRequest[] => Array.isArray(v)) || []
      setRequests(latest)
    }
    if (leaveModalOpen) {
      sync()
      const selfEmp = employees.find((e) => e.employeeCode === activeRole.profile.employeeCode)
      setEmpId(selfEmp?.id ?? employees[0]?.id ?? '')
    }
    window.addEventListener('yokohama:leave-updated', sync)
    return () => window.removeEventListener('yokohama:leave-updated', sync)
  }, [leaveModalOpen, employees, activeRole.profile.employeeCode])

  const canApprove =
    canAccessPath(activeRole.id, '/hr/attendance/import') ||
    activeRole.id === 'back-office' ||
    activeRole.id === 'management-accounts'

  const handleApply = () => {
    const emp = employees.find((e) => e.id === empId) || employees[0]
    if (!emp) return
    if (!reason.trim()) {
      notify({ tone: 'warning', title: 'Reason required', description: 'Please enter a leave reason.' })
      return
    }
    const created = submitLeaveRequest({
      employee: emp,
      leaveType,
      fromDate,
      toDate: toDate < fromDate ? fromDate : toDate,
      reason,
    })
    addQuickEntry('Leave Applied', `${emp.fullName} requested ${created.days}d ${leaveType} leave`, 'employee')
    setReason('')
    setTab('list')
    notify({
      tone: 'success',
      title: 'Leave request submitted',
      description: `${emp.fullName} · ${created.fromDate} (${created.days} day${created.days > 1 ? 's' : ''})`,
    })
  }

  const handleReview = (id: string, decision: 'approved' | 'rejected') => {
    const updated = reviewLeaveRequest(id, decision, activeRole.userName)
    if (!updated) return
    addQuickEntry(
      `Leave ${decision === 'approved' ? 'Approved' : 'Rejected'}`,
      `${updated.employeeName} (${updated.fromDate} to ${updated.toDate})`,
      'employee',
    )
    notify({
      tone: decision === 'approved' ? 'success' : 'info',
      title: decision === 'approved' ? 'Leave approved & synced' : 'Leave rejected',
      description:
        decision === 'approved'
          ? `${updated.employeeName}'s attendance automatically updated to On Leave.`
          : `${updated.employeeName}'s request was declined.`,
    })
  }

  return (
    <Modal
      open={leaveModalOpen}
      onClose={() => setLeaveModalOpen(false)}
      title="Leave Requests & Approvals"
      description="Approving a leave request automatically syncs On Leave records in Attendance & Dashboard."
      size="md"
      footer={
        tab === 'apply' ? (
          <>
            <Button variant="secondary" onClick={() => setTab('list')}>
              Back to List
            </Button>
            <Button variant="primary" onClick={handleApply}>
              Submit Leave Request
            </Button>
          </>
        ) : (
          <>
            <Button variant="secondary" onClick={() => setLeaveModalOpen(false)}>
              Close
            </Button>
            <Button variant="primary" onClick={() => setTab('apply')}>
              <Plus className="h-4 w-4 mr-1.5" /> Apply Leave
            </Button>
          </>
        )
      }
    >
      {tab === 'apply' ? (
        <div className="space-y-3.5">
          <div>
            <label className="text-xs font-medium text-ink mb-1 block">Employee</label>
            <Select
              value={empId}
              onChange={(e) => setEmpId(e.target.value)}
              disabled={activeRole.id === 'employee'}
              options={employees.map((e) => ({
                value: e.id,
                label: `${e.fullName} (${e.employeeCode})`,
              }))}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-ink mb-1 block">Leave Type</label>
            <Select
              value={leaveType}
              onChange={(e) => setLeaveType(e.target.value as LeaveType)}
            >
              <option value="casual">Casual Leave (CL)</option>
              <option value="sick">Sick Leave (SL)</option>
              <option value="earned">Earned Leave (EL)</option>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-ink mb-1 block">From Date</label>
              <Input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
            </div>
            <div>
              <label className="text-xs font-medium text-ink mb-1 block">To Date</label>
              <Input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} />
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-ink mb-1 block">Reason *</label>
            <Input
              placeholder="e.g. Medical checkup, family travel..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </div>
        </div>
      ) : (
        <div className="space-y-2.5">
          {requests.length === 0 ? (
            <div className="rounded-xl border border-dashed border-line p-6 text-center text-xs text-muted">
              <CalendarOff className="mx-auto h-7 w-7 text-faint mb-2" />
              No leave requests submitted yet.
            </div>
          ) : (
            requests.map((req) => (
              <div
                key={req.id}
                className="rounded-2xl border border-line bg-canvas/50 p-3 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Avatar name={req.employeeName} size="sm" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-ink truncate">
                        {req.employeeName} ({req.employeeCode})
                      </p>
                      <p className="text-[11px] text-muted">
                        {req.fromDate === req.toDate ? req.fromDate : `${req.fromDate} → ${req.toDate}`} ·{' '}
                        <span className="capitalize font-medium">{req.leaveType}</span> ({req.days}d)
                      </p>
                    </div>
                  </div>
                  <Badge
                    tone={
                      req.status === 'approved' ? 'sage' : req.status === 'rejected' ? 'danger' : 'gold'
                    }
                    dot
                  >
                    {req.status.charAt(0).toUpperCase() + req.status.slice(1)}
                  </Badge>
                </div>

                <p className="text-xs text-ink/90 bg-surface rounded-xl px-2.5 py-2 border border-line/60">
                  {req.reason}
                </p>

                {req.status === 'pending' && canApprove && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleReview(req.id, 'approved')}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-sage py-1.5 text-xs font-semibold text-white hover:brightness-95"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Approve & Sync
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReview(req.id, 'rejected')}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-danger/40 bg-danger/10 py-1.5 text-xs font-semibold text-danger hover:bg-danger/20"
                    >
                      <XCircle className="h-3.5 w-3.5" /> Reject
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </Modal>
  )
}
