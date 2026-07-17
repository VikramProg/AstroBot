import type { ChartData } from '../services/astrologyEngine'

interface Props {
  chart: ChartData
}

export default function ChartDebugPanel({ chart }: Props) {
  return (
    <div className="rounded-2xl border border-cosmic-700/60 bg-cosmic-900/50 p-6">
      <h3 className="mb-2 text-sm font-medium tracking-wide text-mystic-300 uppercase">
        Computed Chart Data (Debug Readout)
      </h3>
      <p className="mb-4 text-xs text-mystic-400/60">
        Raw output from the astrology engine — Lahiri sidereal positions, signs, and
        whole-sign houses. Will be replaced by the Kundali chart visualization.
      </p>
      <pre className="max-h-[480px] overflow-auto rounded-lg bg-cosmic-950/60 p-4 text-xs text-mystic-300">
        {JSON.stringify(chart, null, 2)}
      </pre>
    </div>
  )
}
