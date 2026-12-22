import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { t } from '@shared/lib/i18n/i18n.js'
import { DayDetailCard } from './diet/DayDetailCard.jsx'
import { DayMealsCard } from './diet/DayMealsCard.jsx'

export function DietPlanTabBar({ activeTab, setActiveTab, isFa }) {
  return (
    <div
      role="tablist"
      aria-label={t("Diet plan sections")}
      className="mb-4 grid grid-cols-2 gap-1.5 rounded-2xl border border-emerald-500/15 bg-[var(--surface-1)] p-1.5 shadow-2xs"
    >
      <button
        type="button"
        role="tab"
        aria-selected={activeTab === 'plan'}
        onClick={() => setActiveTab('plan')}
        className={`flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl px-3 text-xs font-black transition-all ${
          activeTab === 'plan'
            ? 'bg-emerald-600 text-white shadow-sm'
            : 'text-[var(--label-2)] hover:bg-emerald-500/10 hover:text-emerald-700 dark:hover:text-emerald-300'
        }`}
      >
        <IllustratedIcon name="dietPlan" size={22} />
        <span>{t("Meal plan")}</span>
      </button>

      <button
        type="button"
        role="tab"
        aria-selected={activeTab === 'tools'}
        onClick={() => setActiveTab('tools')}
        className={`flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl px-3 text-xs font-black transition-all ${
          activeTab === 'tools'
            ? 'bg-emerald-600 text-white shadow-sm'
            : 'text-[var(--label-2)] hover:bg-emerald-500/10 hover:text-emerald-700 dark:hover:text-emerald-300'
        }`}
      >
        <IllustratedIcon name="sparkles" size={22} />
        <span>{t("Diet tools")}</span>
        <span
          className={`rounded-full px-1.5 py-0.5 text-[10px] font-black leading-none tabular-nums ${
            activeTab === 'tools'
              ? 'bg-white/20 text-white'
              : 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
          }`}
        >
          {isFa ? toPersianDigits(10) : '10'}
        </span>
      </button>
    </div>
  )
}

export function DietPlanActiveDaySection({
  activeDayRegimen,
  activeDayTotals,
  todayActualNutrition,
  todayCalorieLogs,
  selectedDayIdx,
  currentDayIdx,
  isEditingCeiling,
  tempCeilingInput,
  setTempCeilingInput,
  setIsEditingCeiling,
  handleUpdateCalorieCeiling,
  setEditingDayIdx,
  setIsCopyDayOpen,
  handleSyncSelectedDayGoals,
  handleLogSelectedDayMeals,
  setSwapTarget,
  handleLogSingleMeal,
}) {
  if (!activeDayRegimen) return null
  return (
    <>
      <DayDetailCard
        activeDayRegimen={activeDayRegimen}
        activeDayTotals={activeDayTotals}
        todayActualNutrition={todayActualNutrition}
        selectedDayIdx={selectedDayIdx}
        currentDayIdx={currentDayIdx}
        isEditingCeiling={isEditingCeiling}
        tempCeilingInput={tempCeilingInput}
        onTempCeilingChange={setTempCeilingInput}
        onStartCeilingEdit={() => {
          setTempCeilingInput(String(activeDayRegimen.targetKcal || 2000))
          setIsEditingCeiling(true)
        }}
        onCancelCeiling={() => setIsEditingCeiling(false)}
        onSaveCeiling={handleUpdateCalorieCeiling}
        onEditDay={() => setEditingDayIdx(selectedDayIdx)}
        onOpenCopyDay={() => setIsCopyDayOpen(true)}
        onSyncGoals={handleSyncSelectedDayGoals}
        onLogMeals={handleLogSelectedDayMeals}
      />

      <DayMealsCard
        activeDayRegimen={activeDayRegimen}
        todayCalorieLogs={todayCalorieLogs}
        isToday={selectedDayIdx === currentDayIdx}
        onEditDay={() => setEditingDayIdx(selectedDayIdx)}
        onOpenSwap={(slotKey, itemIndex, item) => setSwapTarget({ slotKey, itemIndex, item })}
        onLogSingleMeal={handleLogSingleMeal}
      />
    </>
  )
}
