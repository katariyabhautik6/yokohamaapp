import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  Bell,
  Building2,
  CalendarClock,
  CalendarDays,
  CalendarPlus,
  CheckCircle2,
  ChevronLeft,
  FileText,
  HandCoins,
  KeyRound,
  Landmark,
  LogOut,
  MapPin,
  Menu,
  MessageSquare,
  Monitor,
  Moon,
  QrCode,
  Search,
  Settings,
  Shield,
  ShieldCheck,
  Sparkles,
  Sun,
  User,
  UserCog,
  Wallet,
  X,
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { navItems } from '../../data/navigation'
import { canAccessPath, PROJECT_ROLES, type RoleId } from '../../data/roles'
import { getRoleVisualMeta } from '../../lib/roleMeta'
import { LANGUAGE_LABELS } from '../../lib/i18n'
import { readJson } from '../../lib/storage'
import type { Candidate, Employee } from '../../types'
import { Avatar } from '../ui/Avatar'
import { Badge } from '../ui/Badge'
import { Modal } from '../ui/Modal'
import { Select } from '../ui/Select'

type ProfileTab = 'overview' | 'roles' | 'salary' | 'attendance' | 'support'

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
  return prefixMatch?.label ?? 'Yokohama HR'
}

const formatINR = (amount: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)

