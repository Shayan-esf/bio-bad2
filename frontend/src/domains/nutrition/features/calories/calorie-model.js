/**
 * Calorie Model helper calculations & aggregations
 */
import { EXPECTED_SHARE_BY_HOUR, FOOD_DATABASE } from '@shared/lib/nutrition/calorie-dataset.js'
import { FOOD_UNITS } from './calorie-data.js'

export function calculateSlotTotals(items = []) {
  return items.reduce(
    (acc, it) => {
      if (it.consumed === false) return acc
      acc.kcal += it.kcal || 0
      acc.protein += it.protein || 0
      acc.carbs += it.carbs || 0
      acc.fat += it.fat || 0
      const hasRealFiber = it.fiber != null && Number.isFinite(Number(it.fiber))
      acc.fiber += hasRealFiber
        ? Number(it.fiber)
        : (it.carbs > 15 ? Math.round(it.carbs * 0.08 * 10) / 10 : 0)
      acc.sugar += Number(it.sugar) || 0
      acc.sodium += Number(it.sodium) || 0
      return acc
    },
    { kcal: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, sugar: 0, sodium: 0 }
  )
}

export function calculateDayTotals(dayLogs = {}) {
  const slots = ['breakfast', 'lunch', 'dinner', 'snack']
  const bySlot = {}
  let totalKcal = 0
  let totalProtein = 0
  let totalCarbs = 0
  let totalFat = 0
  let totalFiber = 0
  let totalSugar = 0
  let totalSodium = 0

  for (const slot of slots) {
    const slotItems = dayLogs[slot] || []
    const slotTotal = calculateSlotTotals(slotItems)
    bySlot[slot] = slotTotal
    totalKcal += slotTotal.kcal
    totalProtein += slotTotal.protein
    totalCarbs += slotTotal.carbs
    totalFat += slotTotal.fat
    totalFiber += slotTotal.fiber
    totalSugar += slotTotal.sugar
    totalSodium += slotTotal.sodium
  }

  return {
    kcal: Math.round(totalKcal),
    protein: Math.round(totalProtein),
    carbs: Math.round(totalCarbs),
    fat: Math.round(totalFat),
    fiber: Math.round(totalFiber * 10) / 10,
    sugar: Math.round(totalSugar * 10) / 10,
    sodium: Math.round(totalSodium),
    bySlot,
  }
}

/**
 * Calculates pacing based on current hour:
 * - 'on_track' (روی برنامه)
 * - 'ahead' (جلوتر از برنامه - بیش از حد خورده)
 * - 'behind' (عقب‌تر از برنامه - کمتر خورده)
 * - 'over_budget' (فراتر از بودجه کل روز)
 */
export function calculatePaceStatus(eatenKcal, targetKcal, currentHour = new Date().getHours()) {
  if (targetKcal <= 0) return { status: 'on_track', delta: 0, labelFa: 'روی برنامه' }

  if (eatenKcal > targetKcal) {
    const over = eatenKcal - targetKcal
    return {
      status: 'over_budget',
      delta: over,
      labelFa: `بیش از بودجه روزانه (${Math.round(over)} کالری مازاد)`,
    }
  }

  const expectedShare = EXPECTED_SHARE_BY_HOUR[Math.min(23, Math.max(0, currentHour))] || 0.5
  const expectedKcal = targetKcal * expectedShare
  const diff = eatenKcal - expectedKcal
  const tolerance = targetKcal * 0.12 // 12% wiggle room

  if (Math.abs(diff) <= tolerance) {
    return {
      status: 'on_track',
      delta: diff,
      labelFa: 'روی برنامه',
    }
  } else if (diff > tolerance) {
    return {
      status: 'ahead',
      delta: diff,
      labelFa: `جلوتر از برنامه (${Math.round(diff)} کالری)`,
    }
  } else {
    return {
      status: 'behind',
      delta: diff,
      labelFa: `عقب‌تر از برنامه (${Math.round(Math.abs(diff))} کالری)`,
    }
  }
}

