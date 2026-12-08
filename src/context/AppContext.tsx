import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { demoDashboard, demoNotifications, demoPreferences } from '../data/demoData'
import { DEFAULT_ROLE_ID, getRoleById, isProjectRoleId, PROJECT_ROLES, type ProjectRole, type RoleId } from '../data/roles'
import { DEFAULT_ROLE_CREDENTIALS } from '../lib/roleMeta'
import { seedDemoWorkspace } from '../data/seedDemoWorkspace'
import type { AppLanguage } from '../lib/i18n'
import { isBoolean, isDashboardShape, isNotificationsShape, isPreferencesShape, isThemeMode, readJson, STORAGE_KEYS, writeJson } from '../lib/storage'
import { makeId } from '../lib/utils'
import { usePersistentState } from '../hooks/usePersistentState'
import type {
  ActivityItem,
  ActivityKind,
  AppNotification,
  DashboardData,
  NotificationKind,
  QuickCaptureEntry,
  ThemeMode,
  ToastMessage,
  UserPreferences,
} from '../types'

interface ComingSoonState {
  open: boolean
  title: string
  description: string
}

interface AppContextValue {
  theme: ThemeMode
  resolvedTheme: 'light' | 'dark'
  setTheme: (theme: ThemeMode) => void
  toggleTheme: () => void
  sidebarCollapsed: boolean
  setSidebarCollapsed: (value: boolean) => void
  toggleSidebar: () => void
  mobileNavOpen: boolean
  setMobileNavOpen: (value: boolean) => void
  mobilePreview: boolean
  setMobilePreview: (value: boolean) => void
  toggleMobilePreview: () => void
  isNarrowViewport: boolean
  isMobileShell: boolean
  leaveModalOpen: boolean
  setLeaveModalOpen: (value: boolean) => void
  searchOpen: boolean
  setSearchOpen: (value: boolean) => void
  language: AppLanguage
  setLanguage: (lang: AppLanguage) => void
  isAuthenticated: boolean
  isLoggedOut: boolean
  pinLoginOpen: boolean
  setPinLoginOpen: (open: boolean) => void
  loginWithPin: (identifier: string, secret: string) => { ok: boolean; message: string }
  changePin: (currentPin: string, newPin: string) => { ok: boolean; message: string }
  logout: () => void
  hiddenModules: string[]
  isModuleVisible: (path: string) => boolean
  setModuleHidden: (path: string, hidden: boolean) => void
  showAllModules: () => void
  activeRoleId: RoleId
  activeRole: ProjectRole
  setActiveRoleId: (roleId: RoleId) => void
  dashboard: DashboardData
  notifications: AppNotification[]
  unreadCount: number
  addNotification: (item: { title: string; body: string; kind?: NotificationKind; path?: string }) => void
  markNotificationRead: (id: string) => void
  markAllNotificationsRead: () => void
  preferences: UserPreferences
  updatePreferences: (patch: Partial<UserPreferences>) => void
  quickEntries: QuickCaptureEntry[]
  addQuickEntry: (action: string, summary: string, kind: ActivityKind) => void
  toasts: ToastMessage[]
  notify: (toast: Omit<ToastMessage, 'id'>) => void
  dismissToast: (id: string) => void
  comingSoon: ComingSoonState
  openComingSoon: (title: string, description: string) => void
  closeComingSoon: () => void
  resetDemoData: () => void
}

const AppContext = createContext<AppContextValue | null>(null)

const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T

const isThemePreference = (value: unknown): value is ThemeMode => isThemeMode(value)

const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === 'string')

const isQuickEntries = (value: unknown): value is QuickCaptureEntry[] =>
  Array.isArray(value) &&
  value.every(
    (entry) =>
      typeof entry === 'object' &&
      entry !== null &&
      typeof (entry as QuickCaptureEntry).id === 'string' &&
      typeof (entry as QuickCaptureEntry).action === 'string' &&
      typeof (entry as QuickCaptureEntry).summary === 'string',
  )

