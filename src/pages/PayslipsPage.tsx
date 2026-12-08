import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FileText, Download, Eye, Calendar, Wallet, Printer, BellRing } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { readJson, writeJson } from '../lib/storage'
import { usePayrollProcessor } from '../hooks/usePayrollProcessor'
import { useCompanySiteData, useEmployeeMaster } from '../hooks/useEmployeeMaster'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { Card } from '../components/ui/Card'
import { Modal } from '../components/ui/Modal'
import { Select } from '../components/ui/Select'
import { PageShell } from '../components/layout/PageShell'
import { EmptyState } from '../components/ui/EmptyState'

export function PayslipsPage() {
  const { notify, addNotification, addQuickEntry, activeRole, isMobileShell } = useApp()
  const navigate = useNavigate()
  const { payrollCycles, calculatePayroll } = usePayrollProcessor()
  const { companies, sites } = useCompanySiteData()
  const { employees } = useEmployeeMaster()

  const [companyFilter, setCompanyFilter] = useState('all')
  const [siteFilter, setSiteFilter] = useState('all')
  const [selectedCycleId, setSelectedCycleId] = useState<string>(
    () => (payrollCycles.find((c) => c.status !== 'finalized') ?? payrollCycles[0])?.id ?? '',
  )
  const [payrollEntries, setPayrollEntries] = useState<any[]>([])
  const [selectedEntry, setSelectedEntry] = useState<any>(null)

  const activeCycle = useMemo(() => {
    return payrollCycles.find((c) => c.id === selectedCycleId) ?? payrollCycles[0]
  }, [payrollCycles, selectedCycleId])

  useEffect(() => {
    const cycleId = activeCycle?.id ?? 'demo'
    const entries = calculatePayroll(
      cycleId,
      companyFilter !== 'all' ? companyFilter : undefined,
      siteFilter !== 'all' ? siteFilter : undefined,
    )
    setPayrollEntries(entries)
  }, [companyFilter, siteFilter, activeCycle, calculatePayroll])

  const handleGeneratePayslips = () => {
    const cycleId = activeCycle?.id ?? 'demo'
    const entries = calculatePayroll(
      cycleId,
      companyFilter !== 'all' ? companyFilter : undefined,
      siteFilter !== 'all' ? siteFilter : undefined,
    )
    setPayrollEntries(entries)
    notify({
      tone: 'success',
      title: 'Payslips generated',
      description: `Calculated ${entries.length} employee payslips.`,
    })
  }

  const handleExportAll = () => {
    if (payrollEntries.length === 0) {
      notify({ tone: 'warning', title: 'No payslips', description: 'Generate payslips before exporting.' })
      return
    }
    const rows = [
      ['Emp Code', 'Name', 'Company', 'Site', 'Present Days', 'Total Earnings', 'Total Deductions', 'Net Payable'],
      ...payrollEntries.map((e) => [
        e.employeeCode,
        e.employeeName,
        companyLabel(e.company),
        siteLabel(e.workSite),
        e.presentDays,
        e.totalEarnings,
        e.totalDeductions,
        e.netPayable,
      ]),
    ]
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `crown-payslips-${activeCycle?.month ?? 'current'}.csv`
    link.click()
    URL.revokeObjectURL(url)
    notify({ tone: 'success', title: 'Payslips exported', description: `Exported ${payrollEntries.length} payslips.` })
  }

  const handleDownloadPdf = (entry: any) => {
    const periodLabel = activeCycle ? `${activeCycle.month} ${activeCycle.year}` : 'Current Cycle'
    const html = `<!doctype html><html><head><title>Payslip - ${entry.employeeCode}</title><style>body{font-family:system-ui,sans-serif;padding:32px;color:#111827}h1{margin:0;color:#F26522;font-size:20px}.meta{color:#6b7280;font-size:13px;margin:4px 0 20px}table{width:100%;border-collapse:collapse;margin-top:16px}td,th{border:1px solid #e5e7eb;padding:10px;text-align:left;font-size:13px}.net{font-size:16px;font-weight:700;background:#fff7ed}</style></head><body><h1>CROWN PVT. LTD. · ENTERPRISE SUITE — SALARY SLIP</h1><p class="meta">Period: ${periodLabel} · Employee: ${entry.employeeName} (${entry.employeeCode})</p><table><tr><th>Company</th><td>${companyLabel(entry.company)}</td><th>Work Site</th><td>${siteLabel(entry.workSite)}</td></tr><tr><th>Working Days</th><td>${entry.workingDays}</td><th>Present / Absent</th><td>${entry.presentDays} Present / ${entry.absentDays} Absent</td></tr><tr><th>Basic + Earnings</th><td>₹${entry.totalEarnings.toLocaleString('en-IN')}</td><th>Deductions (PF/Advance)</th><td>-₹${entry.totalDeductions.toLocaleString('en-IN')}</td></tr><tr class="net"><th colspan="2">Net Payable Salary</th><td colspan="2">₹${entry.netPayable.toLocaleString('en-IN')}</td></tr></table></body></html>`
    const printWin = window.open('', '_blank', 'width=760,height=620')
    if (printWin) {
      printWin.document.write(html)
      printWin.document.close()
      printWin.focus()
      printWin.print()
      notify({ tone: 'success', title: 'PDF Print Ready', description: `Use Save as PDF for ${entry.employeeName}'s payslip.` })
      return
    }
    const blob = new Blob([html], { type: 'text/html;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `payslip-${entry.employeeCode}.html`
    link.click()
    URL.revokeObjectURL(url)
    notify({ tone: 'success', title: 'Payslip saved', description: `Downloaded printable payslip for ${entry.employeeName}.` })
  }

  const handleSendPayslipNotification = (entry?: any) => {
    const period = activeCycle ? `${activeCycle.month} ${activeCycle.year}` : 'Nov 2026'
    const subject = entry
      ? `Salary Breakdown SMS (30th Payday): ${entry.employeeName} (${period})`
      : `Monthly Salary Breakdown SMS Sent (${period})`
    const msg = entry
      ? `Crown Pvt. Ltd. (${period} · 30th Payday): ${entry.employeeName} (${entry.employeeCode}) — Attendance ${entry.presentDays}/${entry.workingDays}d, Gross ₹${entry.totalEarnings.toLocaleString('en-IN')}, Deductions (PF/Adv) -₹${entry.totalDeductions.toLocaleString('en-IN')}, Net Payable ₹${entry.netPayable.toLocaleString('en-IN')}. App mein Slip dekhein.`
      : `Crown Pvt. Ltd. (${period} · 30th Payday): ${payrollEntries.length} employees ke Basic + Allowances - PF/Advance Breakdown SMS aur Salary Slips App mein bhej diye gaye hain.`

    addNotification({ title: subject, body: msg, kind: 'payroll', path: '/hr/payslips' })
    addQuickEntry('Slip Notification Sent', msg, 'document')
    const logs = readJson<any[]>('notifications.history', []) || []
    writeJson('notifications.history', [
      {
        id: `nlog-${Date.now().toString(36)}`,
        category: 'Salary Slip Notification',
        channel: 'In-App + SMS',
        audience: entry ? `${entry.employeeName} (${entry.employeeCode})` : `${payrollEntries.length} Employees`,
        title: subject,
        message: msg,
        sentBy: activeRole.userName,
        sentAt: new Date().toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }),
      },
      ...logs,
    ])
    navigator.clipboard?.writeText(msg)
    notify({ tone: 'success', title: 'Notification sent & SMS copied', description: msg })
  }

  const totals = useMemo(() => {
    if (payrollEntries.length === 0) return null
    const totalEarnings = payrollEntries.reduce((sum, e) => sum + e.totalEarnings, 0)
    const totalDeductions = payrollEntries.reduce((sum, e) => sum + e.totalDeductions, 0)
    const totalNet = payrollEntries.reduce((sum, e) => sum + e.netPayable, 0)
    return {
      totalEmployees: payrollEntries.length,
      totalEarnings,
      totalDeductions,
      totalNet,
      avgNetPay: totalNet / payrollEntries.length,
    }
  }, [payrollEntries])

  const totalPresent = payrollEntries.reduce((sum, e) => sum + e.presentDays, 0)
  const totalAbsent = payrollEntries.reduce((sum, e) => sum + e.absentDays, 0)
  const companyLabel = (id: string) => companies.find((c: any) => c.id === id)?.name ?? id
  const siteLabel = (id: string) => sites.find((s: any) => s.id === id)?.name ?? id

  return (
    <PageShell
      title="Payslip Generation"
      description="Generate and preview monthly payslips. Export or print directly from calculated payroll entries."
      crumbs={[{ label: 'HR & Wages' }, { label: 'Payslips' }]}
      icon={<FileText className="h-6 w-6" />}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="primary" size="sm" onClick={handleGeneratePayslips}>
            Refresh Payslips
          </Button>
          <Button variant="secondary" size="sm" onClick={handleExportAll}>
            <Download className="h-4 w-4 mr-1.5" /> Export All CSV
          </Button>
          <Button variant="secondary" size="sm" onClick={() => handleSendPayslipNotification()}>
            <BellRing className="h-4 w-4 mr-1.5" /> Notify All (In-App + SMS)
          </Button>
          {!isMobileShell && (
            <Button size="sm" onClick={() => navigate('/dashboard')}>
              Back to Dashboard
            </Button>
          )}
        </div>
      </div>

      {/* Filters + Salary Slip History Cycle Selector */}
      <Card className="p-4 mb-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
          <div>
            <label className="text-xs text-muted mb-1 block">Slip History / Cycle</label>
            <Select
              value={selectedCycleId}
              onChange={(e) => setSelectedCycleId(e.target.value)}
            >
              {payrollCycles.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.month} {c.year} ({c.status})
                </option>
              ))}
            </Select>
          </div>
          <div>
            <label className="text-xs text-muted mb-1 block">Company</label>
            <Select
              value={companyFilter}
              onChange={(e) => {
                setCompanyFilter(e.target.value)
                setSiteFilter('all')
              }}
            >
              <option value="all">All Companies</option>
              {companies.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </Select>
          </div>

          <div>
            <label className="text-xs text-muted mb-1 block">Work Site</label>
            <Select value={siteFilter} onChange={(e) => setSiteFilter(e.target.value)}>
              <option value="all">All Sites</option>
              {sites
                .filter((s) => companyFilter === 'all' || s.company === companyFilter)
                .map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
            </Select>
          </div>

          <div className="flex items-end">
            <p className="text-xs text-muted">
              {employees.filter((e) => companyFilter === 'all' || e.company === companyFilter).length} employees in scope
              {activeCycle ? ` · ${activeCycle.month} ${activeCycle.year}` : ''}
            </p>
          </div>
        </div>
      </Card>

      {payrollEntries.length > 0 ? (
        <>
          <div className={`grid gap-3 mb-4 ${isMobileShell ? 'grid-cols-2' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4'}`}>
            <Card className="p-3.5">
              <p className="text-xs text-muted mb-1">Employees</p>
              <p className="font-display text-lg font-bold text-ink">{payrollEntries.length}</p>
            </Card>
            <Card className="p-3.5">
              <p className="text-xs text-muted mb-1">Present Days</p>
              <p className="font-display text-lg font-bold text-sage">{totalPresent}</p>
            </Card>
            <Card className="p-3.5">
              <p className="text-xs text-muted mb-1">Absent Days</p>
              <p className="font-display text-lg font-bold text-danger">{totalAbsent}</p>
            </Card>
            <Card className="p-3.5">
              <p className="text-xs text-muted mb-1">Total Net Payable</p>
              <p className="font-display text-lg font-bold text-brand">
                ₹{(totals?.totalNet || 0).toLocaleString('en-IN')}
              </p>
            </Card>
          </div>

          {isMobileShell ? (
            <div className="space-y-2.5">
              {payrollEntries.map((entry) => (
                <Card key={entry.id} className="p-3.5 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-ink truncate">{entry.employeeName}</p>
                      <p className="text-[11px] text-muted truncate">
                        {entry.employeeCode} · {siteLabel(entry.workSite)}
                      </p>
                    </div>
                    <Badge tone="brand">₹{entry.netPayable.toLocaleString('en-IN')}</Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-2 rounded-xl border border-line bg-canvas/50 p-2.5 text-xs">
                    <div>
                      <span className="text-[10px] text-muted block">Earnings</span>
                      <span className="font-semibold text-sage">₹{entry.totalEarnings.toLocaleString('en-IN')}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-muted block">Deductions</span>
                      <span className="font-semibold text-danger">-₹{entry.totalDeductions.toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-end gap-1.5 pt-1">
                    <Button size="sm" variant="secondary" onClick={() => setSelectedEntry(entry)}>
                      <Eye className="h-3.5 w-3.5 mr-1" /> Preview
                    </Button>
                    <Button size="sm" variant="soft" onClick={() => handleDownloadPdf(entry)}>
                      <Download className="h-3.5 w-3.5 mr-1" /> PDF
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => handleSendPayslipNotification(entry)}>
                      <BellRing className="h-3.5 w-3.5 mr-1" /> Notify
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full table-auto border-collapse">
                <thead>
                  <tr className="border-b border-line/60 bg-surface/30">
                    <th className="px-4 py-3 text-left text-xs font-medium text-muted">Emp Code</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-muted">Name</th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-muted">Earnings</th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-muted">Deductions</th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-muted">Net Pay</th>
                    <th className="px-4 py-3 text-center text-xs font-medium text-muted">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {payrollEntries.map((entry) => (
                    <tr key={entry.id} className="border-b border-line/30 hover:bg-surface/30">
                      <td className="px-4 py-3 font-mono text-sm min-w-0">{entry.employeeCode}</td>
                      <td className="px-4 py-3 font-medium text-ink min-w-0">{entry.employeeName}</td>
                      <td className="px-4 py-3 text-right font-medium text-ink min-w-0">
                        ₹{entry.totalEarnings.toLocaleString('en-IN')}
                      </td>
                      <td className="px-4 py-3 text-right text-muted min-w-0">
                        ₹{entry.totalDeductions.toLocaleString('en-IN')}
                      </td>
                      <td className="px-4 py-3 text-right font-medium text-brand min-w-0">
                        ₹{entry.netPayable.toLocaleString('en-IN')}
                      </td>
                      <td className="px-4 py-3 text-center min-w-0">
                        <div className="flex items-center justify-center gap-1">
                          <Button variant="ghost" size="icon" onClick={() => setSelectedEntry(entry)} title="Preview Payslip">
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => handleDownloadPdf(entry)} title="Print / Save Payslip">
                            <Printer className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => handleDownloadPdf(entry)} title="Download PDF / Print">
                            <Download className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => handleSendPayslipNotification(entry)} title="Send Notification">
                            <BellRing className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      ) : (
        <EmptyState
          icon={<Calendar />}
          title="No payslips generated yet"
          description="Generate payroll entries using Monthly Payroll, then return here to view and export payslips."
          primaryAction={{
            label: 'Go to Payroll',
            onClick: () => navigate('/hr/payroll/monthly'),
            icon: <Wallet className="h-4 w-4" />,
          }}
        />
      )}

      <Modal
        open={Boolean(selectedEntry)}
        onClose={() => setSelectedEntry(null)}
        title="Payslip Preview"
        description={selectedEntry ? `${companyLabel(selectedEntry.company)} · ${activeCycle ? `${activeCycle.month} ${activeCycle.year}` : 'Current'}` : ''}
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setSelectedEntry(null)}>Close</Button>
            {selectedEntry && (
              <Button variant="secondary" onClick={() => handleDownloadPdf(selectedEntry)}>
                <Download className="h-4 w-4 mr-1.5" /> Download PDF
              </Button>
            )}
            <Button variant="primary" onClick={() => window.print()}>
              <Printer className="h-4 w-4 mr-1.5" /> Print
            </Button>
          </>
        }
      >
        {selectedEntry && (
          <div className="space-y-4 text-xs">
            <div className="rounded-xl border border-line bg-canvas/50 p-3 space-y-1">
              <p className="text-sm font-bold text-ink">{selectedEntry.employeeName}</p>
              <p className="text-muted">{selectedEntry.employeeCode} · {siteLabel(selectedEntry.workSite)}</p>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl border border-line p-2.5">
                <span className="text-muted block text-[10px]">Working</span>
                <span className="font-bold text-ink">{selectedEntry.workingDays}d</span>
              </div>
              <div className="rounded-xl border border-line p-2.5">
                <span className="text-muted block text-[10px]">Present</span>
                <span className="font-bold text-sage">{selectedEntry.presentDays}d</span>
              </div>
              <div className="rounded-xl border border-line p-2.5">
                <span className="text-muted block text-[10px]">Absent</span>
                <span className="font-bold text-danger">{selectedEntry.absentDays}d</span>
              </div>
            </div>
            {/* Itemized Earnings (Matched to Photo 3 Screen 10) */}
            <div className="rounded-xl border border-line overflow-hidden">
              <div className="bg-canvas/70 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-faint">
                Earnings
              </div>
              <div className="divide-y divide-line/60">
                <div className="flex justify-between px-3 py-2">
                  <span className="text-muted">Basic + Attendance Wages</span>
                  <span className="font-medium text-ink">
                    ₹{(selectedEntry.totalEarnings - (selectedEntry.allowances?.Other || 0)).toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between px-3 py-2">
                  <span className="text-muted">Allowances (HRA / Conveyance / Other)</span>
                  <span className="font-medium text-ink">₹{(selectedEntry.allowances?.Other || 0).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between px-3 py-2 bg-canvas/40 font-semibold">
                  <span className="text-ink">Total Earnings</span>
                  <span className="text-sage">₹{selectedEntry.totalEarnings.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>

            {/* Itemized Deductions */}
            <div className="rounded-xl border border-line overflow-hidden">
              <div className="bg-canvas/70 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-faint">
                Deductions
              </div>
              <div className="divide-y divide-line/60">
                <div className="flex justify-between px-3 py-2">
                  <span className="text-muted">PF Deduction</span>
                  <span className="font-medium text-ink">₹{(selectedEntry.pfDeduction || 0).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between px-3 py-2">
                  <span className="text-muted">ESIC / Ration / Other</span>
                  <span className="font-medium text-ink">
                    ₹{((selectedEntry.rationDeduction || 0) + (selectedEntry.otherDeductions?.Other || 0)).toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between px-3 py-2">
                  <span className="text-muted">Advance Recovery EMI</span>
                  <span className="font-medium text-ink">₹{(selectedEntry.advanceDeductions || 0).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between px-3 py-2 bg-canvas/40 font-semibold">
                  <span className="text-ink">Total Deductions</span>
                  <span className="text-danger">-₹{selectedEntry.totalDeductions.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>

            <div className="flex justify-between px-3.5 py-3 rounded-xl border border-brand/30 bg-brand-soft/40 font-bold text-sm">
              <span className="text-ink">Net Salary Payable</span>
              <span className="text-brand">₹{selectedEntry.netPayable.toLocaleString('en-IN')}</span>
            </div>
          </div>
        )}
      </Modal>
    </PageShell>
  )
}
