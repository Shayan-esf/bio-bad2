import { useState, useMemo, useEffect } from 'react'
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
  const [selectedUnit, setUnit] = useState(
    initialUnit || foodItem?.defaultUnit || 'grams'
  )
  const [amount, setAmount] = useState(
    initialAmount || foodItem?.defaultAmount || 100
  )
  const [contextTag, setContextTag] = useState(foodItem?.contextTag || null)

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const nutrients = useMemo(() => {
    if (!foodItem) return { grams: 0, kcal: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, sugar: 0, sodium: 0, cholesterol: 0 }
    const computed = computeFoodNutrients(foodItem, amount, selectedUnit)
    // A field the food data doesn't carry stays unknown; only report what exists.
    const unknownWhenMissing = [
      ['kcal', 'kcalPer100g'],
      ['protein', 'proteinPer100g'],
      ['carbs', 'carbsPer100g'],
      ['fat', 'fatPer100g'],
      ['fiber', 'fiberPer100g'],
      ['sugar', 'sugarPer100g'],
      ['sodium', 'sodiumPer100g'],
      ['cholesterol', 'cholesterolPer100g'],
    ]
    for (const [key, sourceKey] of unknownWhenMissing) {
      if (foodItem[sourceKey] == null) computed[key] = null
    }
    return computed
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

  const setSelectedUnit = id => {
    const next = availableUnits.find(unit => String(unit.id) === id)
    if (!next || next.id === selectedUnit) return
    if (Number(amount) > 0) {
      // Match the model's built-in unit precedence without rounding fractional weights.
      const current = availableUnits.find(unit => String(unit.id) === String(selectedUnit))
      const grams = FOOD_UNITS[selectedUnit]?.gramEquivalent ?? current?.gramEquivalent
      const nextGrams = FOOD_UNITS[next.id]?.gramEquivalent ?? next.gramEquivalent
      if (grams > 0 && nextGrams > 0) {
        const converted = Number(amount) * grams / nextGrams
        setAmount(Number(converted.toFixed(4)) || converted)
      }
    }
    setUnit(next.id)
  }

  const handleAmountChange = event => {
    const value = event.target.value
      .replace(/[۰-۹]/g, digit => String(digit.charCodeAt(0) - 1776))
      .replace(/[٠-٩]/g, digit => String(digit.charCodeAt(0) - 1632))
      .replace(/[٫,]/g, '.')
    if (/^\d*\.?\d*$/.test(value) && (value === '.' || Number.isFinite(Number(value)))) setAmount(value === '.' ? '0.' : value)
  }

  const handleConfirm = () => {
    const safeAmount = Number(amount)
    if (!Number.isFinite(safeAmount) || safeAmount <= 0) return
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
      micronutrients: safeNutrients.micronutrients,
      icon: foodItem.icon,
      image: foodItem.image,
      ...(contextTag ? { contextTag } : {}),
    }
    onSave(slotKey, logItem)
    onClose()
  }

  const categoryTheme = FOOD_CATEGORY_THEMES[foodItem?.category] || FOOD_CATEGORY_THEMES.default

  const microSources = nutrients.micronutrients || foodItem?.micronutrients || {}

  const giValue = microSources.gi ?? null
  const glValue = microSources.gl ?? null

  const giText = giValue == null ? null : giValue <= 35 ? 'خیلی کم' : giValue <= 55 ? 'کم' : giValue <= 69 ? 'متوسط' : giValue <= 84 ? 'بالا' : 'خیلی بالا'
  const giPercent = giValue == null ? null : Math.min(95, Math.max(5, giValue))

  const glText = glValue == null ? null : glValue <= 5 ? 'خیلی کم' : glValue <= 10 ? 'کم' : glValue <= 15 ? 'متوسط' : glValue <= 20 ? 'زیاد' : 'خیلی زیاد'
  const glPercent = glValue == null ? null : Math.min(95, Math.max(5, (glValue / 25) * 100))

  const microChips = [
    { key: 'iron', labelFa: 'آهن', value: microSources.iron, unit: 'میلی‌گرم', group: 'mineral', target: 14 },
    { key: 'zinc', labelFa: 'روی', value: microSources.zinc, unit: 'میلی‌گرم', group: 'mineral', target: 10 },
    { key: 'calcium', labelFa: 'کلسیم', value: microSources.calcium, unit: 'میلی‌گرم', group: 'mineral', target: 1000 },
    { key: 'magnesium', labelFa: 'منیزیم', value: microSources.magnesium, unit: 'میلی‌گرم', group: 'mineral', target: 360 },
    { key: 'potassium', labelFa: 'پتاسیم', value: microSources.potassium, unit: 'میلی‌گرم', group: 'mineral', target: 3000 },
    { key: 'vitamin_a', labelFa: 'ویتامین A', value: microSources.vitamin_a, unit: 'میکروگرم', group: 'vitamin', target: 800 },
    { key: 'vitamin_c', labelFa: 'ویتامین C', value: microSources.vitamin_c, unit: 'میلی‌گرم', group: 'vitamin', target: 85 },
    { key: 'vitamin_d', labelFa: 'ویتامین D', value: microSources.vitamin_d, unit: 'میکروگرم', group: 'vitamin', target: 15 },
    { key: 'vitamin_k', labelFa: 'ویتامین K', value: microSources.vitamin_k, unit: 'میکروگرم', group: 'vitamin', target: 105 },
    { key: 'vitamin_b6', labelFa: 'ویتامین B6', value: microSources.vitamin_b6, unit: 'میلی‌گرم', group: 'vitamin', target: 1.3 },
    { key: 'vitamin_b12', labelFa: 'ویتامین B12', value: microSources.vitamin_b12, unit: 'میکروگرم', group: 'vitamin', target: 2.4 },
    { key: 'folate', labelFa: 'فولات', value: microSources.folate, unit: 'میکروگرم', group: 'vitamin', target: 400 },
  ].filter(m => m.value != null)

  return {
    selectedUnit,
    setSelectedUnit,
    amount,
    contextTag,
    setContextTag,
    handleAmountChange,
    setAmountValue: setAmount,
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
    hasGlycemicData: giValue != null || glValue != null,
  }
}