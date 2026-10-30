import { motion, AnimatePresence } from 'framer-motion'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fmtNum } from '@shared/lib/i18n/format.js'

// 7-Day strip inside the energy-balance card, with the selected-day drawer.
export default function AnalyticsWeekStrip({ dailyRangeData, targetKcal, selectedDayIdx, setSelectedDayIdx, activeDay, isFa }) {
  return (
    <div className="pt-3">
      <div className="flex items-center justify-between text-xs font-bold text-[var(--label-2)] mb-2">
        <span>{isFa ? 'روزنگار هفته' : 'Week Strip'}</span>
        <span className="text-[10.5px] text-[var(--label-3)]">
          {isFa ? 'لمس برای مشاهده ماکروهای هر روز' : 'Tap day for macros'}
        </span>
      </div>

      <div className="grid grid-cols-7 gap-1">
        {dailyRangeData.map((b, idx) => {
          const dayKcal = b.kcal || 0
          const isSelected = selectedDayIdx === idx
          const isWorkout = b.isWorkout
          const isOver = dayKcal > targetKcal + 100
          const isUnder = dayKcal > 0 && dayKcal < targetKcal - 100
          const isPerfect = dayKcal > 0 && !isOver && !isUnder
          const barFillPct = targetKcal > 0 ? Math.min(100, Math.round((dayKcal / (targetKcal * 1.25)) * 100)) : 0

          return (
            <button
              key={idx}
              type="button"
              onClick={() => setSelectedDayIdx(isSelected ? null : idx)}
              className={`flex flex-col items-center py-2 px-1 rounded-xl transition-all cursor-pointer ${
                isSelected
                  ? 'bg-[var(--surface-3)] shadow-sm ring-1 ring-emerald-500'
                  : 'hover:bg-[var(--surface-2)]'
              }`}
            >
              <span className="text-[10.5px] font-bold text-[var(--label-2)]">
                {b.shortLabel || idx + 1}
              </span>

              <div className="w-2 h-10 rounded-full bg-black/10 dark:bg-white/10 my-1.5 overflow-hidden flex flex-col justify-end">
                <div
                  className="w-full rounded-full transition-all duration-300"
                  style={{
                    height: `${dayKcal > 0 ? Math.max(15, barFillPct) : 0}%`,
                    backgroundColor: isPerfect ? '#10B981' : isUnder ? '#3B82F6' : isOver ? '#F59E0B' : 'transparent',
                  }}
                />
              </div>

              <span className="text-[9.5px] font-bold text-[var(--label-3)]">
                {dayKcal > 0 ? (isFa ? toPersianDigits(Math.round(dayKcal / 100) * 100) : Math.round(dayKcal)) : '–'}
              </span>

              {isWorkout && (
                <span className="w-1.5 h-1.5 rounded-full bg-orange-500 mt-1" />
              )}
            </button>
          )
        })}
      </div>

      {/* Selected Day Inline Drawer */}
      <AnimatePresence>
        {activeDay && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-2.5 pt-2.5 border-t border-black/[0.04] dark:border-white/[0.05] flex items-center justify-between text-xs"
          >
            <div className="flex items-center gap-2">
              <span className="font-black text-[var(--label)]">
                {activeDay.label}
              </span>
              <span className="text-[var(--label-2)]">
                {isFa ? `${toPersianDigits(fmtNum(activeDay.kcal))} کالری` : `${fmtNum(activeDay.kcal)} kcal`}
              </span>
              {activeDay.isWorkout && (
                <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-orange-500/15 text-orange-600 dark:text-orange-400">
                  {isFa ? 'جلسه تمرین' : 'Workout'}
                </span>
              )}
            </div>
            <div className="text-[11px] text-[var(--label-3)] font-semibold">
              {isFa
                ? `${toPersianDigits(activeDay.protein)}g پ · ${toPersianDigits(activeDay.carbs)}g ک · ${toPersianDigits(activeDay.fat)}g چ`
                : `${activeDay.protein}g P · ${activeDay.carbs}g C · ${activeDay.fat}g F`}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
