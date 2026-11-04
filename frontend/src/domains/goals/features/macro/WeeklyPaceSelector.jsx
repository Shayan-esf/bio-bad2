import React from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { calculateCaloricPace, calculateGoalETA } from '../../lib/sports-science.js'
import Icon from '@shared/ui/Icon.jsx'

const PACE_ITEMS = [
  { value: 0.25, title: 'آرام', rate: '۰.۲۵' },
  { value: 0.5, title: 'استاندارد', rate: '۰.۵', badge: 'پیشنهادی' },
  { value: 0.75, title: 'سریع', rate: '۰.۷۵' },
]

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
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <label className="text-xs font-black text-[var(--label)] block">
          سرعت پیشرفت هفتگی
        </label>
        <span className="text-[10px] text-[var(--label-3)]">
          کیلوگرم در هفته
        </span>
      </div>

      {/* 3-Pace Segmented Cards */}
      <div className="grid grid-cols-3 gap-2">
        {PACE_ITEMS.map(p => {
          const sel = weeklyPace === p.value
          return (
            <button
              key={p.value}
              type="button"
              onClick={() => onSelectPace(p.value)}
              className={`p-2.5 rounded-2xl border text-center transition-all cursor-pointer relative ${
                sel
                  ? 'bg-amber-500/10 border-amber-500/50 text-amber-700 dark:text-amber-300 ring-1 ring-amber-500/30'
                  : 'bg-[var(--surface-sunken)] border-transparent text-[var(--label-2)] hover:bg-black/5 dark:hover:bg-white/5'
              }`}
            >
              {p.badge && (
                <span className="absolute -top-1.5 inset-x-0 mx-auto w-fit text-[9px] font-black px-1.5 py-0.2 rounded-full bg-amber-500 text-white shadow-xs">
                  {p.badge}
                </span>
              )}
              <div className="text-xs font-black">{p.title}</div>
              <div className="text-[11px] font-bold opacity-80 mt-0.5 tabular-nums">
                {p.rate} kg/w
              </div>
            </button>
          )
        })}
      </div>

      {/* Clean Dynamic Forecast Strip */}
      {eta.weeks > 0 && (
        <div className="p-3 rounded-2xl bg-[var(--surface-sunken)] border border-black/5 dark:border-white/5 flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1.5 text-[var(--label-2)]">
            <Icon name="sparkles" size={13} className="text-amber-500 shrink-0" />
            <span>{caloric.label}</span>
          </div>

          <div className="text-[11px] text-[var(--label-3)] font-medium shrink-0">
            حدود <strong className="text-[var(--label)] font-black tabular-nums">{toPersianDigits(eta.weeks)} هفته</strong>
            {eta.targetDateFa && eta.targetDateFa !== 'مشخص نشده' && (
              <span> ({toPersianDigits(eta.targetDateFa)})</span>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
