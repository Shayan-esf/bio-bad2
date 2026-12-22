export function applySportsPresetState({
  presetPlan,
  setPlanTitle,
  setGeneralNotes,
  setWeeklyDays,
  setCaloriesInput,
  setProteinInput,
  setCarbsInput,
  setFatsInput,
  caloriesInput,
  proteinInput,
  carbsInput,
  fatsInput,
  waterInput,
  supplements,
  notifyParent,
}) {
  if (!presetPlan) return
  setPlanTitle(presetPlan.title)
  setGeneralNotes(presetPlan.notes || '')
  setWeeklyDays(presetPlan.weeklyDays)
  const sampleDay = presetPlan.weeklyDays[0] || {}
  if (sampleDay.targetKcal) setCaloriesInput(String(sampleDay.targetKcal))
  if (sampleDay.proteinGrams) setProteinInput(String(sampleDay.proteinGrams))
  if (sampleDay.carbsGrams) setCarbsInput(String(sampleDay.carbsGrams))
  if (sampleDay.fatGrams) setFatsInput(String(sampleDay.fatGrams))
  notifyParent(
    sampleDay.targetKcal || caloriesInput,
    sampleDay.proteinGrams || proteinInput,
    sampleDay.carbsGrams || carbsInput,
    sampleDay.fatGrams || fatsInput,
    waterInput,
    supplements,
    presetPlan.weeklyDays
  )
}

export function withReplacedMealItem(currentDay, mealKey, itemIdx, updater) {
  const mealItems = [...(currentDay.meals?.[mealKey] || [])]
  const target = mealItems[itemIdx]
  if (!target) return null
  mealItems[itemIdx] = updater(target)
  return {
    ...currentDay,
    meals: { ...currentDay.meals, [mealKey]: mealItems },
  }
}

export function buildFoodUnitsForPicker(selectedFoodItem, standardUnits) {
  if (selectedFoodItem?.units && Array.isArray(selectedFoodItem.units) && selectedFoodItem.units.length > 0) {
    return selectedFoodItem.units.map(u => ({
      id: u.id || u.labelFa,
      name: u.labelFa,
      gramFactor: u.gramEquivalent || Math.round((u.multiplier || 1) * 100),
    }))
  }
  return standardUnits
}

export function buildMealEntryFromPicker(selectedFoodItem, pickerItemDetails, foodPreparationNote) {
  return {
    id: `food_${selectedFoodItem.id}_${Date.now()}`,
    foodId: selectedFoodItem.id,
    name: selectedFoodItem.nameFa,
    amount: pickerItemDetails.amountLabel,
    grams: pickerItemDetails.totalGrams,
    kcal: pickerItemDetails.kcal,
    protein: pickerItemDetails.p,
    carbs: pickerItemDetails.c,
    fat: pickerItemDetails.f,
    icon: selectedFoodItem.icon || '🍲',
    note: foodPreparationNote.trim(),
  }
}
