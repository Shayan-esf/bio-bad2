import React from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function ChallengeDaySchedule({ plan, selectedDay, handleDaySelect }) {
  return (
    <section className="mb-5 px-0.5">
      <div className="flex items-center justify-between text-[11px] font-bold text-[var(--label-2)] mb-2 px-1">
        <span>برنامه ۳۰ روزه:</span>
        <span className="text-blue-600 dark:text-blue-400 font-black">
          {plan.isRestDay ? 'روز ریکاوری و ترمیم عضلات 💤' : `جلسه ${toPersianDigits(selectedDay)} از ۳۰`}
        </span>
      </div>

      <div
        className="flex items-center gap-1.5 overflow-x-auto pb-1.5 pt-0.5 scrollbar-none snap-x"
        style={{ WebkitOverflowScrolling: 'touch', scrollbarWidth: 'none' }}
      >
        {Array.from({ length: 30 }, (_, i) => i + 1).map(d => {
          const isRest = d % 7 === 0
          const isCurrent = d === selectedDay
          return (
            <button
              key={d}
              type="button"
              onClick={() => handleDaySelect(d)}
              className={`px-3 py-1.5 rounded-xl text-xs font-black shrink-0 snap-start transition-all cursor-pointer ${
                isCurrent
                  ? 'bg-blue-600 text-white shadow-md scale-105'
                  : isRest
                    ? 'bg-zinc-200/70 dark:bg-zinc-800 text-zinc-500 border border-black/5 dark:border-white/5'
                    : 'bg-white dark:bg-zinc-800 text-[var(--label-2)] hover:text-[var(--label)] border border-black/5 dark:border-white/5 shadow-2xs'
              }`}
            >
              {isRest ? `${toPersianDigits(d)} 💤` : toPersianDigits(d)}
            </button>
          )
        })}
      </div>
    </section>
  )
}