/**
 * Computes food item nutrients from unit and amount
 */
export function computeFoodNutrients(foodItem, amount, unitId) {
  let unit = FOOD_UNITS[unitId]
  if (!unit && foodItem?.units && Array.isArray(foodItem.units)) {
    const custom = foodItem.units.find(u => u.id === unitId || u.labelFa === unitId)
    if (custom) {
      unit = {
        id: custom.id,
        labelFa: custom.labelFa,
        gramEquivalent: custom.gramEquivalent || Math.round((custom.multiplier || 1) * 100),
      }
    }
  }
  unit = unit || FOOD_UNITS.grams
  const totalGrams = (Number(amount) || 0) * (unit.gramEquivalent || 1)
  const factor = totalGrams / 100

  const kcalPer100 = foodItem?.kcalPer100g || 0
  const proteinPer100 = foodItem?.proteinPer100g || 0
  const carbsPer100 = foodItem?.carbsPer100g || 0
  const fatPer100 = foodItem?.fatPer100g || 0
  const fiberPer100 = foodItem?.fiberPer100g ?? 0
  const sugarPer100 = foodItem?.sugarPer100g ?? 0
  const sodiumPer100 = foodItem?.sodiumPer100g ?? 0
  const cholesterolPer100 = foodItem?.cholesterolPer100g ?? null

  const micros = foodItem?.micronutrients || {}
  // foods.csv and USDA report Total Carbohydrate (including fiber), so available carbs = max(0, carbs - fiber).
  // GL is always computed for the actual selected serving (never unlabeled per 100g).
  const availableCarbsServing = Math.max(0, (carbsPer100 - fiberPer100) * factor)
  const computedGl = micros.gl != null
    ? Number((micros.gl * factor).toFixed(1))
    : micros.gi != null
      ? Number(((micros.gi * availableCarbsServing) / 100).toFixed(1))
      : null

  const scaledMicronutrients = {
    gi: micros.gi ?? null,
    gl: computedGl,
    gi_level: micros.gi_level || null,
    iron: micros.iron != null ? Number((micros.iron * factor).toFixed(2)) : null,
    zinc: micros.zinc != null ? Number((micros.zinc * factor).toFixed(2)) : null,
    calcium: micros.calcium != null ? Math.round(micros.calcium * factor) : null,
    magnesium: micros.magnesium != null ? Math.round(micros.magnesium * factor) : null,
    potassium: micros.potassium != null ? Math.round(micros.potassium * factor) : null,
    vitamin_a: micros.vitamin_a != null ? Math.round(micros.vitamin_a * factor) : null,
    vitamin_c: micros.vitamin_c != null ? Number((micros.vitamin_c * factor).toFixed(1)) : null,
    vitamin_k: micros.vitamin_k != null ? Number((micros.vitamin_k * factor).toFixed(1)) : null,
    vitamin_b6: micros.vitamin_b6 != null ? Number((micros.vitamin_b6 * factor).toFixed(2)) : null,
    vitamin_d: micros.vitamin_d != null ? Number((micros.vitamin_d * factor).toFixed(1)) : null,
    vitamin_b12: micros.vitamin_b12 != null ? Number((micros.vitamin_b12 * factor).toFixed(2)) : null,
    folate: micros.folate != null ? Math.round(micros.folate * factor) : null,
  }

  return {
    grams: Math.round(totalGrams),
    kcal: Math.round(kcalPer100 * factor),
    protein: Number((proteinPer100 * factor).toFixed(1)),
    carbs: Number((carbsPer100 * factor).toFixed(1)),
    fat: Number((fatPer100 * factor).toFixed(1)),
    fiber: Number((fiberPer100 * factor).toFixed(1)),
    sugar: Number((sugarPer100 * factor).toFixed(1)),
    sodium: Math.round(sodiumPer100 * factor),
    cholesterol: cholesterolPer100 != null ? Number((cholesterolPer100 * factor).toFixed(1)) : null,
    micronutrients: scaledMicronutrients,
  }
}

/**
 * Generate 7-day balance array (consumed vs burned/TDEE)
 */
