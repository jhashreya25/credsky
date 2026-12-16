import { useEffect, useRef, useState } from 'react'

/** Tracks the user's reduced-motion preference. */
export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  })

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = (event) => setReduced(event.matches)
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])

  return reduced
}

/**
 * Smoothly eases a numeric reading toward its target (easeOutCubic).
 * Returns null when the target is missing so callers can show an unavailable
 * state, and returns the target directly when motion is reduced.
 */
export function useCountUp(target, duration = 950) {
  const reduced = usePrefersReducedMotion()
  const valid = typeof target === 'number' && Number.isFinite(target)
  const [value, setValue] = useState(null)
  const fromRef = useRef(null)

  useEffect(() => {
    if (!valid) {
      fromRef.current = null
      return undefined
    }
    if (reduced || typeof requestAnimationFrame === 'undefined') {
      fromRef.current = target
      return undefined
    }

    const from = fromRef.current ?? 0
    const start = performance.now()
    let raf = 0

    const tick = (now) => {
      const progress = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - progress, 3)
      setValue(progress < 1 ? from + (target - from) * eased : target)
      if (progress < 1) {
        raf = requestAnimationFrame(tick)
      } else {
        fromRef.current = target
      }
    }

    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target, duration, reduced, valid])

  if (!valid) return null
  if (reduced || typeof requestAnimationFrame === 'undefined') return target
  return value ?? 0
}
