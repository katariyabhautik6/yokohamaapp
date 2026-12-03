import { useMemo, useState } from 'react'
import { CalendarDays, Plus, Search, Upload } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { canAccessPath } from '../data/roles'
import { readJson, writeJson } from '../lib/storage'
import { useCompanySiteData } from '../hooks/useEmployeeMaster'
import type { Attendance, AttendanceStatus, Employee } from '../types'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { Modal } from '../components/ui/Modal'
import { Select } from '../components/ui/Select'
import { PageShell } from '../components/layout/PageShell'

const STATUS_BADGE: Record<AttendanceStatus, { label: string; tone: 'sage' | 'danger' | 'gold' | 'sky' | 'neutral' }> = {
  present: { label: 'Present', tone: 'sage' },
  absent: { label: 'Absent', tone: 'danger' },
  'half-day': { label: 'Half-Day', tone: 'gold' },
  leave: { label: 'On Leave', tone: 'sky' },
  late: { label: 'Late', tone: 'gold' },
  pending: { label: 'Pending', tone: 'neutral' },
}

export function AttendancePage() {
  const { activeRole, notify } = useApp()
  const navigate = useNavigate()
  const { companies, sites } = useCompanySiteData()
  const employees = readJson<Employee[]>('hr.employees', [], (v): v is Employee[] => Array.isArray(v)) || []
  const [records, setRecords] = useState<Attendance[]>(
    () => readJson<Attendance[]>('hr.attendance', [], (v): v is Attendance[] => Array.isArray(v)) || [],
  )

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | AttendanceStatus>('all')
  const [siteFilter, setSiteFilter] = useState('all')
  const [markOpen, setMarkOpen] = useState(false)
  const [formEmployeeId, setFormEmployeeId] = useState(employees[0]?.id ?? '')
  const [formDate, setFormDate] = useState('2026-12-03')
  const [formStatus, setFormStatus] = useState<AttendanceStatus>('present')
  const [formRemarks, setFormRemarks] = useState('')

  const canManageAttendance = canAccessPath(activeRole.id, '/hr/attendance/import')

  const siteName = (id: string) => sites.find((s: any) => s.id === id)?.name ?? id
  const companyName = (id: string) => companies.find((c: any) => c.id === id)?.name ?? id

  const filtered = useMemo(() => {
    return records.filter((rec) => {
      if (activeRole.id === 'employee' && rec.employeeCode !== activeRole.profile.employeeCode) {
        return false
      }
      const matchesSearch =
        !search.trim() ||
        rec.employeeName.toLowerCase().includes(search.toLowerCase()) ||
        rec.employeeCode.toLowerCase().includes(search.toLowerCase())
      const matchesStatus = statusFilter === 'all' || rec.status === statusFilter
      const matchesSite = siteFilter === 'all' || rec.workSite === siteFilter
      return matchesSearch && matchesStatus && matchesSite
    })
  }, [records, activeRole, search, statusFilter, siteFilter])

  const stats = useMemo(() => {
    const base = activeRole.id === 'employee' ? filtered : records
    return {
      total: base.length,
      present: base.filter((r) => r.status === 'present').length,
      absent: base.filter((r) => r.status === 'absent').length,
      leave: base.filter((r) => r.status === 'leave' || r.status === 'half-day').length,
    }
  }, [records, filtered, activeRole.id])

  const handleMarkAttendance = () => {
    const emp = employees.find((e) => e.id === formEmployeeId)
    if (!emp) return
    const now = new Date().toISOString()
    const nextRecord: Attendance = {
      id: `att-${Date.now().toString(36)}`,
      employeeId: emp.id,
      employeeCode: emp.employeeCode,
      employeeName: emp.fullName,
      company: emp.company,
      workSite: emp.workSite,
      date: formDate,
      status: formStatus,
      source: 'manual',
      remarks: formRemarks.trim() || undefined,
      createdAt: now,
      updatedAt: now,
    }
    const updated = [nextRecord, ...records]
    setRecords(updated)
    writeJson('hr.attendance', updated)
    setMarkOpen(false)
    setFormRemarks('')
    notify({
      tone: 'success',
      title: 'Attendance marked',
      description: `${emp.fullName} (${emp.employeeCode}) marked ${formStatus} for ${formDate}.`,
    })
  }

  return (
    <PageShell
      title="Attendance"
      description="Daily attendance capture, imports and monthly summaries. Attendance feeds directly into payroll processing."
      crumbs={[{ label: 'HR & Wages' }, { label: 'Attendance' }]}
      icon={<CalendarDays className="h-6 w-6" />}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex flex-wrap items-center gap-2">
          {canManageAttendance && (
            <>
              <Button variant="primary" onClick={() => setMarkOpen(true)}>
                <Plus className="h-4 w-4 mr-2" /> Mark Attendance
              </Button>
              <Button variant="secondary" onClick={() => navigate('/hr/attendance/import')}>
                <Upload className="h-4 w-4 mr-2" /> Import Sheet
              </Button>
            </>
          )}
          <Button onClick={() => navigate('/dashboard')}>Back to Dashboard</Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 mb-5">
        <Card className="p-4">
          <p className="text-xs text-muted mb-1">Recorded Entries</p>
          <p className="font-display text-2xl font-bold text-ink">{stats.total}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted mb-1">Present</p>
          <p className="font-display text-2xl font-bold text-sage">{stats.present}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted mb-1">Absent</p>
          <p className="font-display text-2xl font-bold text-danger">{stats.absent}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted mb-1">Leave / Half-Day</p>
          <p className="font-display text-2xl font-bold text-sky">{stats.leave}</p>
        </Card>
      </div>

      {/* Filters */}
      <Card className="p-4 mb-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
            <Input
              placeholder="Search employee name or code..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select
            value={siteFilter}
            onChange={(e) => setSiteFilter(e.target.value)}
          >
            <option value="all">All Work Sites</option>
            {sites.map((s: any) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </Select>
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | AttendanceStatus)}
          >
            <option value="all">All Statuses</option>
            <option value="present">Present</option>
            <option value="absent">Absent</option>
            <option value="half-day">Half-Day</option>
            <option value="leave">On Leave</option>
          </Select>
        </div>
      </Card>

      {/* Attendance Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="table-shell">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Company & Site</th>
                <th>Date</th>
                <th>Status</th>
                <th>Source</th>
                <th>Remarks</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center text-muted py-10">
                    No attendance records match your filters.
                  </td>
                </tr>
              ) : (
                filtered.map((rec) => {
                  const badge = STATUS_BADGE[rec.status] ?? STATUS_BADGE.pending
                  return (
                    <tr key={rec.id}>
                      <td>
                        <div className="font-medium text-ink">{rec.employeeName}</div>
                        <div className="text-xs text-muted">{rec.employeeCode}</div>
                      </td>
                      <td>
                        <div className="text-sm text-ink">{companyName(rec.company)}</div>
                        <div className="text-xs text-muted">{siteName(rec.workSite)}</div>
                      </td>
                      <td className="whitespace-nowrap">{rec.date}</td>
                      <td>
                        <Badge tone={badge.tone} dot>
                          {badge.label}
                        </Badge>
                      </td>
                      <td>
                        <Badge tone={rec.source === 'company' ? 'brand' : 'neutral'}>
                          {rec.source === 'company' ? 'Company Import' : 'Manual'}
                        </Badge>
                      </td>
                      <td className="text-xs text-muted">{rec.remarks || '—'}</td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal
        open={markOpen}
        onClose={() => setMarkOpen(false)}
        title="Mark Daily Attendance"
        description="Record attendance for an employee. Company-imported records are preserved separately."
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setMarkOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleMarkAttendance} disabled={!formEmployeeId}>
              Save Attendance
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="text-xs font-medium text-ink mb-1 block">Employee *</label>
            <Select
              value={formEmployeeId}
              onChange={(e) => setFormEmployeeId(e.target.value)}
            >
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.fullName} ({emp.employeeCode})
                </option>
              ))}
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-ink mb-1 block">Date *</label>
              <Input type="date" value={formDate} onChange={(e) => setFormDate(e.target.value)} />
            </div>
            <div>
              <label className="text-xs font-medium text-ink mb-1 block">Status *</label>
              <Select
                value={formStatus}
                onChange={(e) => setFormStatus(e.target.value as AttendanceStatus)}
              >
                <option value="present">Present</option>
                <option value="absent">Absent</option>
                <option value="half-day">Half-Day</option>
                <option value="leave">On Leave</option>
              </Select>
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-ink mb-1 block">Remarks</label>
            <Input
              placeholder="Shift, gate or leave note..."
              value={formRemarks}
              onChange={(e) => setFormRemarks(e.target.value)}
            />
          </div>
        </div>
      </Modal>
    </PageShell>
  )
}
