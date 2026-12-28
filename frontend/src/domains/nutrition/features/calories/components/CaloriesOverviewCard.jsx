import Icon from '@shared/ui/Icon.jsx'
import { formatFa } from './calories-overview/calories-overview-model.js'
import { useCaloriesOverview } from './calories-overview/useCaloriesOverview.js'
import CaloriesGaugeRing from './calories-overview/CaloriesGaugeRing.jsx'
import CaloriesMealGrid from './calories-overview/CaloriesMealGrid.jsx'
import CaloriesMacroBars from './calories-overview/CaloriesMacroBars.jsx'

export default function CaloriesOverviewCard({
  dayTotals,
  goals,
  tdee = 2300,
  workoutBurnKcal = 0,
  workoutBurnSummary = null,
  onSelectSlot,
  onOpenGoals,
  compact = false,
}) {
  const vm = useCaloriesOverview({ dayTotals, goals, tdee })
  const {
    isOver,
    eatenKcal,
    remainingKcal,
    overshootKcal,
    targetKcal,
    focusSlot,
    mealsKcal,
    slotOrder,
    slotColors,
    handleToggleFocus,
    targetProtein,
    targetCarbs,
    targetFat,
  } = vm

  const activeBurn = Math.max(0, Math.round(Number(workoutBurnKcal) || 0))
  const adjustedBudget = targetKcal + activeBurn

  return (
    <div className="card emerald select-none mb-4" data-tone={isOver ? 'rose' : 'emerald'}>
      {/* Top Header Row */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 min-w-0">
          <h2 className="text-[17px] font-black text-[var(--label)] m-0 leading-tight">
            کالری امروز
          </h2>
          {activeBurn > 0 && (
            <span
              className="inline-flex items-center gap-1 rounded-full bg-orange-500/12 border border-orange-500/20 px-2 py-0.5 text-[10.5px] font-extrabold text-orange-700 dark:text-orange-300 tabular-nums shrink-0"
              title="کالری خالص فعال تمرین (محاسبه‌شده با METs)"
            >
              <Icon name="flame" size={11} />
              <span>+{formatFa(activeBurn)} تمرین</span>
            </span>
          )}
        </div>

        {/* Goal Chip pill button */}
        <button
          type="button"
          onClick={onOpenGoals}
          className="px-3 py-1.5 rounded-full bg-emerald-500/10 hover:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer border border-emerald-500/15"
        >
          <Icon name="sliders" size={13} />
          <span>هدف {formatFa(targetKcal)}</span>
        </button>
      </div>

      {compact ? (
        <div className="mt-2 flex items-center justify-between gap-2 rounded-xl bg-emerald-500/[0.08] px-3 py-2.5 text-xs">
          <div className="flex flex-wrap items-baseline gap-1.5">
            <strong className="text-base font-black tabular-nums text-emerald-700 dark:text-emerald-300">
              {formatFa(Math.round(eatenKcal || 0))}
            </strong>
            <span className="text-[11px] text-(--label-2)">
              از {formatFa(activeBurn > 0 ? adjustedBudget : targetKcal)} کیلوکالری
            </span>
          </div>
          <span className={`shrink-0 rounded-lg px-2 py-0.5 text-[11px] font-black tabular-nums ${
            isOver
              ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
              : 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-200'
          }`}>
            {isOver
              ? `${formatFa(Math.round(overshootKcal || 0))} اضافه`
              : `${formatFa(Math.round(remainingKcal || 0))} مانده`}
          </span>
        </div>
      ) : (
        <>
          {activeBurn > 0 && (
            <div className="mb-3 flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5 rounded-2xl border border-orange-500/20 bg-gradient-to-l from-orange-500/[0.09] via-amber-500/[0.04] to-transparent px-3 py-2 text-[11px]">
              <div className="flex min-w-0 flex-1 items-center gap-2">
                <span className="grid size-6 shrink-0 place-items-center rounded-lg bg-orange-500/15 text-orange-600 dark:text-orange-300">
                  <Icon name="flame" size={13} />
                </span>
                <span className="font-bold leading-snug text-[var(--label)]">
                  امروز <strong className="text-orange-700 dark:text-orange-300 tabular-nums">+{formatFa(activeBurn)} کالری</strong> خالص فعال سوزاندی
                  {workoutBurnSummary?.effectiveAvgMet > 0 && (
                    <span className="text-[var(--label-2)] font-semibold">
                      {' · '}<span dir="ltr">{formatFa(workoutBurnSummary.effectiveAvgMet)} MET</span>
                    </span>
                  )}
                </span>
              </div>
              <span className="ms-auto shrink-0 rounded-lg bg-white/70 dark:bg-black/25 px-2 py-0.5 text-[10.5px] font-extrabold text-(--label) tabular-nums">
                بودجه {formatFa(adjustedBudget)}
              </span>
            </div>
          )}

          {/* Circular Gauge Ring with Center Readout */}
          <CaloriesGaugeRing vm={vm} onSelectSlot={onSelectSlot} />

          {/* 4 Meal Cards Grid (In RTL: Breakfast on Right, Snack on Left) */}
          <CaloriesMealGrid
            slotOrder={slotOrder}
            mealsKcal={mealsKcal}
            focusSlot={focusSlot}
            slotColors={slotColors}
            handleToggleFocus={handleToggleFocus}
          />

          {/* Macro Progress Bars */}
          <CaloriesMacroBars
            dayTotals={dayTotals}
            targetProtein={targetProtein}
            targetCarbs={targetCarbs}
            targetFat={targetFat}
            targetKcal={targetKcal}
          />
        </>
      )}
    </div>
  )
}
