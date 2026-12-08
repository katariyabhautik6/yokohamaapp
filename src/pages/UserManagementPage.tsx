import { useMemo, useState } from 'react'
import { KeyRound, Plus, Search, Smartphone, UserCog } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import type { AppUserRecord } from '../data/seedDemoWorkspace'
import { readJson, writeJson } from '../lib/storage'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { Modal } from '../components/ui/Modal'
import { Select } from '../components/ui/Select'
import { PageShell } from '../components/layout/PageShell'

const ROLE_OPTIONS: AppUserRecord['role'][] = [
  'Employee',
  'Supervisor',
  'Recruitment Staff',
  'HR',
  'Back Office',
  'Management/Accounts',
  'Admin',
]

const ROLE_TONES: Record<AppUserRecord['role'], 'sky' | 'gold' | 'plum' | 'brand' | 'sage'> = {
  Employee: 'sky',
  Supervisor: 'gold',
  'Recruitment Staff': 'plum',
  HR: 'brand',
  'Back Office': 'brand',
  'Management/Accounts': 'sage',
  Admin: 'brand',
}

export function UserManagementPage() {
  const { notify, isMobileShell } = useApp()
  const navigate = useNavigate()
  const [users, setUsers] = useState<AppUserRecord[]>(
    () => readJson<AppUserRecord[]>('hr.users', [], (v): v is AppUserRecord[] => Array.isArray(v)) || [],
  )
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')
  const [inviteOpen, setInviteOpen] = useState(false)

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<AppUserRecord['role']>('Employee')
  const [company, setCompany] = useState('Yokohama India Pvt. Ltd.')
  const [workSite, setWorkSite] = useState('Head Office · Gurugram')

  const [singleDeviceLocks, setSingleDeviceLocks] = useState<Record<string, boolean>>(
    () => readJson<Record<string, boolean>>('admin.singleDeviceLocks', {}) || {},
  )

  const toggleSingleDevice = (user: AppUserRecord) => {
    const next = { ...singleDeviceLocks, [user.id]: !(singleDeviceLocks[user.id] ?? true) }
    setSingleDeviceLocks(next)
    writeJson('admin.singleDeviceLocks', next)
    notify({
      tone: 'info',
      title: next[user.id] ? 'Single-Device Lock Enabled' : 'Single-Device Lock Relaxed',
      description: `${user.name} can ${next[user.id] ? 'only sign in from 1 bound device' : 'sign in across devices'}.`,
    })
  }

  const handleResetUserPin = (user: AppUserRecord) => {
    const nextPin = String(1000 + Math.floor(Math.random() * 8999))
    const savedPins = readJson<Record<string, string>>('auth.pins', {}) || {}
    const roleMap: Record<string, string> = {
      Employee: 'YOK-EMP-108',
      Supervisor: 'YOK-SUP-042',
      'Recruitment Staff': 'YOK-REC-028',
      HR: 'YOK-HR-009',
      'Back Office': 'YOK-BO-014',
      'Management/Accounts': 'YOK-MGT-003',
      Admin: 'YOK-ADM-001',
    }
    const targetCode = roleMap[user.role] ?? user.email.toUpperCase()
    writeJson('auth.pins', { ...savedPins, [targetCode]: nextPin, [user.email.toUpperCase()]: nextPin })
    notify({
      tone: 'success',
      title: '4-Digit Login PIN Reset & Saved',
      description: `New PIN ${nextPin} saved for ${user.name} (${targetCode}).`,
    })
  }

  const filtered = useMemo(() => {
    return users.filter((u) => {
      const matchesSearch =
        !search.trim() ||
        u.name.toLowerCase().includes(search.toLowerCase()) ||
        u.email.toLowerCase().includes(search.toLowerCase())
      const matchesRole = roleFilter === 'all' || u.role === roleFilter
      return matchesSearch && matchesRole
    })
  }, [users, search, roleFilter])

  const handleInvite = () => {
    if (!name.trim() || !email.trim()) return
    const newUser: AppUserRecord = {
      id: `usr-${Date.now().toString(36)}`,
      name: name.trim(),
      email: email.trim(),
      role,
      company: company.trim() || 'Yokohama India Pvt. Ltd.',
      workSite: workSite.trim() || 'Head Office · Gurugram',
      status: 'invited',
      lastActive: 'Just invited',
    }
    const updated = [newUser, ...users]
    setUsers(updated)
    writeJson('hr.users', updated)
    setInviteOpen(false)
    setName('')
    setEmail('')
    notify({
      tone: 'success',
      title: 'User invited',
      description: `${newUser.name} added with ${newUser.role} role.`,
    })
  }

  const toggleStatus = (id: string) => {
    const updated = users.map((u) =>
      u.id === id
        ? { ...u, status: (u.status === 'active' ? 'inactive' : 'active') as AppUserRecord['status'] }
        : u,
    )
    setUsers(updated)
    writeJson('hr.users', updated)
  }

  return (
    <PageShell
      title="User Management"
      description="Application access for HR, accounts and operations teams. Invite team members and assign roles that match their responsibilities."
      crumbs={[{ label: 'Administration' }, { label: 'User Management' }]}
      icon={<UserCog className="h-6 w-6" />}
    >
      <div className="flex flex-wrap items-center gap-2 mb-5">
        <Button variant="primary" onClick={() => setInviteOpen(true)}>
          <Plus className="h-4 w-4 mr-2" /> Invite User
        </Button>
        <Button onClick={() => navigate('/admin/roles')}>View Roles & Permissions</Button>
      </div>

      {/* Stats */}
      <div className={`grid gap-3 mb-4 ${isMobileShell ? 'grid-cols-3' : 'grid-cols-1 sm:grid-cols-3 gap-4 mb-5'}`}>
        <Card className="p-4">
          <p className="text-xs text-muted mb-1">Total Users</p>
          <p className="font-display text-2xl font-bold text-ink">{users.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted mb-1">Active Access</p>
          <p className="font-display text-2xl font-bold text-sage">
            {users.filter((u) => u.status === 'active').length}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted mb-1">Invited / Inactive</p>
          <p className="font-display text-2xl font-bold text-gold">
            {users.filter((u) => u.status !== 'active').length}
          </p>
        </Card>
      </div>

      {/* Filters */}
      <Card className="p-4 mb-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
            <Input
              placeholder="Search user by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
          >
            <option value="all">All Roles</option>
            {ROLE_OPTIONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </Select>
        </div>
      </Card>

      {/* Users List / Table */}
      {isMobileShell ? (
        <div className="space-y-2.5">
          {filtered.map((user) => (
            <Card key={user.id} className="p-3.5 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink truncate">{user.name}</p>
                  <p className="text-xs text-muted truncate">{user.email}</p>
                </div>
                <Badge tone={user.status === 'active' ? 'sage' : user.status === 'invited' ? 'sky' : 'neutral'}>
                  {user.status}
                </Badge>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <Badge tone={ROLE_TONES[user.role]} dot>{user.role}</Badge>
                <span className="text-muted truncate">{user.workSite}</span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-line/70 text-[11px] text-muted">
                <span>Active: {user.lastActive}</span>
                <div className="flex items-center gap-1.5">
                  <Button size="sm" variant="ghost" onClick={() => toggleSingleDevice(user)}>
                    <Smartphone className="h-3.5 w-3.5 mr-1" />
                    {(singleDeviceLocks[user.id] ?? true) ? '1-Device' : 'Multi-Device'}
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => handleResetUserPin(user)}>
                    <KeyRound className="h-3.5 w-3.5 mr-1" /> Reset PIN
                  </Button>
                  <Button size="sm" variant="secondary" onClick={() => toggleStatus(user.id)}>
                    {user.status === 'active' ? 'Deactivate' : 'Activate'}
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="table-shell">
            <thead>
              <tr>
                <th>User</th>
                <th>Assigned Role</th>
                <th>Company & Site</th>
                <th>Last Active</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((user) => (
                <tr key={user.id}>
                  <td>
                    <div className="font-medium text-ink">{user.name}</div>
                    <div className="text-xs text-muted">{user.email}</div>
                  </td>
                  <td>
                    <Badge tone={ROLE_TONES[user.role]} dot>
                      {user.role}
                    </Badge>
                  </td>
                  <td>
                    <div className="text-sm text-ink">{user.company}</div>
                    <div className="text-xs text-muted">{user.workSite}</div>
                  </td>
                  <td className="text-xs text-muted whitespace-nowrap">{user.lastActive}</td>
                  <td>
                    <Badge tone={user.status === 'active' ? 'sage' : user.status === 'invited' ? 'sky' : 'neutral'}>
                      {user.status}
                    </Badge>
                  </td>
                  <td className="flex items-center gap-1.5">
                    <Button size="sm" variant="ghost" onClick={() => toggleSingleDevice(user)}>
                      <Smartphone className="h-3.5 w-3.5 mr-1" />
                      {(singleDeviceLocks[user.id] ?? true) ? '1-Device' : 'Multi'}
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => handleResetUserPin(user)}>
                      <KeyRound className="h-3.5 w-3.5 mr-1" /> Reset PIN
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => toggleStatus(user.id)}>
                      {user.status === 'active' ? 'Deactivate' : 'Activate'}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      )}

      <Modal
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        title="Invite Workspace User"
        description="Assign an appropriate role and site access."
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setInviteOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleInvite} disabled={!name.trim() || !email.trim()}>
              Send Invite
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <div>
            <label className="text-xs font-medium text-ink mb-1 block">Full Name *</label>
            <Input placeholder="e.g. Neha Rawat" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <label className="text-xs font-medium text-ink mb-1 block">Email *</label>
            <Input type="email" placeholder="neha@yokohama-hr.demo" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <label className="text-xs font-medium text-ink mb-1 block">Role *</label>
            <Select
              value={role}
              onChange={(e) => setRole(e.target.value as AppUserRecord['role'])}
            >
              {ROLE_OPTIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-ink mb-1 block">Company</label>
              <Input value={company} onChange={(e) => setCompany(e.target.value)} />
            </div>
            <div>
              <label className="text-xs font-medium text-ink mb-1 block">Work Site</label>
              <Input value={workSite} onChange={(e) => setWorkSite(e.target.value)} />
            </div>
          </div>
        </div>
      </Modal>
    </PageShell>
  )
}