export function TopNav() {
  const {
    toggleSidebar,
    isMobileShell,
    theme,
    setTheme,
    toggleTheme,
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
    activeRole,
    setActiveRoleId,
    setPinLoginOpen,
    logout,
    language,
    setLanguage,
    notify,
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
      const target = event.target as Node
      if (profileRef.current && !profileRef.current.contains(target)) {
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
      .filter((item) => canAccessPath(activeRole.id, item.path))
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

    if (canAccessPath(activeRole.id, '/hr/employees')) {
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

    if (canAccessPath(activeRole.id, '/recruitment/candidates')) {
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
  }, [searchQuery, activeRole.id])

  const handleSelectRole = (roleId: RoleId) => {
    const selected = PROJECT_ROLES.find((role) => role.id === roleId)
    setActiveRoleId(roleId)
    if (!canAccessPath(roleId, location.pathname)) {
      navigate('/dashboard')
    }
    if (selected) {
      notify({
        tone: 'info',
        title: `Viewing as ${selected.name}`,
        description: `${selected.userName} (${selected.profile.employeeCode}) · ${selected.profile.workSite}`,
      })
    }
  }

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

  const profileInnerContent = (
    <>
      {/* Flagship Yokohama Executive Staff Pass (Deep Navy + Brand Orange Glow, zero clipping) */}
      <div className="p-3.5 sm:p-4 space-y-3 border-b border-line bg-canvas/50">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#141F2E] via-[#1B2C40] to-[#0E1622] text-white p-4 shadow-pop border border-white/10">
          {/* Decorative Corner Coral Shimmer + Top Accent Bar */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#F26522] via-[#FF8A4C] to-[#F26522]" />
          <div
            className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full opacity-35"
            style={{ background: 'radial-gradient(circle, #F26522 0%, transparent 70%)' }}
          />

          {/* Top Pass Crest */}
          <div className="relative flex items-center justify-between gap-2 pb-3 border-b border-white/10">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#F26522] text-[11px] font-black text-white shadow-sm">
                Y
              </span>
              <div className="leading-none">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#FF8A4C]">
                  Yokohama HRM
                </p>
                <p className="text-[9px] text-white/60 tracking-wider uppercase mt-0.5">
                  Verified Staff Pass
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                {activeRole.profile.employmentStatus === 'active' ? 'On Duty' : activeRole.profile.employmentStatus}
              </span>
              <button
                type="button"
                onClick={() => goTo('/settings')}
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-white/10 text-white/80 hover:bg-white/20 hover:text-white transition-colors"
                aria-label="Settings"
              >
                <Settings className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Center Identity Hero */}
          <div className="relative mt-3 flex items-center gap-3.5">
            <div className="relative shrink-0 rounded-full p-0.5 bg-gradient-to-tr from-[#F26522] to-[#FF9B66]">
              <Avatar name={activeRole.userName} label={activeRole.avatarCode} size="lg" />
              <span className="absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#141F2E] text-emerald-400 ring-2 ring-[#141F2E]">
                <ShieldCheck className="h-3.5 w-3.5" />
              </span>
            </div>
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <p className="font-display text-lg font-bold text-white leading-tight">
                  {activeRole.userName}
                </p>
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
              <p className="text-[11px] text-white/75 leading-snug">
                {activeRole.profile.designation}
              </p>
            </div>
          </div>

          {/* Luminous Frosted 3-Metric Bar */}
          <div className="relative mt-3.5 grid grid-cols-3 gap-2 rounded-xl bg-white/[0.07] border border-white/10 p-2 text-center">
            <div>
              <span className="block text-[9.5px] uppercase tracking-wider text-white/55">Attendance</span>
              <span className="font-display text-sm font-bold text-emerald-300 tabular-nums">
                {activeRole.attendance.recordedPercent}%
              </span>
            </div>
            <div className="border-x border-white/10">
              <span className="block text-[9.5px] uppercase tracking-wider text-white/55">Net Pay</span>
              <span className="font-display text-sm font-bold text-[#FF9B66] tabular-nums">
                {formatINR(activeRole.salary.netPayable)}
              </span>
            </div>
            <div>
              <span className="block text-[9.5px] uppercase tracking-wider text-white/55">Bank KYC</span>
              <span className="font-display text-sm font-bold text-white">
                {activeRole.bank.status}
              </span>
            </div>
          </div>

          {/* Verified ID Strip Footer */}
          <div className="relative mt-2.5 flex items-center justify-between gap-2 text-[10px] text-white/65">
            <span className="truncate">Site: {activeRole.profile.workSite}</span>
            <span className="inline-flex items-center gap-1 shrink-0 font-mono text-white/80">
              <QrCode className="h-3 w-3 text-[#FF9B66]" />
              <span>{activeRole.profile.joiningDate}</span>
            </span>
          </div>
        </div>

        {/* 1-Tap Quick Action Dock right below ID Card */}
        <div className="grid grid-cols-4 gap-2">
          {[
            { label: 'Payslip', icon: FileText, tone: 'bg-brand-soft text-brand', onClick: () => goTo('/hr/payslips') },
            { label: 'Bank KYC', icon: Landmark, tone: 'bg-sage-soft text-sage', onClick: () => goTo('/support/bank-details') },
            { label: 'Shift Log', icon: CalendarClock, tone: 'bg-sky-soft text-sky', onClick: () => goTo('/hr/attendance') },
            { label: 'PIN Login', icon: KeyRound, tone: 'bg-gold-soft text-gold', onClick: () => { setProfileOpen(false); setPinLoginOpen(true) } },
          ].map((btn) => {
            const Icon = btn.icon
            return (
              <button
                key={btn.label}
                type="button"
                onClick={btn.onClick}
                className="tap-press flex flex-col items-center gap-1 rounded-xl border border-line bg-surface py-2 px-1 hover:border-brand/40 transition-colors"
              >
                <span className={`flex h-7 w-7 items-center justify-center rounded-lg ${btn.tone}`}>
                  <Icon className="h-3.5 w-3.5" />
                </span>
                <span className="text-[10px] font-semibold text-ink">{btn.label}</span>
              </button>
            )
          })}
        </div>

        {/* Clean 5-Tab Bar */}
        <div className="grid grid-cols-5 gap-1 rounded-xl border border-line bg-surface p-1">
          {(
            [
              { id: 'overview', label: 'Details', icon: User },
              { id: 'roles', label: 'Roles', icon: UserCog },
              { id: 'salary', label: 'Salary', icon: Wallet },
              { id: 'attendance', label: 'Attend.', icon: CalendarClock },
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
                className={`inline-flex flex-col items-center justify-center gap-0.5 rounded-lg px-1 py-1.5 text-[10px] font-semibold transition-colors ${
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
    </>
  )

  return (
    <header className="sticky top-0 z-20 shrink-0 border-b border-line bg-surface pt-safe">
      <div className={`flex items-center justify-between gap-2 ${isMobileShell ? 'h-14 px-3' : 'h-16 sm:gap-3 px-4 sm:px-6'}`}>
        {/* Left: Mobile Brand / Back Header vs Desktop Sidebar Toggle */}
        <div className="flex items-center gap-2 min-w-0 shrink-0">
          {!isMobileShell && (
            <button
              type="button"
              onClick={toggleSidebar}
              className="focus-ring inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-canvas hover:text-ink"
              aria-label="Toggle sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>
          )}

          {isMobileShell && (
            isDashboard ? (
              <div className="flex items-center gap-2 min-w-0">
                <button
                  type="button"
                  onClick={() => navigate('/menu')}
                  className="focus-ring inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-ink transition-colors hover:bg-canvas"
                  aria-label="Open menu"
                >
                  <Menu className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/dashboard')}
                  className="flex items-center gap-2 min-w-0 text-left"
                >
                  <img
                    src="/yokohama-logo.svg"
                    alt="Yokohama"
                    className="h-8 w-8 shrink-0 rounded-xl shadow-sm"
                  />
                  <div className="min-w-0 leading-tight">
                    <p className="font-display text-[13px] font-bold tracking-tight text-ink truncate">
                      YOKOHAMA HR
                    </p>
                    <p className="text-[10px] font-medium text-muted truncate">
                      Management System
                    </p>
                  </div>
                </button>
              </div>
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
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
            <label htmlFor="topnav-view-as" className="hidden sm:inline text-xs font-medium text-muted whitespace-nowrap">
              View as
            </label>
            <Select
              id="topnav-view-as"
              value={activeRole.id}
              onChange={(e) => handleSelectRole(e.target.value as RoleId)}
              className="h-9 w-[6.75rem] sm:w-[10.5rem] lg:w-[11.5rem] px-2.5 text-xs sm:text-sm font-medium"
              aria-label="View as role"
              options={PROJECT_ROLES.map((role) => ({
                value: role.id,
                label: role.name,
              }))}
            />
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
                        if (item.path && canAccessPath(activeRole.id, item.path)) {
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
            aria-label={`${activeRole.name} profile, salary and role`}
            aria-expanded={profileOpen}
            aria-haspopup="dialog"
            title={`${activeRole.name} · ${activeRole.userName}`}
          >
            <Avatar name={activeRole.userName} label={activeRole.avatarCode} size="sm" />
          </button>

          {profileOpen && !isMobileShell && (
            <div
              role="dialog"
              aria-label="Employee profile, salary and role details"
              className="absolute right-0 mt-2 w-[26rem] max-w-[calc(100vw-1.5rem)] z-50 rounded-2xl border border-line bg-elevated shadow-pop overflow-hidden animate-scale-in"
            >
              {profileInnerContent}

              {/* Scrollable Tab Body */}
              <div className="max-h-[calc(100vh-24rem)] overflow-y-auto p-4 space-y-4">
                {activeTab === 'roles' && (
                  <div className="space-y-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-faint">
                      Switch Workspace Role
                    </p>
                    <div className="grid grid-cols-1 gap-2">
                      {PROJECT_ROLES.map((role) => {
                        const meta = getRoleVisualMeta(role.id)
                        const RoleIcon = meta.icon
                        const isSelected = role.id === activeRole.id
                        return (
                          <button
                            key={role.id}
                            type="button"
                            onClick={() => handleSelectRole(role.id)}
                            className={`tap-press flex items-center gap-3 rounded-xl border p-2.5 text-left transition-all ${
                              isSelected
                                ? 'border-brand bg-brand-soft/60 shadow-sm'
                                : 'border-line bg-surface hover:border-brand/40'
                            }`}
                          >
                            <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${isSelected ? 'bg-brand text-white' : `${meta.badgeBg} ${meta.badgeText}`}`}>
                              <RoleIcon className="h-4 w-4" aria-hidden />
                            </span>
                            <div className="min-w-0 flex-1">
                              <p className={`text-xs font-bold ${isSelected ? 'text-brand' : 'text-ink'}`}>{role.name}</p>
                              <p className="text-[11px] text-muted">{role.userName} · {role.profile.employeeCode}</p>
                            </div>
                            {isSelected && <CheckCircle2 className="h-4 w-4 shrink-0 text-brand" />}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}

                {activeTab === 'overview' && (
                  <>
                    {/* Concise Role Scope */}
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-faint">
                          <Shield className="h-3.5 w-3.5 text-brand" aria-hidden />
                          Role ({activeRole.name})
                        </span>
                        <span className="text-[11px] font-medium text-muted truncate">
                          {activeRole.department}
                        </span>
                      </div>
                      <ul className="space-y-1">
                        {activeRole.responsibilities.map((item) => (
                          <li key={item} className="flex items-start gap-2 text-xs leading-relaxed text-ink">
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sage" aria-hidden />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Complete Employee Profile Fields */}
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-faint mb-2">
                        Employee Profile
                      </p>
                      <div className="grid grid-cols-2 gap-2 text-[11px]">
                        <div className="rounded-xl border border-line bg-canvas/50 px-2.5 py-2">
                          <span className="flex items-center gap-1 text-faint">
                            <Building2 className="h-3 w-3" aria-hidden /> Company
                          </span>
                          <p className="mt-0.5 font-semibold text-ink truncate">{activeRole.profile.company}</p>
                        </div>
                        <div className="rounded-xl border border-line bg-canvas/50 px-2.5 py-2">
                          <span className="flex items-center gap-1 text-faint">
                            <MapPin className="h-3 w-3" aria-hidden /> Work Site
                          </span>
                          <p className="mt-0.5 font-semibold text-ink truncate">{activeRole.profile.workSite}</p>
                        </div>
                        <div className="rounded-xl border border-line bg-canvas/50 px-2.5 py-2">
                          <span className="flex items-center gap-1 text-faint">
                            <CalendarDays className="h-3 w-3" aria-hidden /> Joining Date
                          </span>
                          <p className="mt-0.5 font-semibold text-ink">{activeRole.profile.joiningDate}</p>
                        </div>
                        <div className="rounded-xl border border-line bg-canvas/50 px-2.5 py-2">
                          <span className="text-faint block">Reporting Manager</span>
                          <p className="mt-0.5 font-semibold text-ink truncate">{activeRole.profile.supervisor}</p>
                        </div>
                        <div className="rounded-xl border border-line bg-canvas/50 px-2.5 py-2">
                          <span className="text-faint block">DOB · Gender</span>
                          <p className="mt-0.5 font-semibold text-ink truncate">
                            {activeRole.profile.dateOfBirth} · {activeRole.profile.gender}
                          </p>
                        </div>
                        <div className="rounded-xl border border-line bg-canvas/50 px-2.5 py-2">
                          <span className="text-faint block">Qualification</span>
                          <p className="mt-0.5 font-semibold text-ink truncate">{activeRole.profile.qualification}</p>
                        </div>
                        <div className="rounded-xl border border-line bg-canvas/50 px-2.5 py-2">
                          <span className="text-faint block">Alternate Mobile</span>
                          <p className="mt-0.5 font-semibold text-ink truncate">{activeRole.profile.alternateMobile}</p>
                        </div>
                        <div className="rounded-xl border border-line bg-canvas/50 px-2.5 py-2">
                          <span className="text-faint block">Email</span>
                          <p className="mt-0.5 font-semibold text-ink truncate">{activeRole.userEmail}</p>
                        </div>
                        <div className="col-span-2 rounded-xl border border-line bg-canvas/50 px-2.5 py-2">
                          <span className="text-faint block">Location & Address</span>
                          <p className="mt-0.5 font-semibold text-ink">
                            {activeRole.profile.address}, {activeRole.profile.city}, {activeRole.profile.state}
                          </p>
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {activeTab === 'salary' && (
                  <>
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold text-ink">{activeRole.salary.structureName}</p>
                        <p className="text-[11px] text-muted">Cycle: {activeRole.salary.payCycle}</p>
                      </div>
                      <Badge
                        tone={
                          activeRole.salary.paymentStatus === 'Processed'
                            ? 'sage'
                            : activeRole.salary.paymentStatus === 'In Progress'
                              ? 'sky'
                              : 'gold'
                        }
                        dot
                      >
                        {activeRole.salary.paymentStatus}
                      </Badge>
                    </div>

                    <div className="rounded-xl border border-line bg-canvas/50 p-3 flex items-baseline justify-between">
                      <div>
                        <p className="text-[11px] text-muted">Net Monthly Payable</p>
                        <p className="font-display text-xl font-bold text-ink">
                          {formatINR(activeRole.salary.netPayable)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-[11px] text-muted">Per-Day Wage</p>
                        <p className="text-xs font-semibold text-ink">
                          {formatINR(activeRole.salary.perDayWage)}/day
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div className="rounded-xl border border-line bg-surface p-3 space-y-1.5">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-sage">Earnings</p>
                        <div className="flex justify-between">
                          <span className="text-muted">Basic</span>
                          <span className="font-medium text-ink">{formatINR(activeRole.salary.basicSalary)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted">HRA</span>
                          <span className="font-medium text-ink">{formatINR(activeRole.salary.hra)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted">Conveyance</span>
                          <span className="font-medium text-ink">{formatINR(activeRole.salary.conveyance)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted">Special</span>
                          <span className="font-medium text-ink">{formatINR(activeRole.salary.specialAllowance)}</span>
                        </div>
                        <div className="flex justify-between border-t border-line/70 pt-1.5 font-semibold">
                          <span className="text-ink">Gross</span>
                          <span className="text-sage">{formatINR(activeRole.salary.monthlyGross)}</span>
                        </div>
                      </div>

                      <div className="rounded-xl border border-line bg-surface p-3 space-y-1.5">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-danger">Deductions</p>
                        <div className="flex justify-between">
                          <span className="text-muted">PF</span>
                          <span className="font-medium text-ink">{formatINR(activeRole.salary.pfDeduction)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted">Ration</span>
                          <span className="font-medium text-ink">{formatINR(activeRole.salary.rationDeduction)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted">Advance</span>
                          <span className="font-medium text-ink">{formatINR(activeRole.salary.advanceDeduction)}</span>
                        </div>
                        <div className="flex justify-between border-t border-line/70 pt-1.5 font-semibold">
                          <span className="text-ink">Total</span>
                          <span className="text-danger">-{formatINR(activeRole.salary.totalDeductions)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => goTo('/hr/payslips')}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-line bg-surface px-3 py-2 text-xs font-semibold text-ink hover:bg-canvas"
                      >
                        <FileText className="h-3.5 w-3.5 text-brand" aria-hidden />
                        <span>View Payslips</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => goTo('/hr/salary-status')}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-line bg-surface px-3 py-2 text-xs font-semibold text-ink hover:bg-canvas"
                      >
                        <Wallet className="h-3.5 w-3.5 text-brand" aria-hidden />
                        <span>Salary Status</span>
                      </button>
                    </div>
                  </>
                )}

                {activeTab === 'attendance' && (
                  <>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs font-semibold text-ink">Monthly Attendance</p>
                        <p className="text-[11px] text-muted">Period: {activeRole.attendance.month}</p>
                      </div>
                      <Badge tone="sage" dot>
                        {activeRole.attendance.recordedPercent}% Recorded
                      </Badge>
                    </div>

                    <div className="rounded-xl border border-line bg-canvas/50 p-3 space-y-2">
                      <div className="flex justify-between text-xs">
                        <span className="text-muted">Attendance Rate</span>
                        <span className="font-semibold text-sage">{activeRole.attendance.recordedPercent}%</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-line/60">
                        <div
                          className="h-full rounded-full bg-sage transition-all duration-300"
                          style={{ width: `${activeRole.attendance.recordedPercent}%` }}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="rounded-xl border border-line bg-surface p-2.5">
                        <span className="text-faint block text-[11px]">Working Days</span>
                        <span className="font-display text-base font-bold text-ink">
                          {activeRole.attendance.workingDays}
                        </span>
                      </div>
                      <div className="rounded-xl border border-line bg-surface p-2.5">
                        <span className="text-faint block text-[11px]">Present Days</span>
                        <span className="font-display text-base font-bold text-sage">
                          {activeRole.attendance.presentDays}
                        </span>
                      </div>
                      <div className="rounded-xl border border-line bg-surface p-2.5">
                        <span className="text-faint block text-[11px]">Absent / Half-Day</span>
                        <span className="font-display text-base font-bold text-ink">
                          {activeRole.attendance.absentDays} / {activeRole.attendance.halfDays}
                        </span>
                      </div>
                      <div className="rounded-xl border border-line bg-surface p-2.5">
                        <span className="text-faint block text-[11px]">On Leave</span>
                        <span className="font-display text-base font-bold text-plum">
                          {activeRole.attendance.leaveDays}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => goTo('/hr/attendance')}
                      className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-line bg-surface px-3 py-2 text-xs font-semibold text-ink hover:bg-canvas"
                    >
                      <CalendarClock className="h-3.5 w-3.5 text-brand" aria-hidden />
                      <span>Open Attendance Module</span>
                    </button>
                  </>
                )}

                {activeTab === 'support' && (
                  <>
                    {/* Bank Account */}
                    <div className="rounded-xl border border-line bg-canvas/50 p-3 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-faint">
                          <Landmark className="h-3.5 w-3.5 text-brand" aria-hidden />
                          Bank Account
                        </span>
                        <Badge
                          tone={
                            activeRole.bank.status === 'Verified'
                              ? 'sage'
                              : activeRole.bank.status === 'Pending'
                                ? 'gold'
                                : 'danger'
                          }
                          dot
                        >
                          {activeRole.bank.status}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <span className="text-faint block text-[11px]">Bank & Branch</span>
                          <span className="font-semibold text-ink">
                            {activeRole.bank.bankName} · {activeRole.bank.branchName}
                          </span>
                        </div>
                        <div>
                          <span className="text-faint block text-[11px]">Account ({activeRole.bank.accountType})</span>
                          <span className="font-semibold text-ink">{activeRole.bank.accountNumberMasked}</span>
                        </div>
                        <div className="col-span-2">
                          <span className="text-faint text-[11px]">IFSC Code: </span>
                          <span className="font-semibold text-ink">{activeRole.bank.ifscCode}</span>
                        </div>
                      </div>
                    </div>

                    {/* Advance Salary */}
                    <div className="rounded-xl border border-line bg-canvas/50 p-3 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-faint">
                          <HandCoins className="h-3.5 w-3.5 text-brand" aria-hidden />
                          Advance Salary
                        </span>
                        <Badge tone={activeRole.advance.remainingBalance > 0 ? 'gold' : 'sage'}>
                          {activeRole.advance.status}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-xs">
                        <div>
                          <span className="text-faint block text-[11px]">Balance</span>
                          <span className="font-semibold text-ink">
                            {formatINR(activeRole.advance.remainingBalance)}
                          </span>
                        </div>
                        <div>
                          <span className="text-faint block text-[11px]">Monthly Ded.</span>
                          <span className="font-semibold text-ink">
                            {formatINR(activeRole.advance.monthlyRecovery)}
                          </span>
                        </div>
                        <div>
                          <span className="text-faint block text-[11px]">Recovered</span>
                          <span className="font-semibold text-sage">
                            {formatINR(activeRole.advance.totalRecovered)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Employee Queries */}
                    <div className="rounded-xl border border-line bg-canvas/50 p-3 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-faint">
                          <MessageSquare className="h-3.5 w-3.5 text-brand" aria-hidden />
                          Employee Queries
                        </span>
                        <span className="text-[11px] font-medium text-muted">
                          Open: <strong className="text-ink">{activeRole.queries.openCount}</strong> · Resolved:{' '}
                          <strong className="text-sage">{activeRole.queries.resolvedCount}</strong>
                        </span>
                      </div>
                      <p className="text-xs text-ink truncate">Latest: {activeRole.queries.lastSubject}</p>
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

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => { setProfileOpen(false); setPinLoginOpen(true) }}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-line bg-surface px-3 py-2 text-xs font-semibold text-ink hover:border-brand/50"
                      >
                        <KeyRound className="h-3.5 w-3.5 text-brand" />
                        <span>ID &amp; PIN Login</span>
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

                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => goTo('/support/bank-details')}
                        className="rounded-xl border border-line bg-surface px-2 py-2 text-[11px] font-semibold text-ink hover:bg-canvas"
                      >
                        Bank Details
                      </button>
                      <button
                        type="button"
                        onClick={() => goTo('/support/advance-salary')}
                        className="rounded-xl border border-line bg-surface px-2 py-2 text-[11px] font-semibold text-ink hover:bg-canvas"
                      >
                        Advances
                      </button>
                      <button
                        type="button"
                        onClick={() => goTo('/support/queries')}
                        className="rounded-xl border border-line bg-surface px-2 py-2 text-[11px] font-semibold text-ink hover:bg-canvas"
                      >
                        Queries
                      </button>
                    </div>
                  </>
                )}
              </div>

              {/* Footer Links */}
              <div className="border-t border-line bg-canvas/40 px-3 py-2 flex items-center justify-between gap-2">
                {canAccessPath(activeRole.id, '/hr/employees') && (
                  <button
                    type="button"
                    onClick={() => goTo('/hr/employees')}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-semibold text-ink transition-colors hover:bg-surface"
                  >
                    <User className="h-3.5 w-3.5 text-brand" aria-hidden />
                    <span>Employees</span>
                  </button>
                )}
                {canAccessPath(activeRole.id, '/admin/roles') && (
                  <button
                    type="button"
                    onClick={() => goTo('/admin/roles')}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-semibold text-ink transition-colors hover:bg-surface"
                  >
                    <UserCog className="h-3.5 w-3.5 text-brand" aria-hidden />
                    <span>All Roles</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => goTo('/settings')}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-semibold text-ink transition-colors hover:bg-surface"
                >
                  <Settings className="h-3.5 w-3.5 text-muted" aria-hidden />
                  <span>Settings</span>
                </button>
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
          title="Digital Staff Pass"
          size="md"
          footer={
            <div className="flex w-full items-center gap-2">
              {canAccessPath(activeRole.id, '/hr/employees') && (
                <button
                  type="button"
                  onClick={() => goTo('/hr/employees')}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-line bg-surface px-2.5 py-2 text-xs font-semibold text-ink hover:bg-canvas"
                >
                  <User className="h-3.5 w-3.5 text-brand" />
                  <span>Employees</span>
                </button>
              )}
              {canAccessPath(activeRole.id, '/admin/roles') && (
                <button
                  type="button"
                  onClick={() => goTo('/admin/roles')}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-line bg-surface px-2.5 py-2 text-xs font-semibold text-ink hover:bg-canvas"
                >
                  <UserCog className="h-3.5 w-3.5 text-brand" />
                  <span>All Roles</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => goTo('/settings')}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-line bg-surface px-2.5 py-2 text-xs font-semibold text-ink hover:bg-canvas"
              >
                <Settings className="h-3.5 w-3.5 text-muted" />
                <span>Settings</span>
              </button>
            </div>
          }
        >
          <div className="-mx-5 -mt-5">
            {profileInnerContent}
            <div className="p-4 space-y-4">
              {activeTab === 'roles' && (
                <div className="space-y-2.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-faint">
                    Choose Active Role View
                  </p>
                  <div className="grid grid-cols-1 gap-2">
                    {PROJECT_ROLES.map((role) => {
                      const meta = getRoleVisualMeta(role.id)
                      const RoleIcon = meta.icon
                      const isSelected = role.id === activeRole.id
                      return (
                        <button
                          key={role.id}
                          type="button"
                          onClick={() => handleSelectRole(role.id)}
                          className={`tap-press flex items-center gap-3 rounded-2xl border p-3 text-left transition-all ${
                            isSelected
                              ? 'border-brand bg-brand-soft/60 shadow-sm'
                              : 'border-line bg-surface hover:border-brand/40'
                          }`}
                        >
                          <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${isSelected ? 'bg-brand text-white' : `${meta.badgeBg} ${meta.badgeText}`}`}>
                            <RoleIcon className="h-5 w-5" aria-hidden />
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className={`text-sm font-bold ${isSelected ? 'text-brand' : 'text-ink'}`}>{role.name}</p>
                            <p className="text-xs text-muted">{role.userName} · {role.profile.employeeCode}</p>
                            <p className="text-[11px] text-faint">{role.profile.workSite}</p>
                          </div>
                          {isSelected && <CheckCircle2 className="h-4 w-4 shrink-0 text-brand" />}
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}

              {activeTab === 'overview' && (
                <div className="space-y-3">
                  <div className="rounded-2xl border border-line bg-surface divide-y divide-line/60 text-xs">
                    {[
                      { label: 'Company', value: activeRole.profile.company },
                      { label: 'Work Site', value: activeRole.profile.workSite },
                      { label: 'Department', value: activeRole.department },
                      { label: 'Reporting Manager', value: activeRole.profile.supervisor },
                      { label: 'Mobile', value: activeRole.profile.mobile },
                      { label: 'Joining Date', value: activeRole.profile.joiningDate },
                      { label: 'Qualification', value: activeRole.profile.qualification },
                      { label: 'Location', value: `${activeRole.profile.city}, ${activeRole.profile.state}` },
                    ].map((row) => (
                      <div key={row.label} className="px-3.5 py-2.5 flex items-start justify-between gap-3">
                        <span className="text-muted shrink-0">{row.label}</span>
                        <span className="font-semibold text-ink text-right">{row.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'salary' && (
                <div className="space-y-3">
                  <div className="rounded-xl border border-line bg-canvas/50 p-3 flex items-baseline justify-between">
                    <div>
                      <p className="text-[11px] text-muted">Net Monthly Payable</p>
                      <p className="font-display text-xl font-bold text-ink">{formatINR(activeRole.salary.netPayable)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[11px] text-muted">Per-Day Wage</p>
                      <p className="text-xs font-semibold text-ink">{formatINR(activeRole.salary.perDayWage)}/day</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button type="button" onClick={() => goTo('/hr/payslips')} className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-line bg-surface px-3 py-2 text-xs font-semibold text-ink hover:bg-canvas">
                      <FileText className="h-3.5 w-3.5 text-brand" /> View Payslips
                    </button>
                    <button type="button" onClick={() => goTo('/hr/salary-status')} className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-line bg-surface px-3 py-2 text-xs font-semibold text-ink hover:bg-canvas">
                      <Wallet className="h-3.5 w-3.5 text-brand" /> Salary Status
                    </button>
                  </div>
                </div>
              )}

              {activeTab === 'attendance' && (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="rounded-xl border border-line bg-surface p-2.5">
                      <span className="text-faint block text-[11px]">Present Days</span>
                      <span className="font-display text-base font-bold text-sage">{activeRole.attendance.presentDays}/{activeRole.attendance.workingDays}</span>
                    </div>
                    <div className="rounded-xl border border-line bg-surface p-2.5">
                      <span className="text-faint block text-[11px]">On Leave / Absent</span>
                      <span className="font-display text-base font-bold text-ink">{activeRole.attendance.leaveDays} / {activeRole.attendance.absentDays}</span>
                    </div>
                  </div>
                  <button type="button" onClick={() => goTo('/hr/attendance')} className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-line bg-surface px-3 py-2 text-xs font-semibold text-ink hover:bg-canvas">
                    <CalendarClock className="h-3.5 w-3.5 text-brand" /> Open Attendance Module
                  </button>
                </div>
              )}

              {activeTab === 'support' && (
                <div className="space-y-3.5">
                  <div className="rounded-xl border border-line bg-canvas/50 p-3 text-xs space-y-1">
                    <div className="flex justify-between">
                      <span className="font-semibold text-ink">{activeRole.bank.bankName}</span>
                      <Badge tone={activeRole.bank.status === 'Verified' ? 'sage' : 'gold'} dot>{activeRole.bank.status}</Badge>
                    </div>
                    <p className="text-muted">{activeRole.bank.accountNumberMasked} · {activeRole.bank.ifscCode}</p>
                  </div>

                  {/* Appearance & Language */}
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

                  {/* PIN Login & Logout */}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => { setProfileOpen(false); setPinLoginOpen(true) }}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-line bg-surface px-3 py-2 text-xs font-semibold text-ink hover:border-brand/50"
                    >
                      <KeyRound className="h-3.5 w-3.5 text-brand" />
                      <span>ID &amp; PIN Login</span>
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

                  <div className="grid grid-cols-3 gap-2">
                    <button type="button" onClick={() => goTo('/support/bank-details')} className="rounded-xl border border-line bg-surface px-2 py-2 text-[11px] font-semibold text-ink hover:bg-canvas">Bank</button>
                    <button type="button" onClick={() => goTo('/support/advance-salary')} className="rounded-xl border border-line bg-surface px-2 py-2 text-[11px] font-semibold text-ink hover:bg-canvas">Advances</button>
                    <button type="button" onClick={() => goTo('/support/queries')} className="rounded-xl border border-line bg-surface px-2 py-2 text-[11px] font-semibold text-ink hover:bg-canvas">Queries</button>
                  </div>
                </div>
              )}
            </div>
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
