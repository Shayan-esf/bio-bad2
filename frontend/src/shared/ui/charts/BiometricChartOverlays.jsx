import { toPersianDigits } from '../../lib/i18n/persian-date.js'

/**
 * Generates smooth SVG cubic bezier path without wild overshoot
 */
export function toSmoothPath(coords) {
  if (!coords || coords.length === 0) return ''
  if (coords.length === 1) return `M ${coords[0].x.toFixed(1)},${coords[0].y.toFixed(1)}`
  if (coords.length === 2) {
    return `M ${coords[0].x.toFixed(1)},${coords[0].y.toFixed(1)} L ${coords[1].x.toFixed(1)},${coords[1].y.toFixed(1)}`
  }
  let d = `M ${coords[0].x.toFixed(1)},${coords[0].y.toFixed(1)}`
  for (let i = 0; i < coords.length - 1; i++) {
    const p0 = coords[i === 0 ? 0 : i - 1]
    const p1 = coords[i]
    const p2 = coords[i + 1]
    const p3 = coords[i + 2 < coords.length ? i + 2 : i + 1]

    const cp1x = p1.x + (p2.x - p0.x) / 6
    const cp1y = p1.y + (p2.y - p0.y) / 6
    const cp2x = p2.x - (p3.x - p1.x) / 6
    const cp2y = p2.y - (p3.y - p1.y) / 6

    d += ` C ${cp1x.toFixed(1)},${cp1y.toFixed(1)} ${cp2x.toFixed(1)},${cp2y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`
  }
  return d
}

export function BiometricChartOverlays({
  coords,
  activePoint,
  isAlertVal,
  showAllDots,
  alertColor,
  lineColor,
  pulseLastPoint,
  lastPt,
  xTicks,
  tickToX,
  plotBottom,
  xTickFontSize,
}) {
  return (
    <>
      {coords.map((p, idx) => {
        const isSelected = activePoint?.index === idx
        const isAlert = isAlertVal(p.val)
        if (!showAllDots && !isSelected && !isAlert) return null

        return (
          <circle
            key={idx}
            cx={p.x}
            cy={p.y}
            r={isSelected ? 3.8 : (isAlert ? 2.6 : 2.2)}
            fill={isAlert ? alertColor : lineColor}
            stroke="#FFFFFF"
            strokeWidth={isSelected ? '1.5' : '0.8'}
          />
        )
      })}

      {pulseLastPoint && lastPt && (
        <g>
          <circle
            cx={lastPt.x}
            cy={lastPt.y}
            r="4.5"
            fill={lineColor}
            opacity="0.3"
            className="animate-ping"
          />
          <circle
            cx={lastPt.x}
            cy={lastPt.y}
            r="2.8"
            fill={lineColor}
            stroke="#FFFFFF"
            strokeWidth="1.2"
          />
        </g>
      )}

      {xTicks.map((tick, i) => {
        const x = tickToX(tick, i)
        const label = typeof tick === 'object' && tick != null ? tick.label : tick
        return (
          <text
            key={i}
            x={x}
            y={plotBottom + 15}
            fontSize={xTickFontSize}
            fill="#94A3B8"
            textAnchor="middle"
            fontFamily="IRANYekanXFaNum, system-ui, sans-serif"
          >
            {toPersianDigits(label)}
          </text>
        )
      })}
    </>
  )
}
