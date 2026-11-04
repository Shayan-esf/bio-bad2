import { toFaNum } from '@domains/nutrition/features/calories/calorie-data.js'

export default function PortionSheetMicronutrients({ microChips }) {
  if (!microChips.length) return null

  return (
    <div className="space-y-2">
      <div className="text-xs font-black text-[var(--label)] text-right">
        ریزمغذی‌ها
      </div>

      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
        {microChips.map(m => (
          <div
            key={m.key}
            className="shrink-0 px-3 py-2 rounded-2xl bg-gradient-to-br from-teal-500/10 to-emerald-500/5 dark:from-teal-950/50 dark:to-emerald-950/20 backdrop-blur-md border border-teal-500/15 shadow-sm text-center min-w-[70px]"
          >
            <span className="block text-[10px] font-bold text-teal-700 dark:text-teal-300">
              {m.labelFa}
            </span>
            <span className="block text-xs font-black font-mono text-[var(--label)] mt-0.5">
              {toFaNum(m.value)}
              <span className="text-[9px] font-bold text-[var(--label-2)]"> {m.unit}</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
