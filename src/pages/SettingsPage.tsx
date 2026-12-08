import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertTriangle,
  BellRing,
  Building2,
  CheckCircle2,
  ChevronRight,
  Database,
  Eye,
  EyeOff,
  KeyRound,
  Languages,
  Lock,
  LogOut,
  MapPin,
  Monitor,
  Moon,
  Palette,
  RefreshCw,
  RotateCcw,
  Search,
  Settings,
  Shield,
  ShieldCheck,
  Sliders,
  Sparkles,
  Sun,
  User,
  UserCog,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { navSections } from '../data/navigation'
import { canAccessPath } from '../data/roles'
import { LANGUAGE_LABELS } from '../lib/i18n'
import { getRoleVisualMeta } from '../lib/roleMeta'
import { Avatar } from '../components/ui/Avatar'
import { Badge, ProgressBar } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { Modal } from '../components/ui/Modal'
import { Toggle } from '../components/ui/Toggle'
import { PageShell } from '../components/layout/PageShell'

type SettingsTab = 'all' | 'access' | 'appearance' | 'workspace' | 'security'

const PROTECTED_MODULE_PATHS = new Set(['/dashboard', '/settings'])

export function SettingsPage() {
  const [accessOpen, setAccessOpen] = useState(false)
  const [activeTab, setActiveTab] = useState<SettingsTab>('all')
  const [confirmReset, setConfirmReset] = useState(false)
  const [showCurrentSecret, setShowCurrentSecret] = useState(false)
  const [showNewSecret, setShowNewSecret] = useState(false)
  const navigate = useNavigate()
  const {
    activeRole,
    isAuthenticated,
    isMobileShell,
    theme,
    resolvedTheme,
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

  const totalConfigurable = navSections.reduce(
    (sum, section) =>
      sum + section.items.filter((item) => !PROTECTED_MODULE_PATHS.has(item.path)).length,
    0,
  )
  const visibleCount = Math.max(0, totalConfigurable - hiddenModules.length)
  const visibilityPercent =
    totalConfigurable > 0 ? Math.round((visibleCount / totalConfigurable) * 100) : 100

  const roleMeta = getRoleVisualMeta(activeRole.id)
  const RoleIcon = roleMeta.icon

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
        // Browser blocked prompt; local setting remains saved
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
    if (
      (!isAuthenticated || canAccessPath(activeRole.id, fallbackPath)) &&
      isModuleVisible(fallbackPath)
    ) {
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
      desc: 'System accounts, IDs & invitations',
      icon: UserCog,
      path: '/admin/users',
    },
    {
      label: 'Roles & Permissions',
      desc: 'Department module policy matrix',
      icon: Shield,
      path: '/admin/roles',
    },
    {
      label: 'Notifications Center',
      desc: 'SMS templates, alerts & inbox',
      icon: BellRing,
      path: '/notifications',
    },
    {
      label: 'Sites & Companies',
      desc: 'Factories, branches & client sites',
      icon: Building2,
      path: '/admin/sites',
    },
  ].filter(
    (row) =>
      (!isAuthenticated || canAccessPath(activeRole.id, row.path)) &&
      isModuleVisible(row.path),
  )

  const showSection = (section: Exclude<SettingsTab, 'all'>) =>
    activeTab === 'all' || activeTab === section

  return (
    <div className="flex flex-col gap-5 min-w-0">
      <PageShell
        title="Control Center & Settings"
        description="Configure module visibility, theme studio, branch language, and account security."
        crumbs={[{ label: 'Settings' }]}
        icon={<Settings className="h-6 w-6" />}
      >
        <div className="space-y-5 min-w-0">
          {/* 1. Signature Navy Command Hero */}
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#141F2E] via-[#1B2C40] to-[#0E1622] text-white p-5 sm:p-6 shadow-pop border border-white/10">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#F26522] via-[#FF8A4C] to-[#F26522]" />
            <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-[#F26522]/15 blur-3xl" />

            <div className="relative flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="flex items-center gap-3.5 min-w-0">
                {isAuthenticated ? (
                  <div className="relative shrink-0 rounded-full p-0.5 bg-gradient-to-tr from-[#F26522] to-[#FF9B66]">
                    <Avatar name={activeRole.userName} label={activeRole.avatarCode} size="lg" />
                    <span className="absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#141F2E] text-emerald-400 ring-2 ring-[#141F2E]">
                      <ShieldCheck className="h-3.5 w-3.5" />
                    </span>
                  </div>
                ) : (
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#F26522]/20 border border-[#F26522]/40 text-[#FFA574]">
                    <User className="h-6 w-6" aria-hidden />
                  </span>
                )}
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-lg sm:text-xl font-bold text-white truncate">
                      {isAuthenticated ? activeRole.userName : 'Not Signed In'}
                    </h2>
                    {isAuthenticated && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#F26522]/20 border border-[#F26522]/40 px-2.5 py-0.5 text-[11px] font-semibold text-[#FFA574]">
                        <RoleIcon className="h-3 w-3 shrink-0" aria-hidden />
                        <span>{activeRole.name}</span>
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-white/75 truncate">
                    {isAuthenticated
                      ? `${activeRole.profile.employeeCode} · ${activeRole.profile.workSite}`
                      : 'Sign in with a role to unlock account credentials and personal profile'}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setAccessOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#F26522] hover:bg-[#d95416] px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition-colors cursor-pointer"
                >
                  <Eye className="h-3.5 w-3.5" aria-hidden />
                  <span>Access</span>
                  {hiddenModules.length > 0 && (
                    <span className="rounded-full bg-white/20 px-1.5 py-0.5 text-[10px] font-bold">
                      {hiddenModules.length} Hidden
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setPinLoginOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 hover:bg-white/15 px-3 py-2 text-xs font-semibold text-white transition-colors cursor-pointer"
                >
                  <KeyRound className="h-3.5 w-3.5 text-[#FFA574]" aria-hidden />
                  <span>{isAuthenticated ? 'Switch Role' : 'Sign In'}</span>
                </button>
                {isAuthenticated && (
                  <button
                    type="button"
                    onClick={logout}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-red-400/35 bg-red-500/20 hover:bg-red-500/30 px-3 py-2 text-xs font-semibold text-red-200 transition-colors cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" aria-hidden />
                    <span>Logout</span>
                  </button>
                )}
              </div>
            </div>

            {/* Live Quick Telemetry Strip */}
            <div className="relative mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2 pt-4 border-t border-white/10">
              <div className="rounded-xl bg-white/[0.06] px-3 py-2 min-w-0">
                <p className="text-[10px] uppercase tracking-wider text-white/55">Theme Mode</p>
                <p className="mt-0.5 text-xs font-semibold text-white capitalize truncate">
                  {theme === 'system' ? `System (${resolvedTheme})` : theme}
                </p>
              </div>
              <div className="rounded-xl bg-white/[0.06] px-3 py-2 min-w-0">
                <p className="text-[10px] uppercase tracking-wider text-white/55">Language</p>
                <p className="mt-0.5 text-xs font-semibold text-white truncate">
                  {LANGUAGE_LABELS[language]}
                </p>
              </div>
              <div className="rounded-xl bg-white/[0.06] px-3 py-2 min-w-0">
                <p className="text-[10px] uppercase tracking-wider text-white/55">Visible Modules</p>
                <p className="mt-0.5 text-xs font-semibold text-emerald-300 truncate">
                  {visibleCount} / {totalConfigurable} Active
                </p>
              </div>
              <div className="rounded-xl bg-white/[0.06] px-3 py-2 min-w-0">
                <p className="text-[10px] uppercase tracking-wider text-white/55">Storage Engine</p>
                <p className="mt-0.5 text-xs font-semibold text-[#FFA574] truncate">
                  Local Sync Ready
                </p>
              </div>
            </div>
          </div>

          {/* 2. Interactive Filter Pill Bar */}
          <div
            className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar"
            role="tablist"
            aria-label="Settings sections"
          >
            {(
              [
                { id: 'all', label: 'All Controls', icon: Sparkles },
                { id: 'access', label: 'Module Access', icon: Sliders },
                { id: 'appearance', label: 'Theme Studio', icon: Palette },
                { id: 'workspace', label: 'Language & Sites', icon: Languages },
                { id: 'security', label: 'Security & Reset', icon: Lock },
              ] as const
            ).map((tab) => {
              const TabIcon = tab.icon
              const active = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-all cursor-pointer ${
                    active
                      ? 'border-brand bg-brand text-white shadow-sm'
                      : 'border-line bg-surface text-muted hover:text-ink hover:border-brand/40'
                  }`}
                >
                  <TabIcon className="h-3.5 w-3.5 shrink-0" aria-hidden />
                  <span>{tab.label}</span>
                </button>
              )
            })}
          </div>

          {/* 3. Bento Settings Grid (Responsive 2-Col on Desktop, Zero Overflow on Mobile) */}
          <div className={`grid gap-5 min-w-0 ${activeTab === 'all' && !isMobileShell ? 'lg:grid-cols-2' : 'grid-cols-1'}`}>
            {/* Card A: Module Access (Show/Hide) & Directory */}
            {showSection('access') && (
              <Card className="p-5 space-y-4 min-w-0 overflow-hidden">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                      <Eye className="h-5 w-5" aria-hidden />
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-display text-base font-bold text-ink">
                        Module Access Control
                      </h3>
                      <p className="text-xs text-muted">
                        Choose which modules appear on Dashboard, Sidebar &amp; Search
                      </p>
                    </div>
                  </div>
                  <Button variant="primary" size="sm" onClick={() => setAccessOpen(true)}>
                    <Eye className="h-3.5 w-3.5 mr-1.5" /> Access
                  </Button>
                </div>

                {/* Live Visibility Meter */}
                <div className="rounded-2xl border border-line bg-canvas/70 p-3.5 space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-ink">
                      Active Navigation Coverage
                    </span>
                    <span className="font-bold text-brand tabular-nums">
                      {visibleCount} shown · {hiddenModules.length} hidden
                    </span>
                  </div>
                  <ProgressBar
                    value={visibilityPercent}
                    tone={hiddenModules.length > 0 ? 'gold' : 'sage'}
                    size="sm"
                    label="Visible modules percentage"
                  />
                </div>

                {/* Quick Admin Directory Links */}
                {directoryLinks.length > 0 && (
                  <div className="divide-y divide-line/60 rounded-2xl border border-line bg-surface overflow-hidden">
                    {directoryLinks.map((row) => {
                      const Icon = row.icon
                      return (
                        <button
                          key={row.label}
                          type="button"
                          onClick={() => navigate(row.path)}
                          className="w-full px-3.5 py-2.5 flex items-center justify-between gap-3 text-left hover:bg-canvas/60 transition-colors cursor-pointer"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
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
                )}
              </Card>
            )}

            {/* Card B: Visual Theme Studio & Workspace Toggles */}
            {showSection('appearance') && (
              <Card className="p-5 space-y-4 min-w-0 overflow-hidden">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                    <Palette className="h-5 w-5" aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-display text-base font-bold text-ink">
                      Theme Studio &amp; Display
                    </h3>
                    <p className="text-xs text-muted">
                      Visual appearance swatches and notification preferences
                    </p>
                  </div>
                </div>

                {/* Visual Swatch Selector */}
                <div className="grid grid-cols-3 gap-2.5">
                  {(
                    [
                      {
                        id: 'light',
                        label: 'Light',
                        icon: Sun,
                        previewBg: 'bg-[#F4F5F7] border-[#E2E8F0]',
                        previewBar: 'bg-white',
                        toast: 'Light theme activated',
                      },
                      {
                        id: 'dark',
                        label: 'Dark',
                        icon: Moon,
                        previewBg: 'bg-[#0D1219] border-[#263244]',
                        previewBar: 'bg-[#172130]',
                        toast: 'Dark theme activated',
                      },
                      {
                        id: 'system',
                        label: 'System',
                        icon: Monitor,
                        previewBg: 'bg-gradient-to-r from-[#F4F5F7] via-[#F4F5F7] to-[#141F2E] border-line',
                        previewBar: 'bg-brand/80',
                        toast: 'Theme set to follow System',
                      },
                    ] as const
                  ).map((mode) => {
                    const ModeIcon = mode.icon
                    const active = theme === mode.id
                    return (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() => {
                          setTheme(mode.id)
                          notify({ tone: 'info', title: mode.toast })
                        }}
                        className={`flex flex-col items-start gap-2 rounded-2xl border p-2.5 text-left transition-all cursor-pointer min-w-0 ${
                          active
                            ? 'border-brand bg-brand-soft/40 ring-1 ring-brand/30 shadow-sm'
                            : 'border-line bg-canvas/50 hover:border-brand/40'
                        }`}
                      >
                        <div className={`w-full h-9 rounded-lg border p-1.5 flex items-center gap-1 ${mode.previewBg}`}>
                          <span className="h-2.5 w-2.5 rounded-full bg-brand shrink-0" />
                          <span className={`h-2 flex-1 rounded ${mode.previewBar}`} />
                        </div>
                        <div className="flex items-center justify-between w-full gap-1">
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-ink truncate">
                            <ModeIcon className="h-3.5 w-3.5 shrink-0 text-brand" />
                            <span>{mode.label}</span>
                          </span>
                          {active && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-brand" />}
                        </div>
                      </button>
                    )
                  })}
                </div>

                <div className="space-y-2.5">
                  <Toggle
                    checked={sidebarCollapsed}
                    onChange={(v) => {
                      setSidebarCollapsed(v)
                      notify({
                        tone: 'info',
                        title: v ? 'Sidebar collapsed to icons' : 'Sidebar expanded',
                      })
                    }}
                    label="Collapse desktop sidebar"
                    description="Compact icon-only navigation rail"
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
                    description="Minimize transition effects across screens"
                  />
                  <Toggle
                    checked={preferences.desktopAlerts}
                    onChange={(v) => void handleDesktopAlertsChange(v)}
                    label="Desktop alerts"
                    description="Browser notifications for attendance & payroll"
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
                    description="Summary of pending approvals and alerts"
                  />
                </div>
              </Card>
            )}

            {/* Card C: Language & Branch Sites */}
            {showSection('workspace') && (
              <Card className="p-5 space-y-4 min-w-0 overflow-hidden">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                    <Languages className="h-5 w-5" aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-display text-base font-bold text-ink">
                      Language &amp; Branch Sites
                    </h3>
                    <p className="text-xs text-muted">
                      Multi-language labels and company site management
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'en', label: 'English', native: 'EN', toast: 'Language set to English' },
                      { id: 'simple-hi', label: 'हिंदी', native: 'HI', toast: 'सरल हिंदी सक्रिय' },
                      { id: 'gu', label: 'ગુજરાતી', native: 'GU', toast: 'ગુજરાતી ભાષા પસંદ કરી' },
                    ] as const
                  ).map((lang) => {
                    const active = language === lang.id
                    return (
                      <button
                        key={lang.id}
                        type="button"
                        onClick={() => {
                          setLanguage(lang.id)
                          notify({ tone: 'info', title: lang.toast })
                        }}
                        className={`flex items-center justify-between gap-2 rounded-2xl border px-3.5 py-2.5 text-left transition-all cursor-pointer min-w-0 ${
                          active
                            ? 'border-brand bg-brand-soft/60 text-brand font-bold shadow-sm'
                            : 'border-line bg-canvas/60 text-ink hover:border-brand/40'
                        }`}
                      >
                        <span className="text-xs truncate">{lang.label}</span>
                        <span
                          className={`rounded-lg px-2 py-0.5 text-[10px] font-bold shrink-0 ${
                            active ? 'bg-brand text-white' : 'bg-surface text-muted border border-line'
                          }`}
                        >
                          {lang.native}
                        </span>
                      </button>
                    )
                  })}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => handleSitesNav('/hr/salary-status', 'Company Settings')}
                    className="flex items-center justify-between gap-2 rounded-2xl border border-line bg-canvas/50 p-3.5 text-left hover:border-brand/50 transition-colors cursor-pointer min-w-0"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
                        <Building2 className="h-4.5 w-4.5" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-ink truncate">Company Settings</p>
                        <p className="text-[11px] text-muted truncate">
                          {isAuthenticated ? activeRole.profile.company : 'Sign in to view company'}
                        </p>
                      </div>
                    </div>
                    <Badge tone="brand">Manage</Badge>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSitesNav('/hr/attendance', 'Site Settings')}
                    className="flex items-center justify-between gap-2 rounded-2xl border border-line bg-canvas/50 p-3.5 text-left hover:border-brand/50 transition-colors cursor-pointer min-w-0"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sage/15 text-sage">
                        <MapPin className="h-4.5 w-4.5" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-ink truncate">Site Settings</p>
                        <p className="text-[11px] text-muted truncate">
                          {isAuthenticated ? activeRole.profile.workSite : 'Sign in to view site'}
                        </p>
                      </div>
                    </div>
                    <Badge tone="sage">Sites</Badge>
                  </button>
                </div>
              </Card>
            )}

            {/* Card D: Security, Password/PIN & Demo Reset */}
            {showSection('security') && (
              <Card className="p-5 space-y-4 min-w-0 overflow-hidden">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                    <Lock className="h-5 w-5" aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-display text-base font-bold text-ink">
                      Security &amp; Workspace Data
                    </h3>
                    <p className="text-xs text-muted truncate">
                      {isAuthenticated
                        ? `Credentials for ${activeRole.userName} (${activeRole.profile.employeeCode})`
                        : 'Manage account login credentials and local workspace data'}
                    </p>
                  </div>
                </div>

                {!isAuthenticated ? (
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-2xl border border-dashed border-line bg-canvas/60 p-4">
                    <p className="text-xs text-muted leading-relaxed">
                      Sign in with your role first to change your Password or 4-digit PIN.
                    </p>
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      onClick={() => setPinLoginOpen(true)}
                      className="shrink-0"
                    >
                      <KeyRound className="h-3.5 w-3.5 mr-1.5" /> Sign In
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handlePinUpdate} className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <div>
                        <label className="block text-[11px] font-semibold text-ink mb-1">
                          Current Secret
                        </label>
                        <div className="relative">
                          <Input
                            type={showCurrentSecret ? 'text' : 'password'}
                            value={currentPin}
                            onChange={(e) => {
                              setCurrentPin(e.target.value)
                              if (pinError) setPinError('')
                            }}
                            placeholder="Password / PIN"
                            className="pr-8"
                            required
                          />
                          <button
                            type="button"
                            onClick={() => setShowCurrentSecret((s) => !s)}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-faint hover:text-ink"
                            aria-label={showCurrentSecret ? 'Hide current secret' : 'Show current secret'}
                          >
                            {showCurrentSecret ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                          </button>
                        </div>
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-ink mb-1">
                          New Password / PIN
                        </label>
                        <div className="relative">
                          <Input
                            type={showNewSecret ? 'text' : 'password'}
                            value={newPin}
                            onChange={(e) => {
                              setNewPin(e.target.value)
                              if (pinError) setPinError('')
                            }}
                            placeholder="Min 4 chars"
                            className="pr-8"
                            required
                          />
                          <button
                            type="button"
                            onClick={() => setShowNewSecret((s) => !s)}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-faint hover:text-ink"
                            aria-label={showNewSecret ? 'Hide new secret' : 'Show new secret'}
                          >
                            {showNewSecret ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                          </button>
                        </div>
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-ink mb-1">
                          Confirm Secret
                        </label>
                        <Input
                          type={showNewSecret ? 'text' : 'password'}
                          value={confirmPin}
                          onChange={(e) => {
                            setConfirmPin(e.target.value)
                            if (pinError) setPinError('')
                          }}
                          placeholder="Repeat new"
                          required
                        />
                      </div>
                    </div>

                    {pinError && <p className="text-xs font-medium text-danger">{pinError}</p>}

                    <div className="flex flex-wrap items-center gap-2">
                      <Button type="submit" variant="primary" size="sm">
                        <KeyRound className="h-3.5 w-3.5 mr-1.5" /> Save Secret
                      </Button>
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => setPinLoginOpen(true)}
                      >
                        Switch Role
                      </Button>
                      <Button type="button" variant="danger" size="sm" onClick={logout}>
                        <LogOut className="h-3.5 w-3.5 mr-1.5" /> Logout
                      </Button>
                    </div>
                  </form>
                )}

                {/* Demo Reset Block */}
                <div className="pt-3 border-t border-line/70 space-y-3">
                  <div className="flex items-start gap-2.5 rounded-2xl border border-line bg-canvas/60 p-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
                      <AlertTriangle className="h-4 w-4" aria-hidden />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-ink">Local Demo Storage</p>
                      <p className="text-[11px] text-muted leading-relaxed">
                        Reset restores sample workspace data, module visibility, and default role credentials.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[11px] text-muted">
                      <Database className="h-3.5 w-3.5 text-brand" />
                      <span>Stored locally in browser</span>
                    </span>

                    {confirmReset ? (
                      <div className="flex items-center gap-2">
                        <Button variant="secondary" size="sm" onClick={() => setConfirmReset(false)}>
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
                          <RefreshCw className="h-3.5 w-3.5 mr-1.5" /> Confirm Reset
                        </Button>
                      </div>
                    ) : (
                      <Button variant="danger" size="sm" onClick={() => setConfirmReset(true)}>
                        <RefreshCw className="h-3.5 w-3.5 mr-1.5" /> Reset Demo Data
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            )}
          </div>
        </div>

        <ModuleAccessModal open={accessOpen} onClose={() => setAccessOpen(false)} />
      </PageShell>
    </div>
  )
}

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
