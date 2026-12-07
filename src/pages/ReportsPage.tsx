import { useMemo, useState } from 'react'
import {
  BarChart3,
  CalendarDays,
  CheckCircle2,
  Download,
  Eye,
  FileSpreadsheet,
  FolderCheck,
  HandCoins,
  MessageSquare,
  Printer,
  Users,
  Wallet,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { canAccessPath } from '../data/roles'
import type { ComplianceDocRecord, GstRecord, InvoiceRecord, PfEsicRecord } from '../data/seedDemoWorkspace'
import { useCompanySiteData } from '../hooks/useEmployeeMaster'
import { readJson, writeJson } from '../lib/storage'
import type {
  AdvanceSalaryEntry,
  Attendance,
  Candidate,
  Employee,
  EmployeeQuery,
  FollowUp,
  PayrollCycle,
  ShortlistedCandidate,
} from '../types'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Select } from '../components/ui/Select'
import { PageShell } from '../components/layout/PageShell'

type ReportId =
  | 'employee-roster'
  | 'attendance-summary'
  | 'payroll-register'
  | 'advance-recovery'
  | 'recruitment-pipeline'
  | 'query-support'
  | 'workload-analytics'
  | 'compliance-statutory'

interface GeneratedReportLog {
  id: string
  reportId: ReportId
  title: string
  cycle: string
  rowCount: number
  generatedBy: string
  generatedAt: string
}

interface ReportTableData {
  headers: string[]
  rows: Array<Array<string | number>>
}

const formatINR = (amount: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount)

