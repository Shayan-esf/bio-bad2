import { useId, useMemo } from 'react'
import { toPersianDigits } from '../../../lib/i18n/persian-date.js'

/**
 * HrvSinus3dSvg
 * 3D Volumetric Heart & Autonomic Sinus Rhythm Wave for HRV (Heart Rate Variability).
 * Features:
 * - 3D Bio-heart core with specular refraction
 * - Radiating concentric autonomic sinus waves (R-R interval variability)
 * - Dynamic ECG / RMSSD rhythm waveform trace
 * - Large, prominent, high-legibility ms readout in the core
 * - Multi-state:
 *   - Optimal: Emerald / Cyan resonance
 *   - Balanced: Amethyst / Royal Purple
 *   - Strained: Amber / Crimson warning
 */
export default function HrvSinus3dSvg({
  score = 84,
  hrvMs,
  label = 'ریکاوری',
  status = 'optimal',
  size = 86,
  className = '',
}) {
  const rawId = useId()
  const uid = useMemo(() => rawId.replace(/[^a-zA-Z0-9]/g, ''), [rawId])

  const theme = useMemo(() => {
    switch (status) {
      case 'optimal':
        return {
          heartStart: '#10B981',
          heartEnd: '#059669',
          wave: '#34D399',
          glow: 'rgba(16, 185, 129, 0.4)',
          text: '#FFFFFF',
          dur: '1.6s',
        }
      case 'strained':
        return {
          heartStart: '#F59E0B',
          heartEnd: '#DC2626',
          wave: '#F87171',
          glow: 'rgba(239, 68, 68, 0.4)',
          text: '#FFFFFF',
          dur: '1.1s',
        }
      case 'balanced':
      default:
        return {
          heartStart: '#A855F7',
          heartEnd: '#7C3AED',
          wave: '#C084FC',
          glow: 'rgba(139, 92, 246, 0.4)',
          text: '#FFFFFF',
          dur: '1.9s',
        }
    }
  }, [status])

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
            @keyframes hrvPulse-${uid} {
              0% { transform: scale(0.94); }
              40% { transform: scale(1.05); }
              60% { transform: scale(0.98); }
              80% { transform: scale(1.03); }
              100% { transform: scale(0.94); }
            }
            @keyframes sinusRipples-${uid} {
              0% { r: 24px; opacity: 0.8; stroke-width: 2.2px; }
              100% { r: 42px; opacity: 0; stroke-width: 0.5px; }
            }
            @keyframes ecgGlow-${uid} {
              0%, 100% { opacity: 0.7; }
              50% { opacity: 1; filter: drop-shadow(0 0 4px #FFFFFF); }
            }
          `}</style>
          <linearGradient id={`hrvHeartGrad-${uid}`} x1="20" y1="14" x2="70" y2="76" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={theme.heartStart} />
            <stop offset="100%" stopColor={theme.heartEnd} />
          </linearGradient>
          <radialGradient id={`hrvAura-${uid}`} cx="45" cy="45" r="42" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={theme.heartStart} stopOpacity="0.45" />
            <stop offset="100%" stopColor={theme.heartStart} stopOpacity="0" />
          </radialGradient>
          <filter id={`hrvShadow-${uid}`} x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor={theme.heartEnd} floodOpacity="0.45" />
          </filter>
        </defs>

        {/* Ambient radial energy aura */}
        <circle cx="45" cy="45" r="42" fill={`url(#hrvAura-${uid})`} />

        {/* Dynamic Concentric Sinus Rhythm Ripples (R-R Interval Variance) */}
        <circle
          cx="45"
          cy="45"
          r="26"
          stroke={theme.wave}
          fill="none"
          style={{ animation: `sinusRipples-${uid} ${theme.dur} ease-out infinite` }}
        />
        <circle
          cx="45"
          cy="45"
          r="26"
          stroke={theme.wave}
          fill="none"
          style={{ animation: `sinusRipples-${uid} ${theme.dur} ease-out infinite 0.7s` }}
        />

        {/* 3D Anatomical Pulsing Heart */}
        <g
          filter={`url(#hrvShadow-${uid})`}
          style={{
            transformOrigin: '45px 45px',
            animation: `hrvPulse-${uid} ${theme.dur} cubic-bezier(0.4, 0, 0.2, 1) infinite`,
          }}
        >
          {/* Heart Base Geometry */}
          <path
            d="M45 74C45 74 18 56.5 18 36C18 25.5 26.2 17 36.5 17C42 17 45 20.8 45 20.8C45 20.8 48 17 53.5 17C63.8 17 72 25.5 72 36C72 56.5 45 74 45 74Z"
            fill={`url(#hrvHeartGrad-${uid})`}
          />

          {/* Specular Glass Highlight Arch */}
          <path
            d="M23 34C23 26 29 19.5 37 18.5C32 20 27 24 25 30C23.8 33.5 23 37 23 34Z"
            fill="#FFFFFF"
            fillOpacity="0.4"
          />

          {/* Central Digital Display Pod */}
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

          {/* Big Bold Readable Readiness / HRV Value */}
          <text
            x="45"
            y="41"
            textAnchor="middle"
            dominantBaseline="central"
            fill={theme.text}
            fontSize="15"
            fontWeight="900"
            letterSpacing="-0.03em"
            style={{ textShadow: '0 1px 3px rgba(0,0,0,0.5)' }}
          >
            {score != null ? `${toPersianDigits(score)}٪` : (hrvMs != null ? toPersianDigits(hrvMs) : '--')}
          </text>

          {/* Unit / Metric Tag */}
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
            {score != null ? label : (hrvMs != null ? 'ms RMSSD' : 'RMSSD')}
          </text>
        </g>
      </svg>
    </div>
  )
}
