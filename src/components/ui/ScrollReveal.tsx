import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useApp } from '../../context/AppContext'
import { cn } from '../../lib/utils'

export type ScrollRevealDirection = 'up' | 'down' | 'left' | 'right' | 'scale' | 'clip' | 'flip'

interface ScrollRevealProps {
  children: ReactNode
  delay?: number
  duration?: number
  className?: string
  direction?: ScrollRevealDirection
  once?: boolean
}

type ObserverCallback = (isIntersecting: boolean) => void

// Shared IntersectionObserver pool keyed by `once` mode to avoid dozens of observers.
const sharedCallbacks = new WeakMap<Element, { cb: ObserverCallback; once: boolean }>()
let sharedObserver: IntersectionObserver | null = null

function getSharedObserver(): IntersectionObserver | null {
  if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') return null
  if (!sharedObserver) {
    sharedObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const record = sharedCallbacks.get(entry.target)
          if (!record) continue
          if (entry.isIntersecting) {
            record.cb(true)
            if (record.once) {
              sharedObserver?.unobserve(entry.target)
              sharedCallbacks.delete(entry.target)
            }
          } else if (!record.once) {
            record.cb(false)
          }
        }
      },
      {
        threshold: 0.04,
        rootMargin: '0px 0px -8px 0px',
      },
    )
  }
  return sharedObserver
}

function getScrollContainer(el: HTMLElement | null): HTMLElement | null {
  if (typeof window === 'undefined' || !el) return null
  let parent = el.parentElement
  while (parent) {
    const style = window.getComputedStyle(parent)
    if (/(auto|scroll)/.test(style.overflowY)) {
      return parent
    }
    parent = parent.parentElement
  }
  return null
}

/**
 * GPU-composited reveal animation (`transform` + `opacity` only — zero blur/clip repaint cost).
 * Respects OS prefers-reduced-motion and workspace reduceMotion preference.
 */
export function ScrollReveal({
  children,
  delay = 0,
  duration = 400,
  className,
  direction = 'up',
  once = true,
}: ScrollRevealProps) {
  const { preferences } = useApp()
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(() => preferences.reduceMotion)

  useEffect(() => {
    if (preferences.reduceMotion) {
      setVisible(true)
      return
    }

    const node = ref.current
    const obs = getSharedObserver()
    if (!node || !obs) {
      setVisible(true)
      return
    }

    sharedCallbacks.set(node, {
      once,
      cb: (inView) => setVisible(inView),
    })
    obs.observe(node)

    return () => {
      obs.unobserve(node)
      sharedCallbacks.delete(node)
    }
  }, [preferences.reduceMotion, once])

  const hiddenClasses =
    direction === 'left'
      ? 'opacity-0 -translate-x-4'
      : direction === 'right'
        ? 'opacity-0 translate-x-4'
        : direction === 'down'
          ? 'opacity-0 -translate-y-3'
          : direction === 'scale' || direction === 'flip'
            ? 'opacity-0 scale-[0.96] translate-y-2'
            : 'opacity-0 translate-y-3.5'

  return (
    <div
      ref={ref}
      style={{
        transitionDuration: `${duration}ms`,
        transitionDelay: visible ? `${delay}ms` : '0ms',
      }}
      className={cn(
        'transition-[transform,opacity] ease-[cubic-bezier(0.22,1,0.36,1)]',
        visible ? 'opacity-100 translate-x-0 translate-y-0 scale-100' : hiddenClasses,
        className,
      )}
    >
      {children}
    </div>
  )
}

interface ScrollParallaxProps {
  children?: ReactNode
  speed?: number
  className?: string
  style?: React.CSSProperties
}

/**
 * Lightweight GPU-composited parallax layer using passive scroll + rAF with zero React re-renders.
 */
