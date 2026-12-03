import { CheckCircle2, Plus, Shield } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { useNavigate } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { PageShell } from '../components/layout/PageShell'
import { PROJECT_ROLES } from '../data/roles'

const formatINR = (amount: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)

export function RolesPermissionsPage() {
  const { activeRole, setActiveRoleId, openComingSoon, notify } = useApp()
  const navigate = useNavigate()

  return (
    <PageShell
      title="Roles & Permissions"
      description="Five project roles (Employee, Supervisor, Recruitment Staff, Back Office, Management/Accounts) with employee profile, salary and module access."
      crumbs={[{ label: 'Administration' }, { label: 'Roles & Permissions' }]}
      icon={<Shield className="h-6 w-6" />}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="primary"
            onClick={() => openComingSoon('Create Role', 'The custom role creation form will be available in an upcoming step.')}
          >
            <Plus className="h-4 w-4 mr-2" /> Create Role
          </Button>
          <Button onClick={() => navigate('/settings')}>Back to Settings</Button>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted">
          <span>Viewing as:</span>
          <Badge tone={activeRole.tone} dot>
            {activeRole.name} ({activeRole.avatarCode})
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {PROJECT_ROLES.map((role) => {
          const isCurrent = role.id === activeRole.id
          return (
            <Card key={role.id} className="p-5 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display text-base font-semibold text-ink">{role.name}</h2>
                      <Badge tone={role.tone} dot>
                        {role.avatarCode}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-muted">
                      <span className="font-medium text-ink">{role.userName}</span> · {role.profile.employeeCode} · {role.profile.workSite}
                    </p>
                  </div>
                  {isCurrent && <Badge tone="success">Active</Badge>}
                </div>

                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-faint mb-1.5">
                    Role Scope
                  </p>
                  <ul className="space-y-1">
                    {role.responsibilities.map((item) => (
                      <li key={item} className="flex items-start gap-2 text-xs leading-relaxed text-ink">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sage" aria-hidden />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-line bg-canvas/50 p-3 grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-faint block text-[11px]">Net Monthly Salary</span>
                    <span className="font-semibold text-ink">{formatINR(role.salary.netPayable)}</span>
                  </div>
                  <div>
                    <span className="text-faint block text-[11px]">Attendance ({role.attendance.month})</span>
                    <span className="font-semibold text-sage">
                      {role.attendance.presentDays}/{role.attendance.workingDays} ({role.attendance.recordedPercent}%)
                    </span>
                  </div>
                  <div>
                    <span className="text-faint block text-[11px]">Bank · Advance</span>
                    <span className="font-medium text-ink">
                      {role.bank.status} · {formatINR(role.advance.remainingBalance)}
                    </span>
                  </div>
                  <div>
                    <span className="text-faint block text-[11px]">Joined · Manager</span>
                    <span className="font-medium text-ink truncate block">
                      {role.profile.joiningDate} · {role.profile.supervisor}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end pt-2 border-t border-line/70">
                <Button
                  variant={isCurrent ? 'soft' : 'secondary'}
                  size="sm"
                  disabled={isCurrent}
                  onClick={() => {
                    setActiveRoleId(role.id)
                    notify({
                      tone: 'success',
                      title: `Viewing as ${role.name}`,
                      description: `${role.userName} (${role.profile.employeeCode})`,
                    })
                  }}
                >
                  {isCurrent ? 'Currently Active' : `View as ${role.name}`}
                </Button>
              </div>
            </Card>
          )
        })}
      </div>
    </PageShell>
  )
}
