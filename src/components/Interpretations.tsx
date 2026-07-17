import type { ChartData } from '../services/astrologyEngine'
import { calculateInterpretations, type DashaPeriod } from '../services/interpretations'

interface Props {
  chart: ChartData
  birthUtcDate: Date
}

function formatDate(date: Date): string {
  return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
}

function DashaRow({ period }: { period: DashaPeriod }) {
  return (
    <div
      className={`flex items-center justify-between rounded-lg border px-4 py-2 text-sm ${
        period.current
          ? 'border-[#e6c85e]/60 bg-[#e6c85e]/10'
          : 'border-cosmic-700/40 bg-cosmic-950/40'
      }`}
    >
      <span className="font-medium text-mystic-200">
        {period.lord} {period.current && <span className="text-xs text-[#e6c85e]">(current)</span>}
      </span>
      <span className="text-xs text-mystic-400/70">
        {formatDate(period.startDate)} – {formatDate(period.endDate)}
      </span>
    </div>
  )
}

export default function Interpretations({ chart, birthUtcDate }: Props) {
  const result = calculateInterpretations(chart, birthUtcDate)

  return (
    <div className="rounded-2xl border border-cosmic-700/60 bg-cosmic-900/50 p-6">
      <h3 className="text-sm font-medium tracking-wide text-mystic-300 uppercase">
        Interpretations
      </h3>
      <p className="mt-1 mb-6 text-xs text-mystic-400/60">
        Rule-based readings derived from your chart. Classical astrology is interpretive —
        treat these as a starting point for reflection, not a definitive forecast.
      </p>

      <section className="mb-6">
        <h4 className="mb-2 text-xs font-medium tracking-wide text-mystic-400/80 uppercase">
          Ascendant (Lagna) Summary
        </h4>
        <p className="rounded-lg border border-cosmic-700/40 bg-cosmic-950/40 px-4 py-3 text-sm text-mystic-200">
          {result.lagnaSummary}
        </p>
      </section>

      <section className="mb-6">
        <h4 className="mb-2 text-xs font-medium tracking-wide text-mystic-400/80 uppercase">
          Doshas
        </h4>
        <div className="grid gap-2 sm:grid-cols-2">
          {result.doshas.map((dosha) => (
            <div
              key={dosha.name}
              className={`rounded-lg border px-4 py-3 text-sm ${
                dosha.present
                  ? 'border-[#e6c85e]/50 bg-[#e6c85e]/5'
                  : 'border-cosmic-700/40 bg-cosmic-950/40'
              }`}
            >
              <div className="mb-1 flex items-center justify-between">
                <span className="font-medium text-mystic-200">{dosha.name}</span>
                <span className={dosha.present ? 'text-[#e6c85e]' : 'text-mystic-400/60'}>
                  {dosha.present ? 'Present' : 'Not present'}
                </span>
              </div>
              <p className="text-xs text-mystic-400/80">{dosha.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mb-6">
        <h4 className="mb-2 text-xs font-medium tracking-wide text-mystic-400/80 uppercase">
          Vimshottari Mahadasha Timeline
        </h4>
        <div className="grid gap-2">
          {result.dashaPeriods.map((period, i) => (
            <DashaRow key={i} period={period} />
          ))}
        </div>
      </section>

      <section>
        <h4 className="mb-2 text-xs font-medium tracking-wide text-mystic-400/80 uppercase">
          Planet Placements
        </h4>
        <div className="grid gap-2 sm:grid-cols-2">
          {result.planetInterpretations.map((p) => (
            <div
              key={p.planet}
              className="rounded-lg border border-cosmic-700/40 bg-cosmic-950/40 px-4 py-3 text-xs text-mystic-300"
            >
              {p.text}
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
