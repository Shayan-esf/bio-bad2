import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

const ITEMS = [
  { key: 'minutes', label: 'دقیقه', icon: 'clock', tone: 'text-sky-600 dark:text-sky-400' },
  { key: 'exercisesCount', label: 'حرکت', icon: 'dumbbell', tone: 'text-violet-600 dark:text-violet-400' },
  { key: 'calories', label: 'کالری', icon: 'flame', tone: 'text-orange-600 dark:text-orange-400' },
]

export default function ChallengeStatsBar({ stats }) {
  return (
    <section
      aria-label="خلاصه جلسه"
      className="mb-4 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-xs"
    >
      <div className="grid grid-cols-3">
        {ITEMS.map((item, i) => (
          <div
            key={item.key}
            className={`flex flex-col items-center justify-center py-3 ${
              i > 0 ? 'border-s border-[var(--border)]' : ''
            }`}
          >
            <span className="inline-flex items-center gap-1 text-[15px] font-black leading-none tabular-nums text-[var(--label)]">
              <Icon name={item.icon} style={{ fontSize: 13 }} className={item.tone} />
              {toPersianDigits(stats[item.key])}
            </span>
            <span className="mt-1 text-[10.5px] font-bold text-[var(--label-3)]">{item.label}</span>
          </div>
        ))}
      </div>
    </section>
  )
}
