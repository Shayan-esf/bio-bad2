import { motion } from 'framer-motion'

// The painted curves: gradient/glow defs, the area under the main line, both splines, the point
// markers (only while the series is small enough to read) and the beacon on the latest entry.
export function ChartCurves({
  gid,
  color,
  maColor,
  areaPath,
  weightSpline,
  maSpline,
  weightCoords,
  lastCoord,
  showMa7,
  pointCount,
}) {
  return (
    <g>
      <defs>
        {/* Luminous Area Gradient */}
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.32" />
          <stop offset="60%" stopColor={color} stopOpacity="0.06" />
          <stop offset="100%" stopColor={color} stopOpacity="0.0" />
        </linearGradient>

        {/* Stroke Glow Filter */}
        <filter id={`${gid}_glow`} x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor={color} floodOpacity="0.38" />
        </filter>

        {/* Target Zone Pattern */}
        <pattern id="targetZoneHatch" width="8" height="8" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
          <line x1="0" y1="0" x2="0" y2="8" stroke="#F59E0B" strokeWidth="1" strokeOpacity="0.12" />
        </pattern>
      </defs>

      {/* Luminous Area Fill */}
      {areaPath && (
        <motion.path
          d={areaPath}
          fill={`url(#${gid})`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
        />
      )}

      {/* 7-Day Moving Average Line (MA7) - only when enough points exist */}
      {showMa7 && maSpline && pointCount >= 4 && (
        <motion.path
          d={maSpline}
          fill="none"
          stroke={maColor}
          strokeWidth="2.2"
          strokeDasharray="5 3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 0.9 }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
        />
      )}

      {/* Main Recorded Weight Curve */}
      {weightSpline && (
        <motion.path
          d={weightSpline}
          fill="none"
          stroke={color}
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          filter={`url(#${gid}_glow)`}
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        />
      )}

      {/* Data Point Markers (Only when not overwhelming) */}
      {weightCoords.length <= 40 &&
        weightCoords.map((c, i) => (
          <motion.circle
            key={'dot_' + i}
            cx={c.x}
            cy={c.y}
            r="3.2"
            fill="var(--surface-card, #fff)"
            stroke={color}
            strokeWidth="2"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{
              delay: 0.15 + (i / Math.max(1, weightCoords.length - 1)) * 0.35,
              type: 'spring',
              stiffness: 350,
              damping: 22,
            }}
          />
        ))}

      {/* Beacon Pulse on Latest Entry */}
      {lastCoord && (
        <g>
          <motion.circle
            cx={lastCoord.x}
            cy={lastCoord.y}
            r="4.5"
            fill="none"
            stroke={color}
            strokeWidth="1.5"
            initial={{ scale: 1, opacity: 0.8 }}
            animate={{ scale: 2.6, opacity: 0 }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeOut' }}
          />
          <circle
            cx={lastCoord.x}
            cy={lastCoord.y}
            r="4"
            fill={color}
            stroke="var(--surface-card, #fff)"
            strokeWidth="2"
          />
        </g>
      )}
    </g>
  )
}
