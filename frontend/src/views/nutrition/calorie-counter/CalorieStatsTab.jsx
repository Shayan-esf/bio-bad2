import {
  CaloriesTrendCard,
  CaloriesBalanceTrendCard,
  CaloriesBadgesCard,
  CaloriesVideoCard,
} from '@domains/nutrition/index.js'
import { MEAL_SLOTS, toFaNum } from '@domains/nutrition/features/calories/calorie-data.js'
import { CardHeader } from '@shared/ui'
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
  weeklyBanking,
  proteinPacing,
  S,
}) {
  return (
    <div className="flex flex-col gap-3.5 [&_.card]:mb-0">
      {/* 0. Weekly Calorie Banking & Protein Pacing + Real Micros */}
      {weeklyBanking && (
        <section className="card emerald flex flex-col gap-3 p-4 sm:p-5" data-tone="emerald" aria-label="بودجه هفتگی و کیفیت توزیع">
          <CardHeader
            title="بودجه هفتگی کالری"
            subtitle={
              weeklyBanking.deltaSoFar > 150
                ? `${toFaNum(weeklyBanking.deltaSoFar)} کالری مازاد · هدف ${toFaNum(weeklyBanking.adjustedDailyTarget)}`
                : weeklyBanking.deltaSoFar < -150
                  ? `${toFaNum(Math.abs(weeklyBanking.deltaSoFar))} کالری ذخیره هفته`
                  : 'تراز هفتگی روی هدف'
            }
            icon="calendar"
            tone="emerald"
            showOpen={false}
            className="!mb-0"
            actions={
              <span className="shrink-0 rounded-full bg-emerald-500/12 px-2.5 py-0.5 text-[11px] font-black tabular-nums text-emerald-700 dark:text-emerald-300">
                {toFaNum(weeklyBanking.remainingWeeklyBudget)} مانده
              </span>
            }
          />

          {/* METs Workout Earned Weekly Budget Strip */}
          {weeklyBanking.burnedThisWeek > 0 && (
            <div className="flex items-center justify-between gap-2 rounded-xl border border-orange-500/20 bg-gradient-to-l from-orange-500/[0.09] via-amber-500/[0.04] to-transparent px-3 py-2 text-[11px]">
              <span className="font-bold text-(--label)">
                تمرینات این هفته (METs):{' '}
                <strong className="font-black text-orange-700 dark:text-orange-300 tabular-nums">
                  +{toFaNum(weeklyBanking.burnedThisWeek)} کالری
                </strong>{' '}
                به بودجه اضافه شد
              </span>
              <span className="shrink-0 font-mono text-[10.5px] font-extrabold text-(--label-2) tabular-nums">
                کل بودجه {toFaNum(weeklyBanking.weeklyBudget)}
              </span>
            </div>
          )}

          {/* Real Micros Row: Fiber, Sugar, Sodium */}
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-(--surface-2) px-2 py-2">
              <div className="text-[10px] text-(--label-2)">فیبر واقعی</div>
              <strong className="mt-0.5 block text-xs font-black tabular-nums text-(--label)">
                {toFaNum(Math.round(dayTotals?.fiber || 0))} / {toFaNum(goals?.fiberGrams || 25)}g
              </strong>
            </div>
            <div className={`rounded-xl px-2 py-2 ${(dayTotals?.sugar || 0) > 50 ? 'bg-rose-500/10' : 'bg-(--surface-2)'}`}>
              <div className="text-[10px] text-(--label-2)">قند ساده</div>
              <strong className={`mt-0.5 block text-xs font-black tabular-nums ${(dayTotals?.sugar || 0) > 50 ? 'text-rose-600 dark:text-rose-400' : 'text-(--label)'}`}>
                {toFaNum(Math.round(dayTotals?.sugar || 0))} گرم
              </strong>
            </div>
            <div className={`rounded-xl px-2 py-2 ${(dayTotals?.sodium || 0) > 2300 ? 'bg-amber-500/12' : 'bg-(--surface-2)'}`}>
              <div className="text-[10px] text-(--label-2)">سدیم</div>
              <strong className={`mt-0.5 block text-xs font-black tabular-nums ${(dayTotals?.sodium || 0) > 2300 ? 'text-amber-700 dark:text-amber-300' : 'text-(--label)'}`}>
                {toFaNum(Math.round(dayTotals?.sodium || 0))} mg
              </strong>
            </div>
          </div>

          {/* Protein Pacing Distribution */}
          {proteinPacing && (
            <div className="border-t border-(--sep) pt-2.5">
              <div className="mb-1.5 flex items-center justify-between text-[11px]">
                <span className="font-bold text-(--label-2)">توزیع پروتئین بین وعده‌ها</span>
                <span className="font-black text-emerald-700 dark:text-emerald-300">{proteinPacing.labelFa}</span>
              </div>
              <div className="grid grid-cols-4 gap-1.5 text-center">
                {proteinPacing.distribution.map(item => (
                  <div key={item.slot} className="rounded-lg bg-emerald-500/[0.06] px-1.5 py-1.5">
                    <div className="text-[10px] text-(--label-2)">{MEAL_SLOTS[item.slot]?.labelFa}</div>
                    <strong className="mt-0.5 block text-xs font-black tabular-nums text-(--label)">
                      {toFaNum(item.grams)}g
                    </strong>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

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
