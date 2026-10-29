import React from 'react'

/**
 * 3D Isometric Cyber-Portal / Time Capsule for Coming Soon features
 * Pure BioPad Blue & Cyan palette (#0284C7, #0EA5E9, #38BDF8, #7DD3FC, #0369A1)
 * Isometric suspended capsule, orbiting gyro rings, floating crystal beacon,
 * energetic particle waves, and zero purple tones.
 */
export default function ComingSoon3dSvg({
  size = 110,
  className = '',
  idPrefix = 'soon3d',
}) {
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
        {/* Soft Ambient Ground Shadow (Deep Ocean Blue) */}
        <radialGradient id={`${idPrefix}_groundShadow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#0284C7" stopOpacity="0.45" />
          <stop offset="50%" stopColor="#0EA5E9" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#0284C7" stopOpacity="0" />
        </radialGradient>

        {/* Floating Ring Gradient */}
        <linearGradient id={`${idPrefix}_ringGrad`} x1="15" y1="60" x2="105" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.2" />
          <stop offset="50%" stopColor="#0EA5E9" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#0284C7" stopOpacity="0.3" />
        </linearGradient>

        {/* Capsule Upper Sphere Gradient */}
        <linearGradient id={`${idPrefix}_sphereTop`} x1="38" y1="24" x2="82" y2="68" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#BAE6FD" />
          <stop offset="35%" stopColor="#38BDF8" />
          <stop offset="75%" stopColor="#0284C7" />
          <stop offset="100%" stopColor="#0369A1" />
        </linearGradient>

        {/* Capsule Base Cylinder Gradient */}
        <linearGradient id={`${idPrefix}_capsuleBase`} x1="36" y1="55" x2="84" y2="85" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0284C7" />
          <stop offset="50%" stopColor="#0369A1" />
          <stop offset="100%" stopColor="#075985" />
        </linearGradient>

        {/* Core Energy Glow */}
        <radialGradient id={`${idPrefix}_coreGlow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="35%" stopColor="#7DD3FC" stopOpacity="0.95" />
          <stop offset="70%" stopColor="#0284C7" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#0284C7" stopOpacity="0" />
        </radialGradient>

        {/* Glass Dome Highlight */}
        <linearGradient id={`${idPrefix}_glassGleam`} x1="42" y1="28" x2="68" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.85" />
          <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>

        <filter id={`${idPrefix}_neonBloom`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      <style>{`
        @keyframes floatCapsule3d {
          0%, 100% {
            transform: translateY(0px) rotate(0deg);
          }
          50% {
            transform: translateY(-5px) rotate(2deg);
          }
        }
        @keyframes rotateRingOrbit {
          0% {
            transform: rotateX(70deg) rotateZ(0deg);
          }
          100% {
            transform: rotateX(70deg) rotateZ(360deg);
          }
        }
        @keyframes pulseBeacon {
          0%, 100% {
            transform: scale(0.9);
            opacity: 0.8;
          }
          50% {
            transform: scale(1.15);
            opacity: 1;
          }
        }
        @keyframes twinkleStar {
          0%, 100% { transform: scale(0.7); opacity: 0.3; }
          50% { transform: scale(1.3); opacity: 1; }
        }
        .soon-capsule-float {
          animation: floatCapsule3d 3.8s ease-in-out infinite;
          transform-origin: 60px 60px;
        }
        .soon-beacon-pulse {
          animation: pulseBeacon 2.2s ease-in-out infinite;
          transform-origin: 60px 52px;
        }
        .soon-twinkle-1 {
          animation: twinkleStar 2.6s ease-in-out infinite;
          transform-origin: 90px 28px;
        }
        .soon-twinkle-2 {
          animation: twinkleStar 3.1s ease-in-out infinite 0.7s;
          transform-origin: 30px 40px;
        }
      `}</style>

      {/* 1. Ground Shadow */}
      <ellipse cx="60" cy="106" rx="34" ry="7.5" fill={`url(#${idPrefix}_groundShadow)`} />

      {/* 2. Floating 3D Assembly */}
      <g className="soon-capsule-float">
        {/* Soft Ambient Core Halo */}
        <circle cx="60" cy="54" r="32" fill={`url(#${idPrefix}_coreGlow)`} opacity="0.38" />

        {/* Outer Orbital Ring 1 (Tilted Gyro Horizon) */}
        <ellipse
          cx="60"
          cy="66"
          rx="44"
          ry="14"
          fill="none"
          stroke={`url(#${idPrefix}_ringGrad)`}
          strokeWidth="2.2"
          strokeDasharray="6 3"
          transform="rotate(-15 60 66)"
        />

        {/* Lower Isometric Pedestal / Cylinder Base */}
        <path
          d="M36 68 C36 68 36 84 36 84 C36 93 47 98 60 98 C73 98 84 93 84 84 C84 84 84 68 84 68 Z"
          fill={`url(#${idPrefix}_capsuleBase)`}
        />
        {/* Pedestal Mid-Ring Rim */}
        <ellipse
          cx="60"
          cy="68"
          rx="24"
          ry="7.5"
          fill="#0EA5E9"
          stroke="#7DD3FC"
          strokeWidth="1.2"
        />

        {/* Upper Futuristic Capsule Dome / Sphere */}
        <path
          d="M36 68 C36 46 47 28 60 28 C73 28 84 46 84 68 Z"
          fill={`url(#${idPrefix}_sphereTop)`}
        />

        {/* Inner Tech Core Window (Glow Port) */}
        <ellipse
          cx="60"
          cy="56"
          rx="14"
          ry="15"
          fill="#075985"
        />
        <circle
          cx="60"
          cy="55"
          r="9"
          fill={`url(#${idPrefix}_coreGlow)`}
          className="soon-beacon-pulse"
          filter={`url(#${idPrefix}_neonBloom)`}
        />

        {/* 3D Curved Specular Glass Gleam */}
        <path
          d="M44 38 C50 32 68 32 74 40 C68 36 50 36 44 48 Z"
          fill={`url(#${idPrefix}_glassGleam)`}
        />
        <ellipse
          cx="48"
          cy="42"
          rx="4"
          ry="7"
          transform="rotate(-25 48 42)"
          fill="#FFFFFF"
          opacity="0.8"
        />

        {/* Outer Orbital Ring 2 (Cross Tilt) */}
        <ellipse
          cx="60"
          cy="52"
          rx="38"
          ry="12"
          fill="none"
          stroke="#7DD3FC"
          strokeWidth="1.5"
          strokeOpacity="0.75"
          transform="rotate(22 60 52)"
        />

        {/* Floating Nano Satellite Orb */}
        <circle cx="95" cy="46" r="3.5" fill="#38BDF8" filter={`url(#${idPrefix}_neonBloom)`} />
        <circle cx="95" cy="46" r="1.5" fill="#FFFFFF" />

        {/* Sparkle 1 */}
        <g className="soon-twinkle-1">
          <path
            d="M90 22 L91.8 26.5 L96.5 28 L91.8 29.5 L90 34 L88.2 29.5 L83.5 28 L88.2 26.5 Z"
            fill="#FFFFFF"
          />
        </g>

        {/* Sparkle 2 */}
        <g className="soon-twinkle-2">
          <path
            d="M30 36 L31.2 39.5 L34.5 40.5 L31.2 41.5 L30 45 L28.8 41.5 L25.5 40.5 L28.8 39.5 Z"
            fill="#7DD3FC"
          />
        </g>
      </g>
    </svg>
  )
}
