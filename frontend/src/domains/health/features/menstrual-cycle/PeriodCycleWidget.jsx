import { useId } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { calculateCyclePhase, CYCLE_PHASES } from '../../lib/womens/womens-model.js'

const INK_COLOR = '#560520'

function hexToRgb(hex) {
  const clean = String(hex || '#FFB4C1').replace('#', '')
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean
  const num = parseInt(full, 16)
  if (Number.isNaN(num)) return [255, 180, 193]
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255]
}

function mixWithWhite(hex, ratio) {
  const [r, g, b] = hexToRgb(hex)
  const mr = Math.round(255 + (r - 255) * ratio)
  const mg = Math.round(255 + (g - 255) * ratio)
  const mb = Math.round(255 + (b - 255) * ratio)
  return `rgb(${mr}, ${mg}, ${mb})`
}

function angleFor(day, cycleLength) {
  return -Math.PI / 2 + ((day - 1) * 2 * Math.PI) / cycleLength
}

/**
 * PeriodCycleWidget
 * 1:1 port of Delband's `lib/widgets/period_cycle_widget.dart`.
 * Circular cycle dial (day 1 at 12 o'clock clockwise) with:
 * - Pastel pink-to-lilac outer ring track
 * - Phase-colored day dots (solid for past days, translucent for future days)
 * - Liquid-filled inner sphere with 3 layered wave curves tinted by phase accent
 * - Orbiting day badge with shadow, translucent phase halo, white fill & phase rim
 */
