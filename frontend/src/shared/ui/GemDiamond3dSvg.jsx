import React from 'react'

/**
 * 3D Isometric Animated Diamond / Gemstone
 * Pure BioPad Blue & Diamond Cyan palette (#0284C7, #0EA5E9, #38BDF8, #7DD3FC, #BAE6FD)
 * Features faceted geometry, prismatic refractions,
 * internal caustic reflections, micro-glint starbursts, and floating idle physics.
 */
export default function GemDiamond3dSvg({
  size = 52,
  tierColor = '#0284C7',
  className = '',
  idPrefix = 'gem3d',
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
        {/* Ground Occlusion Shadow */}
        <radialGradient id={`${idPrefix}_shadow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={tierColor} stopOpacity="0.45" />
          <stop offset="60%" stopColor={tierColor} stopOpacity="0.18" />
          <stop offset="100%" stopColor={tierColor} stopOpacity="0" />
        </radialGradient>

        {/* Crown Table (Top Center Facet) */}
        <linearGradient id={`${idPrefix}_table`} x1="32" y1="22" x2="68" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="45%" stopColor="#E0F2FE" />
          <stop offset="100%" stopColor="#BAE6FD" />
        </linearGradient>

        {/* Crown Upper Facet Left */}
        <linearGradient id={`${idPrefix}_crownLeft`} x1="16" y1="36" x2="50" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#7DD3FC" />
          <stop offset="100%" stopColor="#BAE6FD" />
        </linearGradient>

        {/* Crown Upper Facet Right */}
        <linearGradient id={`${idPrefix}_crownRight`} x1="84" y1="36" x2="50" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0284C7" />
          <stop offset="100%" stopColor="#38BDF8" />
        </linearGradient>

        {/* Pavilion Center Face (Front triangular point) */}
        <linearGradient id={`${idPrefix}_pavCenter`} x1="50" y1="44" x2="50" y2="84" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0EA5E9" />
          <stop offset="50%" stopColor="#0284C7" />
          <stop offset="100%" stopColor="#0369A1" />
        </linearGradient>

        {/* Pavilion Left Face */}
        <linearGradient id={`${idPrefix}_pavLeft`} x1="16" y1="44" x2="50" y2="84" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0284C7" />
          <stop offset="100%" stopColor="#075985" />
        </linearGradient>

        {/* Pavilion Right Face */}
        <linearGradient id={`${idPrefix}_pavRight`} x1="84" y1="44" x2="50" y2="84" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0369A1" />
          <stop offset="100%" stopColor="#082F49" />
        </linearGradient>

        {/* Diamond Prismatic Glint Flare */}
        <radialGradient id={`${idPrefix}_flare`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="40%" stopColor="#E0F2FE" stopOpacity="0.85" />
          <stop offset="80%" stopColor={tierColor} stopOpacity="0.4" />
          <stop offset="100%" stopColor={tierColor} stopOpacity="0" />
        </radialGradient>
      </defs>

      <style>{`
        @keyframes floatDiamond {
          0%, 100% {
            transform: translateY(0px) rotate(0deg);
          }
          50% {
            transform: translateY(-4px) rotate(-1.5deg);
          }
        }
        @keyframes diamondGlintPulse {
          0%, 100% {
            transform: scale(0.7) rotate(0deg);
            opacity: 0.35;
          }
          50% {
            transform: scale(1.25) rotate(45deg);
            opacity: 1;
          }
        }
        .diamond-floating-group {
          animation: floatDiamond 3.8s ease-in-out infinite;
          transform-origin: 50% 50%;
        }
        .diamond-glint-point {
          animation: diamondGlintPulse 2.8s ease-in-out infinite;
          transform-origin: 32px 28px;
        }
      `}</style>

      {/* 1. Ground Ambient Shadow */}
      <ellipse cx="50" cy="89" rx="24" ry="5.5" fill={`url(#${idPrefix}_shadow)`} />

      {/* 2. Floating Diamond Geometry */}
      <g className="diamond-floating-group">
        {/* Back Aura */}
        <circle cx="50" cy="46" r="26" fill={`url(#${idPrefix}_flare)`} opacity="0.3" />

        {/* Lower Pavilion (Triangles pointing down to cuelet at 50, 84) */}
        {/* Left Pavilion */}
        <path
          d="M16 44 L32 44 L50 84 Z"
          fill={`url(#${idPrefix}_pavLeft)`}
        />
        {/* Center Pavilion */}
        <path
          d="M32 44 L68 44 L50 84 Z"
          fill={`url(#${idPrefix}_pavCenter)`}
        />
        {/* Right Pavilion */}
        <path
          d="M68 44 L84 44 L50 84 Z"
          fill={`url(#${idPrefix}_pavRight)`}
        />

        {/* Upper Crown (Facets pointing up to the table) */}
        {/* Crown Left Upper */}
        <path
          d="M16 44 L32 24 L32 44 Z"
          fill={`url(#${idPrefix}_crownLeft)`}
        />
        {/* Crown Table (Top Horizontal Hexagon) */}
        <path
          d="M32 24 L68 24 L68 44 L32 44 Z"
          fill={`url(#${idPrefix}_table)`}
        />
        {/* Crown Center-Top Trapezoid */}
        <path
          d="M32 24 L68 24 L50 44 Z"
          fill="rgba(255, 255, 255, 0.4)"
        />
        {/* Crown Right Upper */}
        <path
          d="M68 24 L84 44 L68 44 Z"
          fill={`url(#${idPrefix}_crownRight)`}
        />

        {/* Specular Crisp Facet Outlines */}
        <path
          d="M16 44 L84 44 M32 24 L68 24 M32 24 L16 44 M68 24 L84 44 M32 24 L32 44 L50 84 L68 44 L68 24 M16 44 L50 84 L84 44"
          stroke="rgba(255, 255, 255, 0.55)"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />

        {/* Top Rim Specular Highlight (Pure White Sparkle Line) */}
        <path
          d="M32 24 L68 24"
          stroke="#FFFFFF"
          strokeWidth="1.8"
          strokeLinecap="round"
        />

        {/* 3. Micro Specular Starburst (Glint) */}
        <g className="diamond-glint-point">
          <circle cx="32" cy="28" r="2" fill="#FFFFFF" />
          <path
            d="M32 21 L33.2 26.5 L39 28 L33.2 29.5 L32 35 L30.8 29.5 L25 28 L30.8 26.5 Z"
            fill="#FFFFFF"
          />
        </g>
      </g>
    </svg>
  )
}
