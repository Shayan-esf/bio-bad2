import React from 'react'

export default function Sets3dWidget({ theme, prefix, size = 160 }) {
  const p = `${prefix}_sets`
  return (
    <svg width={size} height={size} viewBox="0 0 160 160" fill="none" className="overflow-visible">
      <defs>
        {/* Soft Ambient Ground Floor */}
        <radialGradient id={`${p}_floorShadow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={theme.primary} stopOpacity="0.55" />
          <stop offset="65%" stopColor={theme.secondary} stopOpacity="0.18" />
          <stop offset="100%" stopColor={theme.primary} stopOpacity="0" />
        </radialGradient>

        {/* 3D Olympic Rubber Plate Shader (Bottom Plate 20KG) */}
        <linearGradient id={`${p}_plateBottom`} x1="30" y1="90" x2="130" y2="130" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#334155" />
          <stop offset="40%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#0B132B" />
        </linearGradient>

        {/* 3D Olympic Rubber Plate Shader (Middle Plate 15KG) */}
        <linearGradient id={`${p}_plateMid`} x1="35" y1="70" x2="125" y2="110" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#475569" />
          <stop offset="40%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#0B132B" />
        </linearGradient>

        {/* 3D Olympic Rubber Plate Shader (Top Plate 10KG) */}
        <linearGradient id={`${p}_plateTop`} x1="40" y1="50" x2="120" y2="90" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#64748B" />
          <stop offset="40%" stopColor="#334155" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>

        {/* Chrome Center Hub Bushing */}
        <linearGradient id={`${p}_chromeHub`} x1="70" y1="40" x2="90" y2="120" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="40%" stopColor="#CBD5E1" />
          <stop offset="80%" stopColor="#475569" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>

        {/* Laser Core Energy */}
        <linearGradient id={`${p}_laserBeam`} x1="80" y1="20" x2="80" y2="130" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="30%" stopColor={theme.primaryLight} />
          <stop offset="70%" stopColor={theme.secondary} />
          <stop offset="100%" stopColor={theme.primary} />
        </linearGradient>

        {/* Bloom */}
        <filter id={`${p}_glow`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      {/* 1. Ground Drop Pool */}
      <ellipse cx="80" cy="146" rx="50" ry="12" fill={`url(#${p}_floorShadow)`} />

      {/* 2. Vertical Laser Power Core Beam (Shooting through center hole) */}
      <line x1="80" y1="20" x2="80" y2="136" stroke={`url(#${p}_laserBeam)`} strokeWidth="6" strokeLinecap="round" filter={`url(#${p}_glow)`} />
      <line x1="80" y1="18" x2="80" y2="136" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />

      {/* 3. Bottom Heavy Olympic Plate (20KG Base) */}
      <g>
        {/* Plate 1 Cylindrical Rim Depth */}
        <path d="M26 112 A54 18 0 0 0 134 112 L134 126 A54 18 0 0 1 26 126 Z" fill="#0B132B" stroke={theme.primary} strokeWidth="1.2" />
        {/* Plate 1 Top Face */}
        <ellipse cx="80" cy="112" rx="54" ry="18" fill={`url(#${p}_plateBottom)`} stroke={theme.primary} strokeWidth="2" />
        {/* Plate 1 Outer Color Rim Groove */}
        <ellipse cx="80" cy="112" rx="50" ry="16" fill="none" stroke={theme.primaryLight} strokeWidth="2.5" filter={`url(#${p}_glow)`} />
        {/* Plate 1 Specular Edge Arc */}
        <path d="M36 108 A50 16 0 0 1 124 108" stroke="#FFFFFF" strokeWidth="1.5" strokeOpacity="0.8" fill="none" />
      </g>

      {/* 4. Middle Olympic Plate (15KG Power Layer) */}
      <g>
        {/* Plate 2 Cylindrical Rim Depth */}
        <path d="M34 90 A46 15 0 0 0 126 90 L126 102 A46 15 0 0 1 34 102 Z" fill="#111827" stroke={theme.secondary} strokeWidth="1.2" />
        {/* Plate 2 Top Face */}
        <ellipse cx="80" cy="90" rx="46" ry="15" fill={`url(#${p}_plateMid)`} stroke={theme.secondary} strokeWidth="2" />
        {/* Plate 2 Inner Accent Rim */}
        <ellipse cx="80" cy="90" rx="42" ry="13.5" fill="none" stroke={theme.secondaryLight} strokeWidth="2.2" filter={`url(#${p}_glow)`} />
        <path d="M42 87 A42 13.5 0 0 1 118 87" stroke="#FFFFFF" strokeWidth="1.5" strokeOpacity="0.85" fill="none" />
      </g>

      {/* 5. Top Olympic Plate (10KG Precision Tier) */}
      <g filter={`url(#${p}_glow)`}>
        {/* Plate 3 Cylindrical Rim Depth */}
        <path d="M42 68 A38 12.5 0 0 0 118 68 L118 78 A38 12.5 0 0 1 42 78 Z" fill="#1E293B" stroke={theme.primaryLight} strokeWidth="1.2" />
        {/* Plate 3 Top Face */}
        <ellipse cx="80" cy="68" rx="38" ry="12.5" fill={`url(#${p}_plateTop)`} stroke={theme.primaryLight} strokeWidth="2.5" />
        {/* Plate 3 Inner Bevel */}
        <ellipse cx="80" cy="68" rx="34" ry="11" fill="none" stroke="#FFFFFF" strokeWidth="1.8" />
      </g>

      {/* 6. Chrome Center Hub Ring (Olympic Barbell Sleeve Bushing) */}
      <ellipse cx="80" cy="68" rx="14" ry="5.5" fill={`url(#${p}_chromeHub)`} stroke="#CBD5E1" strokeWidth="2" />
      <ellipse cx="80" cy="68" rx="7" ry="2.8" fill="#020617" />

      {/* 7. Floating Plasma Energy Crown on Top */}
      <g filter={`url(#${p}_glow)`}>
        <polygon points="80,14 88,26 80,38 72,26" fill="#FFFFFF" />
        <polygon points="80,14 88,26 80,29" fill={theme.primaryLight} />
        <circle cx="80" cy="26" r="6" fill={theme.primary} />
        <circle cx="80" cy="26" r="3.5" fill="#FFFFFF" />
      </g>

      {/* Floating Set Power Orbits */}
      <circle cx="28" cy="80" r="3.2" fill={theme.primaryLight} filter={`url(#${p}_glow)`} />
      <circle cx="132" cy="74" r="3.2" fill={theme.secondaryLight} filter={`url(#${p}_glow)`} />
      <circle cx="120" cy="120" r="2.5" fill="#FFFFFF" filter={`url(#${p}_glow)`} />
    </svg>
  )
}
