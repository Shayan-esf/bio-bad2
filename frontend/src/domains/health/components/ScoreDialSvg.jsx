import { useId } from 'react'
import { fmtNum } from '@shared/lib/i18n/format.js'

const START_DEG = 135
const SWEEP_DEG = 270

function polar(cx, cy, r, deg) {
  const rad = (deg * Math.PI) / 180
  return { x: cx + Math.cos(rad) * r, y: cy + Math.sin(rad) * r }
}

function arcPath(cx, cy, r, startDeg, sweepDeg) {
  if (sweepDeg <= 0.01) return ''
  const clamped = Math.min(359.99, sweepDeg)
  const s = polar(cx, cy, r, startDeg)
  const e = polar(cx, cy, r, startDeg + clamped)
  const large = clamped > 180 ? 1 : 0
  return `M ${s.x.toFixed(2)} ${s.y.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${e.x.toFixed(2)} ${e.y.toFixed(2)}`
}

/**
 * Open 270-degree ticked gauge dial modeled on Flutter's _ReadinessDialPainter & _HeroDialPainter.
 * Features outer ticks, gradient active arc, ghost reachable ceiling arc, travelling live pulse,
 * and breathing end-cap dot.
 */
export default function ScoreDialSvg({
  value = null,
  potential = null,
  color = '#0F9F7A',
  label = '',
  caption = '',
  sublabel = '',
  size = 132,
  ticks = 44,
  strokeWidth = 10,
  onClick,
  ariaLabel,
  hero = false,
}) {
  const gradId = useId().replace(/:/g, '')
  const arcId = useId().replace(/:/g, '')
  const glowId = useId().replace(/:/g, '')
  const cx = 66
  const cy = 66
  const r = hero ? 48 : 50
  const hasValue = value != null && Number.isFinite(Number(value))
  const clamped = hasValue ? Math.max(0, Math.min(100, Number(value))) : 0
  const progress = clamped / 100
  const potClamped = potential != null && Number.isFinite(Number(potential))
    ? Math.max(clamped, Math.min(100, Number(potential)))
    : clamped
  const potProgress = potClamped / 100

  const trackD = arcPath(cx, cy, r, START_DEG, SWEEP_DEG)
  const valueD = hasValue && progress > 0 ? arcPath(cx, cy, r, START_DEG, SWEEP_DEG * progress) : ''
  const potD = hasValue && potProgress > progress
    ? arcPath(cx, cy, r, START_DEG + SWEEP_DEG * progress, SWEEP_DEG * (potProgress - progress))
    : ''
  const endPt = hasValue && progress > 0 ? polar(cx, cy, r, START_DEG + SWEEP_DEG * progress) : null

  const activeColor = hasValue ? color : '#94A3B8'
  const interactive = typeof onClick === 'function'

  return (
    <div
      className={`rscore-dial ${hero ? 'rscore-dial--hero' : ''} ${interactive ? 'rscore-dial--tap' : ''}`}
      style={{ '--rscore-color': activeColor, width: size, height: size }}
      role={hasValue ? 'meter' : undefined}
      aria-label={ariaLabel || label || caption}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={hasValue ? clamped : undefined}
      onClick={interactive ? (e) => { e.stopPropagation(); onClick(e) } : undefined}
    >
      <svg viewBox="0 0 132 132" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id={gradId} x1="18" y1="114" x2="114" y2="18" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={activeColor} stopOpacity="0.45" />
            <stop offset="100%" stopColor={activeColor} stopOpacity="1" />
          </linearGradient>
          <filter id={glowId} x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="3.5" />
          </filter>
        </defs>

        {/* Outer ticks matching Flutter's _ReadinessDialPainter */}
        <g className="rscore-ticks">
          {Array.from({ length: ticks + 1 }, (_, i) => {
            const frac = i / ticks
            const deg = START_DEG + SWEEP_DEG * frac
            const lit = hasValue && frac <= progress
            const reachable = hasValue && !lit && frac <= potProgress && potProgress > progress
            const inner = r + (lit ? strokeWidth * 0.65 : strokeWidth * 0.8)
            const outer = r + strokeWidth * 1.25
            const p1 = polar(cx, cy, inner, deg)
            const p2 = polar(cx, cy, outer, deg)
            return (
              <line
                key={i}
                x1={p1.x.toFixed(2)}
                y1={p1.y.toFixed(2)}
                x2={p2.x.toFixed(2)}
                y2={p2.y.toFixed(2)}
                stroke={lit ? activeColor : reachable ? activeColor : 'var(--rscore-track, #E8EAED)'}
                strokeOpacity={lit ? (0.35 + 0.55 * frac).toFixed(2) : reachable ? '0.24' : '1'}
                strokeWidth={lit ? 2 : 1.35}
                strokeLinecap="round"
              />
            )
          })}
        </g>

        {/* Base track */}
        <path
          d={trackD}
          stroke={activeColor}
          strokeOpacity="0.13"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />

        {/* Reachable ghost ceiling arc */}
        {potD && (
          <path
            d={potD}
            className="rscore-ghost-arc"
            stroke={activeColor}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
        )}

        {/* Active gradient arc */}
        {valueD && (
          <path
            id={arcId}
            d={valueD}
            className="rscore-value-arc"
            stroke={`url(#${gradId})`}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray="100"
            strokeDashoffset="0"
            pathLength="100"
          />
        )}

        {/* Soft highlight pulse travelling along the filled arc (Flutter line 541) */}
        {valueD && (
          <circle className="rscore-pulse-dot" r="6.5" fill={activeColor} filter={`url(#${glowId})`} opacity="0.32">
            <animateMotion dur="4s" repeatCount="indefinite" path={valueD} />
            <animate attributeName="opacity" values="0.36;0.14;0.0" dur="4s" repeatCount="indefinite" />
          </circle>
        )}

        {/* Breathing end cap dot */}
        {endPt && (
          <g className="rscore-endcap" style={{ transformOrigin: `${endPt.x}px ${endPt.y}px` }}>
            {hero && <circle cx={endPt.x} cy={endPt.y} r={10} fill={activeColor} fillOpacity="0.16" />}
            <circle cx={endPt.x} cy={endPt.y} r={7.2} fill="var(--rscore-dot-ring, #fff)" />
            <circle cx={endPt.x} cy={endPt.y} r={4.3} fill={activeColor} />
          </g>
        )}
      </svg>

      <div className="rscore-dial-center">
        <strong className="tabular-nums" dir="ltr">
          {hasValue ? fmtNum(clamped) : '—'}
        </strong>
        {caption && (
          <span className="rscore-dial-caption" style={{ color: hasValue ? activeColor : 'var(--hc-muted, #777677)' }}>
            {caption}
          </span>
        )}
        {sublabel && <span className="rscore-dial-sub">{sublabel}</span>}
      </div>
    </div>
  )
}
