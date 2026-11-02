import { fmtNum } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

// Dashed kg gridlines with their labels, plus the date row under the axis.
export function ChartAxes({ yTicks, xTicks, W, H, P, getY, isFa }) {
  return (
    <g>
      {yTicks.map(val => {
        const y = getY(val)
        return (
          <g key={'grid_y_' + val}>
            <line
              x1={P.l}
              y1={y}
              x2={W - P.r}
              y2={y}
              stroke="var(--sep)"
              strokeWidth="1"
              strokeDasharray="3 4"
              strokeOpacity="0.75"
            />
            <text
              x={P.l - 8}
              y={y + 3.5}
              textAnchor="end"
              fontSize="10"
              fontFamily="inherit"
              fontWeight="700"
              fill="var(--label-3)"
            >
              {isFa ? toPersianDigits(fmtNum(val)) : fmtNum(val)}
            </text>
          </g>
        )
      })}

      {xTicks.map((tick, i) => (
        <text
          key={'tick_x_' + i}
          x={tick.x}
          y={H - 10}
          textAnchor={tick.anchor}
          fontSize="10"
          fontFamily="inherit"
          fontWeight="700"
          fill="var(--label-3)"
        >
          {tick.text}
        </text>
      ))}
    </g>
  )
}
