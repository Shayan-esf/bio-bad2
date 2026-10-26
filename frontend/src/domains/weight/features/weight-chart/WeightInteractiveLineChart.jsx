import { useState, useRef, useMemo, useLayoutEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { fmtNum } from '../../../../lib/i18n/format.js'
import {
  toPersianDigits,
  formatPersianDateLong,
  formatPersianDateShort,
} from '../../../../lib/i18n/persian-date.js'
import Icon from '../../../../components/ui/Icon.jsx'

/**
 * Monotone Cubic Spline (Fritsch-Carlson) for smooth, natural weight curves without overshoot
 */
function coordsToSpline(coords) {
  if (!coords || coords.length === 0) return ''
  if (coords.length === 1) return `M ${coords[0].x},${coords[0].y}`
  if (coords.length === 2) {
    return `M ${coords[0].x},${coords[0].y} L ${coords[1].x},${coords[1].y}`
  }

  const n = coords.length
  const dxs = []
  const dys = []
  const ms = []
  for (let i = 0; i < n - 1; i++) {
    const dx = coords[i + 1].x - coords[i].x
    const dy = coords[i + 1].y - coords[i].y
    dxs.push(dx)
    dys.push(dy)
    ms.push(dx === 0 ? 0 : dy / dx)
  }

  const tangents = [ms[0]]
  for (let i = 1; i < n - 1; i++) {
    const mPrev = ms[i - 1]
    const mCur = ms[i]
    if (mPrev * mCur <= 0) {
      tangents.push(0)
    } else {
      const dx1 = dxs[i - 1]
      const dx2 = dxs[i]
      tangents.push((3 * (dx1 + dx2)) / ((2 * dx2 + dx1) / mPrev + (dx2 + 2 * dx1) / mCur))
    }
  }
  tangents.push(ms[ms.length - 1])

  let d = `M ${coords[0].x.toFixed(1)},${coords[0].y.toFixed(1)}`
  for (let i = 0; i < n - 1; i++) {
    const p1 = coords[i]
    const p2 = coords[i + 1]
    const dx = dxs[i] / 3
    const cp1x = p1.x + dx
    const cp1y = p1.y + tangents[i] * dx
    const cp2x = p2.x - dx
    const cp2y = p2.y - tangents[i + 1] * dx

    d += ` C ${cp1x.toFixed(1)},${cp1y.toFixed(1)} ${cp2x.toFixed(1)},${cp2y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`
  }
  return d
}

/**
 * Skeleton Loader Component with Shimmer Gradient Wave
 */
export function ChartSkeletonLoader({ h = 260, isFa = true }) {
  return (
    <div
      className="w-full relative overflow-hidden rounded-2xl flex flex-col justify-between p-4 bg-black/[0.02] dark:bg-white/[0.02] border border-[var(--sep)]/40"
      style={{ height: h }}
    >
      {/* Shimmer sweep animation */}
      <motion.div
        className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-black/[0.04] dark:via-white/[0.05] to-transparent pointer-events-none"
        animate={{ translateX: ['-100%', '200%'] }}
        transition={{ repeat: Infinity, duration: 1.6, ease: 'easeInOut' }}
      />

      {/* Mock Grid Lines */}
      <div className="w-full h-full flex flex-col justify-between py-2">
        {[1, 2, 3, 4].map(k => (
          <div key={k} className="w-full flex items-center gap-3">
            <div className="w-8 h-2.5 rounded-md bg-[var(--sep)]/60 animate-pulse" />
            <div className="flex-1 border-b border-dashed border-[var(--sep)]/50" />
          </div>
        ))}
      </div>

      {/* Mock Wave Line */}
      <div className="absolute inset-x-8 bottom-10 h-24 flex items-end pointer-events-none opacity-40">
        <svg viewBox="0 0 400 80" className="w-full h-full stroke-[var(--accent)] fill-none">
          <motion.path
            d="M 10,60 Q 90,20 180,45 T 380,25"
            strokeWidth="2.5"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: [0, 1] }}
            transition={{ duration: 1.2, repeat: Infinity, repeatDelay: 0.5 }}
          />
        </svg>
      </div>

      {/* Loading Label */}
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-[var(--surface-card)]/90 backdrop-blur-md border border-[var(--sep)] text-[var(--label-2)] shadow-xs">
          {isFa ? 'در حال بارگذاری تحلیل منحنی...' : 'Loading trend curve...'}
        </span>
      </div>
    </div>
  )
}

