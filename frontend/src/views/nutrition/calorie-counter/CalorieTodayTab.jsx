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
  workoutBurnSummary,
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
  const activeWorkoutBurn = Math.max(0, Math.round(workoutBurnKcal || 0))
  const adjustedTargetKcal = targetKcal + activeWorkoutBurn
  const eatenKcal = Math.round(dayTotals?.kcal || 0)
  const remainingKcal = Math.max(0, Math.round(adjustedTargetKcal - eatenKcal))
  const remainingProtein = Math.max(0, Math.round((goals?.proteinGrams || 100) - (dayTotals?.protein || 0)))
  const netEnergy = Math.round(eatenKcal - activeWorkoutBurn)
  const balancePct = adjustedTargetKcal > 0 ? Math.min(100, Math.round((eatenKcal / adjustedTargetKcal) * 100)) : 0
  const primaryWorkoutSession = workoutBurnSummary?.sessions?.[0] || null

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

      {/* 5. Workout Burn (METs Net Active) & Remaining Energy Budget Card */}
      <section className="card emerald flex flex-col gap-3 p-4 sm:p-5" data-tone="emerald" aria-label="تراز خالص و بودجه باقیمانده">
        <CardHeader
          title="تراز انرژی امروز"
          subtitle={
            hasWorkoutToday
              ? `روز تمرین فعال · ${toFaNum(workoutBurnSummary?.durationMin || 0)} دقیقه (${toFaNum(workoutBurnSummary?.effectiveAvgMet || 0)} MET)`
              : 'بودجه باقیمانده امروز'
          }
          icon="flame"
          tone={hasWorkoutToday ? 'peach' : 'emerald'}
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
          <button
            type="button"
            disabled={!primaryWorkoutSession?.id}
            onClick={() => primaryWorkoutSession?.id && nav?.('/workout/report/' + encodeURIComponent(primaryWorkoutSession.id))}
            className={`rounded-xl border px-2 py-2.5 text-center transition-colors ${
              activeWorkoutBurn > 0
                ? 'border-orange-500/20 bg-orange-500/[0.08] cursor-pointer hover:bg-orange-500/[0.13]'
                : 'border-black/[0.04] bg-(--surface-2)/85 dark:border-white/[0.06] cursor-default'
            }`}
          >
            <div className="text-[10.5px] text-(--label-2)">خالص تمرین (METs)</div>
            <strong className={`mt-1 block text-sm font-black tabular-nums ${
              activeWorkoutBurn > 0 ? 'text-orange-700 dark:text-orange-300' : 'text-(--label-2)'
            }`}>
              {activeWorkoutBurn > 0 ? `+${toFaNum(activeWorkoutBurn)}` : '۰'}
            </strong>
          </button>
          <div className="rounded-xl bg-(--surface-2)/85 border border-black/[0.04] dark:border-white/[0.06] px-2 py-2.5">
            <div className="text-[10.5px] text-(--label-2)">تراز خالص امروز</div>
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

        {/* Dynamic Energy Balance Progress Bar when workout burn is active */}
        {activeWorkoutBurn > 0 && (
          <div className="rounded-2xl border border-orange-500/15 bg-(--surface-2)/75 px-3 py-2.5 flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span className="font-bold text-(--label)">
                دریافتی {toFaNum(eatenKcal)} از {toFaNum(adjustedTargetKcal)} کیلوکالری
              </span>
              <span className="font-extrabold tabular-nums text-emerald-700 dark:text-emerald-300">
                {toFaNum(remainingKcal)} مانده
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/[0.08]">
              <div
                className="h-full rounded-full bg-gradient-to-l from-orange-500 via-emerald-500 to-teal-500 transition-all duration-500"
                style={{ width: `${balancePct}%` }}
              />
            </div>
            <div className="flex items-center justify-between gap-2 text-[10.5px] text-(--label-2)">
              <span>
                هدف پایه {toFaNum(targetKcal)} + {toFaNum(activeWorkoutBurn)} خالص فعال
              </span>
              {primaryWorkoutSession?.id && (
                <button
                  type="button"
                  onClick={() => nav?.('/workout/report/' + encodeURIComponent(primaryWorkoutSession.id))}
                  className="cursor-pointer bg-transparent border-0 p-0 font-bold text-orange-700 dark:text-orange-300 hover:underline"
                >
                  گزارش تمرین ←
                </button>
              )}
            </div>
          </div>
        )}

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
