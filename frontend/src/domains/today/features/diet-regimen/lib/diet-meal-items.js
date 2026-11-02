import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

const newMealId = () => 'm_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5)

export const EMPTY_MANUAL_ITEM = { name: '', amount: '۱ وعده', kcal: 250, protein: 25, carbs: 30, fat: 5 }

export const currentGrams = (it) => it.grams || (parseInt(it.amount, 10) || 100)

export const clampGrams = (n) => Math.max(10, Math.min(2000, n))

export const gramsFromInput = (targetGrams) => clampGrams(Number(targetGrams) || 100)

export const withSlot = (prev, slotKey, nextItems) => ({
  ...prev,
  meals: {
    ...prev.meals,
    [slotKey]: nextItems,
  },
})

export function catalogItemToMeal(food, grams) {
  const factor = grams / 100
  return {
    id: newMealId(),
    name: food.nameFa,
    grams: Number(grams),
    amount: `${toPersianDigits(grams)} گرم`,
    kcal: Math.round((food.kcalPer100g || 0) * factor),
    protein: Math.round((food.proteinPer100g || 0) * factor),
    carbs: Math.round((food.carbsPer100g || 0) * factor),
    fat: Math.round((food.fatPer100g || 0) * factor),
    icon: food.icon,
  }
}

export function frequentItemToMeal(freqFood, grams) {
  const g = grams || 100
  const factor = g / 100
  return {
    id: newMealId(),
    name: freqFood.nameFa,
    grams: g,
    amount: `${toPersianDigits(g)} گرم`,
    kcal: Math.round((freqFood.kcalPer100g || 0) * factor),
    protein: Math.round((freqFood.proteinPer100g || 0) * factor),
    carbs: Math.round((freqFood.carbsPer100g || 0) * factor),
    fat: Math.round((freqFood.fatPer100g || 0) * factor),
    icon: freqFood.icon,
  }
}

export function comboItemsToMeals(combo) {
  if (!combo?.items?.length) return []
  return combo.items.map((it, idx) => ({
    id: 'm_' + Date.now().toString(36) + '_' + idx,
    name: it.name,
    grams: it.grams,
    amount: `${toPersianDigits(it.grams)} گرم`,
    kcal: it.kcal,
    protein: it.protein,
    carbs: it.carbs,
    fat: it.fat,
    icon: it.icon,
  }))
}

export function manualItemToMeal(manualItem) {
  return {
    id: 'm_' + Date.now().toString(36),
    name: manualItem.name.trim(),
    amount: manualItem.amount || '۱ وعده',
    kcal: Number(manualItem.kcal) || 0,
    protein: Number(manualItem.protein) || 0,
    carbs: Number(manualItem.carbs) || 0,
    fat: Number(manualItem.fat) || 0,
  }
}

export function rescaleItem(it, nextG) {
  const ratio = nextG / Math.max(1, currentGrams(it))
  return {
    ...it,
    grams: nextG,
    amount: `${toPersianDigits(nextG)} گرم`,
    kcal: Math.max(0, Math.round(it.kcal * ratio)),
    protein: Math.max(0, Math.round(it.protein * ratio)),
    carbs: Math.max(0, Math.round(it.carbs * ratio)),
    fat: Math.max(0, Math.round(it.fat * ratio)),
  }
}

export function cloneItemsWithNewIds(items) {
  return items.map(it => ({
    ...it,
    id: newMealId(),
  }))
}
