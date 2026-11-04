import React, { useState } from 'react'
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
  const [editingStart, setEditingStart] = useState(false)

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
      {/* 1. Comparison & Status Bar */}
      <div className="flex items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 text-[var(--label-2)]">
          <span>مبنا:</span>
          {editingStart ? (
            <div className="flex items-center gap-1">
              <input
                type="number"
                step="0.1"
                autoFocus
                value={startWeight}
                onChange={e => onStartWeightChange(e.target.value)}
                onBlur={() => setEditingStart(false)}
                className="w-16 px-1.5 py-0.5 text-center font-black rounded-lg bg-[var(--surface)] border border-black/15 text-[var(--label)] tabular-nums"
              />
              <button
                type="button"
                onClick={() => setEditingStart(false)}
                className="text-[10px] text-amber-600 font-bold px-1"
              >
                تایید
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setEditingStart(true)}
              className="font-black text-[var(--label)] tabular-nums flex items-center gap-1 hover:text-amber-600 transition-colors cursor-pointer"
              title="ویرایش وزن مبنا"
            >
              <span>{toPersianDigits(start)} kg</span>
              <Icon name="pencil" size={11} className="opacity-50" />
            </button>
          )}
        </div>

        {/* Delta Pill */}
        <div
          className={`px-2.5 py-1 rounded-full text-xs font-black flex items-center gap-1 ${
            isLoss
              ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
              : isGain
              ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400'
              : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
          }`}
        >
          <Icon name={isLoss ? 'trendingDown' : isGain ? 'trendingUp' : 'check'} size={12} />
          <span>
            {isLoss
              ? `${toPersianDigits(absDelta)} کیلوگرم کاهش`
              : isGain
              ? `${toPersianDigits(absDelta)} کیلوگرم افزایش`
              : 'تثبیت وزن'}
          </span>
        </div>
      </div>

      {/* 2. Hero Target Weight Stepper */}
      <div className="py-2 flex flex-col items-center justify-center">
        <span className="text-[11px] font-bold text-[var(--label-3)] mb-1">
          وزن هدف نهایی
        </span>

        <div className="flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => adjustTarget(-0.5)}
            aria-label="کاهش نیم کیلو"
            className="w-11 h-11 rounded-2xl bg-[var(--surface)] hover:bg-black/5 dark:hover:bg-white/5 border border-black/5 dark:border-white/5 text-[var(--label)] flex items-center justify-center text-lg font-black transition-all active:scale-90 cursor-pointer shadow-xs"
          >
            -
          </button>

          <div className="flex items-baseline gap-1">
            <input
              type="number"
              step="0.1"
              value={targetWeight}
              onChange={e => onTargetWeightChange(e.target.value)}
              className="w-28 text-center text-3xl sm:text-4xl font-black text-amber-600 dark:text-amber-400 bg-transparent border-0 focus:outline-none tabular-nums"
            />
            <span className="text-sm font-bold text-[var(--label-3)]">kg</span>
          </div>

          <button
            type="button"
            onClick={() => adjustTarget(0.5)}
            aria-label="افزایش نیم کیلو"
            className="w-11 h-11 rounded-2xl bg-[var(--surface)] hover:bg-black/5 dark:hover:bg-white/5 border border-black/5 dark:border-white/5 text-[var(--label)] flex items-center justify-center text-lg font-black transition-all active:scale-90 cursor-pointer shadow-xs"
          >
            +
          </button>
        </div>

        {/* Quick Stepper Pills */}
        <div className="flex items-center gap-1.5 mt-3">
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
              className="px-2.5 py-1 rounded-xl text-xs font-bold bg-[var(--surface)] hover:bg-black/5 dark:hover:bg-white/5 border border-black/5 dark:border-white/5 text-[var(--label-2)] hover:text-[var(--label)] active:scale-95 transition-all cursor-pointer"
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      {/* 3. Healthy BMI Hint */}
      <div className="text-center text-[10.5px] text-[var(--label-3)] pt-1 border-t border-black/5 dark:border-white/5">
        محدوده وزن متناسب قد ({toPersianDigits(heightCm)}cm):{' '}
        <span className="font-bold text-[var(--label-2)] tabular-nums">
          {toPersianDigits(idealMin)} تا {toPersianDigits(idealMax)} کیلوگرم
        </span>
      </div>
    </div>
  )
}
