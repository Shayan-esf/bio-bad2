import { calcNutrients } from './food-scanner.js'

// One logged-food line: a scanned or picked product, its nutrients re-scaled to `grams`, and the
// display fields (name, brand, pack icon, slot unit) around it.
function scanItem(source, { id, foodId, barcode, grams, unit, icon, brand = '' }) {
  const nut = calcNutrients(source, grams)
  return {
    id,
    foodId,
    barcode,
    nameFa: source.nameFa,
    brand,
    kcalPer100g: source.kcalPer100g || 0,
    proteinPer100g: source.proteinPer100g || 0,
    carbsPer100g: source.carbsPer100g || 0,
    fatPer100g: source.fatPer100g || 0,
    amount: 1,
    unit,
    grams,
    kcal: nut.kcal,
    protein: nut.protein,
    carbs: nut.carbs,
    fat: nut.fat,
    icon,
    ...(source.ingredientsText ? { ingredientsText: source.ingredientsText } : {}),
    ...(Array.isArray(source.allergensTags) && source.allergensTags.length ? { allergensTags: source.allergensTags } : {}),
    ...(Array.isArray(source.tracesTags) && source.tracesTags.length ? { tracesTags: source.tracesTags } : {}),
    ...(source.iranTrafficLight && Object.keys(source.iranTrafficLight).length ? { iranTrafficLight: source.iranTrafficLight } : {}),
    ...(source.sodiumMgPer100g != null ? { sodiumMgPer100g: source.sodiumMgPer100g } : {}),
    ...(source.sugarsPer100g != null ? { sugarsPer100g: source.sugarsPer100g } : {}),
    ...(source.saturatedFatPer100g != null ? { saturatedFatPer100g: source.saturatedFatPer100g } : {}),
    ...(source.transFatPer100g != null ? { transFatPer100g: source.transFatPer100g } : {}),
  }
}

// A barcode product scanned into the multi-scan basket (one pack).
export function barcodeCartItem(prod) {
  return scanItem(prod, {
    id: `scan_cart_${Date.now()}_${Math.random()}`,
    foodId: `bc_${prod.barcode}`,
    barcode: prod.barcode,
    grams: prod.servingGrams || 100,
    unit: 'بسته',
    icon: prod.icon || '📦',
    brand: prod.brand || '',
  })
}

// The same product added again from the recent-scans bar, counted as a serving.
export function recentCartItem(prod) {
  return scanItem(prod, {
    id: `rec_${Date.now()}_${Math.random()}`,
    foodId: `bc_${prod.barcode || Date.now()}`,
    barcode: prod.barcode || '',
    grams: prod.servingGrams || 100,
    unit: 'سهم',
    icon: prod.icon || '📦',
    brand: prod.brand || '',
  })
}

export function customBarcodeProduct(form, barcode) {
  const kcal = Math.max(0, Number(form.kcalPer100g) || 0)
  const protein = Math.max(0, Number(form.proteinPer100g) || 0)
  const carbs = Math.max(0, Number(form.carbsPer100g) || 0)
  const fat = Math.max(0, Number(form.fatPer100g) || 0)
  const servingGrams = Math.max(10, Number(form.servingGrams) || 100)

  return {
    barcode,
    nameFa: form.brand ? `${form.brand} - ${form.nameFa}` : form.nameFa,
    brand: form.brand,
    icon: '📦',
    kcalPer100g: kcal,
    proteinPer100g: protein,
    carbsPer100g: carbs,
    fatPer100g: fat,
    servingGrams,
    ...(Array.isArray(form.allergensTags) && form.allergensTags.length ? { allergensTags: form.allergensTags } : {}),
    ...(form.iranTrafficLight && Object.keys(form.iranTrafficLight).length ? { iranTrafficLight: form.iranTrafficLight } : {}),
    source: 'user_contributed',
  }
}

export function customBarcodeCartItem(product, barcode, servingGrams) {
  return scanItem(product, {
    id: `scan_cart_${Date.now()}`,
    foodId: `bc_${barcode}`,
    barcode,
    grams: servingGrams,
    unit: 'بسته',
    icon: '📦',
    brand: product.brand || '',
  })
}

// A food picked from the Iranian database and dropped onto the plate (or into the basket).
export function manualFoodItem(food) {
  const grams = food.defaultAmount && food.defaultUnit === 'grams' ? food.defaultAmount : 100
  return {
    id: `item_manual_${food.id}_${Date.now()}`,
    foodId: food.id,
    nameFa: food.nameFa,
    icon: food.icon || '🍲',
    amount: food.defaultAmount || 1,
    unit: food.defaultUnit || 'سهم',
    grams,
    kcalPer100g: food.kcalPer100g,
    proteinPer100g: food.proteinPer100g,
    carbsPer100g: food.carbsPer100g,
    fatPer100g: food.fatPer100g,
    ...calcNutrients(food, grams),
  }
}

// Sum of a scanned list, with the one-decimal rounding the totals strip prints.
export function sumItemNutrients(items) {
  const tot = items.reduce(
    (acc, it) => {
      acc.kcal += it.kcal || 0
      acc.protein += it.protein || 0
      acc.carbs += it.carbs || 0
      acc.fat += it.fat || 0
      return acc
    },
    { kcal: 0, protein: 0, carbs: 0, fat: 0 }
  )
  tot.protein = Number(tot.protein.toFixed(1))
  tot.carbs = Number(tot.carbs.toFixed(1))
  tot.fat = Number(tot.fat.toFixed(1))
  return tot
}
