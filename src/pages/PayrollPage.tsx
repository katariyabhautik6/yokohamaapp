import { Wallet, Plus, Layers, Receipt, Search, ArrowRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { usePayrollProcessor } from '../hooks/usePayrollProcessor'
import { useSalaryStructures } from '../hooks/useSalaryStructures'
import { useCompanySiteData } from '../hooks/useEmployeeMaster'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { ProgressBar } from '../components/ui/ProgressBar'
import { PageShell } from '../components/layout/PageShell'

const formatINR = (amount: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount)

export function PayrollPage() {
  const { isMobileShell } = useApp()
  const navigate = useNavigate()
  const { payrollCycles, employees } = usePayrollProcessor()
  const { structures } = useSalaryStructures()
  const { companies, sites } = useCompanySiteData()

  const companyName = (id?: string) => companies.find((c: any) => c.id === id)?.name ?? id ?? 'All Companies'
  const siteName = (id?: string) => sites.find((s: any) => s.id === id)?.name ?? id ?? 'All Sites'

  return (
    <PageShell
      title="Salary & Payroll"
      description="Salary structures, payroll cycles and processing status across multiple companies and work sites."
      crumbs={[{ label: 'HR & Wages' }, { label: 'Salary & Payroll' }]}
      icon={<Wallet className="h-6 w-6" />}
    >
      <div className={`grid gap-2.5 mb-5 ${isMobileShell ? 'grid-cols-2' : 'flex flex-wrap items-center gap-2'}`}>
        <Button variant="primary" size={isMobileShell ? 'sm' : 'md'} onClick={() => navigate('/hr/payroll/monthly')}>
          <Plus className="h-4 w-4 mr-1.5" /> Monthly Payroll
        </Button>
        <Button variant="secondary" size={isMobileShell ? 'sm' : 'md'} onClick={() => navigate('/hr/payroll/structures')}>
          <Layers className="h-4 w-4 mr-1.5" /> Structures
        </Button>
        <Button variant="secondary" size={isMobileShell ? 'sm' : 'md'} onClick={() => navigate('/hr/payslips')}>
          <Receipt className="h-4 w-4 mr-1.5" /> Payslips
        </Button>
        <Button variant="secondary" size={isMobileShell ? 'sm' : 'md'} onClick={() => navigate('/hr/salary-status')}>
          <Search className="h-4 w-4 mr-1.5" /> Salary Status
        </Button>
      </div>

      {/* Overview Stats */}
      <div className={`grid gap-3 mb-5 ${isMobileShell ? 'grid-cols-3' : 'grid-cols-1 sm:grid-cols-3 gap-4 mb-6'}`}>
        <Card className="p-4">
          <p className="text-xs text-muted mb-1">Active Employees in Payroll</p>
          <p className="font-display text-2xl font-bold text-ink">
            {employees.filter((e) => e.employmentStatus === 'active').length}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted mb-1">Salary Structures</p>
          <p className="font-display text-2xl font-bold text-brand">{structures.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted mb-1">Payroll Cycles</p>
          <p className="font-display text-2xl font-bold text-sage">{payrollCycles.length}</p>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Payroll Cycles */}
        <Card className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-ink">Recent Payroll Cycles</h2>
            <Button size="sm" variant="ghost" onClick={() => navigate('/hr/payroll/monthly')}>
              Run Payroll <ArrowRight className="h-3.5 w-3.5 ml-1" />
            </Button>
          </div>
          <div className="space-y-3">
            {payrollCycles.map((cycle) => (
              <div key={cycle.id} className="rounded-xl border border-line bg-canvas/50 p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-ink">
                      {cycle.month} {cycle.year}
                    </p>
                    <p className="text-xs text-muted">
                      {companyName(cycle.company)} · {siteName(cycle.workSite)}
                    </p>
                  </div>
                  <Badge tone={cycle.status === 'finalized' ? 'sage' : 'brand'} dot>
                    {cycle.status}
                  </Badge>
                </div>
                <ProgressBar value={cycle.progress} />
                <p className="text-[11px] text-muted">
                  {cycle.processed}/{cycle.total} employees processed ({cycle.progress}%)
                </p>
              </div>
            ))}
          </div>
        </Card>

        {/* Active Salary Structures */}
        <Card className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-ink">Salary Structures</h2>
            <Button size="sm" variant="ghost" onClick={() => navigate('/hr/payroll/structures')}>
              Manage <ArrowRight className="h-3.5 w-3.5 ml-1" />
            </Button>
          </div>
          <div className="space-y-3">
            {structures.map((st) => (
              <div key={st.id} className="rounded-xl border border-line bg-canvas/50 p-3.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink truncate">{st.name}</p>
                  <p className="text-xs text-muted truncate">
                    {companyName(st.company)} · {siteName(st.site)}
                  </p>
                  <p className="mt-1 text-[11px] text-faint">
                    Basic: {formatINR(st.basicSalary)} · PF: {formatINR(st.pfDeduction || 0)}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-bold text-ink">{formatINR(st.perDayRate)}/day</p>
                  <Badge tone={st.isActive ? 'sage' : 'neutral'}>{st.isActive ? 'Active' : 'Inactive'}</Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </PageShell>
  )
}
