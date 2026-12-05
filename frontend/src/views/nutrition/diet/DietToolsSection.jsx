import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import FastingControlCard from '@domains/today/features/fasting/FastingControlCard.jsx'
import { DietAssessmentCta, DietUTurnCard } from '@domains/nutrition/index.js'
import SmartFoodSwapCard from './tools/SmartFoodSwapCard.jsx'
import TdeeMacroCalculatorCard from './tools/TdeeMacroCalculatorCard.jsx'
import MealPrepTimingCard from './tools/MealPrepTimingCard.jsx'
import SatietyDigestionCard from './tools/SatietyDigestionCard.jsx'
import GroceryListCard from './tools/GroceryListCard.jsx'
import CalorieBankingCard from './tools/CalorieBankingCard.jsx'

export default function DietToolsSection({
  S,
  plan,
  todayRegimen,
  currentDayIdx,
  isFa,
  uTurnLogs,
  todayTemptationScore,
  onNavigateTemptations,
  onAddUTurnLog,
  onDeleteUTurnLog,
  onApplyTdeeTargets,
  onApplyBanking,
  onUpdateMealTiming,
  onUpdatePrepChecklist,
  onToggleGroceryChecked,
  onClearGroceryChecked,
  onAddSatietyLog,
  onDeleteSatietyLog,
  onToast,
}) {
  const mealTiming = S?.dietPlan?.mealTiming || null
  const prepChecklist = S?.dietPlan?.prepChecklist || null
  const groceryChecked = S?.dietPlan?.groceryChecked || []
  const satietyLogs = S?.dietPlan?.satietyLogs || []

  return (
    <section className="mb-4 space-y-3" aria-label={isFa ? 'ابزارهای همراه رژیم' : 'Diet tools'}>
      <SmartFoodSwapCard todayRegimen={todayRegimen} isFa={isFa} />

      <GroceryListCard
        plan={plan}
        currentDayIdx={currentDayIdx}
        checkedIds={groceryChecked}
        isFa={isFa}
        onToggleChecked={onToggleGroceryChecked}
        onClearChecked={onClearGroceryChecked}
        onCopySuccess={onToast}
      />

      <CalorieBankingCard
        plan={plan}
        isFa={isFa}
        onApplyBanking={onApplyBanking}
      />

      <TdeeMacroCalculatorCard
        profile={S?.profile}
        isFa={isFa}
        onApplyTargets={onApplyTdeeTargets}
      />

      <MealPrepTimingCard
        timing={mealTiming}
        checklist={prepChecklist}
        plan={plan}
        currentDayIdx={currentDayIdx}
        isFa={isFa}
        onUpdateTiming={onUpdateMealTiming}
        onUpdateChecklist={onUpdatePrepChecklist}
      />

      <SatietyDigestionCard
        logs={satietyLogs}
        isFa={isFa}
        onAddLog={onAddSatietyLog}
        onDeleteLog={onDeleteSatietyLog}
      />

      <DietAssessmentCta />

      <FastingControlCard S={S} />

      <DietUTurnCard
        logs={uTurnLogs}
        onAddLog={onAddUTurnLog}
        onDeleteLog={onDeleteUTurnLog}
      />

      {/* Temptations Resistance Tracker */}
      <button
        type="button"
        onClick={onNavigateTemptations}
        className="card emerald group block w-full cursor-pointer rounded-3xl border border-emerald-500/15 bg-[var(--surface-1)] p-4 text-start shadow-sm transition-all hover:border-emerald-500/35 active:scale-[0.99]"
        data-tone="emerald"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/12 text-emerald-600 ring-1 ring-emerald-500/20 dark:text-emerald-400">
              <Icon name="shieldCheck" size={20} />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <strong className="text-sm font-black text-[var(--label)]">
                  {isFa ? 'مدیریت وسوسه' : 'Craving management'}
                </strong>
                <span className="rounded-full bg-emerald-500/12 px-2 py-0.5 text-[10px] font-extrabold text-emerald-700 dark:text-emerald-300">
                  {isFa ? 'مقاومت غذایی' : 'Craving shield'}
                </span>
              </div>
              <p className="mb-0 mt-0.5 text-[11.5px] text-[var(--label-2)]">
                {isFa ? 'ثبت لحظه‌های وسوسه و امتیاز مقاومت امروز' : 'Log cravings and track your daily resistance'}
              </p>
            </div>
          </div>
          <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-700 transition-transform group-hover:-translate-x-0.5 dark:text-emerald-300">
            <Icon name="chevronLeft" size={16} />
          </span>
        </div>

        <div className="mt-3 rounded-2xl bg-emerald-500/[0.06] px-3 py-2.5">
          <div className="mb-1.5 flex items-center justify-between gap-2 text-[11px]">
            <span className="font-bold text-[var(--label-2)]">
              {isFa ? 'امتیاز مقاومت امروز' : 'Today’s resistance score'}
            </span>
            <span className="font-black tabular-nums text-emerald-700 dark:text-emerald-300">
              {isFa ? `${toPersianDigits(todayTemptationScore)} از ${toPersianDigits(60)}` : `${todayTemptationScore} / 60`}
            </span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-emerald-500/15">
            <div
              className="h-full rounded-full bg-emerald-600 transition-all dark:bg-emerald-400"
              style={{ width: `${Math.min(100, Math.round((todayTemptationScore / 60) * 100))}%` }}
            />
          </div>
        </div>
      </button>
    </section>
  )
}
