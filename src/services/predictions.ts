import type { ChartData } from './astrologyEngine'
import { calculateTransitPositions } from './transits'
import { findActiveDasha, type DashaPeriod } from './interpretations'

export type PredictionCategory = 'marriage' | 'finance' | 'career' | 'health'
export type Timeframe = 'this_month' | 'this_year' | 'next_month' | 'next_year'

export interface PredictionFactor {
  key: string
  sign: 1 | -1
  lord?: string
  house?: number
}

export interface PredictionAnswer {
  verdict: 'Favorable' | 'Mixed' | 'Exercise Caution'
  factors: PredictionFactor[]
}

interface CategoryRule {
  houses: number[]
  supportive: string[]
  challenging: string[]
}

const CATEGORY_RULES: Record<PredictionCategory, CategoryRule> = {
  marriage: {
    houses: [7],
    supportive: ['Venus', 'Jupiter'],
    challenging: ['Saturn', 'Rahu', 'Ketu'],
  },
  finance: {
    houses: [2, 11],
    supportive: ['Jupiter', 'Venus', 'Mercury'],
    challenging: ['Saturn', 'Rahu', 'Ketu'],
  },
  career: {
    houses: [10, 6],
    supportive: ['Sun', 'Saturn', 'Mercury'],
    challenging: ['Rahu', 'Ketu'],
  },
  health: {
    houses: [1, 6, 8],
    supportive: ['Jupiter', 'Moon'],
    challenging: ['Saturn', 'Mars', 'Rahu', 'Ketu'],
  },
}

const MS_PER_DAY = 24 * 60 * 60 * 1000

function evaluationDateFor(timeframe: Timeframe): Date {
  const now = new Date()
  switch (timeframe) {
    case 'this_month':
    case 'this_year':
      return now
    case 'next_month':
      return new Date(now.getTime() + 30 * MS_PER_DAY)
    case 'next_year':
      return new Date(now.getTime() + 365 * MS_PER_DAY)
  }
}

const SLOW_TRANSIT_PLANETS = new Set(['Jupiter', 'Saturn', 'Rahu', 'Ketu'])
const FAST_SUPPORT_PLANETS = new Set(['Venus', 'Mercury', 'Sun'])
const FAST_CHALLENGE_PLANETS = new Set(['Mars'])

export function answerQuestion(
  chart: ChartData,
  dashaPeriods: DashaPeriod[],
  category: PredictionCategory,
  timeframe: Timeframe,
): PredictionAnswer {
  const rule = CATEGORY_RULES[category]
  const isMonthTimeframe = timeframe === 'this_month' || timeframe === 'next_month'
  const evalDate = evaluationDateFor(timeframe)

  let score = 0
  const factors: PredictionFactor[] = []

  const active = findActiveDasha(dashaPeriods, evalDate)
  if (active) {
    if (rule.supportive.includes(active.mahadashaLord)) {
      score += 2
      factors.push({ key: 'dasha_mahadasha_support', sign: 1, lord: active.mahadashaLord })
    } else if (rule.challenging.includes(active.mahadashaLord)) {
      score -= 2
      factors.push({ key: 'dasha_mahadasha_challenge', sign: -1, lord: active.mahadashaLord })
    }

    const antardashaWeight = isMonthTimeframe ? 2 : 1
    if (rule.supportive.includes(active.antardashaLord)) {
      score += antardashaWeight
      factors.push({ key: 'dasha_antardasha_support', sign: 1, lord: active.antardashaLord })
    } else if (rule.challenging.includes(active.antardashaLord)) {
      score -= antardashaWeight
      factors.push({ key: 'dasha_antardasha_challenge', sign: -1, lord: active.antardashaLord })
    }
  }

  const transits = calculateTransitPositions(chart, evalDate)
  const slowWeight = isMonthTimeframe ? 1 : 2

  for (const transit of transits) {
    if (!rule.houses.includes(transit.house)) continue

    if (SLOW_TRANSIT_PLANETS.has(transit.name)) {
      if (transit.name === 'Jupiter' && rule.supportive.includes('Jupiter')) {
        score += slowWeight
        factors.push({ key: 'transit_support', sign: 1, lord: transit.name, house: transit.house })
      } else if (transit.name !== 'Jupiter') {
        score -= slowWeight
        factors.push({ key: 'transit_challenge', sign: -1, lord: transit.name, house: transit.house })
      }
    } else if (isMonthTimeframe) {
      if (FAST_SUPPORT_PLANETS.has(transit.name)) {
        score += 1
        factors.push({ key: 'transit_support', sign: 1, lord: transit.name, house: transit.house })
      } else if (FAST_CHALLENGE_PLANETS.has(transit.name)) {
        score -= 1
        factors.push({ key: 'transit_challenge', sign: -1, lord: transit.name, house: transit.house })
      }
    }
  }

  const verdict: PredictionAnswer['verdict'] =
    score >= 2 ? 'Favorable' : score <= -2 ? 'Exercise Caution' : 'Mixed'

  return { verdict, factors }
}
