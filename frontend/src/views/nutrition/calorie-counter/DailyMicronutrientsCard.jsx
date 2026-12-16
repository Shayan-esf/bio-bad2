import { useMemo } from 'react'
import { computeDailyMicronutrientSummary } from '@domains/nutrition/features/calories/calorie-model.js'
import { toFaNum } from '@domains/nutrition/features/calories/calorie-data.js'
import { CardHeader } from '@shared/ui'

export default function DailyMicronutrientsCard({ dayLogs }) {
  const summary = useMemo(() => computeDailyMicronutrientSummary(dayLogs), [dayLogs])

  if (!summary || summary.coveredItems === 0) return null

  const visibleNutrients = summary.nutrients.filter(n => n.total != null)
  if (visibleNutrients.length === 0) return null

  const partial = summary.coveredItems < summary.totalItems

  return (
    <section
      className="card flex flex-col gap-3 p-4 sm:p-5"
      aria-label="خلاصه ریزمغذی‌های امروز"
    >
      <CardHeader
        title="ریزمغذی‌های امروز"
        subtitle={
          partial
            ? `بر اساس ${toFaNum(summary.coveredItems)} از ${toFaNum(summary.totalItems)} مورد دارای دادهٔ ریزمغذی`
            : `پوشش کامل (${toFaNum(summary.coveredItems)} مورد ثبت‌شده)`
        }
        icon="sparkles"
        tone="teal"
        showOpen={false}
        className="!mb-0"
      />

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {visibleNutrients.map(n => {
          const pct = Math.min(100, n.percentOfTarget || 0)
          return (
            <div
              key={n.key}
              className="rounded-xl bg-(--surface-2)/85 border border-black/[0.04] dark:border-white/[0.06] px-2.5 py-2"
            >
              <div className="flex items-center justify-between gap-1 text-[11px]">
                <span className="font-bold text-(--label-2) truncate">{n.labelFa}</span>
                <span className="font-mono text-[10px] font-bold text-teal-700 dark:text-teal-300">
                  {toFaNum(n.percentOfTarget || 0)}٪
                </span>
              </div>
              <div className="mt-1 flex items-baseline gap-1 font-mono text-xs font-black text-(--label)">
                <span>{toFaNum(n.total)}</span>
                <span className="text-[9.5px] font-sans font-bold text-(--label-3)">
                  / {toFaNum(n.target)} {n.unitFa}
                </span>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/[0.08]">
                <div
                  className="h-full rounded-full bg-teal-500 transition-all"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          )
        })}
      </div>

      {partial && (
        <p className="m-0 text-[10.5px] leading-relaxed text-(--label-3)">
          برخی وعده‌های ترکیبی یا برنددار فاقد دادهٔ تأییدشدهٔ ریزمغذی هستند و در این جمع محاسبه نشده‌اند.
        </p>
      )}
    </section>
  )
}
