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
      className="relative overflow-hidden rounded-[26px] p-4 sm:p-5 bg-gradient-to-br from-amber-500/[0.08] via-[var(--surface)] to-orange-500/[0.04] dark:from-amber-950/20 dark:via-[var(--surface)] dark:to-orange-950/10 border border-amber-500/20 dark:border-amber-400/20 shadow-xs mb-4"
      dir="rtl"
    >
      {/* Background Soft Glow */}
      <div className="absolute top-0 right-0 w-48 h-48 bg-amber-500/10 dark:bg-amber-400/5 rounded-full blur-2xl pointer-events-none -mr-16 -mt-16" />

      {/* Top Header Row */}
      <div className="flex items-center justify-between gap-3 mb-3.5 relative z-10">
        <div className="flex items-center gap-2.5">
          <CardIcon name="trophy" tone="amber" size="sm" />
          <div>
            <h3 className="text-xs sm:text-sm font-black text-[var(--label)] leading-none">
              هدف‌گذاری و تعهد روزانه
            </h3>
            <p className="text-[10.5px] font-medium text-[var(--label-2)] mt-1 leading-none">
              {doneCount === totalCount
                ? 'عالی! تمام اهداف فرآیندی امروز کامل شدند 🎉'
                : `${toPersianDigits(doneCount)} از ${toPersianDigits(totalCount)} عادت امروز تیک خورده`}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => goalSheet()}
          className="px-2.5 py-1 rounded-xl text-[11px] font-black text-amber-600 dark:text-amber-400 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 transition-all flex items-center gap-1 active:scale-95"
        >
          <Icon name="edit" size={12} />
          <span>تنظیم هدف</span>
        </button>
      </div>

      {/* Main Content: Ring + Habit Badges */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-3 rounded-2xl bg-[var(--surface-sunken)]/60 border border-black/5 dark:border-white/5 relative z-10">
        {/* Left/Center: SVG Progress Ring */}
        <div className="flex items-center gap-3.5">
          <div className="relative w-[88px] h-[88px] shrink-0 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 96 96">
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
                className="stroke-amber-500 transition-all duration-700 ease-out"
                strokeWidth="7"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                fill="none"
              />
            </svg>

            {/* Center Label */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-base font-black text-[var(--label)] tabular-nums leading-none">
                {toPersianDigits(totalScorePct)}٪
              </span>
              <span className="text-[9px] font-bold text-[var(--label-3)] mt-0.5">
                تعهد امروز
              </span>
            </div>
          </div>

          {/* Habit Pillars 2x2 Grid */}
          <div className="grid grid-cols-2 gap-2 flex-1">
            {pillars.map(pillar => (
              <div
                key={pillar.id}
                className={`flex items-center gap-2 p-2 rounded-xl border transition-all ${
                  pillar.done
                    ? 'bg-emerald-500/[0.08] border-emerald-500/25 text-emerald-700 dark:text-emerald-300'
                    : 'bg-[var(--surface)] border-black/5 dark:border-white/5 text-[var(--label-2)]'
                }`}
              >
                <div
                  className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                    pillar.done
                      ? 'bg-emerald-500 text-white'
                      : 'bg-black/5 dark:bg-white/10 text-[var(--label-3)]'
                  }`}
                >
                  <Icon name={pillar.done ? 'check' : pillar.icon} size={13} />
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] font-bold truncate leading-tight">
                    {pillar.labelFa}
                  </div>
                  <div className="text-[9.5px] text-[var(--label-3)] leading-tight mt-0.5">
                    {pillar.done ? 'انجام شد' : (pillar.logged ? 'بخشی ثبت شد' : 'در انتظار ثبت')}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Macro Goal & Milestone Status Bar */}
      {hasGoal && (
        <div className="mt-3 pt-3 border-t border-black/5 dark:border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 relative z-10">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold text-[var(--label-2)]">
              هدف کلان ({isLoss ? 'کاهش وزن' : 'افزایش حجم'} تا {toPersianDigits(fmtNum(targetW))} ک‌گ):
            </span>
            <span className="text-xs font-black text-amber-600 dark:text-amber-400 tabular-nums">
              {toPersianDigits(progressPct)}٪
            </span>
          </div>

          {/* Milestone text */}
          <div className="text-[11px] font-medium text-[var(--label-3)] flex items-center gap-1">
            {reached ? (
              <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                تبریک! به وزن هدف خود رسیده‌اید 🏆
              </span>
            ) : activeMilestone ? (
              <span>
                ایستگاه بعدی: <strong>{activeMilestone.labelFa}</strong> (مرز{' '}
                {toPersianDigits(fmtNum(activeMilestone.targetKg))} ک‌گ)
              </span>
            ) : (
              <span>تنها {toPersianDigits(fmtNum(deltaToTarget))} ک‌گ تا خط پایان</span>
            )}
          </div>
        </div>
      )}
    </motion.div>
  )
}
