import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  Bell,
  CalendarPlus,
  ChevronLeft,
  KeyRound,
  LogOut,
  Monitor,
  Moon,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Sun,
  User,
  X,
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { navItems } from '../../data/navigation'
import { canAccessPath } from '../../data/roles'
import { getRoleVisualMeta } from '../../lib/roleMeta'
import { LANGUAGE_LABELS } from '../../lib/i18n'
import { readJson } from '../../lib/storage'
import type { Candidate, Employee } from '../../types'
import { Avatar } from '../ui/Avatar'
import { Modal } from '../ui/Modal'

type ProfileTab = 'overview' | 'support'

const SUBPAGE_TITLES: Record<string, string> = {
  '/menu': 'All Modules',
  '/hr/attendance/import': 'Import Attendance',
  '/hr/payroll/monthly': 'Monthly Payroll',
  '/hr/payroll/structures': 'Salary Structures',
  '/recruitment/candidates/add': 'Add Candidate',
  '/recruitment/job-requirements/add': 'Add Job Requirement',
}

function getMobilePageTitle(pathname: string): string {
  if (SUBPAGE_TITLES[pathname]) return SUBPAGE_TITLES[pathname]
  if (pathname.startsWith('/recruitment/candidates/')) return 'Candidate Profile'
  if (pathname.startsWith('/recruitment/job-requirements/')) return 'Job Requirement'
  const match = navItems.find((item) => item.path === pathname)
  if (match) return match.label
  const prefixMatch = navItems.find(
    (item) => item.path !== '/' && pathname.startsWith(`${item.path}/`),
  )
  return prefixMatch?.label ?? 'Crown Pvt. Ltd.'
}

