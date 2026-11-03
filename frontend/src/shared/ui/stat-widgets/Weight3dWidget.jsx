import React from 'react'

export default function Weight3dWidget({ theme, prefix, size = 160 }) {
  const p = `${prefix}_weight`
  return (
    <svg width={size} height={size} viewBox="0 0 160 160" fill="none" className="overflow-visible">
      <defs>
        {/* Soft Floor Underglow */}
        <radialGradient id={`${p}_floorShadow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={theme.primary} stopOpacity="0.55" />
          <stop offset="60%" stopColor={theme.secondary} stopOpacity="0.15" />
          <stop offset="100%" stopColor={theme.primary} stopOpacity="0" />
        </radialGradient>

        {/* 3D Tempered Glass Surface */}
        <linearGradient id={`${p}_glassTop`} x1="30" y1="50" x2="130" y2="120" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
          <stop offset="25%" stopColor={theme.rim} stopOpacity="0.6" />
          <stop offset="70%" stopColor={theme.surfaceMid} stopOpacity="0.85" />
          <stop offset="100%" stopColor={theme.surfaceDark} stopOpacity="0.95" />
        </linearGradient>

        {/* Glass Platform Rim Extrusion */}
        <linearGradient id={`${p}_glassRim`} x1="20" y1="80" x2="140" y2="120" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#475569" />
          <stop offset="50%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#0B132B" />
        </linearGradient>

        {/* Brushed Stainless Biometric Electrode Pads */}
        <linearGradient id={`${p}_metalPad`} x1="40" y1="60" x2="120" y2="100" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="50%" stopColor="#CBD5E1" />
          <stop offset="100%" stopColor="#64748B" />
        </linearGradient>

        {/* Bloom */}
        <filter id={`${p}_glow`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3.2" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      {/* 1. Floor Drop Reflection */}
      <ellipse cx="80" cy="146" rx="52" ry="12" fill={`url(#${p}_floorShadow)`} />

      {/* 2. Platform Base Cylindrical Depth (Isometric rim) */}
      <path d="M24 96 A56 18 0 0 0 136 96 L136 108 A56 18 0 0 1 24 108 Z" fill={`url(#${p}_glassRim)`} stroke={theme.primary} strokeWidth="1.2" />

      {/* 3. High-Gloss Tempered Glass Circular Platform */}
      <g filter={`url(#${p}_glow)`}>
        <ellipse cx="80" cy="96" rx="56" ry="18" fill={`url(#${p}_glassTop)`} stroke="#FFFFFF" strokeWidth="2.5" />
        {/* Luminous Perimeter LED Ring */}
        <ellipse cx="80" cy="96" rx="51" ry="15.5" fill="none" stroke={theme.primaryLight} strokeWidth="2.2" />
        {/* Specular Front Glass Highlight Arc */}
        <path d="M36 92 A51 15.5 0 0 1 124 92" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" fill="none" />
      </g>

      {/* 4. Biometric Sensor Electrode Pads (Left & Right Arch) */}
      <path
        d="M48 88 C44 94 48 102 54 104 C60 106 66 102 68 96 C64 92 56 86 48 88 Z"
        fill={`url(#${p}_metalPad)`}
        stroke="#94A3B8"
        strokeWidth="1.2"
      />
      <path
        d="M112 88 C116 94 112 102 106 104 C100 106 94 102 92 96 C96 92 104 86 112 88 Z"
        fill={`url(#${p}_metalPad)`}
        stroke="#94A3B8"
        strokeWidth="1.2"
      />

      {/* 5. Center Biometric Calibration Fulcrum Pivot */}
      <ellipse cx="80" cy="96" rx="8" ry="3.5" fill="#0B132B" stroke={theme.secondaryLight} strokeWidth="1.5" />
      <circle cx="80" cy="96" r="2.5" fill="#FFFFFF" filter={`url(#${p}_glow)`} />

      {/* 6. Floating 3D Holographic Weight Readout Capsule (Above Scale) */}
      <g filter={`url(#${p}_glow)`}>
        {/* Floating Capsule Body */}
        <rect x="52" y="32" width="56" height="30" rx="10" fill={theme.surfaceDark} stroke={theme.primaryLight} strokeWidth="2" />
        <rect x="55" y="35" width="50" height="24" rx="8" fill={theme.surfaceMid} />

        {/* Delta Symbol & Digital Trend Wave */}
        <path d="M63 51 L68 41 L73 51 Z" fill="none" stroke={theme.primaryLight} strokeWidth="2" strokeLinejoin="round" />
        <path d="M78 49 L83 44 L87 47 L93 41" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="93" cy="41" r="2.5" fill={theme.secondaryLight} />

        {/* Specular Capsule Glass Gleam */}
        <line x1="56" y1="36" x2="80" y2="36" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
      </g>

      {/* 7. Precision Balance Spark Particles */}
      <circle cx="28" cy="80" r="3" fill={theme.primaryLight} filter={`url(#${p}_glow)`} />
      <circle cx="134" cy="82" r="3" fill={theme.secondaryLight} filter={`url(#${p}_glow)`} />
      <circle cx="80" cy="22" r="2.5" fill="#FFFFFF" filter={`url(#${p}_glow)`} />
    </svg>
  )
}
