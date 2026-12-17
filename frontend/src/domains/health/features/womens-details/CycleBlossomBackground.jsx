import { useId } from 'react'

function Blossom({ cx, cy, r }) {
  const petals = [0, 1, 2, 3, 4].map((index) => {
    const angle = (2 * Math.PI * index) / 5 - Math.PI / 2
    return {
      x: cx + Math.cos(angle) * r * 0.62,
      y: cy + Math.sin(angle) * r * 0.62
    }
  })
  return (
    <g>
      {petals.map((pt, i) => (
        <circle key={i} cx={pt.x} cy={pt.y} r={r * 0.52} fill="#FFE1E8" />
      ))}
      <circle cx={cx} cy={cy} r={r * 0.34} fill="#FFC65C" />
    </g>
  )
}

function Cloud({ cx, cy, r, opacity }) {
  return (
    <g fill="#FFFFFF" opacity={opacity}>
      <circle cx={cx} cy={cy} r={r * 0.58} />
      <circle cx={cx + r * 0.52} cy={cy + r * 0.12} r={r * 0.44} />
      <circle cx={cx - r * 0.55} cy={cy + r * 0.16} r={r * 0.38} />
    </g>
  )
}

/**
 * CycleBlossomBackground
 * 1:1 port of Delband's `lib/features/womens/widgets/cycle_background.dart`.
 * Dawn sky (#B03A5B -> #FF8FA6 -> #FFD9E0), sun + aura, clouds, 3 layered pink hills,
 * foreground stem (#7A2E44), and four 5-petal blossoms (#FFE1E8 + #FFC65C).
 */
export default function CycleBlossomBackground({ className = '' }) {
  const uid = useId().replace(/:/g, '')
  const skyId = `blossomSky-${uid}`

  const w = 416
  const h = 338

  return (
    <div
      className={`relative w-full h-full overflow-hidden pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox={`0 0 ${w} ${h}`}
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full block"
      >
        <defs>
          <linearGradient id={skyId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#B03A5B" />
            <stop offset="52%" stopColor="#FF8FA6" />
            <stop offset="80%" stopColor="#FFD9E0" />
            <stop offset="100%" stopColor="#FFD9E0" />
          </linearGradient>
        </defs>

        {/* Sky */}
        <rect width={w} height={h} fill={`url(#${skyId})`} />

        {/* Sun & halo */}
        <circle cx={w * 0.5} cy={h * 0.54} r={w * 0.15 * 1.3} fill="rgba(255, 255, 255, 0.20)" />
        <circle cx={w * 0.5} cy={h * 0.54} r={w * 0.15} fill="#FFF6F8" />

        {/* Clouds */}
        <Cloud cx={w * 0.2} cy={h * 0.32} r={w * 0.1} opacity={0.45} />
        <Cloud cx={w * 0.74} cy={h * 0.27} r={w * 0.12} opacity={0.36} />

        {/* Far hill */}
        <path
          d={`M 0 ${h * 0.66 + h * 0.05} Q ${w * 0.3} ${h * 0.66 - h * 0.04} ${w * 0.58} ${h * 0.66 + h * 0.018} Q ${w * 0.82} ${h * 0.66 + h * 0.058} ${w} ${h * 0.66 - h * 0.008} L ${w} ${h} L 0 ${h} Z`}
          fill="#FFB9C7"
        />

        {/* Mid hill */}
        <path
          d={`M 0 ${h * 0.74 + h * 0.06} Q ${w * 0.3} ${h * 0.74 - h * 0.048} ${w * 0.58} ${h * 0.74 + h * 0.022} Q ${w * 0.82} ${h * 0.74 + h * 0.07} ${w} ${h * 0.74 - h * 0.01} L ${w} ${h} L 0 ${h} Z`}
          fill="#F98CA5"
        />

        {/* Near hill */}
        <path
          d={`M 0 ${h * 0.82} Q ${w * 0.3} ${h * 0.78} ${w * 0.58} ${h * 0.815} Q ${w * 0.84} ${h * 0.845} ${w} ${h * 0.805} L ${w} ${h} L 0 ${h} Z`}
          fill="#D65E7E"
        />

        {/* Foreground blossom stem */}
        <path
          d={`M ${w * 0.06} ${h} Q ${w * 0.2} ${h * 0.88} ${w * 0.38} ${h * 0.855}`}
          fill="none"
          stroke="#7A2E44"
          strokeWidth={2.2}
          strokeLinecap="round"
        />

        {/* Five-petal blossoms */}
        <Blossom cx={w * 0.38} cy={h * 0.85} r={w * 0.036} />
        <Blossom cx={w * 0.22} cy={h * 0.885} r={w * 0.028} />
        <Blossom cx={w * 0.66} cy={h * 0.86} r={w * 0.032} />
        <Blossom cx={w * 0.84} cy={h * 0.89} r={w * 0.024} />
      </svg>
    </div>
  )
}
