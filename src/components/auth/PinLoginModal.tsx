import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertCircle, Eye, EyeOff, Lock, Mail, X } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { PROJECT_ROLES, type RoleId } from '../../data/roles'
import { DEFAULT_ROLE_CREDENTIALS, getRoleVisualMeta } from '../../lib/roleMeta'

interface LoginScreenProps {
  onClose?: () => void
  standalonePage?: boolean
}

export function LoginScreen({ onClose, standalonePage = false }: LoginScreenProps) {
  const { activeRole, loginWithPin, setPinLoginOpen } = useApp()
  const navigate = useNavigate()

  const initialRole = PROJECT_ROLES.find((r) => r.id === activeRole.id) ?? PROJECT_ROLES[0]
  const [selectedRoleId, setSelectedRoleId] = useState<RoleId>(initialRole.id)
  const [email, setEmail] = useState(initialRole.userEmail)
  const [password, setPassword] = useState(DEFAULT_ROLE_CREDENTIALS[initialRole.id].password)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')

  const selectedRole = PROJECT_ROLES.find((r) => r.id === selectedRoleId) ?? PROJECT_ROLES[0]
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
    navigate('/dashboard')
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
          ? 'min-h-screen w-full bg-canvas flex items-center justify-center p-3 sm:p-6 pt-safe pb-safe'
          : 'fixed inset-0 z-[100] bg-canvas flex items-center justify-center p-3 sm:p-6 pt-safe pb-safe overflow-y-auto'
      }
      role="dialog"
      aria-modal={!standalonePage}
      aria-label="Sign in to Crown Pvt. Ltd."
    >
      <div className="relative w-full max-w-[900px] my-auto overflow-hidden rounded-3xl border border-line bg-surface shadow-2xl grid grid-cols-1 md:grid-cols-[0.95fr_1.15fr] animate-scale-in">
        {/* Left Navy Brand Panel */}
        <div className="relative flex flex-col items-center justify-center text-center px-6 py-6 sm:px-7 sm:py-10 md:py-14 bg-gradient-to-br from-[#141F2E] via-[#1B2B40] to-[#0E1622] text-white overflow-hidden">
          <div className="pointer-events-none absolute -top-24 -left-24 h-64 w-64 rounded-full bg-[#F26522]/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -right-20 h-64 w-64 rounded-full bg-[#F26522]/12 blur-3xl" />

          <div className="relative z-10 flex flex-col items-center max-w-[260px]">
            <img
              src="/crown-logo.svg"
              alt="Crown Pvt. Ltd."
              className="h-14 w-14 sm:h-16 sm:w-16 rounded-2xl shadow-lg shadow-[#F26522]/30 ring-4 ring-white/10"
            />

            <h2 className="mt-3 sm:mt-5 font-display text-xl sm:text-[26px] font-bold tracking-tight text-white">
              Crown Pvt. Ltd.
            </h2>
            <p className="mt-1 sm:mt-1.5 text-[10.5px] sm:text-[11px] font-semibold uppercase tracking-[0.26em] text-[#FFA574]">
              Enterprise Suite
            </p>

            <div className="my-2.5 sm:my-4 h-0.5 w-10 rounded-full bg-[#F26522]/80" />

            <p className="text-[11px] sm:text-xs leading-relaxed text-white/75">
              Workforce, attendance, payroll &amp; compliance — shopfloor to dispatch.
            </p>
          </div>
        </div>

        {/* Right Sign-In Form Card */}
        <div className="relative flex flex-col justify-center bg-surface px-5 py-6 sm:px-10 sm:py-10">
          {!standalonePage && (
            <button
              type="button"
              onClick={handleDismiss}
              className="absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-full text-muted hover:bg-canvas hover:text-ink transition-colors"
              aria-label="Close sign in"
              title="Close"
            >
              <X className="h-4 w-4" />
            </button>
          )}

          <div>
            <h1 className="font-display text-2xl sm:text-[28px] font-bold tracking-tight text-ink">
              Sign in
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-muted">
              Select your role below to sign in with default credentials.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {/* Role Selector Identity Grid ABOVE Email */}
            <div
              className="rounded-2xl bg-canvas/85 border border-line/80 p-2 grid grid-cols-2 sm:grid-cols-3 gap-1.5"
              role="radiogroup"
              aria-label="Select Role"
            >
              {PROJECT_ROLES.map((role, index) => {
                const meta = getRoleVisualMeta(role.id)
                const RoleIcon = meta.icon
                const active = role.id === selectedRoleId
                const isLastFullRow = index === PROJECT_ROLES.length - 1 && PROJECT_ROLES.length % 3 === 1
                return (
                  <button
                    key={role.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => handleSelectRole(role.id)}
                    className={`group flex items-center gap-2 rounded-xl border px-2.5 py-2 text-left transition-all cursor-pointer min-w-0 ${
                      isLastFullRow ? 'col-span-2 sm:col-span-3' : ''
                    } ${
                      active
                        ? 'border-brand bg-surface text-brand font-bold shadow-sm ring-1 ring-brand/20'
                        : 'border-transparent bg-surface/65 text-muted font-medium hover:border-line hover:bg-surface hover:text-ink'
                    }`}
                  >
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors ${
                        active
                          ? 'bg-brand text-white shadow-sm shadow-brand/30'
                          : `${meta.badgeBg} ${meta.badgeText}`
                      }`}
                    >
                      <RoleIcon className="h-3.5 w-3.5" aria-hidden />
                    </span>
                    <div className="min-w-0 flex-1">
                      <span className="block truncate text-xs leading-tight">{meta.shortName}</span>
                      {isLastFullRow && (
                        <span className="block truncate text-[10px] font-normal text-faint">
                          Full System Control · All Modules
                        </span>
                      )}
                    </div>
                    {active && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand" aria-hidden />}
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
                  placeholder="role@crownpvt.demo or CW-EMP-108"
                  className="h-11 w-full rounded-xl border border-line bg-canvas/80 pl-10 pr-3.5 text-sm font-medium text-ink placeholder:text-faint focus:border-brand focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand/15 transition-all"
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
                  className="h-11 w-full rounded-xl border border-line bg-canvas/80 pl-10 pr-10 text-sm font-medium text-ink placeholder:text-faint focus:border-brand focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand/15 transition-all"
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
