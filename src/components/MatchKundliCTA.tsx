import { useState } from 'react'
import { Heart } from 'lucide-react'
import { trackEvent } from '../utils/analytics'

export default function MatchKundliCTA() {
  const [clicked, setClicked] = useState(false)

  function handleClick() {
    trackEvent('match_kundli_click')
    setClicked(true)
  }

  return (
    <div className="rounded-2xl border border-cosmic-700/60 bg-cosmic-900/50 p-6 text-center shadow-xl shadow-mystic-900/20">
      <p className="mb-3 text-sm text-mystic-400/70">
        Planning a marriage? Check compatibility between two birth charts.
      </p>
      <button
        type="button"
        onClick={handleClick}
        disabled={clicked}
        className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-mystic-500 to-gold-500 px-5 py-2.5 font-medium text-cosmic-950 transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-70"
      >
        <Heart className="h-4 w-4" />
        Match Kundli
      </button>
      {clicked && (
        <p className="mt-3 text-sm text-mystic-400/80">
          Kundli Matching is coming soon! We've noted your interest.
        </p>
      )}
    </div>
  )
}
