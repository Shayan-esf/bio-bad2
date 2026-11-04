import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fmtNum, fmtDate } from '@shared/lib/i18n/format.js'
import Icon from '@shared/ui/Icon.jsx'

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

export default function WeightMetricGrid({
  list = [],
  latest,
  isLoggedToday,
  latestWeekAvg,
  weekDelta,
  displayUnit = 'kg',
  isFa = true,
}) {
  const [activeIdx, setActiveIdx] = useState(null)

  // 30-day recent data points
  const pts = useMemo(() => {
    if (!list || !list.length) return []
    const now = Date.now()
    const cutoff = now - 30 * 86400000
    const in30d = list.filter(b => {
      const ts = b.t || new Date(b.d + 'T12:00:00').getTime()
      return ts >= cutoff
    })
    const base = in30d.length >= 2 ? in30d : list.slice(-14)
    return base.map((b, i) => ({
      d: b.d,
      w: Number(b.w),
      idx: i,
    }))
  }, [list])

  // Delta over 30-day window
  const delta30 = useMemo(() => {
    if (!pts || pts.length < 2) return null
    return Math.round((pts[pts.length - 1].w - pts[0].w) * 10) / 10
  }, [pts])

  // Chart layout calculations
  const chart = useMemo(() => {
    if (!pts.length) return null
    const width = 280
    const height = 58
    const pad = { top: 8, bottom: 12, left: 10, right: 10 }
    const plotW = width - pad.left - pad.right
    const plotH = height - pad.top - pad.bottom

    const weights = pts.map(p => p.w)
    const minW = Math.min(...weights)
    const maxW = Math.max(...weights)
    const span = Math.max(maxW - minW, 0.4)
    const padMin = minW - span * 0.15
    const padMax = maxW + span * 0.15
    const range = padMax - padMin

    if (pts.length === 1) {
      return {
        isSingle: true,
        coords: [{ x: width / 2, y: height / 2, w: pts[0].w, d: pts[0].d, idx: 0 }],
        width,
        height,
        minW,
        maxW,
      }
    }

    const coords = pts.map((p, i) => {
      const x = pad.left + (i / (pts.length - 1)) * plotW
      const y = pad.top + (1 - (p.w - padMin) / range) * plotH
      const diffPrev = i > 0 ? Math.round((p.w - pts[i - 1].w) * 10) / 10 : null
      return {
        x: Math.round(x * 10) / 10,
        y: Math.round(y * 10) / 10,
        w: p.w,
        d: p.d,
        diffPrev,
        idx: i,
      }
    })

    const smoothPath = coordsToSmoothPath(coords)
    const area = `${smoothPath} L ${coords[coords.length - 1].x},${height - pad.bottom} L ${coords[0].x},${height - pad.bottom} Z`

    return {
      isSingle: false,
      coords,
      smoothPath,
      area,
      width,
      height,
      minW,
      maxW,
      pad,
    }
  }, [pts])

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.06,
      },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: 'easeOut' } },
  }

  const activeCoord = activeIdx != null && chart?.coords ? chart.coords[activeIdx] : null

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5 mb-4"
    >
      {/* 1. Latest Weigh-In (Gradual Sky / Sapphire Glow) */}
      <motion.div
        variants={itemVariants}
        whileHover={{ y: -2, transition: { duration: 0.15 } }}
        className="relative p-3.5 sm:p-4 rounded-2xl sm:rounded-3xl bg-gradient-to-br from-sky-500/10 via-blue-500/5 to-indigo-500/10 dark:from-sky-950/40 dark:via-slate-900/80 dark:to-blue-950/30 border border-sky-500/25 dark:border-sky-400/20 shadow-2xs hover:shadow-xs hover:border-sky-500/40 transition-all flex flex-col justify-between overflow-hidden group h-full"
      >
        <div className="absolute -top-10 -right-10 w-24 h-24 bg-sky-500/15 dark:bg-sky-400/10 rounded-full blur-2xl pointer-events-none group-hover:bg-sky-500/25 transition-all" />

        <div>
          {/* Card Top: Icon & Title */}
          <div className="relative z-10 flex items-center justify-between gap-1.5 mb-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-gradient-to-br from-sky-500 to-blue-600 text-white shadow-xs shadow-sky-500/30 flex items-center justify-center shrink-0">
                <Icon name="scale" style={{ fontSize: 13 }} />
              </span>
              <span className="text-[12px] sm:text-[13px] font-bold text-[var(--label)] truncate">
                {isFa ? 'آخرین ثبت' : 'Latest Weigh-in'}
              </span>
            </div>
            {isLoggedToday ? (
              <span className="inline-flex items-center gap-1 text-[10px] font-extrabold px-1.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25 shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                {isFa ? 'امروز' : 'Today'}
              </span>
            ) : (
              latest?.d && (
                <span className="text-[10px] font-semibold text-[var(--label-3)] shrink-0">
                  {fmtDate(latest.d)}
                </span>
              )
            )}
          </div>

          {/* Card Value & Unit */}
          <div className="relative z-10 my-1">
            <div className="flex items-baseline gap-1">
              <span className="text-2xl sm:text-3xl font-black font-mono text-slate-900 dark:text-white tracking-tight">
                {latest ? (isFa ? toPersianDigits(fmtNum(latest.w)) : fmtNum(latest.w)) : '–'}
              </span>
              <span className="text-[11px] sm:text-xs font-bold text-[var(--label-2)]">
                {displayUnit}
              </span>
            </div>
          </div>
        </div>

        {/* Card Subtitle */}
        <p className="relative z-10 text-[11px] text-[var(--label-3)] m-0 mt-1 leading-snug">
          {latest
            ? (isLoggedToday
                ? (isFa ? 'ثبت شده برای امروز' : 'Logged for today')
                : (isFa ? `ثبت در ${fmtDate(latest.d)}` : `Recorded ${fmtDate(latest.d)}`))
            : (isFa ? 'بدون رکورد' : 'No records')}
        </p>
      </motion.div>

      {/* 2. 7-Day Rolling Avg (Gradual Emerald / Mint Glow) */}
      <motion.div
        variants={itemVariants}
        whileHover={{ y: -2, transition: { duration: 0.15 } }}
        className="relative p-3.5 sm:p-4 rounded-2xl sm:rounded-3xl bg-gradient-to-br from-emerald-500/10 via-teal-500/5 to-cyan-500/10 dark:from-emerald-950/40 dark:via-slate-900/80 dark:to-teal-950/30 border border-emerald-500/25 dark:border-emerald-400/20 shadow-2xs hover:shadow-xs hover:border-emerald-500/40 transition-all flex flex-col justify-between overflow-hidden group h-full"
      >
        <div className="absolute -top-10 -right-10 w-24 h-24 bg-emerald-500/15 dark:bg-emerald-400/10 rounded-full blur-2xl pointer-events-none group-hover:bg-emerald-500/25 transition-all" />

        <div>
          {/* Card Top: Icon & Title */}
          <div className="relative z-10 flex items-center justify-between gap-1.5 mb-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-xs shadow-emerald-500/30 flex items-center justify-center shrink-0">
                <Icon name="activity" style={{ fontSize: 13 }} />
              </span>
              <span className="text-[12px] sm:text-[13px] font-bold text-[var(--label)] truncate">
                {isFa ? 'میانگین ۷ روزه' : '7-Day Rolling Avg'}
              </span>
            </div>
            {weekDelta != null && (
              <span
                className={`inline-flex items-center gap-0.5 text-[10px] font-black px-1.5 py-0.5 rounded-full border shrink-0 ${
                  weekDelta < 0
                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
                    : weekDelta > 0
                      ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/20'
                      : 'bg-slate-500/15 text-slate-600 dark:text-slate-400 border-slate-500/20'
                }`}
              >
                <Icon
                  name={weekDelta > 0 ? 'arrowUp' : weekDelta < 0 ? 'arrowDown' : 'minus'}
                  style={{ fontSize: 9 }}
                />
                <span dir="ltr">
                  {weekDelta > 0 ? '+' : ''}
                  {isFa ? toPersianDigits(fmtNum(weekDelta)) : fmtNum(weekDelta)}
                </span>
              </span>
            )}
          </div>

          {/* Card Value & Unit */}
          <div className="relative z-10 my-1">
            <div className="flex items-baseline gap-1">
              <span className="text-2xl sm:text-3xl font-black font-mono text-slate-900 dark:text-white tracking-tight">
                {latestWeekAvg ? (isFa ? toPersianDigits(fmtNum(latestWeekAvg)) : fmtNum(latestWeekAvg)) : '–'}
              </span>
              <span className="text-[11px] sm:text-xs font-bold text-[var(--label-2)]">
                {displayUnit}
              </span>
            </div>
          </div>
        </div>

        {/* Card Subtitle */}
        <p className="relative z-10 text-[11px] text-[var(--label-3)] m-0 mt-1 leading-snug">
          {isFa ? 'فیلتر نوسان احتباس آب' : 'Smoothed body water fluctuations'}
        </p>
      </motion.div>

      {/* 3. 30-Day Weight Trend Chart (Violet / Purple Glow) */}
      <motion.div
        variants={itemVariants}
        whileHover={{ y: -2, transition: { duration: 0.15 } }}
        className="col-span-2 lg:col-span-2 relative p-3.5 sm:p-4 rounded-2xl sm:rounded-3xl bg-gradient-to-br from-purple-500/10 via-indigo-500/5 to-violet-500/10 dark:from-purple-950/40 dark:via-slate-900/80 dark:to-indigo-950/30 border border-purple-500/25 dark:border-purple-400/20 shadow-2xs hover:shadow-xs hover:border-purple-500/40 transition-all flex flex-col justify-between overflow-hidden group h-full"
      >
        <div className="absolute -top-12 -left-12 w-28 h-28 bg-purple-500/15 dark:bg-purple-400/10 rounded-full blur-2xl pointer-events-none group-hover:bg-purple-500/25 transition-all" />

        {/* Header */}
        <div className="relative z-10 flex items-center justify-between gap-2 mb-1.5">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 text-white shadow-xs shadow-purple-500/30 flex items-center justify-center shrink-0">
              <Icon name="trendingUp" style={{ fontSize: 13 }} />
            </span>
            <div>
              <div className="text-[12px] sm:text-[13px] font-bold text-[var(--label)] truncate">
                {isFa ? 'روند تغییرات ۳۰ روزه' : '30-Day Trend'}
              </div>
              <div className="text-[10px] text-[var(--label-3)] font-semibold">
                {pts.length > 0
                  ? (isFa ? `${toPersianDigits(pts.length)} بار ثبت وزن` : `${pts.length} weigh-ins`)
                  : (isFa ? 'بدون داده' : 'No logs')}
              </div>
            </div>
          </div>

          {/* 30-Day Delta Badge */}
          {delta30 != null && (
            <span
              className={`inline-flex items-center gap-1 text-[11px] font-black px-2 py-0.5 rounded-full border shrink-0 ${
                delta30 < 0
                  ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/25'
                  : delta30 > 0
                    ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/25'
                    : 'bg-slate-500/15 text-slate-600 dark:text-slate-400 border-slate-500/25'
              }`}
            >
              <Icon
                name={delta30 > 0 ? 'arrowUp' : delta30 < 0 ? 'arrowDown' : 'minus'}
                style={{ fontSize: 10 }}
              />
              <span dir="ltr">
                {delta30 > 0 ? '+' : ''}
                {isFa ? toPersianDigits(fmtNum(delta30)) : fmtNum(delta30)} {displayUnit}
              </span>
            </span>
          )}
        </div>

        {/* Sparkline Chart */}
        <div className="relative z-10 w-full overflow-hidden my-0.5 select-none">
          {chart && !chart.isSingle ? (
            <svg
              viewBox={`0 0 ${chart.width} ${chart.height}`}
              className="w-full h-[58px] overflow-visible block"
            >
              <defs>
                <linearGradient id="w30AreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.32" />
                  <stop offset="70%" stopColor="#6366F1" stopOpacity="0.08" />
                  <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.0" />
                </linearGradient>

                <linearGradient id="w30StrokeGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#6366F1" />
                  <stop offset="50%" stopColor="#8B5CF6" />
                  <stop offset="100%" stopColor="#EC4899" />
                </linearGradient>

                <filter id="w30Glow" x="-30%" y="-30%" width="160%" height="160%">
                  <feDropShadow dx="0" dy="0" stdDeviation="2.5" floodColor="#8B5CF6" floodOpacity="0.6" />
                </filter>
              </defs>

              {/* Area */}
              <motion.path
                d={chart.area}
                fill="url(#w30AreaGrad)"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4 }}
              />

              {/* Spline */}
              <motion.path
                d={chart.smoothPath}
                fill="none"
                stroke="url(#w30StrokeGrad)"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
              />

              {/* Interactive Slices */}
              {chart.coords.map((c, i) => {
                const prevX = i === 0 ? 0 : (chart.coords[i - 1].x + c.x) / 2
                const nextX =
                  i === chart.coords.length - 1 ? chart.width : (c.x + chart.coords[i + 1].x) / 2
                const colW = Math.max(10, nextX - prevX)

                return (
                  <rect
                    key={`slice-${i}`}
                    x={prevX}
                    y={0}
                    width={colW}
                    height={chart.height}
                    fill="transparent"
                    className="cursor-pointer"
                    onMouseEnter={() => setActiveIdx(i)}
                    onMouseLeave={() => setActiveIdx(null)}
                    onClick={() => setActiveIdx(activeIdx === i ? null : i)}
                  />
                )
              })}

              {/* Active Scrubber Indicator */}
              {activeCoord && (
                <g>
                  <line
                    x1={activeCoord.x}
                    y1={chart.pad.top}
                    x2={activeCoord.x}
                    y2={chart.height - chart.pad.bottom}
                    stroke="#A855F7"
                    strokeWidth="1"
                    strokeDasharray="2 2"
                    opacity="0.8"
                  />
                  <circle
                    cx={activeCoord.x}
                    cy={activeCoord.y}
                    r="4"
                    fill="#A855F7"
                    stroke="#FFFFFF"
                    strokeWidth="1.5"
                    filter="url(#w30Glow)"
                  />
                </g>
              )}

              {/* End Point Glow Marker (when not scrubber active) */}
              {!activeCoord && chart.coords.length > 0 && (
                <g>
                  <circle
                    cx={chart.coords[chart.coords.length - 1].x}
                    cy={chart.coords[chart.coords.length - 1].y}
                    r="3.2"
                    fill="#EC4899"
                    stroke="#FFFFFF"
                    strokeWidth="1"
                    filter="url(#w30Glow)"
                  />
                </g>
              )}
            </svg>
          ) : (
            <div className="h-[58px] flex items-center justify-center text-[11px] text-[var(--label-3)] font-medium">
              {isFa ? 'برای رسم نمودار به ثبت‌های بیشتری نیاز است' : 'More weigh-ins needed for trend line'}
            </div>
          )}
        </div>

        {/* Footer info: dynamic scrubber details or date range */}
        <div className="relative z-10 flex items-center justify-between text-[10px] text-[var(--label-3)] font-semibold mt-1">
          {activeCoord ? (
            <>
              <span className="text-[var(--label)] font-bold">
                {fmtDate(activeCoord.d)}
              </span>
              <span className="text-purple-600 dark:text-purple-400 font-extrabold dir-ltr">
                {isFa ? toPersianDigits(fmtNum(activeCoord.w)) : fmtNum(activeCoord.w)} {displayUnit}
                {activeCoord.diffPrev != null && (
                  <span className="ms-1.5 opacity-80">
                    ({activeCoord.diffPrev > 0 ? '+' : ''}
                    {isFa ? toPersianDigits(fmtNum(activeCoord.diffPrev)) : fmtNum(activeCoord.diffPrev)})
                  </span>
                )}
              </span>
            </>
          ) : (
            <>
              <span>{pts.length > 0 ? fmtDate(pts[0].d) : ''}</span>
              <span className="opacity-75">
                {pts.length > 1
                  ? (isFa ? 'لمس برای مشاهده جزئیات' : 'Tap curve to scrub')
                  : ''}
              </span>
              <span>{pts.length > 0 ? fmtDate(pts[pts.length - 1].d) : ''}</span>
            </>
          )}
        </div>
      </motion.div>
    </motion.div>
  )
}