export function ReportsPage() {
  const { activeRole, notify, isMobileShell } = useApp()
  const { companies, sites } = useCompanySiteData()

  const employees = readJson<Employee[]>('hr.employees', [], (v): v is Employee[] => Array.isArray(v)) || []
  const attendance = readJson<Attendance[]>('hr.attendance', [], (v): v is Attendance[] => Array.isArray(v)) || []
  const payrollCycles = readJson<PayrollCycle[]>('hr.payrollCycles', [], (v): v is PayrollCycle[] => Array.isArray(v)) || []
  const advances = readJson<AdvanceSalaryEntry[]>('hr.advanceRequests', [], (v): v is AdvanceSalaryEntry[] => Array.isArray(v)) || []
  const candidates = readJson<Candidate[]>('candidates', [], (v): v is Candidate[] => Array.isArray(v)) || []
  const shortlisted = readJson<ShortlistedCandidate[]>('shortlisted', [], (v): v is ShortlistedCandidate[] => Array.isArray(v)) || []
  const followUps = readJson<FollowUp[]>('follow-ups', [], (v): v is FollowUp[] => Array.isArray(v)) || []
  const invoices = readJson<InvoiceRecord[]>('accounting.invoices', [], (v): v is InvoiceRecord[] => Array.isArray(v)) || []
  const gst = readJson<GstRecord[]>('accounting.gst', [], (v): v is GstRecord[] => Array.isArray(v)) || []
  const pfEsic = readJson<PfEsicRecord[]>('accounting.pfEsic', [], (v): v is PfEsicRecord[] => Array.isArray(v)) || []
  const compliance = readJson<ComplianceDocRecord[]>('accounting.compliance', [], (v): v is ComplianceDocRecord[] => Array.isArray(v)) || []
  const queries = readJson<EmployeeQuery[]>('hr.employeeQueries', [], (v): v is EmployeeQuery[] => Array.isArray(v)) || []

  const [companyFilter, setCompanyFilter] = useState('all')
  const [siteFilter, setSiteFilter] = useState('all')
  const [cycleFilter, setCycleFilter] = useState('Nov 2026')
  const [selectedReportId, setSelectedReportId] = useState<ReportId>('employee-roster')
  const [history, setHistory] = useState<GeneratedReportLog[]>(
    () => readJson<GeneratedReportLog[]>('hr.reportsHistory', [], (v): v is GeneratedReportLog[] => Array.isArray(v)) || [],
  )

  const companyName = (id: string) => companies.find((c: any) => c.id === id)?.name ?? id
  const siteName = (id: string) => sites.find((s: any) => s.id === id)?.name ?? id

  const reportDefinitions = useMemo(
    () => [
      {
        id: 'employee-roster' as ReportId,
        title: 'Employee Master Roster',
        category: 'HR & Employees',
        description: 'Complete employee directory with company, site, designation, joining date, per-day wage and bank status.',
        icon: Users,
        tone: 'brand' as const,
        allowed: canAccessPath(activeRole.id, '/hr/employees'),
      },
      {
        id: 'attendance-summary' as ReportId,
        title: 'Attendance Register Report',
        category: 'Attendance',
        description: 'Daily attendance status (Present, Absent, Half-Day, Leave) with import source and site remarks.',
        icon: CalendarDays,
        tone: 'sage' as const,
        allowed: canAccessPath(activeRole.id, '/hr/attendance'),
      },
      {
        id: 'payroll-register' as ReportId,
        title: 'Monthly Payroll Register',
        category: 'Payroll',
        description: 'Salary calculation summary with estimated monthly gross, advance recovery and net payable.',
        icon: Wallet,
        tone: 'plum' as const,
        allowed: canAccessPath(activeRole.id, '/hr/payroll'),
      },
      {
        id: 'advance-recovery' as ReportId,
        title: 'Advance Salary & Recovery',
        category: 'Employee Support',
        description: 'Advance requests, approved amounts, monthly deductions and remaining recovery balances.',
        icon: HandCoins,
        tone: 'gold' as const,
        allowed: canAccessPath(activeRole.id, '/support/advance-salary'),
      },
      {
        id: 'recruitment-pipeline' as ReportId,
        title: 'Recruitment & Interviews Report',
        category: 'Recruitment',
        description: 'Candidate pool, ITI trades, interview shortlist status and follow-up outcomes.',
        icon: FileSpreadsheet,
        tone: 'sky' as const,
        allowed: canAccessPath(activeRole.id, '/recruitment/candidates'),
      },
      {
        id: 'compliance-statutory' as ReportId,
        title: 'Accounting & Compliance Report',
        category: 'Accounting & Compliance',
        description: 'Combined summary of client invoices, GST filings, PF/ESIC challans and statutory documents.',
        icon: FolderCheck,
        tone: 'brand' as const,
        allowed: canAccessPath(activeRole.id, '/accounting'),
      },
      {
        id: 'query-support' as ReportId,
        title: 'HR Helpdesk / Query Reports',
        category: 'Support & Helpdesk',
        description: 'Employee queries by category, priority, assigned staff and open vs resolved status.',
        icon: MessageSquare,
        tone: 'gold' as const,
        allowed: canAccessPath(activeRole.id, '/support/queries'),
      },
      {
        id: 'workload-analytics' as ReportId,
        title: 'Workload & Team Analytics',
        category: 'Operations Analytics',
        description: 'Site-wise active headcount, present logs, open queries and advance recovery workload.',
        icon: BarChart3,
        tone: 'sky' as const,
        allowed: canAccessPath(activeRole.id, '/reports'),
      },
    ],
    [activeRole.id],
  )

  const visibleReports = reportDefinitions.filter((r) => r.allowed)
  const activeReportDef =
    visibleReports.find((r) => r.id === selectedReportId) ?? visibleReports[0] ?? reportDefinitions[0]

  const buildReportData = (reportId: ReportId): ReportTableData => {
    const matchCompanySite = (comp?: string, site?: string) => {
      if (companyFilter !== 'all' && comp !== companyFilter) return false
      if (siteFilter !== 'all' && site !== siteFilter) return false
      return true
    }

    switch (reportId) {
      case 'employee-roster': {
        const list = employees.filter((e) => matchCompanySite(e.company, e.workSite))
        return {
          headers: ['Emp Code', 'Full Name', 'Company', 'Work Site', 'Designation', 'Joining Date', 'Per-Day Wage', 'Status', 'Bank'],
          rows: list.map((e) => [
            e.employeeCode,
            e.fullName,
            companyName(e.company),
            siteName(e.workSite),
            e.designation || '—',
            e.joiningDate,
            formatINR(e.perDayWage || 0),
            e.employmentStatus,
            e.bankDetailsStatus,
          ]),
        }
      }
      case 'attendance-summary': {
        const list = attendance.filter((a) => matchCompanySite(a.company, a.workSite))
        return {
          headers: ['Emp Code', 'Employee Name', 'Company', 'Work Site', 'Date', 'Status', 'Source', 'Remarks'],
          rows: list.map((a) => [
            a.employeeCode,
            a.employeeName,
            companyName(a.company),
            siteName(a.workSite),
            a.date,
            a.status,
            a.source,
            a.remarks || '—',
          ]),
        }
      }
      case 'payroll-register': {
        const list = employees.filter((e) => e.employmentStatus === 'active' && matchCompanySite(e.company, e.workSite))
        return {
          headers: ['Cycle', 'Emp Code', 'Employee', 'Site', 'Est. Gross (26d)', 'Advance Ded.', 'Est. Net Payable'],
          rows: list.map((e) => {
            const gross = Math.round((e.perDayWage || 900) * 26)
            const adv = advances.find((a) => a.employeeId === e.id && a.status === 'approved')
            const ded = adv ? Math.min(adv.repaymentSchedule?.amountPerMonth || 0, adv.remainingBalance) : 0
            return [
              cycleFilter,
              e.employeeCode,
              e.fullName,
              siteName(e.workSite),
              formatINR(gross),
              formatINR(ded),
              formatINR(Math.max(0, gross - ded)),
            ]
          }),
        }
      }
      case 'advance-recovery': {
        const list = advances.filter((a) => matchCompanySite(a.company, a.site))
        return {
          headers: ['Ref #', 'Employee', 'Site', 'Advance Amount', 'Recovered', 'Remaining Balance', 'Monthly EMI', 'Status'],
          rows: list.map((a) => [
            a.referenceNumber,
            `${a.employeeName} (${a.employeeCode})`,
            siteName(a.site),
            formatINR(a.amount),
            formatINR(a.totalDeducted),
            formatINR(a.remainingBalance),
            formatINR(a.repaymentSchedule?.amountPerMonth || 0),
            a.status,
          ]),
        }
      }
      case 'recruitment-pipeline': {
        return {
          headers: ['Candidate ID', 'Name', 'Trade / Qualification', 'Experience', 'Source', 'Pipeline Status', 'Interview Status'],
          rows: candidates.map((c) => {
            const sl = shortlisted.find((s) => s.candidateId === c.id)
            const fu = followUps.find((f) => f.candidateId === c.id)
            return [
              c.candidateId,
              c.fullName,
              c.itiTrade || c.qualification || '—',
              c.experience || 'Fresher',
              c.source,
              c.status,
              sl?.interviewStatus || fu?.callStatus || 'Pending',
            ]
          }),
        }
      }
      case 'query-support': {
        const list = queries.filter((q) => matchCompanySite(q.company, q.site))
        return {
          headers: ['Query ID', 'Employee', 'Category', 'Subject', 'Priority', 'Assigned To', 'Status'],
          rows: list.map((q) => [
            q.id,
            `${q.employeeName} (${q.employeeCode})`,
            q.category,
            q.subject,
            q.priority,
            q.assignedTo || 'Unassigned',
            q.status,
          ]),
        }
      }
      case 'workload-analytics': {
        return {
          headers: ['Work Site', 'Active Staff', 'Attendance Logs', 'Open Queries', 'Pending Advances', 'Site Load'],
          rows: sites
            .filter((s) => siteFilter === 'all' || s.id === siteFilter)
            .map((s) => {
              const siteStaff = employees.filter((e) => e.workSite === s.id && e.employmentStatus === 'active').length
              const siteAtt = attendance.filter((a) => a.workSite === s.id).length
              const siteQ = queries.filter((q) => q.site === s.id && q.status !== 'resolved' && q.status !== 'rejected').length
              const siteAdv = advances.filter((a) => a.site === s.id && a.status === 'pending').length
              const load = siteQ + siteAdv > 2 ? 'High' : 'Balanced'
              return [s.name, siteStaff, siteAtt, siteQ, siteAdv, load]
            }),
        }
      }
      case 'compliance-statutory': {
        return {
          headers: ['Module', 'Record / Reference', 'Company', 'Period / Expiry', 'Amount / Coverage', 'Status'],
          rows: [
            ...invoices.map((i) => ['Invoice', i.invoiceNumber, i.clientCompany, i.dueDate, formatINR(i.amount), i.status]),
            ...gst.map((g) => ['GST Return', g.returnType, g.company, g.period, formatINR(g.gstAmount), g.status]),
            ...pfEsic.map((p) => ['PF & ESIC', p.challanNo, p.company, p.month, formatINR(p.pfAmount + p.esicAmount), p.status]),
            ...compliance.map((d) => ['Compliance Doc', d.title, d.company, d.expiryDate, d.workSite, d.status]),
          ],
        }
      }
    }
  }

  const previewData = useMemo(
    () => buildReportData(activeReportDef.id),
    [activeReportDef.id, companyFilter, siteFilter, cycleFilter, employees, attendance, advances, candidates, shortlisted, followUps, invoices, gst, pfEsic, compliance],
  )

  const logReportGeneration = (reportId: ReportId, title: string, rowCount: number) => {
    const entry: GeneratedReportLog = {
      id: `rep-${Date.now().toString(36)}`,
      reportId,
      title,
      cycle: cycleFilter,
      rowCount,
      generatedBy: `${activeRole.userName} (${activeRole.name})`,
      generatedAt: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
    }
    const updated = [entry, ...history].slice(0, 10)
    setHistory(updated)
    writeJson('hr.reportsHistory', updated)
  }

  const handleExportCsv = (reportId: ReportId, title: string) => {
    const data = buildReportData(reportId)
    const csvRows = [data.headers, ...data.rows]
    const csvContent = csvRows
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `yokohama-${reportId}-${cycleFilter.toLowerCase().replace(/\s+/g, '-')}.csv`
    link.click()
    URL.revokeObjectURL(url)
    logReportGeneration(reportId, title, data.rows.length)
    notify({
      tone: 'success',
      title: `${title} exported`,
      description: `Downloaded ${data.rows.length} rows as CSV.`,
    })
  }

  return (
    <PageShell
      title="HR Reports & Exports"
      description="Generate, preview and export HR, attendance, payroll, advance, recruitment and compliance reports."
      crumbs={[{ label: 'HR & Wages' }, { label: 'Reports' }]}
      icon={<BarChart3 className="h-6 w-6" />}
    >
      {/* Filters & Quick Actions */}
      <Card className="p-4 mb-5">
        <div className={`grid gap-3 items-end ${isMobileShell ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'}`}>
          <div>
            <label className="text-xs font-medium text-muted mb-1 block">Company</label>
            <Select
              value={companyFilter}
              onChange={(e) => {
                setCompanyFilter(e.target.value)
                setSiteFilter('all')
              }}
            >
              <option value="all">All Companies</option>
              {companies.map((c: any) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <label className="text-xs font-medium text-muted mb-1 block">Work Site</label>
            <Select
              value={siteFilter}
              onChange={(e) => setSiteFilter(e.target.value)}
            >
              <option value="all">All Work Sites</option>
              {sites
                .filter((s: any) => companyFilter === 'all' || s.company === companyFilter)
                .map((s: any) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
            </Select>
          </div>
          <div>
            <label className="text-xs font-medium text-muted mb-1 block">Payroll / Report Cycle</label>
            <Select
              value={cycleFilter}
              onChange={(e) => setCycleFilter(e.target.value)}
            >
              {payrollCycles.map((c) => (
                <option key={c.id} value={`${c.month} ${c.year}`}>
                  {c.month} {c.year} ({c.status})
                </option>
              ))}
              <option value="Nov 2026">Nov 2026</option>
              <option value="Oct 2026">Oct 2026</option>
            </Select>
          </div>
          <div className="flex gap-2">
            <Button
              variant="primary"
              className="flex-1"
              onClick={() => handleExportCsv(activeReportDef.id, activeReportDef.title)}
            >
              <Download className="h-4 w-4 mr-1.5" /> Export CSV
            </Button>
            <Button variant="secondary" onClick={() => window.print()} title="Print or Save as PDF">
              <Printer className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </Card>

      {/* Available Report Cards (1-col in mobile shell so titles never squeeze or overlap) */}
      <div className={`grid mb-6 ${isMobileShell ? 'grid-cols-1 gap-3' : 'grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3'}`}>
        {visibleReports.map((rep) => {
          const Icon = rep.icon
          const isSelected = activeReportDef.id === rep.id
          const rowCount = buildReportData(rep.id).rows.length
          return (
            <Card
              key={rep.id}
              className={`p-4 flex flex-col justify-between gap-3 transition-all ${
                isSelected ? 'border-brand ring-1 ring-brand/30 shadow-lift' : 'hover:border-brand/40'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5 min-w-0 flex-1">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
                      <Icon className="h-4 w-4" aria-hidden />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-ink leading-snug break-words">{rep.title}</p>
                      <Badge tone={rep.tone} className="mt-1">{rep.category}</Badge>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-muted shrink-0 whitespace-nowrap">{rowCount} rows</span>
                </div>
                <p className="text-xs leading-relaxed text-muted">{rep.description}</p>
              </div>
              <div className="flex items-center gap-2 pt-2 border-t border-line/70">
                <Button
                  size="sm"
                  variant={isSelected ? 'primary' : 'secondary'}
                  className="flex-1"
                  onClick={() => setSelectedReportId(rep.id)}
                >
                  <Eye className="h-3.5 w-3.5 mr-1" /> Preview
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => handleExportCsv(rep.id, rep.title)}
                >
                  <Download className="h-3.5 w-3.5 mr-1" /> CSV
                </Button>
              </div>
            </Card>
          )
        })}
      </div>

      {/* Live Report Preview Table */}
      <Card className="overflow-hidden mb-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4 bg-canvas/50">
          <div>
            <h2 className="font-display text-base font-bold text-ink">{activeReportDef.title}</h2>
            <p className="text-xs text-muted">
              Showing {previewData.rows.length} records · Cycle: {cycleFilter}
            </p>
          </div>
          <Button
            size="sm"
            variant="primary"
            onClick={() => handleExportCsv(activeReportDef.id, activeReportDef.title)}
          >
            <Download className="h-3.5 w-3.5 mr-1.5" /> Download CSV
          </Button>
        </div>

        {isMobileShell ? (
          <div className="p-3.5 space-y-2.5">
            {previewData.rows.length === 0 ? (
              <p className="text-center text-xs text-muted py-6">No records match the selected filters.</p>
            ) : (
              previewData.rows.map((row, idx) => (
                <div key={idx} className="rounded-xl border border-line bg-canvas/40 p-3 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between gap-2 font-semibold text-ink">
                    <span className="truncate">{String(row[1] ?? row[0])}</span>
                    <span className="text-brand shrink-0">{String(row[0])}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[11px] text-muted">
                    {previewData.headers.slice(2, 6).map((h, hIdx) => (
                      <div key={h} className="truncate">
                        <span className="text-faint">{h}: </span>
                        <span className="text-ink font-medium">{String(row[hIdx + 2] ?? '—')}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        ) : (
        <div className="overflow-x-auto">
          <table className="table-shell">
            <thead>
              <tr>
                {previewData.headers.map((header) => (
                  <th key={header}>{header}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {previewData.rows.length === 0 ? (
                <tr>
                  <td colSpan={previewData.headers.length} className="text-center text-muted py-10">
                    No records match the selected filters.
                  </td>
                </tr>
              ) : (
                previewData.rows.map((row, idx) => (
                  <tr key={idx}>
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} className="whitespace-nowrap">
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        )}
      </Card>

      {/* Export / Generation Log */}
      {history.length > 0 && (
        <Card className="p-5">
          <h3 className="font-display text-sm font-bold text-ink mb-3">Recent Report Exports</h3>
          <div className="space-y-2">
            {history.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-canvas/40 px-3 py-2 text-xs"
              >
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-sage shrink-0" />
                  <span className="font-semibold text-ink">{item.title}</span>
                  <Badge tone="neutral">{item.rowCount} rows</Badge>
                </div>
                <span className="text-muted">
                  {item.generatedBy} · {item.generatedAt}
                </span>
              </div>
            ))}
          </div>
        </Card>
      )}
    </PageShell>
  )
}
