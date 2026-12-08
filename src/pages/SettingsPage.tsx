import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Settings, Moon, Sun, RefreshCw, AlertTriangle, CheckCircle2, Building2, MapPin, UserCheck, Lock, LogOut, Languages, KeyRound, ChevronRight, Shield, UserCog, BellRing } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { Eye } from 'lucide-react'
import { ModuleAccessModal } from '../components/settings/ModuleAccessModal'
import { canAccessPath } from '../data/roles'
import { Avatar } from '../components/ui/Avatar'
import { Button } from '../components/ui/Button'
import { Card, SectionCard } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { Toggle } from '../components/ui/Toggle'
import { Badge } from '../components/ui/Badge'
import { PageShell } from '../components/layout/PageShell'

export function SettingsPage() {
  const [accessOpen, setAccessOpen] = useState(false)
  const navigate = useNavigate()
  const {
    activeRole,
    theme,
    setTheme,
    sidebarCollapsed,
    setSidebarCollapsed,
    preferences,
    updatePreferences,
    resetDemoData,
    language,
    setLanguage,
    changePin,
    logout,
    setPinLoginOpen,
    hiddenModules,
    notify,
  } = useApp()

  const [currentPin, setCurrentPin] = useState('')
  const [newPin, setNewPin] = useState('')
  const [confirmPin, setConfirmPin] = useState('')
  const [pinError, setPinError] = useState('')

  const handlePinUpdate = (e: React.FormEvent) => {
    e.preventDefault()
    if (newPin !== confirmPin) {
      setPinError('New PIN and Confirm PIN do not match.')
      return
    }
    const res = changePin(currentPin, newPin)
    if (!res.ok) {
      setPinError(res.message)
      return
    }
    setPinError('')
    setCurrentPin('')
    setNewPin('')
    setConfirmPin('')
  }

  return (
    <div className="flex flex-col gap-6">
      <PageShell
        title="Settings"
        description="Workspace preferences, appearance and demo data controls. All data is stored locally in your browser."
        crumbs={[{ label: 'Settings' }]}
        icon={<Settings className="h-6 w-6" />}
       
      >
        {/* Quick Account & Admin Directory (Matched to Photos 1, 2, 3 Admin & Settings) */}
        <Card className="p-4 space-y-3">
          <div className="flex items-center justify-between gap-3 pb-3 border-b border-line/70">
            <div className="flex items-center gap-3 min-w-0">
              <Avatar name={activeRole.userName} label={activeRole.avatarCode} size="md" />
              <div className="min-w-0">
                <p className="text-sm font-bold text-ink truncate">{activeRole.userName}</p>
                <p className="text-xs text-muted truncate">{activeRole.profile.employeeCode} · {activeRole.name}</p>
              </div>
            </div>
            <Badge tone={activeRole.tone}>{activeRole.name}</Badge>
          </div>
          <div className="divide-y divide-line/60">
            <div className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-1">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
                  <Eye className="h-4.5 w-4.5" aria-hidden />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-ink">Access</p>
                    {hiddenModules.length > 0 && (
                      <span className="rounded-full bg-warning/15 px-2 py-0.5 text-[10px] font-bold text-warning">
                        {hiddenModules.length} Hidden
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted">
                    Show or hide modules across Dashboard, Sidebar, and All Modules
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAccessOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-brand hover:bg-brand-hover px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition-colors cursor-pointer"
              >
                <Eye className="h-3.5 w-3.5" aria-hidden />
                <span>Access</span>
              </button>
              <ModuleAccessModal open={accessOpen} onClose={() => setAccessOpen(false)} />
            </div>
            {[
              { label: 'User Management', desc: 'Manage system users & invitations', icon: UserCog, path: '/admin/users', show: canAccessPath(activeRole.id, '/admin/users') },
              { label: 'Roles & Permissions', desc: 'Admin, HR, Recruitment & Department access', icon: Shield, path: '/admin/roles', show: canAccessPath(activeRole.id, '/admin/roles') },
              { label: 'Notifications Center', desc: 'Alert toggles, SMS templates & inbox', icon: BellRing, path: '/notifications', show: canAccessPath(activeRole.id, '/notifications') },
              { label: 'Sites & Companies', desc: 'Manage factories, offices & clients', icon: Building2, path: '/admin/sites', show: canAccessPath(activeRole.id, '/admin/sites') },
            ]
              .filter((r) => r.show)
              .map((row) => {
                const Icon = row.icon
                return (
                  <button
                    key={row.label}
                    type="button"
                    onClick={() => navigate(row.path)}
                    className="w-full py-2.5 flex items-center justify-between gap-3 text-left hover:bg-canvas/50 rounded-lg px-1"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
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
          </div>
        </Card>

        {/* Appearance */}
        <SectionCard
          title="Appearance"
          subtitle="Theme and display preferences for your workspace"
          icon={<Settings className="h-5 w-5" />}
        >
          <div className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between p-4 rounded-xl border border-line bg-surface">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand-deep">
                  <Settings className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-ink">Theme</p>
                  <p className="text-xs text-muted">Light, dark or follow system preference</p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant={theme === 'light' ? 'primary' : 'secondary'}
                  size="sm"
                  onClick={() => setTheme('light')}
                  className="whitespace-nowrap"
                >
                  <Sun className="h-4 w-4 mr-2" /> Light
                </Button>
                <Button
                  variant={theme === 'dark' ? 'primary' : 'secondary'}
                  size="sm"
                  onClick={() => setTheme('dark')}
                  className="whitespace-nowrap"
                >
                  <Moon className="h-4 w-4 mr-2" /> Dark
                </Button>
                <Button
                  variant={theme === 'system' ? 'primary' : 'secondary'}
                  size="sm"
                  onClick={() => setTheme('system')}
                  className="whitespace-nowrap"
                >
                  System
                </Button>
              </div>
            </div>

            <Toggle
              checked={sidebarCollapsed}
              onChange={setSidebarCollapsed}
              label="Collapse sidebar"
              description="Show only icons in the main navigation sidebar"
            />

            <Toggle
              checked={preferences.reduceMotion}
              onChange={(v) => updatePreferences({ reduceMotion: v })}
              label="Reduce motion"
              description="Disable animations for accessibility"
            />

            <Toggle
              checked={preferences.desktopAlerts}
              onChange={(v) => updatePreferences({ desktopAlerts: v })}
              label="Desktop alerts"
              description="Show browser notifications for important updates"
            />

            <Toggle
              checked={preferences.weeklyDigest}
              onChange={(v) => updatePreferences({ weeklyDigest: v })}
              label="Weekly digest"
              description="Receive a weekly summary of pending actions"
            />
          </div>
        </SectionCard>

        {/* Profile, Language, Company & Site Settings */}
        <SectionCard
          title="Profile, Company & Site Settings"
          subtitle="Simple interface language, quick Company/Site links and account security"
          icon={<UserCheck className="h-5 w-5" />}
        >
          <div className="space-y-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between p-4 rounded-xl border border-line bg-surface">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand-deep">
                  <Languages className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-ink">App Language / भाषा</p>
                  <p className="text-xs text-muted">Simple English or Easy Hindi + English labels for field workers</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {([
                  { id: 'en', label: 'English', toast: 'Language set to English' },
                  { id: 'simple-hi', label: 'हिंदी (Hindi)', toast: 'सरल हिंदी सक्रिय' },
                  { id: 'gu', label: 'ગુજરાતી (Gujarati)', toast: 'ગુજરાતી ભાષા પસંદ કરી' },
                ] as const).map((lang) => (
                  <Button
                    key={lang.id}
                    size="sm"
                    variant={language === lang.id ? 'primary' : 'secondary'}
                    onClick={() => {
                      setLanguage(lang.id)
                      notify({ tone: 'info', title: lang.toast })
                    }}
                  >
                    {lang.label}
                  </Button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => navigate(canAccessPath(activeRole.id, '/admin/sites') ? '/admin/sites' : '/hr/salary-status')}
                className="flex items-center justify-between rounded-xl border border-line bg-surface p-4 text-left hover:border-brand/50"
              >
                <div className="flex items-center gap-3">
                  <Building2 className="h-5 w-5 text-brand" />
                  <div>
                    <p className="text-sm font-semibold text-ink">Company Settings</p>
                    <p className="text-xs text-muted truncate">{activeRole.profile.company}</p>
                  </div>
                </div>
                <Badge tone="brand">Manage</Badge>
              </button>

              <button
                type="button"
                onClick={() => navigate(canAccessPath(activeRole.id, '/admin/sites') ? '/admin/sites' : '/hr/attendance')}
                className="flex items-center justify-between rounded-xl border border-line bg-surface p-4 text-left hover:border-brand/50"
              >
                <div className="flex items-center gap-3">
                  <MapPin className="h-5 w-5 text-sage" />
                  <div>
                    <p className="text-sm font-semibold text-ink">Site Settings</p>
                    <p className="text-xs text-muted truncate">{activeRole.profile.workSite}</p>
                  </div>
                </div>
                <Badge tone="sage">Sites</Badge>
              </button>
            </div>
          </div>
        </SectionCard>

        {/* Change Password / 4-Digit PIN & Logout */}
        <SectionCard
          title="Change PIN / Password & Account"
          subtitle={`Signed in as ${activeRole.userName} (${activeRole.profile.employeeCode})`}
          icon={<Lock className="h-5 w-5" />}
        >
          <form onSubmit={handlePinUpdate} className="space-y-3 mb-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">Current 4-Digit PIN</label>
                <Input
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  value={currentPin}
                  onChange={(e) => setCurrentPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  placeholder="Default 1234/4567"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">New 4-Digit PIN</label>
                <Input
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  placeholder="4 digits"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">Confirm New PIN</label>
                <Input
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  value={confirmPin}
                  onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  placeholder="Repeat 4 digits"
                  required
                />
              </div>
            </div>
            {pinError && <p className="text-xs font-medium text-danger">{pinError}</p>}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <Button type="submit" variant="primary" size="sm">
                <KeyRound className="h-4 w-4 mr-1.5" /> Update PIN / Password
              </Button>
              <Button type="button" variant="secondary" size="sm" onClick={() => setPinLoginOpen(true)}>
                Switch Account by Employee ID &amp; PIN
              </Button>
              <Button type="button" variant="danger" size="sm" onClick={logout}>
                <LogOut className="h-4 w-4 mr-1.5" /> Logout
              </Button>
            </div>
          </form>
        </SectionCard>

        {/* Demo Data */}
        <SectionCard
          title="Demo Data"
          subtitle="Reset or manage the local demonstration data"
          icon={<DatabaseIcon className="h-5 w-5" />}
        >
          <div className="space-y-4">
            <div className="p-4 rounded-xl border border-line bg-brand/5">
              <div className="flex items-start gap-3">
                <div className="flex shrink-0 items-center justify-center rounded-lg bg-brand text-brand">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink">All data is demo data</p>
                  <p className="text-xs text-muted">
                    Employee counts, candidate records, salaries and financial figures are sample values for
                    demonstration only. No real personal or financial information is stored.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pt-4">
              <div>
                <p className="text-sm font-semibold text-ink">Reset all demo data</p>
                <p className="text-xs text-muted">
                  Restores dashboard KPIs, notifications, preferences and clears quick captures. Cannot be undone.
                </p>
              </div>
              <Button
                variant="danger"
                className="w-full sm:w-auto shrink-0"
                onClick={() => {
                  if (window.confirm('Reset all demo data? This will restore sample values and clear quick captures.')) {
                    resetDemoData()
                  }
                }}
              >
                <RefreshCw className="h-4 w-4 mr-2" /> Reset Demo Data
              </Button>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-line/80">
              <div>
                <p className="text-sm font-semibold text-ink">Storage</p>
                <p className="text-xs text-muted">
                  Theme, sidebar state and demo data persist in browser LocalStorage
                </p>
              </div>
              <Badge tone="neutral">LocalStorage</Badge>
            </div>
          </div>
        </SectionCard>

        {/* Confirmation */}
        <Card className="p-6 rounded-2xl border border-dashed border-line bg-canvas/40">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand-deep">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-base font-semibold text-ink">Settings saved locally</h3>
              <p className="text-sm text-muted">
                Your theme, sidebar and preference choices are stored in browser LocalStorage and persist across sessions.
              </p>
            </div>
          </div>
        </Card>
      </PageShell>
    </div>
  )
}

function DatabaseIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <ellipse cx="12" cy="5" rx="9" ry="3" />
      <path d="M3 5v14c0 1.6 5.4 3 10 3s10-1.4 10-3V5c0-1.6-5.4-3-10-3S3 3.4 3 5" />
      <line x1="3" y1="5" x2="21" y2="5" />
      <line x1="3" y1="10" x2="21" y2="10" />
      <line x1="3" y1="19" x2="21" y2="19" />
    </svg>
  )
}


