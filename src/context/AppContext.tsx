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
import { DEFAULT_ROLE_ID, getRoleById, isProjectRoleId, type ProjectRole, type RoleId } from '../data/roles'
import { seedDemoWorkspace } from '../data/seedDemoWorkspace'
import { isBoolean, isDashboardShape, isNotificationsShape, isPreferencesShape, isThemeMode } from '../lib/storage'
import { makeId } from '../lib/utils'
import { usePersistentState } from '../hooks/usePersistentState'
import type {
  ActivityItem,
  ActivityKind,
  AppNotification,
  DashboardData,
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
  searchOpen: boolean
  setSearchOpen: (value: boolean) => void
  activeRoleId: RoleId
  activeRole: ProjectRole
  setActiveRoleId: (roleId: RoleId) => void
  dashboard: DashboardData
  notifications: AppNotification[]
  unreadCount: number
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

  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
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

  const resolvedTheme: 'light' | 'dark' =
    theme === 'system' ? (systemDark ? 'dark' : 'light') : theme

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', resolvedTheme === 'dark')
    root.style.colorScheme = resolvedTheme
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
    }, 4800)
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

  const resetDemoData = useCallback(() => {
    seedDemoWorkspace(true)
    setDashboard(clone(demoDashboard))
    setNotifications(clone(demoNotifications))
    setPreferences({ ...demoPreferences })
    setQuickEntries([])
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
    setMobileNavOpen,
    setNotifications,
    setPreferences,
    setQuickEntries,
    setSidebarCollapsed,
    setActiveRoleId,
  ])

  const activeRole = useMemo(() => getRoleById(activeRoleId), [activeRoleId])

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
    searchOpen,
    setSearchOpen,
    activeRoleId,
    activeRole,
    setActiveRoleId,
    dashboard,
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
    preferences,
    updatePreferences,
    quickEntries,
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
