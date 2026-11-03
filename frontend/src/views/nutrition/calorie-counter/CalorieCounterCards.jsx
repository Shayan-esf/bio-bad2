import {
  CaloriesOverviewCard,
  CaloriesQuickActionsCard,
  CaloriesLogSection,
  CaloriesBadgesCard,
  CaloriesTrendCard,
  CaloriesBalanceTrendCard,
  CaloriesStreakCard,
  CaloriesVideoCard,
} from '@domains/nutrition/index.js'

export default function CalorieCounterCards({
  dayTotals,
  goals,
  handleOpenManual,
  setActiveFlow,
  handleOpenScan,
  handleOpenSuggest,
  currentDayLogs,
  handleEditItem,
  handleDeleteItem,
  handleToggleConsumed,
  waterGlasses,
  realStreak,
  selectedDate,
  S,
  days,
  handleUpdateWater,
}) {
  return (
    <>
          {/* 3. Overview Card (Ring & Macro bars) */}
          <CaloriesOverviewCard
            dayTotals={dayTotals}
            goals={goals}
            tdee={goals.tdee || 2300}
            onSelectSlot={(slot) => handleOpenManual(slot)}
            onOpenGoals={() => setActiveFlow('goals')}
          />

          {/* 4. Quick Actions Card */}
          <CaloriesQuickActionsCard
            onOpenScan={() => handleOpenScan('lunch')}
            onOpenManualEntry={() => handleOpenManual('lunch')}
            onOpenSuggest={() => handleOpenSuggest('lunch')}
          />

          {/* 5. Log Section (Accordion meal slots & food items) */}
          <CaloriesLogSection
            dayLogs={currentDayLogs}
            targetKcal={goals.targetKcal || 2000}
            onAddFood={(slotKey) => handleOpenManual(slotKey)}
            onEditFood={handleEditItem}
            onDeleteFood={handleDeleteItem}
            onToggleConsumed={handleToggleConsumed}
            onScanFood={(slotKey) => handleOpenScan(slotKey)}
          />

          {/* 6. Nutrition Achievement Badges Card */}
          <CaloriesBadgesCard
            dayTotals={dayTotals}
            goals={goals}
            waterGlasses={waterGlasses}
            streakDays={realStreak.streakDays}
            dateIso={selectedDate}
            S={S}
          />

          {/* 7. 7-Day Intake Trend Card */}
          <CaloriesTrendCard
            goal={goals.targetKcal || 2000}
            days={days}
            goals={goals}
          />

          {/* 8. Deficit / Surplus Zero-Line Balance Trend Card */}
          <CaloriesBalanceTrendCard
            days={days}
            goals={goals}
          />

          {/* 9. Streak & Water Card */}
          <CaloriesStreakCard
            days={days}
            goals={goals}
            waterGlasses={waterGlasses}
            targetGlasses={8}
            streakDays={realStreak.streakDays}
            bestStreakDays={realStreak.bestStreakDays}
            goalKcal={goals.targetKcal || 2000}
            onUpdateWater={handleUpdateWater}
          />

          {/* 10. Educational Nutrition Video Card */}
          <CaloriesVideoCard
            title="چرا شمردن کالری بدون پروتئین کافی جواب نمی‌دهد؟"
            subtitle="ویدیو آموزشی تغذیه"
            duration="۰۴:۲۵"
          />
    </>
  )
}