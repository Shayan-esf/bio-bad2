import { useId } from 'react'

/**
 * CycleBlossomBackground
 * Graded dawn sky with soft floral hills matching Flutter's CycleBlossomBackground
 */
export default function CycleBlossomBackground({ className = '' }) {
  const uid = useId().replace(/:/g, '')
  const skyId = `blossomSky-${uid}`
  const sunId = `sunGlow-${uid}`

  return (
    <div
      className={`relative w-full h-full overflow-hidden pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 428 260"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full"
      >
        <defs>
          <linearGradient id={skyId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#B03A5B" />
            <stop offset="52%" stopColor="#FF8FA6" />
            <stop offset="85%" stopColor="#FFD9E0" />
            <stop offset="100%" stopColor="#F7F7F7" stopOpacity="0.9" />
          </linearGradient>

          <radialGradient id={sunId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
            <stop offset="60%" stopColor="#FFF4F6" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#FFF4F6" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Sky gradient background */}
        <rect width="428" height="260" fill={`url(#${skyId})`} />

        {/* Low sun and aura */}
        <circle cx="214" cy="140" r="64" fill={`url(#${sunId})`} />
        <circle cx="214" cy="140" r="32" fill="#FFF6F8" opacity="0.85" />

        {/* Soft atmospheric clouds */}
        <ellipse cx="90" cy="85" rx="42" ry="14" fill="#FFFFFF" opacity="0.35" />
        <ellipse cx="330" cy="70" rx="55" ry="16" fill="#FFFFFF" opacity="0.3" />

        {/* Rolling distant hills */}
        <path
          d="M0 170 Q 110 148 214 165 T 428 172 L 428 260 L 0 260 Z"
          fill="#FFB9C7"
          opacity="0.85"
        />

        {/* Mid-distance hill */}
        <path
          d="M0 192 Q 130 170 230 190 T 428 185 L 428 260 L 0 260 Z"
          fill="#F98CA5"
          opacity="0.9"
        />

        {/* Near foreground hill */}
        <path
          d="M0 215 Q 120 200 248 212 Q 360 220 428 208 L 428 260 L 0 260 Z"
          fill="#D65E7E"
          opacity="0.95"
        />

        {/* Subtle blossom flowers on foreground */}
        <circle cx="65" cy="235" r="4" fill="#FFE4E8" />
        <circle cx="72" cy="238" r="3" fill="#FFF0F3" />
        <circle cx="160" cy="245" r="4.5" fill="#FFE4E8" />
        <circle cx="280" cy="238" r="4" fill="#FFF0F3" />
        <circle cx="360" cy="242" r="3.5" fill="#FFE4E8" />
      </svg>
    </div>
  )
}
