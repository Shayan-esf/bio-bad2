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

  return (
    <div className="card blue select-none mb-4" data-tone={isOver ? 'rose' : 'blue'}>
      {/* Top Header Row */}
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-[17px] font-black text-[var(--label)] m-0 leading-tight">
          کالری امروز
        </h2>

        {/* Goal Chip pill button */}
        <button
          type="button"
          onClick={onOpenGoals}
          className="px-3 py-1.5 rounded-full bg-black/[0.04] dark:bg-white/[0.08] hover:bg-black/[0.07] dark:hover:bg-white/[0.12] text-[var(--label)] text-xs font-bold flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer border border-black/5 dark:border-white/5"
        >
          <Icon name="sliders" size={13} className="text-[var(--label-2)]" />
          <span>هدف {formatFa(targetKcal)}</span>
        </button>
      </div>

      {compact ? (
        <div className="mt-2 flex items-center justify-between gap-2 rounded-xl bg-emerald-500/[0.08] px-3 py-2.5 text-xs">
          <div className="flex flex-wrap items-baseline gap-1.5">
            <strong className="text-base font-black tabular-nums text-emerald-700 dark:text-emerald-300">
              {formatFa(Math.round(eatenKcal || 0))}
            </strong>
            <span className="text-[11px] text-(--label-2)">از {formatFa(targetKcal)} کیلوکالری</span>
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
