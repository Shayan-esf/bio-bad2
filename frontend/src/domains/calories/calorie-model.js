/**
 * Calorie Model helper calculations & aggregations
 */
import { EXPECTED_SHARE_BY_HOUR, FOOD_DATABASE } from './calorie-dataset.js'
import { FOOD_UNITS } from './calorie-data.js'

export function calculateSlotTotals(items = []) {
  return items.reduce(
    (acc, it) => {
      acc.kcal += it.kcal || 0
      acc.protein += it.protein || 0
      acc.carbs += it.carbs || 0
      acc.fat += it.fat || 0
      return acc
    },
    { kcal: 0, protein: 0, carbs: 0, fat: 0 }
  )
}

export function calculateDayTotals(dayLogs = {}) {
  const slots = ['breakfast', 'lunch', 'dinner', 'snack']
  const bySlot = {}
  let totalKcal = 0
  let totalProtein = 0
  let totalCarbs = 0
  let totalFat = 0

  for (const slot of slots) {
    const slotItems = dayLogs[slot] || []
    const slotTotal = calculateSlotTotals(slotItems)
    bySlot[slot] = slotTotal
    totalKcal += slotTotal.kcal
    totalProtein += slotTotal.protein
    totalCarbs += slotTotal.carbs
    totalFat += slotTotal.fat
  }

  return {
    kcal: Math.round(totalKcal),
    protein: Math.round(totalProtein),
    carbs: Math.round(totalCarbs),
    fat: Math.round(totalFat),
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
  const unit = FOOD_UNITS[unitId] || FOOD_UNITS.grams
  const totalGrams = amount * unit.gramEquivalent
  const factor = totalGrams / 100

  return {
    grams: Math.round(totalGrams),
    kcal: Math.round(foodItem.kcalPer100g * factor),
    protein: Number((foodItem.proteinPer100g * factor).toFixed(1)),
    carbs: Number((foodItem.carbsPer100g * factor).toFixed(1)),
    fat: Number((foodItem.fatPer100g * factor).toFixed(1)),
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
