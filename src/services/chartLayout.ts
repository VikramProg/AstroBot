import type { PlanetPosition } from './astrologyEngine'

export type Point = [number, number]

const SIGN_ABBREVIATIONS = [
  'Ar',
  'Ta',
  'Ge',
  'Cn',
  'Le',
  'Vi',
  'Li',
  'Sc',
  'Sg',
  'Cp',
  'Aq',
  'Pi',
]

export function signAbbreviation(sign: number): string {
  return SIGN_ABBREVIATIONS[sign - 1]
}

export function centroid(polygon: Point[]): Point {
  const n = polygon.length
  const sum = polygon.reduce<Point>(([sx, sy], [x, y]) => [sx + x, sy + y], [0, 0])
  return [sum[0] / n, sum[1] / n]
}

export function groupPlanetsByHouse(planets: PlanetPosition[]): Map<number, PlanetPosition[]> {
  const map = new Map<number, PlanetPosition[]>()
  for (const planet of planets) {
    const existing = map.get(planet.house)
    if (existing) existing.push(planet)
    else map.set(planet.house, [planet])
  }
  return map
}

export function groupPlanetsBySign(planets: PlanetPosition[]): Map<number, PlanetPosition[]> {
  const map = new Map<number, PlanetPosition[]>()
  for (const planet of planets) {
    const existing = map.get(planet.sign)
    if (existing) existing.push(planet)
    else map.set(planet.sign, [planet])
  }
  return map
}

export interface AbbreviationLayout {
  rows: string[][]
  fontSize: number
}

/**
 * Deterministically wraps a house's planet abbreviations into rows and picks
 * a font size, using the fixed SVG viewBox coordinate space (not measured
 * pixel size) so the result never overflows its box regardless of how much
 * the SVG itself is scaled up or down responsively. Row count is capped
 * (widening rows rather than stacking further) so even a worst-case
 * conjunction of all 9 bodies in one house stays within the smallest house
 * shapes (the corner triangles nearest the chart's top/bottom edge).
 */
export function layoutAbbreviations(abbrs: string[], maxPerRow: number): AbbreviationLayout {
  if (abbrs.length === 0) return { rows: [], fontSize: 16 }

  const MAX_ROWS = 3
  let perRow = maxPerRow
  while (Math.ceil(abbrs.length / perRow) > MAX_ROWS) {
    perRow += 1
  }

  const rows: string[][] = []
  for (let i = 0; i < abbrs.length; i += perRow) {
    rows.push(abbrs.slice(i, i + perRow))
  }

  const fontSize = rows.length <= 1 ? 16 : rows.length === 2 ? 13 : 11

  return { rows, fontSize }
}

// --- North Indian diamond chart geometry ---
// Square A-B-C-D with midpoints T/R/Bm/L, diamond T-R-Bm-L, and both
// diagonals A-C / B-D crossing at center O. Houses are numbered 1-12
// clockwise starting from the top kite (House 1 = Ascendant's sign),
// matching the standard North Indian Rashi chart layout.
const A: Point = [0, 0]
const B: Point = [400, 0]
const C: Point = [400, 400]
const D: Point = [0, 400]
const T: Point = [200, 0]
const R: Point = [400, 200]
const Bm: Point = [200, 400]
const L: Point = [0, 200]
const O: Point = [200, 200]
const M1: Point = [100, 100]
const M2: Point = [300, 100]
const M3: Point = [300, 300]
const M4: Point = [100, 300]

export const NORTH_INDIAN_HOUSE_POLYGONS: Record<number, Point[]> = {
  1: [T, M2, O, M1],
  2: [B, T, M2],
  3: [B, M2, R],
  4: [R, M3, O, M2],
  5: [C, R, M3],
  6: [C, M3, Bm],
  7: [Bm, M4, O, M3],
  8: [D, Bm, M4],
  9: [D, M4, L],
  10: [L, M1, O, M4],
  11: [A, M1, L],
  12: [A, T, M1],
}

export const NORTH_INDIAN_OUTER_SQUARE: Point[] = [A, B, C, D]
export const NORTH_INDIAN_DIAMOND: Point[] = [T, R, Bm, L]
export const NORTH_INDIAN_DIAGONALS: [Point, Point][] = [
  [A, C],
  [B, D],
]

/** Kite-shaped houses (1,4,7,10) are wider than the corner triangles. */
export function maxAbbreviationsPerRowForHouse(house: number): number {
  return house % 3 === 1 ? 3 : 2
}

// --- South Indian fixed grid chart geometry ---
// 4x4 grid, signs fixed in position going clockwise from Pisces at the
// top-left corner; the 2x2 center is unused.
const SOUTH_INDIAN_SIGN_CELLS: Record<number, { row: number; col: number }> = {
  1: { row: 0, col: 1 }, // Aries
  2: { row: 0, col: 2 }, // Taurus
  3: { row: 0, col: 3 }, // Gemini
  4: { row: 1, col: 3 }, // Cancer
  5: { row: 2, col: 3 }, // Leo
  6: { row: 3, col: 3 }, // Virgo
  7: { row: 3, col: 2 }, // Libra
  8: { row: 3, col: 1 }, // Scorpio
  9: { row: 3, col: 0 }, // Sagittarius
  10: { row: 2, col: 0 }, // Capricorn
  11: { row: 1, col: 0 }, // Aquarius
  12: { row: 0, col: 0 }, // Pisces
}

export function southIndianCellForSign(sign: number): { row: number; col: number } {
  return SOUTH_INDIAN_SIGN_CELLS[sign]
}

export const SOUTH_INDIAN_GRID_SIZE = 400
export const SOUTH_INDIAN_CELL_SIZE = SOUTH_INDIAN_GRID_SIZE / 4
