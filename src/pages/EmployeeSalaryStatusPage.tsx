import { useState, useMemo } from 'react'
import { Eye, Search } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { useEmployeeMaster } from '../hooks/useEmployeeMaster'
import { usePayrollProcessor } from '../hooks/usePayrollProcessor'
import { useBankDetails } from '../hooks/useBankDetails'
import { useAdvanceSalary } from '../hooks/useAdvanceSalary'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { Card } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { Modal } from '../components/ui/Modal'
import { Select } from '../components/ui/Select'
import { PageShell } from '../components/layout/PageShell'

const STATUS_TONES: Record<string, 'brand' | 'sage' | 'sky' | 'gold' | 'neutral' | 'danger'> = {
  draft: 'neutral',
  processed: 'sage',
  processing: 'brand',
  pending: 'sky',
  approved: 'brand',
  finalized: 'sage',
  rejected: 'danger',
}

export function EmployeeSalaryStatusPage() {
  const { isMobileShell, activeRole } = useApp()
  const { companies, sites } = useEmployeeMaster()
  const { currentCycle, payrollCycles, calculatePayroll } = usePayrollProcessor()
  const { details: bankDetails } = useBankDetails()
  const { entries: advanceEntries } = useAdvanceSalary()

  const [searchQuery, setSearchQuery] = useState('')
  const [companyFilter, setCompanyFilter] = useState('all')
  const [siteFilter, setSiteFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [selectedCycleId, setSelectedCycleId] = useState<string>(() => (currentCycle ?? payrollCycles[0])?.id ?? '')
  const [selectedEntry, setSelectedEntry] = useState<any>(null)

  const cycleToUse = payrollCycles.find((c) => c.id === selectedCycleId) ?? currentCycle ?? payrollCycles[0]

  const selectedEntryHistory = useMemo(() => {
    if (!selectedEntry) return []
    return payrollCycles.map((cycle) => {
      const entries = calculatePayroll(cycle.id)
      const match = entries.find((e) => e.employeeId === selectedEntry.employeeId)
      return {
        cycleId: cycle.id,
        label: `${cycle.month} ${cycle.year}`,
        status: cycle.status,
        netPayable: match?.netPayable ?? selectedEntry.netPayable,
        presentDays: match?.presentDays ?? selectedEntry.presentDays,
      }
    })
  }, [selectedEntry, payrollCycles, calculatePayroll])

  const payrollEntries = useMemo(() => {
    if (!cycleToUse) return []
    return calculatePayroll(
      cycleToUse.id,
      companyFilter !== 'all' ? companyFilter : undefined,
      siteFilter !== 'all' ? siteFilter : undefined,
    )
  }, [cycleToUse, companyFilter, siteFilter, calculatePayroll])

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return payrollEntries.filter((entry) => {
      if (activeRole.id === 'employee' && entry.employeeCode !== activeRole.profile.employeeCode) {
        return false
      }
      const matchesSearch =
        !q ||
        entry.employeeCode.toLowerCase().includes(q) ||
        entry.employeeName.toLowerCase().includes(q)
      const matchesStatus = statusFilter === 'all' || entry.status === statusFilter
      return matchesSearch && matchesStatus
    })
  }, [payrollEntries, searchQuery, statusFilter, activeRole])

  const approvedAdvancesCount = useMemo(
    () => advanceEntries.filter((a) => a.status === 'approved' && a.remainingBalance > 0).length,
    [advanceEntries],
  )

  const companyName = (id: string) => companies.find((c: any) => c.id === id)?.name ?? id
  const siteName = (id: string) => sites.find((s: any) => s.id === id)?.name ?? id

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount)

  const getSalaryStatusTone = (status: string): 'sage' | 'sky' | 'gold' | 'danger' | 'brand' | 'neutral' =>
    STATUS_TONES[status] || 'neutral'

  return (
    <PageShell
      title="Employee Salary Status"
      description="Look up employee salary status, advance deductions, and bank verification."
      crumbs={[{ label: 'Employee Support' }, { label: 'Employee Salary Status' }]}
      icon={<Search className="h-6 w-6" />}
    >
      <div className="flex flex-col gap-4">
        <Card className="p-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
            <div className="relative flex-1 min-w-0">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
              <Input
                placeholder="Search by employee name or code..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-4 lg:flex lg:flex-wrap">
              <Select
                value={cycleToUse?.id ?? ''}
                onChange={(e) => setSelectedCycleId(e.target.value)}
                className="w-full lg:w-40"
              >
                {payrollCycles.map((c) => (
                  <option key={c.id} value={c.id}>{c.month} {c.year}</option>
                ))}
              </Select>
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
              <Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full lg:w-36"
              >
                <option value="all">All Status</option>
                <option value="processing">Processing</option>
                <option value="finalized">Finalized</option>
                <option value="pending">Pending</option>
              </Select>
            </div>
          </div>
        </Card>

        <div className={`grid gap-3 ${isMobileShell ? 'grid-cols-2' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4'}`}>
          <Card className="p-3.5">
            <p className="text-xs text-muted mb-1">Payroll Entries</p>
            <p className="font-display text-lg font-bold text-ink">{filteredEntries.length}</p>
          </Card>
          <Card className="p-3.5">
            <p className="text-xs text-muted mb-1">Approved Advances</p>
            <p className="font-display text-lg font-bold text-brand">{approvedAdvancesCount}</p>
          </Card>
          <Card className="p-3.5">
            <p className="text-xs text-muted mb-1">In Progress</p>
            <p className="font-display text-lg font-bold text-sky">
              {filteredEntries.filter((e) => e.status !== 'finalized').length}
            </p>
          </Card>
          <Card className="p-3.5">
            <p className="text-xs text-muted mb-1">Finalized</p>
            <p className="font-display text-lg font-bold text-sage">
              {filteredEntries.filter((e) => e.status === 'finalized').length}
            </p>
          </Card>
        </div>

        {isMobileShell ? (
          <div className="space-y-2.5">
            {filteredEntries.length === 0 ? (
              <Card className="p-8 text-center text-xs text-muted">
                No payroll entries match your filters
              </Card>
            ) : (
              filteredEntries.map((entry) => {
                const isBankVerified =
                  bankDetails.find((d) => d.employeeId === entry.employeeId)?.status === 'verified'
                return (
                  <Card key={entry.id} className="p-3.5 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-ink truncate">{entry.employeeName}</p>
                        <p className="text-[11px] text-muted truncate">
                          {entry.employeeCode} · {siteName(entry.workSite)}
                        </p>
                      </div>
                      <Badge tone={getSalaryStatusTone(entry.status as string)} dot>
                        {entry.status}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-3 gap-2 rounded-xl border border-line bg-canvas/50 p-2.5 text-xs">
                      <div>
                        <span className="text-[10px] text-muted block">Basic</span>
                        <span className="font-semibold text-ink">{formatCurrency(entry.basicSalary)}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-muted block">Net Pay</span>
                        <span className="font-bold text-brand">{formatCurrency(entry.netPayable)}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-muted block">Bank</span>
                        <span className={`font-semibold ${isBankVerified ? 'text-sage' : 'text-danger'}`}>
                          {isBankVerified ? 'Verified' : 'Pending'}
                        </span>
                      </div>
                    </div>
                    <div className="flex justify-end">
                      <Button size="sm" variant="secondary" onClick={() => setSelectedEntry(entry)}>
                        <Eye className="h-3.5 w-3.5 mr-1" /> Full Breakdown
                      </Button>
                    </div>
                  </Card>
                )
              })
            )}
          </div>
        ) : (
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full table-auto border-collapse">
                <thead>
                  <tr className="border-b border-line/60 bg-surface/30">
                    <th className="px-4 py-3 text-left text-xs font-medium text-muted">Employee</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-muted">Company / Site</th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-muted">Basic</th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-muted">Net Pay</th>
                    <th className="px-4 py-3 text-center text-xs font-medium text-muted">Payroll Status</th>
                    <th className="px-4 py-3 text-center text-xs font-medium text-muted">Bank Status</th>
                    <th className="px-4 py-3 text-center text-xs font-medium text-muted">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEntries.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-12 text-center text-muted">
                        No payroll entries found for the selected period
                      </td>
                    </tr>
                  ) : (
                    filteredEntries.map((entry) => (
                      <tr key={entry.id} className="border-b border-line/30 hover:bg-surface/30">
                        <td className="px-4 py-3 min-w-0">
                          <div className="font-medium">{entry.employeeName}</div>
                          <div className="text-xs text-muted">{entry.employeeCode}</div>
                        </td>
                        <td className="px-4 py-3 min-w-0">
                          <div className="text-sm">{companyName(entry.company)}</div>
                          <div className="text-xs text-muted">{siteName(entry.workSite)}</div>
                        </td>
                        <td className="px-4 py-3 text-right font-medium text-ink min-w-0">
                          {formatCurrency(entry.basicSalary)}
                        </td>
                        <td className="px-4 py-3 text-right font-medium text-ink min-w-0">
                          {formatCurrency(entry.netPayable)}
                        </td>
                        <td className="px-4 py-3 text-center min-w-0">
                          <Badge tone={getSalaryStatusTone(entry.status as string)} dot>
                            {entry.status}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-center min-w-0">
                          {bankDetails.find((d) => d.employeeId === entry.employeeId)?.status === 'verified' ? (
                            <span className="text-sage text-xs font-medium">Verified</span>
                          ) : (
                            <span className="text-danger text-xs font-medium">Not Verified</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-center min-w-0">
                          <Button size="icon-sm" variant="ghost" title="View Details" onClick={() => setSelectedEntry(entry)}>
                            <Eye className="h-4 w-4" />
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>

      <Modal
        open={Boolean(selectedEntry)}
        onClose={() => setSelectedEntry(null)}
        title={selectedEntry ? `${selectedEntry.employeeName} (${selectedEntry.employeeCode})` : 'Salary Breakdown'}
        description={selectedEntry ? `${companyName(selectedEntry.company)} · ${siteName(selectedEntry.workSite)}` : ''}
        size="sm"
        footer={<Button variant="secondary" onClick={() => setSelectedEntry(null)}>Close</Button>}
      >
        {selectedEntry && (
          <div className="space-y-3 text-xs">
            <div className="rounded-xl border border-line divide-y divide-line/60">
              <div className="flex justify-between px-3 py-2">
                <span className="text-muted">Basic + Attendance Earnings</span>
                <span className="font-semibold text-sage">{formatCurrency(selectedEntry.totalEarnings)}</span>
              </div>
              <div className="flex justify-between px-3 py-2">
                <span className="text-muted">PF & Ration Deductions</span>
                <span className="font-semibold text-danger">-{formatCurrency(selectedEntry.pfDeduction + selectedEntry.rationDeduction)}</span>
              </div>
              <div className="flex justify-between px-3 py-2">
                <span className="text-muted">Advance EMI Deduction</span>
                <span className="font-semibold text-danger">-{formatCurrency(selectedEntry.advanceDeductions || 0)}</span>
              </div>
              <div className="flex justify-between px-3 py-2.5 bg-canvas/50 font-bold text-sm">
                <span className="text-ink">Net Payable</span>
                <span className="text-brand">{formatCurrency(selectedEntry.netPayable)}</span>
              </div>
            </div>

            {selectedEntryHistory.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-faint">Salary History</p>
                <div className="rounded-xl border border-line divide-y divide-line/60">
                  {selectedEntryHistory.map((h) => (
                    <div key={h.cycleId} className="flex items-center justify-between px-3 py-2">
                      <div>
                        <p className="font-semibold text-ink">{h.label}</p>
                        <p className="text-[10px] text-muted">{h.presentDays} present · {h.status}</p>
                      </div>
                      <span className="font-semibold text-brand">{formatCurrency(h.netPayable)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </PageShell>
  )
}
