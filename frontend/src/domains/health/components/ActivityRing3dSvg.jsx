import { useId, useMemo } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

/**
 * ActivityRing3dSvg
 * Volumetric 3D Apple Fitness / Bio-Ring for daily mobility and steps.
 * Features:
 * - Thick glowing neon progress arc with bevel highlight
 * - Large, crisp, bold percentage readout centered
 * - Orbiting glowing comet head with drop-shadow depth
 * - Multi-tier color states: Emerald (>=100%), Amber (>=70%), Sky (<70%)
 */
export default function ActivityRing3dSvg({
  pct = 74,
  size = 86,
  className = '',
}) {
  const isAvailable = pct != null && !isNaN(pct)
  const clampedPct = isAvailable ? Math.max(0, Math.min(100, Math.round(pct))) : 0
  const rawId = useId()
  const uid = useMemo(() => rawId.replace(/[^a-zA-Z0-9]/g, ''), [rawId])

  // Multi-tier theme
  const theme = useMemo(() => {
    if (!isAvailable) {
      return {
        gradStart: '#94A3B8',
        gradEnd: '#64748B',
        glow: 'transparent',
        glowSoft: 'transparent',
        ringTrack: 'rgba(148, 163, 184, 0.15)',
        main: '#94A3B8',
      }
    }
    if (clampedPct >= 100) {
      return {
        gradStart: '#34D399',
        gradEnd: '#059669',
        glow: '#10B981',
        glowSoft: 'rgba(16, 185, 129, 0.45)',
        ringTrack: 'rgba(16, 185, 129, 0.15)',
        main: '#10B981',
      }
    }
    if (clampedPct >= 70) {
      return {
        gradStart: '#FBBF24',
        gradEnd: '#D97706',
        glow: '#F59E0B',
        glowSoft: 'rgba(245, 158, 11, 0.45)',
        ringTrack: 'rgba(245, 158, 11, 0.15)',
        main: '#F59E0B',
      }
    }
    return {
      gradStart: '#38BDF8',
      gradEnd: '#0284C7',
      glow: '#0284C7',
      glowSoft: 'rgba(2, 132, 199, 0.45)',
      ringTrack: 'rgba(2, 132, 199, 0.15)',
      main: '#0284C7',
    }
  }, [isAvailable, clampedPct])

  // Geometry
  const radius = 33
  const strokeWidth = 8
  const circ = 2 * Math.PI * radius
  const strokeDashoffset = circ - (clampedPct / 100) * circ

  // Calculate tip angle for orbital glowing head
  const angle = (clampedPct / 100) * 360 - 90
  const rad = (angle * Math.PI) / 180
  const tipX = 45 + radius * Math.cos(rad)
  const tipY = 45 + radius * Math.sin(rad)

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 select-none group active:scale-95 transition-transform duration-200 ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 90 90"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="overflow-visible"
      >
        <defs>
          <linearGradient id={`ringGrad-${uid}`} x1="12" y1="12" x2="78" y2="78" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={theme.gradStart} />
            <stop offset="100%" stopColor={theme.gradEnd} />
          </linearGradient>
          <filter id={`ringGlow-${uid}`} x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="2" stdDeviation="3.5" floodColor={theme.glow} floodOpacity="0.5" />
          </filter>
        </defs>

        {/* Ambient background glow */}
        <circle cx="45" cy="45" r={radius} fill="none" stroke={theme.glowSoft} strokeWidth={strokeWidth * 1.6} opacity="0.3" />

        {/* Outer Background Track */}
        <circle
          cx="45"
          cy="45"
          r={radius}
          stroke={theme.ringTrack}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />

        {/* Active 3D Volumetric Progress Arc */}
        <circle
          cx="45"
          cy="45"
          r={radius}
          stroke={`url(#ringGrad-${uid})`}
          strokeWidth={strokeWidth}
          strokeDasharray={circ}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          transform="rotate(-90 45 45)"
          filter={`url(#ringGlow-${uid})`}
          style={{ transition: 'stroke-dashoffset 0.8s cubic-bezier(0.4, 0, 0.2, 1)' }}
        />

        {/* Glowing Comet Head Tip */}
        {isAvailable && clampedPct > 2 && (
          <g filter={`url(#ringGlow-${uid})`}>
            <circle cx={tipX} cy={tipY} r={strokeWidth / 2} fill={theme.gradStart} />
            <circle cx={tipX} cy={tipY} r={(strokeWidth / 2) - 1.5} fill="#FFFFFF" />
          </g>
        )}

        {/* Center Display Pod */}
        <circle cx="45" cy="45" r="23" fill="var(--surface)" stroke="var(--border)" strokeWidth="1" />

        {/* Big Bold Readable Percentage */}
        <text
          x="45"
          y="43"
          textAnchor="middle"
          dominantBaseline="central"
          fill="var(--label)"
          fontSize="15"
          fontWeight="900"
          letterSpacing="-0.03em"
        >
          {pct != null ? `${toPersianDigits(clampedPct)}٪` : '--'}
        </text>

        {/* Sub-label */}
        <text
          x="45"
          y="54"
          textAnchor="middle"
          dominantBaseline="central"
          fill="var(--label-2)"
          fontSize="7.5"
          fontWeight="800"
        >
          هدف
        </text>
      </svg>
    </div>
  )
}
