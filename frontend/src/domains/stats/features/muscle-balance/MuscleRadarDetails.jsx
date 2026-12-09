import { useMemo } from 'react'
import { useBodyPaths } from '@shared/ui/charts/BodyMap.jsx'
import { INERT, MUSCLES, MUSCLE_NAME } from '../../../exercises/lib/muscles.js'
import { fmtNum } from '@shared/lib/i18n/format.js'
import { t, getLang, baseLang } from '@shared/lib/i18n/i18n.js'

// Clockwise from the top: upper body down the right side, lower body up the left.
export const RADAR_MUSCLES = [
  { slug: 'chest', view: 'front', crop: 'chest' },
  { slug: 'deltoids', view: 'front', crop: 'shoulders' },
  { slug: 'trapezius', view: 'back', crop: 'traps' },
  { slug: 'upper-back', view: 'back', crop: 'upperBack' },
  { slug: 'triceps', view: 'back', crop: 'upperArm' },
  { slug: 'biceps', view: 'front', crop: 'upperArm' },
  { slug: 'forearm', view: 'front', crop: 'forearm' },
  { slug: 'abs', view: 'front', crop: 'abs' },
  { slug: 'quadriceps', view: 'front', crop: 'thighs' },
  { slug: 'calves', view: 'back', crop: 'shins' },
  { slug: 'hamstring', view: 'back', crop: 'thighs' },
  { slug: 'gluteal', view: 'back', crop: 'hips' },
]

// Fractions of the view box [x, y, w, h], so each icon zooms tightly onto its muscle group.
const CROPS = {
  chest: [0.26, 0.13, 0.48, 0.26],
  shoulders: [0.22, 0.12, 0.56, 0.26],
  traps: [0.28, 0.10, 0.44, 0.26],
  upperBack: [0.24, 0.14, 0.52, 0.30],
  upperArm: [0.56, 0.19, 0.34, 0.26],
  forearm: [0.64, 0.28, 0.32, 0.28],
  abs: [0.26, 0.20, 0.48, 0.34],
  hips: [0.24, 0.42, 0.52, 0.30],
  thighs: [0.24, 0.46, 0.52, 0.36],
  shins: [0.26, 0.66, 0.48, 0.33],
}

function cropViewBox(vbStr, crop) {
  const [vx, vy, vw, vh] = String(vbStr || '0 0 700 1300').split(/\s+/).map(Number)
  const [fx, fy, fw, fh] = CROPS[crop] || CROPS.torso
  return `${vx + vw * fx} ${vy + vh * fy} ${vw * fw} ${vh * fh}`
}

function MiniBodyIcon({ bodyPaths, viewKey, crop, slug, active, trained }) {
  if (!bodyPaths) {
    return <span className="block h-full w-full rounded-full bg-[var(--surface-3)]/70" aria-hidden="true" />
  }
  const view = bodyPaths[viewKey]
  if (!view) return null
  const vb = cropViewBox(view.vb, crop)
  const highlightColor = active
    ? 'var(--acc, #10b981)'
    : trained
      ? 'color-mix(in srgb, var(--acc, #10b981) 88%, transparent)'
      : 'color-mix(in srgb, var(--acc, #10b981) 52%, transparent)'

  return (
    <svg viewBox={vb} preserveAspectRatio="xMidYMid meet" className="h-full w-full overflow-hidden" aria-hidden="true">
      {INERT.map(part => (view.p[part] || []).map((d, i) => (
        <path key={`i-${part}-${i}`} d={d} fill="currentColor" opacity="0.24" />
      )))}
      {MUSCLES.map(part => (view.p[part] || []).map((d, i) => (
        <path
          key={`m-${part}-${i}`}
          d={d}
          fill={part === slug ? highlightColor : 'currentColor'}
          opacity={part === slug ? 1 : 0.28}
        />
      )))}
    </svg>
  )
}

