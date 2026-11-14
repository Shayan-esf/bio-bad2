import { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { Segmented } from '@shared/ui/controls.jsx'
import WeightInteractiveLineChart from './WeightInteractiveLineChart.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { fmtNum } from '@shared/lib/i18n/format.js'
import { weightDeltaTone, DELTA_TONE_CLASS } from '../../lib/delta-tone.js'

export default function WeightChartSection({
  chartPoints,
  targetW,
  range,
  setRange,
  displayUnit,
  isFa,
  goalProgressPct,
}) {
  const [showMa7, setShowMa7] = useState(true)
  const [showGoal, setShowGoal] = useState(true)
  const [isChangingRange, setIsChangingRange] = useState(false)

  // Handle smooth timeframe range switch with shimmer skeleton
  const handleRangeChange = newRange => {
    const r = Number(newRange)
    if (r === range) return
    setIsChangingRange(true)
    setRange(r)
    setTimeout(() => {
      setIsChangingRange(false)
    }, 220)
  }

  // Quick stats derived from visible chart points
  const stats = useMemo(() => {
    if (!chartPoints || chartPoints.length === 0) return null
    const ys = chartPoints.map(p => p.y)
    const min = Math.min(...ys)
    const max = Math.max(...ys)
    const avg = Math.round((ys.reduce((acc, v) => acc + v, 0) / ys.length) * 10) / 10
    const delta =
      chartPoints.length > 1
        ? Math.round((chartPoints[chartPoints.length - 1].y - chartPoints[0].y) * 10) / 10
        : null
    return { min, max, avg, delta }
  }, [chartPoints])

  const deltaTone = weightDeltaTone(
    stats?.delta,
    targetW,
    chartPoints?.length ? chartPoints[chartPoints.length - 1].y : null
  )
  const faNum = v => (isFa ? toPersianDigits(fmtNum(v)) : fmtNum(v))

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.1 }}
      className="card card-energy mb-4 text-start"
      aria-label={isFa ? 'منحنی روند وزن' : 'Weight trend curve'}
    >
      {/* Chart Header Controls */}
      <div className="flex flex-col gap-3 mb-3.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-[15px] font-black m-0 text-[var(--label)]">
                {isFa ? 'منحنی و روند نوسانات وزنی' : 'Weight Trend Curve'}
              </h2>
              {goalProgressPct != null && (
                <span className="text-[10px] font-black px-2 py-0.5 rounded-full whitespace-nowrap bg-[var(--status-good-bg)] text-[var(--status-good-text)]">
                  {isFa ? `${toPersianDigits(goalProgressPct)}٪ تحقق هدف` : `${goalProgressPct}% achieved`}
                </span>
              )}
            </div>
            <p className="text-[11px] text-[var(--label-3)] font-medium m-0 mt-1">
              {isFa
                ? 'اسکرابر لمسی + میانگین متحرک ۷ روزه'
                : 'Touch scrubber & 7-day rolling trend'}
            </p>
          </div>
        </div>

        {/* Timeframe Range Segmented Control */}
        <Segmented
          className="w-full"
          options={[
            { value: 90, label: isFa ? '۹۰ روز' : '90d' },
            { value: 180, label: isFa ? '۶ ماه' : '6m' },
            { value: 365, label: isFa ? '۱ سال' : '1y' },
          ]}
          value={range}
          onChange={handleRangeChange}
        />
      </div>

      {/* Quick Summary Stats Bar */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3.5">
          <div className="p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)]">
            <span className="block text-[10px] font-bold text-[var(--label-3)] mb-1">
              {isFa ? 'میانگین دوره' : 'Period Avg'}
            </span>
            <div className="flex items-baseline gap-1">
              <span className="text-[15px] font-black text-[var(--label)] leading-none tabular-nums">
                {faNum(stats.avg)}
              </span>
              <span className="text-[10px] font-bold text-[var(--label-3)]">{displayUnit}</span>
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)]">
            <span className="block text-[10px] font-bold text-[var(--label-3)] mb-1">
              {isFa ? 'کمترین وزن' : 'Lowest'}
            </span>
            <div className="flex items-baseline gap-1">
              <span className="text-[15px] font-black text-[var(--label)] leading-none tabular-nums">
                {faNum(stats.min)}
              </span>
              <span className="text-[10px] font-bold text-[var(--label-3)]">{displayUnit}</span>
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)]">
            <span className="block text-[10px] font-bold text-[var(--label-3)] mb-1">
              {isFa ? 'بیشترین وزن' : 'Highest'}
            </span>
            <div className="flex items-baseline gap-1">
              <span className="text-[15px] font-black text-[var(--label)] leading-none tabular-nums">
                {faNum(stats.max)}
              </span>
              <span className="text-[10px] font-bold text-[var(--label-3)]">{displayUnit}</span>
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)]">
            <span className="block text-[10px] font-bold text-[var(--label-3)] mb-1">
              {isFa ? 'تغییر کل بازه' : 'Period Change'}
            </span>
            <div className="flex items-baseline gap-1">
              <span
                className={`text-[15px] font-black leading-none tabular-nums px-1.5 py-0.5 rounded-md ${
                  stats.delta == null ? 'text-[var(--label-3)]' : DELTA_TONE_CLASS[deltaTone]
                }`}
                dir="ltr"
              >
                {stats.delta != null ? `${stats.delta > 0 ? '+' : ''}${faNum(stats.delta)}` : '—'}
              </span>
              <span className="text-[10px] font-bold text-[var(--label-3)]">{displayUnit}</span>
            </div>
          </div>
        </div>
      )}

      {/* Chart Canvas with Smooth Re-mount Transition & Skeleton */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`chart_${range}_${chartPoints.length}_${isChangingRange}`}
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="w-full h-[260px]"
        >
          <WeightInteractiveLineChart
            points={chartPoints}
            targetW={targetW}
            displayUnit={displayUnit}
            isFa={isFa}
            h={260}
            showMa7={showMa7}
            showGoal={showGoal}
            isLoading={isChangingRange}
            color="#F97316"
            maColor="#10B981"
          />
        </motion.div>
      </AnimatePresence>

      {/* Interactive Legend & Series Toggles Footer */}
      <div className="flex items-center justify-between text-xs text-[var(--label-3)] mt-3 pt-3 border-t border-[var(--sep)] gap-2 flex-wrap">
        <div className="flex items-center gap-1.5 flex-wrap">
          {/* Recorded Weight Indicator */}
          <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-[var(--surface-2)] text-[10.5px] font-bold text-[var(--label-2)] border border-[var(--sep)]">
            <span className="w-2 h-2 rounded-full bg-[#F97316]" />
            <span>{isFa ? 'وزن ثبت‌شده' : 'Recorded'}</span>
          </div>

          {/* 7-Day Moving Average Toggle Chip */}
          {chartPoints.length >= 4 && (
            <button
              type="button"
              onClick={() => setShowMa7(v => !v)}
              aria-pressed={showMa7}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[10.5px] font-bold border transition-all cursor-pointer ${
                showMa7
                  ? 'bg-[var(--status-good-bg)] text-[var(--status-good-text)] border-transparent'
                  : 'bg-[var(--surface-2)] text-[var(--label-3)] border-[var(--sep)] opacity-70 hover:opacity-100'
              }`}
            >
              <span
                className={`w-2.5 h-[3px] rounded-full ${showMa7 ? 'bg-[#10B981]' : 'bg-[var(--label-3)]'}`}
              />
              <span>{isFa ? 'میانگین ۷ روزه' : '7D Avg'}</span>
            </button>
          )}

          {/* Target Line Toggle Chip */}
          {targetW != null && (
            <button
              type="button"
              onClick={() => setShowGoal(v => !v)}
              aria-pressed={showGoal}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[10.5px] font-bold border transition-all cursor-pointer ${
                showGoal
                  ? 'bg-[rgba(21,93,252,0.1)] text-[var(--brand-blue)] border-transparent'
                  : 'bg-[var(--surface-2)] text-[var(--label-3)] border-[var(--sep)] opacity-70 hover:opacity-100'
              }`}
            >
              <span
                className={`w-2.5 h-[3px] rounded-full ${showGoal ? 'bg-[var(--brand-blue)]' : 'bg-[var(--label-3)]'}`}
              />
              <span>{isFa ? 'وزن هدف' : 'Target'}</span>
            </button>
          )}
        </div>

        {/* Total Points Badge */}
        <div className="text-[10.5px] font-bold text-[var(--label-3)] px-2.5 py-1.5 rounded-full bg-[var(--surface-2)] border border-[var(--sep)] tabular-nums whitespace-nowrap">
          {isFa
            ? `${toPersianDigits(chartPoints.length)} رکورد`
            : `${chartPoints.length} points`}
        </div>
      </div>
    </motion.section>
  )
}