export function ScrollParallax({ children, speed = 0.12, className, style }: ScrollParallaxProps) {
  const { preferences } = useApp()
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const node = ref.current
    if (!node || preferences.reduceMotion) return

    const container = getScrollContainer(node)
    let rafId = 0
    let scheduled = false

    const update = () => {
      scheduled = false
      const scrollTop = container ? container.scrollTop : window.scrollY
      const shift = Math.max(-28, Math.min(28, scrollTop * speed))
      node.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0)`
    }

    const onScroll = () => {
      if (scheduled) return
      scheduled = true
      rafId = requestAnimationFrame(update)
    }

    update()
    const target: HTMLElement | Window = container ?? window
    target.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(rafId)
      target.removeEventListener('scroll', onScroll)
    }
  }, [speed, preferences.reduceMotion])

  return (
    <div ref={ref} style={style} className={className}>
      {children}
    </div>
  )
}

export interface ScrollSectionItem {
  id: string
  label: string
}

interface CountUpValueProps {
  value: string | number
  duration?: number
  className?: string
}

// Single shared animation ticker for all CountUpValue instances (updates DOM directly: 0 React re-renders).
const activeCountUps = new Set<(now: number) => boolean>()
let countUpRafId = 0

function scheduleCountUp(tick: (now: number) => boolean) {
  activeCountUps.add(tick)
  if (!countUpRafId) {
    const loop = (now: number) => {
      for (const fn of Array.from(activeCountUps)) {
        if (!fn(now)) {
          activeCountUps.delete(fn)
        }
      }
      if (activeCountUps.size > 0) {
        countUpRafId = requestAnimationFrame(loop)
      } else {
        countUpRafId = 0
      }
    }
    countUpRafId = requestAnimationFrame(loop)
  }
}

/**
 * Smoothly animates numeric values directly via DOM textContent when scrolled into view
 * (single shared rAF loop, zero React re-renders during scroll).
 */
export function CountUpValue({ value, duration = 450, className }: CountUpValueProps) {
  const { preferences } = useApp()
  const raw = String(value)
  const ref = useRef<HTMLSpanElement>(null)
  const [triggered, setTriggered] = useState(() => preferences.reduceMotion)

  const parsed = useMemo(() => {
    const matches = Array.from(raw.matchAll(/\d+(?:\.\d+)?/g))
    if (matches.length === 0) return null
    return {
      parts: raw.split(/\d+(?:\.\d+)?/),
      targets: matches.map((m) => Number(m[0])),
      decimals: matches.map((m) => (m[0].includes('.') ? m[0].split('.')[1].length : 0)),
    }
  }, [raw])

  useEffect(() => {
    if (preferences.reduceMotion) {
      setTriggered(true)
      return
    }
    const node = ref.current
    const obs = getSharedObserver()
    if (!node || !obs) {
      setTriggered(true)
      return
    }

    sharedCallbacks.set(node, {
      once: true,
      cb: (inView) => {
        if (inView) setTriggered(true)
      },
    })
    obs.observe(node)

    return () => {
      obs.unobserve(node)
      sharedCallbacks.delete(node)
    }
  }, [preferences.reduceMotion])

  useEffect(() => {
    const node = ref.current
    if (!node) return

    if (!triggered || !parsed || preferences.reduceMotion) {
      node.textContent = raw
      return
    }

    const start = performance.now()
    const tick = (now: number) => {
      const targetNode = ref.current
      if (!targetNode) return false
      const t = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - t, 3)

      let out = parsed.parts[0] ?? ''
      for (let i = 0; i < parsed.targets.length; i++) {
        const current = parsed.targets[i] * eased
        const dec = parsed.decimals[i]
        out += (dec > 0 ? current.toFixed(dec) : Math.round(current).toString()) + (parsed.parts[i + 1] ?? '')
      }
      targetNode.textContent = out

      if (t >= 1) {
        targetNode.textContent = raw
        return false
      }
      return true
    }

    scheduleCountUp(tick)
    return () => {
      activeCountUps.delete(tick)
    }
  }, [triggered, parsed, raw, duration, preferences.reduceMotion])

  return (
    <span ref={ref} className={className}>
      {raw}
    </span>
  )
}
