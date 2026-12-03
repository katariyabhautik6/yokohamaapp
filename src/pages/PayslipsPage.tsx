import { useState, useMemo } from 'react'
import { FileText, Download, Eye, Calendar, Wallet, Printer } from 'lucide-react'
import { usePayrollProcessor } from '../hooks/usePayrollProcessor'
import { useCompanySiteData } from '../hooks/useEmployeeMaster'
import { useEmployeeMaster } from '../hooks/useEmployeeMaster'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { Card } from '../components/ui/Card'
import { Select } from '../components/ui/Select'
import { PageShell } from '../components/layout/PageShell'
import { EmptyState } from '../components/ui/EmptyState'

export function PayslipsPage() {
  const { payrollCycles, calculatePayroll } = usePayrollProcessor()
  const { companies, sites } = useCompanySiteData()
  const { employees } = useEmployeeMaster()

  // State for current payroll run
  const [companyFilter, setCompanyFilter] = useState('all')
  const [siteFilter, setSiteFilter] = useState('all')
  const [payrollEntries, setPayrollEntries] = useState<any[]>([])
  const [selectedEntry, setSelectedEntry] = useState<any>(null)

  // Get current month's cycle
  const activeCycle = useMemo(() => {
    return payrollCycles.find((c) => c.status !== 'finalized')
  }, [payrollCycles])

  // Calculate payroll when filters change
  useMemo(() => {
    if (!companyFilter || companyFilter === 'all') return

    if (activeCycle) {
      const entries = calculatePayroll(activeCycle.id, companyFilter, siteFilter !== 'all' ? siteFilter : undefined)
      setPayrollEntries(entries)
    }
  }, [companyFilter, siteFilter, activeCycle])

  const handleGeneratePayslips = () => {
    if (companyFilter && companyFilter !== 'all') {
      if (!activeCycle) {
        const entries = calculatePayroll('demo', companyFilter, siteFilter !== 'all' ? siteFilter : undefined)
        setPayrollEntries(entries)
      }
    }
  }

  const filteredEntries = useMemo(() => {
    return payrollEntries
  }, [payrollEntries])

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

  return (
    <PageShell
      title="Payslip Generation"
      description="Generate and preview monthly payslips. Export PDF or print directly. Based on calculated payroll entries."
      crumbs={[{ label: 'HR & Wages' }, { label: 'Payslips' }]}
      icon={<FileText className="h-6 w-6" />}
    >
      {/* Header with Actions */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display text-lg font-semibold text-ink">
          Payslip Generation
        </h2>
        <div className="flex items-center gap-2">
          <Button variant="secondary" onClick={() => {}}>
            <Download className="h-4 w-4 mr-2" /> Export All
          </Button>
          <Button onClick={() => {}}>
            Back to Dashboard
          </Button>
        </div>
      </div>

      {/* Pay Period Selection */}
      {!payrollEntries.length && (
        <Card className="p-4 mb-4 border-l-4 border-brand bg-brand/5">
          <h3 className="font-medium text-ink mb-3">Generate Payslips</h3>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-4">
            <div>
              <label className="text-xs text-muted mb-1 block">Select Company</label>
              <Select
                value={companyFilter}
                onChange={(e) => setCompanyFilter(e.target.value)}
              >
                <option value="all">Choose company...</option>
                {companies.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </Select>
            </div>

            <div>
              <label className="text-xs text-muted mb-1 block">Select Work Site</label>
              <Select
                value={siteFilter}
                onChange={(e) => setSiteFilter(e.target.value)}
                disabled={companyFilter === 'all'}
              >
                <option value="all">All sites</option>
                {sites.filter(s => !companyFilter || s.company === companyFilter).map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </Select>
            </div>

            <div className="flex items-end">
              <Button
                variant="primary"
                onClick={handleGeneratePayslips}
                disabled={!activeCycle || (companyFilter === 'all')}
                className="w-full sm:w-auto"
              >
                Generate Payslips
              </Button>
            </div>

            <div className="flex items-end">
              <p className="text-xs text-muted">
                {employees.filter(e => !companyFilter || e.company === companyFilter).length} employees to process
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* Pay Period Info */}
      {activeCycle && (
        <Card className="p-4 mb-4">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-medium text-ink mb-2">Active Payroll Cycle</h3>
              <div className="text-sm text-muted space-y-1">
                <p><span className="font-medium">Period:</span> {activeCycle.month} {activeCycle.year}</p>
                <p><span className="font-medium">Status:</span> <Badge tone="sage">{activeCycle.status}</Badge></p>
              </div>
            </div>
            {activeCycle.status !== 'finalized' && (
              <Badge tone="sage">Processing</Badge>
            )}
          </div>
        </Card>
      )}

      {/* Payslips Results - only show when we have data */}
      {payrollEntries.length > 0 && (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 gap-4 mb-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="p-4">
              <p className="text-xs text-muted mb-1">Employees</p>
              <p className="font-medium text-ink">{payrollEntries.length}</p>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-muted mb-1">Present Days</p>
              <p className="font-medium text-ink">{totalPresent}</p>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-muted mb-1">Absent Days</p>
              <p className="font-medium text-ink">{totalAbsent}</p>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-muted mb-1">Net Payable</p>
              <p className="font-medium text-ink font-display text-brand">{totals?.totalNet.toLocaleString() || 0}</p>
            </Card>
          </div>

          {/* Payslips Table */}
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
                {filteredEntries.map((entry) => (
                  <tr key={entry.id} className="border-b border-line/30 hover:bg-surface/30">
                    <td className="px-4 py-3 font-mono text-sm min-w-0">{entry.employeeCode}</td>
                    <td className="px-4 py-3 font-medium text-ink min-w-0">{entry.employeeName}</td>
                    <td className="px-4 py-3 text-right font-medium text-ink min-w-0">
                      {entry.totalEarnings.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-right text-muted min-w-0">
                      {entry.totalDeductions.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-right font-medium text-brand min-w-0">
                      {entry.netPayable.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-center min-w-0">
                      <div className="flex items-center justify-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setSelectedEntry(entry)}
                          title="Preview Payslip"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {}}
                          title="Print"
                        >
                          <Printer className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {}}
                          title="Download PDF"
                        >
                          <Download className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* No Active Cycle */}
      {!payrollEntries.length && activeCycle && (
        <EmptyState
          icon={<Calendar />}
          title="No payslips generated yet"
          description="Generate payroll entries using the Monthly Payroll page, then return here to create payslips."
          primaryAction={{
            label: "Go to Payroll",
            onClick: () => window.location.href = '/hr/payroll/monthly',
            icon: <Wallet className="h-4 w-4" />,
          }}
        />
      )}

      {/* Selected Entry Preview Modal */}
      {selectedEntry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-surface rounded-lg shadow-lg max-w-2xl w-full max-h-[90vh] mx-4">
            <div className="border-b border-line/80 px-6 py-4 flex justify-between items-center">
              <h3 className="font-display text-lg font-semibold text-ink">Payslip</h3>
              <Button variant="ghost" size="icon" onClick={() => setSelectedEntry(null)}>
                <Eye className="h-5 w-5" />
              </Button>
            </div>

            <div className="p-6 overflow-y-auto">
              {/* Header with Company Logo Area */}
              <div className="border-2 border-dashed border-line/60 rounded-xl p-6 mb-6 text-center">
                <h2 className="font-display text-2xl font-bold text-ink mb-2">{selectedEntry.company || 'Company Name'}</h2>
                <p className="text-muted">Payslip Preview</p>
              </div>

              {/* Employee Details */}
              <div className="grid grid-cols-1 gap-4 mb-6 sm:grid-cols-2">
                <div>
                  <h4 className="text-xs text-muted mb-2">Employee Details</h4>
                  <div className="text-sm space-y-1">
                    <p><span className="font-medium text-ink">Name:</span> {selectedEntry.employeeName}</p>
                    <p><span className="font-medium text-ink">Code:</span> {selectedEntry.employeeCode}</p>
                    <p><span className="font-medium text-ink">Work Site:</span> {selectedEntry.workSite}</p>
                  </div>
                </div>
                <div>
                  <h4 className="text-xs text-muted mb-2">Pay Period</h4>
                  <div className="text-sm space-y-1">
                    <p><span className="font-medium text-ink">Month:</span> {selectedEntry.payrollCycle?.month || 'Current'}</p>
                    <p><span className="font-medium text-ink">Date Generated:</span> {new Date().toLocaleDateString()}</p>
                  </div>
                </div>
              </div>

              {/* Attendance Summary */}
              <div className="mb-6">
                <h4 className="font-medium text-ink mb-3">Attendance Summary</h4>
                <div className="border border-line/60 rounded-xl divide-y divide-line/30">
                  <div className="flex justify-between items-center py-3 px-4">
                    <span className="text-ink">Working Days</span>
                    <span className="font-medium text-ink">{selectedEntry.workingDays}</span>
                  </div>
                  <div className="flex justify-between items-center py-3 px-4 border-y border-line/30">
                    <span className="text-ink">Present Days</span>
                    <span className="font-medium text-ink">{selectedEntry.presentDays}</span>
                  </div>
                  <div className="flex justify-between items-center py-3 px-4">
                    <span className="text-muted">Absent Days</span>
                    <span className="font-medium text-ink text-danger">{selectedEntry.absentDays}</span>
                  </div>
                </div>
              </div>

              {/* Summary Table */}
              <div className="border border-line/60 rounded-xl mb-6">
                <div className="divide-y divide-line/30">
                  <div className="flex justify-between items-center py-3 px-4">
                    <span className="text-ink font-medium">Total Earnings</span>
                    <span className="font-medium text-brand">{selectedEntry.totalEarnings.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center py-3 px-4 bg-surface/30">
                    <span className="font-medium text-ink">{selectedEntry.totalDeductions.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {/* Final Net Pay */}
              <div className="text-right p-4">
                <p className="text-xs text-muted mb-1">NET PAYABLE</p>
                <p className="font-display text-2xl font-bold text-brand">
                  {selectedEntry.netPayable.toLocaleString()}
                </p>
              </div>

              {/* Actions */}
              <div className="border-t border-line/80 pt-4 flex gap-2 justify-end">
                <Button variant="secondary" onClick={() => setSelectedEntry(null)}>
                  Close
                </Button>
                <Button variant="primary">
                  <Printer className="h-4 w-4 mr-2" /> Print
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </PageShell>
  )
}