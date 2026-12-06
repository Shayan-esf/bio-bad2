import { MEAL_SLOTS } from '../../calorie-data.js'
import { formatFa } from './calories-overview-model.js'

export default function CaloriesMealGrid({
  slotOrder,
  mealsKcal,
  focusSlot,
  slotColors,
  handleToggleFocus,
}) {
  return (
    <div className="grid grid-cols-4 gap-2 my-3">
      {slotOrder.map(slotKey => {
        const slot = MEAL_SLOTS[slotKey] || {}
        const kcal = mealsKcal[slotKey] || 0
        const isFocused = focusSlot === slotKey
        const isDimmed = focusSlot !== null && !isFocused
        const indicatorColor = kcal > 0 ? slotColors[slotKey] : 'rgba(156, 163, 175, 0.35)'

        return (
          <button
            key={slotKey}
            onClick={() => handleToggleFocus(slotKey)}
            type="button"
            aria-pressed={isFocused}
            aria-label={`${slot.labelFa}، ${formatFa(kcal)} کیلوکالری؛ نمایش در حلقه`}
            className={`flex flex-col items-center py-2.5 px-1 rounded-2xl transition-all duration-200 border cursor-pointer ${
              isFocused
                ? 'border-emerald-500 bg-emerald-500/10 shadow-2xs'
                : 'border-black/[0.03] dark:border-white/[0.04] bg-black/[0.025] dark:bg-white/[0.04] hover:bg-black/[0.05] dark:hover:bg-white/[0.07]'
            } ${isDimmed ? 'opacity-40' : 'opacity-100'}`}
          >
            {/* Top Colored Pill Line */}
            <div
              className="w-6 h-[3.5px] rounded-full mb-1.5 transition-colors"
              style={{ backgroundColor: indicatorColor }}
            />

            {/* Kcal Figure */}
            <span
              className={`text-[17px] font-black font-mono leading-tight mb-0.5 ${
                kcal > 0 ? 'text-[var(--label)]' : 'text-[var(--label-3)]'
              }`}
            >
              {formatFa(kcal)}
            </span>

            {/* Meal Label */}
            <span className="text-[11px] text-[var(--label-2)] font-medium">
              {slot.labelFa}
            </span>
          </button>
        )
      })}
    </div>
  )
}
