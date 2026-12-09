import React from 'react'
import { toPersianDigits } from '../../lib/i18n/persian-date.js'
import { vibrate } from '@app/lib/sound.js'

const TOTAL_DAYS = 7

function polarToCartesian(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  }
}

function describeArc(cx, cy, r, startAngle, endAngle) {
  const start = polarToCartesian(cx, cy, r, endAngle)
  const end = polarToCartesian(cx, cy, r, startAngle)
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1'
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${r} ${r} 0 ${largeArc} 0 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`
}

/**
 * Interactive N-segment circular goal ring + pill selector (used for weekly sessions & daily activity).
 */
export default function WeeklySessionsRingPicker({
  value = 4,
  onChange,
  total = TOTAL_DAYS,
  accentColor = '#0284C7',
  subtitle = 'جلسه در هفته',
  centerLabel = null,
  ariaGroupLabel = 'تعداد جلسات در هفته',
}) {
  const count = Math.max(1, Math.min(total, Math.round(Number(value) || 1)))

  const handleSelect = n => {
    const next = Math.max(1, Math.min(total, n))
    if (next !== count) {
      vibrate(8)
    }
    onChange?.(next)
  }

  const segSpan = 360 / total
  const gapDeg = 9
  const segments = Array.from({ length: total }, (_, idx) => {
    const stepNum = idx + 1
    const startAngle = idx * segSpan + gapDeg / 2
    const endAngle = (idx + 1) * segSpan - gapDeg / 2
    return {
      stepNum,
      active: stepNum <= count,
      d: describeArc(90, 90, 68, startAngle, endAngle),
    }
  })

  return (
    <div className="w-full max-w-sm mx-auto flex flex-col items-center gap-5 select-none">
      {/* Segmented Circular Goal Ring */}
      <div className="relative w-44 h-44 flex items-center justify-center">
        <svg
          viewBox="0 0 180 180"
          className="w-full h-full overflow-visible"
          role="img"
          aria-label={`${centerLabel || toPersianDigits(count)} ${subtitle}`}
        >
          {segments.map(seg => (
            <path
              key={seg.stepNum}
              d={seg.d}
              fill="none"
              stroke={seg.active ? accentColor : 'currentColor'}
              strokeOpacity={seg.active ? 1 : 0.14}
              strokeWidth="12"
              strokeLinecap="round"
              onClick={() => handleSelect(seg.stepNum)}
              className="cursor-pointer transition-all duration-200 text-[var(--label-3)] hover:stroke-opacity-80"
              style={
                seg.active
                  ? { filter: `drop-shadow(0 0 6px ${accentColor}40)` }
                  : undefined
              }
            />
          ))}
        </svg>

        {/* Center Readout */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-[44px] font-black font-mono tabular-nums text-[var(--label)] leading-none">
            {centerLabel || toPersianDigits(count)}
          </span>
          <span className="text-[11px] font-bold text-[var(--label-3)] mt-1.5">
            {subtitle}
          </span>
        </div>
      </div>

      {/* Numbered Pill Selector Track (1..total) */}
      <div
        dir="ltr"
        role="radiogroup"
        aria-label={ariaGroupLabel}
        className="w-full max-w-[310px] p-1.5 rounded-full bg-[var(--surface-card)] border border-black/5 dark:border-white/10 shadow-xs flex items-center justify-between gap-1"
      >
        {Array.from({ length: total }, (_, idx) => idx + 1).map(n => {
          const lit = n <= count
          const isCurrent = n === count
          return (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={isCurrent}
              aria-label={`${toPersianDigits(n)} ${subtitle}`}
              onClick={() => handleSelect(n)}
              className={`w-9 h-9 rounded-full font-black text-[13.5px] font-mono tabular-nums flex items-center justify-center transition-all cursor-pointer active:scale-90 ${
                lit
                  ? 'text-white shadow-xs'
                  : 'bg-[var(--surface-2)] text-[var(--label-3)] hover:text-[var(--label)]'
              } ${isCurrent ? 'scale-105 ring-2 ring-offset-1 ring-offset-[var(--surface-card)]' : ''}`}
              style={
                lit
                  ? {
                      backgroundColor: accentColor,
                      ...(isCurrent ? { '--tw-ring-color': `${accentColor}55` } : {}),
                    }
                  : undefined
              }
            >
              {toPersianDigits(n)}
            </button>
          )
        })}
      </div>
    </div>
  )
}
