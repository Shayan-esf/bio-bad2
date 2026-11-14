import { useId, useMemo } from 'react'
import { motion } from 'framer-motion'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

const CHART = { width: 290, height: 58, padX: 8, padTop: 9, padBottom: 7 }
const MINT = '#10b981'

/** Catmull-Rom → cubic bézier, so a handful of sessions reads as a curve, not a polyline. */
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
 * The top lift's heaviest set per session as one 58px curve: no axes, no tooltip, no
 * legend — the card says what it is in one caption line and stays a single tap away
 * from the full progression page.
 */
export default function ProgressionSparkline({ values = [], isFa = true }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const areaId = `progArea-${uid}`

  const spark = useMemo(() => {
    const vals = values.map(v => Number(v) || 0)
    if (vals.length < 2) return null

    const min = Math.min(...vals)
    const max = Math.max(...vals)
    const span = max - min || 1
    const lo = min - span * 0.28
    const hi = max + span * 0.18
    const innerW = CHART.width - CHART.padX * 2
    const innerH = CHART.height - CHART.padTop - CHART.padBottom

    const coords = vals.map((v, i) => ({
      x: CHART.padX + (i / (vals.length - 1)) * innerW,
      y: CHART.padTop + ((hi - v) / (hi - lo)) * innerH,
    }))

    const line = coordsToSmoothPath(coords)
    const head = coords[0]
    const tail = coords[coords.length - 1]

    return {
      line,
      area: `${line} L ${tail.x},${CHART.height} L ${head.x},${CHART.height} Z`,
      tail,
    }
  }, [values])

  if (!spark) return null

  const sessions = isFa ? toPersianDigits(values.length) : values.length

  return (
    <div className="card-spec-chart" style={{ padding: '6px 10px' }}>
      <svg
        viewBox={`0 0 ${CHART.width} ${CHART.height}`}
        className="block h-[58px] w-full overflow-visible"
        role="img"
        aria-label={isFa
          ? `روند بیشینه وزنه در ${sessions} جلسه اخیر`
          : `Top-set weight trend over the last ${sessions} sessions`}
      >
        <defs>
          <linearGradient id={areaId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={MINT} stopOpacity="0.3" />
            <stop offset="100%" stopColor={MINT} stopOpacity="0" />
          </linearGradient>
        </defs>

        <motion.path
          d={spark.area}
          fill={`url(#${areaId})`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        />

        <motion.path
          d={spark.line}
          fill="none"
          stroke={MINT}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        />

        <motion.circle
          cx={spark.tail.x}
          cy={spark.tail.y}
          r="3.5"
          fill="var(--surface)"
          stroke={MINT}
          strokeWidth="2"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 350, damping: 20 }}
        />
      </svg>
    </div>
  )
}
