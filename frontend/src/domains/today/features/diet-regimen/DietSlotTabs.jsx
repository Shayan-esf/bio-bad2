import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function DietSlotTabs({ slots, meals, selectedSlot, onSelect }) {
  return (
    <div className="grid grid-cols-4 gap-2">
      {slots.map(s => {
        const count = meals?.[s.key]?.length || 0
        const isSelected = selectedSlot === s.key
        const slotKcal = (meals?.[s.key] || []).reduce((acc, it) => acc + (it.kcal || 0), 0)

        return (
          <button
            key={s.key}
            type="button"
            onClick={() => onSelect(s.key)}
            className={`p-3 rounded-2xl text-right transition-all cursor-pointer border ${
              isSelected
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-md scale-[1.01]'
                : 'bg-[var(--surface-1)] text-[var(--label-2)] border-black/5 dark:border-white/5 hover:bg-[var(--surface-2)]'
            }`}
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-black">{s.label}</span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-full bg-black/10 dark:bg-white/10">
                {toPersianDigits(count)}
              </span>
            </div>
            <div className="text-[11px] font-mono opacity-80">
              {toPersianDigits(slotKcal)} kcal
            </div>
          </button>
        )
      })}
    </div>
  )
}
