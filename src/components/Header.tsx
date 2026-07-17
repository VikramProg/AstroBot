import { Moon, Sparkles } from 'lucide-react'
import ThemeToggle from './ThemeToggle'
import { trackEvent } from '../utils/analytics'

function TwitterBirdIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M23.643 4.937c-.835.37-1.732.62-2.675.733.962-.576 1.7-1.49 2.048-2.578-.913.542-1.926.938-3.004 1.15-.865-.92-2.096-1.494-3.46-1.494-2.62 0-4.744 2.122-4.744 4.744 0 .372.042.734.12 1.08-3.943-.198-7.44-2.086-9.783-4.958-.407.7-.64 1.512-.64 2.38 0 1.644.837 3.096 2.11 3.946-.777-.024-1.51-.238-2.15-.594v.06c0 2.294 1.634 4.206 3.802 4.64-.4.11-.82.168-1.253.168-.307 0-.605-.03-.897-.086.607 1.898 2.372 3.28 4.464 3.32-1.633 1.28-3.696 2.045-5.938 2.045-.386 0-.767-.023-1.14-.067 2.117 1.357 4.632 2.15 7.33 2.15 8.79 0 13.6-7.29 13.6-13.6 0-.207-.005-.413-.014-.618.937-.677 1.75-1.52 2.393-2.483z" />
    </svg>
  )
}

export default function Header() {
  return (
    <header className="border-b border-cosmic-700/60 bg-cosmic-900/40 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-mystic-500 to-gold-500">
            <Moon className="h-5 w-5 text-cosmic-950" strokeWidth={2.5} />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-mystic-300 tracking-wide">
              AstroBot
            </h1>
            <p className="text-xs text-mystic-400/70">Vedic Astrology Engine</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden items-center gap-1.5 text-xs text-gold-400/80 sm:flex">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Calculated 100% in your browser</span>
          </div>
          <a
            href="https://x.com/Eng_Vik_"
            target="_blank"
            rel="noopener noreferrer"
            title="X (Twitter) Profile"
            className="p-1"
            onClick={() => trackEvent('social_link_click', { platform: 'twitter' })}
          >
            <TwitterBirdIcon className="h-4 w-4 text-mystic-400/70 transition-colors hover:text-gold-400" />
          </a>
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}
