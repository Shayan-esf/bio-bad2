import {
  CaloriesTrendCard,
  CaloriesBalanceTrendCard,
  CaloriesBadgesCard,
  CaloriesVideoCard,
} from '@domains/nutrition/index.js'
import {
  CalorieMacroTrendCard,
  CalorieWeightBalanceCard,
  CalorieBehavioralInsightsCard,
  CalorieConsistencyHeatmapCard,
} from './CalorieStatsInsights.jsx'

export default function CalorieStatsTab({
  dayTotals,
  goals,
  days,
  waterGlasses,
  realStreak,
  selectedDate,
  S,
}) {
  return (
    <div className="flex flex-col gap-4">
      {/* 1. Macro Trend Chart (7 / 14 / 30 days) */}
      <CalorieMacroTrendCard
        days={days}
        goals={goals}
        selectedDate={selectedDate}
      />

      {/* 2. Calorie Balance vs. Real Weight */}
      <CalorieWeightBalanceCard
        days={days}
        goals={goals}
        weights={S?.bodyweight}
        unit={S?.unit}
        selectedDate={selectedDate}
      />

      {/* 3. 7-Day Intake Trend Card */}
      <CaloriesTrendCard
        goal={goals.targetKcal || 2000}
        days={days}
        goals={goals}
      />

      {/* 4. Deficit / Surplus Zero-Line Balance Trend Card */}
      <CaloriesBalanceTrendCard
        days={days}
        goals={goals}
      />

      {/* 5. Behavioral Eating Insights */}
      <CalorieBehavioralInsightsCard
        days={days}
        selectedDate={selectedDate}
      />

      {/* 6. 30-Day Consistency Heatmap */}
      <CalorieConsistencyHeatmapCard
        days={days}
        goals={goals}
        selectedDate={selectedDate}
      />

      {/* 7. Nutrition Achievement Badges Card */}
      <CaloriesBadgesCard
        dayTotals={dayTotals}
        goals={goals}
        waterGlasses={waterGlasses}
        streakDays={realStreak.streakDays}
        dateIso={selectedDate}
        S={S}
      />

      {/* 8. Educational Nutrition Video Card */}
      <CaloriesVideoCard
        title="چرا شمردن کالری بدون پروتئین کافی جواب نمی‌دهد؟"
        subtitle="ویدیو آموزشی تغذیه"
        duration="۰۴:۲۵"
      />
    </div>
  )
}
