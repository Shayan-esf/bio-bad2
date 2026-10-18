import { useId, useMemo } from 'react'
import { toPersianDigits } from '../../../lib/i18n/persian-date.js'

/**
 * SmartScale3dSvg
 * 3D Isometric Glass Smart Scale with bioimpedance sensor rings.
 * Displays prominent digital HUD readout.
 */
export default function SmartScale3dSvg({
  bodyFat = 14.8,
  size = 86,
  className = '',
}) {
  const rawId = useId()
  const uid = useMemo(() => rawId.replace(/[^a-zA-Z0-9]/g, ''), [rawId])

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
          <linearGradient id={`scaleGlass-${uid}`} x1="12" y1="12" x2="78" y2="78" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#34D399" />
            <stop offset="100%" stopColor="#059669" />
          </linearGradient>
          <radialGradient id={`scaleGlow-${uid}`} cx="45" cy="45" r="38" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#10B981" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
          </radialGradient>
          <filter id={`scaleShadow-${uid}`} x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#059669" floodOpacity="0.4" />
          </filter>
        </defs>

        {/* Ambient glow */}
        <circle cx="45" cy="45" r="38" fill={`url(#scaleGlow-${uid})`} />

        {/* 3D Glass Platform */}
        <rect
          x="12"
          y="12"
          width="66"
          height="66"
          rx="18"
          fill={`url(#scaleGlass-${uid})`}
          filter={`url(#scaleShadow-${uid})`}
        />

        {/* Specular glass reflection */}
        <path
          d="M14 26C14 18 20 14 28 14H62C40 25 28 42 16 68V26Z"
          fill="#FFFFFF"
          fillOpacity="0.28"
        />

        {/* 4 Bioimpedance Corner Electrodes */}
        <circle cx="27" cy="27" r="7.5" stroke="#FFFFFF" strokeWidth="1.8" strokeOpacity="0.75" fill="none" />
        <circle cx="63" cy="27" r="7.5" stroke="#FFFFFF" strokeWidth="1.8" strokeOpacity="0.75" fill="none" />
        <circle cx="27" cy="63" r="7.5" stroke="#FFFFFF" strokeWidth="1.8" strokeOpacity="0.75" fill="none" />
        <circle cx="63" cy="63" r="7.5" stroke="#FFFFFF" strokeWidth="1.8" strokeOpacity="0.75" fill="none" />

        {/* Center Digital LED HUD Display */}
        <rect
          x="22"
          y="34"
          width="46"
          height="24"
          rx="12"
          fill="rgba(0, 0, 0, 0.42)"
          stroke="rgba(255, 255, 255, 0.3)"
          strokeWidth="1"
        />

        {/* Big Bold Percentage */}
        <text
          x="45"
          y="44"
          textAnchor="middle"
          dominantBaseline="central"
          fill="#FFFFFF"
          fontSize="13"
          fontWeight="900"
          letterSpacing="-0.03em"
        >
          {bodyFat != null ? `${toPersianDigits(bodyFat)}٪` : '--'}
        </text>

        <text
          x="45"
          y="52"
          textAnchor="middle"
          dominantBaseline="central"
          fill="rgba(255, 255, 255, 0.85)"
          fontSize="7"
          fontWeight="800"
        >
          چربی بدنی
        </text>
      </svg>
    </div>
  )
}
