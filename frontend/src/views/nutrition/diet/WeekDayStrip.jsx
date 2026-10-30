import { WEEK_DAYS_FA, getDayRegimen } from '@domains/nutrition/lib/diet/diet-service.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export function WeekDayStrip({ plan, selectedDayIdx, currentDayIdx, onSelectDay }) {
  return (
    <div className="mb-4">
      <label className="block text-xs font-bold text-[var(--label)] mb-2">روزهای هفته:</label>
      <div className="grid grid-cols-7 gap-1.5">
        {WEEK_DAYS_FA.map(day => {
          const isSelected = selectedDayIdx === day.idx
          const isToday = currentDayIdx === day.idx
          const dayData = getDayRegimen(plan, day.idx)

          return (
            <button
              key={day.idx}
              type="button"
              onClick={() => onSelectDay(day.idx)}
              className={`flex flex-col items-center py-2.5 px-1 rounded-2xl transition-all cursor-pointer border ${
                isSelected
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-md scale-[1.02]'
                  : isToday
                  ? 'bg-[var(--surface-2)] text-[var(--label)] border-emerald-500/40'
                  : 'bg-[var(--surface-1)] text-[var(--label-2)] border-black/5 dark:border-white/5 hover:bg-[var(--surface-2)]'
              }`}
            >
              <span className="text-[11px] font-bold">{day.name.slice(0, 3)}</span>
              <span className="text-[12px] font-mono font-black mt-1">
                {toPersianDigits(Math.round((dayData?.targetKcal || 0) / 100) * 100 || 0)}
              </span>
              <span className="text-[9px] opacity-75 mt-0.5">
                {dayData?.isRestDay ? 'استراحت' : 'تمرینی'}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
