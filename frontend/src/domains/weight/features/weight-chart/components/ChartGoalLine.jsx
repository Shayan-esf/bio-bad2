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
        stroke="#155DFC"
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
        fill="#155DFC"
        fillOpacity="0.14"
        stroke="#155DFC"
        strokeOpacity="0.5"
        strokeWidth="1"
      />
      <text
        x={W - P.r - 23}
        y={getY(targetW) + 2.5}
        textAnchor="middle"
        fontSize="9.5"
        fontWeight="900"
        fill="#155DFC"
        stroke="var(--surface-card, #fff)"
        strokeWidth="2.5"
        paintOrder="stroke"
      >
        {isFa ? `${toPersianDigits(fmtNum(targetW))}` : `${fmtNum(targetW)}`}
      </text>
    </g>
  )
}
