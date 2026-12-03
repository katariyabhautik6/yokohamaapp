import {
  Children,
  Fragment,
  isValidElement,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { createPortal } from 'react-dom'
import { Check, ChevronDown } from 'lucide-react'
import { cn } from '../../lib/utils'

export interface SelectOption {
  value: string
  label: string
  disabled?: boolean
}

export interface SelectChangeEvent {
  target: { value: string; name?: string }
  currentTarget: { value: string; name?: string }
}

export interface SelectProps {
  id?: string
  name?: string
  value?: string | number
  defaultValue?: string | number
  onChange?: (event: SelectChangeEvent) => void
  options?: SelectOption[]
  children?: ReactNode
  placeholder?: string
  className?: string
  disabled?: boolean
  required?: boolean
  'aria-label'?: string
  title?: string
}

function extractOptionsFromChildren(children: ReactNode): SelectOption[] {
  const collected: SelectOption[] = []

  Children.forEach(children, (child) => {
    if (!isValidElement(child)) return
    if (child.type === Fragment) {
      collected.push(...extractOptionsFromChildren((child.props as { children?: ReactNode }).children))
      return
    }
    if (child.type === 'option') {
      const props = child.props as { value?: string | number; children?: ReactNode; disabled?: boolean }
      const rawText = Children.toArray(props.children)
        .map((c) => (typeof c === 'string' || typeof c === 'number' ? String(c) : ''))
        .join('')
        .trim()
      const val = props.value !== undefined ? String(props.value) : rawText
      collected.push({
        value: val,
        label: rawText || val,
        disabled: props.disabled,
      })
    }
  })

  return collected
}

export function Select({
  id,
  name,
  value,
  defaultValue,
  onChange,
  options,
  children,
  placeholder,
  className,
  disabled = false,
  'aria-label': ariaLabel,
  title,
}: SelectProps) {
  const triggerRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  const resolvedOptions = useMemo<SelectOption[]>(() => {
    if (options && options.length > 0) return options
    return extractOptionsFromChildren(children)
  }, [options, children])

  const isControlled = value !== undefined
  const [internalValue, setInternalValue] = useState<string>(() =>
    defaultValue !== undefined ? String(defaultValue) : resolvedOptions[0]?.value ?? '',
  )
  const currentValue = isControlled ? String(value) : internalValue

  const [open, setOpen] = useState(false)
  const [menuStyle, setMenuStyle] = useState<{
    top: number
    left: number
    width: number
    placement: 'bottom' | 'top'
  }>({ top: 0, left: 0, width: 180, placement: 'bottom' })

  const selectedOption = resolvedOptions.find((opt) => opt.value === currentValue)
  const displayLabel = selectedOption?.label ?? (placeholder || resolvedOptions[0]?.label || 'Select...')

  const updatePosition = () => {
    const trigger = triggerRef.current
    if (!trigger) return
    const rect = trigger.getBoundingClientRect()
    const viewportW = window.innerWidth
    const viewportH = window.innerHeight
    const estimatedHeight = Math.min(resolvedOptions.length * 36 + 16, 260)
    const spaceBelow = viewportH - rect.bottom
    const spaceAbove = rect.top
    const placement: 'bottom' | 'top' =
      spaceBelow < estimatedHeight && spaceAbove > spaceBelow ? 'top' : 'bottom'

    const width = Math.min(Math.max(rect.width, 168), viewportW - 16)
    const left = Math.min(Math.max(8, rect.left), viewportW - width - 8)
    const top = placement === 'bottom' ? rect.bottom + 6 : rect.top - 6

    setMenuStyle({ top, left, width, placement })
  }

  useEffect(() => {
    if (!open) return
    updatePosition()

    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as Node
      if (triggerRef.current?.contains(target) || menuRef.current?.contains(target)) {
        return
      }
      setOpen(false)
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        triggerRef.current?.focus()
      }
    }

    const handleScrollOrResize = (event: Event) => {
      if (menuRef.current && event.target instanceof Node && menuRef.current.contains(event.target)) {
        return
      }
      updatePosition()
    }

    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    window.addEventListener('resize', handleScrollOrResize)
    window.addEventListener('scroll', handleScrollOrResize, true)

    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('resize', handleScrollOrResize)
      window.removeEventListener('scroll', handleScrollOrResize, true)
    }
  }, [open, resolvedOptions.length])

  const handleSelect = (opt: SelectOption) => {
    if (opt.disabled) return
    if (!isControlled) {
      setInternalValue(opt.value)
    }
    if (onChange) {
      const syntheticTarget = { value: opt.value, name }
      onChange({ target: syntheticTarget, currentTarget: syntheticTarget })
    }
    setOpen(false)
    triggerRef.current?.focus()
  }

  const hasCustomHeight = /\bh-\d|\bh-\[/.test(className ?? '')
  const hasCustomWidth = /\bw-|\bmax-w-/.test(className ?? '')
  const hasCustomBg = /\bbg-/.test(className ?? '')
  const hasCustomBorder = /\bborder-/.test(className ?? '')

  return (
    <>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        title={title}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => {
          if (disabled) return
          if (!open) updatePosition()
          setOpen((prev) => !prev)
        }}
        onKeyDown={(e) => {
          if (disabled) return
          if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
            if (!open) {
              e.preventDefault()
              updatePosition()
              setOpen(true)
            }
          }
        }}
        className={cn(
          'group inline-flex items-center justify-between gap-2 rounded-xl border px-3 text-left text-sm text-ink transition-all duration-200',
          'hover:border-brand/50 focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand',
          'disabled:cursor-not-allowed disabled:opacity-50',
          !hasCustomHeight && 'h-10',
          !hasCustomWidth && 'w-full',
          !hasCustomBg && 'bg-surface dark:bg-elevated',
          !hasCustomBorder && 'border-line',
          open && 'border-brand ring-2 ring-brand/20',
          className,
        )}
      >
        <span className={cn('min-w-0 truncate', !selectedOption && placeholder && 'text-muted/70')}>
          {displayLabel}
        </span>
        <ChevronDown
          className={cn(
            'h-4 w-4 shrink-0 text-muted transition-transform duration-200',
            open && 'rotate-180 text-brand',
          )}
          aria-hidden
        />
      </button>

      {open &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={menuRef}
            role="listbox"
            aria-label={ariaLabel || 'Options'}
            style={{
              position: 'fixed',
              left: `${menuStyle.left}px`,
              width: `${menuStyle.width}px`,
              top: menuStyle.placement === 'bottom' ? `${menuStyle.top}px` : undefined,
              bottom:
                menuStyle.placement === 'top'
                  ? `${window.innerHeight - menuStyle.top}px`
                  : undefined,
            }}
            className={cn(
              'z-[120] overflow-hidden rounded-2xl border border-line bg-elevated p-1.5 shadow-pop',
              menuStyle.placement === 'bottom' ? 'animate-dropdown-in' : 'animate-dropdown-up',
            )}
          >
            <div className="max-h-60 overflow-y-auto space-y-0.5">
              {resolvedOptions.length === 0 ? (
                <div className="px-3 py-2 text-xs text-muted">No options</div>
              ) : (
                resolvedOptions.map((opt) => {
                  const isSelected = opt.value === currentValue
                  return (
                    <button
                      key={`${opt.value}-${opt.label}`}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      disabled={opt.disabled}
                      onClick={() => handleSelect(opt)}
                      className={cn(
                        'flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs sm:text-sm transition-colors duration-150',
                        isSelected
                          ? 'bg-brand-soft text-brand font-semibold'
                          : 'text-ink hover:bg-canvas',
                        opt.disabled && 'cursor-not-allowed opacity-45',
                      )}
                    >
                      <span className="min-w-0 truncate">{opt.label}</span>
                      {isSelected && <Check className="h-3.5 w-3.5 shrink-0 text-brand" aria-hidden />}
                    </button>
                  )
                })
              )}
            </div>
          </div>,
          document.body,
        )}
    </>
  )
}
