import type { ChartData } from './astrologyEngine'
import { calculateSiderealPositionsForDate, houseFromAscendant } from './astrologyEngine'

export interface TransitPosition {
  name: string
  sign: number
  signName: string
  house: number
}

/**
 * Gochar (transit): where each graha sits *now* (or at any given date)
 * relative to the natal chart's fixed whole-sign houses. Only the natal
 * ascendant sign and the evaluation date matter — not the observer's current
 * location, since sidereal sign placement is location-independent.
 */
export function calculateTransitPositions(chart: ChartData, date: Date): TransitPosition[] {
  return calculateSiderealPositionsForDate(date).map((p) => ({
    ...p,
    house: houseFromAscendant(p.sign, chart.ascendant.sign),
  }))
}
