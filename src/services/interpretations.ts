import type { ChartData, PlanetPosition } from './astrologyEngine'

function normalize360(deg: number): number {
  const r = deg % 360
  return r < 0 ? r + 360 : r
}

// --- Planet-in-sign & planet-in-house interpretations ---

const PLANET_SIGNIFICATION: Record<string, string> = {
  Sun: 'soul, vitality, and authority',
  Moon: 'mind, emotions, and instinctive reactions',
  Mars: 'drive, courage, and assertiveness',
  Mercury: 'intellect, communication, and analysis',
  Jupiter: 'wisdom, growth, and good fortune',
  Venus: 'love, beauty, and relationships',
  Saturn: 'discipline, endurance, and karmic responsibility',
  Rahu: 'ambition, desire, and unconventional drive',
  Ketu: 'detachment, past-life karma, and spiritual inclination',
}

const SIGN_TRAIT: Record<string, string> = {
  Aries: 'a bold, pioneering',
  Taurus: 'a steady, comfort-seeking',
  Gemini: 'a curious, communicative',
  Cancer: 'an emotional, protective',
  Leo: 'a confident, expressive',
  Virgo: 'an analytical, meticulous',
  Libra: 'a diplomatic, harmony-seeking',
  Scorpio: 'an intense, transformative',
  Sagittarius: 'an adventurous, philosophical',
  Capricorn: 'a disciplined, ambitious',
  Aquarius: 'an unconventional, idealistic',
  Pisces: 'an intuitive, compassionate',
}

const HOUSE_LIFE_AREA: Record<number, string> = {
  1: 'your self, personality, and physical body',
  2: 'your wealth, family, and speech',
  3: 'your courage, siblings, and communication',
  4: 'your home, mother, and inner peace',
  5: 'your children, creativity, and intelligence',
  6: 'your health, obstacles, and daily struggles',
  7: 'your partnerships and marriage',
  8: 'transformation, secrets, and longevity',
  9: 'your fortune, higher learning, and dharma',
  10: 'your career and public standing',
  11: 'your gains, aspirations, and social circle',
  12: 'losses, expenditure, and spiritual liberation',
}

const HOUSE_ORDINAL: Record<number, string> = {
  1: '1st', 2: '2nd', 3: '3rd', 4: '4th', 5: '5th', 6: '6th',
  7: '7th', 8: '8th', 9: '9th', 10: '10th', 11: '11th', 12: '12th',
}

export interface PlanetInterpretation {
  planet: string
  sign: string
  house: number
  text: string
}

function interpretPlanet(planet: PlanetPosition): PlanetInterpretation {
  const text =
    `${planet.name} in ${planet.signName} in your ${HOUSE_ORDINAL[planet.house]} house: ` +
    `its influence over ${PLANET_SIGNIFICATION[planet.name]} expresses in ${SIGN_TRAIT[planet.signName]} way, ` +
    `coloring ${HOUSE_LIFE_AREA[planet.house]}.`

  return { planet: planet.name, sign: planet.signName, house: planet.house, text }
}

// --- Dosha detection ---

export interface DoshaResult {
  name: string
  present: boolean
  description: string
}

const MANGAL_DOSHA_HOUSES = new Set([1, 2, 4, 7, 8, 12])

function detectMangalDosha(chart: ChartData): DoshaResult {
  const mars = chart.planets.find((p) => p.name === 'Mars')!
  const moon = chart.planets.find((p) => p.name === 'Moon')!

  const fromLagna = MANGAL_DOSHA_HOUSES.has(mars.house)
  const houseFromMoon = ((mars.sign - moon.sign + 12) % 12) + 1
  const fromMoon = MANGAL_DOSHA_HOUSES.has(houseFromMoon)

  const present = fromLagna || fromMoon
  const source = fromLagna && fromMoon ? 'Lagna and Moon' : fromLagna ? 'Lagna' : 'Moon'

  return {
    name: 'Mangal Dosha',
    present,
    description: present
      ? `Mars occupies your ${HOUSE_ORDINAL[mars.house]} house from ${source}, one of the positions classically associated with Mangal Dosha — often linked to friction in marital or partnership matters.`
      : 'Mars is not placed in a house classically associated with Mangal Dosha from either Lagna or Moon.',
  }
}

function detectKaalSarpDosha(chart: ChartData): DoshaResult {
  const rahu = chart.planets.find((p) => p.name === 'Rahu')!
  const classicalPlanets = chart.planets.filter(
    (p) => p.name !== 'Rahu' && p.name !== 'Ketu',
  )

  const diffs = classicalPlanets.map((p) => normalize360(p.siderealLongitude - rahu.siderealLongitude))
  const present = diffs.every((d) => d < 180) || diffs.every((d) => d > 180)

  return {
    name: 'Kaal Sarp Dosha',
    present,
    description: present
      ? 'All seven classical planets fall on one side of the Rahu-Ketu axis, the classical signature of Kaal Sarp Dosha — traditionally linked to delays followed by sudden turns of fortune.'
      : 'The classical planets are spread across both sides of the Rahu-Ketu axis, so Kaal Sarp Dosha is not indicated.',
  }
}

