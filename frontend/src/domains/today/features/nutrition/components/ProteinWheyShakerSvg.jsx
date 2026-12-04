import { useId, useMemo } from 'react'

/**
 * ProteinWheyShakerSvg
 * 3D volumetric sports nutrition shaker bottle vector with liquid whey level,
 * measurement gradients, volumetric sheen, and glowing amber ambient occlusion.
 */
export default function ProteinWheyShakerSvg({
  size = 56,
  fillPct = 60,
  className = '',
  tone = 'amber',
}) {
  const rawId = useId()
  const uid = useMemo(() => rawId.replace(/[^a-zA-Z0-9]/g, ''), [rawId])
  const clampedPct = Math.max(10, Math.min(100, Number(fillPct) || 0))

  // Liquid height in bottle (bottle base y=78, top neck y=32 -> span = 46)
  const liquidSpan = (46 * clampedPct) / 100
  const liquidTopY = 78 - liquidSpan

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 90"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 select-none overflow-visible ${className}`}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`shaker-shadow-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={tone === 'blue' ? '#3B82F6' : '#F59E0B'} stopOpacity="0.4" />
          <stop offset="55%" stopColor={tone === 'blue' ? '#2563EB' : '#D97706'} stopOpacity="0.15" />
          <stop offset="100%" stopColor={tone === 'blue' ? '#3B82F6' : '#F59E0B'} stopOpacity="0" />
        </radialGradient>

        {/* Shaker Translucent Body Glass */}
        <linearGradient id={`shaker-body-${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={tone === 'blue' ? '#DBEAFE' : '#FEF3C7'} stopOpacity="0.6" />
          <stop offset="20%" stopColor="#FFFFFF" stopOpacity="0.85" />
          <stop offset="50%" stopColor={tone === 'blue' ? '#BFDBFE' : '#FDE68A'} stopOpacity="0.3" />
          <stop offset="80%" stopColor={tone === 'blue' ? '#3B82F6' : '#F59E0B'} stopOpacity="0.4" />
          <stop offset="100%" stopColor={tone === 'blue' ? '#2563EB' : '#D97706'} stopOpacity="0.7" />
        </linearGradient>

        {/* Liquid Whey Shake Volumetric Gradient */}
        <linearGradient id={`whey-liquid-${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={tone === 'blue' ? '#3B82F6' : '#F59E0B'} />
          <stop offset="25%" stopColor={tone === 'blue' ? '#60A5FA' : '#FBBF24'} />
          <stop offset="60%" stopColor={tone === 'blue' ? '#3B82F6' : '#F59E0B'} />
          <stop offset="100%" stopColor={tone === 'blue' ? '#1D4ED8' : '#B45309'} />
        </linearGradient>

        {/* Shaker Cap/Lid Gradient */}
        <linearGradient id={`shaker-lid-${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={tone === 'blue' ? '#172554' : '#451A03'} />
          <stop offset="25%" stopColor={tone === 'blue' ? '#1E40AF' : '#92400E'} />
          <stop offset="60%" stopColor={tone === 'blue' ? '#1E3A8A' : '#78350F'} />
          <stop offset="100%" stopColor={tone === 'blue' ? '#172554' : '#451A03'} />
        </linearGradient>

        {/* Flip Cap Highlight */}
        <linearGradient id={`flip-cap-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={tone === 'blue' ? '#3B82F6' : '#F59E0B'} />
          <stop offset="100%" stopColor={tone === 'blue' ? '#1D4ED8' : '#B45309'} />
        </linearGradient>

        <clipPath id={`bottle-clip-${uid}`}>
          <path d="M26 32 L29 78 C29 81 31 83 34 83 L46 83 C49 83 51 81 51 78 L54 32 Z" />
        </clipPath>
      </defs>

      {/* 1. Ground Ambient Glow */}
      <ellipse cx="40" cy="84" rx="20" ry="5" fill={`url(#shaker-shadow-${uid})`} />

      {/* 2. Liquid fill clipped to bottle shape */}
      <g clipPath={`url(#bottle-clip-${uid})`}>
        {/* Background liquid body */}
        <rect
          x="20"
          y={liquidTopY}
          width="40"
          height={liquidSpan + 10}
          fill={`url(#whey-liquid-${uid})`}
        />

        {/* Liquid Meniscus Ellipse */}
        <ellipse
          cx="40"
          cy={liquidTopY}
          rx="12"
          ry="3"
          fill={tone === 'blue' ? '#BFDBFE' : '#FDE68A'}
          fillOpacity="0.8"
        />

        {/* Measurement graduation lines on bottle */}
        <g stroke="rgba(255, 255, 255, 0.4)" strokeWidth="0.8">
          <line x1="47" y1="44" x2="51" y2="44" />
          <line x1="46" y1="53" x2="51" y2="53" />
          <line x1="47" y1="62" x2="50" y2="62" />
          <line x1="46" y1="71" x2="50" y2="71" />
        </g>
      </g>

      {/* 3. Outer Shaker Bottle (Glass/Polycarbonate Sheen) */}
      <path
        d="M26 32 L29 78 C29 81 31 83 34 83 L46 83 C49 83 51 81 51 78 L54 32 Z"
        fill={`url(#shaker-body-${uid})`}
        stroke="rgba(255, 255, 255, 0.6)"
        strokeWidth="1"
      />

      {/* Specular bottle light reflection line */}
      <path
        d="M31 34 L33 77"
        stroke="#FFFFFF"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeOpacity="0.75"
      />

      {/* 4. Screw Collar / Lid Ring */}
      <rect
        x="24"
        y="25"
        width="32"
        height="7"
        rx="2"
        fill={`url(#shaker-lid-${uid})`}
        stroke="rgba(255, 255, 255, 0.3)"
        strokeWidth="0.7"
      />

      {/* 5. Dome Spout & Flip Cap */}
      <path
        d="M28 25 C28 21 33 18 40 18 C47 18 52 21 52 25 Z"
        fill={`url(#shaker-lid-${uid})`}
      />

      {/* Spout Cap */}
      <rect
        x="33"
        y="12"
        width="14"
        height="6"
        rx="2"
        fill={`url(#flip-cap-${uid})`}
        stroke={tone === 'blue' ? '#BFDBFE' : '#FDE68A'}
        strokeWidth="0.8"
      />
      <circle cx="40" cy="11" r="2.5" fill={tone === 'blue' ? '#60A5FA' : '#FBBF24'} />
    </svg>
  )
}
