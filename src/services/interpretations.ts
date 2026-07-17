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
  Aries: 'bold, pioneering',
  Taurus: 'steady, comfort-seeking',
  Gemini: 'curious, communicative',
  Cancer: 'emotional, protective',
  Leo: 'confident, expressive',
  Virgo: 'analytical, meticulous',
  Libra: 'diplomatic, harmony-seeking',
  Scorpio: 'intense, transformative',
  Sagittarius: 'adventurous, philosophical',
  Capricorn: 'disciplined, ambitious',
  Aquarius: 'unconventional, idealistic',
  Pisces: 'intuitive, compassionate',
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

export interface PlanetInterpretation {
  planet: string
  sign: string
  house: number
  signification: string
  trait: string
  lifeArea: string
}

function interpretPlanet(planet: PlanetPosition): PlanetInterpretation {
  return {
    planet: planet.name,
    sign: planet.signName,
    house: planet.house,
    signification: PLANET_SIGNIFICATION[planet.name],
    trait: SIGN_TRAIT[planet.signName],
    lifeArea: HOUSE_LIFE_AREA[planet.house],
  }
}

// --- Dosha detection ---

export type DoshaSource = 'Lagna' | 'Moon' | 'Lagna and Moon'

export interface DoshaResult {
  name: string
  present: boolean
  house?: number
  source?: DoshaSource
}

const MANGAL_DOSHA_HOUSES = new Set([1, 2, 4, 7, 8, 12])

function detectMangalDosha(chart: ChartData): DoshaResult {
  const mars = chart.planets.find((p) => p.name === 'Mars')!
  const moon = chart.planets.find((p) => p.name === 'Moon')!

  const fromLagna = MANGAL_DOSHA_HOUSES.has(mars.house)
  const houseFromMoon = ((mars.sign - moon.sign + 12) % 12) + 1
  const fromMoon = MANGAL_DOSHA_HOUSES.has(houseFromMoon)

  const present = fromLagna || fromMoon
  const source: DoshaSource = fromLagna && fromMoon ? 'Lagna and Moon' : fromLagna ? 'Lagna' : 'Moon'

  return {
    name: 'Mangal Dosha',
    present,
    house: present ? mars.house : undefined,
    source: present ? source : undefined,
  }
}

function detectKaalSarpDosha(chart: ChartData): DoshaResult {
  const rahu = chart.planets.find((p) => p.name === 'Rahu')!
  const classicalPlanets = chart.planets.filter(
    (p) => p.name !== 'Rahu' && p.name !== 'Ketu',
  )

  const diffs = classicalPlanets.map((p) => normalize360(p.siderealLongitude - rahu.siderealLongitude))
  const present = diffs.every((d) => d < 180) || diffs.every((d) => d > 180)

  return { name: 'Kaal Sarp Dosha', present }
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

export interface AntardashaPeriod {
  lord: string
  startDate: Date
  endDate: Date
  current: boolean
}

export interface DashaPeriod {
  lord: string
  startDate: Date
  endDate: Date
  years: number
  current: boolean
  antardashas: AntardashaPeriod[]
}

/**
 * Subdivides a Mahadasha into its 9 Antardashas, cycling DASHA_LORD_ORDER
 * starting from the Mahadasha's own lord, each sized proportionally
 * (mahadashaYears * DASHA_YEARS[subLord] / 120). For the birth (first,
 * partial) Mahadasha, this proportional split is applied to its
 * already-truncated remaining span — a documented simplification; exact
 * election of the partial antardasha-within-antardasha active at birth is
 * out of scope for a "basic" reading.
 */
function calculateAntardashas(mahadashaLord: string, startDate: Date, years: number): AntardashaPeriod[] {
  const now = new Date()
  const startIdx = DASHA_LORD_ORDER.indexOf(mahadashaLord)
  const antardashas: AntardashaPeriod[] = []
  let cursor = startDate

  for (let i = 0; i < 9; i++) {
    const lord = DASHA_LORD_ORDER[(startIdx + i) % 9]
    const subYears = (years * DASHA_YEARS[lord]) / 120
    const subStart = cursor
    const subEnd = new Date(subStart.getTime() + subYears * MS_PER_YEAR)
    antardashas.push({
      lord,
      startDate: subStart,
      endDate: subEnd,
      current: now >= subStart && now < subEnd,
    })
    cursor = subEnd
  }

  return antardashas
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
      antardashas: calculateAntardashas(lord, startDate, years),
    })
    cursor = endDate
  }

  return periods
}

export interface ActiveDasha {
  mahadashaLord: string
  antardashaLord: string
}

export function findActiveDasha(periods: DashaPeriod[], date: Date): ActiveDasha | null {
  const mahadasha = periods.find((p) => date >= p.startDate && date < p.endDate)
  if (!mahadasha) return null

  const antardasha = mahadasha.antardashas.find((a) => date >= a.startDate && date < a.endDate)
  if (!antardasha) return null

  return { mahadashaLord: mahadasha.lord, antardashaLord: antardasha.lord }
}

// --- Public API ---

export interface LagnaSummary {
  signName: string
  trait: string
}

export interface Interpretations {
  planetInterpretations: PlanetInterpretation[]
  doshas: DoshaResult[]
  dashaPeriods: DashaPeriod[]
  lagnaSummary: LagnaSummary
}

export function calculateInterpretations(chart: ChartData, birthUtcDate: Date): Interpretations {
  return {
    planetInterpretations: chart.planets.map(interpretPlanet),
    doshas: [detectMangalDosha(chart), detectKaalSarpDosha(chart)],
    dashaPeriods: calculateVimshottariDasha(chart, birthUtcDate),
    lagnaSummary: { signName: chart.ascendant.signName, trait: SIGN_TRAIT[chart.ascendant.signName] },
  }
}
