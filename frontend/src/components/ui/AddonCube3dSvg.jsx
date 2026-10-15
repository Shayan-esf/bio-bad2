import React from 'react'

/**
 * 3D Isometric Cyber-Cube / Modular Core for Addons
 * Pure Blue & Cyan palette (#0284C7, #0EA5E9, #38BDF8, #0369A1)
 * Features floating isometric geometry, glowing core facets,
 * specular edge reflections, micro-sparkles, and a smooth idle floating animation.
 */
export default function AddonCube3dSvg({
  size = 52,
  className = '',
  idPrefix = 'addon3d',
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
        {/* Soft Ambient Ground Shadow (Deep Blue) */}
        <radialGradient id={`${idPrefix}_shadow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#0284C7" stopOpacity="0.45" />
          <stop offset="60%" stopColor="#0EA5E9" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#0284C7" stopOpacity="0" />
        </radialGradient>

        {/* Top Face Gradient (Brighter, specular electric cyan-blue) */}
        <linearGradient id={`${idPrefix}_topFace`} x1="20" y1="20" x2="80" y2="50" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#7DD3FC" />
          <stop offset="50%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#0284C7" />
        </linearGradient>

        {/* Left Face Gradient (Medium sapphire blue) */}
        <linearGradient id={`${idPrefix}_leftFace`} x1="18" y1="46" x2="50" y2="82" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0284C7" />
          <stop offset="50%" stopColor="#0369A1" />
          <stop offset="100%" stopColor="#075985" />
        </linearGradient>

        {/* Right Face Gradient (Deep navy/royal blue) */}
        <linearGradient id={`${idPrefix}_rightFace`} x1="82" y1="46" x2="50" y2="82" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0369A1" />
          <stop offset="70%" stopColor="#0C4A6E" />
          <stop offset="100%" stopColor="#082F49" />
        </linearGradient>

        {/* Floating Top Cap (Detached layer - Sky & Ice Blue) */}
        <linearGradient id={`${idPrefix}_capTop`} x1="30" y1="12" x2="70" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#BAE6FD" />
          <stop offset="50%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#0284C7" />
        </linearGradient>

        {/* Glowing Core Orb */}
        <radialGradient id={`${idPrefix}_coreGlow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="40%" stopColor="#38BDF8" stopOpacity="0.9" />
          <stop offset="80%" stopColor="#0284C7" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#0284C7" stopOpacity="0" />
        </radialGradient>

        {/* Filter Glow */}
        <filter id={`${idPrefix}_neonGlow`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="2.5" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      <style>{`
        @keyframes floatAddonCube {
          0%, 100% {
            transform: translateY(0px) rotate(0deg);
          }
          50% {
            transform: translateY(-4px) rotate(1.5deg);
          }
        }
        @keyframes pulseCap {
          0%, 100% {
            transform: translateY(0px);
            opacity: 0.95;
          }
          50% {
            transform: translateY(-2.5px);
            opacity: 1;
          }
        }
        @keyframes sparkleTwinkle {
          0%, 100% { transform: scale(0.8); opacity: 0.3; }
          50% { transform: scale(1.2); opacity: 1; }
        }
        .cube-floating-group {
          animation: floatAddonCube 3.6s ease-in-out infinite;
          transform-origin: 50% 50%;
        }
        .cap-pulse-group {
          animation: pulseCap 3.6s ease-in-out infinite;
          transform-origin: 50% 25%;
        }
        .sparkle-micro {
          animation: sparkleTwinkle 2.4s ease-in-out infinite;
          transform-origin: 75px 22px;
        }
      `}</style>

      {/* 1. Ground Shadow (stays on ground while cube floats) */}
      <ellipse cx="50" cy="88" rx="26" ry="6" fill={`url(#${idPrefix}_shadow)`} />

      {/* 2. Floating 3D Cube Body */}
      <g className="cube-floating-group">
        {/* Ambient Back Glow */}
        <circle cx="50" cy="48" r="28" fill={`url(#${idPrefix}_coreGlow)`} opacity="0.35" />

        {/* Isometric Main Base Cube */}
        {/* Left Side Face */}
        <path
          d="M18 46 L50 63 L50 84 L18 67 Z"
          fill={`url(#${idPrefix}_leftFace)`}
        />
        {/* Right Side Face */}
        <path
          d="M50 63 L82 46 L82 67 L50 84 Z"
          fill={`url(#${idPrefix}_rightFace)`}
        />
        {/* Base Top Face */}
        <path
          d="M50 29 L82 46 L50 63 L18 46 Z"
          fill={`url(#${idPrefix}_topFace)`}
        />

        {/* Inner Tech Creases / Micro-Grid Segments */}
        <path
          d="M34 37.5 L50 46 L66 37.5 M50 46 L50 63"
          stroke="rgba(255, 255, 255, 0.45)"
          strokeWidth="1.2"
          strokeLinecap="round"
        />

        {/* Specular Edge Highlights */}
        <path
          d="M18 46 L50 29 L82 46"
          stroke="rgba(255, 255, 255, 0.85)"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <path
          d="M50 29 L50 63"
          stroke="rgba(255, 255, 255, 0.6)"
          strokeWidth="1"
        />

        {/* 3. Floating Modular Floating Cap (Detached Top Plate) */}
        <g className="cap-pulse-group">
          {/* Cap Under-Shadow */}
          <path
            d="M50 21 L78 35 L50 49 L22 35 Z"
            fill="rgba(0, 0, 0, 0.25)"
          />
          {/* Cap Left Thickness */}
          <path
            d="M22 32 L50 46 L50 49 L22 35 Z"
            fill="#0369A1"
          />
          {/* Cap Right Thickness */}
          <path
            d="M50 46 L78 32 L78 35 L50 49 Z"
            fill="#075985"
          />
          {/* Cap Top Gloss Plate */}
          <path
            d="M50 18 L78 32 L50 46 L22 32 Z"
            fill={`url(#${idPrefix}_capTop)`}
            filter={`url(#${idPrefix}_neonGlow)`}
          />
          {/* Cap Specular Glint */}
          <path
            d="M23 32 L50 19 L77 32"
            stroke="#FFFFFF"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </g>

        {/* 4. Center Glowing Starlet / Core Light */}
        <circle cx="50" cy="32" r="3.5" fill="#FFFFFF" />
        <circle cx="50" cy="32" r="8" fill={`url(#${idPrefix}_coreGlow)`} />

        {/* 5. Sparkle Particle (Top Right) */}
        <g className="sparkle-micro">
          <path
            d="M75 16 L76.5 21 L81.5 22.5 L76.5 24 L75 29 L73.5 24 L68.5 22.5 L73.5 21 Z"
            fill="#FFFFFF"
          />
        </g>
      </g>
    </svg>
  )
}
