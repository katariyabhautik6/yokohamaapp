import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertTriangle,
  BellRing,
  Building2,
  CheckCircle2,
  ChevronRight,
  Eye,
  EyeOff,
  KeyRound,
  Languages,
  Lock,
  LogOut,
  MapPin,
  Moon,
  RefreshCw,
  RotateCcw,
  Search,
  Settings,
  Shield,
  ShieldCheck,
  Sun,
  User,
  UserCheck,
  UserCog,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { navSections } from '../data/navigation'
import { canAccessPath } from '../data/roles'
import { Avatar } from '../components/ui/Avatar'
import { Button } from '../components/ui/Button'
import { Card, SectionCard } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { Modal } from '../components/ui/Modal'
import { Toggle } from '../components/ui/Toggle'
import { Badge } from '../components/ui/Badge'
import { PageShell } from '../components/layout/PageShell'

export function SettingsPage() {
  const [accessOpen, setAccessOpen] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)
  const [showCurrentSecret, setShowCurrentSecret] = useState(false)
  const [showNewSecret, setShowNewSecret] = useState(false)
  const navigate = useNavigate()
  const {
    activeRole,
    isAuthenticated,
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
    isModuleVisible,
    notify,
  } = useApp()

  const [currentPin, setCurrentPin] = useState('')
  const [newPin, setNewPin] = useState('')
  const [confirmPin, setConfirmPin] = useState('')
  const [pinError, setPinError] = useState('')

  const handlePinUpdate = (e: React.FormEvent) => {
    e.preventDefault()
    if (!isAuthenticated) {
      setPinLoginOpen(true)
      return
    }
    if (newPin !== confirmPin) {
      setPinError('New Password/PIN and Confirmation do not match.')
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

  const handleDesktopAlertsChange = async (enabled: boolean) => {
    updatePreferences({ desktopAlerts: enabled })
    if (enabled && typeof window !== 'undefined' && 'Notification' in window) {
      try {
        if (Notification.permission === 'default') {
          await Notification.requestPermission()
        }
      } catch {
        // Browser blocked permission prompt; local preference still saved
      }
    }
    notify({
      tone: 'info',
      title: enabled ? 'Desktop alerts enabled' : 'Desktop alerts turned off',
    })
  }

  const handleSitesNav = (fallbackPath: string, targetLabel: string) => {
    const canViewSites =
      (!isAuthenticated || canAccessPath(activeRole.id, '/admin/sites')) &&
      isModuleVisible('/admin/sites')
    if (canViewSites) {
      navigate('/admin/sites')
      return
    }
    if ((!isAuthenticated || canAccessPath(activeRole.id, fallbackPath)) && isModuleVisible(fallbackPath)) {
      navigate(fallbackPath)
      return
    }
    notify({
      tone: 'info',
      title: `${targetLabel} unavailable`,
      description: 'This module is currently hidden in Access settings or restricted for your role.',
    })
  }

  const directoryLinks = [
    {
      label: 'User Management',
      desc: 'Manage system users & invitations',
      icon: UserCog,
      path: '/admin/users',
    },
    {
      label: 'Roles & Permissions',
      desc: 'Admin, HR, Recruitment & Department access',
      icon: Shield,
      path: '/admin/roles',
    },
    {
      label: 'Notifications Center',
      desc: 'Alert toggles, SMS templates & inbox',
      icon: BellRing,
      path: '/notifications',
    },
    {
      label: 'Sites & Companies',
      desc: 'Manage factories, offices & clients',
      icon: Building2,
      path: '/admin/sites',
    },
  ].filter(
    (row) =>
      (!isAuthenticated || canAccessPath(activeRole.id, row.path)) &&
      isModuleVisible(row.path),
  )

  return (
    <div className="flex flex-col gap-6">
      <PageShell
        title="Settings"
        description="Workspace preferences, module access, appearance and security controls. All settings persist locally."
        crumbs={[{ label: 'Settings' }]}
        icon={<Settings className="h-6 w-6" />}
      >
        {/* Account & Module Access Card */}
        <Card className="p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-line/70">
            {isAuthenticated ? (
              <>
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar name={activeRole.userName} label={activeRole.avatarCode} size="md" />
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-ink truncate">{activeRole.userName}</p>
                    <p className="text-xs text-muted truncate">
                      {activeRole.profile.employeeCode} · {activeRole.name}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone={activeRole.tone}>{activeRole.name}</Badge>
                  <Button type="button" variant="danger" size="sm" onClick={logout}>
                    <LogOut className="h-3.5 w-3.5 mr-1.5" /> Logout
                  </Button>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-canvas text-muted">
                    <User className="h-5 w-5" aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-ink truncate">Not Signed In</p>
                    <p className="text-xs text-muted truncate">
                      Sign in with your role to view personal profile details
                    </p>
                  </div>
                </div>
                <Button variant="primary" size="sm" onClick={() => setPinLoginOpen(true)}>
                  <KeyRound className="h-3.5 w-3.5 mr-1.5" />
                  Sign In
                </Button>
              </>
            )}
          </div>

          <div className="divide-y divide-line/60">
            {/* Access Control (Show / Hide Modules) */}
            <div className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-1">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
                  <Eye className="h-4.5 w-4.5" aria-hidden />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-ink">Access</p>
                    {hiddenModules.length > 0 && (
                      <span className="rounded-full bg-gold/15 px-2 py-0.5 text-[10px] font-bold text-gold">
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

            {directoryLinks.map((row) => {
              const Icon = row.icon
              return (
                <button
                  key={row.label}
                  type="button"
                  onClick={() => navigate(row.path)}
                  className="w-full py-2.5 flex items-center justify-between gap-3 text-left hover:bg-canvas/50 rounded-lg px-1 cursor-pointer"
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
                  <Sun className="h-5 w-5" />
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
                  onClick={() => {
                    setTheme('light')
                    notify({ tone: 'info', title: 'Light theme activated' })
                  }}
                  className="whitespace-nowrap"
                >
                  <Sun className="h-4 w-4 mr-2" /> Light
                </Button>
                <Button
                  variant={theme === 'dark' ? 'primary' : 'secondary'}
                  size="sm"
                  onClick={() => {
                    setTheme('dark')
                    notify({ tone: 'info', title: 'Dark theme activated' })
                  }}
                  className="whitespace-nowrap"
                >
                  <Moon className="h-4 w-4 mr-2" /> Dark
                </Button>
                <Button
                  variant={theme === 'system' ? 'primary' : 'secondary'}
                  size="sm"
                  onClick={() => {
                    setTheme('system')
                    notify({ tone: 'info', title: 'Theme set to follow System' })
                  }}
                  className="whitespace-nowrap"
                >
                  System
                </Button>
              </div>
            </div>

            <Toggle
              checked={sidebarCollapsed}
              onChange={(v) => {
                setSidebarCollapsed(v)
                notify({
                  tone: 'info',
                  title: v ? 'Sidebar collapsed to icons' : 'Sidebar expanded',
                })
              }}
              label="Collapse sidebar"
              description="Show only icons in the desktop navigation sidebar"
            />

            <Toggle
              checked={preferences.reduceMotion}
              onChange={(v) => {
                updatePreferences({ reduceMotion: v })
                notify({
                  tone: 'info',
                  title: v ? 'Reduced motion enabled' : 'Standard animations enabled',
                })
              }}
              label="Reduce motion"
              description="Disable animations for accessibility"
            />

            <Toggle
              checked={preferences.desktopAlerts}
              onChange={(v) => void handleDesktopAlertsChange(v)}
              label="Desktop alerts"
              description="Show browser notifications for important updates"
            />

            <Toggle
              checked={preferences.weeklyDigest}
              onChange={(v) => {
                updatePreferences({ weeklyDigest: v })
                notify({
                  tone: 'info',
                  title: v ? 'Weekly digest enabled' : 'Weekly digest paused',
                })
              }}
              label="Weekly digest"
              description="Receive a weekly summary of pending actions"
            />
          </div>
        </SectionCard>

        {/* Language, Company & Site Settings */}
        <SectionCard
          title="Language, Company & Site Settings"
          subtitle="Interface language and quick workspace site links"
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
                  <p className="text-xs text-muted">
                    Simple English, Easy Hindi or Gujarati interface labels
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: 'en', label: 'English', toast: 'Language set to English' },
                    { id: 'simple-hi', label: 'हिंदी (Hindi)', toast: 'सरल हिंदी सक्रिय' },
                    { id: 'gu', label: 'ગુજરાતી (Gujarati)', toast: 'ગુજરાતી ભાષા પસંદ કરી' },
                  ] as const
                ).map((lang) => (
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
                onClick={() => handleSitesNav('/hr/salary-status', 'Company Settings')}
                className="flex items-center justify-between rounded-xl border border-line bg-surface p-4 text-left hover:border-brand/50 cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Building2 className="h-5 w-5 text-brand shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-ink">Company Settings</p>
                    <p className="text-xs text-muted truncate">
                      {isAuthenticated ? activeRole.profile.company : 'Sign in to view company'}
                    </p>
                  </div>
                </div>
                <Badge tone="brand">Manage</Badge>
              </button>

              <button
                type="button"
                onClick={() => handleSitesNav('/hr/attendance', 'Site Settings')}
                className="flex items-center justify-between rounded-xl border border-line bg-surface p-4 text-left hover:border-brand/50 cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <MapPin className="h-5 w-5 text-sage shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-ink">Site Settings</p>
                    <p className="text-xs text-muted truncate">
                      {isAuthenticated ? activeRole.profile.workSite : 'Sign in to view work site'}
                    </p>
                  </div>
                </div>
                <Badge tone="sage">Sites</Badge>
              </button>
            </div>
          </div>
        </SectionCard>

        {/* Change Password / PIN & Account */}
        <SectionCard
          title="Change Password / PIN & Account"
          subtitle={
            isAuthenticated
              ? `Signed in as ${activeRole.userName} (${activeRole.profile.employeeCode})`
              : 'Sign in with a role to manage your Password / PIN and session'
          }
          icon={<Lock className="h-5 w-5" />}
        >
          {!isAuthenticated ? (
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-xl border border-dashed border-line bg-canvas/60 p-4">
              <p className="text-xs text-muted">
                You are currently browsing without signing in. Select your role to unlock password management and profile details.
              </p>
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() => setPinLoginOpen(true)}
                className="shrink-0"
              >
                <KeyRound className="h-4 w-4 mr-1.5" />
                Sign In &amp; Select Role
              </Button>
            </div>
          ) : (
            <form onSubmit={handlePinUpdate} className="space-y-3 mb-2">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">
                    Current Password / PIN
                  </label>
                  <div className="relative">
                    <Input
                      type={showCurrentSecret ? 'text' : 'password'}
                      value={currentPin}
                      onChange={(e) => {
                        setCurrentPin(e.target.value)
                        if (pinError) setPinError('')
                      }}
                      placeholder="Current password or PIN"
                      className="pr-9"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrentSecret((s) => !s)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-faint hover:text-ink"
                      aria-label={showCurrentSecret ? 'Hide current secret' : 'Show current secret'}
                    >
                      {showCurrentSecret ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">
                    New Password / 4-Digit PIN
                  </label>
                  <div className="relative">
                    <Input
                      type={showNewSecret ? 'text' : 'password'}
                      value={newPin}
                      onChange={(e) => {
                        setNewPin(e.target.value)
                        if (pinError) setPinError('')
                      }}
                      placeholder="Min 4 characters"
                      className="pr-9"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewSecret((s) => !s)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-faint hover:text-ink"
                      aria-label={showNewSecret ? 'Hide new secret' : 'Show new secret'}
                    >
                      {showNewSecret ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">
                    Confirm New Password / PIN
                  </label>
                  <Input
                    type={showNewSecret ? 'text' : 'password'}
                    value={confirmPin}
                    onChange={(e) => {
                      setConfirmPin(e.target.value)
                      if (pinError) setPinError('')
                    }}
                    placeholder="Repeat new password/PIN"
                    required
                  />
                </div>
              </div>
              {pinError && <p className="text-xs font-medium text-danger">{pinError}</p>}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <Button type="submit" variant="primary" size="sm">
                  <KeyRound className="h-4 w-4 mr-1.5" /> Update Password / PIN
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setPinLoginOpen(true)}
                >
                  Switch Role / Account
                </Button>
                <Button type="button" variant="danger" size="sm" onClick={logout}>
                  <LogOut className="h-4 w-4 mr-1.5" /> Logout
                </Button>
              </div>
            </form>
          )}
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
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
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
                  Restores dashboard KPIs, module visibility, passwords/PINs, notifications and clears quick captures.
                </p>
              </div>
              {confirmReset ? (
                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setConfirmReset(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => {
                      resetDemoData()
                      setConfirmReset(false)
                    }}
                  >
                    <RefreshCw className="h-4 w-4 mr-1.5" /> Confirm Reset
                  </Button>
                </div>
              ) : (
                <Button
                  variant="danger"
                  className="w-full sm:w-auto shrink-0"
                  onClick={() => setConfirmReset(true)}
                >
                  <RefreshCw className="h-4 w-4 mr-2" /> Reset Demo Data
                </Button>
              )}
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
                Your theme, module visibility and preference choices are stored in browser LocalStorage and persist across sessions.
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
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="1em"
      height="1em"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <ellipse cx="12" cy="5" rx="9" ry="3" />
      <path d="M3 5v14c0 1.6 5.4 3 10 3s10-1.4 10-3V5c0-1.6-5.4-3-10-3S3 3.4 3 5" />
      <line x1="3" y1="5" x2="21" y2="5" />
      <line x1="3" y1="10" x2="21" y2="10" />
      <line x1="3" y1="19" x2="21" y2="19" />
    </svg>
  )
}

const PROTECTED_MODULE_PATHS = new Set(['/dashboard', '/settings'])

function ModuleAccessModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { hiddenModules, isModuleVisible, setModuleHidden, showAllModules, notify } = useApp()
  const [query, setQuery] = useState('')

  const totalConfigurable = navSections.reduce(
    (sum, section) =>
      sum + section.items.filter((item) => !PROTECTED_MODULE_PATHS.has(item.path)).length,
    0,
  )

  const q = query.trim().toLowerCase()
  const filteredSections = navSections
    .map((section) => ({
      ...section,
      items: section.items.filter((item) => {
        if (PROTECTED_MODULE_PATHS.has(item.path)) return false
        if (!q) return true
        return (
          item.label.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          section.label.toLowerCase().includes(q)
        )
      }),
    }))
    .filter((section) => section.items.length > 0)

  const handleToggle = (path: string, label: string, hide: boolean) => {
    setModuleHidden(path, hide)
    notify({
      tone: hide ? 'info' : 'success',
      title: hide ? `${label} hidden` : `${label} shown`,
      description: hide
        ? 'Removed from Dashboard, All Modules, Sidebar and Search.'
        : 'Visible again across Dashboard and Navigation.',
    })
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Module Access (Show / Hide)"
      description="Control which modules appear across Dashboard, Sidebar, More menu, and Search"
      size="lg"
      footer={
        <div className="flex w-full items-center justify-between gap-2">
          <Button
            variant="secondary"
            size="sm"
            leadingIcon={<RotateCcw className="h-3.5 w-3.5" />}
            onClick={() => {
              showAllModules()
              notify({
                tone: 'success',
                title: 'All modules shown',
                description: 'Every module is now visible.',
              })
            }}
            disabled={hiddenModules.length === 0}
          >
            Show All ({hiddenModules.length} hidden)
          </Button>
          <Button variant="primary" size="sm" onClick={onClose}>
            Done
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-canvas/70 px-3 py-2.5 text-xs">
          <div className="flex items-center gap-2 text-ink font-medium">
            <ShieldCheck className="h-4 w-4 text-brand shrink-0" />
            <span>
              {totalConfigurable - hiddenModules.length} visible · {hiddenModules.length} hidden
            </span>
          </div>
          <Badge tone="neutral">Dashboard &amp; Settings stay always visible</Badge>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-faint" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search module name..."
            className="h-10 w-full rounded-xl border border-line bg-canvas pl-9 pr-3 text-sm text-ink placeholder:text-faint focus:border-brand focus:bg-surface focus:outline-none"
          />
        </div>

        <div className="max-h-[55vh] overflow-y-auto space-y-4 pr-0.5">
          {filteredSections.length === 0 ? (
            <p className="py-6 text-center text-xs text-muted">
              No modules match "{query}".
            </p>
          ) : (
            filteredSections.map((section) => (
              <div key={section.id} className="space-y-2">
                <p className="px-1 text-[11px] font-bold uppercase tracking-wider text-faint">
                  {section.label}
                </p>
                <div className="divide-y divide-line/60 rounded-2xl border border-line bg-surface overflow-hidden">
                  {section.items.map((item) => {
                    const Icon = item.icon
                    const visible = isModuleVisible(item.path)
                    return (
                      <div
                        key={item.id}
                        className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 px-3.5 py-2.5"
                      >
                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
                          <span
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                              visible ? 'bg-brand-soft text-brand' : 'bg-canvas text-faint'
                            }`}
                          >
                            <Icon className="h-4 w-4" aria-hidden />
                          </span>
                          <div className="min-w-0 flex-1">
                            <p
                              className={`text-sm font-semibold truncate ${
                                visible ? 'text-ink' : 'text-muted line-through'
                              }`}
                            >
                              {item.label}
                            </p>
                            <p className="text-[11px] text-muted truncate">{item.description}</p>
                          </div>
                        </div>

                        <div className="inline-flex items-center gap-1 rounded-xl border border-line bg-canvas p-0.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleToggle(item.path, item.label, false)}
                            aria-pressed={visible}
                            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition-all cursor-pointer ${
                              visible ? 'bg-sage text-white shadow-sm' : 'text-muted hover:text-ink'
                            }`}
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden />
                            <span>Show</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggle(item.path, item.label, true)}
                            aria-pressed={!visible}
                            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition-all cursor-pointer ${
                              !visible ? 'bg-danger text-white shadow-sm' : 'text-muted hover:text-ink'
                            }`}
                          >
                            <EyeOff className="h-3.5 w-3.5" aria-hidden />
                            <span>Hide</span>
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </Modal>
  )
}
