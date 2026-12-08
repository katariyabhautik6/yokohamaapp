import { useEffect, useMemo, useState } from 'react'
import {
  CalendarDays,
  CalendarOff,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  Fingerprint,
  Mail,
  Plus,
  Search,
  TrendingUp,
  Upload,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { canAccessPath } from '../data/roles'
import {
  computeEmployeeMonthlySnapshot,
  evaluateAttendanceTiming,
  SHIFTS,
} from '../lib/hrEngine'
import { readJson, writeJson } from '../lib/storage'
import { initials } from '../lib/utils'
import { useCompanySiteData } from '../hooks/useEmployeeMaster'
import type { AdvanceSalaryEntry, Attendance, AttendanceStatus, Employee, ShiftId } from '../types'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { Modal } from '../components/ui/Modal'
import { Select } from '../components/ui/Select'
import { PageShell } from '../components/layout/PageShell'

const STATUS_BADGE: Record<
  AttendanceStatus,
  { label: string; tone: 'sage' | 'danger' | 'gold' | 'sky' | 'neutral'; pillClass: string }
> = {
  present: {
    label: 'Present',
    tone: 'sage',
    pillClass: 'bg-sage/15 text-sage',
  },
  absent: {
    label: 'Absent',
    tone: 'danger',
    pillClass: 'bg-danger/15 text-danger',
  },
  'half-day': {
    label: 'Half-Day',
    tone: 'sky',
    pillClass: 'bg-sky/15 text-sky',
  },
  leave: {
    label: 'On Leave',
    tone: 'gold',
    pillClass: 'bg-gold/15 text-gold',
  },
  late: {
    label: 'Late',
    tone: 'sky',
    pillClass: 'bg-sky/15 text-sky',
  },
  pending: {
    label: 'Pending',
    tone: 'neutral',
    pillClass: 'bg-canvas text-muted',
  },
}

const AVATAR_PALETTE = [
  'bg-[#2563EB]',
  'bg-[#6366F1]',
  'bg-[#F26522]',
  'bg-[#F59E0B]',
  'bg-[#EF4444]',
  'bg-[#10B981]',
]

function toIsoDate(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function getWeekDays(isoDate: string) {
  const base = new Date(`${isoDate}T00:00:00`)
  const valid = Number.isNaN(base.getTime()) ? new Date('2026-12-02T00:00:00') : base
  const dayOfWeek = valid.getDay() // 0 (Sun) .. 6 (Sat)
  const sunday = new Date(valid)
  sunday.setDate(valid.getDate() - dayOfWeek)

  return Array.from({ length: 7 }, (_, idx) => {
    const d = new Date(sunday)
    d.setDate(sunday.getDate() + idx)
    return {
      iso: toIsoDate(d),
      weekday: d.toLocaleDateString('en-US', { weekday: 'short' }),
      dayNum: String(d.getDate()).padStart(2, '0'),
    }
  })
}

export function AttendancePage() {
  const { activeRole, notify, addQuickEntry, isMobileShell, setLeaveModalOpen } = useApp()
  const navigate = useNavigate()
  const { companies, sites } = useCompanySiteData()
  const employees = useMemo(
    () => readJson<Employee[]>('hr.employees', [], (v): v is Employee[] => Array.isArray(v)) || [],
    [],
  )
  const advances = useMemo(
    () => readJson<AdvanceSalaryEntry[]>('hr.advanceRequests', [], (v): v is AdvanceSalaryEntry[] => Array.isArray(v)) || [],
    [],
  )
  const [records, setRecords] = useState<Attendance[]>(
    () => readJson<Attendance[]>('hr.attendance', [], (v): v is Attendance[] => Array.isArray(v)) || [],
  )

  useEffect(() => {
    const sync = () => {
      const latest = readJson<Attendance[]>('hr.attendance', [], (v): v is Attendance[] => Array.isArray(v)) || []
      setRecords(latest)
    }
    window.addEventListener('crown:attendance-updated', sync)
    return () => window.removeEventListener('crown:attendance-updated', sync)
  }, [])

  const [selectedDate, setSelectedDate] = useState('2026-12-02')
  const [attViewMode, setAttViewMode] = useState<'daily' | 'monthly' | 'history'>('daily')
  const [search, setSearch] = useState('')
  const [showSearch, setShowSearch] = useState(false)
  const [statusFilter, setStatusFilter] = useState<'all' | AttendanceStatus>('all')
  const [siteFilter, setSiteFilter] = useState('all')

  const [markOpen, setMarkOpen] = useState(false)
  const [quickEmpId, setQuickEmpId] = useState<string | null>(null)
  const [formEmployeeId, setFormEmployeeId] = useState(employees[0]?.id ?? '')
  const [formDate, setFormDate] = useState('2026-12-02')
  const [formStatus, setFormStatus] = useState<AttendanceStatus>('present')
  const [formShift, setFormShift] = useState<ShiftId>('general')
  const [formCheckIn, setFormCheckIn] = useState('09:00')
  const [formCheckOut, setFormCheckOut] = useState('18:00')
  const [formRemarks, setFormRemarks] = useState('')

  const timingPreview = useMemo(
    () => evaluateAttendanceTiming(formShift, formCheckIn, formCheckOut),
    [formShift, formCheckIn, formCheckOut],
  )

  const canManageAttendance = canAccessPath(activeRole.id, '/hr/attendance/import')
  const weekDays = useMemo(() => getWeekDays(selectedDate), [selectedDate])

  const siteName = (id: string) => sites.find((s: any) => s.id === id)?.name ?? id
  const shortSiteName = (id: string) => siteName(id).split('·')[0].trim()
  const companyName = (id: string) => companies.find((c: any) => c.id === id)?.name ?? id

  // Daily snapshot across employees for selectedDate
  const dailyRows = useMemo(() => {
    const visibleEmployees =
      activeRole.id === 'employee'
        ? employees.filter((e) => e.employeeCode === activeRole.profile.employeeCode)
        : employees
    const dateLogs = records.filter((a) => a.date === selectedDate)

    const mapped = visibleEmployees.map((emp) => {
      const log = dateLogs.find((a) => a.employeeId === emp.id || a.employeeCode === emp.employeeCode)
      const fallbackStatus: AttendanceStatus =
        emp.employmentStatus === 'on-leave' ? 'leave' : emp.employmentStatus === 'inactive' ? 'absent' : 'present'
      const status: AttendanceStatus = log?.status ?? fallbackStatus
      return {
        id: log?.id ?? `snap-${emp.id}-${selectedDate}`,
        employeeId: emp.id,
        employeeCode: emp.employeeCode,
        employeeName: emp.fullName,
        company: emp.company,
        workSite: emp.workSite,
        date: selectedDate,
        status,
        source: log?.source ?? ('manual' as const),
        remarks:
          log?.remarks ??
          (status === 'leave' ? 'On Leave' : status === 'present' ? 'Checked in on shift' : 'Not marked'),
      }
    })

    // Show On Leave / Absent first, then others (matching reference order Suresh Yadav -> Ramesh -> Vikram -> Rahul -> Priya)
    const priority: Record<AttendanceStatus, number> = {
      leave: 0,
      absent: 1,
      'half-day': 2,
      late: 3,
      pending: 4,
      present: 5,
    }
    return mapped.sort((a, b) => priority[a.status] - priority[b.status])
  }, [employees, records, selectedDate, activeRole])

  const stats = useMemo(() => {
    const total = dailyRows.length
    const present = dailyRows.filter((r) => r.status === 'present').length
    const leave = dailyRows.filter((r) => r.status === 'leave').length
    const absent = dailyRows.filter((r) => r.status === 'absent').length
    const halfLate = dailyRows.filter((r) => r.status === 'half-day' || r.status === 'late').length
    const pct = (n: number) => (total > 0 ? Math.round((n / total) * 100) : 0)
    const attendingPct = total > 0 ? Math.round(((present + halfLate * 0.5) / total) * 100) : 0

    return {
      total,
      present,
      leave,
      absent,
      halfLate,
      presentPct: pct(present),
      leavePct: pct(leave),
      absentPct: pct(absent),
      halfLatePct: pct(halfLate),
      attendingPct,
    }
  }, [dailyRows])

  const filteredDaily = useMemo(() => {
    return dailyRows.filter((rec) => {
      const matchesSearch =
        !search.trim() ||
        rec.employeeName.toLowerCase().includes(search.toLowerCase()) ||
        rec.employeeCode.toLowerCase().includes(search.toLowerCase())
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'half-day'
          ? rec.status === 'half-day' || rec.status === 'late'
          : rec.status === statusFilter)
      const matchesSite = siteFilter === 'all' || rec.workSite === siteFilter
      return matchesSearch && matchesStatus && matchesSite
    })
  }, [dailyRows, search, statusFilter, siteFilter])

  const siteBreakdown = useMemo(() => {
    return sites.map((site: any) => {
      const siteRows = dailyRows.filter((r) => r.workSite === site.id)
      const present = siteRows.filter((r) => r.status === 'present').length
      const total = siteRows.length
      const pct = total > 0 ? Math.round((present / total) * 100) : 0
      return {
        id: site.id,
        label: String(site.name ?? site.id).split('·')[0].trim(),
        present,
        total,
        pct,
      }
    })
  }, [sites, dailyRows])

  const shiftWeek = (offsetDays: number) => {
    const d = new Date(`${selectedDate}T00:00:00`)
    d.setDate(d.getDate() + offsetDays)
    setSelectedDate(toIsoDate(d))
  }

  const openMarkModalFor = (empId?: string, currentStatus?: AttendanceStatus) => {
    setFormEmployeeId(empId || employees[0]?.id || '')
    setFormDate(selectedDate)
    setFormStatus(currentStatus || 'present')
    setFormShift('general')
    setFormCheckIn('09:00')
    setFormCheckOut('18:00')
    setFormRemarks('')
    setMarkOpen(true)
  }

  const handleQuickStatusUpdate = (empId: string, nextStatus: AttendanceStatus) => {
    const emp = employees.find((e) => e.id === empId)
    if (!emp) return
    const now = new Date().toISOString()
    const remaining = records.filter((r) => !(r.employeeId === emp.id && r.date === selectedDate))
    const nextRecord: Attendance = {
      id: `att-${Date.now().toString(36)}`,
      employeeId: emp.id,
      employeeCode: emp.employeeCode,
      employeeName: emp.fullName,
      company: emp.company,
      workSite: emp.workSite,
      date: selectedDate,
      status: nextStatus,
      source: 'manual',
      shift: 'general',
      checkInTime: nextStatus === 'present' ? '09:00' : nextStatus === 'late' ? '09:28' : undefined,
      remarks: `${STATUS_BADGE[nextStatus].label} (1-tap update)`,
      createdAt: now,
      updatedAt: now,
    }
    const updated = [nextRecord, ...remaining]
    setRecords(updated)
    writeJson('hr.attendance', updated)
    window.dispatchEvent(new CustomEvent('crown:attendance-updated', { detail: { date: selectedDate } }))
    addQuickEntry('Attendance Updated', `${emp.fullName} marked ${STATUS_BADGE[nextStatus].label} (${selectedDate})`, 'employee')
    setQuickEmpId(null)
    notify({
      tone: 'success',
      title: `${emp.fullName} → ${STATUS_BADGE[nextStatus].label}`,
      description: `Updated for ${selectedDate}. Payroll estimate synced.`,
    })
  }

  const handleBulkMarkPresent = () => {
    const targetEmployees = siteFilter === 'all' ? employees : employees.filter((e) => e.workSite === siteFilter)
    const now = new Date().toISOString()
    let updated = [...records]
    targetEmployees.forEach((emp) => {
      updated = updated.filter((r) => !(r.employeeId === emp.id && r.date === selectedDate))
      updated.unshift({
        id: `att-${Date.now().toString(36)}-${emp.id}`,
        employeeId: emp.id,
        employeeCode: emp.employeeCode,
        employeeName: emp.fullName,
        company: emp.company,
        workSite: emp.workSite,
        date: selectedDate,
        status: 'present',
        source: 'manual',
        shift: 'general',
        checkInTime: '09:00',
        checkOutTime: '18:00',
        workedHours: 9,
        remarks: 'Bulk shift attendance marked',
        createdAt: now,
        updatedAt: now,
      })
    })
    setRecords(updated)
    writeJson('hr.attendance', updated)
    window.dispatchEvent(new CustomEvent('crown:attendance-updated', { detail: { date: selectedDate } }))
    notify({
      tone: 'success',
      title: 'Bulk attendance saved',
      description: `Marked ${targetEmployees.length} employees Present for ${selectedDate}.`,
    })
  }

  const handleMarkAttendance = () => {
    const emp = employees.find((e) => e.id === formEmployeeId)
    if (!emp) return
    const now = new Date().toISOString()
    const remaining = records.filter(
      (r) => !(r.employeeId === emp.id && r.date === formDate),
    )
    const isPresentLike = formStatus === 'present' || formStatus === 'late' || formStatus === 'half-day'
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
      shift: isPresentLike ? formShift : undefined,
      checkInTime: isPresentLike ? formCheckIn : undefined,
      checkOutTime: isPresentLike ? formCheckOut : undefined,
      workedHours: isPresentLike ? timingPreview.workedHours : undefined,
      overtimeHours: isPresentLike ? timingPreview.overtimeHours : undefined,
      lateMinutes: isPresentLike ? timingPreview.lateMinutes : undefined,
      remarks: formRemarks.trim() || (isPresentLike ? timingPreview.summary : `${STATUS_BADGE[formStatus].label} marked`),
      createdAt: now,
      updatedAt: now,
    }
    const updated = [nextRecord, ...remaining]
    setRecords(updated)
    writeJson('hr.attendance', updated)
    setSelectedDate(formDate)
    window.dispatchEvent(new CustomEvent('crown:attendance-updated', { detail: { date: formDate } }))
    addQuickEntry('Attendance Updated', `${emp.fullName} marked ${STATUS_BADGE[formStatus].label} (${formDate})`, 'employee')
    setMarkOpen(false)
    setFormRemarks('')
    notify({
      tone: 'success',
      title: 'Attendance updated',
      description: `${emp.fullName} (${emp.employeeCode}) marked ${STATUS_BADGE[formStatus].label} for ${formDate}.`,
    })
  }

  const handleExportCsv = () => {
    const rows = [
      ['Date', selectedDate, 'Present', stats.present, 'On Leave', stats.leave, 'Absent', stats.absent],
      [],
      ['Employee Code', 'Full Name', 'Company', 'Work Site', 'Status', 'Source', 'Remarks'],
      ...filteredDaily.map((r) => [
        r.employeeCode,
        r.employeeName,
        companyName(r.company),
        siteName(r.workSite),
        STATUS_BADGE[r.status]?.label ?? r.status,
        r.source,
        r.remarks,
      ]),
    ]
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `crown-attendance-${selectedDate}.csv`
    link.click()
    URL.revokeObjectURL(url)
    notify({
      tone: 'success',
      title: 'Attendance CSV exported',
      description: `Exported ${filteredDaily.length} rows for ${selectedDate}.`,
    })
  }

  const handleEmailAttendance = () => {
    const subject = encodeURIComponent(`Crown Pvt. Ltd. Attendance Summary - ${selectedDate}`)
    const summaryLines = [
      `Crown Pvt. Ltd. Attendance Report (${selectedDate})`,
      `Present: ${stats.present} | On Leave: ${stats.leave} | Half-Day/Late: ${stats.halfLate} | Absent: ${stats.absent}`,
      `Attending Rate: ${stats.attendingPct}%`,
      '',
      ...filteredDaily.map(
        (r) => `${r.employeeCode} - ${r.employeeName} (${shortSiteName(r.workSite)}): ${STATUS_BADGE[r.status]?.label ?? r.status}`,
      ),
    ].join('\n')
    const body = encodeURIComponent(summaryLines)
    window.location.href = `mailto:?subject=${subject}&body=${body}`
    navigator.clipboard?.writeText(summaryLines)
    notify({
      tone: 'success',
      title: 'Email draft opened & copied',
      description: `Prepared attendance summary for ${selectedDate} (${filteredDaily.length} employees).`,
    })
  }

  // Dynamic Semi-Circle Arc Geometry (radius 88 around center 115, 110; total arc length = pi * 88 ≈ 276.46)
  const arcSegments = useMemo(() => {
    const radius = 84
    const circumference = Math.PI * radius
    const total = Math.max(stats.total, 1)
    const raw = [
      { key: 'present', count: stats.present, color: '#16A34A' },
      { key: 'leave', count: stats.leave, color: '#F59E0B' },
      { key: 'half', count: stats.halfLate, color: '#2563EB' },
      { key: 'absent', count: stats.absent, color: '#EF4444' },
    ].filter((s) => s.count > 0)

    const gap = raw.length > 1 ? 10 : 0
    const usable = circumference - gap * Math.max(raw.length - 1, 0)
    let offset = 0
    return raw.map((seg) => {
      const length = Math.max(12, (seg.count / total) * usable)
      const item = {
        ...seg,
        dashArray: `${length} ${circumference}`,
        dashOffset: -offset,
      }
      offset += length + gap
      return item
    })
  }, [stats])

  const toggleStatusFilter = (target: AttendanceStatus) => {
    setStatusFilter((prev) => (prev === target ? 'all' : target))
  }

  return (
    <PageShell
      title="Attendance"
      description="Daily attendance capture, imports and monthly summaries. Attendance feeds directly into payroll processing."
      crumbs={[{ label: 'HR & Wages' }, { label: 'Attendance' }]}
      icon={<CalendarDays className="h-6 w-6" />}
    >
      <div className="space-y-4 max-w-6xl mx-auto">
        {/* Desktop Toolbar */}
        {!isMobileShell && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {canManageAttendance && (
              <>
                <Button variant="primary" onClick={() => openMarkModalFor()}>
                  <Plus className="h-4 w-4 mr-2" /> Mark Attendance
                </Button>
                <Button variant="secondary" onClick={handleBulkMarkPresent}>
                  <CheckCheck className="h-4 w-4 mr-2" /> Mark All Present
                </Button>
                <Button variant="secondary" onClick={() => navigate('/hr/attendance/import')}>
                  <Upload className="h-4 w-4 mr-2" /> Import Sheet
                </Button>
              </>
            )}
            <Button variant="secondary" onClick={() => setLeaveModalOpen(true)}>
              <CalendarOff className="h-4 w-4 mr-2" /> Leave Requests
            </Button>
            <Button variant="secondary" onClick={handleExportCsv}>
              <Download className="h-4 w-4 mr-2" /> Reports CSV
            </Button>
            <Button variant="secondary" onClick={handleEmailAttendance}>
              <Mail className="h-4 w-4 mr-2" /> Email Report
            </Button>
            <Button onClick={() => navigate('/dashboard')}>Back to Dashboard</Button>
          </div>
        </div>
        )}

        {/* View Mode Switcher: Daily | Monthly | History */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex rounded-xl border border-line bg-surface p-1">
            {(
              [
                { id: 'daily', label: 'Daily Attendance' },
                { id: 'monthly', label: 'Monthly Summary' },
                { id: 'history', label: 'History Logs' },
              ] as const
            ).map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => setAttViewMode(mode.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  attViewMode === mode.id
                    ? 'bg-brand text-white shadow-sm'
                    : 'text-muted hover:text-ink'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>
          {isMobileShell && (
            <button
              type="button"
              onClick={handleEmailAttendance}
              className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink"
            >
              <Mail className="h-3.5 w-3.5 text-brand" /> Email Attendance
            </button>
          )}
        </div>

        {/* Monthly Calendar Grid & Summary (Matched to Photos 1 Screen 5A & Photo 3 Screen 8) */}
        {attViewMode === 'monthly' && (() => {
          const monthDate = new Date(`${selectedDate.slice(0, 7)}-01T00:00:00`)
          const year = Number.isNaN(monthDate.getTime()) ? 2026 : monthDate.getFullYear()
          const monthIdx = Number.isNaN(monthDate.getTime()) ? 11 : monthDate.getMonth()
          const daysInMonth = new Date(year, monthIdx + 1, 0).getDate()
          const firstDayOffset = (new Date(year, monthIdx, 1).getDay() + 6) % 7 // Mon=0..Sun=6
          const ymPrefix = `${year}-${String(monthIdx + 1).padStart(2, '0')}`
          const monthName = new Date(year, monthIdx, 1).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })

          return (
          <Card className="p-4 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-sm font-bold text-ink">Attendance Calendar · {monthName}</h2>
                <p className="text-[11px] text-muted">Tap any day to inspect or update logs</p>
              </div>
              <Badge tone="brand">{employees.length} Staff</Badge>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold text-faint">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
                <span key={d}>{d}</span>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1.5 text-center text-xs">
              {Array.from({ length: firstDayOffset }).map((_, i) => (
                <span key={`empty-${i}`} />
              ))}
              {Array.from({ length: daysInMonth }, (_, idx) => {
                const dayNum = idx + 1
                const iso = `${ymPrefix}-${String(dayNum).padStart(2, '0')}`
                const dayLogs = records.filter((r) => r.date === iso)
                const hasAbsent = dayLogs.some((r) => r.status === 'absent')
                const hasLeave = dayLogs.some((r) => r.status === 'leave' || r.status === 'half-day')
                const hasPresent = dayLogs.some((r) => r.status === 'present')
                const isSel = iso === selectedDate
                const cellClass = isSel
                  ? 'bg-brand text-white font-bold shadow-sm'
                  : hasAbsent
                    ? 'bg-danger/15 text-danger font-semibold'
                    : hasLeave
                      ? 'bg-gold/15 text-gold font-semibold'
                      : hasPresent
                        ? 'bg-sage/15 text-sage font-semibold'
                        : 'bg-canvas/60 text-muted hover:text-ink'
                return (
                  <button
                    key={iso}
                    type="button"
                    onClick={() => setSelectedDate(iso)}
                    className={`tap-press h-8 rounded-xl flex items-center justify-center transition-colors ${cellClass}`}
                  >
                    {dayNum}
                  </button>
                )
              })}
            </div>

            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-line/70 text-center">
              <div className="rounded-xl bg-sage-soft/60 p-2">
                <p className="text-[10px] text-muted">Present Days</p>
                <p className="font-display text-base font-bold text-sage">{stats.present}</p>
              </div>
              <div className="rounded-xl bg-danger/10 p-2">
                <p className="text-[10px] text-muted">Absent Days</p>
                <p className="font-display text-base font-bold text-danger">{stats.absent}</p>
              </div>
              <div className="rounded-xl bg-gold-soft/60 p-2">
                <p className="text-[10px] text-muted">Half / Leave</p>
                <p className="font-display text-base font-bold text-gold">{stats.halfLate + stats.leave}</p>
              </div>
            </div>

            <div className="divide-y divide-line/60 pt-1">
              {employees.map((emp) => {
                const snap = computeEmployeeMonthlySnapshot(emp, records, advances)
                return (
                  <div key={emp.id} className="py-2 flex items-center justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <p className="font-semibold text-ink truncate">{emp.fullName}</p>
                      <p className="text-[11px] text-muted truncate">{emp.employeeCode} · {shortSiteName(emp.workSite)}</p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0 tabular-nums">
                      <span className="rounded-lg bg-sage/15 text-sage px-2 py-0.5 font-semibold">{snap.presentDays}P</span>
                      <span className="rounded-lg bg-gold/15 text-gold px-2 py-0.5 font-semibold">{snap.leaveDays}L</span>
                      <span className="rounded-lg bg-danger/15 text-danger px-2 py-0.5 font-semibold">{snap.absentDays}A</span>
                    </div>
                  </div>
                )
              })}
            </div>
          </Card>
          )
        })()}

        {attViewMode === 'history' && (
          <Card className="p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-sm font-bold text-ink">Attendance History Logs</h2>
                <p className="text-[11px] text-muted">All past attendance punches &amp; imports ({records.length} entries)</p>
              </div>
            </div>
            <div className="divide-y divide-line/60 max-h-96 overflow-y-auto">
              {[...records]
                .sort((a, b) => b.date.localeCompare(a.date))
                .slice(0, 40)
                .map((rec) => {
                  const badge = STATUS_BADGE[rec.status] ?? STATUS_BADGE.pending
                  return (
                    <div key={rec.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                      <div className="min-w-0">
                        <p className="font-semibold text-ink truncate">{rec.employeeName} ({rec.employeeCode})</p>
                        <p className="text-[11px] text-muted truncate">{rec.date} · {shortSiteName(rec.workSite)} · {rec.remarks || rec.source}</p>
                      </div>
                      <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${badge.pillClass}`}>
                        {badge.label}
                      </span>
                    </div>
                  )
                })}
            </div>
          </Card>
        )}

        {/* 7-Day Horizontal Date Strip (Matches Reference Screens 2 & 4) */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => shiftWeek(-7)}
            className="hidden sm:inline-flex h-12 w-8 shrink-0 items-center justify-center rounded-xl border border-line bg-surface text-muted hover:text-ink"
            aria-label="Previous week"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <div className="grid flex-1 grid-cols-7 gap-1.5">
            {weekDays.map((day) => {
              const isSelected = day.iso === selectedDate
              return (
                <button
                  key={day.iso}
                  type="button"
                  onClick={() => setSelectedDate(day.iso)}
                  className={`tap-press flex flex-col items-center justify-center rounded-2xl py-2 transition-all ${
                    isSelected
                      ? 'bg-brand text-white shadow-[0_6px_16px_-4px_rgba(242,101,34,0.55)]'
                      : 'border border-line bg-surface text-ink hover:border-brand/40'
                  }`}
                >
                  <span
                    className={`text-[10px] font-medium ${
                      isSelected ? 'text-white/90' : 'text-muted'
                    }`}
                  >
                    {day.weekday}
                  </span>
                  <span className="mt-0.5 font-display text-sm font-bold tabular-nums">
                    {day.dayNum}
                  </span>
                </button>
              )
            })}
          </div>

          <button
            type="button"
            onClick={() => shiftWeek(7)}
            className="hidden sm:inline-flex h-12 w-8 shrink-0 items-center justify-center rounded-xl border border-line bg-surface text-muted hover:text-ink"
            aria-label="Next week"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {/* 4-Column Summary Metric Strip */}
        <Card className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-line/70 overflow-hidden">
          <button
            type="button"
            onClick={() => toggleStatusFilter('present')}
            className={`tap-press p-3 text-left transition-colors ${
              statusFilter === 'present' ? 'bg-sage/10' : 'hover:bg-canvas/50'
            }`}
          >
            <p className="text-[11px] font-semibold text-sage truncate">Present</p>
            <p className="mt-1 font-display text-xl font-bold text-ink tabular-nums">
              {stats.present}
            </p>
            <p className="mt-0.5 flex items-center gap-1 text-[10px] font-semibold text-sage">
              <span className="h-1.5 w-1.5 rounded-full bg-sage" />
              {stats.presentPct}%
            </p>
          </button>

          <button
            type="button"
            onClick={() => toggleStatusFilter('leave')}
            className={`tap-press p-3 text-left transition-colors ${
              statusFilter === 'leave' ? 'bg-gold/10' : 'hover:bg-canvas/50'
            }`}
          >
            <p className="text-[11px] font-semibold text-gold truncate">On Leave</p>
            <p className="mt-1 font-display text-xl font-bold text-ink tabular-nums">
              {stats.leave}
            </p>
            <p className="mt-0.5 flex items-center gap-1 text-[10px] font-semibold text-gold">
              <span className="h-1.5 w-1.5 rounded-full bg-gold" />
              {stats.leavePct}%
            </p>
          </button>

          <button
            type="button"
            onClick={() => toggleStatusFilter('absent')}
            className={`tap-press p-3 text-left transition-colors ${
              statusFilter === 'absent' ? 'bg-danger/10' : 'hover:bg-canvas/50'
            }`}
          >
            <p className="text-[11px] font-semibold text-danger truncate">Absent</p>
            <p className="mt-1 font-display text-xl font-bold text-ink tabular-nums">
              {stats.absent}
            </p>
            <p className="mt-0.5 flex items-center gap-1 text-[10px] font-semibold text-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-danger" />
              {stats.absentPct}%
            </p>
          </button>

          <button
            type="button"
            onClick={() => toggleStatusFilter('half-day')}
            className={`tap-press p-3 text-left transition-colors ${
              statusFilter === 'half-day' ? 'bg-sky/10' : 'hover:bg-canvas/50'
            }`}
          >
            <p className="text-[11px] font-semibold text-sky truncate">Half-Day / Late</p>
            <p className="mt-1 font-display text-xl font-bold text-ink tabular-nums">
              {stats.halfLate}
            </p>
            <p className="mt-0.5 flex items-center gap-1 text-[10px] font-semibold text-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-sky" />
              {stats.halfLatePct}%
            </p>
          </button>
        </Card>

        {/* Attendance Overview Semi-Circle Arc Gauge + Legend */}
        <Card className="p-4">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h2 className="font-display text-sm font-bold text-ink">Attendance Overview</h2>
            <span className="inline-flex items-center gap-1 rounded-full bg-sage/15 px-2.5 py-0.5 text-[11px] font-semibold text-sage">
              <TrendingUp className="h-3 w-3" />
              {stats.attendingPct}% Attending
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 items-center gap-4">
            {/* Semi-Circle Arc Gauge */}
            <div className="sm:col-span-6 relative mx-auto w-full max-w-[230px] pt-1">
              <svg viewBox="0 0 230 125" className="w-full overflow-visible" aria-hidden>
                <path
                  d="M 31 110 A 84 84 0 0 1 199 110"
                  fill="none"
                  stroke="rgb(var(--line))"
                  strokeWidth="22"
                  strokeLinecap="round"
                />
                {arcSegments.map((seg) => (
                  <path
                    key={seg.key}
                    d="M 31 110 A 84 84 0 0 1 199 110"
                    fill="none"
                    stroke={seg.color}
                    strokeWidth="22"
                    strokeLinecap="round"
                    strokeDasharray={seg.dashArray}
                    strokeDashoffset={seg.dashOffset}
                    className="transition-all duration-700 ease-out"
                  />
                ))}
              </svg>
              <div className="absolute inset-x-0 bottom-2 text-center">
                <p className="text-[11px] font-medium text-muted">Attending Today</p>
                <p className="font-display text-2xl font-bold text-ink tabular-nums">
                  {stats.present}/{stats.total}
                </p>
              </div>
            </div>

            {/* Legend Breakdown */}
            <div className="sm:col-span-6 space-y-1.5">
              {[
                {
                  key: 'present' as const,
                  label: `Present (${stats.present})`,
                  pct: `${stats.presentPct}%`,
                  dot: 'bg-[#16A34A]',
                },
                {
                  key: 'leave' as const,
                  label: `On Leave (${stats.leave})`,
                  pct: `${stats.leavePct}%`,
                  dot: 'bg-[#F59E0B]',
                },
                {
                  key: 'half-day' as const,
                  label: `Half-Day / Late (${stats.halfLate})`,
                  pct: `${stats.halfLatePct}%`,
                  dot: 'bg-[#2563EB]',
                },
                {
                  key: 'absent' as const,
                  label: `Absent (${stats.absent})`,
                  pct: `${stats.absentPct}%`,
                  dot: 'bg-[#EF4444]',
                },
              ].map((row) => (
                <button
                  key={row.key}
                  type="button"
                  onClick={() => toggleStatusFilter(row.key)}
                  className={`w-full flex items-center justify-between rounded-xl px-2.5 py-1.5 text-xs transition-colors ${
                    statusFilter === row.key ? 'bg-canvas font-semibold' : 'hover:bg-canvas/70'
                  }`}
                >
                  <span className="flex items-center gap-2 text-ink font-medium">
                    <span className={`h-2 w-2 rounded-full ${row.dot}`} />
                    <span>{row.label}</span>
                  </span>
                  <span className="font-semibold text-ink tabular-nums">{row.pct}</span>
                </button>
              ))}
            </div>
          </div>
        </Card>

        {/* Attendance By Site Breakdown (Inside Attendance Module) */}
        {siteBreakdown.length > 0 && activeRole.id !== 'employee' && (
          <Card className="p-4">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h2 className="font-display text-sm font-bold text-ink">Attendance By Site</h2>
              {siteFilter !== 'all' && (
                <button
                  type="button"
                  onClick={() => setSiteFilter('all')}
                  className="text-[11px] font-semibold text-brand hover:underline"
                >
                  All Sites
                </button>
              )}
            </div>
            <div className="space-y-2.5">
              {siteBreakdown.map((site) => (
                <button
                  key={site.id}
                  type="button"
                  onClick={() => setSiteFilter((prev) => (prev === site.id ? 'all' : site.id))}
                  className={`w-full grid grid-cols-12 items-center gap-2 rounded-xl px-2 py-1 text-left transition-colors ${
                    siteFilter === site.id ? 'bg-brand-soft/60' : 'hover:bg-canvas/70'
                  }`}
                >
                  <span className="col-span-4 text-[11px] font-medium text-ink truncate">
                    {site.label}
                  </span>
                  <div className="col-span-6 h-2 rounded-full bg-canvas overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#F26522] to-[#FF8A4C] transition-[width] duration-500 ease-out"
                      style={{ width: `${Math.max(site.pct, site.total > 0 ? 8 : 0)}%` }}
                    />
                  </div>
                  <span className="col-span-2 text-right text-[11px] font-semibold text-ink tabular-nums">
                    {site.present}/{site.total}
                  </span>
                </button>
              ))}
            </div>
          </Card>
        )}

        {/* Employee Status Today Card (Reference List + Primary CTA) */}
        <Card className="p-4">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h2 className="font-display text-sm font-bold text-ink">Employee Status Today</h2>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShowSearch((v) => !v)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-canvas text-muted hover:text-ink"
                aria-label="Search employees"
              >
                <Search className="h-3.5 w-3.5" />
              </button>
              <Select
                value={siteFilter}
                onChange={(e) => setSiteFilter(e.target.value)}
                className="h-8 w-auto min-w-[6.5rem] px-2.5 text-[11px] font-semibold bg-canvas rounded-lg"
                aria-label="Filter by work site"
              >
                <option value="all">All Sites</option>
                {sites.map((s: any) => (
                  <option key={s.id} value={s.id}>
                    {s.name.split('·')[0].trim()}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          {showSearch && (
            <div className="relative mb-3 animate-fade-in">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-faint" />
              <Input
                placeholder="Search employee name or code..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="h-9 pl-9 text-xs"
              />
            </div>
          )}

          {statusFilter !== 'all' && (
            <div className="mb-2.5 flex items-center justify-between rounded-xl bg-brand-soft/60 px-3 py-1.5 text-[11px]">
              <span className="font-medium text-ink">
                Filtered by: <strong className="text-brand">{STATUS_BADGE[statusFilter].label}</strong>
              </span>
              <button
                type="button"
                onClick={() => setStatusFilter('all')}
                className="font-semibold text-brand hover:underline"
              >
                Show All
              </button>
            </div>
          )}

          <div className="divide-y divide-line/60">
            {filteredDaily.length === 0 ? (
              <div className="py-8 text-center text-xs text-muted">
                No employees match the selected filters for {selectedDate}.
              </div>
            ) : (
              filteredDaily.map((rec, idx) => {
                const badge = STATUS_BADGE[rec.status] ?? STATUS_BADGE.pending
                const avatarBg = AVATAR_PALETTE[idx % AVATAR_PALETTE.length]
                return (
                  <button
                    key={rec.id}
                    type="button"
                    onClick={() => {
                      if (canManageAttendance) {
                        setQuickEmpId(rec.employeeId)
                      } else {
                        notify({
                          tone: 'info',
                          title: rec.employeeName,
                          description: `${badge.label} on ${selectedDate} · ${rec.remarks}`,
                        })
                      }
                    }}
                    className="w-full py-2.5 flex items-center justify-between gap-2.5 text-left transition-colors hover:bg-canvas/40 rounded-xl px-1"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white shadow-sm ${avatarBg}`}
                      >
                        {initials(rec.employeeName)}
                      </span>
                      <div className="min-w-0">
                        <p className="text-[13px] font-semibold text-ink truncate">
                          {rec.employeeName}
                        </p>
                        <p className="text-[11px] text-muted truncate">
                          {rec.employeeCode} • {shortSiteName(rec.workSite)}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${badge.pillClass}`}
                    >
                      {badge.label}
                    </span>
                  </button>
                )
              })
            )}
          </div>

          {/* Full-width Orange Primary CTA */}
          {canManageAttendance && (
            <button
              type="button"
              onClick={() => openMarkModalFor()}
              className="tap-press mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 text-sm font-semibold text-white shadow-[0_6px_18px_-4px_rgba(242,101,34,0.55)] transition-colors hover:bg-brand-deep"
            >
              <Fingerprint className="h-4 w-4" aria-hidden />
              <span>Mark / Update Attendance</span>
            </button>
          )}
        </Card>

        {/* Secondary Mobile Actions (Bulk Mark, Leave Requests, Import & Export) */}
        {isMobileShell && (
        <div className="grid grid-cols-2 gap-2">
          {canManageAttendance && (
            <Button variant="secondary" onClick={handleBulkMarkPresent}>
              <CheckCheck className="h-4 w-4 mr-1.5" /> Mark All Present
            </Button>
          )}
          <Button variant="secondary" onClick={() => setLeaveModalOpen(true)}>
            <CalendarOff className="h-4 w-4 mr-1.5" /> Leave Approvals
          </Button>
          {canManageAttendance && (
            <Button
              variant="secondary"
              onClick={() => navigate('/hr/attendance/import')}
            >
              <Upload className="h-4 w-4 mr-1.5" /> Import Sheet
            </Button>
          )}
          <Button variant="secondary" onClick={handleExportCsv}>
            <Download className="h-4 w-4 mr-1.5" /> Export CSV
          </Button>
        </div>
        )}

        {/* Desktop Full Attendance Log Table */}
        {!isMobileShell && (
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
            <h3 className="font-display text-sm font-bold text-ink">
              Attendance Log ({selectedDate})
            </h3>
            <span className="text-xs text-muted">{filteredDaily.length} employees</span>
          </div>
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
                {filteredDaily.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center text-muted py-10">
                      No attendance records match your filters.
                    </td>
                  </tr>
                ) : (
                  filteredDaily.map((rec) => {
                    const badge = STATUS_BADGE[rec.status] ?? STATUS_BADGE.pending
                    return (
                      <tr
                        key={rec.id}
                        className={canManageAttendance ? 'cursor-pointer' : ''}
                        onClick={() => {
                          if (canManageAttendance) openMarkModalFor(rec.employeeId, rec.status)
                        }}
                      >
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
        )}
      </div>

      {/* 1-Tap Quick Employee Attendance & Payroll Preview Sheet */}
      {(() => {
        const quickEmp = employees.find((e) => e.id === quickEmpId)
        const quickRow = dailyRows.find((r) => r.employeeId === quickEmpId)
        if (!quickEmp || !quickRow) return null
        const paySnap = computeEmployeeMonthlySnapshot(quickEmp, records, advances)
        return (
          <Modal
            open={Boolean(quickEmp)}
            onClose={() => setQuickEmpId(null)}
            title={quickEmp.fullName}
            description={`${quickEmp.employeeCode} · ${shortSiteName(quickEmp.workSite)} · ${selectedDate}`}
            size="sm"
            footer={
              <>
                <Button variant="secondary" onClick={() => setQuickEmpId(null)}>
                  Close
                </Button>
                <Button
                  variant="primary"
                  onClick={() => {
                    const id = quickEmp.id
                    const st = quickRow.status
                    setQuickEmpId(null)
                    openMarkModalFor(id, st)
                  }}
                >
                  Edit Timing & Remarks
                </Button>
              </>
            }
          >
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl border border-line bg-canvas/60 p-2.5">
                  <p className="text-[10px] text-muted">Payable Days</p>
                  <p className="font-display text-sm font-bold text-ink">{paySnap.payableDays}</p>
                </div>
                <div className="rounded-xl border border-line bg-canvas/60 p-2.5">
                  <p className="text-[10px] text-muted">Advance EMI</p>
                  <p className="font-display text-sm font-bold text-brand">₹{paySnap.advanceEmi.toLocaleString('en-IN')}</p>
                </div>
                <div className="rounded-xl border border-line bg-canvas/60 p-2.5">
                  <p className="text-[10px] text-muted">Est. Net Pay</p>
                  <p className="font-display text-sm font-bold text-sage">₹{paySnap.estimatedNetPay.toLocaleString('en-IN')}</p>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-ink mb-2">1-Tap Status Update ({selectedDate})</p>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { status: 'present', label: 'Present' },
                      { status: 'leave', label: 'On Leave' },
                      { status: 'half-day', label: 'Half-Day' },
                      { status: 'late', label: 'Late' },
                      { status: 'absent', label: 'Absent' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.status}
                      type="button"
                      onClick={() => handleQuickStatusUpdate(quickEmp.id, opt.status)}
                      className={`tap-press rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                        quickRow.status === opt.status
                          ? 'border-brand bg-brand text-white shadow-sm'
                          : 'border-line bg-canvas/60 text-ink hover:border-brand/40'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </Modal>
        )
      })()}

      {/* Mark / Update Attendance Modal */}
      <Modal
        open={markOpen}
        onClose={() => setMarkOpen(false)}
        title="Mark / Update Attendance"
        description="Shift timing automatically checks grace window (+15m) and half-day hours (<4.5h)."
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
        <div className="space-y-3.5">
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
                <option value="leave">On Leave</option>
                <option value="absent">Absent</option>
                <option value="half-day">Half-Day</option>
                <option value="late">Late</option>
              </Select>
            </div>
          </div>

          {(formStatus === 'present' || formStatus === 'late' || formStatus === 'half-day') && (
            <div className="rounded-xl border border-line bg-canvas/50 p-3 space-y-2.5">
              <div>
                <label className="text-[11px] font-medium text-ink mb-1 block">Shift</label>
                <Select
                  value={formShift}
                  onChange={(e) => {
                    const s = e.target.value as ShiftId
                    setFormShift(s)
                    setFormCheckIn(SHIFTS[s].startTime)
                    setFormCheckOut(SHIFTS[s].endTime)
                  }}
                >
                  <option value="shift-a">{SHIFTS['shift-a'].label}</option>
                  <option value="general">{SHIFTS.general.label}</option>
                  <option value="shift-b">{SHIFTS['shift-b'].label}</option>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[11px] font-medium text-ink mb-1 block">Check-In</label>
                  <Input type="time" value={formCheckIn} onChange={(e) => setFormCheckIn(e.target.value)} />
                </div>
                <div>
                  <label className="text-[11px] font-medium text-ink mb-1 block">Check-Out</label>
                  <Input type="time" value={formCheckOut} onChange={(e) => setFormCheckOut(e.target.value)} />
                </div>
              </div>
              <div className="flex items-center justify-between gap-2 text-[11px] pt-1">
                <span className="inline-flex items-center gap-1 text-muted">
                  <Clock className="h-3 w-3 text-brand" />
                  {timingPreview.summary}
                </span>
                {timingPreview.recommendedStatus !== formStatus && (
                  <button
                    type="button"
                    onClick={() => setFormStatus(timingPreview.recommendedStatus)}
                    className="font-semibold text-brand hover:underline shrink-0"
                  >
                    Use {STATUS_BADGE[timingPreview.recommendedStatus].label}
                  </button>
                )}
              </div>
            </div>
          )}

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
