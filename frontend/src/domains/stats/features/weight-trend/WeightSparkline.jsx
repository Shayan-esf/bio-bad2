import { useId, useMemo } from 'react'
import { motion } from 'framer-motion'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

const CHART = { width: 290, height: 62, padX: 14, padTop: 9, padBottom: 7 }
const RECENT_POINTS = 14

/** Catmull-Rom → cubic bézier, so a handful of readings reads as a curve, not a polyline. */
function coordsToSmoothPath(coords) {
  if (!coords || coords.length === 0) return ''
  if (coords.length === 1) return `M ${coords[0].x},${coords[0].y}`
  if (coords.length === 2) {
    return `M ${coords[0].x},${coords[0].y} L ${coords[1].x},${coords[1].y}`
  }
  let d = `M ${coords[0].x},${coords[0].y}`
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

/**
 * The weight trend as a single 62px curve: recent readings, plus the target line
 * when it falls inside the window. A lone weigh-in draws the line to the goal
 * instead, so the card never shows an empty chart.
 */
export default function WeightSparkline({ list = [], targetW = null, isFa = true }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const areaGradId = `weightArea-${uid}`
  const targetGradId = `weightTarget-${uid}`

  const spark = useMemo(() => {
    if (!list.length) return null
    const readings = list.slice(-RECENT_POINTS).map(b => Number(b.w))
    const single = readings.length === 1
    const currentW = readings[0]
    const goalW = targetW || (currentW > 80 ? currentW - 5 : currentW + 3)
    const series = single ? [currentW, goalW] : readings

    const scale = targetW == null ? series : [...series, targetW]
    const min = Math.min(...scale)
    const max = Math.max(...scale)
    const span = max - min || 1
    const lo = min - span * 0.18
    const hi = max + span * 0.18

    const innerW = CHART.width - CHART.padX * 2
    const innerH = CHART.height - CHART.padTop - CHART.padBottom
    const coords = series.map((w, i) => ({
      x: CHART.padX + (series.length === 1 ? 0 : (i / (series.length - 1)) * innerW),
      y: CHART.padTop + ((hi - w) / (hi - lo)) * innerH,
    }))

    const line = coordsToSmoothPath(coords)
    const head = coords[0]
    const tail = coords[coords.length - 1]
    const targetY = targetW != null && targetW >= lo && targetW <= hi
      ? CHART.padTop + ((hi - targetW) / (hi - lo)) * innerH
      : null

    return {
      single,
      // The dot marks the latest reading (the current one when there is only one).
      dot: single ? head : tail,
      line,
      area: `${line} L ${tail.x},${CHART.height} L ${head.x},${CHART.height} Z`,
      targetY,
    }
  }, [list, targetW])

  if (!spark) return null

  return (
    <div className="card-spec-chart" style={{ padding: '6px 10px', margin: 0 }}>
      <svg
        viewBox={`0 0 ${CHART.width} ${CHART.height}`}
        className="block h-[62px] w-full overflow-visible"
        role="img"
        aria-label={
          isFa
            ? `روند وزن در ${toPersianDigits(Math.min(list.length, RECENT_POINTS))} ثبت اخیر`
            : `Weight trend over the last ${Math.min(list.length, RECENT_POINTS)} weigh-ins`
        }
      >
        <defs>
          <linearGradient id={areaGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f97316" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#f97316" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={targetGradId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#f97316" />
            <stop offset="100%" stopColor="#3b82f6" />
          </linearGradient>
        </defs>

        {spark.targetY != null && (
          <line
            x1={CHART.padX}
            y1={spark.targetY}
            x2={CHART.width - CHART.padX}
            y2={spark.targetY}
            stroke="#3b82f6"
            strokeWidth="1.5"
            strokeDasharray="4 3"
            opacity="0.7"
          />
        )}

        <motion.path
          d={spark.area}
          fill={`url(#${areaGradId})`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        />

        <motion.path
          d={spark.line}
          fill="none"
          stroke={spark.single ? `url(#${targetGradId})` : '#f97316'}
          strokeWidth="2.5"
          strokeDasharray={spark.single ? '5 3' : undefined}
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        />

        <motion.circle
          cx={spark.dot.x}
          cy={spark.dot.y}
          r="3.5"
          fill="var(--surface)"
          stroke="#f97316"
          strokeWidth="2"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 350, damping: 20 }}
        />
      </svg>
    </div>
  )
}
