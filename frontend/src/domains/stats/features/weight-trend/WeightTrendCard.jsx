import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { bwSheet, goalSheet, weighInsSheet } from '../../../../sheets.jsx'
import { fmtNum, fmtDate, weekStartOf } from '../../../../lib/i18n/format.js'
import { t, getLang, baseLang } from '../../../../lib/i18n/i18n.js'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { weeklyWeights } from '../../../../lib/history/bodyweight.js'
import { tappable } from '../../../../lib/hooks/use-sheet-keyboard.js'
import Icon from '../../../../components/ui/Icon.jsx'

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

const INITIAL_ROWS = 3

export default function WeightTrendCard({ S, nav: navProp }) {
  const navigate = useNavigate()
  const nav = navProp || navigate
  const [all, setAll] = useState(false)
  const isFa = baseLang(getLang()) === 'fa'
  const list = S?.bodyweight || []
  const hasData = list.length > 0
  const unit = S?.unit || 'kg'

  // Latest and Previous entries
  const latest = hasData ? list[list.length - 1] : null
  const prev = list.length > 1 ? list[list.length - 2] : null
  const deltaLast = latest && prev ? Math.round((latest.w - prev.w) * 10) / 10 : null

  // Total delta from beginning
  const first = hasData ? list[0] : null
  const totalDelta = latest && first && list.length > 1 ? Math.round((latest.w - first.w) * 10) / 10 : null

  // Distance to goal
  const targetW = S?.targetW ? Number(S.targetW) : null
  const goalDelta = targetW && latest ? Math.round((latest.w - targetW) * 10) / 10 : null

  // Weekly calculations
  const ws = weekStartOf(S)
  const weeks = useMemo(() => weeklyWeights(list, ws), [list, ws])
  const latestWeekAvg = weeks.length > 0 ? Math.round(weeks[0].avg * 10) / 10 : null
  const prevWeekAvg = weeks.length > 1 ? Math.round(weeks[1].avg * 10) / 10 : null
  const weekDelta = latestWeekAvg != null && prevWeekAvg != null ? Math.round((latestWeekAvg - prevWeekAvg) * 10) / 10 : null

  // Reverse list for recent records
  const recentEntries = useMemo(() => {
    return [...list].sort((a, b) => (a.d < b.d ? 1 : a.d > b.d ? -1 : 0))
  }, [list])

  const shownEntries = all ? recentEntries.slice(0, 10) : recentEntries.slice(0, INITIAL_ROWS)

  const [selectedIdx, setSelectedIdx] = useState(null)

  // SVG Trend Sparkline & Visual Trajectory (works even for 1 weigh-in!)
  const sparkPoints = useMemo(() => {
    if (!list.length) return null

    const width = 290
    const height = 80

    // Case A: Multiple weigh-ins
    if (list.length >= 2) {
      const pts = list.slice(-14).map((b, i) => ({
        d: b.d,
        w: Number(b.w),
        idx: i
      }))
      const weights = pts.map(p => p.w)
      if (targetW) weights.push(targetW)
      const minW = Math.min(...weights)
      const maxW = Math.max(...weights)
      const span = maxW - minW || 1
      const padMin = minW - span * 0.15
      const padMax = maxW + span * 0.15
      const range = padMax - padMin

      const coords = pts.map((p, i) => {
        const x = 16 + (i / (pts.length - 1)) * (width - 32)
        const y = height - 16 - ((p.w - padMin) / range) * (height - 30)
        return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, w: p.w, d: p.d, idx: i }
      })

      const smoothPath = coordsToSmoothPath(coords)
      const areaPath = coords.length > 0
        ? `${smoothPath} L ${coords[coords.length - 1].x},${height} L ${coords[0].x},${height} Z`
        : ''

      // Target reference line Y
      let targetY = null
      if (targetW && targetW >= padMin && targetW <= padMax) {
        targetY = height - 16 - ((targetW - padMin) / range) * (height - 30)
      }

      return { isSingle: false, coords, smoothPath, areaPath, minW, maxW, targetY, width, height }
    }

    // Case B: Exactly 1 weigh-in -> Connect to target weight or baseline
    const curW = Number(list[0].w)
    const goalW = targetW || (curW > 80 ? curW - 5 : curW + 3)
    const minW = Math.min(curW, goalW)
    const maxW = Math.max(curW, goalW)
    const span = maxW - minW || 2
    const padMin = minW - span * 0.25
    const padMax = maxW + span * 0.25
    const range = padMax - padMin

    const y1 = height - 16 - ((curW - padMin) / range) * (height - 30)
    const y2 = height - 16 - ((goalW - padMin) / range) * (height - 30)

    const coords = [
      { x: 25, y: Math.round(y1 * 10) / 10, w: curW, d: list[0].d, idx: 0, isCurrent: true },
      { x: width - 25, y: Math.round(y2 * 10) / 10, w: goalW, d: null, idx: 1, isTarget: true }
    ]

    const smoothPath = coordsToSmoothPath(coords)
    const areaPath = `${smoothPath} L ${coords[1].x},${height} L ${coords[0].x},${height} Z`

    return {
      isSingle: true,
      coords,
      smoothPath,
      areaPath,
      minW,
      maxW,
      targetY: targetW ? y2 : null,
      width,
      height
    }
  }, [list, targetW])

  if (!hasData) {
    return (
      <div className="card card-energy card-spec" {...tappable(() => bwSheet())} style={{ cursor: 'pointer' }}>
        <div className="card-spec-header">
          <div className="card-spec-header-right">
            <span className="card-icon-squircle peach">
              <Icon name="scale" />
            </span>
            <div>
              <h2 className="card-spec-title" style={{ margin: 0 }}>
                {isFa ? 'روند و تغییرات وزن بدن' : t('Body weight')}
              </h2>
              <div className="card-spec-sub">
                {isFa ? 'پایش پیوسته وزن و نوسانات شاخص ترکیب بدن' : t('Track weight changes, weekly averages, and goal progress')}
              </div>
            </div>
          </div>
          <button
            className="card-circle-open-btn"
            onClick={e => { e.stopPropagation(); bwSheet() }}
            aria-label={t('Log body weight')}
            type="button"
          >
            <span className="sr-only">{t('Log body weight')}</span>
            <Icon name="plus" />
          </button>
        </div>

        <div className="card-spec-empty">
          <div className="card-spec-empty-icon peach">
            <Icon name="scale" />
          </div>
          <div className="card-spec-empty-title">
            {isFa ? 'هنوز وزنی ثبت نشده است' : t('No weigh-ins yet')}
          </div>
          <div className="card-spec-empty-sub">
            {isFa
              ? 'با ثبت وزن روزانه یا هفتگی، نمودار روند، میانگین متحرک و وضعیت هدف بدنی شما پایش می‌شود.'
              : t('Log your weight to start the curve, track weekly averages, and reach your target.')}
          </div>
          <button
            type="button"
            className="card-spec-empty-btn"
            onClick={e => { e.stopPropagation(); bwSheet() }}
          >
            <Icon name="plus" />
            <span>{isFa ? 'ثبت اولین وزن‌کشی' : t('Log body weight')}</span>
          </button>
        </div>
      </div>
    )
  }

  return (
    <div
      className="card card-energy card-spec"
      {...tappable(() => nav('/weight-trend'))}
      style={{ cursor: 'pointer' }}
    >
      {/* Header */}
      <div className="card-spec-header">
        <div className="card-spec-header-right">
          <span className="card-icon-squircle peach">
            <Icon name="scale" />
          </span>
          <div>
            <h2 className="card-spec-title" style={{ margin: 0 }}>
              {isFa ? 'روند و تغییرات وزن بدن' : t('Body weight')}
            </h2>
            <div className="card-spec-sub">
              {isFa ? 'پایش پیوسته وزن و نوسانات شاخص ترکیب بدن' : t('Track weight changes, weekly averages, and goal progress')}
            </div>
          </div>
        </div>
        <button
          className="card-circle-open-btn"
          onClick={e => { e.stopPropagation(); nav('/weight-trend') }}
          aria-label={t('All weigh-ins')}
          type="button"
          title={isFa ? 'مشاهده صفحه تفصیلی روند وزن' : t('All weigh-ins')}
        >
          <span className="sr-only">{t('All weigh-ins')}</span>
          <Icon name="chevronRight" />
        </button>
      </div>

      {/* Metric Row */}
      <div className="card-spec-metric-row">
        <div className="card-spec-metric-val" style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
          <span className="card-spec-num" style={{ fontSize: 26, fontWeight: 800 }}>
            {latest ? (isFa ? toPersianDigits(fmtNum(latest.w)) : fmtNum(latest.w)) : '–'}
          </span>
          <span className="card-spec-unit" style={{ fontSize: 13, color: 'var(--label-3)' }}>
            {unit}
          </span>
        </div>

        {deltaLast != null && (
          <div
            className={`card-spec-badge ${deltaLast === 0 ? 'gray' : deltaLast > 0 ? 'orange' : 'green'}`}
          >
            <span className="card-spec-dot" />
            <span>
              <span dir="ltr">{deltaLast > 0 ? '+' : ''}{isFa ? toPersianDigits(fmtNum(deltaLast)) : fmtNum(deltaLast)}</span> {unit}
            </span>
          </div>
        )}

        {targetW && (
          <div
            className="card-spec-badge blue"
            onClick={e => { e.stopPropagation(); goalSheet() }}
            role="button"
            tabIndex={0}
            title={isFa ? 'تغییر وزن هدف' : t('Goal')}
          >
            <Icon name="target" style={{ fontSize: 11 }} />
            <span>
              {isFa ? `هدف: ${toPersianDigits(fmtNum(targetW))}` : `${t('Goal')}: ${fmtNum(targetW)}`}
            </span>
          </div>
        )}
      </div>

      {/* Contextual Description */}
      <div className="card-spec-metric-desc">
        {targetW != null && goalDelta != null ? (
          isFa ? (
            goalDelta === 0
              ? 'وزن هدف شما کاملاً محقق شده است!'
              : goalDelta > 0
              ? `${toPersianDigits(fmtNum(goalDelta))} ${unit} تا رسیدن به وزن هدف کاهش دهید.`
              : `${toPersianDigits(fmtNum(Math.abs(goalDelta)))} ${unit} تا وزن هدف افزایش دهید.`
          ) : (
            goalDelta === 0
              ? 'Target weight achieved!'
              : `${fmtNum(Math.abs(goalDelta))} ${unit} ${goalDelta > 0 ? 'above' : 'below'} target weight.`
          )
        ) : (
          isFa
            ? `${toPersianDigits(list.length)} وزن‌کشی ثبت‌شده · برای پایش بهتر هدف وزن خود را تعیین کنید.`
            : `${list.length} weigh-ins logged. Tap to set your target goal.`
        )}
      </div>

      {/* Sparkline Area Chart */}
      {sparkPoints && (
        <div className="card-spec-chart card-weight-chart" style={{ padding: '10px 14px 12px', position: 'relative' }}>
          <div className="flex items-center justify-between text-[11px] font-bold text-[var(--label-2)] mb-2">
            <span>{sparkPoints.isSingle ? (isFa ? 'مسیر رسیدن به هدف' : t('Target trajectory')) : (isFa ? 'روند نوسانات وزنی' : t('Weight trend'))}</span>
            {targetW && (
              <span className="text-blue-500 font-semibold flex items-center gap-1">
                <span className="w-2 h-0.5 bg-blue-500 inline-block border-t border-dashed" />
                {isFa ? `هدف: ${toPersianDigits(fmtNum(targetW))} ${unit}` : `Target: ${fmtNum(targetW)} ${unit}`}
              </span>
            )}
          </div>

          <div className="relative w-full">
            <svg viewBox={`0 0 ${sparkPoints.width} ${sparkPoints.height}`} className="w-full h-[85px] overflow-visible block">
              <defs>
                <linearGradient id="weightAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f97316" stopOpacity="0.32" />
                  <stop offset="100%" stopColor="#f97316" stopOpacity="0.0" />
                </linearGradient>
                <linearGradient id="targetGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#f97316" />
                  <stop offset="100%" stopColor="#3b82f6" />
                </linearGradient>
              </defs>

              {/* Target line */}
              {sparkPoints.targetY != null && (
                <line
                  x1="12"
                  y1={sparkPoints.targetY}
                  x2={sparkPoints.width - 12}
                  y2={sparkPoints.targetY}
                  stroke="#3b82f6"
                  strokeWidth="1.5"
                  strokeDasharray="4 3"
                  opacity="0.75"
                />
              )}

              {/* Area fill */}
              {sparkPoints.areaPath && (
                <motion.path
                  d={sparkPoints.areaPath}
                  fill="url(#weightAreaGrad)"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.6 }}
                />
              )}

              {/* Trend line */}
              {sparkPoints.smoothPath && (
                <motion.path
                  d={sparkPoints.smoothPath}
                  fill="none"
                  stroke={sparkPoints.isSingle ? 'url(#targetGrad)' : '#f97316'}
                  strokeWidth="2.5"
                  strokeDasharray={sparkPoints.isSingle ? '5 3' : 'none'}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                />
              )}

              {/* Data Points */}
              {sparkPoints.coords.map((c, i) => {
                const isSelected = selectedIdx === i
                const isLast = i === sparkPoints.coords.length - 1
                const isTarget = c.isTarget

                return (
                  <g
                    key={i}
                    onClick={e => {
                      e.stopPropagation()
                      setSelectedIdx(selectedIdx === i ? null : i)
                    }}
                    className="cursor-pointer"
                  >
                    <motion.circle
                      cx={c.x}
                      cy={c.y}
                      r={isSelected ? 6 : isLast || isTarget ? 5 : 3.5}
                      fill={isTarget ? '#3b82f6' : isLast ? '#f97316' : 'var(--surface)'}
                      stroke={isTarget ? '#3b82f6' : '#f97316'}
                      strokeWidth={isSelected ? 3 : 2}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.15 + i * 0.04, type: 'spring', stiffness: 350, damping: 20 }}
                      className="transition-all"
                    />
                    {/* Tooltip on selected or single point */}
                    {(isSelected || sparkPoints.isSingle) && (
                      <g>
                        <rect
                          x={Math.max(4, Math.min(sparkPoints.width - 64, c.x - 30))}
                          y={Math.max(2, c.y - 24)}
                          width="60"
                          height="18"
                          rx="6"
                          fill="var(--label-1)"
                          opacity="0.9"
                        />
                        <text
                          x={Math.max(34, Math.min(sparkPoints.width - 34, c.x))}
                          y={Math.max(14, c.y - 11)}
                          textAnchor="middle"
                          fill="var(--bg)"
                          fontSize="9.5"
                          fontWeight="bold"
                        >
                          {isFa ? toPersianDigits(fmtNum(c.w)) : fmtNum(c.w)} {unit}
                        </text>
                      </g>
                    )}
                  </g>
                )
              })}
            </svg>
          </div>

          {/* Mini Summary Stats Row */}
          <div className="grid grid-cols-3 gap-2 pt-2.5 mt-2 border-t border-[var(--sep)] text-center">
            <div>
              <div className="text-[10px] text-[var(--label-3)] font-semibold">
                {isFa ? 'میانگین ۷ روزه' : t('7-day avg')}
              </div>
              <div className="text-xs font-bold text-[var(--label-1)] mt-0.5">
                {latestWeekAvg ? (isFa ? toPersianDigits(fmtNum(latestWeekAvg)) : fmtNum(latestWeekAvg)) : (latest ? (isFa ? toPersianDigits(fmtNum(latest.w)) : fmtNum(latest.w)) : '–')} {unit}
              </div>
            </div>
            <div>
              <div className="text-[10px] text-[var(--label-3)] font-semibold">
                {isFa ? 'تغییرات هفته' : t('Weekly change')}
              </div>
              <div
                className="text-xs font-bold mt-0.5"
                style={{
                  color: weekDelta == null ? 'var(--label-1)' : weekDelta > 0 ? 'var(--orange)' : 'var(--green)'
                }}
              >
                {weekDelta != null ? (
                  <span dir="ltr">
                    {weekDelta > 0 ? '+' : ''}{isFa ? toPersianDigits(fmtNum(weekDelta)) : fmtNum(weekDelta)} {unit}
                  </span>
                ) : (isFa ? 'ثبت اولیه' : '–')}
              </div>
            </div>
            <div>
              <div className="text-[10px] text-[var(--label-3)] font-semibold">
                {targetW ? (isFa ? 'مانده تا هدف' : t('To goal')) : (isFa ? 'تغییر کل دوره' : t('Total change'))}
              </div>
              <div
                className="text-xs font-bold mt-0.5"
                style={{
                  color: goalDelta != null ? (goalDelta > 0 ? 'var(--orange)' : 'var(--green)') : 'var(--label-1)'
                }}
              >
                {goalDelta != null ? (
                  <span dir="ltr">
                    {goalDelta > 0 ? '-' : '+'}{isFa ? toPersianDigits(fmtNum(Math.abs(goalDelta))) : fmtNum(Math.abs(goalDelta))} {unit}
                  </span>
                ) : totalDelta != null ? (
                  <span dir="ltr">
                    {totalDelta > 0 ? '+' : ''}{isFa ? toPersianDigits(fmtNum(totalDelta)) : fmtNum(totalDelta)} {unit}
                  </span>
                ) : (isFa ? '–' : '–')}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Collapsible Recent Weigh-ins List */}
      <div
        className="card-spec-chart"
        style={{ padding: '8px 12px', margin: '4px 0' }}
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between text-xs font-bold text-[var(--label-2)] pb-1.5 mb-1 border-b border-[var(--sep)]">
          <span>{isFa ? 'ثبت‌های اخیر وزن‌کشی' : t('Recent weigh-ins')}</span>
          <span className="text-[11px] font-normal text-[var(--label-3)]">
            {isFa ? `${toPersianDigits(list.length)} مورد` : `${list.length} entries`}
          </span>
        </div>

        <div className="flex flex-col divide-y divide-[var(--sep)]">
          {shownEntries.map((b, i) => {
            const entryDelta = i < shownEntries.length - 1
              ? Math.round((b.w - shownEntries[i + 1].w) * 10) / 10
              : null
            return (
              <div key={b.d + i} className="flex items-center justify-between py-2 text-xs">
                <span className="text-[var(--label-3)]">{fmtDate(b.d, true)}</span>
                <div className="flex items-center gap-2">
                  {entryDelta != null && entryDelta !== 0 && (
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                        entryDelta > 0
                          ? 'bg-amber-500/10 text-amber-500'
                          : 'bg-emerald-500/10 text-emerald-500'
                      }`}
                    >
                      {entryDelta > 0 ? '+' : ''}{isFa ? toPersianDigits(fmtNum(entryDelta)) : fmtNum(entryDelta)}
                    </span>
                  )}
                  <span className="font-bold text-[var(--label-1)]">
                    {isFa ? toPersianDigits(fmtNum(b.w)) : fmtNum(b.w)} <span className="text-[10px] font-normal text-[var(--label-3)]">{unit}</span>
                  </span>
                </div>
              </div>
            )
          })}
        </div>

        {recentEntries.length > INITIAL_ROWS && (
          <div className="text-center pt-2 mt-1">
            <button
              type="button"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)] hover:opacity-80 transition-opacity bg-transparent border-0 cursor-pointer p-1"
              onClick={e => {
                e.stopPropagation()
                setAll(v => !v)
              }}
            >
              <span>
                {all
                  ? (isFa ? 'نمایش کمتر' : t('Show less'))
                  : (isFa ? `نمایش همه (${toPersianDigits(recentEntries.length)} ثبت)` : t('Show all ({0})', recentEntries.length))}
              </span>
              <Icon name={all ? 'chevronUp' : 'chevronDown'} style={{ fontSize: 13 }} />
            </button>
          </div>
        )}
      </div>

      {/* Bottom AI Biometrics Coaching Insight */}
      <div className="card-spec-insight">
        <Icon name="sparkles" />
        <span>
          {isFa
            ? 'وزن روزانه تحت تأثیر نوسانات آب، سدیم و گلیکوژن تغییر می‌کند؛ شاخص قابل اعتماد پیشرفت، میانگین متحرک هفتگی در شرایط ناشتای صبحگاهی است.'
            : t('Daily weight fluctuates with water and glycogen. Look at your 7-day weekly moving average under fasted morning conditions.')}
        </span>
      </div>
    </div>
  )
}
