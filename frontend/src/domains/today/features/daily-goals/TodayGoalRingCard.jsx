import React, { useMemo } from 'react'
import { motion } from 'framer-motion'
import { useStore } from '../../../../store/core/useStore.js'
import { todayISO, fmtNum } from '../../../../lib/i18n/format.js'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { calculateGoalProgress, calculateDailyHabitsProgress } from '../../../../lib/goals/goals-model.js'
import { goalSheet } from '../../../../sheets.jsx'
import Icon from '../../../../components/ui/Icon.jsx'
import CardIcon from '../../../../components/ui/CardIcon.jsx'

export default function TodayGoalRingCard() {
  const S = useStore(s => s.S)
  const today = todayISO()

  const macroProgress = useMemo(() => calculateGoalProgress(S), [S])
  const dailyProgress = useMemo(() => calculateDailyHabitsProgress(S, today), [S, today])

  const { totalScorePct, doneCount, totalCount, pillars } = dailyProgress
  const { hasGoal, progressPct, targetW, curW, deltaToTarget, activeMilestone, isLoss, reached } = macroProgress

  // SVG circular ring geometry
  const radius = 38
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (totalScorePct / 100) * circumference

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="relative overflow-hidden rounded-3xl p-4 sm:p-5 bg-[var(--surface-1)] border border-amber-500/20 dark:border-amber-400/20 shadow-xs mb-4"
      dir="rtl"
    >
      {/* Background Soft Glow */}
      <div className="absolute top-0 right-0 w-44 h-44 bg-gradient-to-br from-amber-500/15 via-orange-500/10 to-transparent rounded-full blur-2xl pointer-events-none -mr-16 -mt-16" />

      {/* Top Header Row */}
      <div className="flex items-center justify-between gap-3 mb-3.5 relative z-10">
        <div className="flex items-center gap-2.5 min-w-0">
          <CardIcon name="trophy" tone="amber" size="sm" />
          <div className="min-w-0">
            <h3 className="text-xs sm:text-sm font-black text-[var(--label)] leading-snug truncate">
              هدف‌گذاری و تعهد روزانه
            </h3>
            <p className="text-[11px] font-medium text-[var(--label-2)] mt-0.5 leading-tight truncate">
              {doneCount === totalCount
                ? 'عالی! تمام اهداف فرآیندی امروز کامل شدند 🎉'
                : `${toPersianDigits(doneCount)} از ${toPersianDigits(totalCount)} عادت امروز تیک خورده`}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => goalSheet()}
          className="h-7 px-2.5 rounded-xl text-[11px] font-bold text-amber-700 dark:text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/25 transition-all flex items-center gap-1.5 shrink-0 active:scale-95 cursor-pointer"
          aria-label="تنظیم هدف"
        >
          <Icon name="edit" size={11} />
          <span>تنظیم هدف</span>
        </button>
      </div>

      {/* Main Content: Ring + Habit Badges */}
      <div className="flex flex-col sm:flex-row items-center gap-3.5 sm:gap-4 p-3 rounded-2xl bg-[var(--surface-sunken)]/60 dark:bg-[var(--surface-2)]/40 border border-black/5 dark:border-white/5 relative z-10">
        {/* Progress Ring & Summary */}
        <div className="flex items-center gap-3 shrink-0 self-center sm:self-auto">
          <div
            className="relative w-20 h-20 sm:w-[88px] sm:h-[88px] shrink-0 flex items-center justify-center"
            role="progressbar"
            aria-valuenow={totalScorePct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="درصد تعهد امروز"
          >
            <svg className="w-full h-full -rotate-90" viewBox="0 0 96 96">
              <defs>
                <linearGradient id="goalRingGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#F59E0B" />
                  <stop offset="100%" stopColor="#F97316" />
                </linearGradient>
                <linearGradient id="goalRingCompleteGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#10B981" />
                  <stop offset="100%" stopColor="#059669" />
                </linearGradient>
              </defs>

              {/* Background Track */}
              <circle
                cx="48"
                cy="48"
                r={radius}
                className="stroke-black/5 dark:stroke-white/10"
                strokeWidth="7"
                fill="none"
              />
              {/* Animated Progress Arc */}
              <circle
                cx="48"
                cy="48"
                r={radius}
                stroke={totalScorePct === 100 ? 'url(#goalRingCompleteGradient)' : 'url(#goalRingGradient)'}
                className="transition-all duration-700 ease-out"
                strokeWidth="7"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                fill="none"
              />
            </svg>

            {/* Center Label */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none select-none">
              <span className="text-lg sm:text-xl font-black text-[var(--label)] tabular-nums leading-none tracking-tight">
                {toPersianDigits(totalScorePct)}٪
              </span>
              <span className="text-[9.5px] font-bold text-[var(--label-3)] mt-1 leading-none">
                تعهد امروز
              </span>
            </div>
          </div>
        </div>

        {/* Habit Pillars 2x2 Grid */}
        <div className="grid grid-cols-2 gap-2 w-full flex-1">
          {pillars.map(pillar => (
            <div
              key={pillar.id}
              className={`flex items-center gap-2.5 p-2 sm:p-2.5 rounded-xl border transition-all ${
                pillar.done
                  ? 'bg-emerald-500/[0.08] dark:bg-emerald-500/[0.12] border-emerald-500/25 dark:border-emerald-500/30'
                  : 'bg-[var(--surface-1)] dark:bg-[var(--surface-2)]/60 border-black/5 dark:border-white/5'
              }`}
            >
              <div
                className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                  pillar.done
                    ? 'bg-emerald-500 text-white shadow-2xs'
                    : 'bg-black/5 dark:bg-white/10 text-[var(--label-3)]'
                }`}
              >
                <Icon name={pillar.done ? 'check' : pillar.icon} size={13} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[11.5px] font-bold text-[var(--label)] truncate leading-tight">
                  {pillar.labelFa}
                </div>
                <div className="text-[10px] leading-tight mt-0.5 font-medium truncate">
                  {pillar.done ? (
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold">انجام شد</span>
                  ) : pillar.pct > 0 ? (
                    <span className="text-cyan-600 dark:text-cyan-400 font-bold tabular-nums">
                      {toPersianDigits(pillar.pct)}٪ ثبت شد
                    </span>
                  ) : pillar.logged ? (
                    <span className="text-amber-600 dark:text-amber-400 font-medium">بخشی ثبت شد</span>
                  ) : (
                    <span className="text-[var(--label-3)]">در انتظار ثبت</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Macro Goal & Milestone Status Bar */}
      {hasGoal && (
        <div className="mt-3 p-2.5 sm:p-3 rounded-2xl bg-[var(--surface-sunken)]/60 dark:bg-[var(--surface-2)]/40 border border-black/5 dark:border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 relative z-10">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-5 h-5 rounded-md bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <Icon name="sparkles" size={11} />
            </span>
            <div className="text-[11.5px] font-bold text-[var(--label)] truncate">
              <span>هدف کلان: </span>
              <span className="text-[var(--label-2)] font-medium">
                {isLoss ? 'کاهش وزن' : 'افزایش حجم'} تا {toPersianDigits(fmtNum(targetW))} ک‌گ
              </span>
            </div>
            <span className="px-1.5 py-0.5 rounded-md text-[10.5px] font-black bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 tabular-nums shrink-0">
              {toPersianDigits(progressPct)}٪
            </span>
          </div>

          {/* Milestone text */}
          <div className="text-[11px] font-medium text-[var(--label-2)] flex items-center gap-1.5 shrink-0">
            {reached ? (
              <span className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                <Icon name="check" size={12} />
                <span>تبریک! به وزن هدف رسیده‌اید</span>
              </span>
            ) : activeMilestone ? (
              <span>
                ایستگاه بعدی: <strong className="text-[var(--label)] font-bold">{activeMilestone.labelFa}</strong>{' '}
                <span className="text-[var(--label-3)] font-normal">
                  (مرز {toPersianDigits(fmtNum(activeMilestone.targetKg))} ک‌گ)
                </span>
              </span>
            ) : (
              <span className="text-[var(--label-3)]">
                تنها {toPersianDigits(fmtNum(deltaToTarget))} ک‌گ تا خط پایان
              </span>
            )}
          </div>
        </div>
      )}
    </motion.div>
  )
}
