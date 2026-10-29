import React from 'react'

/**
 * 3D Isometric Cyber-Coach Whistle & Athletic Badge
 * Luxury Emerald & Mint palette (#059669, #10B981, #34D399, #6EE7B7, #065F46)
 * Features floating isometric geometry, tactical coaching lanyard,
 * glossy reflective facets, micro-sparkles, and athletic glow.
 */
export default function CoachWhistle3dSvg({
  size = 52,
  className = '',
  idPrefix = 'coach3d',
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 select-none ${className}`}
      aria-hidden="true"
    >
      <defs>
        {/* Soft Ambient Ground Shadow (Emerald Tint) */}
        <radialGradient id={`${idPrefix}_shadow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#059669" stopOpacity="0.4" />
          <stop offset="60%" stopColor="#10B981" stopOpacity="0.15" />
          <stop offset="100%" stopColor="#059669" stopOpacity="0" />
        </radialGradient>

        {/* Top/Front Whistle Body Gradient (Vibrant Emerald) */}
        <linearGradient id={`${idPrefix}_whistleMain`} x1="20" y1="25" x2="80" y2="75" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6EE7B7" />
          <stop offset="35%" stopColor="#34D399" />
          <stop offset="70%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>

        {/* Cylinder Chamber Gradient (Glossy Specular) */}
        <linearGradient id={`${idPrefix}_chamber`} x1="45" y1="30" x2="85" y2="70" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#A7F3D0" />
          <stop offset="40%" stopColor="#34D399" />
          <stop offset="85%" stopColor="#047857" />
          <stop offset="100%" stopColor="#064E3B" />
        </linearGradient>

        {/* Core Rim / Mouthpiece Gradient (Deep Athletic Teal) */}
        <linearGradient id={`${idPrefix}_mouthpiece`} x1="15" y1="40" x2="45" y2="55" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#34D399" />
          <stop offset="50%" stopColor="#059669" />
          <stop offset="100%" stopColor="#065F46" />
        </linearGradient>

        {/* Metal Hanging Ring Gradient (Titanium Platinum) */}
        <linearGradient id={`${idPrefix}_metalRing`} x1="75" y1="42" x2="92" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F9FAFB" />
          <stop offset="40%" stopColor="#E5E7EB" />
          <stop offset="75%" stopColor="#9CA3AF" />
          <stop offset="100%" stopColor="#4B5563" />
        </linearGradient>

        {/* Internal Glow Filter */}
        <filter id={`${idPrefix}_glow`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="2.5" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      {/* Floating Physics Layer */}
      <g className="origin-center transition-transform hover:scale-105 duration-300">
        {/* Ground Occlusion Shadow */}
        <ellipse cx="50" cy="88" rx="34" ry="7" fill={`url(#${idPrefix}_shadow)`} />

        {/* Metal Suspension Ring on Rear */}
        <ellipse
          cx="82"
          cy="48"
          rx="9"
          ry="12"
          fill="none"
          stroke={`url(#${idPrefix}_metalRing)`}
          strokeWidth="3.2"
        />

        {/* Whistle Barrel / Sound Chamber (Round Cylinder) */}
        <circle
          cx="62"
          cy="48"
          r="22"
          fill={`url(#${idPrefix}_chamber)`}
          filter={`url(#${idPrefix}_glow)`}
        />

        {/* Specular Inner Chamber Bevel */}
        <circle
          cx="62"
          cy="48"
          r="17"
          fill="none"
          stroke="#A7F3D0"
          strokeWidth="1.5"
          strokeOpacity="0.6"
        />

        {/* Whistle Pea / Core Acoustic Vent Hole */}
        <ellipse cx="62" cy="46" rx="7" ry="8" fill="#064E3B" opacity="0.9" />

        {/* Whistle Mouthpiece / Extended Tube (Isometric Taper) */}
        <path
          d="M20 39 L47 34 L49 62 L22 57 Z"
          fill={`url(#${idPrefix}_mouthpiece)`}
        />

        {/* Main Body Top Shell & Ridge */}
        <path
          d="M20 39 C20 39 42 33 60 30 C72 28 82 36 82 48 C82 50 78 54 62 55 L22 57 C19 57 18 41 20 39 Z"
          fill={`url(#${idPrefix}_whistleMain)`}
          opacity="0.95"
        />

        {/* High Gloss Specular Light Reflection (Arc) */}
        <path
          d="M23 41 L46 37 C54 36 68 35 74 41"
          stroke="#FFFFFF"
          strokeWidth="2"
          strokeLinecap="round"
          strokeOpacity="0.85"
        />

        {/* Tactical Lanyard Ribbon Accent */}
        <path
          d="M86 46 Q95 38 92 28 Q88 20 78 22"
          fill="none"
          stroke="#10B981"
          strokeWidth="2.5"
          strokeDasharray="2 2"
          strokeOpacity="0.75"
        />

        {/* Sparkle Glint Highlights */}
        <path
          d="M32 26 L34 30 L38 32 L34 34 L32 38 L30 34 L26 32 L30 30 Z"
          fill="#ECFDF5"
          opacity="0.9"
        />
        <circle cx="74" cy="34" r="1.8" fill="#FFFFFF" opacity="0.95" />
      </g>
    </svg>
  )
}