export function calculateSurplusDeficitHistory(days = {}, tdee = 2300, numDays = 7) {
  const result = []
  const today = new Date()

  for (let i = numDays - 1; i >= 0; i--) {
    const d = new Date()
    d.setDate(today.getDate() - i)
    const dateStr = d.toISOString().split('T')[0]
    const dayData = days[dateStr] || {}
    const totals = calculateDayTotals(dayData)

    // Deficit: consumed - tdee. Negative = deficit (fat loss), Positive = surplus (weight gain)
    const net = totals.kcal > 0 ? totals.kcal - tdee : 0
    const weekdayFa = d.toLocaleDateString('fa-IR', { weekday: 'narrow' })

    result.push({
      dateStr,
      weekdayFa,
      consumed: totals.kcal,
      burned: tdee,
      net,
      isDeficit: net <= 0,
    })
  }

  // Cumulative projected weight change
  const totalNetKcal = result.reduce((sum, item) => sum + item.net, 0)
  const projectedWeightKg = Number(((totalNetKcal) / 7700).toFixed(2))

  return {
    days: result,
    totalNetKcal,
    projectedWeightKg,
  }
}

/**
 * Get 7 days of Persian week (Saturday to Friday)
 */
export function getPersianWeekDays(referenceDate = new Date()) {
  const d = new Date(referenceDate)
  d.setHours(12, 0, 0, 0)
  const offset = (d.getDay() + 1) % 7
  const saturday = new Date(d)
  saturday.setDate(d.getDate() - offset)

  const labels = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج']
  const names = ['شنبه', 'یک‌شنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنج‌شنبه', 'جمعه']

  const result = []
  for (let i = 0; i < 7; i++) {
    const dayDate = new Date(saturday)
    dayDate.setDate(saturday.getDate() + i)
    const iso = dayDate.getFullYear() + '-' + String(dayDate.getMonth() + 1).padStart(2, '0') + '-' + String(dayDate.getDate()).padStart(2, '0')
    result.push({
      idx: i,
      label: labels[i],
      nameFa: names[i],
      dateIso: iso,
    })
  }
  return result
}

/**
 * Calculate dynamic real calorie trends from store days
 */
