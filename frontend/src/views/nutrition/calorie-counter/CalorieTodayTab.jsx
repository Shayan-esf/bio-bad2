import {
  CaloriesQuickActionsCard,
  CaloriesLogSection,
  CaloriesStreakCard,
} from '@domains/nutrition/index.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { toFaNum } from '@domains/nutrition/features/calories/calorie-data.js'
import { CardHeader } from '@shared/ui'
import Icon from '@shared/ui/Icon.jsx'
import CalorieDateStrip from './CalorieDateStrip.jsx'
import CalorieCoachRegimenBadge from './CalorieCoachRegimenBadge.jsx'
import CalorieCrossSyncPanel from './CalorieCrossSyncPanel.jsx'
import DailyMicronutrientsCard from './DailyMicronutrientsCard.jsx'

export default function CalorieTodayTab({
  selectedDate,
  setSelectedDate,
  S,
  todayRegimenData,
  goals,
  dayTotals,
  hasWorkoutToday,
  workoutBurnKcal,
  nav,
  handleOpenScan,
  handleOpenManual,
  handleOpenSuggest,
  handleOpenQuickMacro,
  currentDayLogs,
  handleEditItem,
  handleDeleteItem,
  handleToggleConsumed,
  days,
  waterGlasses,
  realStreak,
  handleUpdateWater,
  handleLogWaterMl,
  syncedInputs,
  activeRestrictions,
  medicationHints,
  glp1Guardrails,
  fastingStatus,
  hydrationSync,
  handleToggleExcludeSyncedItem,
}) {
  const targetKcal = goals?.targetKcal || 2000
  const remainingKcal = Math.max(0, Math.round(targetKcal - (dayTotals?.kcal || 0)))
  const remainingProtein = Math.max(0, Math.round((goals?.proteinGrams || 100) - (dayTotals?.protein || 0)))
  const netEnergy = Math.round((dayTotals?.kcal || 0) - workoutBurnKcal)

  return (
    <div className="flex flex-col gap-3.5 [&_.card]:mb-0">
      {/* 1. Date Selector Week Strip */}
      <CalorieDateStrip
        selectedDate={selectedDate}
        setSelectedDate={setSelectedDate}
        S={S}
      />

      {selectedDate === todayISO() && (
        <CaloriesQuickActionsCard
          selectedDate={selectedDate}
          onOpenScan={() => handleOpenScan('lunch')}
          onOpenManualEntry={() => handleOpenManual('lunch')}
        />
      )}

      {/* 3. Active Coach Regimen Badge */}
      <CalorieCoachRegimenBadge
        todayRegimenData={todayRegimenData}
        S={S}
        goals={goals}
        nav={nav}
      />

      {/* 4. Cross-Module Sync & Guardrails (Fasting, Diet Restrictions, Supplements, Caffeine, GLP-1, Hydration) */}
      <CalorieCrossSyncPanel
        syncedInputs={syncedInputs}
        activeRestrictions={activeRestrictions}
        medicationHints={medicationHints}
        glp1Guardrails={glp1Guardrails}
        fastingStatus={fastingStatus}
        hydrationSync={hydrationSync}
        onToggleExcludeSyncedItem={handleToggleExcludeSyncedItem}
        nav={nav}
      />

      {/* 5. Workout Burn & Remaining Macro Budget Card */}
      <section className="card emerald flex flex-col gap-3 p-4 sm:p-5" data-tone="emerald" aria-label="تراز خالص و بودجه باقیمانده">
        <CardHeader
          title="تراز انرژی امروز"
          subtitle={hasWorkoutToday ? 'روز تمرین فعال' : 'بودجه باقیمانده امروز'}
          icon="flame"
          tone="emerald"
          showOpen={false}
          className="!mb-0"
          actions={
            <button
              type="button"
              onClick={() => handleOpenSuggest('dinner')}
              className="shrink-0 cursor-pointer rounded-xl bg-emerald-500/12 px-2.5 py-1.5 text-[11px] font-bold text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-300"
            >
              پیشنهاد وعده
            </button>
          }
        />

        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl bg-(--surface-2)/85 border border-black/[0.04] dark:border-white/[0.06] px-2 py-2.5">
            <div className="text-[10.5px] text-(--label-2)">تمرین امروز</div>
            <strong className="mt-1 block text-sm font-black tabular-nums text-emerald-700 dark:text-emerald-300">
              {workoutBurnKcal > 0 ? `${toFaNum(workoutBurnKcal)}-` : '۰'}
            </strong>
          </div>
          <div className="rounded-xl bg-(--surface-2)/85 border border-black/[0.04] dark:border-white/[0.06] px-2 py-2.5">
            <div className="text-[10.5px] text-(--label-2)">خالص مصرفی</div>
            <strong className="mt-1 block text-sm font-black tabular-nums text-(--label)">
              {toFaNum(Math.max(0, netEnergy))}
            </strong>
          </div>
          <div className="rounded-xl bg-(--surface-2)/85 border border-black/[0.04] dark:border-white/[0.06] px-2 py-2.5">
            <div className="text-[10.5px] text-(--label-2)">پروتئین مانده</div>
            <strong className="mt-1 block text-sm font-black tabular-nums text-emerald-700 dark:text-emerald-300">
              {toFaNum(remainingProtein)} گرم
            </strong>
          </div>
        </div>

        {remainingKcal > 0 && remainingProtein > 15 && (
          <div className="flex items-center justify-between gap-2 rounded-xl bg-(--surface-2)/75 border border-black/[0.04] dark:border-white/[0.06] px-3 py-2 text-[11px] text-(--label-2)">
            <span>
              برای تکمیل هدف امروز <strong className="text-(--label)">{toFaNum(remainingKcal)} کالری</strong> و{' '}
              <strong className="text-emerald-700 dark:text-emerald-300">{toFaNum(remainingProtein)} گرم پروتئین</strong> مانده است.
            </span>
          </div>
        )}

        {/* Quick Add Free Macros/Kcal Button */}
        <button
          type="button"
          onClick={() => handleOpenQuickMacro?.('snack')}
          className="flex min-h-10 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed border-(--sep) bg-(--surface-2)/75 px-3 text-xs font-bold text-(--label) transition-colors hover:bg-(--surface-2)"
        >
          <Icon name="bolt" size={14} className="text-emerald-600 dark:text-emerald-400" />
          <span>ثبت سریع عدد آزاد (کالری و ماکرو بدون جست‌وجو)</span>
        </button>
      </section>

      {/* 6. Meal Slots & Logged Food Items */}
      <CaloriesLogSection
        dayLogs={currentDayLogs}
        targetKcal={targetKcal}
        onAddFood={slotKey => handleOpenManual(slotKey)}
        onEditFood={handleEditItem}
        onDeleteFood={handleDeleteItem}
        onToggleConsumed={handleToggleConsumed}
        onScanFood={slotKey => handleOpenScan(slotKey)}
      />

      {/* 6b. Daily Micronutrient Summary (with transparent coverage indicator) */}
      <DailyMicronutrientsCard dayLogs={currentDayLogs} />

      {/* 6. Streak & Shared Water Tracker */}
      <CaloriesStreakCard
        selectedDate={selectedDate}
        days={days}
        goals={goals}
        waterGlasses={waterGlasses}
        streakDays={realStreak.streakDays}
        bestStreakDays={realStreak.bestStreakDays}
        goalKcal={targetKcal}
        onUpdateWater={handleUpdateWater}
        onLogWaterMl={handleLogWaterMl}
        onOpenHydration={() => nav?.('/hydration')}
      />
    </div>
  )
}
