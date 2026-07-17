import { useState } from 'react'
import type { ChartData } from '../services/astrologyEngine'
import { calculateInterpretations } from '../services/interpretations'
import { answerQuestion, type PredictionCategory, type Timeframe } from '../services/predictions'
import { LANGUAGES, translate, type LangCode } from '../services/translations'
import { trackEvent } from '../utils/analytics'

interface Props {
  chart: ChartData
  birthUtcDate: Date
}

const CATEGORIES: PredictionCategory[] = ['marriage', 'finance', 'career', 'health']
const CATEGORY_LABEL: Record<PredictionCategory, string> = {
  marriage: 'Marriage',
  finance: 'Finance',
  career: 'Career',
  health: 'Health',
}

const TIMEFRAMES: Timeframe[] = ['this_month', 'this_year', 'next_month', 'next_year']
const TIMEFRAME_LABEL: Record<Timeframe, string> = {
  this_month: 'This Month',
  this_year: 'This Year',
  next_month: 'Next Month',
  next_year: 'Next Year',
}

const FACTOR_TEMPLATE: Record<string, string> = {
  dasha_mahadasha_support: 'Your current Mahadasha lord {lord} supports this area.',
  dasha_mahadasha_challenge: 'Your current Mahadasha lord {lord} calls for caution in this area.',
  dasha_antardasha_support: 'Your current Antardasha lord {lord} supports this area.',
  dasha_antardasha_challenge: 'Your current Antardasha lord {lord} calls for caution in this area.',
  transit_support: '{lord} transiting your house {house} is favorable for this area.',
  transit_challenge: '{lord} transiting your house {house} calls for caution in this area.',
}

const VERDICT_STYLE: Record<string, string> = {
  Favorable: 'border-gold-400/60 bg-gold-400/10 text-gold-400',
  Mixed: 'border-cosmic-600 bg-cosmic-800 text-mystic-200',
  'Exercise Caution': 'border-red-500/50 bg-red-500/10 text-red-300',
}

export default function PredictiveQA({ chart, birthUtcDate }: Props) {
  const [lang, setLang] = useState<LangCode>('en')
  const [category, setCategory] = useState<PredictionCategory>('marriage')
  const [timeframe, setTimeframe] = useState<Timeframe>('this_month')
  const t = (term: string) => translate(term, lang)

  const { dashaPeriods } = calculateInterpretations(chart, birthUtcDate)
  const answer = answerQuestion(chart, dashaPeriods, category, timeframe)

  return (
    <div className="rounded-2xl border border-cosmic-700/60 bg-cosmic-900/50 p-6">
      <div className="mb-1 flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-sm font-medium tracking-wide text-mystic-300 uppercase">
          {t('Ask a Question')}
        </h3>

        <label className="flex items-center gap-2 text-xs text-mystic-400/70">
          {t('Language')}
          <select
            value={lang}
            onChange={(e) => {
              trackEvent('language_change', { component: 'predictive_qa', lang: e.target.value })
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
        A simplified heuristic indicator based on your birth chart, current planetary transits
        (Gochar), and Vimshottari Dasha — not a substitute for a detailed consultation.
      </p>

      <div className="mb-4">
        <span className="mb-2 block text-xs font-medium tracking-wide text-mystic-400/80 uppercase">
          {t('Category')}
        </span>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => {
                trackEvent('predictive_category_select', { category: c })
                setCategory(c)
              }}
              className={`rounded-lg border px-4 py-2 text-sm transition ${
                category === c
                  ? 'border-gold-400/60 bg-gold-400/10 text-gold-400'
                  : 'border-cosmic-700/40 bg-cosmic-950/40 text-mystic-300 hover:border-cosmic-600'
              }`}
            >
              {t(CATEGORY_LABEL[c])}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-6">
        <label className="mb-2 block text-xs font-medium tracking-wide text-mystic-400/80 uppercase">
          {t('Timeframe')}
        </label>
        <select
          value={timeframe}
          onChange={(e) => {
            trackEvent('predictive_timeframe_select', { timeframe: e.target.value })
            setTimeframe(e.target.value as Timeframe)
          }}
          className="rounded-md border border-cosmic-600 bg-cosmic-800 px-3 py-2 text-sm text-mystic-200 focus:outline-none"
        >
          {TIMEFRAMES.map((tf) => (
            <option key={tf} value={tf}>
              {t(TIMEFRAME_LABEL[tf])}
            </option>
          ))}
        </select>
      </div>

      <div
        className={`mb-4 inline-block rounded-lg border px-4 py-2 text-sm font-medium ${VERDICT_STYLE[answer.verdict]}`}
      >
        {t(answer.verdict)}
      </div>

      <ul className="space-y-2">
        {answer.factors.map((factor, i) => (
          <li
            key={i}
            className="rounded-lg border border-cosmic-700/40 bg-cosmic-950/40 px-4 py-2 text-xs text-mystic-300"
          >
            {t(FACTOR_TEMPLATE[factor.key])
              .replace('{lord}', factor.lord ? t(factor.lord) : '')
              .replace('{house}', factor.house !== undefined ? String(factor.house) : '')}
          </li>
        ))}
      </ul>

      <p className="mt-4 text-[11px] text-mystic-400/50">
        This indicator uses your birth chart and the evaluation date only — your current
        physical location does not factor into transit or Dasha calculations.
      </p>
    </div>
  )
}
