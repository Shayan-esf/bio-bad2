import React from 'react'

/**
 * 3D Photorealistic & Luminescent Sleep Moon Orb SVG
 * Features floating celestial crescent, stardust particle glimmer,
 * deep ocean-blue ambient backlighting, and smooth glass sheen.
 * Adheres strictly to Zero-Purple BioPad Ocean Blue design system.
 */
export default function SleepMoon3dSvg({
  size = 96,
  score = 85,
  className = '',
}) {
  const idPrefix = 's3d'
  const isOptimal = score >= 85

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 select-none ${className}`}
      aria-hidden="true"
    >
      <defs>
        {/* Ambient Backlight Glow */}
        <radialGradient id={`${idPrefix}_glow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#0284C7" stopOpacity="0.45" />
          <stop offset="50%" stopColor="#0EA5E9" stopOpacity="0.20" />
          <stop offset="85%" stopColor="#38BDF8" stopOpacity="0.05" />
          <stop offset="100%" stopColor="#0284C7" stopOpacity="0" />
        </radialGradient>

        {/* 3D Moon Surface Gradient */}
        <linearGradient id={`${idPrefix}_moonSurface`} x1="0.2" y1="0.1" x2="0.9" y2="0.9">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
          <stop offset="25%" stopColor="#E0F2FE" stopOpacity="0.95" />
          <stop offset="55%" stopColor="#7DD3FC" stopOpacity="0.9" />
          <stop offset="80%" stopColor="#0284C7" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#0C4A6E" stopOpacity="0.95" />
        </linearGradient>

        {/* Inner Moon Shadow for 3D Depth */}
        <radialGradient id={`${idPrefix}_craterGlow`} cx="40%" cy="35%" r="60%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
          <stop offset="60%" stopColor="#38BDF8" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#0369A1" stopOpacity="0.9" />
        </radialGradient>

        {/* Celestial Ring Gradient */}
        <linearGradient id={`${idPrefix}_ringGrad`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.8" />
          <stop offset="50%" stopColor="#BAE6FD" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#0284C7" stopOpacity="0.7" />
        </linearGradient>
      </defs>

      {/* Atmospheric Ambient Glow */}
      <circle cx="60" cy="60" r="54" fill={`url(#${idPrefix}_glow)`} />

      {/* Orbital Circadian Ring */}
      <ellipse
        cx="60"
        cy="60"
        rx="46"
        ry="22"
        transform="rotate(-28 60 60)"
        stroke={`url(#${idPrefix}_ringGrad)`}
        strokeWidth="1.8"
        strokeDasharray="6 3"
        strokeOpacity="0.6"
      />

      {/* 3D Crescent Moon Geometry */}
      <g transform="translate(60, 60) rotate(-15) translate(-60, -60)">
        {/* Soft Depth Drop-Shadow */}
        <path
          d="M62 24C41.0132 24 24 41.0132 24 62C24 82.9868 41.0132 100 62 100C67.8 100 73.3 98.6 78.2 96.2C59.5 91.5 46.5 75.2 46.5 56.5C46.5 38.5 58.8 22.8 77 18.2C72.2 21.8 67.3 24 62 24Z"
          fill="#0369A1"
          opacity="0.25"
          transform="translate(1, 3)"
        />

        {/* Main 3D Crescent Moon */}
        <path
          d="M60 22C39.0132 22 22 39.0132 22 60C22 80.9868 39.0132 98 60 98C65.8 98 71.3 96.6 76.2 94.2C57.5 89.5 44.5 73.2 44.5 54.5C44.5 36.5 56.8 20.8 75 16.2C70.2 19.8 65.3 22 60 22Z"
          fill={`url(#${idPrefix}_moonSurface)`}
        />

        {/* Specular Inner Highlight along the inner curve */}
        <path
          d="M58 26C40.3269 26 26 40.3269 26 58C26 73.2 36.8 86 50.8 89.1C44.2 80.2 40.5 69.2 40.5 57.5C40.5 42.8 47.8 29.8 59 22.5C58.7 23.6 58.3 24.8 58 26Z"
          fill="#FFFFFF"
          opacity="0.45"
        />

        {/* Craters / Biological Surface Micro-Textures */}
        <circle cx="38" cy="54" r="3.2" fill="#0369A1" opacity="0.25" />
        <circle cx="44" cy="72" r="4.5" fill="#0369A1" opacity="0.20" />
        <circle cx="34" cy="66" r="2.2" fill="#0369A1" opacity="0.22" />
        <circle cx="52" cy="85" r="3.8" fill="#0369A1" opacity="0.18" />
      </g>

      {/* Floating Sparkles & Restorative Stardust */}
      <g>
        {/* Star 1 */}
        <circle cx="82" cy="34" r="2.5" fill="#BAE6FD" />
        <path d="M82 29L83 33L87 34L83 35L82 39L81 35L77 34L81 33L82 29Z" fill="#FFFFFF" opacity="0.9" />

        {/* Star 2 */}
        <circle cx="94" cy="64" r="1.8" fill="#38BDF8" opacity="0.8" />
        <path d="M94 60L95 63L98 64L95 65L94 68L93 65L90 64L93 63L94 60Z" fill="#FFFFFF" opacity="0.75" />

        {/* Star 3 (Soft ambient dot) */}
        <circle cx="76" cy="84" r="1.5" fill="#7DD3FC" opacity="0.7" />
        <circle cx="28" cy="38" r="1.4" fill="#38BDF8" opacity="0.5" />
        <circle cx="90" cy="48" r="1.2" fill="#E0F2FE" opacity="0.8" />
      </g>
    </svg>
  )
}
