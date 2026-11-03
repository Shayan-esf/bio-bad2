import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function ChallengeStatsBar({ stats }) {
  return (
    <section className="grid grid-cols-3 gap-2.5 mb-5">
      {/* Minutes */}
      <div className="p-3 rounded-2xl bg-white dark:bg-zinc-800/90 border border-black/5 dark:border-white/5 flex flex-col items-center justify-center text-center shadow-2xs">
        <div className="w-8 h-8 rounded-full bg-sky-500/15 text-sky-600 dark:text-sky-400 flex items-center justify-center mb-1">
          <Icon name="clock" style={{ fontSize: 15 }} />
        </div>
        <span className="text-base sm:text-lg font-black text-[var(--label)] leading-none">
          {toPersianDigits(stats.minutes)}
        </span>
        <span className="text-[11px] font-bold text-[var(--label-3)] mt-1">
          دقیقه
        </span>
      </div>

      {/* Exercises */}
      <div className="p-3 rounded-2xl bg-white dark:bg-zinc-800/90 border border-black/5 dark:border-white/5 flex flex-col items-center justify-center text-center shadow-2xs">
        <div className="w-8 h-8 rounded-full bg-purple-500/15 text-purple-600 dark:text-purple-400 flex items-center justify-center mb-1">
          <Icon name="dumbbell" style={{ fontSize: 15 }} />
        </div>
        <span className="text-base sm:text-lg font-black text-[var(--label)] leading-none">
          {toPersianDigits(stats.exercisesCount)}
        </span>
        <span className="text-[11px] font-bold text-[var(--label-3)] mt-1">
          حرکت
        </span>
      </div>

      {/* Calories */}
      <div className="p-3 rounded-2xl bg-white dark:bg-zinc-800/90 border border-black/5 dark:border-white/5 flex flex-col items-center justify-center text-center shadow-2xs">
        <div className="w-8 h-8 rounded-full bg-orange-500/15 text-orange-600 dark:text-orange-400 flex items-center justify-center mb-1">
          <Icon name="flame" style={{ fontSize: 15 }} />
        </div>
        <span className="text-base sm:text-lg font-black text-[var(--label)] leading-none">
          {toPersianDigits(stats.calories)}
        </span>
        <span className="text-[11px] font-bold text-[var(--label-3)] mt-1">
          کالری
        </span>
      </div>
    </section>
  )
}