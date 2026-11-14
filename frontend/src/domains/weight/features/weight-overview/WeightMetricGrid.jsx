import { useState, useMemo, useId } from 'react'
import { motion } from 'framer-motion'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fmtNum, fmtDate } from '@shared/lib/i18n/format.js'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import { weightDeltaTone, DELTA_TONE_CLASS } from '../../lib/delta-tone.js'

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
  targetW = null,
}) {
  const [activeIdx, setActiveIdx] = useState(null)
  const uid = useId().replace(/:/g, '_')
  const faNum = v => (isFa ? toPersianDigits(fmtNum(v)) : fmtNum(v))
  const weekTone = weightDeltaTone(weekDelta, targetW, latestWeekAvg ?? latest?.w)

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
  const delta30Tone = weightDeltaTone(delta30, targetW, latest?.w)

  return (
    <motion.section
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="card card-energy mb-4"
      aria-label={isFa ? 'شاخص‌های کلیدی وزن' : 'Key weight metrics'}
    >
      <div className="grid grid-cols-2 gap-2.5">
        {/* 1. Latest Weigh-In */}
        <motion.div
          variants={itemVariants}
          className="rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] p-3.5 flex flex-col justify-between gap-2 min-w-0"
        >
          <div className="flex items-center justify-between gap-1.5">
            <div className="flex items-center gap-2 min-w-0">
              <CardIcon name="scale" tone="peach" size="sm" className="!w-7 !h-7 !text-[14px] !rounded-[9px]" />
              <span className="text-[11.5px] font-extrabold text-[var(--label-2)] truncate">
                {isFa ? 'آخرین ثبت' : 'Latest'}
              </span>
            </div>
            {isLoggedToday && (
              <span className="inline-flex items-center gap-1 text-[9.5px] font-extrabold px-1.5 py-0.5 rounded-full whitespace-nowrap bg-[var(--status-good-bg)] text-[var(--status-good-text)]">
                <span className="w-1 h-1 rounded-full bg-[var(--green)] animate-pulse" />
                {isFa ? 'امروز' : 'Today'}
              </span>
            )}
          </div>

          <div>
            <div className="flex items-baseline gap-1">
              <span className="text-[26px] leading-none font-black tracking-tight text-[var(--label)] tabular-nums">
                {latest ? faNum(latest.w) : '–'}
              </span>
              <span className="text-[11px] font-bold text-[var(--label-3)]">{displayUnit}</span>
            </div>
            <p className="text-[10.5px] text-[var(--label-3)] font-medium m-0 mt-1.5 truncate">
              {latest
                ? (isLoggedToday
                    ? (isFa ? 'ثبت شده برای امروز' : 'Logged for today')
                    : fmtDate(latest.d))
                : (isFa ? 'بدون رکورد' : 'No records')}
            </p>
          </div>
        </motion.div>

        {/* 2. 7-Day Rolling Avg */}
        <motion.div
          variants={itemVariants}
          className="rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] p-3.5 flex flex-col justify-between gap-2 min-w-0"
        >
          <div className="flex items-center justify-between gap-1.5">
            <div className="flex items-center gap-2 min-w-0">
              <CardIcon name="chartLine" tone="mint" size="sm" className="!w-7 !h-7 !text-[14px] !rounded-[9px]" />
              <span className="text-[11.5px] font-extrabold text-[var(--label-2)] truncate">
                {isFa ? 'میانگین ۷ روزه' : '7-Day Avg'}
              </span>
            </div>
            {weekDelta != null && (
              <span
                className={`inline-flex items-center gap-0.5 text-[9.5px] font-black px-1.5 py-0.5 rounded-full whitespace-nowrap tabular-nums ${DELTA_TONE_CLASS[weekTone]}`}
                dir="ltr"
              >
                <Icon
                  name={weekDelta > 0 ? 'arrowUp' : weekDelta < 0 ? 'arrowDown' : 'minus'}
                  style={{ fontSize: 8 }}
                />
                {weekDelta > 0 ? '+' : ''}{faNum(weekDelta)}
              </span>
            )}
          </div>

          <div>
            <div className="flex items-baseline gap-1">
              <span className="text-[26px] leading-none font-black tracking-tight text-[var(--label)] tabular-nums">
                {latestWeekAvg ? faNum(latestWeekAvg) : '–'}
              </span>
              <span className="text-[11px] font-bold text-[var(--label-3)]">{displayUnit}</span>
            </div>
            <p className="text-[10.5px] text-[var(--label-3)] font-medium m-0 mt-1.5 truncate">
              {isFa ? 'فیلتر نوسان احتباس آب' : 'Smooths water fluctuations'}
            </p>
          </div>
        </motion.div>
      </div>

      {/* 3. 30-Day Weight Trend Sparkline */}
      <motion.div
        variants={itemVariants}
        className="mt-2.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] p-3.5 overflow-hidden"
      >
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2 min-w-0">
            <CardIcon name="trendingUp" tone="blue" size="sm" className="!w-7 !h-7 !text-[14px] !rounded-[9px]" />
            <div className="min-w-0">
              <div className="text-[11.5px] font-extrabold text-[var(--label-2)] truncate">
                {isFa ? 'روند تغییرات ۳۰ روزه' : '30-Day Trend'}
              </div>
              <div className="text-[10px] text-[var(--label-3)] font-semibold">
                {pts.length > 0
                  ? (isFa ? `${toPersianDigits(pts.length)} بار ثبت وزن` : `${pts.length} weigh-ins`)
                  : (isFa ? 'بدون داده' : 'No logs')}
              </div>
            </div>
          </div>

          {delta30 != null && (
            <span
              className={`inline-flex items-center gap-1 text-[10.5px] font-black px-2 py-1 rounded-full whitespace-nowrap tabular-nums ${DELTA_TONE_CLASS[delta30Tone]}`}
              dir="ltr"
            >
              <Icon
                name={delta30 > 0 ? 'arrowUp' : delta30 < 0 ? 'arrowDown' : 'minus'}
                style={{ fontSize: 9 }}
              />
              {delta30 > 0 ? '+' : ''}{faNum(delta30)} {displayUnit}
            </span>
          )}
        </div>

        {/* Sparkline Chart */}
        <div className="relative w-full overflow-hidden select-none">
          {chart && !chart.isSingle ? (
            <svg
              viewBox={`0 0 ${chart.width} ${chart.height}`}
              className="w-full h-[58px] overflow-visible block"
            >
              <defs>
                <linearGradient id={`w30Area_${uid}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#F97316" stopOpacity="0.28" />
                  <stop offset="70%" stopColor="#FF9F0A" stopOpacity="0.07" />
                  <stop offset="100%" stopColor="#F97316" stopOpacity="0" />
                </linearGradient>

                <linearGradient id={`w30Stroke_${uid}`} x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#FF9F0A" />
                  <stop offset="100%" stopColor="#F97316" />
                </linearGradient>

                <filter id={`w30Glow_${uid}`} x="-30%" y="-30%" width="160%" height="160%">
                  <feDropShadow dx="0" dy="0" stdDeviation="2.5" floodColor="#F97316" floodOpacity="0.5" />
                </filter>
              </defs>

              <motion.path
                d={chart.area}
                fill={`url(#w30Area_${uid})`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4 }}
              />

              <motion.path
                d={chart.smoothPath}
                fill="none"
                stroke={`url(#w30Stroke_${uid})`}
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
                    stroke="var(--label-3)"
                    strokeWidth="1"
                    strokeDasharray="2 2"
                    opacity="0.8"
                  />
                  <circle
                    cx={activeCoord.x}
                    cy={activeCoord.y}
                    r="4"
                    fill="#F97316"
                    stroke="var(--surface-card)"
                    strokeWidth="1.5"
                    filter={`url(#w30Glow_${uid})`}
                  />
                </g>
              )}

              {/* End Point Glow Marker (when not scrubber active) */}
              {!activeCoord && chart.coords.length > 0 && (
                <circle
                  cx={chart.coords[chart.coords.length - 1].x}
                  cy={chart.coords[chart.coords.length - 1].y}
                  r="3.2"
                  fill="#F97316"
                  stroke="var(--surface-card)"
                  strokeWidth="1"
                  filter={`url(#w30Glow_${uid})`}
                />
              )}
            </svg>
          ) : (
            <div className="h-[58px] flex items-center justify-center text-[11px] text-[var(--label-3)] font-medium">
              {isFa ? 'برای رسم نمودار به ثبت‌های بیشتری نیاز است' : 'More weigh-ins needed for trend line'}
            </div>
          )}
        </div>

        {/* Footer info: dynamic scrubber details or date range */}
        <div className="flex items-center justify-between gap-2 text-[10px] text-[var(--label-3)] font-semibold mt-1.5">
          {activeCoord ? (
            <>
              <span className="text-[var(--label)] font-bold whitespace-nowrap">
                {fmtDate(activeCoord.d)}
              </span>
              <span className="text-[var(--peach)] font-extrabold tabular-nums whitespace-nowrap" dir="ltr">
                {faNum(activeCoord.w)} {displayUnit}
                {activeCoord.diffPrev != null && (
                  <span className="ms-1.5 opacity-80">
                    ({activeCoord.diffPrev > 0 ? '+' : ''}{faNum(activeCoord.diffPrev)})
                  </span>
                )}
              </span>
            </>
          ) : (
            <>
              <span className="whitespace-nowrap">{pts.length > 0 ? fmtDate(pts[0].d) : ''}</span>
              <span className="opacity-75 truncate">
                {pts.length > 1
                  ? (isFa ? 'لمس برای مشاهده جزئیات' : 'Tap curve to scrub')
                  : ''}
              </span>
              <span className="whitespace-nowrap">{pts.length > 0 ? fmtDate(pts[pts.length - 1].d) : ''}</span>
            </>
          )}
        </div>
      </motion.div>
    </motion.section>
  )
}
