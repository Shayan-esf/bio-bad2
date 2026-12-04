import { fmtNum } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

// The brand-blue target line with its kg pill pinned to the right edge of the plot.
export function ChartGoalLine({ targetW, W, P, getY, isFa }) {
  return (
    <g>
      <line
        x1={P.l}
        y1={getY(targetW)}
        x2={W - P.r}
        y2={getY(targetW)}
        stroke="var(--weight-accent, #b83f0c)"
        strokeWidth="1.8"
        strokeDasharray="6 4"
        opacity="0.85"
      />
      {/* Target Pill Tag */}
      <rect
        x={W - P.r - 46}
        y={getY(targetW) - 10}
        width="46"
        height="18"
        rx="9"
        fill="var(--weight-accent, #b83f0c)"
        fillOpacity="0.14"
        stroke="var(--weight-accent, #b83f0c)"
        strokeOpacity="0.5"
        strokeWidth="1"
      />
      <text
        x={W - P.r - 23}
        y={getY(targetW) + 2.5}
        textAnchor="middle"
        fontSize="9.5"
        fontWeight="900"
        fill="var(--weight-accent, #b83f0c)"
        stroke="var(--surface-card, #fff)"
        strokeWidth="2.5"
        paintOrder="stroke"
      >
        {isFa ? `${toPersianDigits(fmtNum(targetW))}` : `${fmtNum(targetW)}`}
      </text>
    </g>
  )
}