export default function MuscleRadarDetails({
  load = {},
  targetLoad = null,
  body = 'male',
  selected = null,
  onSelect,
  showTargets = false,
  showShare = false,
}) {
  const paths = useBodyPaths()
  const isFa = baseLang(getLang()) === 'fa'
  const bodyGeom = paths && (paths[body] || paths.male)

  const { maxVal, totalLoad, points, needsMore } = useMemo(() => {
    const rawValues = RADAR_MUSCLES.map(item => Number(load[item.slug]) || 0)
    const maxV = Math.max(1, ...rawValues)
    const totalV = Object.values(load || {}).reduce((sum, v) => sum + (Number(v) || 0), 0)
    const cx = 180
    const cy = 180
    const maxR = 108
    const n = RADAR_MUSCLES.length

    const pts = RADAR_MUSCLES.map((item, idx) => {
      const angle = (idx * 2 * Math.PI) / n - Math.PI / 2
      const val = Number(load[item.slug]) || 0
      const ratio = val > 0 ? Math.max(0.14, Math.min(1, val / maxV)) : 0
      const r = ratio * maxR
      const px = cx + Math.cos(angle) * r
      const py = cy + Math.sin(angle) * r
      const lx = cx + Math.cos(angle) * (maxR + 44)
      const ly = cy + Math.sin(angle) * (maxR + 44)
      return {
        ...item,
        angle,
        value: Math.round(val * 10) / 10,
        target: targetLoad ? Math.round((Number(targetLoad[item.slug]) || 0) * 10) / 10 : 0,
        ratio,
        px,
        py,
        lx,
        ly,
      }
    })

    const undertrained = [...pts]
      .sort((a, b) => a.value - b.value)
      .filter(p => p.value === 0 || p.ratio < 0.35)
      .slice(0, 3)

    return { maxVal: maxV, totalLoad: totalV, points: pts, needsMore: undertrained }
  }, [load, targetLoad])

  const cx = 180
  const cy = 180
  const maxR = 108
  const rings = [0.25, 0.5, 0.75, 1]
  const n = RADAR_MUSCLES.length

  const ringPath = (scale) => {
    const r = maxR * scale
    return RADAR_MUSCLES.map((_, i) => {
      const a = (i * 2 * Math.PI) / n - Math.PI / 2
      return `${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)}`
    }).join(' ')
  }

  const dataPolygon = points.map(p => `${p.px.toFixed(1)},${p.py.toFixed(1)}`).join(' ')
  const selectedItem = points.find(p => p.slug === selected) || null

  const selectedPct = selectedItem && showTargets && selectedItem.target > 0
    ? Math.round((selectedItem.value / selectedItem.target) * 100)
    : selectedItem && showShare && totalLoad > 0
      ? Math.round((selectedItem.value / totalLoad) * 100)
      : selectedItem && maxVal > 0
        ? Math.round((selectedItem.value / maxVal) * 100)
        : 0

  return (
    <div
      data-muscle-radar-details
      className="mt-3 rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)]/70 p-3.5"
    >
      {/* Selected muscle data panel — above the chart, in a fixed-height slot so nothing jumps */}
      <div className="mb-3 min-h-[88px]">
        {selectedItem ? (
          <div
            data-radar-selected-panel
            style={{ borderColor: 'color-mix(in srgb, var(--acc, #10b981) 35%, transparent)' }}
            className="rounded-2xl border bg-[var(--surface)] p-3.5 shadow-xs"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-base font-black text-[var(--label)]">
                  {t(MUSCLE_NAME[selectedItem.slug])}
                </div>
                <div className="mt-0.5 text-xs font-semibold text-[var(--label-3)]">
                  {selectedItem.value > 0
                    ? (showTargets && selectedItem.target > 0
                      ? (isFa ? `پوشش ${fmtNum(selectedPct)}٪ از هدف هفتگی` : `${selectedPct}% of weekly target`)
                      : showShare
                        ? (isFa ? `سهم ${fmtNum(selectedPct)}٪ از فشار کل جلسه` : `${selectedPct}% of session workload`)
                        : (isFa ? 'حجم ثبت‌شده در این بازه' : 'Logged volume in this period'))
                    : (isFa ? 'در این بازه هنوز تمرین نشده' : 'Not trained in this period')}
                </div>
              </div>
              <div className="shrink-0 text-end tabular-nums">
                <div className="text-lg font-black" style={{ color: 'var(--acc, #10b981)' }}>
                  {showTargets && selectedItem.target > 0
                    ? `${fmtNum(selectedItem.value)}/${fmtNum(selectedItem.target)}`
                    : t('{0} sets', fmtNum(selectedItem.value))}
                </div>
                {((showTargets && selectedItem.target > 0) || (showShare && selectedItem.value > 0)) && (
                  <div className="text-[11px] font-bold text-[var(--label-3)]">
                    {fmtNum(selectedPct)}{isFa ? '٪' : '%'}
                  </div>
                )}
              </div>
            </div>
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[var(--surface-3)]">
              <div
                className="h-full rounded-full transition-all"
                style={{
                  width: `${Math.min(100, Math.max(selectedItem.value > 0 ? 6 : 0, selectedPct))}%`,
                  background: 'var(--acc, #10b981)',
                }}
              />
            </div>
          </div>
        ) : (
          <div className="flex h-[88px] items-center justify-center rounded-2xl border border-dashed border-[var(--sep)] px-4 text-center text-xs font-semibold text-[var(--label-3)]">
            {isFa ? 'روی هر عضله بزنید تا جزئیات ست‌های آن اینجا نمایش داده شود.' : 'Tap any muscle around the chart to inspect its sets here.'}
          </div>
        )}
      </div>

      <div dir="ltr" className="relative mx-auto aspect-square w-full max-w-[380px] select-none">
        {/* Radar SVG */}
        <svg viewBox="0 0 360 360" className="h-full w-full" aria-hidden="true">
          {/* Concentric polygon rings */}
          {rings.map(scale => (
            <polygon
              key={scale}
              points={ringPath(scale)}
              fill="none"
              stroke="var(--sep)"
              strokeWidth="1"
              opacity="0.85"
            />
          ))}

          {/* Radial spokes */}
          {points.map(p => (
            <line
              key={`spoke-${p.slug}`}
              x1={cx}
              y1={cy}
              x2={(cx + Math.cos(p.angle) * maxR).toFixed(1)}
              y2={(cy + Math.sin(p.angle) * maxR).toFixed(1)}
              stroke="var(--sep)"
              strokeWidth="1"
              opacity="0.75"
            />
          ))}

          {/* Filled radar area */}
          <polygon
            points={dataPolygon}
            fill="color-mix(in srgb, var(--acc, #10b981) 22%, transparent)"
            stroke="var(--acc, #10b981)"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />

          {/* Center hub */}
          <circle cx={cx} cy={cy} r="3.5" fill="var(--acc, #10b981)" opacity="0.8" />

          {/* Data vertices */}
          {points.map(p => {
            const isSel = selected === p.slug
            return (
              <circle
                key={`dot-${p.slug}`}
                cx={p.px}
                cy={p.py}
                r={isSel ? 6 : p.value > 0 ? 4.2 : 2.5}
                fill={isSel || p.value > 0 ? 'var(--acc, #10b981)' : 'var(--label-3)'}
                stroke={isSel ? '#ffffff' : 'none'}
                strokeWidth={isSel ? 2 : 0}
                className="cursor-pointer transition-all"
                onClick={() => onSelect?.(p.slug)}
              />
            )
          })}
        </svg>

        {/* 12 clickable anatomical mini-body icons positioned around the radar */}
        {points.map(p => {
          const isSel = selected === p.slug
          const leftPct = (p.lx / 360) * 100
          const topPct = (p.ly / 360) * 100
          return (
            <button
              key={p.slug}
              type="button"
              data-radar-muscle={p.slug}
              aria-label={t(MUSCLE_NAME[p.slug])}
              aria-pressed={isSel}
              onClick={() => onSelect?.(p.slug)}
              style={{
                left: `${leftPct}%`,
                top: `${topPct}%`,
                transform: 'translate(-50%, -50%)',
                ...(isSel ? {
                  background: 'color-mix(in srgb, var(--acc, #10b981) 14%, transparent)',
                  boxShadow: '0 0 0 2px var(--acc, #10b981)',
                } : null),
              }}
              className={`absolute flex h-14 w-14 cursor-pointer items-center justify-center rounded-2xl p-1 text-[var(--label-2)] transition-all ${
                isSel
                  ? 'scale-110 shadow-sm'
                  : 'hover:scale-105 hover:bg-[var(--surface-3)]/70'
              }`}
            >
              <MiniBodyIcon
                bodyPaths={bodyGeom}
                viewKey={p.view}
                crop={p.crop}
                slug={p.slug}
                active={isSel}
                trained={p.value > 0}
              />
            </button>
          )
        })}
      </div>

      {/* Needs more footer */}
      {needsMore.length > 0 && (
        <div className="mt-2.5 border-t border-[var(--sep)] pt-2.5 text-center text-xs font-bold text-[var(--label-2)]">
          <span className="text-[var(--label-3)]">
            {isFa ? 'نیاز به تمرین بیشتر: ' : 'Needs more: '}
          </span>
          <span>
            {needsMore.map(item => t(MUSCLE_NAME[item.slug])).join(isFa ? '، ' : ', ')}
          </span>
        </div>
      )}
    </div>
  )
}
