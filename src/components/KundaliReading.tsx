import type { ChartData } from '../services/astrologyEngine'
import { calculatePanchang } from '../services/panchang'

interface Props {
  chart: ChartData
}

interface Row {
  label: string
  value: string
}

export default function KundaliReading({ chart }: Props) {
  const p = calculatePanchang(chart)

  const rows: Row[] = [
    { label: 'Rashi (Moon Sign)', value: p.rashi },
    { label: 'Rashi Lord', value: p.rashiLord },
    { label: 'Nakshatra', value: p.nakshatra },
    { label: 'Nakshatra Pada', value: String(p.nakshatraPada) },
    { label: 'Nakshatra Lord', value: p.nakshatraLord },
    { label: 'Naam Rashi (Birth Syllable)', value: p.naamRashiSyllable },
    { label: 'Gan', value: p.gan },
    { label: 'Nadi', value: p.nadi },
    { label: 'Varna', value: p.varna },
    { label: 'Yoni', value: p.yoni },
    { label: 'Vashya', value: p.vashya },
    { label: 'Tithi', value: `${p.tithi} (${p.tithiPaksha} Paksha)` },
    { label: 'Yoga', value: p.yoga },
  ]

  return (
    <div className="rounded-2xl border border-cosmic-700/60 bg-cosmic-900/50 p-6">
      <h3 className="mb-1 text-sm font-medium tracking-wide text-mystic-300 uppercase">
        Kundali Reading
      </h3>
      <p className="mb-4 text-xs text-mystic-400/60">
        Panchang-based birth details derived from your Moon's sidereal position.
      </p>

      <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {rows.map((row) => (
          <div
            key={row.label}
            className="rounded-lg border border-cosmic-700/40 bg-cosmic-950/40 px-4 py-3"
          >
            <dt className="text-[11px] tracking-wide text-mystic-400/70 uppercase">
              {row.label}
            </dt>
            <dd className="mt-1 text-sm font-medium text-[#e6c85e]">{row.value}</dd>
          </div>
        ))}
      </dl>

      <p className="mt-4 text-[11px] text-mystic-400/50">
        Naming syllables, Nadi, and Vashya follow common classical conventions and may vary
        slightly by regional tradition — consult a family priest or panchang for ceremonial use.
      </p>
    </div>
  )
}
