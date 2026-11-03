import { toFaNum } from '@domains/nutrition/features/calories/calorie-data.js'

export default function PortionSheetGlycemicGauges({
  giText,
  giValue,
  giPercent,
  glText,
  glValue,
  glPercent,
}) {
  return (
    <div className="rounded-2xl bg-[var(--surface-2)]/60 dark:bg-white/[0.02] border border-black/5 dark:border-white/5 p-4 space-y-4">
      {/* GI Gauge */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs font-black">
          <span className="text-[var(--label)]">شاخص گلایسمی (GI)</span>
          <div className="text-[var(--label-2)] flex items-center gap-1">
            <span>{giText}</span>
            <span className="font-mono font-bold text-[11px]">({toFaNum(giValue)})</span>
          </div>
        </div>

        <div className="relative pt-3 pb-0.5">
          <div
            className="absolute top-0 -translate-x-1/2 text-[10px] text-[var(--label)] transition-all duration-300 pointer-events-none"
            style={{ left: `${giPercent}%` }}
          >
            ▼
          </div>
          <div className="h-2 w-full rounded-full overflow-hidden flex gap-0.5 bg-black/5 dark:bg-white/5 p-0.5">
            <div className="h-full flex-1 rounded-s-full bg-emerald-600" title="خیلی کم (< 35)" />
            <div className="h-full flex-1 bg-emerald-400" title="کم (35-55)" />
            <div className="h-full flex-1 bg-amber-400" title="متوسط (55-70)" />
            <div className="h-full flex-1 bg-orange-500" title="بالا (70-85)" />
            <div className="h-full flex-1 rounded-e-full bg-rose-700" title="خیلی بالا (> 85)" />
          </div>
        </div>
      </div>

      {/* GL Gauge */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs font-black">
          <span className="text-[var(--label)]">بار گلایسمی (GL)</span>
          <div className="text-[var(--label-2)] flex items-center gap-1">
            <span>{glText}</span>
            <span className="font-mono font-bold text-[11px]">({toFaNum(glValue)})</span>
          </div>
        </div>

        <div className="relative pt-3 pb-0.5">
          <div
            className="absolute top-0 -translate-x-1/2 text-[10px] text-[var(--label)] transition-all duration-300 pointer-events-none"
            style={{ left: `${glPercent}%` }}
          >
            ▼
          </div>
          <div className="h-2 w-full rounded-full overflow-hidden flex gap-0.5 bg-black/5 dark:bg-white/5 p-0.5">
            <div className="h-full flex-1 rounded-s-full bg-emerald-600" title="خیلی کم (< 5)" />
            <div className="h-full flex-1 bg-emerald-400" title="کم (5-10)" />
            <div className="h-full flex-1 bg-amber-400" title="متوسط (10-15)" />
            <div className="h-full flex-1 bg-orange-500" title="زیاد (15-20)" />
            <div className="h-full flex-1 rounded-e-full bg-rose-700" title="خیلی زیاد (> 20)" />
          </div>
        </div>
      </div>
    </div>
  )
}