export default function PeriodCycleWidget({
  day = 2,
  cycleLength = 28,
  title = 'پریود',
  daysRemainingText,
  activeDayLabel,
  size = 124,
  accent,
  dayColor,
  onTap
}) {
  const uid = useId().replace(/:/g, '')
  const safeLen = Math.max(1, Number(cycleLength) || 28)
  const safeDay = Math.max(1, Math.min(safeLen, Number(day) || 1))

  const phaseKey = calculateCyclePhase(safeDay, safeLen)
  const resolvedAccent = accent || CYCLE_PHASES[phaseKey]?.color || '#FFB4C1'
  const resolveDayColor = (d) => {
    if (typeof dayColor === 'function') return dayColor(d)
    const pk = calculateCyclePhase(d, safeLen)
    return CYCLE_PHASES[pk]?.color || '#FF4D6D'
  }

  const side = 124
  const cx = side / 2
  const cy = side / 2
  const outerRadius = side * 0.465
  const ringWidth = side * 0.064
  const orbit = outerRadius - ringWidth / 2
  const innerRadius = side * 0.31
  const dotRadius = side * 0.008

  // Inner sphere bounds & liquid fill level
  const left = cx - innerRadius
  const right = cx + innerRadius
  const bottom = cy + innerRadius
  const diameter = innerRadius * 2
  const fraction = Math.max(0.12, Math.min(0.96, safeDay / safeLen))
  const fillTop = bottom - diameter * fraction

  const baseFill = mixWithWhite(resolvedAccent, 0.55)
  const crestFill = mixWithWhite(resolvedAccent, 0.28)
  const troughFill = mixWithWhite(resolvedAccent, 0.72)
  const deepFill = mixWithWhite(resolvedAccent, 0.86)

  // Three exact cubic Bezier wave paths from _PeriodCyclePainter
  const upperWave = [
    `M ${left} ${fillTop - innerRadius * 0.06}`,
    `C ${cx - innerRadius * 0.4} ${fillTop - innerRadius * 0.26}, ${cx - innerRadius * 0.12} ${fillTop + innerRadius * 0.12}, ${cx + innerRadius * 0.24} ${fillTop}`,
    `C ${cx + innerRadius * 0.48} ${fillTop - innerRadius * 0.12}, ${right - innerRadius * 0.18} ${fillTop - innerRadius * 0.22}, ${right} ${fillTop - innerRadius * 0.14}`,
    `L ${right} ${fillTop + innerRadius * 0.16}`,
    `C ${cx + innerRadius * 0.36} ${fillTop + innerRadius * 0.28}, ${cx - innerRadius * 0.24} ${fillTop + innerRadius * 0.32}, ${left} ${fillTop + innerRadius * 0.02}`,
    'Z'
  ].join(' ')

  const middleWave = [
    `M ${left} ${fillTop + innerRadius * 0.22}`,
    `C ${cx - innerRadius * 0.34} ${fillTop + innerRadius * 0.55}, ${cx + innerRadius * 0.28} ${fillTop + innerRadius * 0.19}, ${right} ${fillTop + innerRadius * 0.13}`,
    `L ${right} ${fillTop + innerRadius * 0.47}`,
    `C ${cx + innerRadius * 0.28} ${fillTop + innerRadius * 0.36}, ${cx - innerRadius * 0.2} ${fillTop + innerRadius * 0.75}, ${left} ${fillTop + innerRadius * 0.51}`,
    'Z'
  ].join(' ')

  const lowerWave = [
    `M ${left} ${fillTop + innerRadius * 0.92}`,
    `C ${cx - innerRadius * 0.15} ${fillTop + innerRadius * 1.22}, ${cx + innerRadius * 0.34} ${fillTop + innerRadius * 0.73}, ${right} ${fillTop + innerRadius * 1.05}`,
    `L ${right} ${bottom}`,
    `L ${left} ${bottom}`,
    'Z'
  ].join(' ')

  // Orbiting day badge geometry
  const badgeAngle = angleFor(safeDay, safeLen)
  const badgeX = cx + Math.cos(badgeAngle) * orbit
  const badgeY = cy + Math.sin(badgeAngle) * orbit
  const badgeRadius = side * 0.055
  const markerColor = resolveDayColor(safeDay)
  const badgeLabel = activeDayLabel || toPersianDigits(safeDay)
  const remainingLabel =
    daysRemainingText ||
    `${toPersianDigits(Math.max(0, safeLen - safeDay + 1))} روز مانده`

  const ringGradId = `pcRing-${uid}`
  const innerBorderId = `pcBorder-${uid}`
  const clipId = `pcClip-${uid}`

  return (
    <div
      onClick={onTap}
      className="relative shrink-0 select-none"
      style={{ width: size, height: size }}
    >
      <svg
        viewBox={`0 0 ${side} ${side}`}
        className="w-full h-full block overflow-visible"
        role="img"
        aria-label={`${title}، ${remainingLabel}`}
      >
        <defs>
          <linearGradient id={ringGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFE3E9" />
            <stop offset="100%" stopColor="#F4E8FF" />
          </linearGradient>
          <linearGradient id={innerBorderId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#C681EE" />
            <stop offset="100%" stopColor="#F3A3C0" />
          </linearGradient>
          <clipPath id={clipId}>
            <circle cx={cx} cy={cy} r={innerRadius} />
          </clipPath>
        </defs>

        {/* Outer pastel ring track */}
        <circle
          cx={cx}
          cy={cy}
          r={orbit}
          fill="none"
          stroke={`url(#${ringGradId})`}
          strokeWidth={ringWidth}
        />

        {/* Cycle day dots along ring orbit */}
        {Array.from({ length: safeLen }, (_, idx) => {
          const d = idx + 1
          const a = angleFor(d, safeLen)
          const dx = cx + Math.cos(a) * orbit
          const dy = cy + Math.sin(a) * orbit
          const past = d <= safeDay
          const col = resolveDayColor(d)
          return (
            <circle
              key={d}
              cx={dx}
              cy={dy}
              r={dotRadius * (past ? 1.05 : 0.8)}
              fill={col}
              fillOpacity={past ? 0.95 : 0.34}
            />
          )
        })}

        {/* Inner liquid sphere */}
        <circle cx={cx} cy={cy} r={innerRadius} fill="#FFFFFF" />
        <g clipPath={`url(#${clipId})`}>
          <rect
            x={left}
            y={fillTop}
            width={diameter}
            height={Math.max(0, bottom - fillTop)}
            fill={baseFill}
          />
          <path d={upperWave} fill={crestFill} />
          <path d={middleWave} fill={troughFill} />
          <path d={lowerWave} fill={deepFill} />
        </g>
        <circle
          cx={cx}
          cy={cy}
          r={innerRadius}
          fill="none"
          stroke={`url(#${innerBorderId})`}
          strokeWidth={0.7}
        />

        {/* Orbiting active day badge */}
        <circle
          cx={badgeX}
          cy={badgeY + side * 0.006}
          r={badgeRadius}
          fill="rgba(46, 10, 58, 0.20)"
        />
        <circle
          cx={badgeX}
          cy={badgeY}
          r={badgeRadius * 1.55}
          fill={markerColor}
          fillOpacity={0.18}
        />
        <circle
          cx={badgeX}
          cy={badgeY}
          r={badgeRadius}
          fill="#FFFFFF"
          stroke={markerColor}
          strokeWidth={side * 0.007}
        />
        <text
          x={badgeX}
          y={badgeY + 0.5}
          textAnchor="middle"
          dominantBaseline="central"
          fill={INK_COLOR}
          fontSize={side * 0.062}
          fontWeight="900"
        >
          {badgeLabel}
        </text>
      </svg>

      {/* Center Persian labels rendered as crisp HTML text for native RTL font shaping */}
      <div
        dir="rtl"
        className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-5"
      >
        <span
          className="font-extrabold leading-none truncate max-w-[74px]"
          style={{ color: INK_COLOR, fontSize: Math.max(9.5, size * 0.082) }}
        >
          {title}
        </span>
        <span
          className="font-extrabold leading-tight mt-1 truncate max-w-[76px]"
          style={{ color: INK_COLOR, fontSize: Math.max(9, size * 0.082) }}
        >
          {remainingLabel}
        </span>
      </div>
    </div>
  )
}
