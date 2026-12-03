import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Bell,
  Building2,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  FileText,
  HandCoins,
  Landmark,
  MapPin,
  Menu,
  MessageSquare,
  Moon,
  Phone,
  Search,
  Settings,
  Shield,
  Sun,
  User,
  UserCog,
  Wallet,
  X,
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { navItems } from '../../data/navigation'
import { canAccessPath, PROJECT_ROLES, type RoleId } from '../../data/roles'
import { readJson } from '../../lib/storage'
import type { Candidate, Employee } from '../../types'
import { Avatar } from '../ui/Avatar'
import { Badge } from '../ui/Badge'
import { Select } from '../ui/Select'

type ProfileTab = 'overview' | 'salary' | 'attendance' | 'support'

const formatINR = (amount: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)

export function TopNav() {
  const {
    toggleSidebar,
    setMobileNavOpen,
    theme,
    toggleTheme,
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
    activeRole,
    setActiveRoleId,
    notify,
  } = useApp()
  const navigate = useNavigate()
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
    if (selected) {
      notify({
        tone: 'info',
        title: `Viewing as ${selected.name}`,
        description: `${selected.userName} (${selected.profile.employeeCode}) · Net ${formatINR(selected.salary.netPayable)}/mo`,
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

  return (
    <header className="sticky top-0 z-20 shrink-0 border-b border-line bg-surface">
      <div className="flex h-16 items-center justify-between gap-2 sm:gap-3 px-3 sm:px-6">
        {/* Left: Sidebar Toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleSidebar}
            className="focus-ring hidden lg:inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-canvas hover:text-ink"
            aria-label="Toggle sidebar"
          >
            <Menu className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => setMobileNavOpen(true)}
            className="focus-ring inline-flex lg:hidden h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-canvas hover:text-ink"
            aria-label="Open mobile menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>

        {/* Center: Search Bar (centered on tablet, laptop & desktop) */}
        <div className="hidden md:flex flex-1 items-center justify-center min-w-0 px-2 lg:px-4">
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

        {/* Right: Mobile Search Toggle, View as Role Switcher, Bell, Theme, Role Avatar */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setMobileSearchOpen((open) => !open)}
            className="focus-ring inline-flex md:hidden h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-canvas hover:text-ink"
            aria-label={mobileSearchOpen ? 'Close search' : 'Open search'}
            aria-expanded={mobileSearchOpen}
          >
            {mobileSearchOpen ? <X className="h-4 w-4" /> : <Search className="h-4 w-4" />}
          </button>

          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
            <label htmlFor="topnav-view-as" className="hidden sm:inline text-xs font-medium text-muted whitespace-nowrap">
              View as
            </label>
            <Select
              id="topnav-view-as"
              value={activeRole.id}
              onChange={(e) => handleSelectRole(e.target.value as RoleId)}
              className="h-9 w-[7.8rem] sm:w-[10.5rem] lg:w-[11.5rem] px-2.5 text-xs sm:text-sm font-medium"
              aria-label="View as role"
              options={PROJECT_ROLES.map((role) => ({
                value: role.id,
                label: role.name,
              }))}
            />
          </div>

          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => {
                setNotifOpen((open) => !open)
                setProfileOpen(false)
              }}
              className="focus-ring relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-canvas hover:text-ink"
              aria-label="Notifications"
              aria-expanded={notifOpen}
            >
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-danger border border-surface border-2">
                  <span className="sr-only">{unreadCount} unread</span>
                </span>
              )}
            </button>

            {notifOpen && (
              <div
                role="dialog"
                aria-label="Notifications"
                className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-1.5rem)] z-50 rounded-2xl border border-line bg-elevated shadow-pop overflow-hidden animate-scale-in"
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

          <button
            type="button"
            onClick={toggleTheme}
            className="focus-ring inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-canvas hover:text-ink"
            aria-label="Switch theme"
          >
            {isDark ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
          </button>

        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => setProfileOpen((open) => !open)}
            className="focus-ring inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted transition-transform hover:scale-105"
            aria-label={`${activeRole.name} profile, salary and role`}
            aria-expanded={profileOpen}
            aria-haspopup="dialog"
            title={`${activeRole.name} · ${activeRole.userName}`}
          >
            <Avatar name={activeRole.userName} label={activeRole.avatarCode} size="sm" />
          </button>

          {profileOpen && (
            <div
              role="dialog"
              aria-label="Employee profile, salary and role details"
              className="absolute right-0 mt-2 w-[21.5rem] sm:w-[27rem] max-w-[calc(100vw-1.5rem)] z-50 rounded-2xl border border-line bg-elevated shadow-pop overflow-hidden animate-scale-in"
            >
              {/* Employee Identity Header */}
              <div className="border-b border-line bg-canvas/60 p-4">
                <div className="flex items-start gap-3">
                  <Avatar name={activeRole.userName} label={activeRole.avatarCode} size="md" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <p className="text-sm font-semibold text-ink truncate">{activeRole.userName}</p>
                      <Badge tone={activeRole.tone} dot>
                        {activeRole.name}
                      </Badge>
                    </div>
                    <p className="mt-0.5 text-xs text-muted truncate">
                      {activeRole.profile.employeeCode} · {activeRole.profile.designation}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-faint">
                      <span className="inline-flex items-center gap-1">
                        <Phone className="h-3 w-3" aria-hidden />
                        {activeRole.profile.mobile}
                      </span>
                      <Badge tone={activeRole.profile.employmentStatus === 'active' ? 'sage' : 'gold'}>
                        {activeRole.profile.employmentStatus === 'active' ? 'Active' : activeRole.profile.employmentStatus}
                      </Badge>
                    </div>
                  </div>
                </div>

                {/* Section Tabs */}
                <div className="mt-3 grid grid-cols-4 gap-1 rounded-xl border border-line bg-surface p-1">
                  {(
                    [
                      { id: 'overview', label: 'Profile', icon: User },
                      { id: 'salary', label: 'Salary', icon: Wallet },
                      { id: 'attendance', label: 'Attend.', icon: CalendarClock },
                      { id: 'support', label: 'Bank', icon: Landmark },
                    ] as const
                  ).map((tab) => {
                    const Icon = tab.icon
                    const isSelected = activeTab === tab.id
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveTab(tab.id)}
                        className={`inline-flex items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-semibold transition-colors ${
                          isSelected
                            ? 'bg-brand text-white shadow-sm'
                            : 'text-muted hover:bg-canvas hover:text-ink'
                        }`}
                      >
                        <Icon className="h-3 w-3 shrink-0" aria-hidden />
                        <span className="truncate">{tab.label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Scrollable Tab Body */}
              <div className="max-h-[calc(100vh-14.5rem)] overflow-y-auto p-4 space-y-4">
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
              <div className="flex items-center justify-between gap-2 border-t border-line bg-canvas/40 p-2.5">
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

      {/* Mobile Expandable Search Bar */}
      {mobileSearchOpen && (
        <div className="md:hidden border-t border-line bg-surface px-3 py-2.5">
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
