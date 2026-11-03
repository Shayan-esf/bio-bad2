import React from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { WEEKLY_PACE_OPTIONS } from '../../lib/goals-model.js'
import { calculateCaloricPace, calculateGoalETA } from '../../lib/sports-science.js'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'

export default function WeeklyPaceSelector({
  weeklyPace,
  onSelectPace,
  startWeight,
  targetWeight,
  isLoss,
}) {
  const eta = calculateGoalETA(startWeight, targetWeight, weeklyPace)
  const caloric = calculateCaloricPace(weeklyPace, isLoss)

  return (
    <div className="space-y-3.5">
      <div className="flex items-center justify-between">
        <label className="text-xs font-black text-[var(--label)] block">
          شیب پیشرفت هفتگی و نرخ سوخت‌وساز
        </label>
        <span className="text-[10px] text-[var(--label-3)] font-medium">
          تعیین‌کننده کسری یا مازاد کالری روزانه
        </span>
      </div>

      {/* Pace Options */}
      <div className="space-y-2">
        {WEEKLY_PACE_OPTIONS.map(p => {
          const sel = weeklyPace === p.value
          const paceCal = calculateCaloricPace(p.value, isLoss)

          return (
            <button
              key={p.value}
              type="button"
              onClick={() => onSelectPace(p.value)}
              className={`w-full text-right p-3 rounded-2xl border transition-all flex items-center justify-between gap-3 cursor-pointer ${
                sel
                  ? 'bg-amber-500/10 border-amber-500/40 text-[var(--label)] shadow-xs ring-1 ring-amber-500/20'
                  : 'bg-[var(--surface)] border-black/5 dark:border-white/5 hover:border-black/10 dark:hover:border-white/10 text-[var(--label-2)]'
              }`}
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black text-[var(--label)]">
                    {p.labelFa}
                  </span>
                  <span
                    className={`text-[9.5px] font-bold px-2 py-0.5 rounded-full border ${
                      paceCal.safetyTone === 'emerald'
                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
                        : paceCal.safetyTone === 'blue'
                        ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20'
                        : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20'
                    }`}
                  >
                    {paceCal.safetyLabel}
                  </span>
                </div>
                <div className="text-[11px] text-[var(--label-3)] mt-1 flex items-center gap-2">
                  <span>{p.descFa}</span>
                  <span className="font-bold text-[var(--label-2)]">
                    (حدود {toPersianDigits(paceCal.dailyKcal)} kcal/روز)
                  </span>
                </div>
              </div>

              {sel && (
                <div className="w-5 h-5 rounded-full bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-xs">
                  <Icon name="check" size={13} />
                </div>
              )}
            </button>
          )
        })}
      </div>

      {/* Dynamic Forecast Banner */}
      <div className="p-4 rounded-3xl bg-gradient-to-r from-blue-500/10 via-indigo-500/10 to-purple-500/10 border border-blue-500/20 flex items-start gap-3.5">
        <CardIcon name="sparkles" tone="blue" size="md" />
        <div className="space-y-1">
          <div className="text-xs font-black text-[var(--label)]">
            پیش‌بینی هوشمند زمان‌بندی فیزیولوژیک
          </div>
          <div className="text-[11.5px] text-[var(--label-2)] leading-relaxed">
            فاصله تا مقصد: <strong className="font-black text-blue-600 dark:text-blue-400 tabular-nums">{toPersianDigits(eta.deltaKg)} کیلوگرم</strong>.
            با سرعت انتخابی، زمان تخمینی حدود{' '}
            <strong className="font-black text-blue-600 dark:text-blue-400 tabular-nums">{toPersianDigits(eta.weeks)} هفته</strong> (~{toPersianDigits(eta.days)} روز)
            خواهد بود. تاریخ تقریبی دستیابی: <strong className="font-black text-[var(--label)]">{toPersianDigits(eta.targetDateFa)}</strong>.
          </div>
        </div>
      </div>
    </div>
  )
}
