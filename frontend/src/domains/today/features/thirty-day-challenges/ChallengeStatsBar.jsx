import React from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function ChallengeStatsBar({ stats, plan }) {
  const items = [
    { key: 'minutes', label: 'زمان تقریبی', value: stats.minutes, unit: 'دقیقه' },
    { key: 'exercises', label: 'حرکات جلسه', value: stats.exercisesCount, unit: 'حرکت' },
    plan.layout === 'sets'
      ? { key: 'rounds', label: 'ست هر حرکت', value: Math.min(...plan.mainExercises.map(ex => ex.setCount || 3)) === Math.max(...plan.mainExercises.map(ex => ex.setCount || 3)) ? plan.mainExercises[0]?.setCount || 3 : '۳–۴', unit: 'ست' }
      : { key: 'rounds', label: 'دور تمرین', value: plan.roundsCount, unit: 'دور' },
  ]

  return (
    <section aria-label="خلاصه جلسه" className="mb-6">
      <h2 className="mb-3 px-1 text-[13px] font-black text-[var(--label)]">خلاصه جلسه</h2>
      <div className="grid grid-cols-3 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
        {items.map((item, index) => (
          <div key={item.key} className={`min-w-0 px-2 py-4 text-center ${index ? 'border-s border-[var(--border)]' : ''}`}>
            <div className="flex items-baseline justify-center gap-1 text-[var(--label)]">
              <span className="text-xl font-black leading-none tabular-nums">{toPersianDigits(item.value)}</span>
              <span className="text-xs font-bold">{item.unit}</span>
            </div>
            <div className="mt-2 text-[11px] font-bold text-[var(--label-2)]">{item.label}</div>
          </div>
        ))}
      </div>
    </section>
  )
}
