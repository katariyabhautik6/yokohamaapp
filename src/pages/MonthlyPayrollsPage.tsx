import { useState, useMemo } from 'react'
import { Calendar, Download, Search, Eye, HandCoins, RotateCw, Check } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { usePayrollProcessor } from '../hooks/usePayrollProcessor'
import { useCompanySiteData } from '../hooks/useEmployeeMaster'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Modal } from '../components/ui/Modal'
import { Select } from '../components/ui/Select'
import { PageShell } from '../components/layout/PageShell'
import { EmptyState } from '../components/ui/EmptyState'

export function MonthlyPayrollsPage() {
  const { notify, isMobileShell } = useApp()
  const {
    payrollCycles,
    calculatePayroll,
    createPayrollCycle,
    updatePayrollEntry,
    finalizePayroll,
    processAdvanceDeductions,
    attendance,
    employees,
  } = usePayrollProcessor()
  const { companies, sites } = useCompanySiteData()

  const [companyFilter, setCompanyFilter] = useState('all')
  const [siteFilter, setSiteFilter] = useState('all')
  const [currentCycle, setCurrentCycle] = useState<string | null>(() => payrollCycles[0]?.id ?? null)
  const [selectedCycle, setSelectedCycle] = useState<string | null>(null)
  const [viewingEntry, setViewingEntry] = useState<any>(null)
  const [searchTerm, setSearchTerm] = useState('')

  // Calculate payroll entries based on current filters
  const payrollEntries = useMemo(() => {
    if (!currentCycle) return []
    
    return calculatePayroll(currentCycle, companyFilter !== 'all' ? companyFilter : undefined, siteFilter !== 'all' ? siteFilter : undefined)
  }, [payrollCycles, currentCycle, companyFilter, siteFilter, calculatePayroll])

  // Filtered payroll entries
  const filteredEntries = useMemo(() => {
    if (!searchTerm) {
      return payrollEntries.filter((entry) => {
        const matchesCompany = companyFilter === 'all' || entry.company === companyFilter
        const matchesSite = siteFilter === 'all' || entry.workSite === siteFilter
        return matchesCompany && matchesSite
      })
    }
    return payrollEntries.filter((entry) => {
      const matchesSearch = entry.employeeCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
        entry.employeeName.toLowerCase().includes(searchTerm.toLowerCase())
      const matchesCompany = companyFilter === 'all' || entry.company === companyFilter
      const matchesSite = siteFilter === 'all' || entry.workSite === siteFilter
      return matchesSearch && matchesCompany && matchesSite
    })
  }, [payrollEntries, searchTerm, companyFilter, siteFilter])

  // Calculate totals
  const totalEarnings = useMemo(() => {
    return filteredEntries.reduce((sum, entry) => sum + entry.totalEarnings, 0)
  }, [filteredEntries])

  const totalDeductions = useMemo(() => {
    return filteredEntries.reduce((sum, entry) => sum + entry.totalDeductions, 0)
  }, [filteredEntries])

  const totalNetPay = useMemo(() => {
    return filteredEntries.reduce((sum, entry) => sum + entry.netPayable, 0)
  }, [filteredEntries])

  const pendingAttendance = useMemo(() => {
    return attendance.filter(a => a.status === 'pending').length
  }, [attendance])

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount)
  }

  // Handle create new payroll cycle
  const handleCreatePayrollCycle = () => {
    const company = companyFilter !== 'all' ? companyFilter : companies[0]?.id
    const site = siteFilter !== 'all' ? siteFilter : sites[0]?.id
    const cycle = createPayrollCycle(company, site)
    setCurrentCycle(cycle.id)
    setSelectedCycle(cycle.id)
  }

  // Handle process advances (save entries to hr.payrollEntries first so advance EMIs execute cleanly)
  const handleProcessAdvances = () => {
    const cycleIdToUse = selectedCycle ?? currentCycle
    if (!cycleIdToUse) {
      notify({ tone: 'warning', title: 'Select a cycle', description: 'Please select a payroll cycle first.' })
      return
    }
    filteredEntries.forEach((entry) => updatePayrollEntry(entry))
    processAdvanceDeductions(cycleIdToUse, 'current-user')
    notify({ tone: 'success', title: 'Advances processed', description: 'Advance EMI deductions adjusted against this payroll cycle.' })
    setSelectedCycle(null)
  }

  const handleExportPayrollCsv = () => {
    const rows = [
      ['Employee Code', 'Employee Name', 'Present Days', 'Basic Salary', 'Total Earnings', 'PF', 'Advance EMI', 'Total Deductions', 'Net Payable'],
      ...filteredEntries.map((e) => [
        e.employeeCode,
        e.employeeName,
        e.presentDays,
        e.basicSalary,
        e.totalEarnings,
        e.pfDeduction,
        e.advanceDeductions,
        e.totalDeductions,
        e.netPayable,
      ]),
    ]
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `yokohama-payroll-report-${currentCycle || 'cycle'}.csv`
    a.click()
    URL.revokeObjectURL(url)
    notify({ tone: 'success', title: 'Payroll report exported', description: `${filteredEntries.length} rows exported.` })
  }

  // Handle finalize payroll
  const handleFinalize = (cycleId: string) => {
    try {
      filteredEntries.forEach((entry) => updatePayrollEntry({ ...entry, payrollCycleId: cycleId, status: 'finalized', paymentStatus: 'paid' }))
      finalizePayroll(cycleId, 'current-user')
      notify({ tone: 'success', title: 'Payroll finalized', description: 'Monthly payroll cycle finalized and saved to Salary History.' })
    } catch (error: any) {
      notify({ tone: 'warning', title: 'Finalization failed', description: error.message || 'Failed to finalize payroll' })
    }
  }

  return (
    <PageShell
      title="Monthly Payroll"
      description="Process and manage monthly payroll with advance deduction tracking"
      crumbs={[{ label: 'Payroll' }, { label: 'Monthly Payroll' }]}
      icon={<Calendar className="h-6 w-6" />}
    >
      <div className="flex flex-col gap-6">
        {/* Header actions */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-2xl font-bold text-ink">Monthly Payroll</h1>
            <p className="text-muted text-sm">Process salary and track advance deductions</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" onClick={handleExportPayrollCsv}>
              <Download className="h-4 w-4 mr-2" /> Payroll Report CSV
            </Button>
            <Button variant="primary" onClick={handleCreatePayrollCycle}>
              <svg className="h-4 w-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
              New Payroll Cycle
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        {currentCycle && (
          <div className={`grid gap-3 mb-2 ${isMobileShell ? 'grid-cols-2' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6'}`}>
            <Card className="p-4">
              <p className="text-xs text-muted mb-1">Total Employees</p>
              <p className="font-medium text-ink font-display">{employees.length}</p>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-muted mb-1">Pending Attendance</p>
              <p className="font-medium text-ink font-display text-danger">{pendingAttendance}</p>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-muted mb-1">Total Earnings</p>
              <p className="font-medium text-ink font-display text-brand">{formatCurrency(totalEarnings)}</p>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-muted mb-1">Total Deductions</p>
              <p className="font-medium text-ink font-display text-brand">{formatCurrency(totalDeductions)}</p>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-muted mb-1">Total Net Pay</p>
              <p className="font-medium text-ink font-display text-brand">{formatCurrency(totalNetPay)}</p>
            </Card>
          </div>
        )}

        {/* Filters */}
        <Card className="p-4 mb-4">
          <div className="flex flex-col lg:flex-row gap-3">
            <div className="relative flex-1 min-w-0">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
              <input
                type="text"
                placeholder="Search by employee code or name..."
                className="h-10 rounded-xl border bg-surface pl-10 pr-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand/30 w-full"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:flex lg:flex-wrap">
              <Select
                value={companyFilter}
                onChange={(e) => setCompanyFilter(e.target.value)}
                className="w-full lg:w-44"
              >
                <option value="all">All Companies</option>
                {companies.map((c: any) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </Select>
              <Select
                value={siteFilter}
                onChange={(e) => setSiteFilter(e.target.value)}
                className="w-full lg:w-40"
              >
                <option value="all">All Sites</option>
                {sites.map((s: any) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </Select>
              {payrollCycles.length > 0 && (
                <Select
                  value={currentCycle || ''}
                  onChange={(e) => setCurrentCycle(e.target.value)}
                  className="w-full lg:w-40"
                >
                  <option value="">Select Cycle</option>
                  {payrollCycles.map((c: any) => (
                    <option key={c.id} value={c.id}>{c.month} {c.year}</option>
                  ))}
                </Select>
              )}
            </div>
          </div>
        </Card>

        {/* Payroll Entries List / Table */}
        <div>
          {payrollEntries.length === 0 ? (
            <EmptyState
              icon={<Calendar className="h-8 w-8 text-muted/60" />}
              title="No Payroll Entries"
              description={currentCycle ? "No entries match the selected filters" : "Create a new payroll cycle to get started"}
            />
          ) : isMobileShell ? (
            <div className="space-y-2.5">
              {filteredEntries.map((entry, index) => (
                <Card key={index} className="p-3.5 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-ink truncate">{entry.employeeName}</p>
                      <p className="text-[11px] text-muted truncate">
                        {entry.employeeCode} · {sites.find((s: any) => s.id === entry.workSite)?.name ?? entry.workSite}
                      </p>
                    </div>
                    <Badge tone={entry.status === 'finalized' ? 'sage' : 'brand'} dot>
                      {entry.status}
                    </Badge>
                  </div>
                  <div className="grid grid-cols-3 gap-2 rounded-xl border border-line bg-canvas/50 p-2.5 text-xs">
                    <div>
                      <span className="text-[10px] text-muted block">Basic</span>
                      <span className="font-semibold text-ink">{formatCurrency(entry.basicSalary)}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-muted block">Adv. Ded.</span>
                      <span className="font-semibold text-danger">-{formatCurrency(entry.advanceDeductions)}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-muted block">Net Pay</span>
                      <span className="font-bold text-brand">{formatCurrency(entry.netPayable)}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-end gap-1.5 pt-1">
                    <Button size="sm" variant="secondary" onClick={() => setViewingEntry(entry)}>
                      <Eye className="h-3.5 w-3.5 mr-1" /> Breakdown
                    </Button>
                    {entry.status !== 'finalized' && (
                      <Button size="sm" variant="soft" onClick={() => setSelectedCycle(entry.payrollCycleId)}>
                        <HandCoins className="h-3.5 w-3.5 mr-1" /> Advances
                      </Button>
                    )}
                    {entry.status === 'processing' && (
                      <Button size="sm" variant="primary" onClick={() => handleFinalize(entry.payrollCycleId)}>
                        <Check className="h-3.5 w-3.5 mr-1" /> Finalize
                      </Button>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <div className="overflow-x-auto">
            <table className="w-full table-auto border-collapse">
              <thead>
                <tr className="border-b border-line/60 bg-surface/30">
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted">Employee</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted">Company / Site</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-muted">Basic</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-muted">Net Pay</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-muted">Status</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-muted">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredEntries.map((entry, index) => (
                  <tr key={index} className="border-b border-line/30 hover:bg-surface/30">
                    <td className="px-4 py-3 font-medium min-w-0">
                      {entry.employeeName} ({entry.employeeCode})
                    </td>
                    <td className="px-4 py-3 min-w-0">
                      <div className="text-sm">{companies.find((c) => c.id === entry.company)?.name ?? entry.company}</div>
                      <div className="text-xs text-muted">{sites.find((s) => s.id === entry.workSite)?.name ?? entry.workSite}</div>
                    </td>
                    <td className="px-4 py-3 text-right font-medium text-ink min-w-0">{formatCurrency(entry.basicSalary)}</td>
                    <td className="px-4 py-3 text-right font-medium text-ink min-w-0">{formatCurrency(entry.netPayable)}</td>
                    <td className="px-4 py-3 text-center min-w-0">
                      <span className={entry.status === 'finalized' ? 'text-sage' : 'text-brand'}>
                        {entry.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center min-w-0">
                      <div className="flex items-center justify-center gap-1">
                        <Button size="icon-sm" variant="ghost" title="View Details" onClick={() => setViewingEntry(entry)}>
                          <Eye className="h-4 w-4" />
                        </Button>
                        {entry.status !== 'finalized' && (
                          <Button size="icon-sm" variant="soft" title="Process Deductions" onClick={() => setSelectedCycle(entry.payrollCycleId)}>
                            <HandCoins className="h-4 w-4" />
                          </Button>
                        )}
                        {entry.status === 'processing' && (
                          <Button size="icon-sm" variant="primary" title="Finalize" onClick={() => handleFinalize(entry.payrollCycleId)}>
                            <Check className="h-4 w-4" />
                          </Button>
                        )}
                        {entry.status === 'finalized' && (
                          <Button size="icon-sm" variant="secondary" title="View Summary" onClick={() => setViewingEntry(entry)}>
                            <RotateCw className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          )}
        </div>

        {/* Process Advance Deductions Modal */}
        <Modal
          open={Boolean(selectedCycle)}
          onClose={() => setSelectedCycle(null)}
          title="Process Advance Deductions"
          description="Apply approved monthly advance EMI deductions to this payroll cycle."
          size="sm"
          footer={
            <>
              <Button variant="secondary" onClick={() => setSelectedCycle(null)}>Cancel</Button>
              <Button variant="primary" onClick={handleProcessAdvances}>Process Deductions</Button>
            </>
          }
        >
          <p className="text-xs text-muted leading-relaxed">
            This will deduct active monthly recovery installments from employees with approved salary advances in this cycle and update their remaining advance balance.
          </p>
        </Modal>

        {/* Payroll Entry Breakdown Modal */}
        <Modal
          open={Boolean(viewingEntry)}
          onClose={() => setViewingEntry(null)}
          title={viewingEntry ? `${viewingEntry.employeeName} (${viewingEntry.employeeCode})` : 'Payroll Breakdown'}
          size="sm"
          footer={<Button variant="secondary" onClick={() => setViewingEntry(null)}>Close</Button>}
        >
          {viewingEntry && (
            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl border border-line bg-canvas/50 p-2.5">
                  <span className="text-[10px] text-muted block">Present</span>
                  <span className="font-bold text-sage">{viewingEntry.presentDays}d</span>
                </div>
                <div className="rounded-xl border border-line bg-canvas/50 p-2.5">
                  <span className="text-[10px] text-muted block">Leave</span>
                  <span className="font-bold text-gold">{viewingEntry.leaveDays}d</span>
                </div>
                <div className="rounded-xl border border-line bg-canvas/50 p-2.5">
                  <span className="text-[10px] text-muted block">Absent</span>
                  <span className="font-bold text-danger">{viewingEntry.absentDays}d</span>
                </div>
              </div>
              <div className="rounded-xl border border-line divide-y divide-line/60">
                <div className="flex justify-between px-3 py-2">
                  <span className="text-muted">Total Earnings</span>
                  <span className="font-semibold text-sage">{formatCurrency(viewingEntry.totalEarnings)}</span>
                </div>
                <div className="flex justify-between px-3 py-2">
                  <span className="text-muted">PF & Deductions</span>
                  <span className="font-semibold text-danger">-{formatCurrency(viewingEntry.totalDeductions)}</span>
                </div>
                <div className="flex justify-between px-3 py-2.5 bg-canvas/50 font-bold">
                  <span className="text-ink">Net Payable</span>
                  <span className="text-brand">{formatCurrency(viewingEntry.netPayable)}</span>
                </div>
              </div>
            </div>
          )}
        </Modal>
      </div>
    </PageShell>
  )
}