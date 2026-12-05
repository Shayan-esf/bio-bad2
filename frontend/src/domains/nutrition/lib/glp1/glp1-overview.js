import { isoOf } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { calculateDayTotals } from '../../features/calories/calorie-model.js'
import { hydrationOf } from '../hydration/hydration-model.js'
import { calcDailyProteinTarget, getNutritionDayLog } from '../nutrition/nutrition.js'
import { INJECTION_SITES, calculateActiveDrugLevel, getInjectionPhase, getNextShotCountdown, resolveGlp1Drug } from './glp1-model.js'
import { getGlp1ProteinSources } from './glp1-store.js'

export function getGlp1Overview(S, date, now = new Date()) {
  const { protocol, injections = [] } = S?.glp1 || {}
  const activeDrug = resolveGlp1Drug(protocol)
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

  const courseWeeks = Number(protocol?.courseWeeks) > 0 ? Math.round(Number(protocol.courseWeeks)) : null
  const shotsPerWeek = activeDrug.type === 'daily' ? 7 : 1
  const plannedShots = courseWeeks ? courseWeeks * shotsPerWeek : null
  const completedShots = activeInjections.length
  const firstShotDate = protocol?.courseStartDate || activeInjections.at(-1)?.date || protocol?.scheduleStart || null
  const startMs = firstShotDate && Number.isFinite(Date.parse(firstShotDate)) ? Date.parse(firstShotDate) : null
  const elapsedDays = startMs ? Math.max(0, Math.floor((now.getTime() - startMs) / 86400000)) : 0
  const elapsedWeeks = startMs
    ? Math.max(1, Math.floor(elapsedDays / 7) + 1)
    : (completedShots > 0 ? Math.max(1, Math.ceil(completedShots / shotsPerWeek)) : 0)
  const remainingShots = plannedShots != null ? Math.max(0, plannedShots - completedShots) : null
  const totalCourseDays = courseWeeks ? courseWeeks * 7 : null
  const remainingDays = totalCourseDays != null
    ? (startMs ? Math.max(0, totalCourseDays - elapsedDays) : totalCourseDays)
    : null
  const remainingWeeks = remainingDays != null ? Math.ceil(remainingDays / 7) : null
  const estimatedEndDate = courseWeeks && startMs
    ? isoOf(new Date(startMs + totalCourseDays * 86400000))
    : null
  const displayDrugName = (protocol?.customDrugName || '').trim() || activeDrug.brandFa.split(' / ')[0]
  const preferredSites = Array.isArray(protocol?.preferredSites) && protocol.preferredSites.length > 0
    ? protocol.preferredSites
    : ['abdomen_right', 'abdomen_left', 'thigh_right', 'thigh_left']
  const lastSiteId = lastShot?.site || protocol?.lastSite || null
  const lastSiteIdx = lastSiteId ? preferredSites.indexOf(lastSiteId) : -1
  const suggestedSiteId = preferredSites[(lastSiteIdx + 1) % preferredSites.length] || preferredSites[0]
  const suggestedNextSite = INJECTION_SITES.find(site => site.id === suggestedSiteId) || INJECTION_SITES[0]

  const penTotal = Number(protocol?.penDosesTotal) > 0 ? Math.round(Number(protocol.penDosesTotal)) : null
  const penRemaining = protocol?.penDosesRemaining != null && Number.isFinite(Number(protocol.penDosesRemaining))
    ? Math.max(0, Math.round(Number(protocol.penDosesRemaining)))
    : null
  const penStock = {
    total: penTotal,
    remaining: penRemaining,
    isLow: penRemaining != null && penRemaining <= 1,
  }

  const titrationPlan = Array.isArray(protocol?.titrationPlan)
    ? [...protocol.titrationPlan]
        .filter(step => Number(step?.startWeek) >= 1 && Number(step?.doseMg) > 0)
        .sort((a, b) => Number(a.startWeek) - Number(b.startWeek))
    : []
  const currentWeekNum = courseWeeks ? Math.min(courseWeeks, Math.max(1, elapsedWeeks)) : Math.max(1, elapsedWeeks)
  const currentTitrationStep = titrationPlan.filter(step => Number(step.startWeek) <= currentWeekNum).at(-1) || null
  const nextTitrationStep = titrationPlan.find(step => Number(step.startWeek) > currentWeekNum) || null
  const titration = {
    plan: titrationPlan,
    currentStep: currentTitrationStep,
    nextStep: nextTitrationStep,
    nextStepInWeeks: nextTitrationStep ? Math.max(1, Number(nextTitrationStep.startWeek) - currentWeekNum) : null,
  }

  // Weekly strength training from shared S.workouts (last 7 days)
  const weekAgoMs = now.getTime() - 6 * 86400000
  const weekAgoIso = isoOf(new Date(weekAgoMs))
  const workoutDays = new Set(
    (S?.workouts || [])
      .filter(w => {
        const d = w?.d || w?.date
        return typeof d === 'string' && d >= weekAgoIso && d <= date
      })
      .map(w => w.d || w.date)
  )
  const weeklyStrengthGoal = Number(protocol?.weeklyStrengthGoal) > 0 ? Math.round(Number(protocol.weeklyStrengthGoal)) : 3
  const weeklyStrength = {
    completed: workoutDays.size,
    target: weeklyStrengthGoal,
    pct: Math.min(100, Math.round((workoutDays.size / weeklyStrengthGoal) * 100)),
  }

  const dailyFiberGoalG = Number(protocol?.dailyFiberGoalG) > 0 ? Math.round(Number(protocol.dailyFiberGoalG)) : 25
  const fiber = {
    consumed: Math.round(Number(mealTotals.fiber) || 0),
    target: dailyFiberGoalG,
    pct: Math.min(100, Math.round(((Number(mealTotals.fiber) || 0) / dailyFiberGoalG) * 100)),
  }

  const activeDrugLevel = calculateActiveDrugLevel(activeInjections, now)
  const targetWeightKg = Number(protocol?.targetWeightKg) > 0
    ? Number(protocol.targetWeightKg)
    : (Number(S?.goals?.targetWeight) > 0 ? Number(S.goals.targetWeight) : null)

  const courseProgress = {
    courseWeeks,
    courseTitle: (protocol?.courseTitle || '').trim(),
    courseStartDate: firstShotDate ? isoOf(new Date(firstShotDate)) : null,
    startWeightKg: Number(protocol?.startWeightKg) > 0 ? Number(protocol.startWeightKg) : null,
    targetWeightKg,
    prescriberNote: (protocol?.prescriberNote || '').trim(),
    displayDrugName,
    plannedShots,
    completedShots,
    remainingShots,
    remainingWeeks,
    remainingDays,
    estimatedEndDate,
    currentWeek: courseWeeks ? Math.min(courseWeeks, Math.max(1, elapsedWeeks)) : elapsedWeeks,
    pct: plannedShots ? Math.min(100, Math.round((completedShots / plannedShots) * 100)) : null,
    targetDoseMg: Number(protocol?.targetDoseMg) > 0 ? Number(protocol.targetDoseMg) : null,
  }

  return {
    activeDrug, dose, activeInjections, lastShot, hoursSinceShot, phaseInfo, nextShot, scheduleLabel,
    courseProgress, suggestedNextSite, penStock, titration, weeklyStrength, fiber, activeDrugLevel,
    todayProtein, proteinTarget, proteinSources, mealTotals, dayMeals, nutritionLog,
    hydration: hydrationOf(S, date),
    lastWeight: recordedWeight > 0 ? recordedWeight : null,
  }
}
