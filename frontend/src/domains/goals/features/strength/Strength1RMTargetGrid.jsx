import React from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { getStrength1RMRating } from '../../lib/sports-science.js'
import Icon from '@shared/ui/Icon.jsx'

export default function Strength1RMTargetGrid({
  currentWeight = 75,
  gender = 'male',
  bench1RM,
  squat1RM,
  deadlift1RM,
  ohp1RM,
  onBenchChange,
  onSquatChange,
  onDeadliftChange,
  onOhpChange,
}) {
  const lifts = [
    {
      key: 'bench_press',
      labelFa: 'پرس سینه هالتر',
      val: bench1RM,
      setter: onBenchChange,
      icon: 'dumbbell',
    },
    {
      key: 'squat',
      labelFa: 'اسکوات پا',
      val: squat1RM,
      setter: onSquatChange,
      icon: 'figureStrength',
    },
    {
      key: 'deadlift',
      labelFa: 'ددلیفت هالتر',
      val: deadlift1RM,
      setter: onDeadliftChange,
      icon: 'bolt',
    },
    {
      key: 'overhead_press',
      labelFa: 'پرس سرشانه',
      val: ohp1RM,
      setter: onOhpChange,
      icon: 'shield',
    },
  ]

  const adjustLift = (val, setter, step) => {
    const cur = Number(val) || 0
    const next = Math.max(0, Math.round((cur + step) * 10) / 10)
    setter(next > 0 ? next : '')
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-black text-[var(--label)] block">
          رکوردهای تک‌تکرار بیشینه (۱RM)
        </span>
        <span className="text-[10px] text-[var(--label-3)]">
          بر مبنای وزن {toPersianDigits(currentWeight)} کیلوگرم
        </span>
      </div>

      {/* Grid of 4 lifts */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {lifts.map(l => {
          const rating = getStrength1RMRating(l.key, l.val, currentWeight, gender)

          return (
            <div
              key={l.key}
              className="p-3.5 rounded-2xl bg-[var(--surface-sunken)] border border-black/5 dark:border-white/5 space-y-2.5"
            >
              {/* Header */}
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[var(--label)]">
                  {l.labelFa}
                </span>

                {rating.ratio > 0 && (
                  <span className="text-[10px] font-black px-2 py-0.5 rounded-lg bg-black/5 dark:bg-white/5 text-[var(--label-2)]">
                    {rating.labelFa} ({rating.ratioFa})
                  </span>
                )}
              </div>

              {/* Input & Quick Steppers */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => adjustLift(l.val, l.setter, -2.5)}
                  className="w-8 h-8 rounded-xl bg-[var(--surface)] hover:bg-black/5 dark:hover:bg-white/5 text-sm font-black text-[var(--label-2)] flex items-center justify-center border border-black/5 dark:border-white/5 active:scale-95 cursor-pointer shadow-xs"
                >
                  -
                </button>

                <div className="flex-1 flex items-baseline justify-center gap-1">
                  <input
                    type="number"
                    step="2.5"
                    placeholder="—"
                    value={l.val}
                    onChange={e => l.setter(e.target.value)}
                    className="w-20 text-sm font-black text-center text-[var(--label)] bg-transparent border-0 focus:outline-none tabular-nums"
                  />
                  <span className="text-[11px] font-bold text-[var(--label-3)]">kg</span>
                </div>

                <button
                  type="button"
                  onClick={() => adjustLift(l.val, l.setter, 2.5)}
                  className="w-8 h-8 rounded-xl bg-[var(--surface)] hover:bg-black/5 dark:hover:bg-white/5 text-sm font-black text-[var(--label-2)] flex items-center justify-center border border-black/5 dark:border-white/5 active:scale-95 cursor-pointer shadow-xs"
                >
                  +
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
