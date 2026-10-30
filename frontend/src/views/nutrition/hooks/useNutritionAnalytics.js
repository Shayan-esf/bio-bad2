// Store-coupled orchestration for NutritionAnalyticsView: derives every analytics block
// from the store via the pure helpers in @domains/nutrition/lib/nutrition/analytics.js.
import { useMemo } from 'react'
import { useStore } from '@store/core/useStore.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { bodyweightKgOf } from '@domains/workout/lib/progression/structuralBalance.js'
import { lastBW, workoutDay } from '@domains/workout/lib/history/history.js'
import {
  dailyRangeDataOf, rangeStatsOf, chartConfigFor, mealDistributionOf,
  weightCorrelationOf, workoutFuelingOf, hydrationAvgOf, foodDiversityOf,
} from '@domains/nutrition/lib/nutrition/analytics.js'

export function useNutritionAnalytics({ timeframe, chartMetric }) {
  const S = useStore(s => s.S)
  const isFa = baseLang(getLang()) === 'fa'

  const caloriesState = S?.calories || {}
  const days = caloriesState.days || {}
  const goals = caloriesState.goals || {
    targetKcal: 2000,
    tdee: 2350,
    bmr: 1680,
    proteinGrams: 120,
    carbsGrams: 240,
    fatGrams: 65,
    goalType: 'loseSlow',
  }

  const workouts = S?.workouts || []
  const workoutDatesSet = useMemo(() => {
    return new Set(workouts.map(w => workoutDay(w)).filter(Boolean))
  }, [workouts])

  // Bodyweight for g/kg calculations
  const bw = bodyweightKgOf(S) || lastBW(S)?.w || caloriesState.profile?.weightKg || 75
  const targetKcal = goals.targetKcal || 2000
  const tdee = goals.tdee || 2350
  const targetProtein = goals.proteinGrams || 120
  const targetCarbs = goals.carbsGrams || 240
  const targetFat = goals.fatGrams || 65

  const rangeDaysCount = timeframe === '7d' ? 7 : timeframe === '14d' ? 14 : timeframe === '30d' ? 30 : 90

  const dailyRangeData = useMemo(
    () => dailyRangeDataOf({ days, rangeDaysCount, tdee, targetKcal, bw, isFa, workoutDatesSet }),
    [days, rangeDaysCount, tdee, targetKcal, bw, isFa, workoutDatesSet]
  )

  const validDays = dailyRangeData.filter(d => d.kcal > 0)
  const hasData = validDays.length > 0

  const stats = useMemo(
    () => rangeStatsOf({ dailyRangeData, validDays, tdee, bw }),
    [dailyRangeData, validDays, tdee, bw]
  )

  const chartConfig = useMemo(
    () => chartConfigFor(chartMetric, dailyRangeData, { targetKcal, isFa }),
    [chartMetric, dailyRangeData, targetKcal, isFa]
  )

  const mealDistribution = useMemo(
    () => mealDistributionOf(dailyRangeData, days),
    [dailyRangeData, days]
  )

  const weightCorrelation = useMemo(
    () => weightCorrelationOf(S?.bodyweight, { rangeDaysCount, avgKcal: stats.avgKcal, tdee }),
    [S?.bodyweight, rangeDaysCount, stats.avgKcal, tdee]
  )

  const workoutFueling = useMemo(
    () => workoutFuelingOf(dailyRangeData),
    [dailyRangeData]
  )

  const hydration = useMemo(
    () => hydrationAvgOf({ dailyRangeData, hydration: S?.hydration, waterGlassesByDate: caloriesState.waterGlassesByDate }),
    [S?.hydration, caloriesState.waterGlassesByDate, dailyRangeData]
  )

  const foodDiversity = useMemo(
    () => foodDiversityOf(dailyRangeData, days),
    [dailyRangeData, days]
  )

  return {
    S,
    isFa,
    tdee,
    dailyRangeData,
    validDays,
    hasData,
    stats,
    chartConfig,
    mealDistribution,
    weightCorrelation,
    workoutFueling,
    hydration,
    foodDiversity,
    targets: { targetKcal, targetProtein, targetCarbs, targetFat },
  }
}
