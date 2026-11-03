import React from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'

export default function WeightTargetDialCard({
  startWeight,
  targetWeight,
  onStartWeightChange,
  onTargetWeightChange,
  heightCm = 175,
  gender = 'male',
}) {
  const start = Number(startWeight) || 75
  const target = Number(targetWeight) || 75
  const delta = Math.round((target - start) * 10) / 10
  const absDelta = Math.abs(delta)
  const isLoss = delta < 0
  const isGain = delta > 0

  // Calculate healthy BMI weight bounds (BMI 20 - 24.9)
  const hM = (Number(heightCm) || 175) / 100
  const idealMin = Math.round(20 * hM * hM * 10) / 10
  const idealMax = Math.round(24.9 * hM * hM * 10) / 10

  const adjustTarget = step => {
    const next = Math.max(35, Math.min(250, Math.round((target + step) * 10) / 10))
    onTargetWeightChange(next)
  }

  return (
    <div className="p-4 sm:p-5 rounded-3xl bg-[var(--surface-sunken)] border border-black/5 dark:border-white/5 space-y-4">
      {/* Header and Ideal Reference */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
            <Icon name="scale" size={16} />
          </div>
          <div>
            <span className="text-xs font-black text-[var(--label)] block">
              تنظیم دقیق وزن مبنا و هدف نهایی
            </span>
            <span className="text-[10px] text-[var(--label-3)] font-medium">
              محدوده سلامت نرمال بر اساس قد: {toPersianDigits(idealMin)} تا {toPersianDigits(idealMax)} ک‌گ
            </span>
          </div>
        </div>

        {/* Delta Badge */}
        <div
          className={`px-3 py-1 rounded-xl text-xs font-black border flex items-center gap-1.5 ${
            isLoss
              ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20'
              : isGain
              ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20'
              : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
          }`}
        >
          <Icon name={isLoss ? 'trendingDown' : isGain ? 'trendingUp' : 'check'} size={14} />
          <span>
            {isLoss
              ? `کاهش ${toPersianDigits(absDelta)} کیلوگرم (چربی‌سوزی)`
              : isGain
              ? `افزایش ${toPersianDigits(absDelta)} کیلوگرم (عضله‌سازی)`
              : 'تثبیت وزن فعلی'}
          </span>
        </div>
      </div>

      {/* Two weight columns */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {/* Start Weight */}
        <div className="p-3.5 rounded-2xl bg-[var(--surface)] border border-black/5 dark:border-white/5 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-[var(--label-2)]">وزن مبنای شروع</span>
            <span className="text-[10px] text-[var(--label-3)]">نقطه مبدا محاسبه</span>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="number"
              step="0.1"
              value={startWeight}
              onChange={e => onStartWeightChange(e.target.value)}
              className="w-full text-base font-black px-3 py-2 rounded-xl bg-[var(--surface-sunken)] border border-black/10 dark:border-white/10 text-[var(--label)] text-center tabular-nums"
            />
            <span className="text-xs font-black text-[var(--label-2)]">kg</span>
          </div>
        </div>

        {/* Target Weight */}
        <div className="p-3.5 rounded-2xl bg-[var(--surface)] border border-amber-500/30 ring-1 ring-amber-500/20 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-black text-amber-600 dark:text-amber-400">وزن هدف نهایی</span>
            <span className="text-[10px] text-amber-600/80 dark:text-amber-400/80 font-bold">مقصد استراتژیک</span>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="number"
              step="0.1"
              value={targetWeight}
              onChange={e => onTargetWeightChange(e.target.value)}
              className="w-full text-base font-black px-3 py-2 rounded-xl bg-[var(--surface-sunken)] border border-amber-500/40 text-amber-600 dark:text-amber-400 text-center tabular-nums shadow-xs"
            />
            <span className="text-xs font-black text-amber-600 dark:text-amber-400">kg</span>
          </div>
        </div>
      </div>

      {/* Stepper buttons for quick adjustments */}
      <div className="flex items-center justify-center gap-1.5 pt-1">
        {[
          { label: '-۱', step: -1 },
          { label: '-۰.۵', step: -0.5 },
          { label: '+۰.۵', step: 0.5 },
          { label: '+۱', step: 1 },
        ].map(btn => (
          <button
            key={btn.label}
            type="button"
            onClick={() => adjustTarget(btn.step)}
            className="px-3.5 py-1.5 rounded-xl text-xs font-black bg-[var(--surface)] hover:bg-black/5 dark:hover:bg-white/5 border border-black/10 dark:border-white/10 text-[var(--label)] active:scale-95 transition-all cursor-pointer"
          >
            {btn.label}
          </button>
        ))}
      </div>
    </div>
  )
}