export function calculateRealCalorieTrends(
  days = {},
  goals = {},
  referenceDate = new Date(),
  healthSummaries = {},
  workoutBurnByDate = {},
) {
  const targetKcal = goals.targetKcal || 2000
  const tdee = goals.tdee || 2200
  const bmr = goals.bmr || Math.round(tdee * 0.72)
  const todayIso = new Date().toISOString().split('T')[0]

  // 1. Week (7 Persian week days)
  const weekDays = getPersianWeekDays(referenceDate)
  const weekBars = weekDays.map(w => {
    const dayLog = days[w.dateIso] || {}
    const totals = calculateDayTotals(dayLog)
    const delta = totals.kcal - targetKcal
    const kept = totals.kcal > 0 && Math.abs(delta) <= targetKcal * 0.15

    const health = healthSummaries[w.dateIso]
    const measuredActive = health?.activeCalories || 0
    const workoutActive = workoutBurnByDate?.[w.dateIso]?.netActiveKcal || 0
    const steps = health?.steps || 0
    const burned = measuredActive > 0
      ? Math.round(bmr + measuredActive)
      : Math.round(tdee + workoutActive)

    return {
      label: w.label,
      nameFa: w.nameFa,
      dateIso: w.dateIso,
      kcal: totals.kcal,
      protein: totals.protein,
      carbs: totals.carbs,
      fat: totals.fat,
      fiber: totals.fiber,
      eaten: totals.kcal,
      burned,
      steps,
      activeCalories: measuredActive,
      hasHealthData: Boolean(measuredActive > 0 || steps > 0),
      kept,
      isToday: w.dateIso === todayIso,
    }
  })

  // 2. Month (4 weekly blocks = 28 days)
  const monthBars = []
  for (let w = 3; w >= 0; w--) {
    let sumKcal = 0
    let sumProtein = 0
    let sumCarbs = 0
    let sumFat = 0
    let sumBurned = 0

    for (let d = 0; d < 7; d++) {
      const pastDate = new Date(referenceDate)
      pastDate.setDate(pastDate.getDate() - (w * 7 + (6 - d)))
      const iso = pastDate.toISOString().split('T')[0]
      const totals = calculateDayTotals(days[iso] || {})
      sumKcal += totals.kcal
      sumProtein += totals.protein
      sumCarbs += totals.carbs
      sumFat += totals.fat

      const health = healthSummaries[iso]
      const measuredActive = health?.activeCalories || 0
      const workoutActive = workoutBurnByDate?.[iso]?.netActiveKcal || 0
      sumBurned += measuredActive > 0
        ? Math.round(bmr + measuredActive)
        : Math.round(tdee + workoutActive)
    }

    monthBars.push({
      label: `هفته ${4 - w}`,
      kcal: Math.round(sumKcal / 7),
      protein: Math.round(sumProtein / 7),
      carbs: Math.round(sumCarbs / 7),
      fat: Math.round(sumFat / 7),
      eaten: sumKcal,
      burned: sumBurned,
    })
  }

  // 3. Three Months (3 blocks of 30 days)
  const threeMonthsBars = []
  const monthNames = ['ماه ۳ پیش', 'ماه قبل', 'این ماه']
  for (let m = 2; m >= 0; m--) {
    let sumKcal = 0
    let sumProtein = 0
    let sumCarbs = 0
    let sumFat = 0
    let sumBurned = 0

    for (let d = 0; d < 30; d++) {
      const pastDate = new Date(referenceDate)
      pastDate.setDate(pastDate.getDate() - (m * 30 + (29 - d)))
      const iso = pastDate.toISOString().split('T')[0]
      const totals = calculateDayTotals(days[iso] || {})
      sumKcal += totals.kcal
      sumProtein += totals.protein
      sumCarbs += totals.carbs
      sumFat += totals.fat
      const workoutActive = workoutBurnByDate?.[iso]?.netActiveKcal || 0
      sumBurned += Math.round(tdee + workoutActive)
    }

    threeMonthsBars.push({
      label: monthNames[2 - m],
      kcal: Math.round(sumKcal / 30),
      protein: Math.round(sumProtein / 30),
      carbs: Math.round(sumCarbs / 30),
      fat: Math.round(sumFat / 30),
      eaten: sumKcal,
      burned: sumBurned,
    })
  }

  return {
    week: weekBars,
    month: monthBars,
    threeMonths: threeMonthsBars,
  }
}

/**
 * Calculate consecutive logging streak from store
 */
export function calculateRealStreak(days = {}, targetKcal = 2000, referenceDate = new Date()) {
  let streak = 0
  const cur = new Date(referenceDate)
  cur.setHours(12, 0, 0, 0)

  const todayIso = cur.toISOString().split('T')[0]
  const todayTotals = calculateDayTotals(days[todayIso] || {})
  if (todayTotals.kcal > 0) {
    streak = 1
  }

  for (let i = 1; i <= 365; i++) {
    const prevDate = new Date(cur)
    prevDate.setDate(cur.getDate() - i)
    const iso = prevDate.toISOString().split('T')[0]
    const totals = calculateDayTotals(days[iso] || {})
    if (totals.kcal > 0) {
      streak++
    } else {
      break
    }
  }

  const loggedDates = Object.keys(days).filter(d => calculateDayTotals(days[d]).kcal > 0).sort()
  let bestStreak = streak
  let currentRun = 0
  let prevTime = null

  for (const dateStr of loggedDates) {
    const dTime = new Date(dateStr + 'T12:00:00').getTime()
    if (!prevTime) {
      currentRun = 1
    } else {
      const diffDays = Math.round((dTime - prevTime) / (1000 * 60 * 60 * 24))
      if (diffDays === 1) {
        currentRun++
      } else if (diffDays > 1) {
        currentRun = 1
      }
    }
    prevTime = dTime
    if (currentRun > bestStreak) bestStreak = currentRun
  }

  return {
    streakDays: streak,
    bestStreakDays: Math.max(streak, bestStreak),
  }
}

