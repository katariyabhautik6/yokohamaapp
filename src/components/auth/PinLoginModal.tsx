import { useState } from 'react'
import { Eye, EyeOff, KeyRound, Lock, LogIn, ShieldCheck, UserCheck } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { PROJECT_ROLES } from '../../data/roles'
import { getRoleVisualMeta } from '../../lib/roleMeta'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Modal } from '../ui/Modal'

const DEMO_PIN_HINTS: Record<string, string> = {
  'YOK-EMP-108': '1234',
  'YOK-SUP-042': '2345',
  'YOK-REC-028': '3456',
  'YOK-HR-009': '6789',
  'YOK-BO-014': '4567',
  'YOK-MGT-003': '5678',
  'YOK-ADM-001': '9999',
}

export function PinLoginModal() {
  const { pinLoginOpen, setPinLoginOpen, loginWithPin, language, setLanguage } = useApp()
  const [employeeCode, setEmployeeCode] = useState('YOK-EMP-108')
  const [pin, setPin] = useState('1234')
  const [showPin, setShowPin] = useState(false)
  const [error, setError] = useState('')

  const visible = pinLoginOpen
  const isHindi = language === 'simple-hi'
  const isGuj = language === 'gu'

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const res = loginWithPin(employeeCode, pin)
    if (!res.ok) {
      setError(res.message)
      return
    }
    setError('')
  }

  return (
    <Modal
      open={visible}
      onClose={() => {
        setPinLoginOpen(false)
        setError('')
      }}
      title={isHindi ? 'कर्मचारी लॉगिन' : isGuj ? 'કર્મચારી લોગિન' : 'Yokohama HR Login'}
      size="md"
    >
      <form onSubmit={handleSubmit} className="-mt-1 space-y-3.5">
        {/* Compact Brand Hero Banner + Easy Language Switch */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#141F2E] via-[#1B2C40] to-[#0E1622] p-3.5 text-white border border-white/10 shadow-sm">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#F26522] via-[#FF8A4C] to-[#F26522]" />
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#F26522] text-sm font-black text-white shadow-sm">
                Y
              </span>
              <div className="min-w-0">
                <p className="font-display text-sm font-bold text-white truncate">
                  {isHindi ? 'ID और PIN से आसान लॉगिन' : isGuj ? 'ID અને PIN થી સરળ લોગિન' : 'Employee ID & 4-Digit PIN'}
                </p>
                <p className="inline-flex items-center gap-1 text-[10.5px] text-emerald-300">
                  <ShieldCheck className="h-3 w-3 shrink-0" />
                  <span>{isHindi ? 'WhatsApp की जरूरत नहीं' : 'No WhatsApp or Email Required'}</span>
                </p>
              </div>
            </div>
          </div>

          <div className="mt-2.5 flex items-center gap-1.5">
            {([
              { id: 'en', label: 'English' },
              { id: 'simple-hi', label: 'हिंदी' },
              { id: 'gu', label: 'ગુજરાતી' },
            ] as const).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLanguage(item.id)}
                className={`flex-1 rounded-lg py-1 text-[11px] font-semibold transition-colors ${
                  language === item.id
                    ? 'bg-[#F26522] text-white shadow-sm'
                    : 'bg-white/10 text-white/75 hover:bg-white/20 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Employee ID + 4-Digit PIN Inputs */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              {isHindi ? 'कर्मचारी आईडी (Employee ID)' : 'Employee ID'}
            </label>
            <div className="relative">
              <UserCheck className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-brand" />
              <Input
                value={employeeCode}
                onChange={(e) => {
                  setEmployeeCode(e.target.value.toUpperCase())
                  setError('')
                }}
                placeholder="YOK-EMP-108"
                className="pl-9 h-11 text-sm font-bold tracking-wide"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              {isHindi ? '4-अंकों का PIN' : '4-Digit PIN'}
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-brand" />
              <Input
                type={showPin ? 'text' : 'password'}
                inputMode="numeric"
                maxLength={4}
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value.replace(/\D/g, '').slice(0, 4))
                  setError('')
                }}
                placeholder="1234"
                className="pl-9 pr-10 h-11 text-base font-bold tracking-[0.35em]"
                required
              />
              <button
                type="button"
                onClick={() => setShowPin((s) => !s)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex h-7 w-7 items-center justify-center rounded-lg text-muted hover:text-ink"
                aria-label={showPin ? 'Hide PIN' : 'Show PIN'}
              >
                {showPin ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-danger/30 bg-danger/10 px-3 py-2 text-xs font-medium text-danger">
            {error}
          </div>
        )}

        <div className="flex flex-col gap-2">
          <Button type="submit" variant="primary" className="w-full h-11 text-sm font-bold shadow-sm">
            <LogIn className="h-4 w-4 mr-2" />
            {isHindi ? 'लॉगिन करें (Sign In)' : 'Sign In with PIN'}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="w-full text-xs font-semibold text-muted hover:text-ink"
            onClick={() => {
              setPinLoginOpen(false)
              setError('')
            }}
          >
            {isHindi ? 'बिना लॉगिन के सभी मॉड्यूल्स देखें' : 'Browse All Modules without Login'}
          </Button>
        </div>

        {/* Gap-Free Quick Position Picker (All 7 Roles with Clear Full PIN Badge) */}
        <div className="pt-2.5 border-t border-line/70">
          <p className="text-[11px] font-bold uppercase tracking-wider text-faint mb-2 flex items-center gap-1.5">
            <KeyRound className="h-3.5 w-3.5 text-brand" />
            {isHindi ? 'अपनी पोजीशन चुनें (Quick Select)' : 'Select Role / Position (Quick Demo PIN)'}
          </p>
          <div className="grid grid-cols-2 gap-2">
            {PROJECT_ROLES.map((role, idx) => {
              const meta = getRoleVisualMeta(role.id)
              const RoleIcon = meta.icon
              const demoPin = DEMO_PIN_HINTS[role.profile.employeeCode] ?? '1234'
              const isSelected = employeeCode === role.profile.employeeCode
              const isOddLast = PROJECT_ROLES.length % 2 === 1 && idx === PROJECT_ROLES.length - 1
              return (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => {
                    setEmployeeCode(role.profile.employeeCode)
                    setPin(demoPin)
                    setError('')
                  }}
                  className={`tap-press flex items-center gap-2 rounded-xl border p-2 text-left transition-all ${
                    isOddLast ? 'col-span-2' : ''
                  } ${
                    isSelected
                      ? 'border-brand bg-brand-soft/60 shadow-sm ring-1 ring-brand/30'
                      : 'border-line bg-surface hover:border-brand/40'
                  }`}
                >
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                      isSelected ? 'bg-brand text-white' : `${meta.badgeBg} ${meta.badgeText}`
                    }`}
                  >
                    <RoleIcon className="h-4 w-4" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <p className={`text-xs font-bold truncate ${isSelected ? 'text-brand' : 'text-ink'}`}>
                        {role.name}
                      </p>
                      <span className="shrink-0 rounded bg-canvas px-1.5 py-0.5 font-mono text-[10px] font-bold text-ink border border-line/70">
                        {demoPin}
                      </span>
                    </div>
                    <p className="text-[10px] font-mono text-muted truncate">
                      {role.profile.employeeCode}
                    </p>
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      </form>
    </Modal>
  )
}
