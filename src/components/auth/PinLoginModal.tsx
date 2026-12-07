import { useState } from 'react'
import { KeyRound, Lock, LogIn, ShieldCheck, UserCheck } from 'lucide-react'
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
  const [error, setError] = useState('')

  const visible = pinLoginOpen
  const isHindi = language === 'simple-hi'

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
      title={isHindi ? 'कर्मचारी लॉगिन (Employee ID + PIN)' : 'Employee ID & PIN Login'}
      description={
        isHindi
          ? 'WhatsApp या ईमेल के बिना 4-अंकों के PIN से आसान लॉगिन'
          : 'Simple sign-in with Employee ID & 4-digit PIN (No WhatsApp or Email needed)'
      }
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex items-center justify-between gap-2 rounded-xl border border-line bg-canvas/60 px-3 py-2">
          <div className="flex items-center gap-2 text-xs text-muted">
            <ShieldCheck className="h-4 w-4 text-sage shrink-0" />
            <span>{isHindi ? 'बिना WhatsApp के काम करता है' : 'Works without WhatsApp · Offline Ready'}</span>
          </div>
          <div className="flex gap-1">
            {([
              { id: 'en', label: 'English' },
              { id: 'simple-hi', label: 'हिंदी' },
              { id: 'gu', label: 'ગુજરાતી' },
            ] as const).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLanguage(item.id)}
                className={`rounded-lg px-2 py-1 text-[11px] font-semibold transition-colors ${
                  language === item.id
                    ? 'bg-brand text-white'
                    : 'border border-line bg-surface text-muted hover:text-ink'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-ink mb-1.5">
            {isHindi ? 'कर्मचारी आईडी (Employee ID)' : 'Employee ID'}
          </label>
          <div className="relative">
            <UserCheck className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-faint" />
            <Input
              value={employeeCode}
              onChange={(e) => {
                setEmployeeCode(e.target.value.toUpperCase())
                setError('')
              }}
              placeholder="e.g. YOK-EMP-108"
              className="pl-9 h-12 text-base font-semibold tracking-wide"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-ink mb-1.5">
            {isHindi ? '4-अंकों का PIN' : '4-Digit PIN'}
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-faint" />
            <Input
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={pin}
              onChange={(e) => {
                setPin(e.target.value.replace(/\D/g, '').slice(0, 4))
                setError('')
              }}
              placeholder="••••"
              className="pl-9 h-12 text-lg font-bold tracking-[0.4em]"
              required
            />
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-danger/30 bg-danger/10 px-3 py-2 text-xs font-medium text-danger">
            {error}
          </div>
        )}

        <div className="flex flex-col gap-2 sm:flex-row">
          <Button type="submit" variant="primary" className="flex-1 h-12 text-sm font-bold">
            <LogIn className="h-4 w-4 mr-2" />
            {isHindi ? 'लॉगिन करें (Sign In)' : 'Sign In with PIN'}
          </Button>
          <Button
            type="button"
            variant="secondary"
            className="h-12 text-xs font-semibold"
            onClick={() => {
              setPinLoginOpen(false)
              setError('')
            }}
          >
            {isHindi ? 'सभी मॉड्यूल्स देखें' : 'Browse All Modules'}
          </Button>
        </div>

        {/* 1-Tap Quick Demo Fill */}
        <div className="pt-2 border-t border-line/70">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-faint mb-2 flex items-center gap-1.5">
            <KeyRound className="h-3.5 w-3.5" />
            {isHindi ? 'तुरंत चुनें (Quick Demo IDs)' : 'Quick Tap Demo IDs & Default PINs'}
          </p>
          <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
            {PROJECT_ROLES.map((role) => {
              const meta = getRoleVisualMeta(role.id)
              const RoleIcon = meta.icon
              const demoPin = DEMO_PIN_HINTS[role.profile.employeeCode] ?? '1234'
              return (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => {
                    setEmployeeCode(role.profile.employeeCode)
                    setPin(demoPin)
                    setError('')
                  }}
                  className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 text-left text-xs transition-colors ${
                    employeeCode === role.profile.employeeCode
                      ? 'border-brand bg-brand-soft/60'
                      : 'border-line bg-surface hover:bg-canvas'
                  }`}
                >
                  <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${meta.badgeBg} ${meta.badgeText}`}>
                    <RoleIcon className="h-3.5 w-3.5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-ink truncate">{role.name}</p>
                    <p className="text-[10px] text-muted truncate">
                      {role.profile.employeeCode} · PIN {demoPin}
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
