import React from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { getStrength1RMRating } from '../../lib/sports-science.js'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'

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
      tone: 'blue',
      tip: 'سینه و پشت‌بازو',
    },
    {
      key: 'squat',
      labelFa: 'اسکوات پا با هالتر',
      val: squat1RM,
      setter: onSquatChange,
      icon: 'figureStrength',
      tone: 'amber',
      tip: 'چهارسر، باسن و همسترینگ',
    },
    {
      key: 'deadlift',
      labelFa: 'ددلیفت رومانیایی/کلاسیک',
      val: deadlift1RM,
      setter: onDeadliftChange,
      icon: 'bolt',
      tone: 'rose',
      tip: 'زنجیره خلفی و فیله کمر',
    },
    {
      key: 'overhead_press',
      labelFa: 'پرس سرشانه هالتر نظامی',
      val: ohp1RM,
      setter: onOhpChange,
      icon: 'shield',
      tone: 'mint',
      tip: 'دلتوئید قدامی و میانی',
    },
  ]

  const adjustLift = (val, setter, step) => {
    const cur = Number(val) || 0
    const next = Math.max(0, Math.round((cur + step) * 10) / 10)
    setter(next > 0 ? next : '')
  }

  return (
    <div className="space-y-4">
      {/* Intro info box */}
      <div className="p-3.5 rounded-2xl bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-500/20 flex items-center gap-3">
        <CardIcon name="bolt" tone="amber" size="sm" />
        <div className="text-xs text-[var(--label)] leading-relaxed">
          تارگت رکوردهای <strong>تک‌تکرار بیشینه (۱RM)</strong> جهت طراحی فازبندی اضافه بار پیشرونده (Progressive Overload) و نسبت قدرت به وزن:
        </div>
      </div>

      {/* Grid of 4 lifts */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {lifts.map(l => {
          const rating = getStrength1RMRating(l.key, l.val, currentWeight, gender)

          return (
            <div
              key={l.key}
              className="p-3.5 rounded-3xl bg-[var(--surface)] border border-black/5 dark:border-white/5 space-y-3"
            >
              {/* Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CardIcon name={l.icon} tone={l.tone} size="xs" />
                  <div>
                    <span className="text-xs font-black text-[var(--label)] block">
                      {l.labelFa}
                    </span>
                    <span className="text-[10px] text-[var(--label-3)]">
                      {l.tip}
                    </span>
                  </div>
                </div>

                {/* Relative Strength Badge */}
                {rating.ratio > 0 && (
                  <span
                    className={`text-[10px] font-black px-2 py-0.5 rounded-xl border ${
                      rating.tone === 'purple'
                        ? 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20'
                        : rating.tone === 'amber'
                        ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20'
                        : rating.tone === 'blue'
                        ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20'
                        : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
                    }`}
                  >
                    {rating.labelFa} ({rating.ratioFa})
                  </span>
                )}
              </div>

              {/* Input & Quick Steppers */}
              <div className="flex items-center gap-2">
                <div className="flex-1 flex items-center gap-1.5">
                  <input
                    type="number"
                    step="2.5"
                    placeholder="مثلاً ۱۰۰"
                    value={l.val}
                    onChange={e => l.setter(e.target.value)}
                    className="w-full text-sm font-black px-3 py-2 rounded-xl bg-[var(--surface-sunken)] border border-black/10 dark:border-white/10 text-center text-[var(--label)] tabular-nums"
                  />
                  <span className="text-xs font-black text-[var(--label-2)]">kg</span>
                </div>

                {/* Micro steppers */}
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => adjustLift(l.val, l.setter, -2.5)}
                    className="w-7 h-7 rounded-xl bg-[var(--surface-sunken)] hover:bg-black/5 dark:hover:bg-white/5 text-xs font-black text-[var(--label)] flex items-center justify-center border border-black/5 dark:border-white/5 active:scale-90 cursor-pointer"
                  >
                    -
                  </button>
                  <button
                    type="button"
                    onClick={() => adjustLift(l.val, l.setter, 2.5)}
                    className="w-7 h-7 rounded-xl bg-[var(--surface-sunken)] hover:bg-black/5 dark:hover:bg-white/5 text-xs font-black text-[var(--label)] flex items-center justify-center border border-black/5 dark:border-white/5 active:scale-90 cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