export function AppProvider({ children }: { children: ReactNode }) {
  // Ensure realistic workspace demo data exists on first load before route hooks read storage
  seedDemoWorkspace(false)

  const [theme, setThemeState] = usePersistentState<ThemeMode>(
    'theme',
    'light',
    isThemePreference,
  )
  const [sidebarCollapsed, setSidebarCollapsed] = usePersistentState<boolean>(
    'sidebar-collapsed',
    false,
    isBoolean,
  )
  const [activeRoleId, setActiveRoleId] = usePersistentState<RoleId>(
    'active-role-id',
    DEFAULT_ROLE_ID,
    isProjectRoleId,
  )
  const [dashboard, setDashboard] = usePersistentState<DashboardData>(
    'dashboard',
    demoDashboard,
    (value): value is DashboardData => isDashboardShape(value),
  )
  const [notifications, setNotifications] = usePersistentState<AppNotification[]>(
    'notifications',
    demoNotifications,
    (value): value is AppNotification[] => isNotificationsShape(value),
  )
  const [preferences, setPreferences] = usePersistentState<UserPreferences>(
    'preferences',
    demoPreferences,
    (value): value is UserPreferences => isPreferencesShape(value),
  )
  const [quickEntries, setQuickEntries] = usePersistentState<QuickCaptureEntry[]>(
    'quick-entries',
    [],
    isQuickEntries,
  )
  const [hiddenModules, setHiddenModules] = usePersistentState<string[]>(
    STORAGE_KEYS.appHiddenModules,
    [],
    isStringArray,
  )

  const [mobilePreview, setMobilePreview] = usePersistentState<boolean>(
    'mobile-preview',
    true,
    isBoolean,
  )
  const [language, setLanguageState] = usePersistentState<AppLanguage>(
    'app.language',
    'en',
    (v): v is AppLanguage => v === 'en' || v === 'simple-hi' || v === 'gu',
  )
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      window.localStorage.removeItem('crown.hr.auth.authenticated')
      window.localStorage.removeItem('yokohama.hr.auth.authenticated')
    } catch {
      /* ignore */
    }
    return false
  })
  const [isLoggedOut, setIsLoggedOut] = useState<boolean>(false)
  const [pinLoginOpen, setPinLoginOpen] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [leaveModalOpen, setLeaveModalOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [isNarrowViewport, setIsNarrowViewport] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 1023px)').matches : false,
  )
  const [toasts, setToasts] = useState<ToastMessage[]>([])
  const [comingSoon, setComingSoon] = useState<ComingSoonState>({
    open: false,
    title: '',
    description: '',
  })
  const [systemDark, setSystemDark] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : false,
  )
  const timers = useRef<number[]>([])

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const handler = (event: MediaQueryListEvent) => setSystemDark(event.matches)
    media.addEventListener('change', handler)
    return () => media.removeEventListener('change', handler)
  }, [])

  useEffect(() => {
    const vp = window.matchMedia('(max-width: 1023px)')
    const handler = (event: MediaQueryListEvent) => setIsNarrowViewport(event.matches)
    vp.addEventListener('change', handler)
    return () => vp.removeEventListener('change', handler)
  }, [])

  const toggleMobilePreview = useCallback(() => {
    setMobilePreview((current) => !current)
  }, [setMobilePreview])

  const isMobileShell = isNarrowViewport || mobilePreview

  const resolvedTheme: 'light' | 'dark' =
    theme === 'system' ? (systemDark ? 'dark' : 'light') : theme

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', resolvedTheme === 'dark')
    root.style.colorScheme = resolvedTheme
    const metaTheme = document.querySelector('meta[name="theme-color"]')
    if (metaTheme) {
      metaTheme.setAttribute('content', resolvedTheme === 'dark' ? '#0D1219' : '#F4F5F7')
    }
  }, [resolvedTheme])

  useEffect(() => {
    const root = document.documentElement
    root.dataset.density = preferences.density
    root.classList.toggle('reduce-motion', preferences.reduceMotion)
  }, [preferences.density, preferences.reduceMotion])

  useEffect(() => {
    const activeTimers = timers.current
    return () => {
      activeTimers.forEach((timer) => window.clearTimeout(timer))
    }
  }, [])

  const setTheme = useCallback(
    (next: ThemeMode) => {
      setThemeState(next)
    },
    [setThemeState],
  )

  const toggleTheme = useCallback(() => {
    setThemeState((current) => {
      const active =
        current === 'system'
          ? window.matchMedia('(prefers-color-scheme: dark)').matches
            ? 'dark'
            : 'light'
          : current
      return active === 'dark' ? 'light' : 'dark'
    })
  }, [setThemeState])

  const toggleSidebar = useCallback(() => {
    setSidebarCollapsed((current) => !current)
  }, [setSidebarCollapsed])

  const addNotification = useCallback(
    (item: { title: string; body: string; kind?: NotificationKind; path?: string }) => {
      const next: AppNotification = {
        id: makeId('notif'),
        title: item.title,
        body: item.body,
        time: 'Just now',
        read: false,
        kind: item.kind ?? 'employee',
        path: item.path,
      }
      setNotifications((current) => [next, ...current].slice(0, 30))
    },
    [setNotifications],
  )

  const markNotificationRead = useCallback(
    (id: string) => {
      setNotifications((current) =>
        current.map((item) => (item.id === id ? { ...item, read: true } : item)),
      )
    },
    [setNotifications],
  )

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((current) => current.map((item) => ({ ...item, read: true })))
  }, [setNotifications])

  const updatePreferences = useCallback(
    (patch: Partial<UserPreferences>) => {
      setPreferences((current) => ({ ...current, ...patch }))
    },
    [setPreferences],
  )

  const notify = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = makeId('toast')
    setToasts((current) => [...current, { ...toast, id }].slice(-3))
    const timer = window.setTimeout(() => {
      setToasts((current) => current.filter((item) => item.id !== id))
    }, toast.durationMs ?? 4800)
    timers.current.push(timer)
  }, [])

  const dismissToast = useCallback((id: string) => {
    setToasts((current) => current.filter((item) => item.id !== id))
  }, [])

  const addQuickEntry = useCallback(
    (action: string, summary: string, kind: ActivityKind) => {
      const entry: QuickCaptureEntry = {
        id: makeId('entry'),
        action,
        summary,
        createdAt: new Date().toISOString(),
      }
      setQuickEntries((current) => [entry, ...current].slice(0, 25))

      const activity: ActivityItem = {
        id: makeId('activity'),
        kind,
        title: action,
        detail: summary,
        time: 'Just now',
        isNew: true,
      }
      setDashboard((current) => ({
        ...current,
        activity: [activity, ...current.activity].slice(0, 8),
      }))
    },
    [setDashboard, setQuickEntries],
  )

  const openComingSoon = useCallback((title: string, description: string) => {
    setComingSoon({ open: true, title, description })
  }, [])

  const closeComingSoon = useCallback(() => {
    setComingSoon((current) => ({ ...current, open: false }))
  }, [])

  const ALWAYS_VISIBLE_MODULES = useMemo(() => new Set(['/dashboard', '/settings']), [])

  const isModuleVisible = useCallback(
    (path: string) => {
      if (ALWAYS_VISIBLE_MODULES.has(path)) return true
      return !hiddenModules.includes(path)
    },
    [ALWAYS_VISIBLE_MODULES, hiddenModules],
  )

  const setModuleHidden = useCallback(
    (path: string, hidden: boolean) => {
      if (ALWAYS_VISIBLE_MODULES.has(path)) return
      setHiddenModules((current) => {
        const exists = current.includes(path)
        if (hidden && !exists) return [...current, path]
        if (!hidden && exists) return current.filter((p) => p !== path)
        return current
      })
    },
    [ALWAYS_VISIBLE_MODULES, setHiddenModules],
  )

  const showAllModules = useCallback(() => {
    setHiddenModules([])
  }, [setHiddenModules])

  const resetDemoData = useCallback(() => {
    seedDemoWorkspace(true)
    setDashboard(clone(demoDashboard))
    setNotifications(clone(demoNotifications))
    setPreferences({ ...demoPreferences })
    setQuickEntries([])
    setHiddenModules([])
    writeJson('auth.pins', DEFAULT_PINS)
    writeJson('auth.passwords', {})
    setSidebarCollapsed(false)
    setActiveRoleId(DEFAULT_ROLE_ID)
    setMobileNavOpen(false)
    setSearchOpen(false)
    notify({
      tone: 'success',
      title: 'Demo data restored',
      description: 'Dashboard, notifications, preferences and quick captures were reset.',
    })
  }, [
    notify,
    setDashboard,
    setHiddenModules,
    setMobileNavOpen,
    setNotifications,
    setPreferences,
    setQuickEntries,
    setSidebarCollapsed,
    setActiveRoleId,
  ])

  const activeRole = useMemo(() => getRoleById(activeRoleId), [activeRoleId])

  const setLanguage = useCallback(
    (lang: AppLanguage) => {
      setLanguageState(lang)
    },
    [setLanguageState],
  )

  const DEFAULT_PINS: Record<string, string> = {
    'CW-EMP-108': '1234',
    'CW-SUP-042': '2345',
    'CW-REC-028': '3456',
    'CW-HR-009': '6789',
    'CW-BO-014': '4567',
    'CW-MGT-003': '5678',
    'CW-ADM-001': '9999',
  }

  const selectRoleAndAuth = useCallback(
    (roleId: RoleId) => {
      setActiveRoleId(roleId)
      setIsAuthenticated(true)
      setIsLoggedOut(false)
    },
    [setActiveRoleId, setIsAuthenticated, setIsLoggedOut],
  )

  const loginWithPin = useCallback(
    (identifier: string, secret: string) => {
      const raw = identifier.trim()
      const cleanSecret = secret.trim()
      const role = PROJECT_ROLES.find(
        (r) =>
          r.profile.employeeCode.toUpperCase() === raw.toUpperCase() ||
          r.userEmail.toLowerCase() === raw.toLowerCase(),
      )
      if (!role) {
        return {
          ok: false,
          message: 'Account not found. Select a role above or enter a valid role email / Employee ID.',
        }
      }
      const code = role.profile.employeeCode.toUpperCase()
      const savedPins = readJson<Record<string, string>>('auth.pins', DEFAULT_PINS)
      const savedPasswords = readJson<Record<string, string>>('auth.passwords', {})
      const expectedPin = savedPins[code] ?? DEFAULT_PINS[code] ?? '1234'
      const expectedPassword = savedPasswords[code] ?? DEFAULT_ROLE_CREDENTIALS[role.id]?.password ?? expectedPin
      if (cleanSecret !== expectedPassword && cleanSecret !== expectedPin) {
        return {
          ok: false,
          message: `Incorrect password or PIN for ${role.name}.`,
        }
      }
      setActiveRoleId(role.id)
      setIsAuthenticated(true)
      setIsLoggedOut(false)
      setPinLoginOpen(false)
      notify({
        tone: 'success',
        title: `Welcome, ${role.userName}`,
        description: `Signed in as ${role.name} · Role modules activated`,
        durationMs: 1000,
      })
      return { ok: true, message: 'Signed in' }
    },
    [notify, setActiveRoleId, setIsAuthenticated, setIsLoggedOut],
  )

  const changePin = useCallback(
    (currentSecret: string, newSecret: string) => {
      const code = activeRole.profile.employeeCode.toUpperCase()
      const savedPins = readJson<Record<string, string>>('auth.pins', DEFAULT_PINS)
      const savedPasswords = readJson<Record<string, string>>('auth.passwords', {})
      const expectedPin = savedPins[code] ?? DEFAULT_PINS[code] ?? '1234'
      const expectedPassword =
        savedPasswords[code] ?? DEFAULT_ROLE_CREDENTIALS[activeRole.id]?.password ?? expectedPin
      const trimmedCurrent = currentSecret.trim()
      const trimmedNew = newSecret.trim()

      if (trimmedCurrent !== expectedPin && trimmedCurrent !== expectedPassword) {
        return { ok: false, message: 'Current Password or 4-digit PIN does not match.' }
      }
      if (trimmedNew.length < 4) {
        return {
          ok: false,
          message: 'New Password or PIN must be at least 4 characters (or 4 digits).',
        }
      }
      if (/^\d{4}$/.test(trimmedNew)) {
        writeJson('auth.pins', { ...DEFAULT_PINS, ...savedPins, [code]: trimmedNew })
      } else {
        writeJson('auth.passwords', { ...savedPasswords, [code]: trimmedNew })
      }
      notify({
        tone: 'success',
        title: /^\d{4}$/.test(trimmedNew) ? 'Login PIN updated' : 'Login password updated',
        description: `Credentials saved for ${activeRole.userName} (${code}).`,
      })
      return { ok: true, message: 'Credentials updated' }
    },
    [activeRole.id, activeRole.profile.employeeCode, activeRole.userName, notify],
  )

  const logout = useCallback(() => {
    setIsAuthenticated(false)
    setIsLoggedOut(true)
    setPinLoginOpen(false)
    notify({
      tone: 'info',
      title: 'Signed out',
      description: 'You have been logged out. Select a role to sign in again.',
      durationMs: 1000,
    })
  }, [notify, setIsAuthenticated, setIsLoggedOut])

  const unreadCount = useMemo(
    () => notifications.filter((item) => !item.read).length,
    [notifications],
  )

  const value: AppContextValue = {
    theme,
    resolvedTheme,
    setTheme,
    toggleTheme,
    sidebarCollapsed,
    setSidebarCollapsed,
    toggleSidebar,
    mobileNavOpen,
    setMobileNavOpen,
    mobilePreview,
    setMobilePreview,
    toggleMobilePreview,
    isNarrowViewport,
    isMobileShell,
    leaveModalOpen,
    setLeaveModalOpen,
    searchOpen,
    setSearchOpen,
    language,
    setLanguage,
    isAuthenticated,
    isLoggedOut,
    pinLoginOpen,
    setPinLoginOpen,
    loginWithPin,
    changePin,
    logout,
    activeRoleId,
    activeRole,
    setActiveRoleId: selectRoleAndAuth,
    dashboard,
    notifications,
    unreadCount,
    addNotification,
    markNotificationRead,
    markAllNotificationsRead,
    preferences,
    updatePreferences,
    quickEntries,
    hiddenModules,
    isModuleVisible,
    setModuleHidden,
    showAllModules,
    addQuickEntry,
    toasts,
    notify,
    dismissToast,
    comingSoon,
    openComingSoon,
    closeComingSoon,
    resetDemoData,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp(): AppContextValue {
  const context = useContext(AppContext)
  if (!context) {
    throw new Error('useApp must be used within an AppProvider')
  }
  return context
}
