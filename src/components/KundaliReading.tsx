import { useState } from 'react'
import type { ChartData } from '../services/astrologyEngine'
import { calculatePanchang } from '../services/panchang'
import { LANGUAGES, translate, type LangCode } from '../services/translations'
import { trackEvent } from '../utils/analytics'

interface Props {
  chart: ChartData
}

interface Row {
  label: string
  value: string
}

export default function KundaliReading({ chart }: Props) {
  const [lang, setLang] = useState<LangCode>('en')
  const p = calculatePanchang(chart)
  const t = (term: string) => translate(term, lang)

  const rows: Row[] = [
    { label: `${t('Rashi')} (${t('Moon Sign')})`, value: t(p.rashi) },
    { label: t('Rashi Lord'), value: t(p.rashiLord) },
    { label: t('Nakshatra'), value: t(p.nakshatra) },
    { label: t('Nakshatra Pada'), value: String(p.nakshatraPada) },
    { label: t('Nakshatra Lord'), value: t(p.nakshatraLord) },
    { label: `${t('Naam Rashi')} (${t('Birth Syllable')})`, value: p.naamRashiSyllable },
    { label: t('Gan'), value: t(p.gan) },
    { label: t('Nadi'), value: t(p.nadi) },
    { label: t('Varna'), value: t(p.varna) },
    { label: t('Yoni'), value: t(p.yoni) },
    { label: t('Vashya'), value: t(p.vashya) },
    { label: t('Tithi'), value: `${t(p.tithi)} (${t(p.tithiPaksha)} ${t('Paksha')})` },
    { label: t('Yoga'), value: t(p.yoga) },
  ]

  return (
    <div className="rounded-2xl border border-cosmic-700/60 bg-cosmic-900/50 p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-medium tracking-wide text-mystic-300 uppercase">
            {t('Kundali Reading')}
          </h3>
          <p className="mt-1 text-xs text-mystic-400/60">
            Panchang-based birth details derived from your Moon's sidereal position.
          </p>
        </div>

        <label className="flex items-center gap-2 text-xs text-mystic-400/70">
          {t('Language')}
          <select
            value={lang}
            onChange={(e) => {
              trackEvent('language_change', { component: 'kundali_reading', lang: e.target.value })
              setLang(e.target.value as LangCode)
            }}
            className="rounded-md border border-cosmic-600 bg-cosmic-800 px-2 py-1 text-xs text-mystic-200 focus:outline-none"
          >
            {LANGUAGES.map(({ code, label }) => (
              <option key={code} value={code}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {rows.map((row, i) => (
          <div
            key={i}
            className="rounded-lg border border-cosmic-700/40 bg-cosmic-950/40 px-4 py-3"
          >
            <dt className="text-[11px] tracking-wide text-mystic-400/70 uppercase">
              {row.label}
            </dt>
            <dd className="mt-1 text-sm font-medium text-gold-400">{row.value}</dd>
          </div>
        ))}
      </dl>

      <p className="mt-4 text-[11px] text-mystic-400/50">
        Naming syllables, Nadi, Vashya, and non-English transliterations follow common classical
        conventions and may vary slightly by regional tradition — consult a family priest or
        panchang for ceremonial use.
      </p>
    </div>
  )
}
