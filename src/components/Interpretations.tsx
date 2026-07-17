import { useState } from 'react'
import type { ChartData } from '../services/astrologyEngine'
import { calculateInterpretations, type DashaPeriod, type DoshaResult } from '../services/interpretations'
import { LANGUAGES, translate, type LangCode } from '../services/translations'
import { trackEvent } from '../utils/analytics'

interface Props {
  chart: ChartData
  birthUtcDate: Date
}

function formatDate(date: Date): string {
  return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
}

const MANGAL_PRESENT_TEMPLATE =
  'Mars occupies your house {house} from {source}, one of the positions classically associated with Mangal Dosha — often linked to friction in marital or partnership matters.'
const MANGAL_ABSENT_TEMPLATE =
  'Mars is not placed in a house classically associated with Mangal Dosha from either Lagna or Moon.'
const KAALSARP_PRESENT_TEMPLATE =
  'All seven classical planets fall on one side of the Rahu-Ketu axis, the classical signature of Kaal Sarp Dosha — traditionally linked to delays followed by sudden turns of fortune.'
const KAALSARP_ABSENT_TEMPLATE =
  'The classical planets are spread across both sides of the Rahu-Ketu axis, so Kaal Sarp Dosha is not indicated.'
const LAGNA_TEMPLATE = 'With {sign} Ascendant, you tend to come across as {trait}.'

function doshaDescription(dosha: DoshaResult, t: (term: string) => string): string {
  if (dosha.name === 'Mangal Dosha') {
    if (!dosha.present) return t(MANGAL_ABSENT_TEMPLATE)
    return t(MANGAL_PRESENT_TEMPLATE)
      .replace('{house}', String(dosha.house))
      .replace('{source}', t(dosha.source!))
  }
  return dosha.present ? t(KAALSARP_PRESENT_TEMPLATE) : t(KAALSARP_ABSENT_TEMPLATE)
}

function DashaRow({ period, t }: { period: DashaPeriod; t: (term: string) => string }) {
  return (
    <div
      className={`flex items-center justify-between rounded-lg border px-4 py-2 text-sm ${
        period.current
          ? 'border-gold-400/60 bg-gold-400/10'
          : 'border-cosmic-700/40 bg-cosmic-950/40'
      }`}
    >
      <span className="font-medium text-mystic-200">
        {t(period.lord)} {period.current && <span className="text-xs text-gold-400">({t('current')})</span>}
      </span>
      <span className="text-xs text-mystic-400/70">
        {formatDate(period.startDate)} – {formatDate(period.endDate)}
      </span>
    </div>
  )
}

export default function Interpretations({ chart, birthUtcDate }: Props) {
  const [lang, setLang] = useState<LangCode>('en')
  const result = calculateInterpretations(chart, birthUtcDate)
  const t = (term: string) => translate(term, lang)

  return (
    <div className="rounded-2xl border border-cosmic-700/60 bg-cosmic-900/50 p-6">
      <div className="mb-1 flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-sm font-medium tracking-wide text-mystic-300 uppercase">
          {t('Interpretations')}
        </h3>

        <label className="flex items-center gap-2 text-xs text-mystic-400/70">
          {t('Language')}
          <select
            value={lang}
            onChange={(e) => {
              trackEvent('language_change', { component: 'interpretations', lang: e.target.value })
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

      <p className="mt-1 mb-6 text-xs text-mystic-400/60">
        Rule-based readings derived from your chart. Classical astrology is interpretive —
        treat these as a starting point for reflection, not a definitive forecast.
      </p>

      <section className="mb-6">
        <h4 className="mb-2 text-xs font-medium tracking-wide text-mystic-400/80 uppercase">
          {t('Ascendant (Lagna) Summary')}
        </h4>
        <p className="rounded-lg border border-cosmic-700/40 bg-cosmic-950/40 px-4 py-3 text-sm text-mystic-200">
          {t(LAGNA_TEMPLATE)
            .replace('{sign}', t(result.lagnaSummary.signName))
            .replace('{trait}', t(result.lagnaSummary.trait))}
        </p>
      </section>

      <section className="mb-6">
        <h4 className="mb-2 text-xs font-medium tracking-wide text-mystic-400/80 uppercase">
          {t('Doshas')}
        </h4>
        <div className="grid gap-2 sm:grid-cols-2">
          {result.doshas.map((dosha) => (
            <div
              key={dosha.name}
              className={`rounded-lg border px-4 py-3 text-sm ${
                dosha.present
                  ? 'border-gold-400/50 bg-gold-400/5'
                  : 'border-cosmic-700/40 bg-cosmic-950/40'
              }`}
            >
              <div className="mb-1 flex items-center justify-between">
                <span className="font-medium text-mystic-200">{t(dosha.name)}</span>
                <span className={dosha.present ? 'text-gold-400' : 'text-mystic-400/60'}>
                  {dosha.present ? t('Present') : t('Not present')}
                </span>
              </div>
              <p className="text-xs text-mystic-400/80">{doshaDescription(dosha, t)}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mb-6">
        <h4 className="mb-2 text-xs font-medium tracking-wide text-mystic-400/80 uppercase">
          {t('Vimshottari Mahadasha Timeline')}
        </h4>
        <div className="grid gap-2">
          {result.dashaPeriods.map((period, i) => (
            <DashaRow key={i} period={period} t={t} />
          ))}
        </div>
      </section>

      <section>
        <h4 className="mb-2 text-xs font-medium tracking-wide text-mystic-400/80 uppercase">
          {t('Planet Placements')}
        </h4>
        <div className="grid gap-2 sm:grid-cols-2">
          {result.planetInterpretations.map((p) => (
            <div
              key={p.planet}
              className="rounded-lg border border-cosmic-700/40 bg-cosmic-950/40 px-4 py-3 text-xs text-mystic-300"
            >
              <div className="mb-2 text-sm font-medium text-mystic-200">
                {t(p.planet)} — {t(p.sign)} ({t('House')} {p.house})
              </div>
              <div className="space-y-1">
                <p>
                  <span className="text-mystic-400/70">{t('Signifies')}: </span>
                  {t(p.signification)}
                </p>
                <p>
                  <span className="text-mystic-400/70">{t('Expression')}: </span>
                  {t(p.trait)}
                </p>
                <p>
                  <span className="text-mystic-400/70">{t('Affects')}: </span>
                  {t(p.lifeArea)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
