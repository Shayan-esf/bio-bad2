import { useState } from 'react'
import { MACRO_SPLIT_PRESETS } from '../constants/prescription-constants.js'
import { scaleMealItem, withMealItems } from '../lib/prescription-ops.js'

export function usePrescriptionMacrosAndDay({
  caloriesInput, setCaloriesInput,
  proteinInput, setProteinInput,
  carbsInput, setCarbsInput,
  fatsInput, setFatsInput,
  waterInput, setWaterInput,
  selectedMacroPreset,
  supplements,
  weeklyDays,
  setWeeklyDays,
  activeDayIdx,
  currentDay,
  targetMealKey,
  notifyParent,
}) {
  const [isUnused] = useState(false)
  void isUnused

  const handleAutoDistributeMacros = () => {
    const totalKcal = Number(caloriesInput)
    if (!totalKcal) return
    const preset = MACRO_SPLIT_PRESETS.find(p => p.id === selectedMacroPreset) || MACRO_SPLIT_PRESETS[0]
    const pGrams = Math.round((totalKcal * (preset.pPct / 100)) / 4)
    const cGrams = Math.round((totalKcal * (preset.cPct / 100)) / 4)
    const fGrams = Math.round((totalKcal * (preset.fPct / 100)) / 9)
    setProteinInput(String(pGrams))
    setCarbsInput(String(cGrams))
    setFatsInput(String(fGrams))
    notifyParent(caloriesInput, pGrams, cGrams, fGrams, waterInput, supplements, weeklyDays)
  }

  const handleCaloriesChange = val => {
    setCaloriesInput(val)
    notifyParent(val, proteinInput, carbsInput, fatsInput, waterInput, supplements, weeklyDays)
  }
  const handleProteinChange = val => {
    setProteinInput(val)
    notifyParent(caloriesInput, val, carbsInput, fatsInput, waterInput, supplements, weeklyDays)
  }
  const handleCarbsChange = val => {
    setCarbsInput(val)
    notifyParent(caloriesInput, proteinInput, val, fatsInput, waterInput, supplements, weeklyDays)
  }
  const handleFatsChange = val => {
    setFatsInput(val)
    notifyParent(caloriesInput, proteinInput, carbsInput, val, waterInput, supplements, weeklyDays)
  }
  const handleWaterChange = val => {
    setWaterInput(val)
    notifyParent(caloriesInput, proteinInput, carbsInput, fatsInput, val, supplements, weeklyDays)
  }

  const commitDay = day => {
    const nextDays = { ...weeklyDays, [activeDayIdx]: day }
    setWeeklyDays(nextDays)
    notifyParent(caloriesInput, proteinInput, carbsInput, fatsInput, waterInput, supplements, nextDays)
  }

  const handleToggleRestDay = () => commitDay({ ...currentDay, isRestDay: !currentDay.isRestDay })
  const handleDayNotesChange = notesText => commitDay({ ...currentDay, coachNotes: notesText })

  const handleMealNotesChange = (mealKey, noteText) => {
    const dayMealNotes = { ...(currentDay.mealNotes || {}), [mealKey]: noteText }
    commitDay({ ...currentDay, mealNotes: dayMealNotes })
  }

  const handleAppendMealNote = (mealKey, chipText) => {
    const current = currentDay.mealNotes?.[mealKey] || ''
    handleMealNotesChange(mealKey, current ? `${current} | ${chipText}` : chipText)
  }

  const handleScaleItemPortion = (mealKey, itemIdx, factor) => {
    const mealList = [...(currentDay.meals?.[mealKey] || [])]
    const item = mealList[itemIdx]
    if (!item) return
    mealList[itemIdx] = scaleMealItem(item, factor)
    commitDay(withMealItems(currentDay, mealKey, mealList))
  }

  const handleClearDay = () => {
    commitDay({
      ...currentDay,
      meals: { breakfast: [], lunch: [], dinner: [], snack: [] },
      targetKcal: 0,
    })
  }

  const addMealItem = item => {
    const mealList = [...(currentDay.meals?.[targetMealKey] || []), item]
    commitDay(withMealItems(currentDay, targetMealKey, mealList))
  }

  return {
    handleAutoDistributeMacros,
    handleCaloriesChange,
    handleProteinChange,
    handleCarbsChange,
    handleFatsChange,
    handleWaterChange,
    commitDay,
    handleToggleRestDay,
    handleDayNotesChange,
    handleMealNotesChange,
    handleAppendMealNote,
    handleScaleItemPortion,
    handleClearDay,
    addMealItem,
  }
}
