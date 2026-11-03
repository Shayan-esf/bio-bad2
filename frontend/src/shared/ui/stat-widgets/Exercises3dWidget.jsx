import React from 'react'

export default function Exercises3dWidget({ theme, prefix, size = 160 }) {
  const p = `${prefix}_exercises`
  return (
    <svg width={size} height={size} viewBox="0 0 160 160" fill="none" className="overflow-visible">
      <defs>
        {/* Floor Shadow */}
        <radialGradient id={`${p}_floorShadow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={theme.primary} stopOpacity="0.5" />
          <stop offset="65%" stopColor={theme.secondary} stopOpacity="0.12" />
          <stop offset="100%" stopColor={theme.primary} stopOpacity="0" />
        </radialGradient>

        {/* Chrome Metallic Specular Gradient */}
        <linearGradient id={`${p}_chrome`} x1="30" y1="30" x2="130" y2="130" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="25%" stopColor="#E2E8F0" />
          <stop offset="50%" stopColor="#94A3B8" />
          <stop offset="75%" stopColor="#334155" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>

        {/* Hex Plate Face Gradient */}
        <radialGradient id={`${p}_hexFace`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#475569" />
          <stop offset="60%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#0B132B" />
        </radialGradient>

        {/* Knurled Handle Steel Gradient */}
        <linearGradient id={`${p}_handle`} x1="50" y1="70" x2="110" y2="90" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#64748B" />
          <stop offset="35%" stopColor="#FFFFFF" />
          <stop offset="70%" stopColor="#334155" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>

        {/* Bloom */}
        <filter id={`${p}_glow`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3.2" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      {/* 1. Ground Drop Reflection */}
      <ellipse cx="80" cy="144" rx="48" ry="12" fill={`url(#${p}_floorShadow)`} />

      {/* 2. Kinetic Biomechanical Energy Arc */}
      <path
        d="M26 100 C30 38 128 32 136 92"
        stroke={theme.primaryLight}
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray="14 8 4 8"
        filter={`url(#${p}_glow)`}
        opacity="0.85"
      />
      <circle cx="134" cy="94" r="4.5" fill="#FFFFFF" filter={`url(#${p}_glow)`} />
      <circle cx="28" cy="98" r="3.5" fill={theme.secondaryLight} filter={`url(#${p}_glow)`} />

      {/* 3. Left Hexagonal Head (Rear in 3D Isometric Space) */}
      <g>
        {/* Extrusion Facets */}
        <polygon points="26,72 44,60 48,68 30,80" fill="#334155" />
        <polygon points="44,60 56,76 60,84 48,68" fill="#475569" />
        <polygon points="56,76 50,102 54,110 60,84" fill="#1E293B" />
        <polygon points="50,102 32,112 36,120 54,110" fill="#0F172A" />
        {/* Left Front Hex Face */}
        <polygon points="26,72 44,60 56,76 50,102 32,112 20,96" fill={`url(#${p}_hexFace)`} stroke={theme.primary} strokeWidth="1.5" />
        {/* Left Core Glow Ring */}
        <circle cx="38" cy="86" r="10" fill="none" stroke={theme.primaryLight} strokeWidth="2.5" filter={`url(#${p}_glow)`} />
        <circle cx="38" cy="86" r="5" fill="#FFFFFF" filter={`url(#${p}_glow)`} />
      </g>

      {/* 4. Heavy Steel Knurled Handle (3D Cylinder Bar) */}
      <g>
        <rect
          x="46"
          y="74"
          width="68"
          height="14"
          rx="7"
          transform="rotate(18 46 74)"
          fill={`url(#${p}_handle)`}
          stroke="#475569"
          strokeWidth="1.2"
        />
        {/* Precision Knurling Cross-hatches */}
        <line x1="68" y1="84" x2="72" y2="96" stroke="#FFFFFF" strokeWidth="1.5" strokeOpacity="0.7" />
        <line x1="76" y1="87" x2="80" y2="99" stroke="#FFFFFF" strokeWidth="1.5" strokeOpacity="0.7" />
        <line x1="84" y1="90" x2="88" y2="102" stroke="#FFFFFF" strokeWidth="1.5" strokeOpacity="0.7" />
        <line x1="92" y1="93" x2="96" y2="105" stroke="#FFFFFF" strokeWidth="1.5" strokeOpacity="0.7" />
        {/* Chrome Collar Rings */}
        <circle cx="58" cy="83" r="10" fill="none" stroke={theme.rim} strokeWidth="2" />
        <circle cx="106" cy="99" r="10" fill="none" stroke={theme.rim} strokeWidth="2" />
      </g>

      {/* 5. Right Hexagonal Head (Foreground Proximity in 3D Space) */}
      <g filter={`url(#${p}_glow)`}>
        {/* Right Extrusion Thickness */}
        <polygon points="106,52 124,40 134,48 116,60" fill="#64748B" />
        <polygon points="124,40 142,56 152,64 134,48" fill="#475569" />
        <polygon points="142,56 142,84 152,92 152,64" fill="#334155" />
        <polygon points="142,84 124,96 134,104 152,92" fill="#1E293B" />
        <polygon points="124,96 106,80 116,88 134,104" fill="#0F172A" />

        {/* Right Front Hex Face with Chamfer Edge */}
        <polygon
          points="106,52 124,40 142,56 142,84 124,96 106,80"
          fill={`url(#${p}_hexFace)`}
          stroke={`url(#${p}_chrome)`}
          strokeWidth="2.5"
        />

        {/* Specular Hex Highlight Lines */}
        <line x1="106" y1="52" x2="124" y2="40" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="124" y1="40" x2="142" y2="56" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />

        {/* Neon Power Ring Inset */}
        <circle cx="124" cy="68" r="14" fill="none" stroke={theme.primaryLight} strokeWidth="3" />
        <circle cx="124" cy="68" r="8" fill={theme.secondary} />
        <circle cx="124" cy="68" r="4.5" fill="#FFFFFF" />

        {/* Power Gauge Arc */}
        <path d="M116 64 A10 10 0 0 1 132 64" stroke="#FFFFFF" strokeWidth="2" fill="none" strokeLinecap="round" />
      </g>
    </svg>
  )
}
