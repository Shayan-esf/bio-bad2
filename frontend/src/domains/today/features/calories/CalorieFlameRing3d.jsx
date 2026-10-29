import { useId, useMemo } from 'react'
import { toFaNum } from '../../../nutrition/features/calories/calorie-data.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'

/**
 * CalorieFlameRing3d
 * 3D volumetric Apple Fitness / Bio-Ring style calorie gauge.
 * Displays concentric dynamic progress arc, neon glowing orbital tip,
 * faceted central volumetric apple/energy vector with flame core, and live percentage.
 */
export default function CalorieFlameRing3d({
  pct = 68,
  size = 80,
  className = '',
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const rawId = useId()
  const uid = useMemo(() => rawId.replace(/[^a-zA-Z0-9]/g, ''), [rawId])
  const clampedPct = Math.max(0, Math.min(100, Math.round(pct)))

  // Geometry
  const radius = 34
  const strokeWidth = 6.5
  const circ = 2 * Math.PI * radius
  const strokeDashoffset = circ - (clampedPct / 100) * circ

  // Calculate tip angle for orbital glowing head
  const angle = (clampedPct / 100) * 360 - 90
  const rad = (angle * Math.PI) / 180
  const tipX = 44 + radius * Math.cos(rad)
  const tipY = 44 + radius * Math.sin(rad)

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 select-none group cursor-pointer active:scale-95 transition-transform duration-200 ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 88 88"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="overflow-visible"
      >
        <defs>
          <style>{`
            @keyframes flamePulse-${uid} {
              0%, 100% { transform: scale(1); opacity: 0.95; }
              50% { transform: scale(1.08) translateY(-1px); opacity: 1; }
            }
            @keyframes ringOrbit-${uid} {
              0%, 100% { transform: rotate(0deg); }
              50% { transform: rotate(6deg); }
            }
            @keyframes glowBreathe-${uid} {
              0%, 100% { opacity: 0.45; }
              50% { opacity: 0.9; }
            }
            .flame-anim-${uid} {
              animation: flamePulse-${uid} 2.6s ease-in-out infinite;
              transform-origin: 44px 44px;
            }
            .glow-anim-${uid} {
              animation: glowBreathe-${uid} 3.2s ease-in-out infinite;
            }
          `}</style>

          {/* Deep Ambient Glow behind the ring */}
          <radialGradient id={`glow-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#10B981" stopOpacity="0.45" />
            <stop offset="60%" stopColor="#059669" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
          </radialGradient>

          {/* Glowing 3D Progress Stroke */}
          <linearGradient id={`ring-grad-${uid}`} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#059669" />
            <stop offset="40%" stopColor="#10B981" />
            <stop offset="80%" stopColor="#34D399" />
            <stop offset="100%" stopColor="#6EE7B7" />
          </linearGradient>

          {/* Central 3D Energy Core Gradient */}
          <radialGradient id={`core-energy-${uid}`} cx="40%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
            <stop offset="25%" stopColor="#6EE7B7" stopOpacity="0.85" />
            <stop offset="60%" stopColor="#10B981" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#064E3B" stopOpacity="0.95" />
          </radialGradient>
        </defs>

        {/* 1. Ambient Background Light */}
        <circle cx="44" cy="44" r="42" fill={`url(#glow-${uid})`} className={`glow-anim-${uid}`} />

        {/* 2. Track Background Ring with Soft Outer Border */}
        <circle
          cx="44"
          cy="44"
          r={radius}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-black/10 dark:text-white/10"
          fill="none"
        />

        {/* 3. Volumetric Animated Progress Arc */}
        <circle
          cx="44"
          cy="44"
          r={radius}
          stroke={`url(#ring-grad-${uid})`}
          strokeWidth={strokeWidth}
          strokeDasharray={circ}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          transform="rotate(-90 44 44)"
          fill="none"
          filter="drop-shadow(0 0 5px rgba(16, 185, 129, 0.55))"
          style={{ transition: 'stroke-dashoffset 0.8s cubic-bezier(0.16, 1, 0.3, 1)' }}
        />

        {/* 4. Active Glowing Orbital Tip Head (if > 0%) */}
        {clampedPct > 2 && (
          <circle
            cx={tipX}
            cy={tipY}
            r={3.8}
            fill="#FFFFFF"
            filter="drop-shadow(0 0 3px #34D399)"
          />
        )}

        {/* 5. Central 3D Organic Apple Core / Energy Flame */}
        <g className={`flame-anim-${uid}`}>
          {/* Apple / Bio-Energy Base Body */}
          <path
            d="M44 57 C37 57 33 50 33 43 C33 37 36.5 34 40.5 34 C42.5 34 43.5 35 44 35.5 C44.5 35 45.5 34 47.5 34 C51.5 34 55 37 55 43 C55 50 51 57 44 57 Z"
            fill={`url(#core-energy-${uid})`}
            filter="drop-shadow(0 2px 4px rgba(0, 0, 0, 0.3))"
          />

          {/* Leaf / Sparkle Accent */}
          <path
            d="M44 33 C44 29 47 27 50 28 C49 31 46 33 44 33 Z"
            fill="#34D399"
          />

          {/* Specular Highlight */}
          <ellipse
            cx="39"
            cy="40"
            rx="2.5"
            ry="4.5"
            transform="rotate(-25 39 40)"
            fill="#FFFFFF"
            fillOpacity="0.75"
          />
        </g>
      </svg>

      {/* Floating Center Badge for % when hovered or glanceable */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center pt-2.5">
        <span
          className="text-[13px] font-black leading-none text-white tracking-tight drop-shadow-[0_1px_3px_rgba(0,0,0,0.8)]"
          style={{ fontFamily: 'var(--font-num, inherit)' }}
        >
          {pct != null ? `${isFa ? toFaNum(clampedPct) : clampedPct}٪` : '--'}
        </span>
      </div>
    </div>
  )
}
