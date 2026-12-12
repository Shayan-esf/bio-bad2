import { useId, useState } from 'react'
import { fmtDate, fmtNum } from '@shared/lib/i18n/format.js'

export default function WeightSparklineChart({ points, isFa, unit, targetW }) {
  const gradient = useId()
  const [selected, setSelected] = useState(null)
  const last = points.length - 1
  const index = Math.min(selected ?? last, last)
  const point = points[index]
  const delta = index ? Number((point.w - points[index - 1].w).toFixed(2)) : null
  const weights = points.map(p => Number(p.w))
  const low = Math.min(...weights)
  const high = Math.max(...weights)
  const center = (low + high) / 2
  const span = Math.max(high - low, 1)
  const ticks = high === low ? [high] : [center + span / 2, center - span / 2]
  const y = weight => 50 - ((weight - center) / span) * 74
  const x = i => (i / last) * 100
  const showGoal = targetW != null && y(targetW) >= 5 && y(targetW) <= 95

  // Horizontal tangents keep the curve within the measured values.
  let path = 'M0 ' + y(weights[0])
  for (let i = 1; i <= last; i++) {
    const mid = (x(i - 1) + x(i)) / 2
    path += ` C${mid} ${y(weights[i - 1])} ${mid} ${y(weights[i])} ${x(i)} ${y(weights[i])}`
  }

  const change = delta == null ? (isFa ? 'ابتدای نمودار' : 'Chart start')
    : delta === 0 ? (isFa ? 'بدون تغییر' : 'No change')
      : `${delta > 0 ? '+' : '−'}${fmtNum(Math.abs(delta))} ${unit}`
  const comparison = isFa ? 'نسبت به ثبت قبلی' : 'vs previous'
  const reading = `${fmtDate(point.d)} · ${fmtNum(point.w)} ${unit}`

  return (
    <div className="min-w-0 text-xs text-[var(--label-2)]">
      <div className="flex flex-wrap items-center justify-between gap-1">
        <span className="font-semibold text-[var(--label)]">
          {index === last ? (isFa ? 'آخرین تغییر' : 'Latest change') : <>{fmtDate(point.d)} · <bdi dir="ltr">{fmtNum(point.w)} {unit}</bdi></>}
        </span>
        <span className="flex flex-wrap items-center gap-1">
          <bdi dir="ltr" className="font-bold tabular-nums text-[var(--label)]">{change}</bdi>
          {index === last && delta !== 0 && <span className="text-[11px]">{comparison}</span>}
        </span>
      </div>
      <div dir="ltr" className="relative ml-12 mr-2 mt-1 h-24 select-none rounded-lg focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[var(--label)]">
        {ticks.map(tick => (
          <span key={tick} aria-hidden="true" style={{ top: y(tick) + '%' }}
            className="absolute right-full mr-3 -translate-y-1/2 text-[11px] font-medium tabular-nums">
            {fmtNum(tick)}
          </span>
        ))}
        <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="block h-full w-full overflow-visible">
          <defs>
            <linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
              <stop stopColor="#f97316" stopOpacity=".25" />
              <stop offset="1" stopColor="#f97316" stopOpacity=".015" />
            </linearGradient>
          </defs>
          {[13, 50, 87].map(row => (
            <path key={row} d={`M0 ${row} H100`} stroke="var(--sep)" strokeDasharray="3 4" vectorEffect="non-scaling-stroke" />
          ))}
          <path d={path + ' L100 100 H0 Z'} fill={`url(#${gradient})`} />
          {showGoal && <path d={`M0 ${y(targetW)} H100`} stroke="currentColor" strokeDasharray="5 4" vectorEffect="non-scaling-stroke" />}
          <path d={path} fill="none" stroke="currentColor" className="text-orange-600 dark:text-orange-400" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
          <path d={`M${x(index)} ${y(point.w)} V100`} stroke="currentColor" strokeDasharray="2 3" vectorEffect="non-scaling-stroke" />
        </svg>
        {weights.map((weight, i) => (
          <span key={i} aria-hidden="true"
            style={{ left: x(i) + '%', top: y(weight) + '%' }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-orange-600 dark:bg-orange-400 ${i === index ? 'size-3 border-2 border-[var(--surface)] ring-4 ring-orange-500/20' : 'size-1.5'}`}
          />
        ))}
        <input
          type="range" min="0" max={last} value={index}
          aria-label={isFa ? 'مرور وزن‌های ثبت‌شده' : 'Browse weigh-ins'}
          aria-valuetext={`${reading} · ${change}${delta == null ? '' : ' ' + comparison}`}
          onChange={event => setSelected(Number(event.target.value))}
          onBlur={() => setSelected(null)}
          onKeyDown={event => { if (event.key === 'Escape') setSelected(null) }}
          className="absolute inset-y-0 -left-2 m-0 h-full w-[calc(100%+1rem)] cursor-ew-resize touch-pan-y opacity-0"
        />
      </div>
      <div dir="ltr" className="mt-1 ml-7 flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <bdi>{fmtDate(points[0].d)}</bdi>
        {showGoal && <span dir={isFa ? 'rtl' : 'ltr'} className="flex items-center gap-1">
          <span className="w-4 border-t border-dashed" />
          {isFa ? 'هدف' : 'Goal'} {fmtNum(targetW)}
        </span>}
        <bdi>{fmtDate(points[last].d)}</bdi>
      </div>
    </div>
  )
}
