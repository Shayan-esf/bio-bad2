import React, { useMemo } from 'react'
import { motion } from 'framer-motion'
import { useStore } from '../../../../store/core/useStore.js'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { fmtNum } from '../../../../lib/i18n/format.js'
import { calculateGoalProgress } from '../../../../lib/goals/goals-model.js'
import { goalSheet } from '../../../../sheets.jsx'
import Icon from '../../../../components/ui/Icon.jsx'
import CardIcon from '../../../../components/ui/CardIcon.jsx'

export default function WeightMilestoneRoadmapCard() {
  const S = useStore(s => s.S)
  const goalProgress = useMemo(() => calculateGoalProgress(S), [S])

  const {
    hasGoal,
    progressPct,
    curW,
    targetW,
    startW,
    deltaToTarget,
    isLoss,
    reached,
    milestones,
    estimatedWeeks,
    weeklyPaceKg,
  } = goalProgress

  if (!hasGoal || !milestones.length) {
    return (
      <div
        className="rounded-[24px] p-4 sm:p-5 bg-[var(--surface)] border border-dashed border-amber-500/30 flex items-center justify-between gap-4 mb-4"
        dir="rtl"
      >
        <div className="flex items-center gap-3">
          <CardIcon name="trophy" tone="amber" size="sm" />
          <div>
            <h4 className="text-xs sm:text-sm font-black text-[var(--label)]">
              هدف نهایی وزن تعریف نشده است
            </h4>
            <p className="text-[11px] text-[var(--label-2)] mt-0.5">
              برای ساخت نقشه راه و ایستگاه‌های ۴گانه کاهش یا افزایش وزن، هدف خود را تعیین کنید.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => goalSheet()}
          className="px-3.5 py-1.5 rounded-xl text-xs font-black bg-amber-500 text-white shadow-xs hover:bg-amber-600 transition-all shrink-0 active:scale-95"
        >
          تعیین هدف
        </button>
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="relative overflow-hidden rounded-[26px] p-4 sm:p-5 bg-gradient-to-br from-amber-500/[0.07] via-[var(--surface)] to-orange-500/[0.04] dark:from-amber-950/20 dark:via-[var(--surface)] dark:to-orange-950/10 border border-amber-500/20 dark:border-amber-400/20 shadow-xs mb-4"
      dir="rtl"
    >
      {/* 1. Header with Edit Action */}
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5">
          <CardIcon name="trophy" tone="gold" size="sm" />
          <div>
            <h3 className="text-xs sm:text-sm font-black text-[var(--label)] leading-none">
              نقشه ایستگاه‌های پیشرفت (Milestones)
            </h3>
            <p className="text-[10.5px] font-medium text-[var(--label-2)] mt-1 leading-none">
              {isLoss ? 'مسیر کاهش وزن و چربی‌سوزی' : 'مسیر هایپرتروفی و افزایش حجم'} از{' '}
              {toPersianDigits(fmtNum(startW))} تا {toPersianDigits(fmtNum(targetW))} کیلوگرم
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => goalSheet()}
          className="px-2.5 py-1 rounded-xl text-[11px] font-bold text-amber-600 dark:text-amber-400 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 transition-all flex items-center gap-1 active:scale-95"
        >
          <Icon name="edit" size={12} />
          <span>تغییر هدف</span>
        </button>
      </div>

      {/* 2. Visual Stepper / Stations Timeline */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 my-3.5">
        {milestones.map((ms, idx) => {
          const isFinal = idx === milestones.length - 1
          return (
            <div
              key={ms.id}
              className={`relative overflow-hidden rounded-2xl p-3 border transition-all flex flex-col justify-between ${
                ms.reached
                  ? 'bg-emerald-500/[0.08] border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                  : 'bg-[var(--surface-sunken)] border-black/5 dark:border-white/5 text-[var(--label-2)]'
              }`}
            >
              {/* Station Badge */}
              <div className="flex items-center justify-between gap-1 mb-2">
                <span
                  className={`w-6 h-6 rounded-lg text-[10.5px] font-black flex items-center justify-center ${
                    ms.reached
                      ? 'bg-emerald-500 text-white'
                      : 'bg-black/5 dark:bg-white/10 text-[var(--label-3)]'
                  }`}
                >
                  {ms.reached ? <Icon name="check" size={13} /> : toPersianDigits(ms.step)}
                </span>

                <span className="text-[10px] font-bold opacity-75">
                  {toPersianDigits(ms.pct)}٪
                </span>
              </div>

              {/* Station Target */}
              <div>
                <div className="text-[11px] font-black truncate text-[var(--label)]">
                  {ms.labelFa}
                </div>
                <div className="flex items-baseline gap-1 mt-1" dir="ltr">
                  <span className="text-sm font-black text-amber-600 dark:text-amber-400 tabular-nums">
                    {toPersianDigits(fmtNum(ms.targetKg))}
                  </span>
                  <span className="text-[10px] text-[var(--label-2)] font-bold">kg</span>
                </div>
              </div>

              {/* Status pill */}
              <div className="mt-2 pt-2 border-t border-black/5 dark:border-white/5 text-[9.5px] font-bold">
                {ms.reached ? (
                  <span className="text-emerald-600 dark:text-emerald-400">فتح شد ✓</span>
                ) : (
                  <span className="text-[var(--label-3)]">در جریان مسیر</span>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* 3. Progress Summary & Rate Guidance */}
      <div className="mt-3 p-3 rounded-2xl bg-[var(--surface-sunken)]/60 border border-black/5 dark:border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
        <div className="flex items-center gap-2">
          <span className="text-[var(--label-2)] font-bold">پیشرفت کل مسیر:</span>
          <div className="flex items-center gap-1.5">
            <div className="w-24 h-2 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-amber-500 to-orange-500 rounded-full transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <span className="font-black text-amber-600 dark:text-amber-400 tabular-nums">
              {toPersianDigits(progressPct)}٪
            </span>
          </div>
        </div>

        <div className="text-[11px] text-[var(--label-3)] font-medium">
          {reached ? (
            <span className="text-emerald-600 dark:text-emerald-400 font-bold">
              شما به قله هدف رسیده‌اید!
            </span>
          ) : (
            <span>
              فاصله تا مقصد: <strong>{toPersianDigits(fmtNum(deltaToTarget))} کیلوگرم</strong>{' '}
              (تقریباً {toPersianDigits(estimatedWeeks)} هفته با نرخ {toPersianDigits(weeklyPaceKg)} ک‌گ/هفته)
            </span>
          )}
        </div>
      </div>
    </motion.div>
  )
}
