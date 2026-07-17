import { useEffect, useRef } from 'react'
import { trackEvent } from '../utils/analytics'

interface Props {
  name: string
  children: React.ReactNode
}

export default function TrackedSection({ name, children }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const hasTrackedRef = useRef(false)

  useEffect(() => {
    const element = ref.current
    if (!element) return

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !hasTrackedRef.current) {
            hasTrackedRef.current = true
            trackEvent('section_view', { section: name })
            observer.disconnect()
          }
        }
      },
      { threshold: 0.4 }
    )

    observer.observe(element)

    return () => {
      observer.disconnect()
    }
  }, [name])

  return <div ref={ref}>{children}</div>
}
