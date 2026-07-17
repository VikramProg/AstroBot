import { useEffect, useState } from 'react'

const STORAGE_KEY = 'cookie_consent'

function updateConsent(status: string) {
  if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
    const value = status === 'granted' ? 'granted' : 'denied'
    window.gtag('consent', 'update', {
      analytics_storage: value,
      ad_storage: value,
    })
  }
}

export default function CookieConsent() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) {
      setVisible(true)
    } else {
      updateConsent(stored)
    }
  }, [])

  function handleChoice(status: string) {
    localStorage.setItem(STORAGE_KEY, status)
    updateConsent(status)
    setVisible(false)
  }

  if (!visible) return null

  return (
    <div className="fixed bottom-4 left-4 right-4 z-50 md:left-1/2 md:right-auto md:max-w-xl md:-translate-x-1/2">
      <div className="flex flex-col gap-3 rounded-2xl border border-cosmic-600 bg-cosmic-800 p-4 shadow-xl shadow-mystic-900/30 md:flex-row md:items-center">
        <div className="flex-1 text-sm text-mystic-300">
          We use cookies to understand usage and improve AstroBot. Your birth
          chart data never leaves your device.
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => handleChoice('denied')}
            className="rounded-lg border border-cosmic-600 px-3 py-1.5 text-sm text-mystic-400/80 hover:bg-cosmic-700"
          >
            Decline
          </button>
          <button
            type="button"
            onClick={() => handleChoice('granted')}
            className="rounded-lg bg-gradient-to-r from-mystic-500 to-gold-500 px-3 py-1.5 text-sm font-medium text-cosmic-950 hover:opacity-90"
          >
            Allow
          </button>
        </div>
      </div>
    </div>
  )
}
