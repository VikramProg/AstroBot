import { Moon, Sparkles, X } from 'lucide-react'
import ThemeToggle from './ThemeToggle'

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
          >
            <X className="h-4 w-4 text-mystic-400/70 transition-colors hover:text-gold-400" />
          </a>
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}
