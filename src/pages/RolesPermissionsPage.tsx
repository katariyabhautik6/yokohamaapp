import { useState } from 'react'
import { CheckCircle2, Clock, Plus, Shield, Trash2 } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { useNavigate } from 'react-router-dom'
import { readJson, writeJson } from '../lib/storage'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Input } from '../components/ui/Input'
import { Modal } from '../components/ui/Modal'
import { Select } from '../components/ui/Select'
import { Toggle } from '../components/ui/Toggle'
import { PageShell } from '../components/layout/PageShell'
import { PROJECT_ROLES, type RoleId } from '../data/roles'
import { getRoleVisualMeta } from '../lib/roleMeta'

interface CustomRoleRecord {
  id: string
  name: string
  department: string
  baseRoleId: RoleId
  approvalLimit: string
  responsibilities: string[]
}

const formatINR = (amount: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)

export function RolesPermissionsPage() {
  const { activeRole, setActiveRoleId, notify, isMobileShell } = useApp()
  const navigate = useNavigate()
  const [customRoles, setCustomRoles] = useState<CustomRoleRecord[]>(
    () => readJson<CustomRoleRecord[]>('admin.customRoles', [], (v): v is CustomRoleRecord[] => Array.isArray(v)) || [],
  )
  const [createOpen, setCreateOpen] = useState(false)
  const [roleName, setRoleName] = useState('')
  const [department, setDepartment] = useState('Operations & HR')
  const [baseRoleId, setBaseRoleId] = useState<RoleId>('supervisor')
  const [approvalLimit, setApprovalLimit] = useState('Site-level approvals up to ₹25,000')
  const [scopeNote, setScopeNote] = useState('Manage daily attendance, shift handovers and worker support queries.')
  const [securityPolicy, setSecurityPolicy] = useState(() =>
    readJson('admin.securityPolicy', {
      officeHoursOnly: false,
      singleDeviceLock: true,
      departmentIsolation: true,
    }),
  )

  const updatePolicy = (patch: Partial<typeof securityPolicy>) => {
    const next = { ...securityPolicy, ...patch }
    setSecurityPolicy(next)
    writeJson('admin.securityPolicy', next)
    notify({ tone: 'info', title: 'Security Policy Updated', description: 'Role access policy saved.' })
  }

  const handleCreateRole = () => {
    if (!roleName.trim()) {
      notify({ tone: 'warning', title: 'Role name required', description: 'Please enter a name for the new role.' })
      return
    }
    const created: CustomRoleRecord = {
      id: `custom-role-${Date.now().toString(36)}`,
      name: roleName.trim(),
      department: department.trim() || 'Operations',
      baseRoleId,
      approvalLimit: approvalLimit.trim() || 'Standard operational access',
      responsibilities: scopeNote
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
    }
    const updated = [created, ...customRoles]
    setCustomRoles(updated)
    writeJson('admin.customRoles', updated)
    setCreateOpen(false)
    setRoleName('')
    notify({
      tone: 'success',
      title: 'Custom role created',
      description: `${created.name} saved with ${PROJECT_ROLES.find((r) => r.id === baseRoleId)?.name ?? 'Supervisor'} permission template.`,
    })
  }

  const handleDeleteCustomRole = (id: string, name: string) => {
    const updated = customRoles.filter((r) => r.id !== id)
    setCustomRoles(updated)
    writeJson('admin.customRoles', updated)
    notify({ tone: 'info', title: 'Custom role removed', description: `${name} was removed.` })
  }

  return (
    <PageShell
      title="Roles & Permissions"
      description="Five project roles (Employee, Supervisor, Recruitment Staff, Back Office, Management/Accounts) with employee profile, salary and module access."
      crumbs={[{ label: 'Administration' }, { label: 'Roles & Permissions' }]}
      icon={<Shield className="h-6 w-6" />}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="primary" onClick={() => setCreateOpen(true)}>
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

      <div className={`grid gap-2.5 mb-5 ${isMobileShell ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-4'}`}>
        {[
          { label: 'Admin Access', scope: 'Full System, Users & Security', tone: 'brand' as const, roleId: 'admin' as RoleId },
          { label: 'HR Access', scope: 'Employees, Payroll & Support', tone: 'gold' as const, roleId: 'back-office' as RoleId },
          { label: 'Recruitment Access', scope: 'Vacancies, Candidates & Calls', tone: 'plum' as const, roleId: 'recruitment-staff' as RoleId },
          { label: 'Accounting Access', scope: 'Invoices, GST, PF/ESIC & C1–C8', tone: 'sage' as const, roleId: 'management-accounts' as RoleId },
        ].map((acc) => (
          <button
            key={acc.label}
            type="button"
            onClick={() => {
              setActiveRoleId(acc.roleId)
              notify({ tone: 'info', title: `${acc.label} activated`, description: acc.scope })
            }}
            className="tap-press rounded-2xl border border-line bg-surface p-3 text-left hover:border-brand/50"
          >
            <Badge tone={acc.tone}>{acc.label}</Badge>
            <p className="mt-1.5 text-[11px] text-muted leading-tight">{acc.scope}</p>
          </button>
        ))}
      </div>

      {/* Security & Shift-Hours Access Policy Controls */}
      <Card className="p-4 mb-5 space-y-3">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-brand shrink-0" />
          <h3 className="font-display text-sm font-bold text-ink">Department Isolation &amp; Shift Access Rules</h3>
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <Toggle
            checked={securityPolicy.departmentIsolation}
            onChange={(v) => updatePolicy({ departmentIsolation: v })}
            label="Department Access Lock"
            description="Restrict Recruitment DB & Accounts from cross-department viewing"
          />
          <Toggle
            checked={securityPolicy.singleDeviceLock}
            onChange={(v) => updatePolicy({ singleDeviceLock: v })}
            label="Single-Device Session Binding"
            description="Prevent ID/PIN sharing across multiple phones"
          />
          <Toggle
            checked={securityPolicy.officeHoursOnly}
            onChange={(v) => updatePolicy({ officeHoursOnly: v })}
            label="Working Hours Window (08:30–18:00 IST)"
            description="Auto-blank sensitive databases after 6:00 PM IST"
          />
        </div>
      </Card>

      <div className={`grid ${isMobileShell ? 'grid-cols-1 gap-3.5' : 'grid-cols-1 gap-5 lg:grid-cols-2'}`}>
        {PROJECT_ROLES.map((role) => {
          const isCurrent = role.id === activeRole.id
          const meta = getRoleVisualMeta(role.id)
          const RoleIcon = meta.icon
          return (
            <Card key={role.id} className="p-5 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex items-start gap-3">
                    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${meta.badgeBg} ${meta.badgeText}`}>
                      <RoleIcon className="h-5 w-5" aria-hidden />
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-display text-base font-semibold text-ink">{role.name}</h2>
                        <Badge tone={role.tone} dot>
                          {role.avatarCode}
                        </Badge>
                      </div>
                      <p className="mt-0.5 text-xs text-muted">
                        <span className="font-medium text-ink">{role.userName}</span> · {role.profile.employeeCode} · {role.profile.workSite}
                      </p>
                    </div>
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

        {customRoles.map((custom) => {
          const base = PROJECT_ROLES.find((r) => r.id === custom.baseRoleId) ?? PROJECT_ROLES[1]
          return (
            <Card key={custom.id} className="p-5 flex flex-col justify-between gap-4 border-brand/30">
              <div className="space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display text-base font-semibold text-ink">{custom.name}</h2>
                      <Badge tone="brand" dot>
                        Custom
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-muted">
                      {custom.department} · Template: <strong className="text-ink">{base.name}</strong>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteCustomRole(custom.id, custom.name)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-danger/10 hover:text-danger"
                    aria-label={`Delete ${custom.name}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <p className="text-xs text-muted">Approval Limit: <strong className="text-ink">{custom.approvalLimit}</strong></p>
                <ul className="space-y-1">
                  {custom.responsibilities.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs leading-relaxed text-ink">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sage" aria-hidden />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="flex items-center justify-end pt-2 border-t border-line/70">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setActiveRoleId(base.id)
                    notify({
                      tone: 'success',
                      title: `Applied ${custom.name}`,
                      description: `Viewing with ${base.name} permissions (${base.userName}).`,
                    })
                  }}
                >
                  Apply Template View
                </Button>
              </div>
            </Card>
          )
        })}
      </div>

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Custom Role"
        description="Define a role profile mapped to a base permission template."
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleCreateRole}>
              Save Role
            </Button>
          </>
        }
      >
        <div className="space-y-3.5">
          <div>
            <label className="text-xs font-medium text-ink mb-1 block">Role Name *</label>
            <Input
              placeholder="e.g. Shift Coordinator"
              value={roleName}
              onChange={(e) => setRoleName(e.target.value)}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-ink mb-1 block">Department</label>
            <Input
              placeholder="e.g. Plant Operations"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-ink mb-1 block">Permission Template</label>
            <Select
              value={baseRoleId}
              onChange={(e) => setBaseRoleId(e.target.value as RoleId)}
              options={PROJECT_ROLES.map((r) => ({ value: r.id, label: r.name }))}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-ink mb-1 block">Approval Limit</label>
            <Input
              value={approvalLimit}
              onChange={(e) => setApprovalLimit(e.target.value)}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-ink mb-1 block">Responsibilities</label>
            <textarea
              rows={3}
              value={scopeNote}
              onChange={(e) => setScopeNote(e.target.value)}
              className="w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-brand/20"
            />
          </div>
        </div>
      </Modal>
    </PageShell>
  )
}
