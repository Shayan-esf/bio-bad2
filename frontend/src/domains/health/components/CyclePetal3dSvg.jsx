import { useId, useMemo } from 'react'
import { toPersianDigits } from '../../../lib/i18n/persian-date.js'

/**
 * CyclePetal3dSvg
 * 3D Volumetric Lunar/Floral Bio-Orb for Menstrual Cycle tracking.
 * Features prominent cycle day readout in center orb.
 */
export default function CyclePetal3dSvg({
  day = 14,
  totalDays = 28,
  phase = 'ovulatory',
  label = 'طی چرخه',
  size = 86,
  className = '',
}) {
  const rawId = useId()
  const uid = useMemo(() => rawId.replace(/[^a-zA-Z0-9]/g, ''), [rawId])
  const pct = Math.min(100, Math.round((day / Math.max(1, totalDays)) * 100))

  const theme = useMemo(() => {
    switch (phase) {
      case 'menstrual':
        return {
          start: '#FB7185',
          end: '#E11D48',
          glow: 'rgba(225, 29, 72, 0.45)',
          petal: '#FDA4AF',
        }
      case 'ovulatory':
        return {
          start: '#C084FC',
          end: '#7E22CE',
          glow: 'rgba(126, 34, 206, 0.45)',
          petal: '#E9D5FF',
        }
      case 'luteal':
        return {
          start: '#FB923C',
          end: '#EA580C',
          glow: 'rgba(234, 88, 12, 0.45)',
          petal: '#FED7AA',
        }
      case 'follicular':
      default:
        return {
          start: '#F472B6',
          end: '#DB2777',
          glow: 'rgba(219, 39, 119, 0.45)',
          petal: '#FBCFE8',
        }
    }
  }, [phase])

  // Radial sweep arc for cycle day progress
  const radius = 32
  const circ = 2 * Math.PI * radius
  const strokeOffset = circ - (pct / 100) * circ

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
          <style>{`
            @keyframes petalSpin-${uid} {
              from { transform: rotate(0deg); }
              to { transform: rotate(360deg); }
            }
          `}</style>
          <linearGradient id={`petalGrad-${uid}`} x1="16" y1="16" x2="74" y2="74" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={theme.start} />
            <stop offset="100%" stopColor={theme.end} />
          </linearGradient>
          <radialGradient id={`petalGlow-${uid}`} cx="45" cy="45" r="38" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={theme.start} stopOpacity="0.45" />
            <stop offset="100%" stopColor={theme.end} stopOpacity="0" />
          </radialGradient>
          <filter id={`petalShadow-${uid}`} x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor={theme.end} floodOpacity="0.4" />
          </filter>
        </defs>

        {/* Ambient aura */}
        <circle cx="45" cy="45" r="38" fill={`url(#petalGlow-${uid})`} />

        {/* Outer cycle track */}
        <circle
          cx="45"
          cy="45"
          r={radius}
          stroke="var(--surface-3, rgba(244, 114, 182, 0.15))"
          strokeWidth="6"
        />

        {/* Active cycle progress ring */}
        <circle
          cx="45"
          cy="45"
          r={radius}
          stroke={`url(#petalGrad-${uid})`}
          strokeWidth="6.5"
          strokeDasharray={circ}
          strokeDashoffset={strokeOffset}
          strokeLinecap="round"
          transform="rotate(-90 45 45)"
        />

        {/* 3D Central Floral Petal Group */}
        <g
          style={{ transformOrigin: '45px 45px', animation: `petalSpin-${uid} 22s linear infinite` }}
          filter={`url(#petalShadow-${uid})`}
        >
          <path d="M45 25C51 35 51 43 45 45C39 43 39 35 45 25Z" fill={theme.petal} fillOpacity="0.85" />
          <path d="M65 45C55 51 47 51 45 45C47 39 55 39 65 45Z" fill={theme.petal} fillOpacity="0.85" />
          <path d="M45 65C39 55 39 47 45 45C51 47 51 55 45 65Z" fill={theme.petal} fillOpacity="0.85" />
          <path d="M25 45C35 39 43 39 45 45C43 51 35 51 25 45Z" fill={theme.petal} fillOpacity="0.85" />
        </g>

        {/* Center Glass Orb Display */}
        <circle cx="45" cy="45" r="18" fill="var(--surface)" stroke="var(--border)" strokeWidth="1" />
        <text
          x="45"
          y="41"
          textAnchor="middle"
          dominantBaseline="central"
          fill="var(--label)"
          fontSize="14"
          fontWeight="900"
        >
          {day != null && day > 0 ? `${toPersianDigits(pct)}٪` : '--'}
        </text>
        <text
          x="45"
          y="51"
          textAnchor="middle"
          dominantBaseline="central"
          fill="var(--label-2)"
          fontSize="7"
          fontWeight="800"
        >
          {label}
        </text>
      </svg>
    </div>
  )
}
