import { useId, useMemo } from 'react'
import { toPersianDigits } from '../../../lib/i18n/persian-date.js'

/**
 * OxygenDroplet3dSvg
 * 3D Volumetric Aqua Droplet with refractive glass meniscus and bubbling O2 particles.
 * Shows prominent SpO2 percentage in droplet core.
 */
export default function OxygenDroplet3dSvg({
  spo2 = 98,
  label = 'SpO2',
  size = 86,
  className = '',
}) {
  const rawId = useId()
  const uid = useMemo(() => rawId.replace(/[^a-zA-Z0-9]/g, ''), [rawId])
  const hasSpo2 = spo2 != null && spo2 > 0

  const theme = useMemo(() => {
    if (!hasSpo2) {
      return {
        gradStart: '#94A3B8',
        gradEnd: '#64748B',
        glow: 'rgba(148, 163, 184, 0.25)',
        main: '#94A3B8',
      }
    }
    if (spo2 >= 97) {
      return {
        gradStart: '#67E8F9',
        gradEnd: '#0891B2',
        glow: 'rgba(6, 182, 212, 0.45)',
        main: '#06B6D4',
      }
    }
    if (spo2 >= 95) {
      return {
        gradStart: '#34D399',
        gradEnd: '#059669',
        glow: 'rgba(16, 185, 129, 0.45)',
        main: '#10B981',
      }
    }
    return {
      gradStart: '#FBBF24',
      gradEnd: '#D97706',
      glow: 'rgba(245, 158, 11, 0.45)',
      main: '#F59E0B',
    }
  }, [spo2, hasSpo2])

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
            @keyframes floatDrop-${uid} {
              0%, 100% { transform: translateY(0); }
              50% { transform: translateY(-3px); }
            }
            @keyframes bubbleRise-${uid} {
              0% { transform: translateY(8px); opacity: 0.2; }
              50% { opacity: 0.9; }
              100% { transform: translateY(-8px); opacity: 0; }
            }
          `}</style>
          <linearGradient id={`dropGrad-${uid}`} x1="45" y1="10" x2="45" y2="78" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={theme.gradStart} />
            <stop offset="100%" stopColor={theme.gradEnd} />
          </linearGradient>
          <radialGradient id={`dropGlow-${uid}`} cx="45" cy="50" r="38" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={theme.main} stopOpacity="0.45" />
            <stop offset="100%" stopColor={theme.main} stopOpacity="0" />
          </radialGradient>
          <filter id={`dropShadow-${uid}`} x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor={theme.main} floodOpacity="0.45" />
          </filter>
        </defs>

        {/* Ambient glow */}
        <circle cx="45" cy="50" r="38" fill={`url(#dropGlow-${uid})`} />

        {/* Floating 3D droplet */}
        <g style={{ animation: `floatDrop-${uid} 3.2s ease-in-out infinite` }} filter={`url(#dropShadow-${uid})`}>
          {/* Main droplet shape */}
          <path
            d="M45 10C45 10 18 38 18 52C18 67 30 78 45 78C60 78 72 67 72 52C72 38 45 10 45 10Z"
            fill={`url(#dropGrad-${uid})`}
          />

          {/* Refractive curvature specular highlight */}
          <path
            d="M26 48C26 38 36 26 43 17C42 26 38 36 34 44C30 52 27 55 26 48Z"
            fill="#FFFFFF"
            fillOpacity="0.45"
          />

          {/* Rising O2 bubbles */}
          <circle
            cx="40"
            cy="54"
            r="3.5"
            fill="#FFFFFF"
            fillOpacity="0.7"
            style={{ animation: `bubbleRise-${uid} 2.2s ease-in-out infinite` }}
          />
          <circle
            cx="50"
            cy="60"
            r="2"
            fill="#FFFFFF"
            fillOpacity="0.6"
            style={{ animation: `bubbleRise-${uid} 1.8s ease-in-out infinite 0.6s` }}
          />

          {/* Big Bold SpO2 Display */}
          <text
            x="45"
            y="54"
            textAnchor="middle"
            dominantBaseline="central"
            fill="#FFFFFF"
            fontSize="16"
            fontWeight="900"
            letterSpacing="-0.03em"
            style={{ textShadow: '0 2px 4px rgba(0,0,0,0.45)' }}
          >
            {hasSpo2 ? `${toPersianDigits(spo2)}٪` : '--'}
          </text>

          {/* Label */}
          <text
            x="45"
            y="65"
            textAnchor="middle"
            dominantBaseline="central"
            fill="rgba(255, 255, 255, 0.85)"
            fontSize="8"
            fontWeight="800"
            letterSpacing="0.05em"
          >
            {label}
          </text>
        </g>
      </svg>
    </div>
  )
}
