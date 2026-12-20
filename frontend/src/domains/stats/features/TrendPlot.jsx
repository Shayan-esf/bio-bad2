import { t } from '@shared/lib/i18n/i18n.js'
import { useId, useState } from 'react'

export default function TrendPlot({ points, unit, isFa, color, label, target, renderReadout }) {
  const gradient = useId().replace(/:/g, '')
  const [picked, setPicked] = useState(null)
  if (!points.length) return null

  const last = points.length - 1
  const index = Math.min(picked ?? last, last)
  const format = value => value.toLocaleString(isFa ? 'fa-IR' : 'en-US', { maximumFractionDigits: 2 })
  const values = points.map(point => point.value)
  const low = Math.min(...values)
  const high = Math.max(...values)
  const pad = (high - low) * 0.15 || 1
  const y = value => 72 - (value - low + pad) / (high - low + 2 * pad) * 64
  const x = i => last ? 8 + 284 * i / last : 150
  const line = values.map((value, i) => (i ? 'L' : 'M') + x(i) + ',' + y(value)).join(' ')
  const delta = index ? Math.round((values[index] - values[index - 1]) * 100) / 100 : null
  const selected = points[index]
  const readout = format(selected.value) + ' ' + unit

  return (
    <div className="card-spec-chart !m-0 !px-3 !py-2">
      {renderReadout ? renderReadout({ selected, index, delta, readout, format }) : (
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-xs">
        <span className="font-semibold text-[var(--label-2)]">{selected.label}</span>
        <span className="inline-flex items-baseline gap-2">
          {delta != null && <small title={t("Change from previous")} dir="ltr">{delta > 0 ? '+' : ''}{format(delta)}</small>}
          <b dir="ltr">{readout}</b>
        </span>
      </div>
      )}
      <div className="relative mt-1 rounded-lg focus-within:ring-2 focus-within:ring-[var(--label-3)]" dir="ltr">
        <svg viewBox="0 0 300 80" preserveAspectRatio="none" className="block h-20 w-full" aria-label={label} role="img">
          <defs><linearGradient id={gradient} x1="0" x2="0" y1="0" y2="1">
            <stop stopColor={color} stopOpacity=".23" /><stop offset="1" stopColor={color} stopOpacity="0" />
          </linearGradient></defs>
          {target != null && target >= low - pad && target <= high + pad &&
            <line x1="8" x2="292" y1={y(target)} y2={y(target)} stroke="#60a5fa" strokeDasharray="4 4" />}
          <path d={line + ' L' + x(last) + ',80 L' + x(0) + ',80 Z'} fill={'url(#' + gradient + ')'} />
          <path d={line} fill="none" stroke={color} strokeWidth="2.5" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          <line x1={x(index)} x2={x(index)} y1={y(selected.value)} y2="79" stroke={color} strokeDasharray="2 3" opacity=".65" />
          {values.map((v, i) => <circle key={i} cx={x(i)} cy={y(v)} r={i === index ? 4 : 2.5} fill="var(--surface)" stroke={color} strokeWidth="2" />)}
        </svg>
        {last > 0 && <input type="range" min="0" max={last} step="1" value={index}
          aria-label={label} aria-valuetext={selected.label + ' · ' + readout}
          className="absolute inset-0 m-0 h-full w-full cursor-crosshair opacity-0"
          onClick={e => e.stopPropagation()} onChange={e => setPicked(Number(e.target.value))} />}
      </div>
      {last > 0 && <div dir="ltr" className="flex justify-between text-[10px] text-[var(--label-2)]">
        <bdi>{points[0].label}</bdi><bdi>{points[last].label}</bdi>
      </div>}
    </div>
  )
}
