import { useState, useMemo, useEffect } from 'react'
import { DEFAULT_DIET_PLAN, WEEK_DAYS_FA, normalizeWeeklyDays } from '../../../../nutrition/lib/diet/diet-service.js'
import useCoachFoodSearch from './useCoachFoodSearch.js'
import useCoachPrescriptionBank from './useCoachPrescriptionBank.js'
import usePrescriptionSupplements from './usePrescriptionSupplements.js'
import { usePrescriptionMacrosAndDay } from './usePrescriptionMacrosAndDay.js'
import { applySportsPresetState, withReplacedMealItem, buildFoodUnitsForPicker, buildMealEntryFromPicker } from '../lib/prescription-preset-helpers.js'
import { MACRO_SPLIT_PRESETS, MEAL_CATEGORIES, STANDARD_UNITS } from '../constants/prescription-constants.js'
import {
  buildDietExportText,
  computeMetabolicResults,
  computePickerItemDetails,
  copyDayMealsToDays,
  copyMealToDays,
  copyMealToSlot,
  scaleMealItem,
  withMealItems,
} from '../lib/prescription-ops.js'

const EMPTY_DAY = (idx, targetKcal = null) => ({
  dayName: WEEK_DAYS_FA[idx]?.name || 'شنبه',
  isRestDay: false,
  targetKcal,
  coachNotes: '',
  mealNotes: { breakfast: '', lunch: '', dinner: '', snack: '' },
  meals: { breakfast: [], lunch: [], dinner: [], snack: [] },
})

