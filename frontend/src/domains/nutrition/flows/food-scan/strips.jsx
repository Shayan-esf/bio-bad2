import { toFaNum, MEAL_SLOTS } from '../../features/calories/calorie-data.js'

export function GoalSyncStrip({ dayTotals, targetKcal, remainingKcalAfter }) {
  return (
    <div className="px-4 py-2 bg-[var(--surface-3)] border-b border-black/5 dark:border-white/5 flex items-center justify-between text-xs">
      <div className="flex items-center gap-2">
        <span className="font-bold text-[var(--label-2)]">هدف روز:</span>
        <span className="font-mono font-black text-[var(--label)]">
          {toFaNum(dayTotals.kcal || 0)} / {toFaNum(targetKcal)} کالری
        </span>
      </div>

      <div className="flex items-center gap-1.5 font-bold">
        <span className="text-[var(--label-2)]">پس از این وعده:</span>
        <span
          className={`font-mono font-black ${
            remainingKcalAfter >= 0
              ? 'text-emerald-600 dark:text-emerald-400'
              : 'text-amber-600 dark:text-amber-400'
          }`}
        >
          {remainingKcalAfter >= 0
            ? `${toFaNum(remainingKcalAfter)} کالری مانده`
            : `${toFaNum(Math.abs(remainingKcalAfter))} کالری مازاد`}
        </span>
      </div>
    </div>
  )
}

export function SlotSelectorStrip({ selectedSlot, onSelectSlot }) {
  return (
    <div className="px-4 py-2 bg-[var(--surface-2)] border-b border-black/5 dark:border-white/5 flex items-center justify-between">
      <span className="text-xs font-black text-[var(--label-2)]">وعده هدف:</span>
      <div className="flex items-center gap-1.5">
        {['breakfast', 'lunch', 'dinner', 'snack'].map(s => {
          const info = MEAL_SLOTS[s]
          const active = selectedSlot === s
          return (
            <button
              key={s}
              type="button"
              onClick={() => onSelectSlot(s)}
              className={`px-3 py-1 rounded-xl text-xs font-black transition-all cursor-pointer ${
                active
                  ? 'bg-emerald-600 text-white shadow-2xs'
                  : 'bg-[var(--surface)] text-[var(--label-2)] hover:text-[var(--label)] border border-black/5 dark:border-white/5'
              }`}
            >
              {info.labelFa}
            </button>
          )
        })}
      </div>
    </div>
  )
}
