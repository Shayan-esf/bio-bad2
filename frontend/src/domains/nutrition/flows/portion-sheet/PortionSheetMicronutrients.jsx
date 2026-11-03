import { toFaNum } from '@domains/nutrition/features/calories/calorie-data.js'

export default function PortionSheetMicronutrients({ microChips }) {
  return (
    <div className="space-y-2">
      <div className="text-xs font-black text-[var(--label)] text-right">
        مواد مغذی اضافی
      </div>

      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
        {microChips.map(m => (
          <div
            key={m.labelEn}
            className="shrink-0 px-3 py-2 rounded-xl bg-teal-500/5 dark:bg-teal-950/20 border border-teal-500/15 text-center min-w-[70px]"
          >
            <span className="block text-[10px] font-bold text-teal-700 dark:text-teal-300">
              {m.labelEn}
            </span>
            <span className="block text-xs font-black font-mono text-[var(--label)] mt-0.5">
              {toFaNum(m.value)}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}