export default function usePrescriptionPlan({ selectedTrainee, onSendPlan, onUpdateNutrition, toast = () => {} }) {
  const [activeDayIdx, setActiveDayIdx] = useState(0)

  // Plan Title & General Notes
  const [planTitle, setPlanTitle] = useState(
    selectedTrainee?.dietPlan?.title || `رژیم غذایی اختصاصی ${selectedTrainee?.name || 'شاگرد'}`
  )
  const [generalNotes, setGeneralNotes] = useState(
    selectedTrainee?.dietPlan?.notes || selectedTrainee?.dietPlan?.generalNotes || 'نوشیدن آب روزانه، پرهیز از شکر مصنوعی و رعایت زمان‌بندی وعده‌ها.'
  )

  // Weekly Days Dictionary (0..6)
  const [weeklyDays, setWeeklyDays] = useState(() => {
    const raw = selectedTrainee?.dietPlan?.weeklyDays || DEFAULT_DIET_PLAN.weeklyDays
    return normalizeWeeklyDays(raw)
  })

  // Targets state with buffer strings to avoid input jumping during editing
  const [caloriesInput, setCaloriesInput] = useState(
    String(selectedTrainee?.nutrition?.targetCalories || selectedTrainee?.dietPlan?.targetCalories || '')
  )
  const [proteinInput, setProteinInput] = useState(
    String(selectedTrainee?.nutrition?.proteinGrams || selectedTrainee?.dietPlan?.proteinGrams || '')
  )
  const [carbsInput, setCarbsInput] = useState(
    String(selectedTrainee?.nutrition?.carbsGrams || selectedTrainee?.dietPlan?.carbsGrams || '')
  )
  const [fatsInput, setFatsInput] = useState(
    String(selectedTrainee?.nutrition?.fatsGrams || selectedTrainee?.dietPlan?.fatsGrams || '')
  )
  const [waterInput, setWaterInput] = useState(
    String(selectedTrainee?.nutrition?.waterTargetLiters || selectedTrainee?.dietPlan?.waterTargetLiters || '')
  )

  // Supplements state lives in usePrescriptionSupplements below.

  // Calorie-First Assistant Preset Selector
  const [selectedMacroPreset, setSelectedMacroPreset] = useState('hypertrophy')

  // Metabolic Calculator State
  const [calcFormula, setCalcFormula] = useState('mifflin')
  const [calcWeight, setCalcWeight] = useState(
    Number(selectedTrainee?.biometrics?.weightKg) || Number(selectedTrainee?.weightKg) || ''
  )
  const [calcHeight, setCalcHeight] = useState(
    Number(selectedTrainee?.biometrics?.heightCm) || Number(selectedTrainee?.heightCm) || ''
  )
  const [calcAge, setCalcAge] = useState(Number(selectedTrainee?.age) || '')
  const [calcGender, setCalcGender] = useState(selectedTrainee?.gender || '')
  const [calcLbm] = useState(Number(selectedTrainee?.lbmKg) || null)
  const [calcActivity, setCalcActivity] = useState('moderate')
  const [calcGoal, setCalcGoal] = useState('surplus_lean')

  // Food Picker Modal State
  const [isFoodPickerOpen, setIsFoodPickerOpen] = useState(false)
  const [targetMealKey, setTargetMealKey] = useState('breakfast')
  const [selectedFoodItem, setSelectedFoodItem] = useState(null)
  const [selectedUnit, setSelectedUnit] = useState('grams')
  const [portionQuantity, setPortionQuantity] = useState('100')
  const [foodPreparationNote, setFoodPreparationNote] = useState('')

  // Dietary Restrictions & Allergies State
  const [dietaryRestrictions, setDietaryRestrictions] = useState(() => {
    return (
      selectedTrainee?.dietPlan?.dietaryRestrictions ||
      selectedTrainee?.dietaryRestrictions ||
      ['none']
    )
  })

  const {
    supplements, setSupplements,
    isAddingSupplement, setIsAddingSupplement,
    newSupName, setNewSupName,
    newSupDosage, setNewSupDosage,
    newSupTiming, setNewSupTiming,
    isCopiedWhatsApp,
    handleExportWhatsApp,
    handleAddSupplement,
    handleRemoveSupplement,
  } = usePrescriptionSupplements({
    initialSupplements: selectedTrainee?.nutrition?.supplements || selectedTrainee?.dietPlan?.supplements || [],
    planTitle,
    traineeName: selectedTrainee?.name,
    caloriesInput,
    proteinInput,
    carbsInput,
    fatsInput,
    waterInput,
    dietaryRestrictions,
    generalNotes,
    weeklyDays,
    notifyParent: (...args) => notifyParent(...args),
  })

  const {
    coachCustomFoods,
    coachCustomRecipes,
    persistCustomFood,
    persistCustomRecipe,
    dietBankRecords,
    supplementBankRecords,
    handleSavePlanToDietBank,
    handleApplyDietBankRecord,
    handleSaveStackToBank,
  } = useCoachPrescriptionBank({
    selectedTrainee,
    planTitle,
    setPlanTitle,
    generalNotes,
    setGeneralNotes,
    caloriesInput,
    setCaloriesInput,
    proteinInput,
    setProteinInput,
    carbsInput,
    setCarbsInput,
    fatsInput,
    setFatsInput,
    waterInput,
    setWaterInput,
    dietaryRestrictions,
    setDietaryRestrictions,
    weeklyDays,
    setWeeklyDays,
    activeDayIdx,
    supplements,
    notifyParent: (...args) => notifyParent(...args),
    toast,
  })

  // Modals for Recipe Creator and Recipe Picker
  const [isCustomRecipeModalOpen, setIsCustomRecipeModalOpen] = useState(false)
  const [isRecipePickerModalOpen, setIsRecipePickerModalOpen] = useState(false)
  const [recipePickerTargetMealKey, setRecipePickerTargetMealKey] = useState('lunch')

  const handleOpenRecipePicker = (targetMeal = 'lunch') => {
    setRecipePickerTargetMealKey(targetMeal)
    setIsRecipePickerModalOpen(true)
  }

  const handleAddRecipeToMeal = (recipe, targetMealKey = 'lunch') => {
    if (!recipe) return
    const mealKey = targetMealKey || 'lunch'
    const newMealItem = {
      id: `recipe_${recipe.id || Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      name: recipe.title,
      amount: recipe.prepTime ? `۱ پرس (${recipe.prepTime})` : '۱ پرس',
      unit: 'پرس',
      unitFa: 'پرس',
      kcal: Number(recipe.kcal) || 0,
      protein: Number(recipe.protein) || 0,
      carbs: Number(recipe.carbs) || 0,
      fat: Number(recipe.fat) || 0,
      icon: '🍲',
      note: recipe.coachTip || 'دستور پخت اختصاصی مربی',
      isCustomRecipe: true,
      recipeDetails: {
        ingredients: recipe.ingredients || [],
        instructions: recipe.instructions || [],
      },
    }

    const updatedMeals = {
      ...currentDay.meals,
      [mealKey]: [...(currentDay.meals?.[mealKey] || []), newMealItem],
    }

    const nextDays = {
      ...weeklyDays,
      [activeDayIdx]: {
        ...currentDay,
        meals: updatedMeals,
      },
    }

    setWeeklyDays(nextDays)
    notifyParent(caloriesInput, proteinInput, carbsInput, fatsInput, waterInput, supplements, nextDays)
    toast(`دستور پخت «${recipe.title}» به وعده اضافه شد.`)
  }

  const handleSaveCustomRecipe = (recipe, saveToBank) => {
    if (saveToBank) {
      persistCustomRecipe(recipe, true)
      toast(`دستور پخت «${recipe.title}» در بانک دستورهای مربی ذخیره شد.`)
    }
    handleAddRecipeToMeal(recipe, recipePickerTargetMealKey)
  }

  const handleUpdateDailyAdvice = (dayIdx, text) => {
    const targetDay = weeklyDays?.[dayIdx] || EMPTY_DAY(dayIdx)
    const nextDays = {
      ...weeklyDays,
      [dayIdx]: {
        ...targetDay,
        coachNotes: text,
      },
    }
    setWeeklyDays(nextDays)
    notifyParent(caloriesInput, proteinInput, carbsInput, fatsInput, waterInput, supplements, nextDays)
    toast(`توصیه روز ${WEEK_DAYS_FA[dayIdx]?.name || ''} ذخیره شد.`)
  }

  const handleSendNudge = (message, category = 'پیام مربی') => {
    toast(`پیام «${category}» با موفقیت برای شاگرد ارسال شد.`)
  }

  const foodSearch = useCoachFoodSearch({ isFoodPickerOpen, coachCustomFoods })

  // Copy Day Modal State
  const [copyTargetDays, setCopyTargetDays] = useState([])

  // Substitutor & Auto-Balancer Modal State
  const [isSubstitutesModalOpen, setIsSubstitutesModalOpen] = useState(false)
  const [substituteTargetItem, setSubstituteTargetItem] = useState(null)
  const [substituteTargetMealKey, setSubstituteTargetMealKey] = useState('lunch')
  const [substituteTargetItemIdx, setSubstituteTargetItemIdx] = useState(0)

  const [isAutoBalanceModalOpen, setIsAutoBalanceModalOpen] = useState(false)
  const [autoBalanceTargetMealKey, setAutoBalanceTargetMealKey] = useState('lunch')

  // Synchronize when selected trainee changes
  useEffect(() => {
    if (!selectedTrainee) return
    if (selectedTrainee.dietPlan) {
      setPlanTitle(selectedTrainee.dietPlan.title || `رژیم غذایی اختصاصی ${selectedTrainee.name}`)
      setGeneralNotes(selectedTrainee.dietPlan.notes || selectedTrainee.dietPlan.generalNotes || '')
      if (selectedTrainee.dietPlan.weeklyDays) {
        setWeeklyDays(normalizeWeeklyDays(selectedTrainee.dietPlan.weeklyDays))
      }
      if (selectedTrainee.dietPlan.dietaryRestrictions) {
        setDietaryRestrictions(selectedTrainee.dietPlan.dietaryRestrictions)
      }
    } else if (selectedTrainee.dietaryRestrictions) {
      setDietaryRestrictions(selectedTrainee.dietaryRestrictions)
    }
    const source = selectedTrainee.nutrition || selectedTrainee.dietPlan || {}
    setCaloriesInput(String(source.targetCalories ?? ''))
    setProteinInput(String(source.proteinGrams ?? ''))
    setCarbsInput(String(source.carbsGrams ?? ''))
    setFatsInput(String(source.fatsGrams ?? ''))
    setWaterInput(String(source.waterTargetLiters ?? ''))
    setSupplements(Array.isArray(source.supplements) ? source.supplements : [])
    setCalcWeight(Number(selectedTrainee.biometrics?.weightKg) || Number(selectedTrainee.weightKg) || '')
    setCalcHeight(Number(selectedTrainee.biometrics?.heightCm) || Number(selectedTrainee.heightCm) || '')
    setCalcAge(Number(selectedTrainee.age) || '')
    setCalcGender(selectedTrainee.gender || '')
  }, [selectedTrainee])

  // Metabolic Calculations
  const hasBodyInputs =
    Number(calcWeight) > 0 && Number(calcHeight) > 0 && Number(calcAge) > 0 && Boolean(calcGender)

  const metabolicResults = useMemo(
    () =>
      hasBodyInputs
        ? computeMetabolicResults({
        calcWeight,
        calcHeight,
        calcAge,
        calcGender,
        calcLbm,
        calcFormula,
        calcActivity,
        calcGoal,
      })
        : null,
    [calcWeight, calcHeight, calcAge, calcGender, calcLbm, calcFormula, calcActivity, calcGoal, hasBodyInputs]
  )

  // Construct official full diet plan
  const buildOfficialPlan = (customWeeklyDays = weeklyDays) => {
    return {
      id: selectedTrainee?.dietPlan?.id || `diet_plan_${selectedTrainee?.id || 't'}_${Date.now()}`,
      title: planTitle.trim() || `رژیم غذایی اختصاصی ${selectedTrainee?.name || 'شاگرد'}`,
      author: selectedTrainee?.coachName || 'مربی رسمی بیو پاد',
      authorRole: 'coach',
      coachId: selectedTrainee?.coachId || '',
      coachName: selectedTrainee?.coachName || '',
      isCoachPrescribed: true,
      prescribedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      notes: generalNotes.trim(),
      generalNotes: generalNotes.trim(),
      dietaryRestrictions,
      targetCalories: Number(caloriesInput) || 0,
      proteinGrams: Number(proteinInput) || 0,
      carbsGrams: Number(carbsInput) || 0,
      fatsGrams: Number(fatsInput) || 0,
      waterTargetLiters: Number(waterInput) || 0,
      weeklyDays: customWeeklyDays,
      supplements,
    }
  }

  // Notify parent component
  const notifyParent = (kcal, p, c, f, w, sups, days) => {
    const payload = {
      targetCalories: Number(kcal) || 0,
      proteinGrams: Number(p) || 0,
      carbsGrams: Number(c) || 0,
      fatsGrams: Number(f) || 0,
      waterTargetLiters: Number(w) || 0,
      supplements: sups || supplements,
    }
    const fullPlan = buildOfficialPlan(days || weeklyDays)
    onUpdateNutrition?.(payload, fullPlan)
  }

  // Current Active Day Object
  const currentDay = weeklyDays[activeDayIdx] || EMPTY_DAY(activeDayIdx, Number(caloriesInput) || null)

  const {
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
  } = usePrescriptionMacrosAndDay({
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
  })

  // Open Food Picker for a Meal
  const handleOpenFoodPicker = mealKey => {
    setTargetMealKey(mealKey)
    setSelectedFoodItem(null)
    setSelectedUnit('grams')
    setPortionQuantity('100')
    setFoodPreparationNote('')
    foodSearch.setFoodSearchQuery('')
    setIsFoodPickerOpen(true)
  }

  // Dynamic units for selected food
  const availableUnitsForFood = useMemo(
    () => buildFoodUnitsForPicker(selectedFoodItem, STANDARD_UNITS),
    [selectedFoodItem]
  )

  // Calculate effective grams and macros for selected food in picker
  const pickerItemDetails = useMemo(() => {
    const unitObj = availableUnitsForFood.find(u => u.id === selectedUnit) || availableUnitsForFood[0]
    return computePickerItemDetails(selectedFoodItem, unitObj, portionQuantity, selectedUnit)
  }, [selectedFoodItem, selectedUnit, portionQuantity, availableUnitsForFood])

  // Add selected food from FOOD_DATABASE to active meal
  const handleAddFoodToMeal = () => {
    if (!selectedFoodItem || !pickerItemDetails) return
    addMealItem(buildMealEntryFromPicker(selectedFoodItem, pickerItemDetails, foodPreparationNote))
    setIsFoodPickerOpen(false)
  }

  // Remove a food item from a meal
  const handleRemoveFoodFromMeal = (mealKey, itemIdx) => {
    const mealList = [...(currentDay.meals?.[mealKey] || [])]
    mealList.splice(itemIdx, 1)
    commitDay(withMealItems(currentDay, mealKey, mealList))
  }

  // Execute Copy Meal to target days or target slot
  const handleExecuteCopyMeal = ({ mode, targetDays, targetSlot, sourceMealKey, sourceDayIdx }) => {
    const nextDays = { ...weeklyDays }
    const sourceDay = nextDays[sourceDayIdx] || currentDay
    const sourceItems = JSON.parse(JSON.stringify(sourceDay.meals?.[sourceMealKey] || []))

    if (mode === 'other_slot' && targetSlot) {
      nextDays[sourceDayIdx] = copyMealToSlot(sourceDay, sourceMealKey, targetSlot, sourceItems)
    } else if (Array.isArray(targetDays)) {
      Object.assign(
        nextDays,
        copyMealToDays(nextDays, { sourceDayIdx, sourceMealKey, targetDays, sourceItems })
      )
    }

    setWeeklyDays(nextDays)
    notifyParent(caloriesInput, proteinInput, carbsInput, fatsInput, waterInput, supplements, nextDays)
  }

  // Copy Day Meals to Target Days
  const handleExecuteCopyDay = () => {
    if (!copyTargetDays.length) return
    const nextDays = copyDayMealsToDays(weeklyDays, activeDayIdx, currentDay, copyTargetDays)

    setWeeklyDays(nextDays)
    setCopyTargetDays([])
    notifyParent(caloriesInput, proteinInput, carbsInput, fatsInput, waterInput, supplements, nextDays)
  }

  // Sports Preset Handler
  const handleApplySportsPreset = presetPlan =>
    applySportsPresetState({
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
    })

  // Open Substitutes Modal for a specific item
  const handleOpenSubstitutes = (item, mealKey, idx) => {
    setSubstituteTargetItem(item)
    setSubstituteTargetMealKey(mealKey)
    setSubstituteTargetItemIdx(idx)
    setIsSubstitutesModalOpen(true)
  }

  const replaceSubstituteItem = updater => {
    const nextDay = withReplacedMealItem(currentDay, substituteTargetMealKey, substituteTargetItemIdx, updater)
    if (nextDay) commitDay(nextDay)
  }

  // Apply Macro Substitute
  const handleApplySubstitute = newFoodItem => {
    replaceSubstituteItem(target => ({ ...target, ...newFoodItem }))
  }

  // Append Alternative Note to Food
  const handleAppendNoteToFood = noteText => {
    replaceSubstituteItem(target => {
      const currentNote = target.note || ''
      const combinedNote = currentNote ? `${currentNote} | ${noteText}` : noteText
      return { ...target, note: combinedNote }
    })
  }

  // Open Auto Balance Modal
  const handleOpenAutoBalance = mealKey => {
    setAutoBalanceTargetMealKey(mealKey)
    setIsAutoBalanceModalOpen(true)
  }

  // Add Balanced Items to Meal
  const handleAddAutoBalancedItems = newItems => {
    const mealItems = [...(currentDay.meals?.[autoBalanceTargetMealKey] || []), ...newItems]
    commitDay({
      ...currentDay,
      meals: { ...currentDay.meals, [autoBalanceTargetMealKey]: mealItems },
    })
  }

  // Final Action: Send and synchronize with athlete
  const handleSendAndSyncWithTrainee = () => {
    const finalPlan = buildOfficialPlan()
    const payload = {
      targetCalories: Number(caloriesInput) || 0,
      proteinGrams: Number(proteinInput) || 0,
      carbsGrams: Number(carbsInput) || 0,
      fatsGrams: Number(fatsInput) || 0,
      waterTargetLiters: Number(waterInput) || 0,
      supplements,
    }
    onSendPlan?.(payload, finalPlan)
  }

  return {
    activeDayIdx,
    setActiveDayIdx,
    planTitle,
    setPlanTitle,
    generalNotes,
    setGeneralNotes,
    weeklyDays,
    currentDay,
    dietaryRestrictions,
    setDietaryRestrictions,
    caloriesInput,
    setCaloriesInput,
    proteinInput,
    setProteinInput,
    carbsInput,
    setCarbsInput,
    fatsInput,
    setFatsInput,
    waterInput,
    supplements,
    setSupplements,
    isAddingSupplement,
    setIsAddingSupplement,
    newSupName,
    setNewSupName,
    newSupDosage,
    setNewSupDosage,
    newSupTiming,
    setNewSupTiming,
    selectedMacroPreset,
    setSelectedMacroPreset,
    calcFormula,
    setCalcFormula,
    calcWeight,
    setCalcWeight,
    calcHeight,
    setCalcHeight,
    calcAge,
    setCalcAge,
    calcGender,
    setCalcGender,
    calcActivity,
    setCalcActivity,
    calcGoal,
    setCalcGoal,
    metabolicResults,
    buildOfficialPlan,
    notifyParent,
    handleAutoDistributeMacros,
    handleCaloriesChange,
    handleProteinChange,
    handleCarbsChange,
    handleFatsChange,
    handleWaterChange,
    handleToggleRestDay,
    handleDayNotesChange,
    handleMealNotesChange,
    handleAppendMealNote,
    handleScaleItemPortion,
    handleClearDay,
    addMealItem,
    persistCustomFood,
    foodSearch,
    copyTargetDays,
    setCopyTargetDays,
    handleExecuteCopyMeal,
    handleExecuteCopyDay,
    handleApplySportsPreset,
    isSubstitutesModalOpen,
    setIsSubstitutesModalOpen,
    substituteTargetItem,
    handleOpenSubstitutes,
    handleApplySubstitute,
    handleAppendNoteToFood,
    isAutoBalanceModalOpen,
    setIsAutoBalanceModalOpen,
    autoBalanceTargetMealKey,
    handleOpenAutoBalance,
    handleAddAutoBalancedItems,
    isCopiedWhatsApp,
    handleExportWhatsApp,
    handleAddSupplement,
    handleRemoveSupplement,
    handleSendAndSyncWithTrainee,
    coachCustomRecipes,
    persistCustomRecipe,
    isCustomRecipeModalOpen,
    setIsCustomRecipeModalOpen,
    isRecipePickerModalOpen,
    setIsRecipePickerModalOpen,
    recipePickerTargetMealKey,
    setRecipePickerTargetMealKey,
    handleOpenRecipePicker,
    handleAddRecipeToMeal,
    handleSaveCustomRecipe,
    handleUpdateDailyAdvice,
    handleSendNudge,
    bank: {
      dietBankRecords,
      handleApplyDietBankRecord,
      handleSavePlanToDietBank,
      handleSaveStackToBank,
      supplementBankRecords,
    },
    picker: {
      isFoodPickerOpen,
      setIsFoodPickerOpen,
      targetMealKey,
      setTargetMealKey,
      selectedFoodItem,
      setSelectedFoodItem,
      selectedUnit,
      setSelectedUnit,
      portionQuantity,
      setPortionQuantity,
      foodPreparationNote,
      setFoodPreparationNote,
      availableUnitsForFood,
      pickerItemDetails,
      handleOpenFoodPicker,
      handleAddFoodToMeal,
      handleRemoveFoodFromMeal,
    },
  }
}
