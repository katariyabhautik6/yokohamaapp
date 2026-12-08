import { useEffect, useState, type FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { AlertCircle, Eye, EyeOff, Lock, Mail, X } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { PROJECT_ROLES, type RoleId } from '../../data/roles'
import { LANGUAGE_LABELS } from '../../lib/i18n'
import { DEFAULT_ROLE_CREDENTIALS, getRoleVisualMeta } from '../../lib/roleMeta'

interface LoginScreenProps {
  onClose?: () => void
  standalonePage?: boolean
}

export function LoginScreen({ onClose, standalonePage = false }: LoginScreenProps) {
  const { activeRole, loginWithPin, setPinLoginOpen, language, setLanguage } = useApp()
  const navigate = useNavigate()
  const location = useLocation()

  const initialRole = PROJECT_ROLES.find((r) => r.id === activeRole.id) ?? PROJECT_ROLES[0]
  const [selectedRoleId, setSelectedRoleId] = useState<RoleId>(initialRole.id)
  const [email, setEmail] = useState(initialRole.userEmail)
  const [password, setPassword] = useState(DEFAULT_ROLE_CREDENTIALS[initialRole.id].password)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')

  const selectedRole = PROJECT_ROLES.find((r) => r.id === selectedRoleId) ?? PROJECT_ROLES[0]
  const selectedMeta = getRoleVisualMeta(selectedRole.id)
  const selectedCred = DEFAULT_ROLE_CREDENTIALS[selectedRole.id]

  useEffect(() => {
    setEmail(selectedRole.userEmail)
    setPassword(selectedCred.password)
    setError('')
  }, [selectedRole.id, selectedRole.userEmail, selectedCred.password])

  const handleSelectRole = (roleId: RoleId) => {
    const role = PROJECT_ROLES.find((r) => r.id === roleId)
    if (!role) return
    setSelectedRoleId(role.id)
    setEmail(role.userEmail)
    setPassword(DEFAULT_ROLE_CREDENTIALS[role.id].password)
    setError('')
  }

  const handleDismiss = () => {
    setPinLoginOpen(false)
    if (onClose) {
      onClose()
      return
    }
    if (location.pathname === '/login') {
      navigate('/dashboard')
    }
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const res = loginWithPin(email, password)
    if (!res.ok) {
      setError(res.message)
      return
    }
    setError('')
    setPinLoginOpen(false)
    if (onClose) {
      onClose()
    }
    navigate('/dashboard')
  }

  return (
    <div
      className={
        standalonePage
          ? 'min-h-screen w-full bg-canvas flex items-center justify-center p-3 sm:p-6'
          : 'fixed inset-0 z-[100] bg-black/55 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto'
      }
      role="dialog"
      aria-modal={!standalonePage}
      aria-label="Sign in to Yokohama HR"
    >
      <div className="relative w-full max-w-[900px] my-auto overflow-hidden rounded-3xl border border-line bg-surface shadow-2xl grid grid-cols-1 md:grid-cols-[0.95fr_1.15fr] animate-scale-in">
        {/* Left Navy Brand Panel (matches reference layout in Yokohama colors) */}
        <div className="relative flex flex-col items-center justify-center text-center px-7 py-8 md:py-12 bg-gradient-to-br from-[#141F2E] via-[#1B2B40] to-[#0E1622] text-white overflow-hidden">
          <div className="pointer-events-none absolute -top-24 -left-24 h-64 w-64 rounded-full bg-[#F26522]/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -right-20 h-64 w-64 rounded-full bg-[#F26522]/12 blur-3xl" />

          <div className="relative z-10 flex flex-col items-center max-w-[260px]">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F26522] shadow-lg shadow-[#F26522]/30 ring-4 ring-white/10">
              <span className="font-display text-3xl font-extrabold tracking-tight text-white">
                Y
              </span>
            </div>

            <h2 className="mt-5 font-display text-2xl sm:text-[26px] font-bold tracking-tight text-white">
              Yokohama HR
            </h2>
            <p className="mt-1.5 text-[11px] font-semibold uppercase tracking-[0.26em] text-white/70">
              Secure Access
            </p>

            <div className="my-4 h-0.5 w-10 rounded-full bg-[#F26522]/80" />

            <p className="text-xs leading-relaxed text-white/75">
              Workforce, attendance, payroll &amp; compliance — shopfloor to dispatch.
            </p>

            {/* Quick Language Selector */}
            <div className="mt-6 flex items-center gap-1.5 rounded-xl bg-white/10 p-1 backdrop-blur-sm">
              {(['en', 'simple-hi', 'gu'] as const).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguage(lang)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-all ${
                    language === lang
                      ? 'bg-[#F26522] text-white shadow-sm'
                      : 'text-white/75 hover:text-white'
                  }`}
                >
                  {LANGUAGE_LABELS[lang]}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Sign-In Form Card */}
        <div className="relative flex flex-col justify-center bg-surface px-6 py-7 sm:px-9 sm:py-8">
          <button
            type="button"
            onClick={handleDismiss}
            className="absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-full text-muted hover:bg-canvas hover:text-ink transition-colors"
            aria-label="Close sign in"
            title="Browse All Modules (Guest)"
          >
            <X className="h-4 w-4" />
          </button>

          <div>
            <h1 className="font-display text-2xl sm:text-[28px] font-bold tracking-tight text-ink">
              Sign in
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-muted">
              Login with demo credentials. Select your role below to view your assigned modules.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {/* Role Selector Pill Grid ABOVE Email (matches reference image) */}
            <div
              className="rounded-2xl bg-canvas border border-line/70 p-1.5 grid grid-cols-2 sm:grid-cols-3 gap-1"
              role="radiogroup"
              aria-label="Select Role"
            >
              {PROJECT_ROLES.map((role) => {
                const meta = getRoleVisualMeta(role.id)
                const active = role.id === selectedRoleId
                return (
                  <button
                    key={role.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => handleSelectRole(role.id)}
                    className={`rounded-xl px-2.5 py-2 text-xs transition-all text-center truncate ${
                      active
                        ? 'bg-surface text-brand font-bold shadow-sm border border-line/70'
                        : 'text-muted font-medium hover:text-ink hover:bg-surface/50'
                    }`}
                  >
                    {meta.shortName}
                  </button>
                )
              })}
            </div>

            {/* Email Field */}
            <div>
              <label htmlFor="login-email-input" className="block text-xs font-semibold text-ink mb-1.5">
                Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-faint" />
                <input
                  id="login-email-input"
                  type="text"
                  autoComplete="username"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    if (error) setError('')
                  }}
                  placeholder="role@yokohama-hr.demo or YOK-EMP-108"
                  className="h-10.5 w-full rounded-xl border border-line bg-canvas/80 pl-10 pr-3.5 text-sm font-medium text-ink placeholder:text-faint focus:border-brand focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand/15 transition-all"
                  required
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <label htmlFor="login-password-input" className="block text-xs font-semibold text-ink mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-faint" />
                <input
                  id="login-password-input"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    if (error) setError('')
                  }}
                  placeholder="Enter password or 4-digit PIN"
                  className="h-10.5 w-full rounded-xl border border-line bg-canvas/80 pl-10 pr-10 text-sm font-medium text-ink placeholder:text-faint focus:border-brand focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand/15 transition-all"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex h-7 w-7 items-center justify-center rounded-lg text-faint hover:text-ink transition-colors"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-danger/30 bg-danger-soft px-3 py-2 text-xs text-danger">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full h-11 rounded-xl bg-brand hover:bg-brand-hover text-white text-sm font-semibold shadow-sm transition-colors focus-ring cursor-pointer"
            >
              Sign In
            </button>
          </form>

          {/* Demo Credentials Footer Box (matches reference card) */}
          <div className="mt-4 rounded-xl border border-line bg-canvas/70 px-4 py-3 text-xs space-y-1">
            <div className="flex items-center justify-between gap-2">
              <p className="font-bold text-ink">
                Demo credentials ({selectedMeta.shortName})
              </p>
              <button
                type="button"
                onClick={handleDismiss}
                className="text-[11px] font-semibold text-brand hover:underline"
              >
                Browse All Modules
              </button>
            </div>
            <p className="text-muted">
              <span className="font-semibold text-ink/80">Email:</span>{' '}
              <span className="font-mono">{selectedRole.userEmail}</span>
            </p>
            <p className="text-muted">
              <span className="font-semibold text-ink/80">Password:</span>{' '}
              <span className="font-mono">{selectedCred.password}</span>
              <span className="mx-1.5 text-faint">·</span>
              <span className="text-[11px] text-faint">
                PIN: <span className="font-mono text-muted">{selectedCred.pin}</span>
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export function PinLoginModal() {
  const { pinLoginOpen, setPinLoginOpen } = useApp()
  if (!pinLoginOpen) return null
  return <LoginScreen onClose={() => setPinLoginOpen(false)} />
}