/**
 * Adult daily reference targets (NIH/DRI general adult reference) for the 12 tracked micronutrients.
 */
export const DAILY_MICRONUTRIENT_TARGETS = [
  { key: 'iron', labelFa: 'آهن', unitFa: 'میلی‌گرم', target: 14, decimals: 1 },
  { key: 'zinc', labelFa: 'روی', unitFa: 'میلی‌گرم', target: 10, decimals: 1 },
  { key: 'calcium', labelFa: 'کلسیم', unitFa: 'میلی‌گرم', target: 1000, decimals: 0 },
  { key: 'magnesium', labelFa: 'منیزیم', unitFa: 'میلی‌گرم', target: 360, decimals: 0 },
  { key: 'potassium', labelFa: 'پتاسیم', unitFa: 'میلی‌گرم', target: 3000, decimals: 0 },
  { key: 'vitamin_a', labelFa: 'ویتامین A', unitFa: 'میکروگرم', target: 800, decimals: 0 },
  { key: 'vitamin_c', labelFa: 'ویتامین C', unitFa: 'میلی‌گرم', target: 85, decimals: 1 },
  { key: 'vitamin_d', labelFa: 'ویتامین D', unitFa: 'میکروگرم', target: 15, decimals: 1 },
  { key: 'vitamin_k', labelFa: 'ویتامین K', unitFa: 'میکروگرم', target: 105, decimals: 1 },
  { key: 'vitamin_b6', labelFa: 'ویتامین B6', unitFa: 'میلی‌گرم', target: 1.3, decimals: 2 },
  { key: 'vitamin_b12', labelFa: 'ویتامین B12', unitFa: 'میکروگرم', target: 2.4, decimals: 2 },
  { key: 'folate', labelFa: 'فولات', unitFa: 'میکروگرم', target: 400, decimals: 0 },
]

/**
 * Aggregate daily micronutrients from a day's meal slots while transparently reporting
 * how many logged items actually carried verified micronutrient data (never coercing missing data to 0).
 */
export function computeDailyMicronutrientSummary(dayLogs) {
  const items = []
  if (dayLogs && typeof dayLogs === 'object') {
    for (const slotVal of Object.values(dayLogs)) {
      if (Array.isArray(slotVal)) {
        for (const it of slotVal) {
          if (it && typeof it === 'object') items.push(it)
        }
      }
    }
  }

  let coveredItems = 0
  const sums = Object.fromEntries(DAILY_MICRONUTRIENT_TARGETS.map(t => [t.key, 0]))
  const counts = Object.fromEntries(DAILY_MICRONUTRIENT_TARGETS.map(t => [t.key, 0]))

  for (const it of items) {
    const m = it.micronutrients
    if (!m || typeof m !== 'object') continue
    let itemHasAny = false
    for (const t of DAILY_MICRONUTRIENT_TARGETS) {
      const val = m[t.key]
      if (typeof val === 'number' && Number.isFinite(val)) {
        sums[t.key] += val
        counts[t.key] += 1
        itemHasAny = true
      }
    }
    if (itemHasAny) coveredItems += 1
  }

  const nutrients = DAILY_MICRONUTRIENT_TARGETS.map(t => {
    const hasData = counts[t.key] > 0
    const total = hasData
      ? (t.decimals === 0 ? Math.round(sums[t.key]) : Number(sums[t.key].toFixed(t.decimals)))
      : null
    const percentOfTarget = hasData && t.target > 0
      ? Math.round((sums[t.key] / t.target) * 100)
      : null
    return {
      key: t.key,
      labelFa: t.labelFa,
      unitFa: t.unitFa,
      target: t.target,
      total,
      percentOfTarget,
      coveredCount: counts[t.key],
    }
  })

  return {
    totalItems: items.length,
    coveredItems,
    nutrients,
  }
}
