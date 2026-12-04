import React, { useId } from 'react'

/**
 * 3D Photorealistic & Animated Water Vessel SVG
 * Features dynamic water fill level, rising effervescent bubbles,
 * glass caustics, specular reflections, and idle float physics.
 */
export default function WaterGlass3dSvg({
  size = 96,
  fillPct = 70,
  className = '',
}) {
  // Clamp fill percentage between 5% and 100%
  const clampedPct = Math.max(8, Math.min(100, Number(fillPct) || 0))
  // Glass interior bounds: bottom is y=110, top is y=38 (height = 72)
  const waterHeight = (72 * clampedPct) / 100
  const waterTopY = 110 - waterHeight

  // Generate unique IDs for SVG defs to avoid collisions when multiple instances are mounted
  const idPrefix = `w3d-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 130"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 select-none ${className}`}
      aria-hidden="true"
    >
      <defs>
        {/* Ground ambient occlusion & water caustic shadow */}
        <radialGradient id={`${idPrefix}_ground`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#0284C7" stopOpacity="0.32" />
          <stop offset="45%" stopColor="#0369A1" stopOpacity="0.16" />
          <stop offset="85%" stopColor="#0284C7" stopOpacity="0.04" />
          <stop offset="100%" stopColor="#0284C7" stopOpacity="0" />
        </radialGradient>

        {/* 3D Glass Outer Cylindrical Gradient */}
        <linearGradient id={`${idPrefix}_glassBody`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#E0F2FE" stopOpacity="0.5" />
          <stop offset="14%" stopColor="#FFFFFF" stopOpacity="0.8" />
          <stop offset="35%" stopColor="#BAE6FD" stopOpacity="0.25" />
          <stop offset="70%" stopColor="#38BDF8" stopOpacity="0.18" />
          <stop offset="88%" stopColor="#0284C7" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#0369A1" stopOpacity="0.55" />
        </linearGradient>

        {/* Thick Crystal Base Gradient */}
        <linearGradient id={`${idPrefix}_glassBase`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#7DD3FC" stopOpacity="0.6" />
          <stop offset="25%" stopColor="#FFFFFF" stopOpacity="0.9" />
          <stop offset="60%" stopColor="#38BDF8" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#0284C7" stopOpacity="0.7" />
        </linearGradient>

        {/* Water Liquid Vertical Deep Gradient */}
        <linearGradient id={`${idPrefix}_waterLiquid`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.85" />
          <stop offset="35%" stopColor="#0284C7" stopOpacity="0.92" />
          <stop offset="85%" stopColor="#0369A1" stopOpacity="0.96" />
          <stop offset="100%" stopColor="#075985" stopOpacity="0.98" />
        </linearGradient>

        {/* Water Surface Meniscus Gradient */}
        <radialGradient id={`${idPrefix}_meniscus`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#E0F2FE" stopOpacity="0.95" />
          <stop offset="60%" stopColor="#38BDF8" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#0284C7" stopOpacity="0.95" />
        </radialGradient>

        {/* Glass Top Rim Gradient */}
        <linearGradient id={`${idPrefix}_rimGrad`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#BAE6FD" />
          <stop offset="25%" stopColor="#FFFFFF" />
          <stop offset="70%" stopColor="#7DD3FC" />
          <stop offset="100%" stopColor="#0284C7" />
        </linearGradient>

        {/* Droplet Glow Filter */}
        <filter id={`${idPrefix}_glow`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="1.5" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>

        {/* Clip Path for Water inside Tapered Tumbler */}
        <clipPath id={`${idPrefix}_innerClip`}>
          <path
            d="M 33 36
               C 33 36 38 106 40 111
               C 42 116 78 116 80 111
               C 82 106 87 36 87 36
               Z"
          />
        </clipPath>

        <style>{`
          @keyframes waterFloat {
            0%, 100% {
              transform: translateY(0px);
            }
            50% {
              transform: translateY(-3px);
            }
          }

          @keyframes bubbleUp1 {
            0% {
              transform: translateY(0px) translateX(0px) scale(0.8);
              opacity: 0;
            }
            30% {
              opacity: 0.85;
            }
            80% {
              transform: translateY(-42px) translateX(2px) scale(1.1);
              opacity: 0.6;
            }
            100% {
              transform: translateY(-60px) translateX(-2px) scale(1.3);
              opacity: 0;
            }
          }

          @keyframes bubbleUp2 {
            0% {
              transform: translateY(0px) translateX(0px) scale(0.7);
              opacity: 0;
            }
            35% {
              opacity: 0.9;
            }
            75% {
              transform: translateY(-38px) translateX(-3px) scale(1.05);
              opacity: 0.55;
            }
            100% {
              transform: translateY(-56px) translateX(1px) scale(1.2);
              opacity: 0;
            }
          }

          @keyframes bubbleUp3 {
            0% {
              transform: translateY(0px) translateX(0px) scale(0.85);
              opacity: 0;
            }
            25% {
              opacity: 0.8;
            }
            70% {
              transform: translateY(-34px) translateX(3px) scale(1.15);
              opacity: 0.5;
            }
            100% {
              transform: translateY(-52px) translateX(0px) scale(1.25);
              opacity: 0;
            }
          }

          @keyframes surfaceRipple {
            0%, 100% {
              transform: scaleY(1);
            }
            50% {
              transform: scaleY(1.18);
            }
          }

          .water-vessel-animated {
            animation: waterFloat 4.2s ease-in-out infinite;
          }

          .w-bubble-1 {
            animation: bubbleUp1 3.4s cubic-bezier(0.4, 0, 0.2, 1) infinite;
            transform-origin: center bottom;
          }

          .w-bubble-2 {
            animation: bubbleUp2 2.9s cubic-bezier(0.4, 0, 0.2, 1) infinite 0.8s;
            transform-origin: center bottom;
          }

          .w-bubble-3 {
            animation: bubbleUp3 3.8s cubic-bezier(0.4, 0, 0.2, 1) infinite 1.6s;
            transform-origin: center bottom;
          }

          .w-surface-ripple {
            animation: surfaceRipple 2.6s ease-in-out infinite;
            transform-origin: center center;
          }
        `}</style>
      </defs>

      {/* Floating Animated Vessel Assembly */}
      <g className="water-vessel-animated">
        {/* Soft caustic contact shadow on desk/card */}
        <ellipse cx="60" cy="122" rx="42" ry="7" fill={`url(#${idPrefix}_ground)`} />

        {/* Outer Glass Back Wall */}
        <path
          d="M 32 35
             C 32 35 37 108 39 113
             C 41 118 79 118 81 113
             C 83 108 88 35 88 35
             Z"
          fill="rgba(186, 230, 253, 0.12)"
          stroke="rgba(224, 242, 254, 0.3)"
          strokeWidth="1.2"
        />

        {/* Liquid Container clipped inside the glass */}
        <g clipPath={`url(#${idPrefix}_innerClip)`}>
          {/* Main Liquid Column */}
          <rect
            x="30"
            y={waterTopY}
            width="60"
            height={waterHeight + 10}
            fill={`url(#${idPrefix}_waterLiquid)`}
          />

          {/* Liquid Side Caustic Reflections */}
          <path
            d={`M 34 ${waterTopY} L 38 114 L 43 114 L 39 ${waterTopY} Z`}
            fill="#BAE6FD"
            fillOpacity="0.32"
          />
          <path
            d={`M 81 ${waterTopY} L 85 114 L 83 114 L 79 ${waterTopY} Z`}
            fill="#38BDF8"
            fillOpacity="0.28"
          />

          {/* Effervescent Floating Bubbles */}
          <g>
            <circle cx="52" cy="104" r="2.2" fill="#FFFFFF" fillOpacity="0.75" className="w-bubble-1" />
            <circle cx="64" cy="108" r="1.8" fill="#FFFFFF" fillOpacity="0.8" className="w-bubble-2" />
            <circle cx="58" cy="102" r="2.5" fill="#E0F2FE" fillOpacity="0.7" className="w-bubble-3" />
            <circle cx="46" cy="106" r="1.5" fill="#FFFFFF" fillOpacity="0.6" className="w-bubble-2" />
          </g>

          {/* Internal Ice Cube Refraction Accent */}
          {clampedPct >= 40 && (
            <rect
              x="50"
              y={Math.min(95, waterTopY + 12)}
              width="14"
              height="14"
              rx="3"
              fill="#FFFFFF"
              fillOpacity="0.18"
              stroke="#BAE6FD"
              strokeWidth="0.8"
              strokeOpacity="0.4"
              transform={`rotate(14, 57, ${Math.min(95, waterTopY + 12) + 7})`}
            />
          )}

          {/* 3D Liquid Top Meniscus Ellipse */}
          <ellipse
            cx="60"
            cy={waterTopY}
            rx={23 - (110 - waterTopY) * 0.05}
            ry="4.5"
            fill={`url(#${idPrefix}_meniscus)`}
            className="w-surface-ripple"
          />
          {/* Meniscus Specular Rim Light */}
          <ellipse
            cx="60"
            cy={waterTopY}
            rx={22 - (110 - waterTopY) * 0.05}
            ry="3.8"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="0.9"
            strokeOpacity="0.85"
          />
        </g>

        {/* Thick Solid Crystal Glass Base */}
        <path
          d="M 39 111
             C 41 117 79 117 81 111
             C 81 115 78 119 60 119
             C 42 119 39 115 39 111
             Z"
          fill={`url(#${idPrefix}_glassBase)`}
        />
        <ellipse cx="60" cy="113" rx="21" ry="3.8" fill="#0284C7" fillOpacity="0.35" />

        {/* Outer 3D Glass Body Cylinder Overlay with Gradients */}
        <path
          d="M 32 35
             C 32 35 37 108 39 113
             C 41 118 79 118 81 113
             C 83 108 88 35 88 35
             Z"
          fill={`url(#${idPrefix}_glassBody)`}
          stroke="rgba(255, 255, 255, 0.4)"
          strokeWidth="1.2"
        />

        {/* Glass Left Specular Highlights (Double Vertical Flare) */}
        <path
          d="M 37 38 C 38 58 41 88 42 108"
          stroke="#FFFFFF"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeOpacity="0.75"
        />
        <path
          d="M 42 42 C 43 56 45 80 46 98"
          stroke="#FFFFFF"
          strokeWidth="1"
          strokeLinecap="round"
          strokeOpacity="0.45"
        />

        {/* Glass Right Specular Subtle Blue Edge */}
        <path
          d="M 83 40 C 82 58 79 88 78 108"
          stroke="#38BDF8"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeOpacity="0.55"
        />

        {/* Realistic Condensation Drops on Glass Wall */}
        <ellipse cx="44" cy="58" rx="1.4" ry="2.2" fill="#FFFFFF" fillOpacity="0.8" />
        <ellipse cx="46" cy="74" rx="1.2" ry="1.8" fill="#FFFFFF" fillOpacity="0.75" />
        <ellipse cx="76" cy="66" rx="1.3" ry="2" fill="#BAE6FD" fillOpacity="0.85" />

        {/* Glass Mouth Rim Lip (3D Ellipse) */}
        <ellipse
          cx="60"
          cy="35"
          rx="28"
          ry="6.5"
          fill="none"
          stroke={`url(#${idPrefix}_rimGrad)`}
          strokeWidth="2.2"
        />
        {/* Glass Mouth Inner Rim Shadow */}
        <ellipse
          cx="60"
          cy="35"
          rx="26"
          ry="5.8"
          fill="none"
          stroke="rgba(2, 132, 199, 0.4)"
          strokeWidth="1"
        />
        {/* Front Lip Specular Glint */}
        <path
          d="M 42 37 C 48 40 72 40 78 37"
          stroke="#FFFFFF"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeOpacity="0.9"
        />
      </g>
    </svg>
  )
}
