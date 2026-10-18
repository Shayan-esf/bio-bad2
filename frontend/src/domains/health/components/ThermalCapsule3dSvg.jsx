import { useId, useMemo } from 'react'
import { toPersianDigits } from '../../../lib/i18n/persian-date.js'

/**
 * ThermalCapsule3dSvg
 * 3D Thermal Bio-Capsule showing skin temperature deviation.
 * Features large readable delta temperature readout.
 */
export default function ThermalCapsule3dSvg({
  delta = 0.2,
  tempCelsius = 36.6,
  label = 'دمای شب',
  size = 86,
  className = '',
}) {
  const rawId = useId()
  const uid = useMemo(() => rawId.replace(/[^a-zA-Z0-9]/g, ''), [rawId])
  const sign = delta != null && delta > 0 ? '+' : ''

  const theme = useMemo(() => {
    if (delta != null && delta > 0.5) {
      return {
        start: '#FBBF24',
        end: '#EA580C',
        glow: 'rgba(234, 88, 12, 0.45)',
      }
    }
    if (delta != null && delta < -0.5) {
      return {
        start: '#38BDF8',
        end: '#0284C7',
        glow: 'rgba(2, 132, 199, 0.45)',
      }
    }
    return {
      start: '#FDBA74',
      end: '#FB923C',
      glow: 'rgba(251, 146, 60, 0.45)',
    }
  }, [delta])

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
          <linearGradient id={`capsuleGrad-${uid}`} x1="30" y1="12" x2="60" y2="78" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={theme.start} />
            <stop offset="100%" stopColor={theme.end} />
          </linearGradient>
          <filter id={`capsuleShadow-${uid}`} x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor={theme.end} floodOpacity="0.4" />
          </filter>
        </defs>

        {/* Floating circadian orbital ring */}
        <ellipse
          cx="45"
          cy="45"
          rx="38"
          ry="14"
          stroke={theme.start}
          strokeWidth="2"
          opacity="0.5"
          transform="rotate(-20 45 45)"
        />

        {/* 3D Glass Thermometer Capsule */}
        <rect
          x="32"
          y="12"
          width="26"
          height="66"
          rx="13"
          fill={`url(#capsuleGrad-${uid})`}
          filter={`url(#capsuleShadow-${uid})`}
        />

        {/* Specular glass reflection */}
        <path
          d="M36 18C36 15 37 14 40 14C43 14 44 15 44 18V56C40 52 36 45 36 34V18Z"
          fill="#FFFFFF"
          fillOpacity="0.45"
        />

        {/* Center Readout Tag */}
        <rect
          x="18"
          y="34"
          width="54"
          height="24"
          rx="12"
          fill="var(--surface)"
          stroke="var(--border)"
          strokeWidth="1.2"
        />

        {tempCelsius != null ? (
          <>
            <text
              x="45"
              y="42"
              textAnchor="middle"
              dominantBaseline="central"
              fill="var(--label)"
              fontSize="12.5"
              fontWeight="900"
            >
              {toPersianDigits(tempCelsius.toFixed(1))}°C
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
          </>
        ) : delta != null ? (
          <text
            x="45"
            y="46"
            textAnchor="middle"
            dominantBaseline="central"
            fill="var(--label)"
            fontSize="12.5"
            fontWeight="900"
          >
            {sign}{toPersianDigits(delta.toFixed(1))}°C
          </text>
        ) : (
          <text
            x="45"
            y="46"
            textAnchor="middle"
            dominantBaseline="central"
            fill="var(--label-2)"
            fontSize="14"
            fontWeight="900"
          >
            --
          </text>
        )}
      </svg>
    </div>
  )
}
