import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { ACTIVITY_LEVELS, CALORIE_GOALS, calculateBMR } from '../constants/prescription-constants.js'
import { WEEK_DAYS_FA } from '../../../../nutrition/lib/diet/diet-service.js'
import { DIETARY_RESTRICTIONS } from '../constants/dietary-restrictions.js'

export function sumMealsKcal(meals = {}) {
  let total = 0
  Object.values(meals).forEach(arr => {
    if (Array.isArray(arr)) {
      arr.forEach(it => {
        total += Number(it.kcal) || 0
      })
    }
  })
  return total
}

export function scaleMealItem(item, factor) {
  const mult = Math.max(0.1, factor)
  const scaledKcal = Math.round(Number(item.kcal || 0) * mult)
  const scaledP = Math.round(Number(item.protein || 0) * mult * 10) / 10
  const scaledC = Math.round(Number(item.carbs || 0) * mult * 10) / 10
  const scaledF = Math.round(Number(item.fat || 0) * mult * 10) / 10

  let newAmount = item.amount || ''
  const gramMatch = newAmount.match(/(\d+)\s*گرم/)
  if (gramMatch) {
    const origG = Number(gramMatch[1])
    const nextG = Math.round(origG * mult)
    newAmount = newAmount.replace(gramMatch[0], `${toPersianDigits(nextG)} گرم`)
  } else {
    newAmount = `${item.amount || ''} (×${factor})`
  }

  return {
    ...item,
    amount: newAmount,
    kcal: scaledKcal,
    protein: scaledP,
    carbs: scaledC,
    fat: scaledF,
  }
}

export function withMealItems(day, mealKey, items) {
  const meals = { ...(day.meals || {}), [mealKey]: items }
  return { ...day, meals, targetKcal: sumMealsKcal(meals) }
}

export function copyMealToSlot(day, sourceMealKey, targetSlot, sourceItems) {
  const meals = { ...(day.meals || {}), [targetSlot]: sourceItems }
  const mealNotes = { ...(day.mealNotes || {}), [targetSlot]: day.mealNotes?.[sourceMealKey] || '' }
  return { ...day, meals, mealNotes, targetKcal: sumMealsKcal(meals) }
}

export function copyMealToDays(weeklyDays, { sourceDayIdx, sourceMealKey, targetDays, sourceItems }) {
  const nextDays = { ...weeklyDays }
  const sourceNote = nextDays[sourceDayIdx]?.mealNotes?.[sourceMealKey] || ''

  ;(targetDays || []).forEach(dayIdx => {
    const targetDay = nextDays[dayIdx] || {}
    const meals = { ...(targetDay.meals || {}), [sourceMealKey]: JSON.parse(JSON.stringify(sourceItems)) }
    const mealNotes = { ...(targetDay.mealNotes || {}), [sourceMealKey]: sourceNote }
    nextDays[dayIdx] = { ...targetDay, meals, mealNotes, targetKcal: sumMealsKcal(meals) }
  })

  return nextDays
}

export function copyDayMealsToDays(weeklyDays, activeDayIdx, currentDay, targetDays) {
  const nextDays = { ...weeklyDays }
  const sourceMeals = JSON.parse(JSON.stringify(currentDay.meals || {}))

  ;(targetDays || []).forEach(targetIdx => {
    if (targetIdx !== activeDayIdx) {
      nextDays[targetIdx] = {
        ...nextDays[targetIdx],
        meals: JSON.parse(JSON.stringify(sourceMeals)),
        targetKcal: currentDay.targetKcal,
        isRestDay: currentDay.isRestDay,
        coachNotes: currentDay.coachNotes,
      }
    }
  })

  return nextDays
}

export function computeMetabolicResults({
  calcWeight,
  calcHeight,
  calcAge,
  calcGender,
  calcLbm,
  calcFormula,
  calcActivity,
  calcGoal,
}) {
  const bmr = calculateBMR({
    weightKg: calcWeight,
    heightCm: calcHeight,
    age: calcAge,
    gender: calcGender,
    lbmKg: calcLbm,
    formula: calcFormula,
  })

  const actMult = ACTIVITY_LEVELS.find(a => a.id === calcActivity)?.mult || 1.55
  const tdee = Math.round(bmr * actMult)

  const goalDiff = CALORIE_GOALS.find(g => g.id === calcGoal)?.diff || 0
  const targetKcal = Math.max(1200, tdee + goalDiff)

  return {
    bmr,
    tdee,
    targetKcal,
    pGrams: Math.round((targetKcal * 0.4) / 4),
    cGrams: Math.round((targetKcal * 0.4) / 4),
    fGrams: Math.round((targetKcal * 0.2) / 9),
  }
}

