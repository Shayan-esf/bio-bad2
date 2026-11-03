import React from 'react'

export default function MonthWorkouts3dWidget({ theme, prefix, size = 160 }) {
  const p = `${prefix}_month`
  return (
    <svg width={size} height={size} viewBox="0 0 160 160" fill="none" className="overflow-visible">
      <defs>
        {/* Soft Floor Shadow */}
        <radialGradient id={`${p}_floorShadow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={theme.primary} stopOpacity="0.5" />
          <stop offset="65%" stopColor={theme.secondary} stopOpacity="0.12" />
          <stop offset="100%" stopColor={theme.primary} stopOpacity="0" />
        </radialGradient>

        {/* 3D Isometric Calendar Top Face */}
        <linearGradient id={`${p}_calTop`} x1="40" y1="30" x2="120" y2="90" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
          <stop offset="35%" stopColor={theme.rim} stopOpacity="0.7" />
          <stop offset="80%" stopColor={theme.surfaceMid} stopOpacity="0.85" />
          <stop offset="100%" stopColor={theme.surfaceDark} stopOpacity="0.95" />
        </linearGradient>

        {/* Calendar Left Extrusion */}
        <linearGradient id={`${p}_calLeft`} x1="28" y1="70" x2="80" y2="120" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#334155" />
          <stop offset="100%" stopColor="#0B132B" />
        </linearGradient>

        {/* Calendar Right Extrusion */}
        <linearGradient id={`${p}_calRight`} x1="80" y1="70" x2="132" y2="120" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#020617" />
        </linearGradient>

        {/* Bloom */}
        <filter id={`${p}_glow`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3.2" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      {/* 1. Floor Drop Reflection */}
      <ellipse cx="80" cy="146" rx="48" ry="11" fill={`url(#${p}_floorShadow)`} />

      {/* 2. Floating Circular Month Progress Ring (Encircles the calendar) */}
      <ellipse
        cx="80"
        cy="80"
        rx="64"
        ry="22"
        fill="none"
        stroke={theme.primaryLight}
        strokeWidth="3"
        strokeDasharray="22 6 6 6"
        filter={`url(#${p}_glow)`}
        transform="rotate(-15 80 80)"
      />
      <circle cx="132" cy="68" r="4.5" fill="#FFFFFF" filter={`url(#${p}_glow)`} />
      <circle cx="28" cy="92" r="3.5" fill={theme.secondaryLight} />

      {/* 3. 3D Isometric Calendar Slab */}
      <g filter={`url(#${p}_glow)`}>
        {/* Left Side Extrusion Depth */}
        <polygon points="28,72 80,98 80,116 28,90" fill={`url(#${p}_calLeft)`} stroke={theme.primary} strokeWidth="1.2" />
        {/* Right Side Extrusion Depth */}
        <polygon points="80,98 132,72 132,90 80,116" fill={`url(#${p}_calRight)`} stroke={theme.primary} strokeWidth="1.2" />
        {/* Isometric Top Face */}
        <polygon points="80,44 132,72 80,98 28,72" fill={`url(#${p}_calTop)`} stroke="#FFFFFF" strokeWidth="2.2" />
        {/* Specular Front Edge */}
        <line x1="28" y1="72" x2="80" y2="98" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="80" y1="98" x2="132" y2="72" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
      </g>

      {/* 4. Active Workout Day LED Nodes on Calendar Surface */}
      {/* Row 1 */}
      <circle cx="56" cy="63" r="3" fill={theme.primaryLight} filter={`url(#${p}_glow)`} />
      <circle cx="70" cy="56" r="3" fill="#FFFFFF" filter={`url(#${p}_glow)`} />
      <circle cx="84" cy="56" r="3" fill={theme.primaryLight} filter={`url(#${p}_glow)`} />
      <circle cx="98" cy="63" r="3" fill={theme.secondaryLight} filter={`url(#${p}_glow)`} />

      {/* Row 2 */}
      <circle cx="48" cy="73" r="3" fill={theme.secondaryLight} filter={`url(#${p}_glow)`} />
      <circle cx="62" cy="68" r="3.5" fill="#FFFFFF" filter={`url(#${p}_glow)`} />
      <circle cx="76" cy="68" r="3.5" fill={theme.primaryLight} filter={`url(#${p}_glow)`} />
      <circle cx="90" cy="73" r="3" fill={theme.primaryLight} filter={`url(#${p}_glow)`} />
      <circle cx="104" cy="78" r="3" fill="#FFFFFF" filter={`url(#${p}_glow)`} />

      {/* Row 3 */}
      <circle cx="54" cy="83" r="3" fill={theme.primaryLight} filter={`url(#${p}_glow)`} />
      <circle cx="68" cy="79" r="3.5" fill="#FFFFFF" filter={`url(#${p}_glow)`} />
      <circle cx="82" cy="79" r="3.5" fill={theme.primaryLight} filter={`url(#${p}_glow)`} />
      <circle cx="96" cy="84" r="3" fill={theme.secondaryLight} filter={`url(#${p}_glow)`} />

      {/* 5. Holographic Month Banner Floating Above */}
      <g filter={`url(#${p}_glow)`}>
        <rect x="62" y="22" width="36" height="14" rx="4" fill={theme.surfaceDark} stroke={theme.primaryLight} strokeWidth="1.8" />
        <circle cx="69" cy="29" r="2.5" fill={theme.primaryLight} />
        <line x1="75" y1="29" x2="91" y2="29" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
      </g>
    </svg>
  )
}
