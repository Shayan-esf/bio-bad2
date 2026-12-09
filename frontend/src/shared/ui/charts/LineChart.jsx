import { useLayoutEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { fmtNum, fmtDate, MONTHS, isoOf } from '../../lib/i18n/format.js'
import { t } from '../../lib/i18n/i18n.js'

const W = 340   // viewBox width; the svg stretches to its container, height comes from `h`

function coordsToSmoothPath(coords) {
  if (!coords || coords.length === 0) return ''
  if (coords.length === 1) return `M ${coords[0].x},${coords[0].y}`
  if (coords.length === 2) {
    return `M ${coords[0].x},${coords[0].y} L ${coords[1].x},${coords[1].y}`
  }
  let d = `M ${coords[0].x},${coords[0].y}`
  for (let i = 0; i < coords.length - 1; i++) {
    const p0 = coords[i === 0 ? 0 : i - 1]
    const p1 = coords[i]
    const p2 = coords[i + 1]
    const p3 = coords[i + 2 < coords.length ? i + 2 : i + 1]

    const cp1x = p1.x + (p2.x - p0.x) / 6
    const cp1y = p1.y + (p2.y - p0.y) / 6
    const cp2x = p2.x - (p3.x - p1.x) / 6
    const cp2y = p2.y - (p3.y - p1.y) / 6

    d += ` C ${cp1x.toFixed(1)},${cp1y.toFixed(1)} ${cp2x.toFixed(1)},${cp2y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`
  }
  return d
}

// points: [{ t: ms, y: num, d?: iso, m?: 0..1, note?: str }] sorted by t.
export default function LineChart({
  points,
  h = 150,
  unit = '',
  color = 'var(--brand-blue, #155dfc)',
  axes = true,
  goal = null,
  invert = false,
  series = null,
  compactInsets = false,
  showDateTicks = true,
}) {
  const svgRef = useRef(null)
  const wrapRef = useRef(null)
  const tipRef = useRef(null)
  const [hover, setHover] = useState(null)   // { x, y, iso, v }

  useLayoutEffect(() => {
    setHover(null)
  }, [points])

  useLayoutEffect(() => {
    const tip = tipRef.current, wrap = wrapRef.current
    if (!hover || !tip || !wrap) return
    const cw = wrap.clientWidth, ch = wrap.clientHeight
    const tw = tip.offsetWidth, th = tip.offsetHeight
    const M = 4
    const cx = (hover.x / W) * cw, cy = (hover.y / h) * ch
    tip.style.left = Math.max(M, Math.min(cw - tw - M, cx - tw / 2)) + 'px'
    tip.style.top = (cy < th + 14 ? Math.min(ch - th - M, cy + 14) : M) + 'px'
  })

  if (!points || points.length === 0) return <div className="empty small">{t('No data yet')}</div>
  const H = h
  const P = compactInsets
    ? { l: axes ? 20 : 6, r: 6, t: 6, b: axes && showDateTicks ? 18 : 6 }
    : { l: axes ? 34 : 8, r: 12, t: 10, b: axes && showDateTicks ? 22 : 8 }
  const single = points.length === 1
  const pts = single ? [points[0], points[0]] : points
  const multi = Array.isArray(series) && series.length > 0
  const ys = multi ? series.flatMap(s => s.points.map(p => p.y)) : pts.map(p => p.y)
  let ymin = Math.min(...ys), ymax = Math.max(...ys)
  if (goal != null && isFinite(goal)) { ymin = Math.min(ymin, goal); ymax = Math.max(ymax, goal) }
  if (ymin === ymax) { ymin -= 1; ymax += 1 }
  const pad = (ymax - ymin) * 0.12; ymin -= pad; ymax += pad
  const t0 = pts[0].t, t1 = pts[pts.length - 1].t || t0 + 1
  const X = t => (t1 === t0 ? (P.l + W - P.r) / 2 : P.l + ((t - t0) / (t1 - t0)) * (W - P.l - P.r))
  const Y = y => {
    const f = (y - ymin) / (ymax - ymin)
    return P.t + (invert ? f : 1 - f) * (H - P.t - P.b)
  }

  const gridlines = []
  if (axes) {
    const range = ymax - ymin, raw = range / 3
    const pow = Math.pow(10, Math.floor(Math.log10(raw)))
    let step = 10 * pow
    for (const m of [1, 2, 2.5, 5, 10]) if (raw <= m * pow) { step = m * pow; break }
    for (let v0 = Math.ceil(ymin / step) * step; v0 <= ymax + 1e-9; v0 += step) {
      const v = Math.round(v0 / step) * step || 0
      const y = Y(v)
      gridlines.push(
        <g key={'y' + v}>
          <line x1={P.l} y1={y} x2={W - P.r} y2={y} stroke="var(--sep-op)" strokeWidth="1" strokeDasharray="2 4" />
          <text x={compactInsets ? 0 : P.l - 5} y={y + 3.5} direction={compactInsets ? "ltr" : undefined} textAnchor={compactInsets ? "start" : "end"} fontSize="9.5" fill="var(--label-2)">{fmtNum(v)}</text>
        </g>
      )
    }
  }
  if (axes && showDateTicks) {
    const d0 = new Date(t0), d1 = new Date(t1)
    const ticks = []
    let m = new Date(d0.getFullYear(), d0.getMonth() + 1, 1)
    while (m <= d1) { ticks.push({ t: +m, txt: t(MONTHS[m.getMonth()]) }); m = new Date(m.getFullYear(), m.getMonth() + 1, 1) }
    if (ticks.length === 0 && !single) {
      for (let i = 0; i <= 2; i++) {
        const tv = t0 + ((t1 - t0) * i) / 2, dd = new Date(tv)
        ticks.push({ t: tv, txt: dd.getDate() + ' ' + t(MONTHS[dd.getMonth()]), anchor: i === 0 ? 'start' : i === 2 ? 'end' : 'middle' })
      }
    }
    const every = Math.max(1, Math.ceil(ticks.length / 7))
    ticks.forEach((tk, i) => {
      if (i % every) return
      const x = X(tk.t)
      gridlines.push(
        <g key={'x' + i}>
          <line x1={x} y1={P.t} x2={x} y2={H - P.b} stroke="var(--sep-op)" strokeWidth="1" strokeDasharray="2 4" />
          <text x={x} y={H - (compactInsets ? 4 : 7)} textAnchor={tk.anchor || 'middle'} fontSize="9.5" fill="var(--label-2)">{tk.txt}</text>
        </g>
      )
    })
  }

  const coords = pts.map(p => ({ x: Number(X(p.t).toFixed(1)), y: Number(Y(p.y).toFixed(1)) }))
  const smoothPath = coordsToSmoothPath(coords)
  const last = pts[pts.length - 1]
  const areaPath = coords.length > 0
    ? `${smoothPath} L ${coords[coords.length - 1].x},${H - P.b} L ${P.l},${H - P.b} Z`
    : ''
  const gid = 'g' + Math.round(t0 % 1e7) + '_' + H
  const hoverSource = single ? [points[0]] : points
  const hoverDates = hoverSource.map(p => p.d || isoOf(new Date(p.t)))
  const showYear = new Set(hoverDates.map(iso => new Date(iso + 'T12:00:00').getFullYear())).size > 1
  const hoverPts = hoverSource.map((p, i) => ({ x: X(p.t), y: Y(p.y), t: p.t, iso: hoverDates[i], v: p.y, note: p.note }))
  const marked = points.some(p => p.m != null)

  const onMove = e => {
    const c = e.touches ? e.touches[0] : e
    if (!c || c.clientX === undefined) return
    const r = svgRef.current?.getBoundingClientRect()
    if (!r) return
    const w = r.width || W
    const vx = ((c.clientX - r.left) / w) * W
    let best = hoverPts[0]
    hoverPts.forEach(p => { if (Math.abs(p.x - vx) < Math.abs(best.x - vx)) best = p })
    setHover(best)
  }

  return (
    <div
      className="chart-i relative"
      ref={wrapRef}
      onMouseMove={onMove}
      onMouseDown={onMove}
      onMouseLeave={() => setHover(null)}
      onTouchStart={onMove}
      onTouchMove={onMove}
    >
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="none"
        style={{ aspectRatio: `${W}/${H}` }}
        className="w-full h-full overflow-visible"
      >
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.4" />
            <stop offset="65%" stopColor={color} stopOpacity="0.08" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
          <filter id={`${gid}_glow`} x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="2.5" stdDeviation="2.5" floodColor={color} floodOpacity="0.35" />
          </filter>
        </defs>

        {gridlines}

        {goal != null && isFinite(goal) && (
          <motion.g
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <line
              x1={P.l}
              y1={Y(goal)}
              x2={W - P.r}
              y2={Y(goal)}
              stroke="#F59E0B"
              strokeWidth="1.6"
              strokeDasharray="6 4"
            />
            <rect
              x={W - P.r - 36}
              y={Y(goal) - 14}
              width="36"
              height="13"
              rx="4"
              fill="#F59E0B"
              fillOpacity="0.18"
              stroke="#F59E0B"
              strokeWidth="1"
            />
            <text
              x={W - P.r - 18}
              y={Y(goal) - 4.5}
              textAnchor="middle"
              fontSize="9"
              fontWeight="800"
              fill="#F59E0B"
            >
              {fmtNum(goal)}
            </text>
          </motion.g>
        )}

        {/* Multi-series vs Single Line Area */}
        {multi ? (
          series.map((s, k) => {
            const sw = 2 + (series.length - 1 - k) * 2.4
            const sCoords = s.points.map(p => ({ x: Number(X(p.t).toFixed(1)), y: Number(Y(p.y).toFixed(1)) }))
            const sSmooth = coordsToSmoothPath(sCoords)
            return (
              <g key={'s' + k}>
                {s.points.length > 1 && (
                  <motion.path
                    d={sSmooth}
                    fill="none"
                    stroke={s.color}
                    strokeWidth={sw}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                  />
                )}
                {s.points.map((p, i) => (
                  <circle key={i} cx={X(p.t)} cy={Y(p.y)} r={sw / 2 + 1.2} fill={s.color} />
                ))}
              </g>
            )
          })
        ) : (
          <>
            {/* Luminous Fill Under Curve */}
            {areaPath && (
              <motion.path
                d={areaPath}
                fill={`url(#${gid})`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.75, ease: 'easeOut' }}
              />
            )}

            {/* Glowing Smooth Stroke Line */}
            {smoothPath && (
              <motion.path
                d={smoothPath}
                fill="none"
                stroke={color}
                strokeWidth="2.8"
                strokeLinejoin="round"
                strokeLinecap="round"
                filter={`url(#${gid}_glow)`}
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
              />
            )}

            {/* Data Point Dots along the Curve */}
            {coords.map((c, i) => (
              <motion.g
                key={'dot_' + i}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{
                  delay: 0.2 + (i / Math.max(1, coords.length - 1)) * 0.4,
                  type: 'spring',
                  stiffness: 300,
                  damping: 20,
                }}
              >
                <circle
                  cx={c.x}
                  cy={c.y}
                  r="3.5"
                  fill="var(--surface, #fff)"
                  stroke={color}
                  strokeWidth="2"
                />
                <circle cx={c.x} cy={c.y} r="1.2" fill={color} />
              </motion.g>
            ))}

            {marked &&
              pts.map((p, i) =>
                p.m == null ? null : (
                  <circle
                    key={'m' + i}
                    cx={X(p.t)}
                    cy={Y(p.y)}
                    r={2.4 + p.m * 3}
                    fill={color}
                    opacity={0.3 + p.m * 0.7}
                  />
                )
              )}

            {/* Pulsing Glow on Latest Weigh-In */}
            <motion.circle
              cx={X(last.t)}
              cy={Y(last.y)}
              r="5"
              fill={color}
              stroke="var(--surface, #fff)"
              strokeWidth="2"
              initial={{ scale: 0 }}
              animate={{ scale: [1, 1.25, 1] }}
              transition={{ delay: 0.45, duration: 1.2, repeat: Infinity, repeatDelay: 3 }}
            />
          </>
        )}

        {/* Hover Crosshair & Target Dot */}
        {hover && (
          <g>
            <line
              className="cvl"
              x1={hover.x}
              y1={P.t}
              x2={hover.x}
              y2={H - P.b}
              stroke="var(--label-3)"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
            {multi ? (
              series.map((s, k) =>
                s.points
                  .filter(p => p.t === hover.t)
                  .map((p, i) => (
                    <circle
                      key={k + '_' + i}
                      cx={X(p.t)}
                      cy={Y(p.y)}
                      r="4.5"
                      fill={s.color}
                      stroke="var(--bg)"
                      strokeWidth="2"
                    />
                  ))
              )
            ) : (
              <>
                <line
                  className="chl"
                  x1={P.l}
                  y1={hover.y}
                  x2={W - P.r}
                  y2={hover.y}
                  stroke="var(--label-3)"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                />
                <circle cx={hover.x} cy={hover.y} r="9" fill={color} opacity="0.22" />
                <circle cx={hover.x} cy={hover.y} r="5.5" fill={color} stroke="var(--surface, #fff)" strokeWidth="2" />
              </>
            )}
          </g>
        )}
      </svg>

      {/* Floating Glassmorphic Tooltip */}
      {hover && (
        <div className="ctip" ref={tipRef}>
          {multi ? (
            <>
              {fmtDate(hover.iso, true, showYear)}
              {hover.note ? ' · ' + hover.note : ''}
            </>
          ) : (
            <>
              {fmtDate(hover.iso, true, showYear)} · {fmtNum(hover.v)}
              {unit ? ' ' + unit : ''}
              {hover.note ? ' · ' + hover.note : ''}
            </>
          )}
        </div>
      )}
    </div>
  )
}
