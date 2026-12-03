import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useApp } from '../../context/AppContext'
import { cn } from '../../lib/utils'

interface ScrollRevealProps {
  children: ReactNode
  delay?: number
  className?: string
  direction?: 'up' | 'left' | 'right' | 'scale'
}

/**
 * Animates children into view when scrolled into the viewport using IntersectionObserver.
 * Respects both OS prefers-reduced-motion and the workspace reduceMotion preference.
 */
export function ScrollReveal({
  children,
  delay = 0,
  className,
  direction = 'up',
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
    if (!node || typeof IntersectionObserver === 'undefined') {
      setVisible(true)
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true)
            observer.unobserve(entry.target)
          }
        }
      },
      {
        threshold: 0.08,
        rootMargin: '0px 0px -16px 0px',
      },
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [preferences.reduceMotion])

  const hiddenTransform =
    direction === 'left'
      ? 'opacity-0 -translate-x-4'
      : direction === 'right'
        ? 'opacity-0 translate-x-4'
        : direction === 'scale'
          ? 'opacity-0 scale-[0.96] translate-y-2'
          : 'opacity-0 translate-y-4'

  return (
    <div
      ref={ref}
      style={{ transitionDelay: visible ? `${delay}ms` : '0ms' }}
      className={cn(
        'transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform',
        visible ? 'opacity-100 translate-x-0 translate-y-0 scale-100' : hiddenTransform,
        className,
      )}
    >
      {children}
    </div>
  )
}
