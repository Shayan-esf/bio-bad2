import { useId, useMemo } from 'react'
import { toPersianDigits } from '../../../lib/i18n/persian-date.js'

/**
 * HeartPulse3dSvg
 * Volumetric 3D Bio-Heart with real-time EKG trace and prominent bold BPM readout.
 * Multi-state:
 * - Resting/Optimal (<=60): Emerald / Mint
 * - Normal (<=80): Rose / Coral
 * - Cardio / Elevated (>80): Neon Red / Crimson
 */
export default function HeartPulse3dSvg({
  bpm = 72,
  label = 'زنده',
  size = 86,
  className = '',
}) {
  const rawId = useId()
  const uid = useMemo(() => rawId.replace(/[^a-zA-Z0-9]/g, ''), [rawId])
  const hasBpm = bpm != null && bpm > 0

  const theme = useMemo(() => {
    if (!hasBpm) {
      return {
        gradStart: '#94A3B8',
        gradEnd: '#64748B',
        glow: 'rgba(148, 163, 184, 0.25)',
        main: '#94A3B8',
        dur: '2.5s',
      }
    }
    if (bpm <= 60) {
      return {
        gradStart: '#34D399',
        gradEnd: '#059669',
        glow: 'rgba(16, 185, 129, 0.45)',
        main: '#10B981',
        dur: '1.4s',
      }
    }
    if (bpm <= 80) {
      return {
        gradStart: '#FB7185',
        gradEnd: '#E11D48',
        glow: 'rgba(244, 63, 94, 0.45)',
        main: '#F43F5E',
        dur: '1.0s',
      }
    }
    return {
      gradStart: '#F87171',
      gradEnd: '#B91C1C',
      glow: 'rgba(239, 68, 68, 0.5)',
      main: '#EF4444',
      dur: '0.75s',
    }
  }, [bpm, hasBpm])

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
            @keyframes pulseWave-${uid} {
              0% { transform: scale(0.93); }
              35% { transform: scale(1.06); }
              55% { transform: scale(0.97); }
              75% { transform: scale(1.04); }
              100% { transform: scale(0.93); }
            }
            @keyframes arterialRings-${uid} {
              0% { r: 24px; opacity: 0.7; stroke-width: 2px; }
              100% { r: 42px; opacity: 0; stroke-width: 0.5px; }
            }
          `}</style>
          <linearGradient id={`heartGrad-${uid}`} x1="20" y1="14" x2="70" y2="76" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={theme.gradStart} />
            <stop offset="100%" stopColor={theme.gradEnd} />
          </linearGradient>
          <radialGradient id={`heartGlow-${uid}`} cx="45" cy="45" r="42" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={theme.main} stopOpacity="0.45" />
            <stop offset="100%" stopColor={theme.main} stopOpacity="0" />
          </radialGradient>
          <filter id={`heartShadow-${uid}`} x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor={theme.gradEnd} floodOpacity="0.45" />
          </filter>
        </defs>

        {/* Ambient bioluminescent aura */}
        <circle cx="45" cy="45" r="42" fill={`url(#heartGlow-${uid})`} />

        {/* Radiating arterial pulse ripples */}
        <circle
          cx="45"
          cy="45"
          r="26"
          stroke={theme.gradStart}
          fill="none"
          style={{ animation: `arterialRings-${uid} ${theme.dur} ease-out infinite` }}
        />

        {/* 3D Anatomical Pulsing Heart */}
        <g
          filter={`url(#heartShadow-${uid})`}
          style={{
            transformOrigin: '45px 45px',
            animation: `pulseWave-${uid} ${theme.dur} cubic-bezier(0.4, 0, 0.2, 1) infinite`,
          }}
        >
          {/* Main 3D heart body */}
          <path
            d="M45 74C45 74 18 56.5 18 36C18 25.5 26.2 17 36.5 17C42 17 45 20.8 45 20.8C45 20.8 48 17 53.5 17C63.8 17 72 25.5 72 36C72 56.5 45 74 45 74Z"
            fill={`url(#heartGrad-${uid})`}
          />

          {/* Curvature specular highlight */}
          <path
            d="M23 34C23 26 29 19.5 37 18.5C32 20 27 24 25 30C23.8 33.5 23 37 23 34Z"
            fill="#FFFFFF"
            fillOpacity="0.4"
          />

          {/* Central Digital Glass Pod */}
          <rect
            x="24"
            y="30"
            width="42"
            height="26"
            rx="13"
            fill="rgba(0, 0, 0, 0.38)"
            stroke="rgba(255, 255, 255, 0.35)"
            strokeWidth="1"
          />

          {/* Big Bold Legible BPM */}
          <text
            x="45"
            y="41"
            textAnchor="middle"
            dominantBaseline="central"
            fill="#FFFFFF"
            fontSize="16"
            fontWeight="900"
            letterSpacing="-0.03em"
            style={{ textShadow: '0 1px 3px rgba(0,0,0,0.5)' }}
          >
            {hasBpm ? toPersianDigits(bpm) : '--'}
          </text>

          {/* Unit / State Tag */}
          <text
            x="45"
            y="51"
            textAnchor="middle"
            dominantBaseline="central"
            fill="rgba(255, 255, 255, 0.85)"
            fontSize="8"
            fontWeight="800"
            letterSpacing="0.05em"
          >
            {hasBpm ? (label ? `${label} BPM` : 'BPM') : 'BPM'}
          </text>
        </g>
      </svg>
    </div>
  )
}
