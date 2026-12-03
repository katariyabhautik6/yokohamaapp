import { useState, useMemo } from 'react'
import { Calendar, Search, Eye, HandCoins, RotateCw } from 'lucide-react'
import { usePayrollProcessor } from '../hooks/usePayrollProcessor'
import { useCompanySiteData } from '../hooks/useEmployeeMaster'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Select } from '../components/ui/Select'
import { PageShell } from '../components/layout/PageShell'
import { EmptyState } from '../components/ui/EmptyState'

export function MonthlyPayrollsPage() {
  const { payrollCycles, calculatePayroll, createPayrollCycle, finalizePayroll, attendance, employees } = usePayrollProcessor()
  const { companies, sites } = useCompanySiteData()

  const [companyFilter, setCompanyFilter] = useState('all')
  const [siteFilter, setSiteFilter] = useState('all')
  const [currentCycle, setCurrentCycle] = useState<string | null>(null)
  const [selectedCycle, setSelectedCycle] = useState<string | null>(null)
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

  // Handle process advances
  const handleProcessAdvances = () => {
    if (!selectedCycle) {
      alert('Please select a payroll cycle')
      return
    }
    alert('Advance deductions processed successfully')
    setSelectedCycle(null)
  }

  // Handle finalize payroll
  const handleFinalize = (cycleId: string) => {
    try {
      finalizePayroll(cycleId, 'current-user')
      alert('Payroll finalized successfully')
    } catch (error: any) {
      alert(error.message || 'Failed to finalize payroll')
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
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-ink">Monthly Payroll</h1>
            <p className="text-muted text-sm">Process salary and track advance deductions</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="primary" onClick={handleCreatePayrollCycle}>
              <svg className="h-4 w-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
              New Payroll Cycle
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        {currentCycle && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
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
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
              <input
                type="text"
                placeholder="Search by employee code or name..."
                className="h-10 rounded-xl border bg-surface pl-10 pr-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand/30 w-full"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <Select
                value={companyFilter}
                onChange={(e) => setCompanyFilter(e.target.value)}
                className="w-44"
              >
                <option value="all">All Companies</option>
                {companies.map((c: any) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </Select>
              <Select
                value={siteFilter}
                onChange={(e) => setSiteFilter(e.target.value)}
                className="w-40"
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
                  className="w-40"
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

        {/* Payroll Entries Table */}
        <div className="overflow-x-auto">
          {payrollEntries.length === 0 ? (
            <EmptyState
              icon={<Calendar className="h-8 w-8 text-muted/60" />}
              title="No Payroll Entries"
              description={currentCycle ? "No entries match the selected filters" : "Create a new payroll cycle to get started"}
            />
          ) : (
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
                      <div className="text-sm">{entry.company}</div>
                      <div className="text-xs text-muted">{entry.workSite}</div>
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
                        <Button size="icon-sm" variant="ghost" title="View Details">
                          <Eye className="h-4 w-4" />
                        </Button>
                        {entry.status !== 'finalized' && (
                          <Button size="icon-sm" variant="soft" title="Process Deductions" onClick={() => {
                            setSelectedCycle(entry.payrollCycleId)
                          }}>
                            <HandCoins className="h-4 w-4" />
                          </Button>
                        )}
                        {entry.status === 'processing' && (
                          <Button size="icon-sm" variant="primary" title="Finalize" onClick={() => handleFinalize(entry.id)}>
                            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                          </Button>
                        )}
                        {entry.status === 'finalized' && (
                          <Button size="icon-sm" variant="secondary" title="Reopen">
                            <RotateCw className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Process Advance Deductions Button */}
        {selectedCycle && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-surface rounded-xl p-6 w-full max-w-md">
              <h3 className="text-lg font-medium text-ink mb-2">Process Advance Deductions</h3>
              <p className="text-sm text-muted mb-4">Processing advance deductions for the selected payroll cycle.</p>
              <p className="text-xs text-muted mb-4">Note: Advance deduction processing will be implemented soon.</p>
              <div className="flex justify-end gap-2">
                <Button variant="secondary" onClick={() => setSelectedCycle(null)}>Cancel</Button>
                <Button variant="primary" onClick={handleProcessAdvances}>Process</Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </PageShell>
  )
}