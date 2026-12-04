import { useId, useMemo } from 'react'

/**
 * CreatineTubSvg
 * 3D volumetric sports creatine tub container vector with faceted lid,
 * metallic cyan/emerald seal, specular reflection, and energy sparkles.
 */
export default function CreatineTubSvg({
  size = 56,
  isCompleted = false,
  className = '',
  tone,
}) {
  const useEmerald = isCompleted && tone !== 'blue'
  const rawId = useId()
  const uid = useMemo(() => rawId.replace(/[^a-zA-Z0-9]/g, ''), [rawId])

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 90"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 select-none overflow-visible ${className}`}
      aria-hidden="true"
    >
      <defs>
        {/* Ground ambient shadow */}
        <radialGradient id={`tub-shadow-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={useEmerald ? '#10B981' : '#3B82F6'} stopOpacity="0.45" />
          <stop offset="60%" stopColor={useEmerald ? '#059669' : '#1D4ED8'} stopOpacity="0.15" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </radialGradient>

        {/* 3D Tub Body Cylindrical Lighting */}
        <linearGradient id={`tub-body-${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#1E293B" />
          <stop offset="20%" stopColor="#475569" />
          <stop offset="45%" stopColor="#334155" />
          <stop offset="75%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>

        {/* Tub Label Band Gradient */}
        <linearGradient id={`tub-label-${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop
            offset="0%"
            stopColor={useEmerald ? '#065F46' : '#1E3A8A'}
          />
          <stop
            offset="25%"
            stopColor={useEmerald ? '#10B981' : '#3B82F6'}
          />
          <stop
            offset="50%"
            stopColor={useEmerald ? '#34D399' : '#60A5FA'}
          />
          <stop
            offset="80%"
            stopColor={useEmerald ? '#059669' : '#2563EB'}
          />
          <stop
            offset="100%"
            stopColor={useEmerald ? '#047857' : '#1D4ED8'}
          />
        </linearGradient>

        {/* Screw Lid Cylindrical Lighting */}
        <linearGradient id={`tub-lid-${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#0F172A" />
          <stop offset="20%" stopColor="#64748B" />
          <stop offset="50%" stopColor="#334155" />
          <stop offset="85%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#020617" />
        </linearGradient>

        {/* Lid Top Specular */}
        <linearGradient id={`lid-top-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#94A3B8" />
          <stop offset="100%" stopColor="#334155" />
        </linearGradient>
      </defs>

      {/* 1. Ground Ambient Occlusion */}
      <ellipse cx="40" cy="83" rx="26" ry="6" fill={`url(#tub-shadow-${uid})`} />

      {/* 2. Main Tub Body */}
      <rect
        x="16"
        y="36"
        width="48"
        height="44"
        rx="8"
        fill={`url(#tub-body-${uid})`}
        stroke="rgba(255, 255, 255, 0.2)"
        strokeWidth="1"
      />

      {/* 3. Sport Nutrition Holographic Label Wrap */}
      <rect
        x="16"
        y="45"
        width="48"
        height="26"
        fill={`url(#tub-label-${uid})`}
      />

      {/* Label Text/Graphic Pattern */}
      <g fill="#FFFFFF" opacity="0.9">
        {/* Lightning Energy Icon inside Label */}
        <path
          d="M40 48 L35 58 L39 58 L38 68 L46 56 L41 56 Z"
          fill="#FFFFFF"
          filter="drop-shadow(0 1px 2px rgba(0,0,0,0.5))"
        />
      </g>

      {/* Specular body glint line */}
      <path
        d="M24 38 L24 77"
        stroke="#FFFFFF"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeOpacity="0.4"
      />

      {/* 4. Ribbed Screw Lid */}
      <rect
        x="18"
        y="23"
        width="44"
        height="14"
        rx="3"
        fill={`url(#tub-lid-${uid})`}
        stroke="rgba(255, 255, 255, 0.3)"
        strokeWidth="0.8"
      />

      {/* Lid grip grooves */}
      <g stroke="rgba(255, 255, 255, 0.25)" strokeWidth="0.9">
        <line x1="24" y1="25" x2="24" y2="35" />
        <line x1="30" y1="25" x2="30" y2="35" />
        <line x1="36" y1="25" x2="36" y2="35" />
        <line x1="42" y1="25" x2="42" y2="35" />
        <line x1="48" y1="25" x2="48" y2="35" />
        <line x1="54" y1="25" x2="54" y2="35" />
      </g>

      {/* 5. Lid Top Ellipse */}
      <ellipse
        cx="40"
        cy="23"
        rx="22"
        ry="5"
        fill={`url(#lid-top-${uid})`}
        stroke="rgba(255, 255, 255, 0.5)"
        strokeWidth="0.8"
      />

      {/* Top Cap Brand Seal */}
      <circle
        cx="40"
        cy="23"
        r="3"
        fill={useEmerald ? '#34D399' : '#60A5FA'}
        opacity="0.9"
      />
    </svg>
  )
}