// --- Vimshottari Dasha ---

const DASHA_LORD_ORDER = [
  'Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury',
]

const DASHA_YEARS: Record<string, number> = {
  Ketu: 7, Venus: 20, Sun: 6, Moon: 10, Mars: 7,
  Rahu: 18, Jupiter: 16, Saturn: 19, Mercury: 17,
}

const NAKSHATRA_SPAN = 360 / 27
const MS_PER_YEAR = 365.25 * 24 * 60 * 60 * 1000

export interface DashaPeriod {
  lord: string
  startDate: Date
  endDate: Date
  years: number
  current: boolean
}

function calculateVimshottariDasha(chart: ChartData, birthUtcDate: Date): DashaPeriod[] {
  const moon = chart.planets.find((p) => p.name === 'Moon')!
  const moonLon = normalize360(moon.siderealLongitude)
  const nakshatraIdx = Math.floor(moonLon / NAKSHATRA_SPAN)
  const positionInNakshatra = moonLon - nakshatraIdx * NAKSHATRA_SPAN
  const fractionElapsed = positionInNakshatra / NAKSHATRA_SPAN

  const startLordIdx = nakshatraIdx % 9
  const startLord = DASHA_LORD_ORDER[startLordIdx]
  const firstPeriodYears = DASHA_YEARS[startLord] * (1 - fractionElapsed)

  const now = new Date()
  const periods: DashaPeriod[] = []
  let cursor = birthUtcDate

  for (let i = 0; i < 9; i++) {
    const lord = DASHA_LORD_ORDER[(startLordIdx + i) % 9]
    const years = i === 0 ? firstPeriodYears : DASHA_YEARS[lord]
    const startDate = cursor
    const endDate = new Date(startDate.getTime() + years * MS_PER_YEAR)
    periods.push({
      lord,
      startDate,
      endDate,
      years,
      current: now >= startDate && now < endDate,
    })
    cursor = endDate
  }

  return periods
}

// --- Ascendant / Lagna personality summary ---

const LAGNA_SUMMARY: Record<string, string> = {
  Aries: 'With Aries rising, you come across as energetic, direct, and quick to act — a natural initiator who prefers leading to following, sometimes at the cost of patience.',
  Taurus: 'With Taurus rising, you project calm, reliable strength — grounded, comfort-loving, and slow to change course once you commit to something.',
  Gemini: 'With Gemini rising, you come across as curious, witty, and quick-minded — adaptable in conversation and energized by variety and new ideas.',
  Cancer: 'With Cancer rising, you appear nurturing and emotionally attuned — protective of loved ones, home-oriented, and sensitive to the moods around you.',
  Leo: 'With Leo rising, you carry natural warmth and presence — confident, generous, and drawn to recognition and leadership roles.',
  Virgo: 'With Virgo rising, you come across as precise, practical, and detail-oriented — a careful analyzer who takes pride in doing things properly.',
  Libra: 'With Libra rising, you project charm and diplomacy — a natural mediator who values balance, fairness, and pleasant surroundings.',
  Scorpio: 'With Scorpio rising, you carry quiet intensity — private, perceptive, and resilient, with a strong will beneath a composed exterior.',
  Sagittarius: 'With Sagittarius rising, you come across as optimistic and adventurous — drawn to big ideas, travel, and philosophical exploration.',
  Capricorn: 'With Capricorn rising, you project seriousness and ambition — disciplined, patient, and focused on long-term achievement.',
  Aquarius: 'With Aquarius rising, you come across as independent and original — drawn to unconventional ideas and improving things for the collective.',
  Pisces: 'With Pisces rising, you carry a gentle, imaginative presence — intuitive, empathetic, and inclined toward art or spirituality.',
}

// --- Public API ---

export interface Interpretations {
  planetInterpretations: PlanetInterpretation[]
  doshas: DoshaResult[]
  dashaPeriods: DashaPeriod[]
  lagnaSummary: string
}

export function calculateInterpretations(chart: ChartData, birthUtcDate: Date): Interpretations {
  return {
    planetInterpretations: chart.planets.map(interpretPlanet),
    doshas: [detectMangalDosha(chart), detectKaalSarpDosha(chart)],
    dashaPeriods: calculateVimshottariDasha(chart, birthUtcDate),
    lagnaSummary: LAGNA_SUMMARY[chart.ascendant.signName],
  }
}