/**
 * Interactive Dual-Series Weight Line Chart with 7-Day Moving Average
 */
export default function WeightInteractiveLineChart({
  points = [],
  targetW = null,
  displayUnit = 'kg',
  isFa = true,
  h = 260,
  showMa7 = true,
  showGoal = true,
  isLoading = false,
  color = '#2563EB', // Brand Accent Blue
  maColor = '#8B5CF6', // Purple for 7-day MA
}) {
  const wrapRef = useRef(null)
  const tipRef = useRef(null)
  const [hoverIndex, setHoverIndex] = useState(null)
  const [wrapWidth, setWrapWidth] = useState(360)

  // Measure container width for responsive scaling
  useLayoutEffect(() => {
    if (!wrapRef.current) return
    const updateSize = () => {
      if (wrapRef.current) {
        setWrapWidth(wrapRef.current.clientWidth || 360)
      }
    }
    updateSize()
    const ro = new ResizeObserver(updateSize)
    ro.observe(wrapRef.current)
    return () => ro.disconnect()
  }, [])

  // Clear hover state on data change
  useLayoutEffect(() => {
    setHoverIndex(null)
  }, [points])

  // Calculate Rolling 7-day Moving Average (MA7) & Deltas
  const enrichedPoints = useMemo(() => {
    if (!points || points.length === 0) return []
    const sorted = [...points].sort((a, b) => a.t - b.t)
    const DAY_MS = 86400000

    return sorted.map((pt, idx) => {
      // 7-day window including current point
      const windowStart = pt.t - 7 * DAY_MS
      const windowPts = sorted.filter(p => p.t >= windowStart && p.t <= pt.t)
      const sum = windowPts.reduce((acc, p) => acc + Number(p.y), 0)
      const ma7 = windowPts.length > 0 ? Math.round((sum / windowPts.length) * 10) / 10 : pt.y

      const prev = idx > 0 ? sorted[idx - 1] : null
      const deltaPrev = prev ? Math.round((pt.y - prev.y) * 10) / 10 : null
      const deltaGoal = targetW != null ? Math.round((pt.y - targetW) * 10) / 10 : null

      return {
        ...pt,
        idx,
        ma7,
        deltaPrev,
        deltaGoal,
      }
    })
  }, [points, targetW])

  // Dimensions & Padding
  const W = Math.max(320, wrapWidth)
  const H = h
  const P = { l: 40, r: 24, t: 28, b: 34 }

  // Y-Domain with padding
  const { ymin, ymax, yTicks } = useMemo(() => {
    if (enrichedPoints.length === 0) {
      return { ymin: 60, ymax: 90, yTicks: [60, 70, 80, 90] }
    }
    let allY = enrichedPoints.map(p => p.y)
    if (showMa7 && enrichedPoints.length >= 4) {
      allY = allY.concat(enrichedPoints.map(p => p.ma7))
    }
    if (showGoal && targetW != null && isFinite(targetW)) {
      allY.push(targetW)
    }

    let min = Math.min(...allY)
    let max = Math.max(...allY)

    // Enforce realistic minimum span of 3.5 kg to avoid steep vertical cliffs on small fluctuations
    const MIN_SPAN = 3.5
    if (max - min < MIN_SPAN) {
      const mid = (min + max) / 2
      min = mid - MIN_SPAN / 2
      max = mid + MIN_SPAN / 2
    } else {
      const pad = Math.max(0.8, (max - min) * 0.14)
      min -= pad
      max += pad
    }

    // Nice tick intervals (0.5, 1, 2, 5, or 10)
    const rawStep = (max - min) / 4
    const pow = Math.pow(10, Math.floor(Math.log10(rawStep)))
    let step = 5 * pow
    for (const m of [0.5, 1, 2, 2.5, 5, 10]) {
      if (rawStep <= m * pow) {
        step = m * pow
        break
      }
    }
    const ticks = []
    const startTick = Math.ceil(min / step) * step
    for (let v = startTick; v <= max + 1e-6; v += step) {
      ticks.push(Math.round(v * 10) / 10)
    }

    return { ymin: min, ymax: max, yTicks: ticks }
  }, [enrichedPoints, showMa7, showGoal, targetW])

  // Coordinate mappers
  const t0 = enrichedPoints[0]?.t || 0
  const t1 = enrichedPoints[enrichedPoints.length - 1]?.t || t0 + 1

  const getX = t => {
    if (t1 === t0) return (P.l + W - P.r) / 2
    return P.l + ((t - t0) / (t1 - t0)) * (W - P.l - P.r)
  }

  const getY = y => {
    const f = (y - ymin) / (ymax - ymin)
    return P.t + (1 - f) * (H - P.t - P.b)
  }

  // Generate Date Ticks on X-Axis (3 to 5 evenly spaced ticks)
  const xTicks = useMemo(() => {
    if (enrichedPoints.length <= 1) return []
    const count = W < 420 ? 3 : 5
    const ticks = []
    for (let i = 0; i < count; i++) {
      const t = t0 + ((t1 - t0) * i) / (count - 1)
      const closest = enrichedPoints.reduce((best, p) =>
        Math.abs(p.t - t) < Math.abs(best.t - t) ? p : best
      )
      const x = getX(closest.t)
      const dateStr = isFa
        ? formatPersianDateShort(closest.d || closest.t)
        : new Date(closest.t).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      ticks.push({ x, text: dateStr, anchor: i === 0 ? 'start' : i === count - 1 ? 'end' : 'middle' })
    }
    return ticks
  }, [enrichedPoints, t0, t1, W, isFa])

  // Coordinate arrays for curves
  const weightCoords = useMemo(
    () => enrichedPoints.map(p => ({ x: Number(getX(p.t).toFixed(1)), y: Number(getY(p.y).toFixed(1)) })),
    [enrichedPoints, W, ymin, ymax]
  )

  const maCoords = useMemo(
    () => enrichedPoints.map(p => ({ x: Number(getX(p.t).toFixed(1)), y: Number(getY(p.ma7).toFixed(1)) })),
    [enrichedPoints, W, ymin, ymax]
  )

  const weightSpline = useMemo(() => coordsToSpline(weightCoords), [weightCoords])
  const maSpline = useMemo(() => coordsToSpline(maCoords), [maCoords])

  // Filled area path under main curve
  const areaPath = useMemo(() => {
    if (weightCoords.length < 2) return ''
    const lastX = weightCoords[weightCoords.length - 1].x
    const firstX = weightCoords[0].x
    const bottomY = H - P.b
    return `${weightSpline} L ${lastX},${bottomY} L ${firstX},${bottomY} Z`
  }, [weightSpline, weightCoords, H])

  // Scrubber Pointer Tracker
  const handlePointer = e => {
    if (!enrichedPoints.length) return
    const rect = wrapRef.current?.getBoundingClientRect()
    if (!rect) return
    const clientX = e.touches ? e.touches[0].clientX : e.clientX
    if (clientX == null) return

    const relX = clientX - rect.left
    // Find closest point by X coordinate
    let closestIdx = 0
    let minDiff = Infinity
    weightCoords.forEach((c, idx) => {
      const diff = Math.abs(c.x - relX)
      if (diff < minDiff) {
        minDiff = diff
        closestIdx = idx
      }
    })
    setHoverIndex(closestIdx)
  }

  // Active hover point
  const activePoint = hoverIndex != null ? enrichedPoints[hoverIndex] : null
  const activeCoord = hoverIndex != null ? weightCoords[hoverIndex] : null
  const activeMaCoord = hoverIndex != null && showMa7 ? maCoords[hoverIndex] : null

  // Position tooltip safely within bounds
  useLayoutEffect(() => {
    if (!tipRef.current || !activeCoord || !wrapRef.current) return
    const tip = tipRef.current
    const wrapW = wrapRef.current.clientWidth
    const tipW = tip.offsetWidth
    const tipH = tip.offsetHeight

    let left = activeCoord.x - tipW / 2
    if (left < 10) left = 10
    if (left + tipW > wrapW - 10) left = wrapW - tipW - 10

    let top = activeCoord.y - tipH - 14
    if (top < 8) {
      top = activeCoord.y + 16 // Flip below point if too close to ceiling
    }

    tip.style.left = `${left}px`
    tip.style.top = `${top}px`
  }, [activeCoord])

  if (isLoading) {
    return <ChartSkeletonLoader h={h} isFa={isFa} />
  }

  if (!enrichedPoints.length) {
    return (
      <div
        className="w-full flex flex-col items-center justify-center p-8 rounded-2xl border border-dashed border-[var(--sep)] text-center bg-black/[0.01] dark:bg-white/[0.01]"
        style={{ height: h }}
      >
        <div className="w-12 h-12 rounded-2xl bg-[var(--accent)]/10 text-[var(--accent)] flex items-center justify-center mb-2.5">
          <Icon name="scale" size={26} />
        </div>
        <p className="text-sm font-black text-[var(--label)] m-0">
          {isFa ? 'داده‌ای در این بازه زمانی موجود نیست' : 'No weight data in this range'}
        </p>
        <p className="text-xs text-[var(--label-3)] mt-1 max-w-xs m-0">
          {isFa
            ? 'برای شکل‌گیری منحنی نوسانات، وزن روزانه خود را در روزهای متوالی ثبت نمایید.'
            : 'Log your weigh-ins consistently to visualize your bodyweight trajectory.'}
        </p>
      </div>
    )
  }

  const gid = 'grad_weight_' + Math.round(t0 % 1e5)
  const lastPoint = enrichedPoints[enrichedPoints.length - 1]
  const lastCoord = weightCoords[weightCoords.length - 1]

  return (
    <div
      ref={wrapRef}
      className="w-full relative select-none touch-pan-y"
      style={{ height: h }}
      onMouseMove={handlePointer}
      onMouseDown={handlePointer}
      onMouseLeave={() => setHoverIndex(null)}
      onTouchStart={handlePointer}
      onTouchMove={handlePointer}
      onTouchEnd={() => setHoverIndex(null)}
    >
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-full overflow-visible pointer-events-none"
      >
        <defs>
          {/* Luminous Area Gradient */}
          <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.32" />
            <stop offset="60%" stopColor={color} stopOpacity="0.06" />
            <stop offset="100%" stopColor={color} stopOpacity="0.0" />
          </linearGradient>

          {/* Stroke Glow Filter */}
          <filter id={`${gid}_glow`} x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor={color} floodOpacity="0.38" />
          </filter>

          {/* Target Zone Pattern */}
          <pattern id="targetZoneHatch" width="8" height="8" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
            <line x1="0" y1="0" x2="0" y2="8" stroke="#F59E0B" strokeWidth="1" strokeOpacity="0.12" />
          </pattern>
        </defs>

        {/* Horizontal Dashed Gridlines & Y-Axis Labels */}
        {yTicks.map(val => {
          const y = getY(val)
          return (
            <g key={'grid_y_' + val}>
              <line
                x1={P.l}
                y1={y}
                x2={W - P.r}
                y2={y}
                stroke="var(--sep)"
                strokeWidth="1"
                strokeDasharray="3 4"
                strokeOpacity="0.75"
              />
              <text
                x={P.l - 8}
                y={y + 3.5}
                textAnchor="end"
                fontSize="10"
                fontFamily="inherit"
                fontWeight="700"
                fill="var(--label-3)"
              >
                {isFa ? toPersianDigits(fmtNum(val)) : fmtNum(val)}
              </text>
            </g>
          )
        })}

        {/* X-Axis Date Ticks */}
        {xTicks.map((tick, i) => (
          <text
            key={'tick_x_' + i}
            x={tick.x}
            y={H - 10}
            textAnchor={tick.anchor}
            fontSize="10"
            fontFamily="inherit"
            fontWeight="700"
            fill="var(--label-3)"
          >
            {tick.text}
          </text>
        ))}

        {/* Target Goal Line */}
        {showGoal && targetW != null && isFinite(targetW) && (
          <g>
            <line
              x1={P.l}
              y1={getY(targetW)}
              x2={W - P.r}
              y2={getY(targetW)}
              stroke="#F59E0B"
              strokeWidth="1.8"
              strokeDasharray="6 4"
            />
            {/* Target Pill Tag */}
            <rect
              x={W - P.r - 46}
              y={getY(targetW) - 10}
              width="46"
              height="18"
              rx="6"
              fill="#F59E0B"
              fillOpacity="0.16"
              stroke="#F59E0B"
              strokeWidth="1"
            />
            <text
              x={W - P.r - 23}
              y={getY(targetW) + 2.5}
              textAnchor="middle"
              fontSize="9.5"
              fontWeight="900"
              fill="#D97706"
            >
              {isFa ? `${toPersianDigits(fmtNum(targetW))}` : `${fmtNum(targetW)}`}
            </text>
          </g>
        )}

        {/* Luminous Area Fill */}
        {areaPath && (
          <motion.path
            d={areaPath}
            fill={`url(#${gid})`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
          />
        )}

        {/* 7-Day Moving Average Line (MA7) - only when enough points exist */}
        {showMa7 && maSpline && enrichedPoints.length >= 4 && (
          <motion.path
            d={maSpline}
            fill="none"
            stroke={maColor}
            strokeWidth="2.2"
            strokeDasharray="5 3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 0.9 }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
          />
        )}

        {/* Main Recorded Weight Curve */}
        {weightSpline && (
          <motion.path
            d={weightSpline}
            fill="none"
            stroke={color}
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            filter={`url(#${gid}_glow)`}
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          />
        )}

        {/* Data Point Markers (Only when not overwhelming) */}
        {weightCoords.length <= 40 &&
          weightCoords.map((c, i) => (
            <motion.circle
              key={'dot_' + i}
              cx={c.x}
              cy={c.y}
              r="3.2"
              fill="var(--surface-card, #fff)"
              stroke={color}
              strokeWidth="2"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{
                delay: 0.15 + (i / Math.max(1, weightCoords.length - 1)) * 0.35,
                type: 'spring',
                stiffness: 350,
                damping: 22,
              }}
            />
          ))}

        {/* Beacon Pulse on Latest Entry */}
        {lastCoord && (
          <g>
            <motion.circle
              cx={lastCoord.x}
              cy={lastCoord.y}
              r="4.5"
              fill="none"
              stroke={color}
              strokeWidth="1.5"
              initial={{ scale: 1, opacity: 0.8 }}
              animate={{ scale: 2.6, opacity: 0 }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeOut' }}
            />
            <circle
              cx={lastCoord.x}
              cy={lastCoord.y}
              r="4"
              fill={color}
              stroke="var(--surface-card, #fff)"
              strokeWidth="2"
            />
          </g>
        )}

        {/* Hover Crosshair & Pointer Marker */}
        {activePoint && activeCoord && (
          <g>
            {/* Vertical Guide Line */}
            <line
              x1={activeCoord.x}
              y1={P.t}
              x2={activeCoord.x}
              y2={H - P.b}
              stroke="var(--label-2)"
              strokeWidth="1.5"
              strokeDasharray="4 4"
              strokeOpacity="0.6"
            />

            {/* Glowing Target Ring on Main Series */}
            <circle cx={activeCoord.x} cy={activeCoord.y} r="10" fill={color} fillOpacity="0.22" />
            <circle
              cx={activeCoord.x}
              cy={activeCoord.y}
              r="5.5"
              fill={color}
              stroke="var(--surface-card, #fff)"
              strokeWidth="2.5"
            />

            {/* Target Ring on MA7 Series */}
            {showMa7 && activeMaCoord && (
              <circle
                cx={activeMaCoord.x}
                cy={activeMaCoord.y}
                r="4.5"
                fill={maColor}
                stroke="var(--surface-card, #fff)"
                strokeWidth="2"
              />
            )}
          </g>
        )}
      </svg>

      {/* Floating Rich Glassmorphic Tooltip */}
      <AnimatePresence>
        {activePoint && activeCoord && (
          <motion.div
            ref={tipRef}
            initial={{ opacity: 0, y: 6, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.92 }}
            transition={{ duration: 0.15 }}
            className="absolute z-30 pointer-events-none p-3 rounded-2xl bg-[var(--surface-card)]/92 dark:bg-stone-900/90 backdrop-blur-xl border border-black/10 dark:border-white/10 shadow-lg min-w-[150px] text-start"
          >
            {/* Tooltip Header: Formatted Date */}
            <div className="text-[10px] font-bold text-[var(--label-3)] mb-1 pb-1 border-b border-black/5 dark:border-white/10 flex items-center justify-between">
              <span>{isFa ? formatPersianDateLong(activePoint.d || activePoint.t) : new Date(activePoint.t).toLocaleDateString()}</span>
            </div>

            {/* Tooltip Body: Weight Value */}
            <div className="flex items-baseline justify-between gap-3 mb-1.5">
              <span className="text-[11px] font-bold text-[var(--label-2)]">
                {isFa ? 'وزن ثبت‌شده' : 'Weight'}:
              </span>
              <span className="text-base font-black font-mono text-[var(--label)] leading-none">
                {isFa ? toPersianDigits(fmtNum(activePoint.y)) : fmtNum(activePoint.y)}{' '}
                <span className="text-xs font-bold text-[var(--label-2)]">{displayUnit}</span>
              </span>
            </div>

            {/* Daily Delta vs Previous Record */}
            {activePoint.deltaPrev != null && (
              <div className="flex items-center justify-between text-[11px] font-mono font-bold py-0.5">
                <span className="text-[10px] text-[var(--label-3)]">
                  {isFa ? 'تغییر روزانه:' : 'Daily change:'}
                </span>
                <span
                  className={
                    activePoint.deltaPrev < 0
                      ? 'text-emerald-500 font-black'
                      : activePoint.deltaPrev > 0
                        ? 'text-rose-500 font-black'
                        : 'text-[var(--label-3)]'
                  }
                >
                  {activePoint.deltaPrev > 0 ? '+' : ''}
                  {isFa ? toPersianDigits(fmtNum(activePoint.deltaPrev)) : fmtNum(activePoint.deltaPrev)}{' '}
                  {displayUnit}
                </span>
              </div>
            )}

            {/* 7-Day Moving Average in Tooltip */}
            {showMa7 && (
              <div className="flex items-center justify-between text-[10.5px] font-mono font-bold py-0.5 border-t border-black/5 dark:border-white/10 mt-1 pt-1">
                <span className="text-[10px] text-purple-500 font-bold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                  {isFa ? 'میانگین ۷ روزه:' : '7D Avg:'}
                </span>
                <span className="text-purple-600 dark:text-purple-400 font-black">
                  {isFa ? toPersianDigits(fmtNum(activePoint.ma7)) : fmtNum(activePoint.ma7)} {displayUnit}
                </span>
              </div>
            )}

            {/* Goal Delta in Tooltip */}
            {targetW != null && activePoint.deltaGoal != null && (
              <div className="text-[10px] font-mono font-bold text-amber-600 dark:text-amber-400 mt-1 pt-0.5">
                {activePoint.deltaGoal === 0 ? (
                  <span>🎯 {isFa ? 'تحقق دقیق وزن هدف!' : 'Goal reached!'}</span>
                ) : (
                  <span>
                    {activePoint.deltaGoal > 0 ? '▲ ' : '▼ '}
                    {isFa ? toPersianDigits(fmtNum(Math.abs(activePoint.deltaGoal))) : fmtNum(Math.abs(activePoint.deltaGoal))}{' '}
                    {displayUnit} {isFa ? (activePoint.deltaGoal > 0 ? 'تا هدف' : 'فراتر از هدف') : 'to goal'}
                  </span>
                )}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
