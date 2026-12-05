import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function DietSlotTabs({ slots, meals, selectedSlot, onSelect }) {
  return (
    <div className="grid grid-cols-4 gap-2">
      {slots.map(s => {
        const count = meals?.[s.key]?.length || 0
        const isSelected = selectedSlot === s.key
        const slotKcal = Math.round((meals?.[s.key] || []).reduce((acc, it) => acc + (Number(it.kcal) || 0), 0))

        return (
          <button
            key={s.key}
            type="button"
            onClick={() => onSelect(s.key)}
            className={`flex min-h-16 cursor-pointer flex-col justify-between rounded-2xl border p-2.5 text-start transition-all ${
              isSelected
                ? 'border-emerald-600 bg-emerald-600 text-white shadow-sm'
                : 'border-[var(--sep)] bg-[var(--surface-1)] text-[var(--label)] hover:border-emerald-500/35'
            }`}
          >
            <div className="flex items-center justify-between gap-1">
              <span className={`flex size-6 items-center justify-center rounded-lg ${
                isSelected ? 'bg-white/20 text-white' : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
              }`}>
                <Icon name={s.icon || 'utensils'} size={13} />
              </span>
              <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-black leading-none tabular-nums ${
                isSelected ? 'bg-white/20 text-white' : 'bg-[var(--surface-2)] text-[var(--label-2)]'
              }`}>
                {toPersianDigits(count)}
              </span>
            </div>
            <div className="mt-1.5">
              <div className="truncate text-[11.5px] font-black leading-tight">{s.label}</div>
              <div className={`mt-0.5 text-[10px] font-bold tabular-nums ${
                isSelected ? 'text-white/85' : 'text-[var(--label-2)]'
              }`}>
                {toPersianDigits(slotKcal)} کالری
              </div>
            </div>
          </button>
        )
      })}
    </div>
  )
}
