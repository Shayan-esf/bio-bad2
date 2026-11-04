import Icon from '@shared/ui/Icon.jsx'
import { toFaNum, MEAL_SLOTS } from '../../features/calories/calorie-data.js'

const SLOT_ORDER = ['breakfast', 'lunch', 'dinner', 'snack']

// Both strips are bare content; FoodScanFlow puts them on one row so the sheet keeps one band, not three.
export function GoalSyncStrip({ targetKcal, remainingKcalAfter }) {
  const over = remainingKcalAfter < 0

  return (
    <div className="flex items-baseline gap-1.5 whitespace-nowrap">
      <span className={`font-mono font-black ${over ? 'text-amber-600 dark:text-amber-400' : 'text-[var(--label)]'}`}>
        {over ? `${toFaNum(Math.abs(remainingKcalAfter))} مازاد` : `${toFaNum(remainingKcalAfter)} مانده`}
      </span>
      <span className="text-[10.5px] font-bold text-[var(--label-3)]">
        / {toFaNum(targetKcal)} هدف روز
      </span>
    </div>
  )
}

export function SlotSelectorStrip({ selectedSlot, onSelectSlot }) {
  return (
    <div className="flex items-center gap-1">
      {SLOT_ORDER.map(s => {
        const info = MEAL_SLOTS[s]
        const active = selectedSlot === s
        return (
          <button
            key={s}
            type="button"
            onClick={() => onSelectSlot(s)}
            title={info.labelFa}
            className={`px-2 py-1 rounded-lg text-[10.5px] font-black transition-all cursor-pointer flex items-center gap-1 ${
              active
                ? 'bg-emerald-600 text-white'
                : 'text-[var(--label-3)] hover:text-[var(--label)]'
            }`}
          >
            <Icon name={info.icon} size={12} />
            <span>{info.labelFa}</span>
          </button>
        )
      })}
    </div>
  )
}
