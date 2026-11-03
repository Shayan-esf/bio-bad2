import { useState, useMemo } from 'react'
import { FOOD_UNITS } from '@domains/nutrition/features/calories/calorie-data.js'
import { computeFoodNutrients } from '@domains/nutrition/features/calories/calorie-model.js'
import { FOOD_CATEGORY_THEMES } from './portion-sheet-themes.js'

export function usePortionSheet({
  foodItem,
  slotKey = 'lunch',
  initialAmount,
  initialUnit,
  existingLogId,
  onSave,
  onClose,
}) {
  const [selectedUnit, setSelectedUnit] = useState(
    initialUnit || foodItem?.defaultUnit || 'grams'
  )
  const [amount, setAmount] = useState(
    initialAmount || foodItem?.defaultAmount || 100
  )

  const nutrients = useMemo(() => {
    if (!foodItem) return { grams: 0, kcal: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, sugar: 0, sodium: 0, cholesterol: 0 }
    return computeFoodNutrients(foodItem, amount, selectedUnit)
  }, [foodItem, amount, selectedUnit])

  const availableUnits = useMemo(() => {
    if (foodItem?.units && Array.isArray(foodItem.units) && foodItem.units.length > 0) {
      return foodItem.units.map(u => ({
        id: u.id || u.labelFa,
        labelFa: u.labelFa,
        gramEquivalent: u.gramEquivalent || Math.round((u.multiplier || 1) * 100),
      }))
    }
    return Object.values(FOOD_UNITS)
  }, [foodItem])

  const handleAmountChange = (e) => {
    const val = parseFloat(e.target.value)
    if (isNaN(val) || val < 0) {
      setAmount('')
    } else {
      setAmount(val)
    }
  }

  const handleConfirm = () => {
    const safeAmount = Number(amount) || (selectedUnit === 'grams' ? 100 : 1)
    const safeNutrients = computeFoodNutrients(foodItem, safeAmount, selectedUnit)

    const logItem = {
      id: existingLogId || `log_${Date.now()}`,
      foodId: foodItem.id,
      nameFa: foodItem.nameFa,
      amount: safeAmount,
      unit: selectedUnit,
      grams: safeNutrients.grams,
      kcal: safeNutrients.kcal,
      protein: safeNutrients.protein,
      carbs: safeNutrients.carbs,
      fat: safeNutrients.fat,
      fiber: safeNutrients.fiber,
      sugar: safeNutrients.sugar,
      sodium: safeNutrients.sodium,
      cholesterol: safeNutrients.cholesterol,
      icon: foodItem.icon,
      image: foodItem.image,
    }
    onSave(slotKey, logItem)
    onClose()
  }

  const categoryTheme = FOOD_CATEGORY_THEMES[foodItem?.category] || FOOD_CATEGORY_THEMES.default

  const scaledMicros = nutrients.micronutrients || foodItem?.micronutrients || {}
  const giValue = scaledMicros.gi ?? foodItem?.micronutrients?.gi ?? 43
  const glValue = scaledMicros.gl ?? foodItem?.micronutrients?.gl ?? 3.5

  const giText = giValue <= 35 ? 'خیلی کم' : giValue <= 55 ? 'کم' : giValue <= 69 ? 'متوسط' : giValue <= 84 ? 'بالا' : 'خیلی بالا'
  const giPercent = Math.min(95, Math.max(5, giValue))

  const glText = glValue <= 5 ? 'خیلی کم' : glValue <= 10 ? 'کم' : glValue <= 15 ? 'متوسط' : glValue <= 20 ? 'زیاد' : 'خیلی زیاد'
  const glPercent = Math.min(95, Math.max(5, (glValue / 25) * 100))

  const microChips = [
    { labelEn: 'Iron', value: scaledMicros.iron ?? 1.0 },
    { labelEn: 'Zinc', value: scaledMicros.zinc ?? 0.8 },
    { labelEn: 'Calcium', value: scaledMicros.calcium ?? 35.0 },
    { labelEn: 'Vitamin A', value: scaledMicros.vitamin_a ?? 175.0 },
    { labelEn: 'Vitamin C', value: scaledMicros.vitamin_c ?? 10.0 },
    { labelEn: 'Vitamin K', value: scaledMicros.vitamin_k ?? 25.0 },
    { labelEn: 'Magnesium', value: scaledMicros.magnesium ?? 20.0 },
    { labelEn: 'Potassium', value: scaledMicros.potassium ?? 180.0 },
  ].filter(m => m.value != null)

  return {
    selectedUnit,
    setSelectedUnit,
    amount,
    handleAmountChange,
    nutrients,
    availableUnits,
    handleConfirm,
    categoryTheme,
    microChips,
    giText,
    giValue,
    giPercent,
    glText,
    glValue,
    glPercent,
  }
}