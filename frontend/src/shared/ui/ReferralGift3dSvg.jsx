import React from 'react'

/**
 * 3D Isometric Cyber-Reward Gift Box with Ribbon & Sparkles
 * Warm Amber, Gold & Coral palette (#F59E0B, #F97316, #FBBF24, #FEF08A)
 * Features floating isometric geometry, glossy ribbon bow, ambient ground shadow,
 * specular edge reflections, and micro-sparkles.
 */
export default function ReferralGift3dSvg({
  size = 52,
  className = '',
  idPrefix = 'gift3d',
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
        {/* Soft Ambient Ground Shadow (Warm Amber Tint) */}
        <radialGradient id={`${idPrefix}_shadow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#EA580C" stopOpacity="0.45" />
          <stop offset="60%" stopColor="#F59E0B" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#D97706" stopOpacity="0" />
        </radialGradient>

        {/* Box Top Lid Face Gradient (Specular Golden Amber) */}
        <linearGradient id={`${idPrefix}_topFace`} x1="20" y1="22" x2="80" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="50%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>

        {/* Box Left Face Gradient (Warm Orange) */}
        <linearGradient id={`${idPrefix}_leftFace`} x1="18" y1="46" x2="50" y2="82" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F97316" />
          <stop offset="50%" stopColor="#EA580C" />
          <stop offset="100%" stopColor="#C2410C" />
        </linearGradient>

        {/* Box Right Face Gradient (Deep Burnt Orange/Amber) */}
        <linearGradient id={`${idPrefix}_rightFace`} x1="82" y1="46" x2="50" y2="82" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#EA580C" />
          <stop offset="70%" stopColor="#C2410C" />
          <stop offset="100%" stopColor="#9A3412" />
        </linearGradient>

        {/* Golden Ribbon Vertical Gradient */}
        <linearGradient id={`${idPrefix}_ribbonV`} x1="42" y1="20" x2="58" y2="80" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="35%" stopColor="#FBBF24" />
          <stop offset="75%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>

        {/* Golden Ribbon Horizontal Top */}
        <linearGradient id={`${idPrefix}_ribbonTopH`} x1="20" y1="36" x2="80" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="50%" stopColor="#FDE047" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>

        {/* Ribbon Bow Left Loop */}
        <linearGradient id={`${idPrefix}_bowLeft`} x1="26" y1="12" x2="50" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="50%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>

        {/* Ribbon Bow Right Loop */}
        <linearGradient id={`${idPrefix}_bowRight`} x1="74" y1="12" x2="50" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="50%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>

        {/* Filter Glow */}
        <filter id={`${idPrefix}_glow`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="2.5" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      {/* 1. Ground Shadow */}
      <ellipse cx="50" cy="88" rx="34" ry="8" fill={`url(#${idPrefix}_shadow)`} />

      {/* 2. Floating Animated Container */}
      <g className="transition-transform duration-500 ease-out">
        {/* Isometric Box Main Body */}
        {/* Left Side Face */}
        <path
          d="M20 46 L50 63 L50 83 L20 66 Z"
          fill={`url(#${idPrefix}_leftFace)`}
        />
        {/* Right Side Face */}
        <path
          d="M50 63 L80 46 L80 66 L50 83 Z"
          fill={`url(#${idPrefix}_rightFace)`}
        />
        {/* Top Face */}
        <path
          d="M50 29 L80 46 L50 63 L20 46 Z"
          fill={`url(#${idPrefix}_topFace)`}
        />

        {/* Box Lid Overhang Rim for 3D realism */}
        <path
          d="M18 45 L50 63 L50 67 L18 49 Z"
          fill="#C2410C"
          opacity="0.6"
        />
        <path
          d="M50 63 L82 45 L82 49 L50 67 Z"
          fill="#9A3412"
          opacity="0.8"
        />

        {/* Vertical Ribbon Bands */}
        {/* Top Face Ribbon Vertical */}
        <path
          d="M44 32.5 L56 39.5 L56 59.5 L44 52.5 Z"
          fill={`url(#${idPrefix}_ribbonV)`}
        />
        {/* Top Face Ribbon Horizontal */}
        <path
          d="M32 39.5 L68 39.5 L68 52.5 L32 52.5 Z"
          fill={`url(#${idPrefix}_ribbonTopH)`}
          opacity="0.85"
        />
        {/* Left Face Ribbon Vertical */}
        <path
          d="M32 52.5 L38 56 L38 76 L32 72.5 Z"
          fill={`url(#${idPrefix}_ribbonV)`}
        />
        {/* Right Face Ribbon Vertical */}
        <path
          d="M62 56 L68 52.5 L68 72.5 L62 76 Z"
          fill={`url(#${idPrefix}_ribbonV)`}
        />

        {/* Specular Highlights on Edges */}
        <path
          d="M50 29 L80 46"
          stroke="#FEF08A"
          strokeWidth="1.2"
          strokeLinecap="round"
          opacity="0.8"
        />
        <path
          d="M50 29 L20 46"
          stroke="#FFFBEB"
          strokeWidth="1.4"
          strokeLinecap="round"
          opacity="0.9"
        />
        <path
          d="M50 63 L50 83"
          stroke="#FDE047"
          strokeWidth="1"
          strokeLinecap="round"
          opacity="0.75"
        />

        {/* 3D Big Glossy Ribbon Bow on Top */}
        {/* Left Loop */}
        <path
          d="M50 31 C36 17 24 22 28 32 C31 38 43 35 50 33 Z"
          fill={`url(#${idPrefix}_bowLeft)`}
          stroke="#FEF08A"
          strokeWidth="1"
        />
        <path
          d="M36 24 C31 27 34 32 42 32"
          stroke="#FFFFFF"
          strokeWidth="1"
          strokeLinecap="round"
          opacity="0.7"
        />

        {/* Right Loop */}
        <path
          d="M50 31 C64 17 76 22 72 32 C69 38 57 35 50 33 Z"
          fill={`url(#${idPrefix}_bowRight)`}
          stroke="#FDE047"
          strokeWidth="1"
        />
        <path
          d="M64 24 C69 27 66 32 58 32"
          stroke="#FEF08A"
          strokeWidth="1"
          strokeLinecap="round"
          opacity="0.7"
        />

        {/* Center Ribbon Knot (Glowing Jewel Knot) */}
        <ellipse
          cx="50"
          cy="32"
          rx="5"
          ry="4"
          fill="#FFFBEB"
          stroke="#F59E0B"
          strokeWidth="1.2"
          filter={`url(#${idPrefix}_glow)`}
        />

        {/* Hanging Ribbon Tails */}
        <path
          d="M48 34 C44 40 40 46 36 49 C38 48 44 44 48 37 Z"
          fill="#FBBF24"
          opacity="0.9"
        />
        <path
          d="M52 34 C56 40 60 46 64 49 C62 48 56 44 52 37 Z"
          fill="#F59E0B"
          opacity="0.9"
        />

        {/* Sparkling Magic Stars around Box */}
        {/* Top-Right Big Star */}
        <path
          d="M80 18 L82 23 L87 25 L82 27 L80 32 L78 27 L73 25 L78 23 Z"
          fill="#FDE047"
          filter={`url(#${idPrefix}_glow)`}
        />
        <circle cx="80" cy="25" r="1.5" fill="#FFFFFF" />

        {/* Top-Left Small Star */}
        <path
          d="M19 28 L20.5 31.5 L24 33 L20.5 34.5 L19 38 L17.5 34.5 L14 33 L17.5 31.5 Z"
          fill="#FEF08A"
          filter={`url(#${idPrefix}_glow)`}
        />

        {/* Bottom Sparkle Dot */}
        <circle cx="84" cy="48" r="1.8" fill="#FDE047" opacity="0.8" />
        <circle cx="16" cy="56" r="1.4" fill="#FBBF24" opacity="0.7" />
      </g>
    </svg>
  )
}
