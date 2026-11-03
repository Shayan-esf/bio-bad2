import React from 'react'

export default function Adherence3dWidget({ theme, prefix, size = 160 }) {
  const p = `${prefix}_adherence`
  return (
    <svg width={size} height={size} viewBox="0 0 160 160" fill="none" className="overflow-visible">
      <defs>
        {/* Soft Floor Haze */}
        <radialGradient id={`${p}_floorShadow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={theme.primary} stopOpacity="0.6" />
          <stop offset="65%" stopColor={theme.secondary} stopOpacity="0.18" />
          <stop offset="100%" stopColor={theme.primary} stopOpacity="0" />
        </radialGradient>

        {/* Outer Plasma Flame Shard Shader */}
        <linearGradient id={`${p}_outerFlame`} x1="80" y1="20" x2="80" y2="130" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="25%" stopColor={theme.primaryLight} />
          <stop offset="65%" stopColor={theme.primary} />
          <stop offset="100%" stopColor={theme.secondary} />
        </linearGradient>

        {/* Inner Core Fire Shader */}
        <radialGradient id={`${p}_innerCore`} cx="50%" cy="60%" r="55%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="35%" stopColor={theme.rim} />
          <stop offset="70%" stopColor={theme.primary} />
          <stop offset="100%" stopColor={theme.secondary} />
        </radialGradient>

        {/* Bloom */}
        <filter id={`${p}_glow`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3.5" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      {/* 1. Floor Heat Reflection */}
      <ellipse cx="80" cy="146" rx="46" ry="11" fill={`url(#${p}_floorShadow)`} />

      {/* 2. Swirling Helical Orbital Rings (Ascending streak vortex) */}
      <ellipse
        cx="80"
        cy="110"
        rx="52"
        ry="16"
        fill="none"
        stroke={theme.secondary}
        strokeWidth="2.5"
        strokeDasharray="16 6"
        transform="rotate(-15 80 110)"
      />
      <ellipse
        cx="80"
        cy="75"
        rx="42"
        ry="13"
        fill="none"
        stroke={theme.primaryLight}
        strokeWidth="2"
        strokeDasharray="12 5"
        transform="rotate(18 80 75)"
      />

      {/* 3. Outer 3D Volumetric Flame Petals */}
      <g filter={`url(#${p}_glow)`}>
        {/* Left Wing Flurry */}
        <path
          d="M80 128 C52 128 32 108 34 86 C36 68 54 58 64 42 C64 56 70 64 74 68 C68 56 70 38 80 20 Z"
          fill={theme.secondary}
          opacity="0.85"
        />

        {/* Right Wing Flurry */}
        <path
          d="M80 128 C108 128 128 108 126 86 C124 68 106 58 96 42 C96 56 90 64 86 68 C92 56 90 38 80 20 Z"
          fill={theme.primary}
          opacity="0.9"
        />

        {/* Central Dominant 3D Flame Shard */}
        <path
          d="M80 130 C60 130 46 112 48 94 C50 78 66 66 74 48 C74 58 80 66 82 70 C80 54 84 34 80 16 C84 34 94 48 90 64 C94 62 98 56 98 48 C104 64 112 80 112 94 C112 112 100 130 80 130 Z"
          fill={`url(#${p}_outerFlame)`}
          stroke="#FFFFFF"
          strokeWidth="1.5"
        />

        {/* Specular Front Flame Spine */}
        <path
          d="M80 32 Q86 64 80 98 Q76 116 80 126"
          stroke="#FFFFFF"
          strokeWidth="2.5"
          strokeLinecap="round"
          fill="none"
        />
      </g>

      {/* 4. White-Hot Inner Core Reactor Sun */}
      <g filter={`url(#${p}_glow)`}>
        <ellipse cx="80" cy="94" rx="22" ry="26" fill={`url(#${p}_innerCore)`} />
        <ellipse cx="80" cy="94" rx="12" ry="16" fill="#FFFFFF" />
        <circle cx="80" cy="92" r="7" fill="#FFFFFF" />
      </g>

      {/* 5. Ascending Floating Plasma Sparks */}
      <circle cx="58" cy="42" r="3.5" fill="#FFFFFF" filter={`url(#${p}_glow)`} />
      <circle cx="106" cy="38" r="3" fill={theme.primaryLight} filter={`url(#${p}_glow)`} />
      <circle cx="80" cy="10" r="3.5" fill="#FFFFFF" filter={`url(#${p}_glow)`} />
      <circle cx="122" cy="76" r="2.8" fill={theme.secondaryLight} />
    </svg>
  )
}
