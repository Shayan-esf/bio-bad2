import React from 'react'

export default function Routines3dWidget({ theme, prefix, size = 160 }) {
  const p = `${prefix}_routines`
  return (
    <svg width={size} height={size} viewBox="0 0 160 160" fill="none" className="overflow-visible">
      <defs>
        {/* Soft Ambient Shadow */}
        <radialGradient id={`${p}_floorShadow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={theme.primary} stopOpacity="0.5" />
          <stop offset="60%" stopColor={theme.secondary} stopOpacity="0.15" />
          <stop offset="100%" stopColor={theme.primary} stopOpacity="0" />
        </radialGradient>

        {/* 3D Glass Front Card Shader */}
        <linearGradient id={`${p}_frontCard`} x1="30" y1="35" x2="130" y2="125" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
          <stop offset="30%" stopColor={theme.rim} stopOpacity="0.6" />
          <stop offset="70%" stopColor={theme.surfaceMid} stopOpacity="0.85" />
          <stop offset="100%" stopColor={theme.surfaceDark} stopOpacity="0.95" />
        </linearGradient>

        {/* Card Bevel Reflection */}
        <linearGradient id={`${p}_cardEdge`} x1="40" y1="30" x2="120" y2="130" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
          <stop offset="50%" stopColor={theme.primaryLight} stopOpacity="0.7" />
          <stop offset="100%" stopColor={theme.secondary} stopOpacity="0.2" />
        </linearGradient>

        {/* Back Card Fill */}
        <linearGradient id={`${p}_backCard`} x1="45" y1="20" x2="135" y2="100" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={theme.rim} stopOpacity="0.4" />
          <stop offset="100%" stopColor={theme.surfaceDark} stopOpacity="0.7" />
        </linearGradient>

        {/* Bloom Filter */}
        <filter id={`${p}_glow`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      {/* 1. Floor Ambient Projection */}
      <ellipse cx="80" cy="144" rx="46" ry="11" fill={`url(#${p}_floorShadow)`} />

      {/* 2. Third Background Card (Isometric Stacked Tier) */}
      <polygon
        points="70,22 134,36 112,82 48,68"
        fill={`url(#${p}_backCard)`}
        stroke={theme.secondary}
        strokeWidth="1.2"
        strokeOpacity="0.5"
      />

      {/* 3. Second Middle Card (Staggered Floating Depth) */}
      <polygon
        points="56,32 126,48 102,98 32,82"
        fill={`url(#${p}_backCard)`}
        stroke={theme.primary}
        strokeWidth="1.5"
        strokeOpacity="0.75"
      />

      {/* Connecting Laser Nodes between cards */}
      <line x1="48" y1="74" x2="36" y2="90" stroke={theme.primaryLight} strokeWidth="2" strokeDasharray="3 3" />
      <line x1="120" y1="42" x2="114" y2="56" stroke={theme.secondaryLight} strokeWidth="2" strokeDasharray="3 3" />

      {/* 4. Front Primary 3D Holographic Routine Slab */}
      <g filter={`url(#${p}_glow)`}>
        {/* Card Extrusion Thickness (Isometric side bevel) */}
        <polygon points="38,102 96,118 96,123 38,107" fill={theme.surfaceDark} stroke={theme.primary} strokeWidth="1" />
        <polygon points="96,118 124,78 124,73 96,113" fill={theme.surfaceMid} stroke={theme.primary} strokeWidth="1" />

        {/* Card Front Face */}
        <polygon
          points="42,46 120,64 96,116 18,98"
          fill={`url(#${p}_frontCard)`}
          stroke={`url(#${p}_cardEdge)`}
          strokeWidth="2.2"
        />

        {/* Specular Edge Gleam Arc */}
        <line x1="42" y1="46" x2="120" y2="64" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="42" y1="46" x2="18" y2="98" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
      </g>

      {/* 5. Routine Deck Details & Slots */}
      {/* Slot A: Routine Day 1 */}
      <rect
        x="36"
        y="62"
        width="44"
        height="10"
        rx="3"
        fill={theme.surfaceDark}
        stroke={theme.primary}
        strokeWidth="1.2"
        transform="rotate(13 36 62)"
      />
      <circle cx="44" cy="65" r="2.8" fill={theme.primaryLight} filter={`url(#${p}_glow)`} />
      <line x1="51" y1="67" x2="72" y2="72" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />

      {/* Slot B: Routine Day 2 */}
      <rect
        x="32"
        y="78"
        width="44"
        height="10"
        rx="3"
        fill={theme.surfaceDark}
        stroke={theme.secondary}
        strokeWidth="1.2"
        transform="rotate(13 32 78)"
      />
      <circle cx="40" cy="81" r="2.8" fill={theme.secondaryLight} filter={`url(#${p}_glow)`} />
      <line x1="47" y1="83" x2="68" y2="88" stroke={theme.rim} strokeWidth="1.8" strokeLinecap="round" />

      {/* Slot C: Routine Day 3 */}
      <rect
        x="28"
        y="94"
        width="44"
        height="10"
        rx="3"
        fill={theme.surfaceDark}
        stroke={theme.primary}
        strokeWidth="1.2"
        transform="rotate(13 28 94)"
      />
      <circle cx="36" cy="97" r="2.8" fill={theme.primaryLight} filter={`url(#${p}_glow)`} />
      <line x1="43" y1="99" x2="64" y2="104" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />

      {/* 6. Floating 3D Holographic Check Prism (Upper Right) */}
      <g filter={`url(#${p}_glow)`}>
        <polygon points="120,40 134,32 134,48 120,56" fill={theme.primary} />
        <polygon points="120,40 106,32 106,48 120,56" fill={theme.primaryLight} />
        <polygon points="106,32 120,24 134,32 120,40" fill="#FFFFFF" />
        {/* Glow Check Mark */}
        <path d="M115 39 L119 43 L126 35" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </g>

      {/* Orbiting Micro Hologram Sparks */}
      <circle cx="26" cy="48" r="3" fill={theme.primaryLight} filter={`url(#${p}_glow)`} />
      <circle cx="138" cy="78" r="2.5" fill={theme.secondaryLight} filter={`url(#${p}_glow)`} />
    </svg>
  )
}