export function computePickerItemDetails(selectedFoodItem, unitObj, qty, selectedUnit) {
  if (!selectedFoodItem) return null
  const quantity = Number(qty) || 1
  const totalGrams = selectedUnit === 'grams' || unitObj.id === 'grams'
    ? quantity
    : Math.round(quantity * (unitObj.gramFactor || 50))
  const factor = totalGrams / 100

  const kcal = Math.round((selectedFoodItem.kcalPer100g || 100) * factor)
  const p = Math.round((selectedFoodItem.proteinPer100g || 0) * factor * 10) / 10
  const c = Math.round((selectedFoodItem.carbsPer100g || 0) * factor * 10) / 10
  const f = Math.round((selectedFoodItem.fatPer100g || 0) * factor * 10) / 10

  let amountLabel = `${toPersianDigits(quantity)} ${unitObj.name}`
  if (selectedUnit !== 'grams' && unitObj.id !== 'grams') {
    amountLabel += ` (${toPersianDigits(totalGrams)} گرم)`
  }

  return { totalGrams, kcal, p, c, f, amountLabel }
}

export function buildDietExportText({
  planTitle,
  traineeName,
  caloriesInput,
  proteinInput,
  carbsInput,
  fatsInput,
  waterInput,
  dietaryRestrictions,
  generalNotes,
  weeklyDays,
  supplements,
  mealCategories,
}) {
  let text = `📋 *${planTitle || 'برنامه رژیم ورزشی اختصاصی'}*\n`
  text += `👤 شاگرد: ${traineeName || 'ورزشکار'}\n`
  text += `🎯 کالری هدف: ${toPersianDigits(caloriesInput)} kcal | پروتئین: ${toPersianDigits(proteinInput)}g | کربو: ${toPersianDigits(carbsInput)}g | چربی: ${toPersianDigits(fatsInput)}g\n`
  text += `💧 آب روزانه: ${toPersianDigits(waterInput)} لیتر\n`

  const restrictionsStr = DIETARY_RESTRICTIONS
    .filter(r => dietaryRestrictions.includes(r.id) && r.id !== 'none')
    .map(r => `${r.icon} ${r.label}`)
    .join(' | ')
  if (restrictionsStr) {
    text += `🛡️ حساسیت/رژیم خاص: ${restrictionsStr}\n`
  }

  if (generalNotes) text += `📌 نکات مربی: ${generalNotes}\n`
  text += `\n─────────────────────\n`

  WEEK_DAYS_FA.forEach(d => {
    const dayData = weeklyDays[d.idx]
    if (!dayData) return
    text += `\n🗓️ *${d.name}* ${dayData.isRestDay ? '(استراحت/ریکاوری)' : ''}\n`
    if (dayData.coachNotes) text += `💡 نکته روز: ${dayData.coachNotes}\n`

    mealCategories.forEach(cat => {
      const items = dayData.meals?.[cat.key] || []
      const mealNote = dayData.mealNotes?.[cat.key]
      if (items.length > 0 || mealNote) {
        text += `  • *${cat.label}:*\n`
        if (mealNote) {
          text += `    📝 دستور مربی: ${mealNote}\n`
        }
        items.forEach(it => {
          text += `    - ${it.name} (${it.amount || ''}) [${toPersianDigits(it.kcal)} cal, ${toPersianDigits(it.protein)}g P]`
          if (it.note) text += ` ⚠️ نکته: ${it.note}`
          text += `\n`
        })
      }
    })
  })

  if (supplements && supplements.length > 0) {
    text += `\n💊 *مکمل‌های تجویزی:*\n`
    supplements.forEach(s => {
      text += `  - ${s.name}: ${s.dosage || ''} (${s.timing || ''})\n`
    })
  }

  return text
}
