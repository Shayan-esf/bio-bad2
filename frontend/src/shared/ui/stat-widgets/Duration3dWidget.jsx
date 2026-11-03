import React from 'react'

export default function Duration3dWidget({ theme, prefix, size = 160 }) {
  const p = `${prefix}_duration`
  return (
    <svg width={size} height={size} viewBox="0 0 160 160" fill="none" className="overflow-visible">
      <defs>
        {/* Soft Ground Shadow */}
        <radialGradient id={`${p}_floorShadow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={theme.primary} stopOpacity="0.5" />
          <stop offset="65%" stopColor={theme.secondary} stopOpacity="0.12" />
          <stop offset="100%" stopColor={theme.primary} stopOpacity="0" />
        </radialGradient>

        {/* Outer Tourbillon Brushed Gimbal Ring */}
        <linearGradient id={`${p}_outerRing`} x1="20" y1="20" x2="140" y2="140" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="30%" stopColor={theme.rim} />
          <stop offset="60%" stopColor="#334155" />
          <stop offset="100%" stopColor="#0B132B" />
        </linearGradient>

        {/* 3D Glass Chronometer Sphere */}
        <radialGradient id={`${p}_glassSphere`} cx="35%" cy="30%" r="68%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
          <stop offset="40%" stopColor={theme.rim} stopOpacity="0.6" />
          <stop offset="70%" stopColor={theme.surfaceMid} stopOpacity="0.8" />
          <stop offset="100%" stopColor={theme.surfaceDark} stopOpacity="0.95" />
        </radialGradient>

        {/* Chrono Lens Gleam */}
        <linearGradient id={`${p}_lensGleam`} x1="55" y1="50" x2="105" y2="90" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.8" />
          <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>

        {/* Bloom */}
        <filter id={`${p}_glow`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3.2" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      {/* 1. Floor Ambient Projection */}
      <ellipse cx="80" cy="144" rx="46" ry="11" fill={`url(#${p}_floorShadow)`} />

      {/* 2. Outer Gyroscopic Brushed Gimbal Ring (45° angle) */}
      <g>
        <ellipse
          cx="80"
          cy="80"
          rx="66"
          ry="24"
          fill="none"
          stroke={`url(#${p}_outerRing)`}
          strokeWidth="4"
          strokeDasharray="24 6 8 6"
          filter={`url(#${p}_glow)`}
          transform="rotate(-40 80 80)"
        />
        {/* Gimbal Counter-Weight Bearings */}
        <circle cx="34" cy="42" r="5" fill="#FFFFFF" filter={`url(#${p}_glow)`} />
        <circle cx="126" cy="118" r="4.5" fill={theme.secondaryLight} />
      </g>

      {/* 3. Inner Kinetic Pulse Ring (-30° counter angle) */}
      <g>
        <ellipse
          cx="80"
          cy="80"
          rx="58"
          ry="20"
          fill="none"
          stroke={theme.primary}
          strokeWidth="2.5"
          strokeDasharray="14 5"
          transform="rotate(45 80 80)"
        />
        <circle cx="122" cy="48" r="4" fill={theme.primaryLight} filter={`url(#${p}_glow)`} />
      </g>

      {/* 4. Central 3D Chronometer Quartz Sphere */}
      <g filter={`url(#${p}_glow)`}>
        {/* Outer Bezel */}
        <circle cx="80" cy="80" r="38" fill={theme.surfaceDark} stroke={theme.primaryLight} strokeWidth="2.5" />
        {/* Sphere Glass Body */}
        <circle cx="80" cy="80" r="35" fill={`url(#${p}_glassSphere)`} />
        {/* Specular Edge Arc */}
        <path d="M52 64 C60 52 90 50 108 62" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        <ellipse cx="68" cy="62" rx="12" ry="6" fill={`url(#${p}_lensGleam)`} transform="rotate(-25 68 62)" />
      </g>

      {/* 5. Precision Chrono Dial & Ticks */}
      <g>
        {/* Dial Perimeter Ring */}
        <circle cx="80" cy="80" r="28" fill="none" stroke={theme.primaryLight} strokeWidth="1.2" strokeDasharray="3 3" />

        {/* 12, 3, 6, 9 Cardinal Ticks */}
        <line x1="80" y1="55" x2="80" y2="61" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
        <line x1="80" y1="99" x2="80" y2="105" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
        <line x1="55" y1="80" x2="61" y2="80" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
        <line x1="99" y1="80" x2="105" y2="80" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />

        {/* Glowing Chrono Sweep Hands */}
        {/* Hour Hand */}
        <line x1="80" y1="80" x2="70" y2="70" stroke={theme.secondaryLight} strokeWidth="3" strokeLinecap="round" />
        {/* Minute / Speed Hand */}
        <line x1="80" y1="80" x2="96" y2="66" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" filter={`url(#${p}_glow)`} />
        {/* Center Jewel Pin */}
        <circle cx="80" cy="80" r="4.5" fill="#0F172A" stroke="#FFFFFF" strokeWidth="1.8" />
        <circle cx="80" cy="80" r="2" fill={theme.primaryLight} />
      </g>

      {/* 6. Orbiting Time Particle Ribbon */}
      <circle cx="28" cy="98" r="3.2" fill={theme.secondaryLight} filter={`url(#${p}_glow)`} />
      <circle cx="134" cy="70" r="2.8" fill={theme.primaryLight} filter={`url(#${p}_glow)`} />
      <circle cx="92" cy="30" r="2.2" fill="#FFFFFF" />
    </svg>
  )
}
