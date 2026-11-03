import React from 'react'

export default function TotalWorkouts3dWidget({ theme, prefix, size = 160 }) {
  const p = `${prefix}_total`
  return (
    <svg width={size} height={size} viewBox="0 0 160 160" fill="none" className="overflow-visible">
      <defs>
        {/* Soft Ground Glow */}
        <radialGradient id={`${p}_floorShadow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={theme.primary} stopOpacity="0.55" />
          <stop offset="65%" stopColor={theme.secondary} stopOpacity="0.15" />
          <stop offset="100%" stopColor={theme.primary} stopOpacity="0" />
        </radialGradient>

        {/* 3D Gold / Metallic Trophy Shield Shader */}
        <linearGradient id={`${p}_shieldFront`} x1="40" y1="30" x2="120" y2="120" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="25%" stopColor={theme.rim} />
          <stop offset="65%" stopColor={theme.primary} />
          <stop offset="100%" stopColor={theme.surfaceDark} />
        </linearGradient>

        {/* Pedestal Metallic Shader */}
        <linearGradient id={`${p}_pedestal`} x1="40" y1="100" x2="120" y2="140" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#475569" />
          <stop offset="40%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#0B132B" />
        </linearGradient>

        {/* Bloom */}
        <filter id={`${p}_glow`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3.2" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      {/* 1. Ground Drop Reflection */}
      <ellipse cx="80" cy="146" rx="48" ry="11" fill={`url(#${p}_floorShadow)`} />

      {/* 2. 3D Beveled Pedestal Base */}
      <g>
        <polygon points="44,122 116,122 128,136 32,136" fill={`url(#${p}_pedestal)`} stroke={theme.primary} strokeWidth="1.5" />
        <line x1="32" y1="136" x2="128" y2="136" stroke={theme.primaryLight} strokeWidth="2" filter={`url(#${p}_glow)`} />
        {/* Pedestal Top Step */}
        <polygon points="50,116 110,116 116,122 44,122" fill="#334155" stroke="#64748B" strokeWidth="1" />
      </g>

      {/* 3. Floating 3D Milestone Diamond Trophy Shield */}
      <g filter={`url(#${p}_glow)`}>
        {/* Rear Bevel Depth Facet */}
        <polygon points="80,24 126,50 126,90 80,116 34,90 34,50" fill={theme.surfaceDark} stroke={theme.secondary} strokeWidth="2" />

        {/* Front Faceted Diamond Shield */}
        <polygon points="80,28 122,52 122,88 80,112 38,88 38,52" fill={`url(#${p}_shieldFront)`} stroke="#FFFFFF" strokeWidth="2" />

        {/* Shield Facet Crease Lines (Volumetric Diamond Light) */}
        <line x1="80" y1="28" x2="80" y2="112" stroke="#FFFFFF" strokeWidth="2" strokeOpacity="0.8" />
        <line x1="80" y1="70" x2="122" y2="52" stroke="#FFFFFF" strokeWidth="1.5" strokeOpacity="0.7" />
        <line x1="80" y1="70" x2="38" y2="52" stroke="#FFFFFF" strokeWidth="1.5" strokeOpacity="0.7" />
        <line x1="80" y1="70" x2="122" y2="88" stroke={theme.rim} strokeWidth="1.5" strokeOpacity="0.7" />
        <line x1="80" y1="70" x2="38" y2="88" stroke={theme.rim} strokeWidth="1.5" strokeOpacity="0.7" />
      </g>

      {/* 4. Center Milestone Star & Laurel Emblem */}
      <g filter={`url(#${p}_glow)`}>
        <circle cx="80" cy="70" r="16" fill={theme.surfaceDark} stroke="#FFFFFF" strokeWidth="2" />
        <circle cx="80" cy="70" r="12" fill={theme.primaryLight} />
        {/* 4-Point Star */}
        <polygon points="80,61 83,67 89,70 83,73 80,79 77,73 71,70 77,67" fill="#FFFFFF" />
      </g>

      {/* 5. Orbiting Milestone Satellite Crystals */}
      <polygon points="26,44 32,38 32,50" fill={theme.primaryLight} filter={`url(#${p}_glow)`} />
      <polygon points="134,44 140,38 140,50" fill={theme.secondaryLight} filter={`url(#${p}_glow)`} />
      <circle cx="80" cy="18" r="4.5" fill="#FFFFFF" filter={`url(#${p}_glow)`} />
    </svg>
  )
}
