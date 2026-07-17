import { useState } from 'react'
import type { ChartData } from '../../services/astrologyEngine'
import NorthIndianChart from './NorthIndianChart'
import SouthIndianChart from './SouthIndianChart'
import { trackEvent } from '../../utils/analytics'

interface Props {
  chart: ChartData
}

type ChartStyle = 'north' | 'south'

export default function KundaliChart({ chart }: Props) {
  const [style, setStyle] = useState<ChartStyle>('north')

  return (
    <div className="rounded-2xl border border-cosmic-700/60 bg-cosmic-900/50 p-6">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-medium tracking-wide text-mystic-300 uppercase">
          Kundali Chart
        </h3>
        <div className="flex rounded-lg border border-cosmic-600 bg-cosmic-800 p-1 text-xs">
          <button
            type="button"
            onClick={() => {
              trackEvent('chart_style_change', { style: 'north' })
              setStyle('north')
            }}
            className={`rounded-md px-3 py-1 transition-colors ${
              style === 'north'
                ? 'bg-mystic-500 text-cosmic-950'
                : 'text-mystic-400 hover:text-mystic-200'
            }`}
          >
            North Indian
          </button>
          <button
            type="button"
            onClick={() => {
              trackEvent('chart_style_change', { style: 'south' })
              setStyle('south')
            }}
            className={`rounded-md px-3 py-1 transition-colors ${
              style === 'south'
                ? 'bg-mystic-500 text-cosmic-950'
                : 'text-mystic-400 hover:text-mystic-200'
            }`}
          >
            South Indian
          </button>
        </div>
      </div>

      <div className="mx-auto aspect-square w-full max-w-md">
        {style === 'north' ? (
          <NorthIndianChart chart={chart} />
        ) : (
          <SouthIndianChart chart={chart} />
        )}
      </div>
    </div>
  )
}
