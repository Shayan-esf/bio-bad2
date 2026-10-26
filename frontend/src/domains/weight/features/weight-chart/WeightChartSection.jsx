import { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { Segmented } from '../../../../components/ui/controls.jsx'
import WeightInteractiveLineChart from './WeightInteractiveLineChart.jsx'
import Icon from '../../../../components/ui/Icon.jsx'
import { fmtNum } from '../../../../lib/i18n/format.js'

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

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.1 }}
      className="p-4 sm:p-5 rounded-3xl bg-[var(--surface-card)] border border-[var(--sep)] shadow-xs mb-5 text-start overflow-hidden relative"
    >
      {/* Chart Header Controls */}
      <div className="flex items-center justify-between gap-3 mb-3 flex-wrap">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-black m-0 text-[var(--label)]">
              {isFa ? 'منحنی و روند نوسانات وزنی' : 'Weight Trend Curve'}
            </h2>
            {goalProgressPct != null && (
              <span className="text-[10.5px] font-black px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25">
                {isFa ? `${toPersianDigits(goalProgressPct)}٪ تحقق هدف` : `${goalProgressPct}% achieved`}
              </span>
            )}
          </div>
          <p className="text-xs text-[var(--label-2)] m-0 mt-0.5">
            {isFa
              ? 'پایش پیوسته وزن روزانه با اسکرابر لمسی و خط میانگین متحرک ۷ روزه'
              : 'Daily weigh-ins tracking with touch scrubber & 7-day rolling trend'}
          </p>
        </div>

        {/* Timeframe Range Segmented Control */}
        <div className="flex items-center gap-1.5">
          <Segmented
            options={[
              { value: 30, label: isFa ? '۳۰ روز' : '30d' },
              { value: 90, label: isFa ? '۹۰ روز' : '90d' },
              { value: 180, label: isFa ? '۶ ماه' : '6m' },
              { value: 365, label: isFa ? '۱ سال' : '1y' },
              { value: 9999, label: isFa ? 'همه' : 'All' },
            ]}
            value={range}
            onChange={handleRangeChange}
            size="sm"
          />
        </div>
      </div>

      {/* Quick Summary Stats Bar */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-2.5 mb-3.5 pt-1">
          {/* Average */}
          <div className="p-2.5 sm:p-3 rounded-2xl bg-[var(--surface-2)]/50 border border-[var(--sep)]/60 flex flex-col justify-between">
            <span className="text-[10.5px] font-bold text-[var(--label-3)] mb-1">
              {isFa ? 'میانگین دوره' : 'Period Avg'}
            </span>
            <div className="flex items-baseline gap-1">
              <span className="text-[15px] sm:text-[16px] font-black font-mono text-[var(--label)] leading-none">
                {isFa ? toPersianDigits(fmtNum(stats.avg)) : fmtNum(stats.avg)}
              </span>
              <span className="text-[10.5px] font-bold text-[var(--label-3)]">{displayUnit}</span>
            </div>
          </div>

          {/* Min */}
          <div className="p-2.5 sm:p-3 rounded-2xl bg-[var(--surface-2)]/50 border border-[var(--sep)]/60 flex flex-col justify-between">
            <span className="text-[10.5px] font-bold text-[var(--label-3)] mb-1">
              {isFa ? 'کمترین وزن' : 'Lowest'}
            </span>
            <div className="flex items-baseline gap-1">
              <span className="text-[15px] sm:text-[16px] font-black font-mono text-emerald-600 dark:text-emerald-400 leading-none">
                {isFa ? toPersianDigits(fmtNum(stats.min)) : fmtNum(stats.min)}
              </span>
              <span className="text-[10.5px] font-bold text-[var(--label-3)]">{displayUnit}</span>
            </div>
          </div>

          {/* Max */}
          <div className="p-2.5 sm:p-3 rounded-2xl bg-[var(--surface-2)]/50 border border-[var(--sep)]/60 flex flex-col justify-between">
            <span className="text-[10.5px] font-bold text-[var(--label-3)] mb-1">
              {isFa ? 'بیشترین وزن' : 'Highest'}
            </span>
            <div className="flex items-baseline gap-1">
              <span className="text-[15px] sm:text-[16px] font-black font-mono text-[var(--label)] leading-none">
                {isFa ? toPersianDigits(fmtNum(stats.max)) : fmtNum(stats.max)}
              </span>
              <span className="text-[10.5px] font-bold text-[var(--label-3)]">{displayUnit}</span>
            </div>
          </div>

          {/* Period Delta */}
          <div className="p-2.5 sm:p-3 rounded-2xl bg-[var(--surface-2)]/50 border border-[var(--sep)]/60 flex flex-col justify-between">
            <span className="text-[10.5px] font-bold text-[var(--label-3)] mb-1">
              {isFa ? 'تغییر کل بازه' : 'Period Change'}
            </span>
            <div className="flex items-baseline gap-1">
              <span
                className={`text-[15px] sm:text-[16px] font-black font-mono leading-none ${
                  stats.delta == null
                    ? 'text-[var(--label-3)]'
                    : stats.delta < 0
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : stats.delta > 0
                        ? 'text-rose-500'
                        : 'text-[var(--label-2)]'
                }`}
              >
                {stats.delta != null
                  ? `${stats.delta > 0 ? '+' : ''}${isFa ? toPersianDigits(fmtNum(stats.delta)) : fmtNum(stats.delta)}`
                  : '—'}
              </span>
              <span className="text-[10.5px] font-bold text-[var(--label-3)]">{displayUnit}</span>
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
          className="w-full h-64 sm:h-72"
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
            color="var(--accent)"
            maColor="#8B5CF6"
          />
        </motion.div>
      </AnimatePresence>

      {/* Interactive Legend & Series Toggles Footer */}
      <div className="flex items-center justify-between text-xs text-[var(--label-3)] mt-3 pt-3 border-t border-[var(--sep)] gap-2 flex-wrap">
        <div className="flex items-center gap-2 flex-wrap">
          {/* Recorded Weight Indicator */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[var(--surface-2)]/60 text-[11px] font-bold text-[var(--label-2)] border border-[var(--sep)]/50">
            <span className="w-2 h-2 rounded-full bg-[var(--accent)]" />
            <span>{isFa ? 'وزن ثبت‌شده' : 'Recorded'}</span>
          </div>

          {/* 7-Day Moving Average Toggle Chip */}
          {chartPoints.length >= 4 && (
            <button
              type="button"
              onClick={() => setShowMa7(v => !v)}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-bold border transition-all cursor-pointer ${
                showMa7
                  ? 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/30 shadow-2xs'
                  : 'bg-[var(--surface-2)]/40 text-[var(--label-3)] border-[var(--sep)]/50 opacity-60 hover:opacity-100'
              }`}
            >
              <span
                className={`w-2.5 h-1 rounded-full ${
                  showMa7 ? 'bg-purple-500' : 'bg-[var(--label-3)]'
                }`}
              />
              <span>{isFa ? 'میانگین ۷ روزه' : '7D Avg'}</span>
              <span className="text-[9px] opacity-75">{showMa7 ? '✓' : ''}</span>
            </button>
          )}

          {/* Target Line Toggle Chip */}
          {targetW != null && (
            <button
              type="button"
              onClick={() => setShowGoal(v => !v)}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-bold border transition-all cursor-pointer ${
                showGoal
                  ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30 shadow-2xs'
                  : 'bg-[var(--surface-2)]/40 text-[var(--label-3)] border-[var(--sep)]/50 opacity-60 hover:opacity-100'
              }`}
            >
              <span
                className={`w-2.5 h-1 rounded-full ${
                  showGoal ? 'bg-amber-500' : 'bg-[var(--label-3)]'
                }`}
              />
              <span>{isFa ? 'وزن هدف' : 'Target'}</span>
              <span className="text-[9px] opacity-75">{showGoal ? '✓' : ''}</span>
            </button>
          )}
        </div>

        {/* Total Points Badge */}
        <div className="text-[11px] font-mono font-bold text-[var(--label-3)] px-2.5 py-1 rounded-xl bg-[var(--surface-2)]/60 border border-[var(--sep)]/50">
          {isFa
            ? `${toPersianDigits(chartPoints.length)} رکورد`
            : `${chartPoints.length} points`}
        </div>
      </div>
    </motion.div>
  )
}
