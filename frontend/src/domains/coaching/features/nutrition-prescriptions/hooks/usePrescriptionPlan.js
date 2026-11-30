import { useState, useMemo, useEffect } from 'react'
import { useStore } from '@store/core/useStore.js'
import { ensureTrainerState } from '@domains/coaching/lib/trainer/trainer.js'
import {
  addBankItem,
  makeBankItem,
  patchBankItem,
  selectByKind,
} from '@domains/coaching/lib/coach-bank/coach-bank.js'
import { DEFAULT_DIET_PLAN, WEEK_DAYS_FA, normalizeWeeklyDays } from '../../../../nutrition/lib/diet/diet-service.js'
import useCoachFoodSearch from './useCoachFoodSearch.js'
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

  // Supplements list
  const [supplements, setSupplements] = useState(
    selectedTrainee?.nutrition?.supplements || selectedTrainee?.dietPlan?.supplements || []
  )

  // Add Supplement State
  const [isAddingSupplement, setIsAddingSupplement] = useState(false)
  const [newSupName, setNewSupName] = useState('')
  const [newSupDosage, setNewSupDosage] = useState('')
  const [newSupTiming, setNewSupTiming] = useState('')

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

  // The coach's own food library lives in the synced bank, so it follows him to any device.
  const coachBank = useStore(s => s.S?.trainer?.bank)
  const coachCustomFoods = useMemo(
    () => selectByKind(coachBank, 'food').map(record => record.payload),
    [coachBank]
  )

  const persistCustomFood = foodItem => {
    const name = foodItem.nameFa || foodItem.name
    useStore.getState().update(draft => {
      ensureTrainerState(draft)
      const twin = draft.trainer.bank.find(
        record => record.kind === 'food' && (record.payload?.nameFa || record.payload?.name) === name
      )
      draft.trainer.bank = twin
        ? patchBankItem(draft.trainer.bank, twin.id, { title: name, payload: foodItem })
        : addBankItem(
            draft.trainer.bank,
            makeBankItem({
              kind: 'food',
              title: name,
              subtitle: foodItem.categoryFa || '',
              source: 'custom',
              payload: foodItem,
            })
          )
    })
  }

  const coachCustomRecipes = useMemo(
    () => selectByKind(coachBank, 'recipe'),
    [coachBank]
  )

  const persistCustomRecipe = (recipe, saveToBank = true) => {
    if (!saveToBank) return
    useStore.getState().update(draft => {
      ensureTrainerState(draft)
      const twin = draft.trainer.bank.find(
        record => record.kind === 'recipe' && (record.payload?.title || record.title) === recipe.title
      )
      draft.trainer.bank = twin
        ? patchBankItem(draft.trainer.bank, twin.id, { title: recipe.title, payload: recipe })
        : addBankItem(
            draft.trainer.bank,
            makeBankItem({
              kind: 'recipe',
              title: recipe.title,
              subtitle: `${recipe.kcal || 0} kcal | ${recipe.protein || 0}g پروتئین`,
              source: 'custom',
              payload: recipe,
            })
          )
    })
  }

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

  // Calorie-First Assistant Macro Distribution
  const handleAutoDistributeMacros = () => {
    const totalKcal = Number(caloriesInput)
    if (!totalKcal) return
    const preset = MACRO_SPLIT_PRESETS.find(p => p.id === selectedMacroPreset) || MACRO_SPLIT_PRESETS[0]

    const pKcal = totalKcal * (preset.pPct / 100)
    const cKcal = totalKcal * (preset.cPct / 100)
    const fKcal = totalKcal * (preset.fPct / 100)

    const pGrams = Math.round(pKcal / 4)
    const cGrams = Math.round(cKcal / 4)
    const fGrams = Math.round(fKcal / 9)

    setProteinInput(String(pGrams))
    setCarbsInput(String(cGrams))
    setFatsInput(String(fGrams))

    notifyParent(caloriesInput, pGrams, cGrams, fGrams, waterInput, supplements, weeklyDays)
  }

  // Direct macro edits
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

  // Current Active Day Object
  const currentDay = weeklyDays[activeDayIdx] || EMPTY_DAY(activeDayIdx, Number(caloriesInput) || null)

  const commitDay = day => {
    const nextDays = { ...weeklyDays, [activeDayIdx]: day }
    setWeeklyDays(nextDays)
    notifyParent(caloriesInput, proteinInput, carbsInput, fatsInput, waterInput, supplements, nextDays)
  }

  // Toggle Rest Day for active day
  const handleToggleRestDay = () => {
    commitDay({ ...currentDay, isRestDay: !currentDay.isRestDay })
  }

  // Update Day Coach Notes
  const handleDayNotesChange = notesText => {
    commitDay({ ...currentDay, coachNotes: notesText })
  }

  // Update Meal-level Notes
  const handleMealNotesChange = (mealKey, noteText) => {
    const dayMealNotes = { ...(currentDay.mealNotes || {}) }
    dayMealNotes[mealKey] = noteText
    commitDay({ ...currentDay, mealNotes: dayMealNotes })
  }

  // Quick Append Meal Note Chip
  const handleAppendMealNote = (mealKey, chipText) => {
    const current = currentDay.mealNotes?.[mealKey] || ''
    const next = current ? `${current} | ${chipText}` : chipText
    handleMealNotesChange(mealKey, next)
  }

  // Quick Scale Item Portion
  const handleScaleItemPortion = (mealKey, itemIdx, factor) => {
    const mealList = [...(currentDay.meals?.[mealKey] || [])]
    const item = mealList[itemIdx]
    if (!item) return

    mealList[itemIdx] = scaleMealItem(item, factor)
    commitDay(withMealItems(currentDay, mealKey, mealList))
  }

  // Clear All Meals for Active Day
  const handleClearDay = () => {
    commitDay({
      ...currentDay,
      meals: { breakfast: [], lunch: [], dinner: [], snack: [] },
      targetKcal: 0,
    })
  }

  // Append a single item to the currently targeted meal
  const addMealItem = item => {
    const mealList = [...(currentDay.meals?.[targetMealKey] || []), item]
    commitDay(withMealItems(currentDay, targetMealKey, mealList))
  }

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
  const availableUnitsForFood = useMemo(() => {
    if (selectedFoodItem?.units && Array.isArray(selectedFoodItem.units) && selectedFoodItem.units.length > 0) {
      return selectedFoodItem.units.map(u => ({
        id: u.id || u.labelFa,
        name: u.labelFa,
        gramFactor: u.gramEquivalent || Math.round((u.multiplier || 1) * 100),
      }))
    }
    return STANDARD_UNITS
  }, [selectedFoodItem])

  // Calculate effective grams and macros for selected food in picker
  const pickerItemDetails = useMemo(() => {
    const unitObj = availableUnitsForFood.find(u => u.id === selectedUnit) || availableUnitsForFood[0]
    return computePickerItemDetails(selectedFoodItem, unitObj, portionQuantity, selectedUnit)
  }, [selectedFoodItem, selectedUnit, portionQuantity, availableUnitsForFood])

  // Add selected food from FOOD_DATABASE to active meal
  const handleAddFoodToMeal = () => {
    if (!selectedFoodItem || !pickerItemDetails) return

    addMealItem({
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
    })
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
  const handleApplySportsPreset = presetPlan => {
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

  // The coach's own diet and supplement templates live in the same synced bank
  const dietBankRecords = useMemo(() => selectByKind(coachBank, 'diet'), [coachBank])
  const supplementBankRecords = useMemo(() => selectByKind(coachBank, 'supplement'), [coachBank])

  const writeCoachBank = mutator => {
    useStore.getState().update(draft => {
      ensureTrainerState(draft)
      draft.trainer.bank = mutator(draft.trainer.bank)
    })
  }

  // Only the active day travels with a saved template: the whole document is pushed on every
  // write, and seven full days would multiply that payload for no benefit.
  const handleSavePlanToDietBank = () => {
    const title = planTitle.trim() || `رژیم غذایی ${selectedTrainee?.name || 'شاگرد'}`
    const sampleDay = weeklyDays[activeDayIdx] || weeklyDays[0] || null
    writeCoachBank(bank =>
      addBankItem(
        bank,
        makeBankItem({
          kind: 'diet',
          title,
          subtitle: selectedTrainee ? `نسخهٔ ${selectedTrainee.name}` : 'الگوی رژیم مربی',
          source: selectedTrainee ? 'trainee_plan' : 'custom',
          payload: {
            title,
            notes: generalNotes.trim(),
            targetCalories: Number(caloriesInput) || 0,
            proteinGrams: Number(proteinInput) || 0,
            carbsGrams: Number(carbsInput) || 0,
            fatsGrams: Number(fatsInput) || 0,
            waterTargetLiters: Number(waterInput) || 0,
            dietaryRestrictions,
            weeklyDays: sampleDay ? { 0: sampleDay } : null,
          },
        })
      )
    )
    toast(`الگوی «${title}» در بانک رژیم شما ذخیره شد.`)
  }

  // A saved template carries plan-level targets plus one sample day, so loading it fills the
  // targets and the day the coach is looking at, and leaves the rest of the week alone.
  const handleApplyDietBankRecord = record => {
    const payload = record?.payload
    if (!payload) return
    setPlanTitle(payload.title || record.title)
    setGeneralNotes(payload.notes || '')
    if (payload.targetCalories) setCaloriesInput(String(payload.targetCalories))
    if (payload.proteinGrams) setProteinInput(String(payload.proteinGrams))
    if (payload.carbsGrams) setCarbsInput(String(payload.carbsGrams))
    if (payload.fatsGrams) setFatsInput(String(payload.fatsGrams))
    if (payload.waterTargetLiters) setWaterInput(String(payload.waterTargetLiters))
    if (Array.isArray(payload.dietaryRestrictions)) setDietaryRestrictions(payload.dietaryRestrictions)

    const sampleDay = payload.weeklyDays?.[0]
    const nextDays = sampleDay
      ? {
          ...weeklyDays,
          [activeDayIdx]: {
            ...sampleDay,
            dayName: WEEK_DAYS_FA[activeDayIdx]?.name || sampleDay.dayName,
          },
        }
      : weeklyDays
    if (sampleDay) setWeeklyDays(nextDays)

    notifyParent(
      payload.targetCalories || caloriesInput,
      payload.proteinGrams || proteinInput,
      payload.carbsGrams || carbsInput,
      payload.fatsGrams || fatsInput,
      payload.waterTargetLiters || waterInput,
      supplements,
      nextDays
    )
    toast(`الگوی «${record.title}» از بانک رژیم شما بارگذاری شد.`)
  }

  const handleSaveStackToBank = () => {
    const list = supplements.map(sup => ({ ...sup }))
    const title = `استک مکمل ${selectedTrainee?.name || 'مربی'}`
    writeCoachBank(bank =>
      addBankItem(
        bank,
        makeBankItem({
          kind: 'supplement',
          title,
          subtitle: `پروتکل ${list.length} مکملی`,
          source: selectedTrainee ? 'trainee_plan' : 'custom',
          payload: { supplements: list, stackKey: null },
        })
      )
    )
    toast(`«${title}» در بانک مکمل شما ذخیره شد.`)
  }

  // Open Substitutes Modal for a specific item
  const handleOpenSubstitutes = (item, mealKey, idx) => {
    setSubstituteTargetItem(item)
    setSubstituteTargetMealKey(mealKey)
    setSubstituteTargetItemIdx(idx)
    setIsSubstitutesModalOpen(true)
  }

  const replaceSubstituteItem = updater => {
    const mealItems = [...(currentDay.meals?.[substituteTargetMealKey] || [])]
    const target = mealItems[substituteTargetItemIdx]
    if (!target) return
    mealItems[substituteTargetItemIdx] = updater(target)
    commitDay({
      ...currentDay,
      meals: { ...currentDay.meals, [substituteTargetMealKey]: mealItems },
    })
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

  // Export Trainee Diet Schedule as WhatsApp Formatted Text
  const [isCopiedWhatsApp, setIsCopiedWhatsApp] = useState(false)
  const handleExportWhatsApp = () => {
    const text = buildDietExportText({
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
      supplements,
      mealCategories: MEAL_CATEGORIES,
    })

    navigator?.clipboard?.writeText?.(text).then(() => {
      setIsCopiedWhatsApp(true)
      setTimeout(() => setIsCopiedWhatsApp(false), 2500)
    }).catch(() => {})
  }

  // Supplements handlers
  const handleAddSupplement = () => {
    if (!newSupName.trim()) return
    const updatedSups = [
      ...supplements,
      {
        name: newSupName.trim(),
        dosage: newSupDosage.trim() || '۱ وعده',
        timing: newSupTiming.trim() || 'روزانه',
      },
    ]
    setSupplements(updatedSups)
    setNewSupName('')
    setNewSupDosage('')
    setNewSupTiming('')
    setIsAddingSupplement(false)
    notifyParent(caloriesInput, proteinInput, carbsInput, fatsInput, waterInput, updatedSups, weeklyDays)
  }

  const handleRemoveSupplement = idx => {
    const updatedSups = supplements.filter((_, i) => i !== idx)
    setSupplements(updatedSups)
    notifyParent(caloriesInput, proteinInput, carbsInput, fatsInput, waterInput, updatedSups, weeklyDays)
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
    proteinInput,
    carbsInput,
    fatsInput,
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
