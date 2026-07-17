import type { ChartData } from '../../services/astrologyEngine'
import {
  NORTH_INDIAN_DIAGONALS,
  NORTH_INDIAN_DIAMOND,
  NORTH_INDIAN_HOUSE_POLYGONS,
  NORTH_INDIAN_OUTER_SQUARE,
  centroid,
  groupPlanetsByHouse,
  layoutAbbreviations,
  maxAbbreviationsPerRowForHouse,
} from '../../services/chartLayout'

interface Props {
  chart: ChartData
}

function toPointsAttr(points: [number, number][]): string {
  return points.map(([x, y]) => `${x},${y}`).join(' ')
}

export default function NorthIndianChart({ chart }: Props) {
  const planetsByHouse = groupPlanetsByHouse(chart.planets)
  const ascendantSign = chart.ascendant.sign

  return (
    <svg
      viewBox="0 0 400 400"
      className="h-full w-full"
      role="img"
      aria-label="North Indian style Kundali chart"
    >
      <polygon
        points={toPointsAttr(NORTH_INDIAN_OUTER_SQUARE)}
        fill="none"
        stroke="var(--color-mystic-400)"
        strokeWidth={2}
      />
      <polygon
        points={toPointsAttr(NORTH_INDIAN_DIAMOND)}
        fill="none"
        stroke="var(--color-mystic-400)"
        strokeWidth={2}
      />
      {NORTH_INDIAN_DIAGONALS.map(([from, to], i) => (
        <line
          key={i}
          x1={from[0]}
          y1={from[1]}
          x2={to[0]}
          y2={to[1]}
          stroke="var(--color-mystic-400)"
          strokeWidth={2}
        />
      ))}

      {Array.from({ length: 12 }, (_, i) => i + 1).map((house) => {
        const polygon = NORTH_INDIAN_HOUSE_POLYGONS[house]
        const [cx, cy] = centroid(polygon)
        const houseSign = ((ascendantSign - 1 + house - 1) % 12) + 1
        const planets = planetsByHouse.get(house) ?? []
        const { rows, fontSize } = layoutAbbreviations(
          planets.map((p) => p.abbreviation),
          maxAbbreviationsPerRowForHouse(house),
        )

        const headerFontSize = 10
        const headerLineHeight = headerFontSize + 2
        const planetLineHeight = fontSize + 2

        const headerLines = house === 1 ? 2 : 1
        const totalHeight =
          headerLines * headerLineHeight + rows.length * planetLineHeight
        let y = cy - totalHeight / 2 + headerLineHeight * 0.8

        const signLabelY = y
        y += headerLineHeight
        const ascLabelY = house === 1 ? y : null
        if (house === 1) y += headerLineHeight

        return (
          <g key={house}>
            <text x={cx} y={signLabelY} textAnchor="middle" fontSize={headerFontSize} fill="var(--color-mystic-500)" opacity={0.7}>
              {houseSign}
            </text>
            {ascLabelY !== null && (
              <text x={cx} y={ascLabelY} textAnchor="middle" fontSize={headerFontSize} fill="var(--color-gold-500)" fontWeight={600}>
                ASC
              </text>
            )}
            {rows.map((row, rowIdx) => (
              <text
                key={rowIdx}
                x={cx}
                y={y + rowIdx * planetLineHeight}
                textAnchor="middle"
                fontSize={fontSize}
                fill="var(--color-gold-400)"
                fontWeight={500}
              >
                {row.join('  ')}
              </text>
            ))}
          </g>
        )
      })}
    </svg>
  )
}