export function TopNav() {
  const {
    isMobileShell,
    theme,
    setTheme,
    toggleTheme,
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
    activeRole,
    isAuthenticated,
    isModuleVisible,
    setPinLoginOpen,
    logout,
    language,
    setLanguage,
  } = useApp()
  const navigate = useNavigate()
  const location = useLocation()
  const isDashboard = location.pathname === '/' || location.pathname === '/dashboard'
  const isAttendanceRoot = location.pathname === '/hr/attendance'
  const mobileTitle = getMobilePageTitle(location.pathname)
  const [profileOpen, setProfileOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchFocused, setSearchFocused] = useState(false)
  const [activeTab, setActiveTab] = useState<ProfileTab>('overview')
  const profileRef = useRef<HTMLDivElement>(null)
  const notifRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLDivElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null
      // Do not close mobile bottom-sheet modal (which portals into document.body outside profileRef)
      if (profileRef.current && !profileRef.current.contains(target) && !target?.closest('[role="dialog"]')) {
        setProfileOpen(false)
      }
      if (notifRef.current && !notifRef.current.contains(target)) {
        setNotifOpen(false)
      }
      if (searchRef.current && !searchRef.current.contains(target)) {
        setSearchFocused(false)
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        searchInputRef.current?.focus()
        setSearchFocused(true)
      }
      if (event.key === 'Escape') {
        setProfileOpen(false)
        setNotifOpen(false)
        setSearchFocused(false)
      }
    }

    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return []

    const results: Array<{ id: string; title: string; subtitle: string; path: string }> = []

    navItems
      .filter((item) => (!isAuthenticated || canAccessPath(activeRole.id, item.path)) && isModuleVisible(item.path))
      .forEach((item) => {
        if (item.label.toLowerCase().includes(q) || item.description.toLowerCase().includes(q)) {
          results.push({
            id: `nav-${item.id}`,
            title: item.label,
            subtitle: 'Module page',
            path: item.path,
          })
        }
      })

    if ((!isAuthenticated || canAccessPath(activeRole.id, '/hr/employees')) && isModuleVisible('/hr/employees')) {
      const emps = readJson<Employee[]>('hr.employees', [], (v): v is Employee[] => Array.isArray(v)) || []
      emps
        .filter(
          (e) =>
            e.fullName.toLowerCase().includes(q) ||
            e.employeeCode.toLowerCase().includes(q) ||
            e.mobile.includes(q),
        )
        .slice(0, 4)
        .forEach((e) => {
          results.push({
            id: `emp-${e.id}`,
            title: `${e.fullName} (${e.employeeCode})`,
            subtitle: e.designation || 'Employee',
            path: '/hr/employees',
          })
        })
    }

    if ((!isAuthenticated || canAccessPath(activeRole.id, '/recruitment/candidates')) && isModuleVisible('/recruitment/candidates')) {
      const cands = readJson<Candidate[]>('candidates', [], (v): v is Candidate[] => Array.isArray(v)) || []
      cands
        .filter(
          (c) =>
            c.fullName.toLowerCase().includes(q) ||
            c.candidateId.toLowerCase().includes(q) ||
            c.mobile.includes(q),
        )
        .slice(0, 4)
        .forEach((c) => {
          results.push({
            id: `cand-${c.id}`,
            title: `${c.fullName} (${c.candidateId})`,
            subtitle: `Candidate · ${c.status}`,
            path: `/recruitment/candidates/${c.id}`,
          })
        })
    }

    return results.slice(0, 8)
  }, [searchQuery, activeRole.id, isAuthenticated, isModuleVisible])

  const goTo = (path: string) => {
    setProfileOpen(false)
    navigate(path)
  }

  const isDark =
    theme === 'dark' ||
    (theme === 'system' &&
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches)

  const activeRoleMeta = getRoleVisualMeta(activeRole.id)
  const ActiveRoleIcon = activeRoleMeta.icon

  const profileInnerContent = !isAuthenticated ? (
    <div className="p-4 border-b border-line bg-canvas/50">
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#141F2E] via-[#1B2C40] to-[#0E1622] text-white p-4 shadow-pop border border-white/10">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#F26522] via-[#FF8A4C] to-[#F26522]" />
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F26522]/20 border border-[#F26522]/40 text-[#FFA574]">
            <User className="h-5 w-5" aria-hidden />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-display text-base font-bold text-white truncate">
              Not Signed In
            </p>
            <p className="text-[11px] text-white/75 leading-snug mt-0.5">
              Select your role on Sign In to view your profile details.
            </p>
          </div>
        </div>
      </div>
    </div>
  ) : (
    <div className="p-3.5 space-y-3 border-b border-line bg-canvas/50">
      {/* Compact Verified Staff Pass */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#141F2E] via-[#1B2C40] to-[#0E1622] text-white p-3.5 shadow-pop border border-white/10">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#F26522] via-[#FF8A4C] to-[#F26522]" />

        <div className="relative flex items-center gap-3">
          <div className="relative shrink-0 rounded-full p-0.5 bg-gradient-to-tr from-[#F26522] to-[#FF9B66]">
            <Avatar name={activeRole.userName} label={activeRole.avatarCode} size="md" />
            <span className="absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#141F2E] text-emerald-400 ring-2 ring-[#141F2E]">
              <ShieldCheck className="h-3 w-3" />
            </span>
          </div>
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex items-center justify-between gap-2">
              <p className="font-display text-base font-bold text-white truncate">
                {activeRole.userName}
              </p>
              <button
                type="button"
                onClick={() => goTo('/settings')}
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/10 text-white/80 hover:bg-white/20 hover:text-white transition-colors"
                aria-label="Settings"
              >
                <Settings className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#F26522]/20 border border-[#F26522]/40 px-2 py-0.5 text-[10.5px] font-semibold text-[#FFA574]">
                <ActiveRoleIcon className="h-3 w-3 shrink-0" aria-hidden />
                <span>{activeRole.name}</span>
              </span>
              <span className="rounded-md bg-white/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-white/90">
                {activeRole.profile.employeeCode}
              </span>
            </div>
            <p className="text-[11px] text-white/70 truncate">
              {activeRole.profile.designation} · {activeRole.profile.workSite}
            </p>
          </div>
        </div>
      </div>

      {/* Simple 2-Tab Bar: Details | Prefs (Roles moved to Sign In page) */}
      <div className="grid grid-cols-2 gap-1 rounded-xl border border-line bg-surface p-1">
        {(
          [
            { id: 'overview', label: 'Details', icon: User },
            { id: 'support', label: 'Prefs', icon: Sparkles },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon
          const isSelected = activeTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-semibold transition-colors ${
                isSelected
                  ? 'bg-brand text-white shadow-sm'
                  : 'text-muted hover:bg-canvas hover:text-ink'
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden />
              <span>{tab.label}</span>
            </button>
          )
        })}
      </div>
    </div>
  )

  const profileTabBody = !isAuthenticated ? (
    <div className="space-y-3">
      <div className="rounded-2xl border border-dashed border-line bg-canvas/60 p-4 text-center space-y-3">
        <p className="text-xs text-muted leading-relaxed">
          Profile details such as Employee ID, Department, Work Site, and Contact info appear after signing in with your role.
        </p>
        <button
          type="button"
          onClick={() => {
            setProfileOpen(false)
            setPinLoginOpen(true)
          }}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-brand hover:bg-brand-hover px-3.5 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors cursor-pointer"
        >
          <KeyRound className="h-3.5 w-3.5" aria-hidden />
          <span>Select Role &amp; Sign In</span>
        </button>
      </div>

      <div className="rounded-xl border border-line bg-surface p-3 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-ink">Appearance</span>
          <div className="inline-flex rounded-xl border border-line bg-canvas p-0.5">
            {([
              { id: 'light', label: 'Light', icon: Sun },
              { id: 'dark', label: 'Dark', icon: Moon },
              { id: 'system', label: 'System', icon: Monitor },
            ] as const).map((mode) => {
              const Icon = mode.icon
              const active = theme === mode.id
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setTheme(mode.id)}
                  className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold ${active ? 'bg-brand text-white' : 'text-muted'}`}
                >
                  <Icon className="h-3 w-3" />
                  <span>{mode.label}</span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 pt-2 border-t border-line/60">
          <span className="text-xs font-semibold text-ink">Language</span>
          <div className="inline-flex rounded-xl border border-line bg-canvas p-0.5">
            {(['en', 'simple-hi', 'gu'] as const).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => setLanguage(lang)}
                className={`rounded-lg px-2 py-1 text-[11px] font-semibold ${language === lang ? 'bg-brand text-white' : 'text-muted'}`}
              >
                {LANGUAGE_LABELS[lang]}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  ) : (
    <div className="space-y-3">
      {activeTab === 'overview' && (
        <div className="rounded-2xl border border-line bg-surface divide-y divide-line/60 text-xs">
          {[
            { label: 'Company', value: activeRole.profile.company },
            { label: 'Work Site', value: activeRole.profile.workSite },
            { label: 'Department', value: activeRole.department },
            { label: 'Reporting Manager', value: activeRole.profile.supervisor },
            { label: 'Mobile', value: activeRole.profile.mobile },
            { label: 'Joining Date', value: activeRole.profile.joiningDate },
          ].map((row) => (
            <div key={row.label} className="px-3.5 py-2.5 flex items-start justify-between gap-3">
              <span className="text-muted shrink-0">{row.label}</span>
              <span className="font-semibold text-ink text-right">{row.value}</span>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'support' && (
        <div className="space-y-3">
          <div className="rounded-xl border border-line bg-surface p-3 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-ink">Appearance</span>
              <div className="inline-flex rounded-xl border border-line bg-canvas p-0.5">
                {([
                  { id: 'light', label: 'Light', icon: Sun },
                  { id: 'dark', label: 'Dark', icon: Moon },
                  { id: 'system', label: 'System', icon: Monitor },
                ] as const).map((mode) => {
                  const Icon = mode.icon
                  const active = theme === mode.id
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setTheme(mode.id)}
                      className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold ${active ? 'bg-brand text-white' : 'text-muted'}`}
                    >
                      <Icon className="h-3 w-3" />
                      <span>{mode.label}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-line/60">
              <span className="text-xs font-semibold text-ink">Language</span>
              <div className="inline-flex rounded-xl border border-line bg-canvas p-0.5">
                {(['en', 'simple-hi', 'gu'] as const).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setLanguage(lang)}
                    className={`rounded-lg px-2 py-1 text-[11px] font-semibold ${language === lang ? 'bg-brand text-white' : 'text-muted'}`}
                  >
                    {LANGUAGE_LABELS[lang]}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => { setProfileOpen(false); setPinLoginOpen(true) }}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-line bg-surface px-3 py-2 text-xs font-semibold text-ink hover:border-brand/50"
            >
              <KeyRound className="h-3.5 w-3.5 text-brand" />
              <span>Sign In / Switch</span>
            </button>
            <button
              type="button"
              onClick={() => { setProfileOpen(false); logout() }}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-danger/30 bg-danger/10 px-3 py-2 text-xs font-semibold text-danger"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      )}
    </div>
  )

  return (
    <header className="sticky top-0 z-20 shrink-0 border-b border-line bg-surface pt-safe">
      <div className={`flex items-center justify-between gap-2 ${isMobileShell ? 'h-14 px-3' : 'h-16 sm:gap-3 px-4 sm:px-6'}`}>
        {/* Left: Mobile Brand / Back Header */}
        <div className="flex items-center gap-2 min-w-0 shrink-0">
          {isMobileShell && (
            isDashboard ? (
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="flex items-center gap-2 min-w-0 text-left"
              >
                <img
                  src="/crown-logo.svg"
                  alt="Crown Pvt. Ltd."
                  className="h-8 w-8 shrink-0 rounded-xl shadow-sm"
                />
                <div className="min-w-0 leading-tight">
                  <p className="font-display text-[13px] font-bold tracking-tight text-ink truncate">
                    Crown Pvt. Ltd.
                  </p>
                  <p className="text-[9.5px] font-bold uppercase tracking-wider text-brand truncate">
                    Enterprise Suite
                  </p>
                </div>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="focus-ring inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-ink transition-colors hover:bg-canvas active:scale-95"
                aria-label="Go back"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            )
          )}
        </div>

        {/* Mobile Subpage Centered Title */}
        {isMobileShell && !isDashboard && (
          <h1 className="font-display text-[15px] font-bold text-ink truncate text-center flex-1 px-1">
            {mobileTitle}
          </h1>
        )}

        {/* Center: Search Bar (Desktop) */}
        {!isMobileShell && (
        <div className="flex flex-1 items-center justify-center min-w-0 px-2 lg:px-4">
          <div className="relative w-full max-w-xs lg:max-w-md" ref={searchRef}>
            <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2">
              <Search className="h-4 w-4 text-faint" aria-hidden />
            </div>
            <input
              ref={searchInputRef}
              type="search"
              value={searchQuery}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setSearchFocused(true)
              }}
              placeholder="Search employees, candidates, pages…"
              className="focus:ring-0 h-9 w-full pl-9 pr-14 rounded-xl border border-line bg-canvas text-sm text-ink placeholder-faint/60 focus:outline-none focus:border-brand/60 transition-all"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && searchResults[0]) {
                  goTo(searchResults[0].path)
                  setSearchQuery('')
                  setSearchFocused(false)
                }
              }}
            />
            <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded border border-line bg-surface px-1.5 py-0.5 text-[10px] font-semibold text-faint">
              Ctrl K
            </span>

            {searchFocused && searchQuery.trim() && (
              <div className="absolute left-0 right-0 mt-2 z-50 rounded-2xl border border-line bg-elevated shadow-pop overflow-hidden">
                {searchResults.length === 0 ? (
                  <p className="p-3 text-xs text-muted text-center">No matching modules or records found.</p>
                ) : (
                  <div className="max-h-72 overflow-y-auto divide-y divide-line/60">
                    {searchResults.map((res) => (
                      <button
                        key={res.id}
                        type="button"
                        onClick={() => {
                          goTo(res.path)
                          setSearchQuery('')
                          setSearchFocused(false)
                        }}
                        className="w-full px-3.5 py-2.5 text-left hover:bg-canvas transition-colors flex items-center justify-between gap-2"
                      >
                        <span className="text-xs font-semibold text-ink truncate">{res.title}</span>
                        <span className="text-[11px] text-muted shrink-0">{res.subtitle}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
        )}

        {/* Right: Mobile Contextual Actions + Desktop Role Switcher, Bell, Theme, Role Avatar */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          {isMobileShell && !isDashboard && isAttendanceRoot && canAccessPath(activeRole.id, '/hr/attendance/import') && (
            <button
              type="button"
              onClick={() => navigate('/hr/attendance/import')}
              className="focus-ring inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-ink transition-colors hover:bg-canvas"
              aria-label="Import attendance sheet"
              title="Import attendance sheet"
            >
              <CalendarPlus className="h-5 w-5" />
            </button>
          )}

          {isMobileShell && !isDashboard && (
            <button
              type="button"
              onClick={() => setMobileSearchOpen((open) => !open)}
              className="focus-ring inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-muted transition-colors hover:bg-canvas hover:text-ink"
              aria-label={mobileSearchOpen ? 'Close search' : 'Open search'}
              aria-expanded={mobileSearchOpen}
            >
              {mobileSearchOpen ? <X className="h-4 w-4" /> : <Search className="h-4 w-4" />}
            </button>
          )}

          {!isMobileShell && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPinLoginOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-canvas px-3 py-1.5 text-xs font-semibold text-ink hover:border-brand/50 hover:text-brand transition-colors cursor-pointer"
              >
                <KeyRound className="h-3.5 w-3.5 text-brand" aria-hidden />
                <span>{isAuthenticated ? 'Switch Role' : 'Sign In'}</span>
              </button>
              {isAuthenticated && (
                <button
                  type="button"
                  onClick={logout}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-danger/30 bg-danger/10 px-3 py-1.5 text-xs font-semibold text-danger hover:bg-danger/15 transition-colors cursor-pointer"
                  aria-label="Logout"
                  title="Logout"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden />
                  <span>Logout</span>
                </button>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={toggleTheme}
            className="focus-ring inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-muted transition-colors hover:bg-canvas hover:text-ink"
            aria-label="Switch theme"
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {isDark ? <Moon className="h-[18px] w-[18px]" /> : <Sun className="h-[18px] w-[18px]" />}
          </button>

          {(!isMobileShell || isDashboard) && (
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => {
                setNotifOpen((open) => !open)
                setProfileOpen(false)
              }}
              className="focus-ring relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-ink transition-colors hover:bg-canvas"
              aria-label="Notifications"
              aria-expanded={notifOpen}
            >
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute right-0.5 top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-danger px-1 text-[9px] font-bold text-white ring-2 ring-surface">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div
                role="dialog"
                aria-label="Notifications"
                className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] z-50 rounded-2xl border border-line bg-elevated shadow-pop overflow-hidden animate-scale-in"
              >
                <div className="flex items-center justify-between border-b border-line bg-canvas/60 px-4 py-3">
                  <span className="text-xs font-bold text-ink">Notifications ({unreadCount} unread)</span>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="text-[11px] font-semibold text-brand hover:underline"
                    >
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="max-h-72 overflow-y-auto divide-y divide-line/60">
                  {notifications.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        markNotificationRead(item.id)
                        setNotifOpen(false)
                        if (
                          item.path &&
                          (!isAuthenticated || canAccessPath(activeRole.id, item.path)) &&
                          isModuleVisible(item.path)
                        ) {
                          navigate(item.path)
                        }
                      }}
                      className={`w-full px-4 py-3 text-left transition-colors hover:bg-canvas ${
                        item.read ? 'opacity-70' : 'bg-brand-soft/25'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-ink">{item.title}</span>
                        <span className="text-[10px] text-faint shrink-0">{item.time}</span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-muted">{item.body}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
          )}

        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => {
              setProfileOpen((open) => !open)
              setNotifOpen(false)
            }}
            className="focus-ring inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted transition-transform hover:scale-105"
            aria-label={isAuthenticated ? `${activeRole.name} profile` : 'Sign in to view profile'}
            aria-expanded={profileOpen}
            aria-haspopup="dialog"
            title={isAuthenticated ? `${activeRole.name} · ${activeRole.userName}` : 'Not Signed In'}
          >
            {isAuthenticated ? (
              <Avatar name={activeRole.userName} label={activeRole.avatarCode} size="sm" />
            ) : (
              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-line bg-canvas text-muted">
                <User className="h-4 w-4" aria-hidden />
              </span>
            )}
          </button>

          {profileOpen && !isMobileShell && (
            <div
              role="dialog"
              aria-label="Employee profile and role details"
              className="absolute right-0 mt-2 w-[25rem] max-w-[calc(100vw-1.5rem)] z-50 rounded-2xl border border-line bg-elevated shadow-pop overflow-hidden animate-scale-in"
            >
              {profileInnerContent}

              <div className="max-h-[calc(100vh-20rem)] overflow-y-auto p-4">
                {profileTabBody}
              </div>

              <div className="border-t border-line bg-canvas/40 px-3 py-2 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false)
                    setPinLoginOpen(true)
                  }}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-semibold text-ink transition-colors hover:bg-surface cursor-pointer"
                >
                  <KeyRound className="h-3.5 w-3.5 text-brand" aria-hidden />
                  <span>{isAuthenticated ? 'Switch' : 'Sign In'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => goTo('/settings')}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-semibold text-ink transition-colors hover:bg-surface cursor-pointer"
                >
                  <Settings className="h-3.5 w-3.5 text-muted" aria-hidden />
                  <span>Settings</span>
                </button>
                {isAuthenticated && (
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false)
                      logout()
                    }}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-semibold text-danger transition-colors hover:bg-danger/10 cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" aria-hidden />
                    <span>Logout</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
      </div>

      {/* Mobile Profile & Switch Role Bottom Sheet */}
      {isMobileShell && (
        <Modal
          open={profileOpen}
          onClose={() => setProfileOpen(false)}
          title="My Profile"
          size="md"
          footer={
            <div className="flex w-full items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false)
                  setPinLoginOpen(true)
                }}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-line bg-surface px-2.5 py-2 text-xs font-semibold text-ink hover:bg-canvas cursor-pointer"
              >
                <KeyRound className="h-3.5 w-3.5 text-brand" />
                <span>{isAuthenticated ? 'Switch' : 'Sign In'}</span>
              </button>
              <button
                type="button"
                onClick={() => goTo('/settings')}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-line bg-surface px-2.5 py-2 text-xs font-semibold text-ink hover:bg-canvas cursor-pointer"
              >
                <Settings className="h-3.5 w-3.5 text-muted" />
                <span>Settings</span>
              </button>
              {isAuthenticated && (
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false)
                    logout()
                  }}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-danger/30 bg-danger/10 px-2.5 py-2 text-xs font-semibold text-danger hover:bg-danger/15 cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Logout</span>
                </button>
              )}
            </div>
          }
        >
          <div className="-mx-5 -mt-5">
            {profileInnerContent}
            <div className="p-4">{profileTabBody}</div>
          </div>
        </Modal>
      )}

      {/* Mobile Expandable Search Bar */}
      {isMobileShell && mobileSearchOpen && (
        <div className="border-t border-line bg-surface px-3 py-2.5 animate-fade-in">
          <div className="relative">
            <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2">
              <Search className="h-4 w-4 text-faint" aria-hidden />
            </div>
            <input
              type="search"
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search employees, candidates, pages…"
              className="focus:ring-0 h-9 w-full pl-9 pr-4 rounded-xl border border-line bg-canvas text-sm text-ink placeholder-faint/60 focus:outline-none focus:border-brand/60 transition-all"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && searchResults[0]) {
                  goTo(searchResults[0].path)
                  setSearchQuery('')
                  setMobileSearchOpen(false)
                }
                if (e.key === 'Escape') {
                  setMobileSearchOpen(false)
                }
              }}
            />
          </div>
          {searchQuery.trim() && (
            <div className="mt-2 rounded-xl border border-line bg-elevated divide-y divide-line/60 max-h-52 overflow-y-auto">
              {searchResults.length === 0 ? (
                <p className="p-2.5 text-xs text-muted text-center">No matches found.</p>
              ) : (
                searchResults.map((res) => (
                  <button
                    key={res.id}
                    type="button"
                    onClick={() => {
                      goTo(res.path)
                      setSearchQuery('')
                      setMobileSearchOpen(false)
                    }}
                    className="w-full px-3 py-2 text-left flex items-center justify-between gap-2 hover:bg-canvas"
                  >
                    <span className="text-xs font-semibold text-ink truncate">{res.title}</span>
                    <span className="text-[11px] text-muted shrink-0">{res.subtitle}</span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>
      )}
    </header>
  )
}
