import { useMemo, useState } from 'react'
import { Wallet, Layers, Receipt, Search, ArrowRight, ChevronRight, BarChart3, Calendar } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { usePayrollProcessor } from '../hooks/usePayrollProcessor'
import { useSalaryStructures } from '../hooks/useSalaryStructures'
import { useCompanySiteData } from '../hooks/useEmployeeMaster'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { ProgressBar } from '../components/ui/ProgressBar'
import { Select } from '../components/ui/Select'
import { PageShell } from '../components/layout/PageShell'

const formatINR = (amount: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount)

export function PayrollPage() {
  const { isMobileShell } = useApp()
  const navigate = useNavigate()
  const { payrollCycles, employees, calculatePayroll } = usePayrollProcessor()
  const { structures } = useSalaryStructures()
  const { companies, sites } = useCompanySiteData()

  const [selectedCycleId, setSelectedCycleId] = useState<string>(() => payrollCycles[0]?.id ?? '')
  const activeCycle = payrollCycles.find((c) => c.id === selectedCycleId) ?? payrollCycles[0]
  const activeEntries = useMemo(
    () => (activeCycle ? calculatePayroll(activeCycle.id) : []),
    [activeCycle, calculatePayroll],
  )
  const totals = useMemo(() => {
    const basic = activeEntries.reduce((s, e) => s + e.basicSalary, 0)
    const allowances = activeEntries.reduce(
      (s, e) => s + Object.values(e.allowances || {}).reduce((a, b) => a + (b || 0), 0),
      0,
    )
    const deductions = activeEntries.reduce((s, e) => s + e.totalDeductions, 0)
    const net = activeEntries.reduce((s, e) => s + e.netPayable, 0)
    return { basic, allowances, deductions, net }
  }, [activeEntries])

  const companyName = (id?: string) => companies.find((c: any) => c.id === id)?.name ?? id ?? 'All Companies'
  const siteName = (id?: string) => sites.find((s: any) => s.id === id)?.name ?? id ?? 'All Sites'

  return (
    <PageShell
      title="Salary & Payroll"
      description="Salary summary, payroll generation, structures and payslip distribution across sites."
      crumbs={[{ label: 'HR & Wages' }, { label: 'Salary & Payroll' }]}
      icon={<Wallet className="h-6 w-6" />}
    >
      {/* Cycle Picker + 3-Col Summary (Matched to Photos 1 & 2 Screen 6) */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="w-44">
          <Select value={selectedCycleId} onChange={(e) => setSelectedCycleId(e.target.value)}>
            {payrollCycles.map((c) => (
              <option key={c.id} value={c.id}>{c.month} {c.year}</option>
            ))}
          </Select>
        </div>
        <Badge tone={activeCycle?.status === 'finalized' ? 'sage' : 'brand'}>
          {activeCycle?.status ?? 'processing'}
        </Badge>
      </div>

      {/* Overview Stats (Total Employees | Processed | Pending) */}
      <div className={`grid gap-2.5 mb-4 ${isMobileShell ? 'grid-cols-3' : 'grid-cols-1 sm:grid-cols-3 gap-4 mb-5'}`}>
        <Card className="p-3.5 bg-sky-soft/60">
          <p className="text-[11px] font-medium text-muted">Total Employees</p>
          <p className="font-display text-xl font-bold text-ink mt-1">
            {employees.filter((e) => e.employmentStatus === 'active').length}
          </p>
        </Card>
        <Card className="p-3.5 bg-sage-soft/60">
          <p className="text-[11px] font-medium text-muted">Processed</p>
          <p className="font-display text-xl font-bold text-sage mt-1">
            {activeCycle?.processed ?? activeEntries.length}
          </p>
        </Card>
        <Card className="p-3.5 bg-brand-soft/60">
          <p className="text-[11px] font-medium text-muted">Pending</p>
          <p className="font-display text-xl font-bold text-brand mt-1">
            {Math.max(0, (activeCycle?.total ?? activeEntries.length) - (activeCycle?.processed ?? 0))}
          </p>
        </Card>
      </div>

      {/* Hero Total Payroll + Breakdown Card (Matched to Photo 1 Screen 6) */}
      <Card className="p-4 space-y-3 mb-4">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-line/70">
          <div>
            <p className="text-xs font-medium text-muted">Total Payroll</p>
            <p className="font-display text-2xl font-bold text-brand">{formatINR(totals.net)}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted">Paid Employees</p>
            <p className="font-display text-base font-bold text-ink">
              {activeCycle?.processed ?? activeEntries.length} / {activeCycle?.total ?? activeEntries.length}
            </p>
          </div>
        </div>
        <div className="space-y-2 text-xs">
          <div className="flex justify-between">
            <span className="text-muted">Total Basic Salary</span>
            <span className="font-semibold text-ink">{formatINR(totals.basic)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted">Total Allowances</span>
            <span className="font-semibold text-sage">{formatINR(totals.allowances)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted">Total Deductions</span>
            <span className="font-semibold text-danger">-{formatINR(totals.deductions)}</span>
          </div>
          <div className="flex justify-between pt-2 border-t border-line/70 text-sm font-bold">
            <span className="text-ink">Net Payroll</span>
            <span className="text-brand">{formatINR(totals.net)}</span>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 pt-1">
          <Button variant="secondary" size="sm" onClick={() => navigate('/hr/payroll/monthly')}>
            Payroll Details
          </Button>
          <Button variant="primary" size="sm" onClick={() => navigate('/hr/payslips')}>
            Generate Payslip
          </Button>
        </div>
      </Card>

      {/* Clean Menu Navigation Rows (Matched to Photo 2 Screen 6) */}
      <Card className="divide-y divide-line/60 mb-5">
        {[
          { label: 'Generate Payroll', desc: 'Calculate salary & adjust advances for this month', icon: Calendar, path: '/hr/payroll/monthly', tone: 'bg-sky-soft text-sky' },
          { label: 'Salary Details', desc: 'View employee salary status & history', icon: Search, path: '/hr/salary-status', tone: 'bg-sage-soft text-sage' },
          { label: 'Salary Structures', desc: `${structures.length} company & site templates`, icon: Layers, path: '/hr/payroll/structures', tone: 'bg-plum/15 text-plum' },
          { label: 'Payslip Generation', desc: 'Generate, print & send employee payslips', icon: Receipt, path: '/hr/payslips', tone: 'bg-brand-soft text-brand' },
          { label: 'Payroll Reports', desc: 'View and download CSV payroll registers', icon: BarChart3, path: '/reports', tone: 'bg-gold-soft text-gold' },
        ].map((row) => {
          const Icon = row.icon
          return (
            <button
              key={row.label}
              type="button"
              onClick={() => navigate(row.path)}
              className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-canvas/50 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${row.tone}`}>
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink truncate">{row.label}</p>
                  <p className="text-[11px] text-muted truncate">{row.desc}</p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-faint shrink-0" />
            </button>
          )
        })}
      </Card>

      <div className={`grid gap-6 ${isMobileShell ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-2'}`}>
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
