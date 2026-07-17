import type { ChartData } from './astrologyEngine'

function normalize360(deg: number): number {
  const r = deg % 360
  return r < 0 ? r + 360 : r
}

const NAKSHATRA_SPAN = 360 / 27 // 13.3333...
const PADA_SPAN = NAKSHATRA_SPAN / 4 // 3.3333...

export const NAKSHATRAS = [
  'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra',
  'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni',
  'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha',
  'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha',
  'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati',
]

// Vimshottari Dasha lord cycle, repeated 3x across the 27 nakshatras.
const NAKSHATRA_LORD_CYCLE = [
  'Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury',
]

export const RASHIS = [
  'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
  'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces',
]

const RASHI_LORDS = [
  'Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury',
  'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter',
]

const GAN: Record<string, 'Deva' | 'Manushya' | 'Rakshasa'> = {
  Ashwini: 'Deva', Mrigashira: 'Deva', Punarvasu: 'Deva', Pushya: 'Deva',
  Hasta: 'Deva', Swati: 'Deva', Anuradha: 'Deva', Shravana: 'Deva', Revati: 'Deva',
  Bharani: 'Manushya', Rohini: 'Manushya', Ardra: 'Manushya', 'Purva Phalguni': 'Manushya',
  'Uttara Phalguni': 'Manushya', 'Purva Ashadha': 'Manushya', 'Uttara Ashadha': 'Manushya',
  'Purva Bhadrapada': 'Manushya', 'Uttara Bhadrapada': 'Manushya',
  Krittika: 'Rakshasa', Ashlesha: 'Rakshasa', Magha: 'Rakshasa', Chitra: 'Rakshasa',
  Vishakha: 'Rakshasa', Jyeshtha: 'Rakshasa', Mula: 'Rakshasa', Dhanishta: 'Rakshasa',
  Shatabhisha: 'Rakshasa',
}

// Repeating mirrored wave [Aadi, Madhya, Antya, Antya, Madhya, Aadi] across
// every group of 6 nakshatras. Verified against all 27 entries — the pattern
// is exact and self-consistent, which is what we rely on for Shravana (#22).
const NADI_CYCLE: Array<'Aadi' | 'Madhya' | 'Antya'> = ['Aadi', 'Madhya', 'Antya', 'Antya', 'Madhya', 'Aadi']

function nadiForNakshatra(index: number): 'Aadi' | 'Madhya' | 'Antya' {
  return NADI_CYCLE[index % 6]
}

const YONI: string[] = [
  'Horse', 'Elephant', 'Sheep', 'Serpent', 'Serpent', 'Dog',
  'Cat', 'Sheep', 'Cat', 'Rat', 'Rat', 'Cow',
  'Buffalo', 'Tiger', 'Buffalo', 'Tiger', 'Deer', 'Deer',
  'Dog', 'Monkey', 'Mongoose', 'Monkey', 'Lion', 'Horse',
  'Lion', 'Cow', 'Elephant',
]

const VARNA_BY_RASHI: Record<string, 'Brahmin' | 'Kshatriya' | 'Vaishya' | 'Shudra'> = {
  Cancer: 'Brahmin', Scorpio: 'Brahmin', Pisces: 'Brahmin',
  Aries: 'Kshatriya', Leo: 'Kshatriya', Sagittarius: 'Kshatriya',
  Taurus: 'Vaishya', Virgo: 'Vaishya', Capricorn: 'Vaishya',
  Gemini: 'Shudra', Libra: 'Shudra', Aquarius: 'Shudra',
}

// Simplified whole-sign classification. Classical texts split Sagittarius
// and Capricorn at their midpoint between Manav and Chatushpada — this is
// a common simplified approximation, consistent with this project's
// approach to the ayanamsha (see astrologyEngine.ts).
const VASHYA_BY_RASHI: Record<string, string> = {
  Aries: 'Chatushpada (Quadruped)', Taurus: 'Chatushpada (Quadruped)', Capricorn: 'Chatushpada (Quadruped)',
  Gemini: 'Manav (Human)', Virgo: 'Manav (Human)', Libra: 'Manav (Human)',
  Sagittarius: 'Manav (Human)', Aquarius: 'Manav (Human)',
  Cancer: 'Jalachar (Aquatic)', Pisces: 'Jalachar (Aquatic)',
  Leo: 'Vanchar (Wild)',
  Scorpio: 'Keet (Insect)',
}

