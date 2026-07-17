import type { ChartData } from '../../services/astrologyEngine'
import {
  SOUTH_INDIAN_CELL_SIZE,
  SOUTH_INDIAN_GRID_SIZE,
  groupPlanetsBySign,
  layoutAbbreviations,
  signAbbreviation,
  southIndianCellForSign,
} from '../../services/chartLayout'

interface Props {
  chart: ChartData
}

const CELL = SOUTH_INDIAN_CELL_SIZE
const CENTER_EMPTY_CELLS = [
  { row: 1, col: 1 },
  { row: 1, col: 2 },
  { row: 2, col: 1 },
  { row: 2, col: 2 },
]

export default function SouthIndianChart({ chart }: Props) {
  const planetsBySign = groupPlanetsBySign(chart.planets)
  const ascendantSign = chart.ascendant.sign

  return (
    <svg
      viewBox={`0 0 ${SOUTH_INDIAN_GRID_SIZE} ${SOUTH_INDIAN_GRID_SIZE}`}
      className="h-full w-full"
      role="img"
      aria-label="South Indian style Kundali chart"
    >
      {Array.from({ length: 5 }, (_, i) => (
        <line
          key={`h${i}`}
          x1={0}
          y1={i * CELL}
          x2={SOUTH_INDIAN_GRID_SIZE}
          y2={i * CELL}
          stroke="var(--color-mystic-400)"
          strokeWidth={2}
        />
      ))}
      {Array.from({ length: 5 }, (_, i) => (
        <line
          key={`v${i}`}
          x1={i * CELL}
          y1={0}
          x2={i * CELL}
          y2={SOUTH_INDIAN_GRID_SIZE}
          stroke="var(--color-mystic-400)"
          strokeWidth={2}
        />
      ))}

      {CENTER_EMPTY_CELLS.map(({ row, col }, i) => (
        <rect
          key={i}
          x={col * CELL}
          y={row * CELL}
          width={CELL}
          height={CELL}
          fill="var(--color-cosmic-800)"
        />
      ))}
      <text
        x={SOUTH_INDIAN_GRID_SIZE / 2}
        y={SOUTH_INDIAN_GRID_SIZE / 2}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize={14}
        fill="var(--color-mystic-500)"
        opacity={0.5}
      >
        AstroBot
      </text>

      {Array.from({ length: 12 }, (_, i) => i + 1).map((sign) => {
        const { row, col } = southIndianCellForSign(sign)
        const cx = col * CELL + CELL / 2
        const cy = row * CELL + CELL / 2
        const planets = planetsBySign.get(sign) ?? []
        const { rows, fontSize } = layoutAbbreviations(
          planets.map((p) => p.abbreviation),
          3,
        )

        const headerFontSize = 11
        const headerLineHeight = headerFontSize + 2
        const planetLineHeight = fontSize + 2
        const totalHeight = headerLineHeight + rows.length * planetLineHeight
        let y = cy - totalHeight / 2 + headerLineHeight * 0.8

        const signLabelY = y
        y += headerLineHeight

        return (
          <g key={sign}>
            <text
              x={col * CELL + 6}
              y={row * CELL + 14}
              fontSize={headerFontSize}
              fill="var(--color-mystic-500)"
              opacity={0.7}
            >
              {signAbbreviation(sign)}
            </text>
            {sign === ascendantSign && (
              <text
                x={col * CELL + CELL - 6}
                y={row * CELL + 14}
                textAnchor="end"
                fontSize={headerFontSize}
                fill="var(--color-gold-500)"
                fontWeight={600}
              >
                ASC
              </text>
            )}
            {rows.map((planetRow, rowIdx) => (
              <text
                key={rowIdx}
                x={cx}
                y={signLabelY + headerLineHeight + rowIdx * planetLineHeight}
                textAnchor="middle"
                fontSize={fontSize}
                fill="var(--color-gold-400)"
                fontWeight={500}
              >
                {planetRow.join('  ')}
              </text>
            ))}
          </g>
        )
      })}
    </svg>
  )
}
