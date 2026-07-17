import { useCallback, useEffect, useRef } from 'react'
import { trackEvent } from '../utils/analytics'

const THRESHOLDS = [25, 50, 75, 90]

export function useScrollDepthTracking() {
  const trackedRef = useRef<Set<number>>(new Set())

  const handleScroll = useCallback(() => {
    const scrollY = window.scrollY
    const innerHeight = window.innerHeight
    const scrollHeight = document.documentElement.scrollHeight

    const percent = ((scrollY + innerHeight) / scrollHeight) * 100

    for (const threshold of THRESHOLDS) {
      if (percent >= threshold && !trackedRef.current.has(threshold)) {
        trackedRef.current.add(threshold)
        trackEvent('scroll_depth', { percent: threshold })
      }
    }
  }, [])

  useEffect(() => {
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', handleScroll)
    }
  }, [handleScroll])
}