// Traditional Namakaran syllable per pada (1-indexed nakshatra, 1-indexed pada).
// Regional conventions vary; presented as a common reference, not a fixed rule.
const NAAM_RASHI_SYLLABLES: string[][] = [
  ['Chu', 'Che', 'Cho', 'La'],
  ['Li', 'Lu', 'Le', 'Lo'],
  ['A', 'I', 'U', 'E'],
  ['O', 'Va', 'Vi', 'Vu'],
  ['Ve', 'Vo', 'Ka', 'Ki'],
  ['Ku', 'Gha', 'Na', 'Chha'],
  ['Ke', 'Ko', 'Ha', 'Hi'],
  ['Hu', 'He', 'Ho', 'Da'],
  ['Di', 'Du', 'De', 'Do'],
  ['Ma', 'Mi', 'Mu', 'Me'],
  ['Mo', 'Ta', 'Ti', 'Tu'],
  ['Te', 'To', 'Pa', 'Pi'],
  ['Pu', 'Sha', 'Na', 'Tha'],
  ['Pe', 'Po', 'Ra', 'Ri'],
  ['Ru', 'Re', 'Ro', 'Ta'],
  ['Ti', 'Tu', 'Te', 'To'],
  ['Na', 'Ni', 'Nu', 'Ne'],
  ['No', 'Ya', 'Yi', 'Yu'],
  ['Ye', 'Yo', 'Bha', 'Bhi'],
  ['Bhu', 'Dha', 'Pha', 'Dha'],
  ['Be', 'Bo', 'Ja', 'Ji'],
  ['Khi', 'Khu', 'Khe', 'Kho'],
  ['Ga', 'Gi', 'Gu', 'Ge'],
  ['Go', 'Sa', 'Si', 'Su'],
  ['Se', 'So', 'Da', 'Di'],
  ['Du', 'Tha', 'Jha', 'Da'],
  ['De', 'Do', 'Cha', 'Chi'],
]

const NITYA_YOGAS = [
  'Vishkambha', 'Priti', 'Ayushman', 'Saubhagya', 'Shobhana', 'Atiganda',
  'Sukarman', 'Dhriti', 'Shoola', 'Ganda', 'Vridhi', 'Dhruva',
  'Vyaghata', 'Harshana', 'Vajra', 'Siddhi', 'Vyatipata', 'Variyana',
  'Parigha', 'Shiva', 'Siddha', 'Sadhya', 'Shubha', 'Shukla',
  'Brahma', 'Indra', 'Vaidhriti',
]

const TITHI_NAMES = [
  'Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami', 'Shashthi',
  'Saptami', 'Ashtami', 'Navami', 'Dashami', 'Ekadashi', 'Dwadashi',
  'Trayodashi', 'Chaturdashi',
]

export interface PanchangDetails {
  rashi: string
  rashiLord: string
  nakshatra: string
  nakshatraPada: number
  nakshatraLord: string
  naamRashiSyllable: string
  gan: string
  nadi: string
  varna: string
  yoni: string
  vashya: string
  tithi: string
  tithiPaksha: 'Shukla' | 'Krishna'
  yoga: string
}

export function calculatePanchang(chart: ChartData): PanchangDetails {
  const moon = chart.planets.find((p) => p.name === 'Moon')
  const sun = chart.planets.find((p) => p.name === 'Sun')
  if (!moon || !sun) throw new Error('Chart is missing Sun or Moon position')

  const moonLon = moon.siderealLongitude
  const rashiIdx = moon.sign - 1
  const rashi = RASHIS[rashiIdx]

  const nakshatraIdx = Math.floor(normalize360(moonLon) / NAKSHATRA_SPAN)
  const nakshatra = NAKSHATRAS[nakshatraIdx]
  const positionInNakshatra = normalize360(moonLon) - nakshatraIdx * NAKSHATRA_SPAN
  const pada = Math.floor(positionInNakshatra / PADA_SPAN) + 1

  const tithiIndex = Math.floor(normalize360(moon.tropicalLongitude - sun.tropicalLongitude) / 12)
  const tithiPaksha: 'Shukla' | 'Krishna' = tithiIndex < 15 ? 'Shukla' : 'Krishna'
  const tithiInPaksha = tithiIndex % 15
  const tithiName = tithiInPaksha === 14 ? (tithiPaksha === 'Shukla' ? 'Purnima' : 'Amavasya') : TITHI_NAMES[tithiInPaksha]

  const yogaIndex = Math.floor(normalize360(moon.tropicalLongitude + sun.tropicalLongitude) / NAKSHATRA_SPAN)

  return {
    rashi,
    rashiLord: RASHI_LORDS[rashiIdx],
    nakshatra,
    nakshatraPada: pada,
    nakshatraLord: NAKSHATRA_LORD_CYCLE[nakshatraIdx % 9],
    naamRashiSyllable: NAAM_RASHI_SYLLABLES[nakshatraIdx][pada - 1],
    gan: GAN[nakshatra],
    nadi: nadiForNakshatra(nakshatraIdx),
    varna: VARNA_BY_RASHI[rashi],
    yoni: YONI[nakshatraIdx],
    vashya: VASHYA_BY_RASHI[rashi],
    tithi: tithiName,
    tithiPaksha,
    yoga: NITYA_YOGAS[yogaIndex % 27],
  }
}
