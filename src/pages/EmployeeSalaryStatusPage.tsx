import { useState, useMemo } from 'react'
import { Search } from 'lucide-react'
import { useEmployeeMaster } from '../hooks/useEmployeeMaster'
import { usePayrollProcessor } from '../hooks/usePayrollProcessor'
import { useBankDetails } from '../hooks/useBankDetails'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { Card } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { Select } from '../components/ui/Select'
import { PageShell } from '../components/layout/PageShell'

const STATUS_TONES: Record<string, 'brand' | 'sage' | 'sky' | 'gold' | 'neutral' | 'danger'> = {
  draft: 'neutral',
  processed: 'sage',
  pending: 'sky',
  approved: 'brand',
  rejected: 'danger',
}

export function EmployeeSalaryStatusPage() {
  const { companies, sites } = useEmployeeMaster()
  const { currentCycle, calculatePayroll } = usePayrollProcessor()
  const { details: bankDetails } = useBankDetails()

  const [companyFilter, setCompanyFilter] = useState('all')
  const [siteFilter, setSiteFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')

  // Calculate current payroll entries
  const payrollEntries = useMemo(() => {
    if (!currentCycle) return []
    const cycleId = currentCycle.id
    return calculatePayroll(cycleId, 
      companyFilter !== 'all' ? companyFilter : undefined,
      siteFilter !== 'all' ? siteFilter : undefined
    )
  }, [currentCycle, companyFilter, siteFilter, calculatePayroll])

  const companyName = (id: string) => companies.find((c: any) => c.id === id)?.name ?? id
  const siteName = (id: string) => sites.find((s: any) => s.id === id)?.name ?? id

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount)
  }

  // Get salary status tone
  const getSalaryStatusTone = (status: string): 'sage' | 'sky' | 'gold' | 'danger' | 'brand' | 'neutral' => {
    const tones: Record<string, typeof STATUS_TONES[string]> = {
      processed: 'sage',
      pending: 'sky',
      approved: 'brand',
      rejected: 'danger',
    }
    return tones[status] || 'neutral'
  }

  return (
    <PageShell
      title="Employee Salary Status"
      description="View employee salary status, advances, and bank details"
      crumbs={[{ label: 'Employee Support' }, { label: 'Employee Salary Status' }]}
      icon={<Search className="h-6 w-6" />}
    >
      <div className="flex flex-col gap-6">
        {/* Filters */}
        <Card className="p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
              <Input
                placeholder="Search by employee code..."
                className="pl-10"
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
              <Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-36"
              >
                <option value="all">All Status</option>
                <option value="processed">Processed</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </Select>
            </div>
          </div>
        </Card>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="p-4">
            <p className="text-xs text-muted mb-1">Total Payroll Entries</p>
            <p className="font-medium text-ink font-display">{payrollEntries.length}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-muted mb-1">Approved Advances</p>
            <p className="font-medium text-ink">0</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-muted mb-1">Pending Payroll</p>
            <p className="font-medium text-ink text-sky">{payrollEntries.filter(e => e.status !== 'finalized').length}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-muted mb-1">Finalized Payroll</p>
            <p className="font-medium text-ink text-sage">{payrollEntries.filter(e => e.status === 'finalized').length}</p>
          </Card>
        </div>

        {/* Payroll Entries Table */}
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
                {payrollEntries.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-12 text-center text-muted">
                      No payroll entries found for the selected period
                    </td>
                  </tr>
                ) : (
                  payrollEntries.map((entry) => (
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
                        {bankDetails.find(d => d.employeeId === entry.employeeId)?.status === 'verified' ? (
                          <span className="text-sage text-xs font-medium">Verified</span>
                        ) : (
                          <span className="text-danger text-xs font-medium">Not Verified</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center min-w-0">
                        <div className="flex items-center justify-center gap-1">
                          <Button size="icon-sm" variant="ghost" title="View Details">
                            <Search className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </PageShell>
  )
}