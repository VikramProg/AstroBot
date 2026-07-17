import { Moon, Sun } from 'lucide-react'
import { useTheme } from '../hooks/useTheme'
import { trackEvent } from '../utils/analytics'

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()
  const isLight = theme === 'light'

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isLight}
      aria-label="Toggle light / dark theme"
      onClick={() => {
        trackEvent('theme_toggle', { theme: isLight ? 'dark' : 'light' })
        toggleTheme()
      }}
      className="relative flex h-8 w-16 items-center rounded-full border border-cosmic-600 bg-cosmic-800 px-1 transition-colors"
    >
      <span
        className={`flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-mystic-500 to-gold-500 shadow-sm transition-transform duration-200 ${
          isLight ? 'translate-x-8' : 'translate-x-0'
        }`}
      >
        {isLight ? (
          <Sun className="h-3.5 w-3.5 text-cosmic-950" strokeWidth={2.5} />
        ) : (
          <Moon className="h-3.5 w-3.5 text-cosmic-950" strokeWidth={2.5} />
        )}
      </span>
    </button>
  )
}
