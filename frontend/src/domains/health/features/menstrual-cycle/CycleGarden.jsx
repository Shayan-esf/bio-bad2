import { useId } from 'react'
import { Flower, cycleScenes } from './CycleScenes.jsx'

// Keep each day on the same curve as the shoreline, including the first and last day.
const point = (t) => ({
  x: 18 + 324 * t,
  y: 101 - 15 * t + 9 * Math.sin(t * Math.PI * 2.5) - 5 * Math.sin(t * Math.PI * 4),
})
const shore = Array.from({ length: 101 }, (_, i) => {
  const { x, y } = point(i / 100)
  return (i ? 'L' : 'M') + x + ' ' + y
}).join(' ')

export default function CycleGarden({ day, length, label, phase }) {
  const Scene = cycleScenes[phase] ?? cycleScenes.neutral
  const id = useId().replace(/:/g, '')
  const count = Math.max(2, Math.min(90, Math.round(length)))
  const today = Math.min(count, Math.max(1, Math.round(day)))
  const marker = point((today - 1) / (count - 1))
  return (
    <svg
      className="cycle-garden"
      viewBox="0 0 360 135"
      role={day ? 'img' : undefined}
      aria-hidden={!day}
      aria-label={day ? label : undefined}
    >
      <defs>
        <linearGradient id={id + 'sky'} x2="0" y2="1">
          <stop stopColor="var(--garden-horizon)" stopOpacity="0" />
          <stop offset=".54" stopColor="var(--garden-horizon)" />
        </linearGradient>
        <clipPath id={id + 'past'}>
          <rect width={marker.x} height="135" />
        </clipPath>
      </defs>
      <rect width="360" height="135" fill={'url(#' + id + 'sky)'} />
      <Scene />
      <path fill="var(--garden-base)" d="M0 84C98 94 86 114 163 88S247 61 360 78V135H0Z" />
      {day != null && (
        <>
          <path
            d={shore}
            fill="none"
            stroke="var(--garden-trail)"
            strokeOpacity=".24"
            strokeWidth="1.4"
          />
          <path
            d={shore}
            clipPath={'url(#' + id + 'past)'}
            fill="none"
            stroke="var(--garden-trail)"
            strokeWidth="2.6"
          />
          {Array.from({ length: count }, (_, i) => {
            const { x, y } = point(i / (count - 1))
            return (
              <circle
                key={i}
                data-cycle-day={i + 1}
                cx={x}
                cy={y}
                r={count > 42 ? 1.45 : 2.45}
                fill={i < today ? '#fff4de' : 'var(--garden-trail)'}
                opacity={i < today ? 1 : 0.5}
              />
            )
          })}
          <g data-current-day={today}>
            <circle cx={marker.x} cy={marker.y} r="17" fill="var(--garden-trail)" opacity=".55" />
            <circle
              cx={marker.x}
              cy={marker.y}
              r="14"
              fill="var(--garden-marker)"
              stroke="#fff1d9"
              strokeWidth="1.6"
            />
            <Flower x={marker.x} y={marker.y} size={1.08} color="#fff2dd" />
          </g>
        </>
      )}
    </svg>
  )
}
