import { isoOf } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { calculateDayTotals } from '../../features/calories/calorie-model.js'
import { hydrationOf } from '../hydration/hydration-model.js'
import { calcDailyProteinTarget, getNutritionDayLog } from '../nutrition/nutrition.js'
import { GLP1_DRUGS, getInjectionPhase, getNextShotCountdown } from './glp1-model.js'
import { getGlp1ProteinSources } from './glp1-store.js'

export function getGlp1Overview(S, date, now = new Date()) {
  const { protocol, injections = [] } = S?.glp1 || {}
  const activeDrug = GLP1_DRUGS[protocol?.drugId] || GLP1_DRUGS.semaglutide
  const dose = protocol?.currentDoseMg
  const activeInjections = injections
    .filter(shot => (shot.drugId || activeDrug.id) === activeDrug.id && shot.date && new Date(shot.date) <= now)
    .sort((a, b) => new Date(b.date) - new Date(a.date))
  const lastShot = activeInjections[0]
  const hoursSinceShot = lastShot ? Math.floor((now - new Date(lastShot.date)) / 3600000) : null
  const phaseInfo = getInjectionPhase(hoursSinceShot, activeDrug.type)
  const countdown = getNextShotCountdown(lastShot?.date, activeDrug.frequencyHours, now)
  const nextShot = countdown.nextShotTimeISO ? new Date(countdown.nextShotTimeISO) : null
  const loggedWeight = Number(S?.bodyweight?.at(-1)?.w)
  const recordedWeight = loggedWeight > 0
    ? (S?.unit === 'lb' ? loggedWeight * 0.45359237 : loggedWeight)
    : Number(S?.profile?.weightKg || S?.profile?.weight)
  const nutritionTargets = S?.nutrition?.targets
  const sharedProteinGoal = Number(S?.goals?.habits?.dailyProteinG) || Number(S?.calories?.goals?.proteinGrams)
  const hasNutritionGoal = nutritionTargets?.mode === 'manual' || nutritionTargets?.configured || nutritionTargets?.isSet
  const proteinTarget = !hasNutritionGoal && sharedProteinGoal > 0
    ? sharedProteinGoal
    : (hasNutritionGoal || recordedWeight > 0)
      ? calcDailyProteinTarget({ ...S, bodyweight: recordedWeight > 0 ? [{ w: recordedWeight }] : [] })
      : null
  const dayMeals = S?.calories?.days?.[date] || {}
  const mealTotals = calculateDayTotals(dayMeals)
  const nutritionLog = getNutritionDayLog(S, date)
  const proteinSources = getGlp1ProteinSources(S, date, mealTotals.protein, nutritionLog.protein)
  const todayProtein = Math.max(0, Math.round(proteinSources.food + proteinSources.supplements + proteinSources.legacy))

  let scheduleLabel = injections.length ? 'تزریقی برای داروی فعلی ثبت نشده' : 'اولین تزریق هنوز ثبت نشده'
  if (nextShot) {
    if (isoOf(nextShot) === isoOf(now)) {
      scheduleLabel = 'برآورد نوبت بعدی برای امروز'
    } else if (countdown.isOverdue) {
      scheduleLabel = 'زمان برآوردی نوبت بعدی گذشته'
    } else {
      scheduleLabel = `${toPersianDigits(countdown.daysRemaining)} روز تا نوبت برآوردی`
    }
  }

  return {
    activeDrug, dose, activeInjections, lastShot, hoursSinceShot, phaseInfo, nextShot, scheduleLabel,
    todayProtein, proteinTarget, proteinSources, mealTotals, dayMeals, nutritionLog,
    hydration: hydrationOf(S, date),
    lastWeight: recordedWeight > 0 ? recordedWeight : null,
  }
}
