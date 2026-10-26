import { useState, useMemo, useEffect } from 'react'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import Icon from '../../../../components/ui/Icon.jsx'
import { useUI } from '../../../../store/ui/useUI.js'
import { DEFAULT_DIET_PLAN, WEEK_DAYS_FA, normalizeWeeklyDays } from '../../../../lib/diet/diet-service.js'
import { FOOD_DATABASE } from '../../../../domains/calories/calorie-dataset.js'
import { fetchFoods } from '../../../../lib/calorie/calorie-api.js'
import { motion, AnimatePresence } from 'framer-motion'
import SportsDietPresetsModal from './components/SportsDietPresetsModal.jsx'
import DietQualityRadarCard from './components/DietQualityRadarCard.jsx'
import FoodSubstitutesModal from './components/FoodSubstitutesModal.jsx'
import AutoBalanceMealModal from './components/AutoBalanceMealModal.jsx'
import TraineeAdherenceCard from './components/TraineeAdherenceCard.jsx'
import DietaryRestrictionsPicker from './components/DietaryRestrictionsPicker.jsx'
import { DIETARY_RESTRICTIONS, checkFoodConflicts } from './constants/dietary-restrictions.js'
import CopyMealModal from './components/CopyMealModal.jsx'
import CoachSupplementStudio from '../supplements/CoachSupplementStudio.jsx'

export function calculateBMR({
  weightKg = 80,
  heightCm = 178,
  age = 30,
  gender = 'male',
  lbmKg = null,
  formula = 'mifflin',
}) {
  const w = Number(weightKg) || 80
  const h = Number(heightCm) || 178
  const a = Number(age) || 30

  if (formula === 'katch' && lbmKg && lbmKg > 0) {
    return Math.round(370 + 21.6 * lbmKg)
  }

  if (gender === 'male') {
    return Math.round(10 * w + 6.25 * h - 5 * a + 5)
  }
  return Math.round(10 * w + 6.25 * h - 5 * a - 161)
}

export const ACTIVITY_LEVELS = [
  { id: 'sedentary', name: 'کم‌تحرک / اداری (Sedentary)', mult: 1.2 },
  { id: 'light', name: 'فعالیت سبک (۱ تا ۳ روز تمرین)', mult: 1.375 },
  { id: 'moderate', name: 'فعالیت متوسط (۳ تا ۵ روز تمرین)', mult: 1.55 },
  { id: 'heavy', name: 'تمرین سنگین (۶ تا ۷ روز تمرین)', mult: 1.725 },
  { id: 'athlete', name: 'ورزشکار حرفه‌ای / ۲ بار در روز', mult: 1.9 },
]

export const CALORIE_GOALS = [
  { id: 'deficit_aggressive', name: 'کات سریع (-۵۰۰ kcal)', diff: -500 },
  { id: 'deficit_moderate', name: 'کات ملایم / حفظ عضله (-۳۰۰ kcal)', diff: -300 },
  { id: 'maintenance', name: 'تثبیت وزن و ریکامپ (Maintenance)', diff: 0 },
  { id: 'surplus_lean', name: 'حجم تمیز عضلانی (+۳۰۰ kcal)', diff: 300 },
  { id: 'surplus_aggressive', name: 'افزایش وزن و حجم سریع (+۵۰۰ kcal)', diff: 500 },
]

export const MACRO_SPLIT_PRESETS = [
  {
    id: 'hypertrophy',
    name: 'هایپرتروفی و عضله‌سازی (P: 40% | C: 40% | F: 20%)',
    pPct: 40,
    cPct: 40,
    fPct: 20,
  },
  {
    id: 'cut_lean',
    name: 'کات عضلانی و چربی‌سوزی (P: 45% | C: 30% | F: 25%)',
    pPct: 45,
    cPct: 30,
    fPct: 25,
  },
  {
    id: 'bulk_power',
    name: 'افزایش حجم و وزن بالک (P: 30% | C: 50% | F: 20%)',
    pPct: 30,
    cPct: 50,
    fPct: 20,
  },
  {
    id: 'recomp',
    name: 'ریکامپ و تثبیت (P: 35% | C: 40% | F: 25%)',
    pPct: 35,
    cPct: 40,
    fPct: 25,
  },
  {
    id: 'keto',
    name: 'کتوژنیک و لوکارب شدید (P: 25% | C: 5% | F: 70%)',
    pPct: 25,
    cPct: 5,
    fPct: 70,
  },
]

export const STANDARD_UNITS = [
  { id: 'grams', name: 'گرم', gramFactor: 1 },
  { id: 'piece', name: 'عدد / تکه', gramFactor: 50 },
  { id: 'palm', name: 'کف دست نان', gramFactor: 30 },
  { id: 'skimmer', name: 'کفگیر برنج', gramFactor: 70 },
  { id: 'ladle', name: 'ملاقه خورش', gramFactor: 100 },
  { id: 'bowl', name: 'کاسه / پیاله', gramFactor: 200 },
  { id: 'glass', name: 'لیوان', gramFactor: 240 },
  { id: 'slice', name: 'برش / اسلایس', gramFactor: 80 },
  { id: 'tbsp', name: 'قاشق غذاخوری', gramFactor: 20 },
  { id: 'matchbox', name: 'قوطی کبریت پنیر', gramFactor: 30 },
]

const MEAL_CATEGORIES = [
  { key: 'breakfast', label: 'صبحانه', icon: 'sun', color: 'text-amber-500' },
  { key: 'lunch', label: 'ناهار', icon: 'activity', color: 'text-emerald-500' },
  { key: 'dinner', label: 'شام', icon: 'moon', color: 'text-blue-500' },
  { key: 'snack', label: 'میان‌وعده / قبل و بعد تمرین', icon: 'sparkles', color: 'text-purple-500' },
]

export default function NutritionPrescriptionSection({
  selectedTrainee,
  onSendPlan,
  onUpdateNutrition,
}) {
  const toast = useUI(s => s.toast)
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
    String(selectedTrainee?.nutrition?.targetCalories || selectedTrainee?.dietPlan?.targetCalories || 2400)
  )
  const [proteinInput, setProteinInput] = useState(
    String(selectedTrainee?.nutrition?.proteinGrams || selectedTrainee?.dietPlan?.proteinGrams || 160)
  )
  const [carbsInput, setCarbsInput] = useState(
    String(selectedTrainee?.nutrition?.carbsGrams || selectedTrainee?.dietPlan?.carbsGrams || 260)
  )
  const [fatsInput, setFatsInput] = useState(
    String(selectedTrainee?.nutrition?.fatsGrams || selectedTrainee?.dietPlan?.fatsGrams || 65)
  )
  const [waterInput, setWaterInput] = useState(
    String(selectedTrainee?.nutrition?.waterTargetLiters || selectedTrainee?.dietPlan?.waterTargetLiters || 3)
  )

  // Supplements list
  const [supplements, setSupplements] = useState(
    selectedTrainee?.nutrition?.supplements || selectedTrainee?.dietPlan?.supplements || [
      { name: 'پروتئین وی ایزوله (Whey Isolate)', dosage: '۱ اسکوپ (۳۰ گرم)', timing: 'بلافاصله بعد از تمرین' },
      { name: 'کراتین مونوهیدرات', dosage: '۵ گرم', timing: 'همراه با آب‌میوه بعد از تمرین' },
      { name: 'مولتی‌ویتامین و امگا ۳', dosage: '۱ عدد', timing: 'همراه با وعده صبحانه' },
    ]
  )

  // Add Supplement State
  const [isAddingSupplement, setIsAddingSupplement] = useState(false)
  const [newSupName, setNewSupName] = useState('')
  const [newSupDosage, setNewSupDosage] = useState('')
  const [newSupTiming, setNewSupTiming] = useState('')

  // Calorie-First Assistant Preset Selector
  const [selectedMacroPreset, setSelectedMacroPreset] = useState('hypertrophy')

  // Metabolic Calculator State
  const [showCalculator, setShowCalculator] = useState(false)
  const [calcFormula, setCalcFormula] = useState('mifflin')
  const [calcWeight, setCalcWeight] = useState(
    Number(selectedTrainee?.biometrics?.weightKg) || Number(selectedTrainee?.weightKg) || 80
  )
  const [calcHeight, setCalcHeight] = useState(
    Number(selectedTrainee?.biometrics?.heightCm) || Number(selectedTrainee?.heightCm) || 178
  )
  const [calcAge, setCalcAge] = useState(Number(selectedTrainee?.age) || 26)
  const [calcGender, setCalcGender] = useState(selectedTrainee?.gender || 'male')
  const [calcLbm, setCalcLbm] = useState(selectedTrainee?.lbmKg || 65)
  const [calcActivity, setCalcActivity] = useState('moderate')
  const [calcGoal, setCalcGoal] = useState('surplus_lean')

  // Food Picker Modal State
  const [isFoodPickerOpen, setIsFoodPickerOpen] = useState(false)
  const [targetMealKey, setTargetMealKey] = useState('breakfast')
  const [foodSearchQuery, setFoodSearchQuery] = useState('')
  const [selectedFoodCategory, setSelectedFoodCategory] = useState('all')
  const [selectedFoodItem, setSelectedFoodItem] = useState(null)
  const [selectedUnit, setSelectedUnit] = useState('grams')
  const [portionQuantity, setPortionQuantity] = useState('100')
  const [foodPreparationNote, setFoodPreparationNote] = useState('')

  // Coach Athletic High-Protein Filters
  const [coachAthleteOnly, setCoachAthleteOnly] = useState(false)
  const [coachMinProtein, setCoachMinProtein] = useState(0)
  const [coachProteinSource, setCoachProteinSource] = useState('all')

  // Dietary Restrictions & Allergies State
  const [dietaryRestrictions, setDietaryRestrictions] = useState(() => {
    return (
      selectedTrainee?.dietPlan?.dietaryRestrictions ||
      selectedTrainee?.dietaryRestrictions ||
      ['none']
    )
  })

  // Custom Food Modal State
  const [isCustomFoodModalOpen, setIsCustomFoodModalOpen] = useState(false)
  const [customFoodName, setCustomFoodName] = useState('')
  const [customFoodAmount, setCustomFoodAmount] = useState('۱ پرس (۱۰۰ گرم)')
  const [customFoodKcal, setCustomFoodKcal] = useState('300')
  const [customFoodProtein, setCustomFoodProtein] = useState('25')
  const [customFoodCarbs, setCustomFoodCarbs] = useState('35')
  const [customFoodFat, setCustomFoodFat] = useState('8')
  const [customFoodIcon, setCustomFoodIcon] = useState('🍲')
  const [customFoodPrepNote, setCustomFoodPrepNote] = useState('')
  const [saveToCoachLibrary, setSaveToCoachLibrary] = useState(true)

  // Coach Custom Foods in localStorage
  const [coachCustomFoods, setCoachCustomFoods] = useState(() => {
    try {
      const stored = localStorage.getItem('biopad_coach_custom_foods')
      return stored ? JSON.parse(stored) : []
    } catch {
      return []
    }
  })

  const persistCustomFood = foodItem => {
    try {
      const updated = [foodItem, ...coachCustomFoods.filter(f => f.nameFa !== foodItem.nameFa)]
      setCoachCustomFoods(updated)
      localStorage.setItem('biopad_coach_custom_foods', JSON.stringify(updated))
    } catch (e) {
      console.warn('Failed saving to coach library:', e)
    }
  }

  // Copy Day Modal State
  const [isCopyDayModalOpen, setIsCopyDayModalOpen] = useState(false)
  const [copyTargetDays, setCopyTargetDays] = useState([])

  // Copy Meal Modal State
  const [isCopyMealModalOpen, setIsCopyMealModalOpen] = useState(false)
  const [copyMealSourceKey, setCopyMealSourceKey] = useState('breakfast')

  // Sports Presets, Substitutor & Auto-Balancer Modals
  const [isPresetsModalOpen, setIsPresetsModalOpen] = useState(false)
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
    if (selectedTrainee.nutrition) {
      if (selectedTrainee.nutrition.targetCalories) setCaloriesInput(String(selectedTrainee.nutrition.targetCalories))
      if (selectedTrainee.nutrition.proteinGrams) setProteinInput(String(selectedTrainee.nutrition.proteinGrams))
      if (selectedTrainee.nutrition.carbsGrams) setCarbsInput(String(selectedTrainee.nutrition.carbsGrams))
      if (selectedTrainee.nutrition.fatsGrams) setFatsInput(String(selectedTrainee.nutrition.fatsGrams))
      if (selectedTrainee.nutrition.waterTargetLiters) setWaterInput(String(selectedTrainee.nutrition.waterTargetLiters))
      if (Array.isArray(selectedTrainee.nutrition.supplements)) setSupplements(selectedTrainee.nutrition.supplements)
    }
  }, [selectedTrainee])

  // Metabolic Calculations
  const metabolicResults = useMemo(() => {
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

    const pPct = 0.4
    const cPct = 0.4
    const fPct = 0.2

    const pGrams = Math.round((targetKcal * pPct) / 4)
    const cGrams = Math.round((targetKcal * cPct) / 4)
    const fGrams = Math.round((targetKcal * fPct) / 9)

    return {
      bmr,
      tdee,
      targetKcal,
      pGrams,
      cGrams,
      fGrams,
    }
  }, [calcWeight, calcHeight, calcAge, calcGender, calcLbm, calcFormula, calcActivity, calcGoal])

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
      targetCalories: Number(caloriesInput) || 2400,
      proteinGrams: Number(proteinInput) || 160,
      carbsGrams: Number(carbsInput) || 260,
      fatsGrams: Number(fatsInput) || 65,
      waterTargetLiters: Number(waterInput) || 3,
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
    const totalKcal = Number(caloriesInput) || 2400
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

  // Backend Foods state for Coach Diet Writing
  const [apiFoods, setApiFoods] = useState(FOOD_DATABASE)
  const [totalDatabaseCount, setTotalDatabaseCount] = useState(0)
  const [isDatabaseConnected, setIsDatabaseConnected] = useState(false)
  const [isLoadingFoods, setIsLoadingFoods] = useState(false)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [hasMore, setHasMore] = useState(false)

  // Query complete backend foods on search, category or coach athletic filters
  useEffect(() => {
    if (!isFoodPickerOpen) return
    let mounted = true
    setIsLoadingFoods(true)
    const timer = setTimeout(() => {
      fetchFoods({
        q: foodSearchQuery,
        category: selectedFoodCategory,
        onlyHighProtein: coachAthleteOnly || selectedFoodCategory === 'fitness_protein',
        minProtein: coachAthleteOnly ? coachMinProtein : (selectedFoodCategory === 'fitness_protein' ? 12 : 0),
        proteinSource: coachAthleteOnly ? coachProteinSource : 'all',
        sortBy: coachAthleteOnly ? 'protein_desc' : '',
        limit: 80,
        offset: 0
      })
        .then(res => {
          if (mounted && res?.foods) {
            setApiFoods(res.foods)
            if (res.total) {
              setTotalDatabaseCount(res.total)
              setHasMore(res.foods.length < res.total)
            } else {
              setHasMore(res.foods.length >= 80)
            }
            setIsDatabaseConnected(res.fromApi !== false)
          }
        })
        .finally(() => {
          if (mounted) setIsLoadingFoods(false)
        })
    }, 150)
    return () => {
      mounted = false
      clearTimeout(timer)
    }
  }, [
    foodSearchQuery,
    selectedFoodCategory,
    isFoodPickerOpen,
    coachAthleteOnly,
    coachMinProtein,
    coachProteinSource
  ])

  // Load more foods for infinite pagination in coach picker
  const handleLoadMore = async () => {
    if (isLoadingMore || !hasMore) return
    setIsLoadingMore(true)
    try {
      const res = await fetchFoods({
        q: foodSearchQuery,
        category: selectedFoodCategory,
        onlyHighProtein: coachAthleteOnly || selectedFoodCategory === 'fitness_protein',
        minProtein: coachAthleteOnly ? coachMinProtein : (selectedFoodCategory === 'fitness_protein' ? 12 : 0),
        proteinSource: coachAthleteOnly ? coachProteinSource : 'all',
        sortBy: coachAthleteOnly ? 'protein_desc' : '',
        limit: 80,
        offset: apiFoods.length
      })
      if (res?.foods?.length) {
        setApiFoods(prev => {
          const existingIds = new Set(prev.map(f => f.id))
          const newItems = res.foods.filter(f => !existingIds.has(f.id))
          const combined = [...prev, ...newItems]
          if (res.total) {
            setHasMore(combined.length < res.total)
          } else {
            setHasMore(newItems.length >= 80)
          }
          return combined
        })
      } else {
        setHasMore(false)
      }
    } catch (err) {
      console.warn('loadMore failed', err)
    } finally {
      setIsLoadingMore(false)
    }
  }

  // Filter Food Database (already searched and categorized by backend or coach custom)
  const filteredFoods = useMemo(() => {
    if (selectedFoodCategory === 'coach_custom') {
      if (!foodSearchQuery.trim()) return coachCustomFoods
      const q = foodSearchQuery.toLowerCase()
      return coachCustomFoods.filter(f => (f.nameFa || f.name || '').toLowerCase().includes(q))
    }
    return apiFoods
  }, [selectedFoodCategory, coachCustomFoods, foodSearchQuery, apiFoods])

  // Food categories
  const foodCategories = useMemo(() => {
    return [
      { id: 'coach_custom', label: `⭐ غذاهای من (${toPersianDigits(coachCustomFoods.length)})` },
      { id: 'stews_rice', label: 'خورش و پلو' },
      { id: 'traditional', label: 'سنتی و آش' },
      { id: 'bread_grains', label: 'نان و غلات' },
      { id: 'dairy_breakfast', label: 'لبنیات و صبحانه' },
      { id: 'fruits_salads', label: 'میوه و سالاد' },
      { id: 'fitness_protein', label: 'پروتئین فیتنس' },
      { id: 'fast_food', label: 'فست‌فود' },
    ]
  }, [coachCustomFoods.length])

  // Current Active Day Object
  const currentDay = weeklyDays[activeDayIdx] || {
    dayName: WEEK_DAYS_FA[activeDayIdx]?.name || 'شنبه',
    isRestDay: false,
    targetKcal: Number(caloriesInput) || 2400,
    coachNotes: '',
    mealNotes: { breakfast: '', lunch: '', dinner: '', snack: '' },
    meals: { breakfast: [], lunch: [], dinner: [], snack: [] },
  }

  // Toggle Rest Day for active day
  const handleToggleRestDay = () => {
    const updatedDay = {
      ...currentDay,
      isRestDay: !currentDay.isRestDay,
    }
    const nextDays = { ...weeklyDays, [activeDayIdx]: updatedDay }
    setWeeklyDays(nextDays)
    notifyParent(caloriesInput, proteinInput, carbsInput, fatsInput, waterInput, supplements, nextDays)
  }

  // Update Day Coach Notes
  const handleDayNotesChange = notesText => {
    const updatedDay = {
      ...currentDay,
      coachNotes: notesText,
    }
    const nextDays = { ...weeklyDays, [activeDayIdx]: updatedDay }
    setWeeklyDays(nextDays)
    notifyParent(caloriesInput, proteinInput, carbsInput, fatsInput, waterInput, supplements, nextDays)
  }

  // Update Meal-level Notes
  const handleMealNotesChange = (mealKey, noteText) => {
    const dayMealNotes = { ...(currentDay.mealNotes || {}) }
    dayMealNotes[mealKey] = noteText
    const updatedDay = {
      ...currentDay,
      mealNotes: dayMealNotes,
    }
    const nextDays = { ...weeklyDays, [activeDayIdx]: updatedDay }
    setWeeklyDays(nextDays)
    notifyParent(caloriesInput, proteinInput, carbsInput, fatsInput, waterInput, supplements, nextDays)
  }

  // Quick Append Meal Note Chip
  const handleAppendMealNote = (mealKey, chipText) => {
    const current = currentDay.mealNotes?.[mealKey] || ''
    const next = current ? `${current} | ${chipText}` : chipText
    handleMealNotesChange(mealKey, next)
  }

  // Quick Scale Item Portion
  const handleScaleItemPortion = (mealKey, itemIdx, factor) => {
    const dayMeals = { ...(currentDay.meals || {}) }
    const mealList = [...(dayMeals[mealKey] || [])]
    const item = mealList[itemIdx]
    if (!item) return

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

    mealList[itemIdx] = {
      ...item,
      amount: newAmount,
      kcal: scaledKcal,
      protein: scaledP,
      carbs: scaledC,
      fat: scaledF,
    }
    dayMeals[mealKey] = mealList

    let dayKcal = 0
    Object.values(dayMeals).forEach(arr => {
      if (Array.isArray(arr)) {
        arr.forEach(it => {
          dayKcal += Number(it.kcal) || 0
        })
      }
    })

    const updatedDay = {
      ...currentDay,
      meals: dayMeals,
      targetKcal: dayKcal,
    }

    const nextDays = { ...weeklyDays, [activeDayIdx]: updatedDay }
    setWeeklyDays(nextDays)
    notifyParent(caloriesInput, proteinInput, carbsInput, fatsInput, waterInput, supplements, nextDays)
  }

  // Clear All Meals for Active Day
  const handleClearDay = () => {
    const updatedDay = {
      ...currentDay,
      meals: { breakfast: [], lunch: [], dinner: [], snack: [] },
      targetKcal: 0,
    }
    const nextDays = { ...weeklyDays, [activeDayIdx]: updatedDay }
    setWeeklyDays(nextDays)
    notifyParent(caloriesInput, proteinInput, carbsInput, fatsInput, waterInput, supplements, nextDays)
  }

  // Open Food Picker for a Meal
  const handleOpenFoodPicker = mealKey => {
    setTargetMealKey(mealKey)
    setSelectedFoodItem(null)
    setSelectedUnit('grams')
    setPortionQuantity('100')
    setFoodPreparationNote('')
    setFoodSearchQuery('')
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
    if (!selectedFoodItem) return null
    const unitObj = availableUnitsForFood.find(u => u.id === selectedUnit) || availableUnitsForFood[0]
    const qty = Number(portionQuantity) || 1
    const totalGrams = (selectedUnit === 'grams' || unitObj.id === 'grams')
      ? qty
      : Math.round(qty * (unitObj.gramFactor || 50))
    const factor = totalGrams / 100

    const kcal = Math.round((selectedFoodItem.kcalPer100g || 100) * factor)
    const p = Math.round((selectedFoodItem.proteinPer100g || 0) * factor * 10) / 10
    const c = Math.round((selectedFoodItem.carbsPer100g || 0) * factor * 10) / 10
    const f = Math.round((selectedFoodItem.fatPer100g || 0) * factor * 10) / 10

    let amountLabel = `${toPersianDigits(qty)} ${unitObj.name}`
    if (selectedUnit !== 'grams' && unitObj.id !== 'grams') {
      amountLabel += ` (${toPersianDigits(totalGrams)} گرم)`
    }

    return {
      totalGrams,
      kcal,
      p,
      c,
      f,
      amountLabel,
    }
  }, [selectedFoodItem, selectedUnit, portionQuantity, availableUnitsForFood])

  // Add selected food from FOOD_DATABASE to active meal
  const handleAddFoodToMeal = () => {
    if (!selectedFoodItem || !pickerItemDetails) return

    const newItem = {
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

    const dayMeals = { ...(currentDay.meals || {}) }
    const mealList = [...(dayMeals[targetMealKey] || [])]
    mealList.push(newItem)
    dayMeals[targetMealKey] = mealList

    let dayKcal = 0
    Object.values(dayMeals).forEach(arr => {
      if (Array.isArray(arr)) {
        arr.forEach(it => {
          dayKcal += Number(it.kcal) || 0
        })
      }
    })

    const updatedDay = {
      ...currentDay,
      meals: dayMeals,
      targetKcal: dayKcal,
    }

    const nextDays = { ...weeklyDays, [activeDayIdx]: updatedDay }
    setWeeklyDays(nextDays)
    setIsFoodPickerOpen(false)
    notifyParent(caloriesInput, proteinInput, carbsInput, fatsInput, waterInput, supplements, nextDays)
  }

  // Remove a food item from a meal
  const handleRemoveFoodFromMeal = (mealKey, itemIdx) => {
    const dayMeals = { ...(currentDay.meals || {}) }
    const mealList = [...(dayMeals[mealKey] || [])]
    mealList.splice(itemIdx, 1)
    dayMeals[mealKey] = mealList

    let dayKcal = 0
    Object.values(dayMeals).forEach(arr => {
      if (Array.isArray(arr)) {
        arr.forEach(it => {
          dayKcal += Number(it.kcal) || 0
        })
      }
    })

    const updatedDay = {
      ...currentDay,
      meals: dayMeals,
      targetKcal: dayKcal,
    }

    const nextDays = { ...weeklyDays, [activeDayIdx]: updatedDay }
    setWeeklyDays(nextDays)
    notifyParent(caloriesInput, proteinInput, carbsInput, fatsInput, waterInput, supplements, nextDays)
  }

  // Add Custom Manual Food Item
  const handleAddCustomFood = () => {
    if (!customFoodName.trim()) return

    const kcalNum = Number(customFoodKcal) || 200
    const pNum = Number(customFoodProtein) || 15
    const cNum = Number(customFoodCarbs) || 20
    const fNum = Number(customFoodFat) || 5

    const newItem = {
      id: `custom_${Date.now()}`,
      foodId: `custom_${Date.now()}`,
      name: customFoodName.trim(),
      amount: customFoodAmount.trim() || '۱ پرس (۱۰۰ گرم)',
      kcal: kcalNum,
      protein: pNum,
      carbs: cNum,
      fat: fNum,
      icon: customFoodIcon || '🍲',
      note: customFoodPrepNote.trim(),
      isCustom: true,
    }

    if (saveToCoachLibrary) {
      persistCustomFood({
        id: `coach_fav_${Date.now()}`,
        nameFa: newItem.name,
        nameEn: newItem.name,
        icon: newItem.icon,
        category: 'coach_custom',
        categoryFa: 'غذاهای شخصی من',
        defaultUnit: 'grams',
        defaultAmount: 100,
        kcalPer100g: kcalNum,
        proteinPer100g: pNum,
        carbsPer100g: cNum,
        fatPer100g: fNum,
        isHighProtein: pNum >= 15,
      })
    }

    const dayMeals = { ...(currentDay.meals || {}) }
    const mealList = [...(dayMeals[targetMealKey] || [])]
    mealList.push(newItem)
    dayMeals[targetMealKey] = mealList

    let dayKcal = 0
    Object.values(dayMeals).forEach(arr => {
      if (Array.isArray(arr)) {
        arr.forEach(it => {
          dayKcal += Number(it.kcal) || 0
        })
      }
    })

    const updatedDay = {
      ...currentDay,
      meals: dayMeals,
      targetKcal: dayKcal,
    }

    const nextDays = { ...weeklyDays, [activeDayIdx]: updatedDay }
    setWeeklyDays(nextDays)
    setIsCustomFoodModalOpen(false)
    setCustomFoodName('')
    setCustomFoodPrepNote('')
    notifyParent(caloriesInput, proteinInput, carbsInput, fatsInput, waterInput, supplements, nextDays)
  }

  // Execute Copy Meal to target days or target slot
  const handleExecuteCopyMeal = ({ mode, targetDays, targetSlot, sourceMealKey, sourceDayIdx }) => {
    const nextDays = { ...weeklyDays }
    const sourceDay = nextDays[sourceDayIdx] || currentDay
    const sourceItems = JSON.parse(JSON.stringify(sourceDay.meals?.[sourceMealKey] || []))
    const sourceNote = sourceDay.mealNotes?.[sourceMealKey] || ''

    if (mode === 'other_slot' && targetSlot) {
      const dayMeals = { ...(sourceDay.meals || {}) }
      dayMeals[targetSlot] = sourceItems
      const dayNotes = { ...(sourceDay.mealNotes || {}) }
      dayNotes[targetSlot] = sourceNote

      let dayKcal = 0
      Object.values(dayMeals).forEach(arr => {
        if (Array.isArray(arr)) {
          arr.forEach(it => {
            dayKcal += Number(it.kcal) || 0
          })
        }
      })

      nextDays[sourceDayIdx] = {
        ...sourceDay,
        meals: dayMeals,
        mealNotes: dayNotes,
        targetKcal: dayKcal,
      }
    } else if (Array.isArray(targetDays)) {
      targetDays.forEach(dayIdx => {
        const targetD = nextDays[dayIdx] || {}
        const dayMeals = { ...(targetD.meals || {}) }
        dayMeals[sourceMealKey] = JSON.parse(JSON.stringify(sourceItems))
        const dayNotes = { ...(targetD.mealNotes || {}) }
        dayNotes[sourceMealKey] = sourceNote

        let dayKcal = 0
        Object.values(dayMeals).forEach(arr => {
          if (Array.isArray(arr)) {
            arr.forEach(it => {
              dayKcal += Number(it.kcal) || 0
            })
          }
        })

        nextDays[dayIdx] = {
          ...targetD,
          meals: dayMeals,
          mealNotes: dayNotes,
          targetKcal: dayKcal,
        }
      })
    }

    setWeeklyDays(nextDays)
    notifyParent(caloriesInput, proteinInput, carbsInput, fatsInput, waterInput, supplements, nextDays)
  }

  // Copy Day Meals to Target Days
  const handleExecuteCopyDay = () => {
    if (!copyTargetDays.length) return
    const nextDays = { ...weeklyDays }
    const sourceMeals = JSON.parse(JSON.stringify(currentDay.meals || {}))

    copyTargetDays.forEach(targetIdx => {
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

    setWeeklyDays(nextDays)
    setIsCopyDayModalOpen(false)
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

  // Open Substitutes Modal for a specific item
  const handleOpenSubstitutes = (item, mealKey, idx) => {
    setSubstituteTargetItem(item)
    setSubstituteTargetMealKey(mealKey)
    setSubstituteTargetItemIdx(idx)
    setIsSubstitutesModalOpen(true)
  }

  // Apply Macro Substitute
  const handleApplySubstitute = newFoodItem => {
    const mealItems = [...(currentDay.meals?.[substituteTargetMealKey] || [])]
    mealItems[substituteTargetItemIdx] = {
      ...mealItems[substituteTargetItemIdx],
      ...newFoodItem,
    }
    const updatedDay = {
      ...currentDay,
      meals: {
        ...currentDay.meals,
        [substituteTargetMealKey]: mealItems,
      },
    }
    const nextDays = { ...weeklyDays, [activeDayIdx]: updatedDay }
    setWeeklyDays(nextDays)
    notifyParent(caloriesInput, proteinInput, carbsInput, fatsInput, waterInput, supplements, nextDays)
  }

  // Append Alternative Note to Food
  const handleAppendNoteToFood = noteText => {
    const mealItems = [...(currentDay.meals?.[substituteTargetMealKey] || [])]
    const currentNote = mealItems[substituteTargetItemIdx]?.note || ''
    const combinedNote = currentNote ? `${currentNote} | ${noteText}` : noteText
    mealItems[substituteTargetItemIdx] = {
      ...mealItems[substituteTargetItemIdx],
      note: combinedNote,
    }
    const updatedDay = {
      ...currentDay,
      meals: {
        ...currentDay.meals,
        [substituteTargetMealKey]: mealItems,
      },
    }
    const nextDays = { ...weeklyDays, [activeDayIdx]: updatedDay }
    setWeeklyDays(nextDays)
    notifyParent(caloriesInput, proteinInput, carbsInput, fatsInput, waterInput, supplements, nextDays)
  }

  // Open Auto Balance Modal
  const handleOpenAutoBalance = mealKey => {
    setAutoBalanceTargetMealKey(mealKey)
    setIsAutoBalanceModalOpen(true)
  }

  // Add Balanced Items to Meal
  const handleAddAutoBalancedItems = newItems => {
    const mealItems = [...(currentDay.meals?.[autoBalanceTargetMealKey] || []), ...newItems]
    const updatedDay = {
      ...currentDay,
      meals: {
        ...currentDay.meals,
        [autoBalanceTargetMealKey]: mealItems,
      },
    }
    const nextDays = { ...weeklyDays, [activeDayIdx]: updatedDay }
    setWeeklyDays(nextDays)
    notifyParent(caloriesInput, proteinInput, carbsInput, fatsInput, waterInput, supplements, nextDays)
  }

  // Export Trainee Diet Schedule as WhatsApp Formatted Text
  const [isCopiedWhatsApp, setIsCopiedWhatsApp] = useState(false)
  const handleExportWhatsApp = () => {
    let text = `📋 *${planTitle || 'برنامه رژیم ورزشی اختصاصی'}*\n`
    text += `👤 شاگرد: ${selectedTrainee?.name || 'ورزشکار'}\n`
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

      MEAL_CATEGORIES.forEach(cat => {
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
      targetCalories: Number(caloriesInput) || 2400,
      proteinGrams: Number(proteinInput) || 160,
      carbsGrams: Number(carbsInput) || 260,
      fatsGrams: Number(fatsInput) || 65,
      waterTargetLiters: Number(waterInput) || 3,
      supplements,
    }
    onSendPlan?.(payload, finalPlan)
  }

  return (
    <div className="space-y-4 font-sans text-start select-text">
      {/* 1. Header Card with Live Action Buttons */}
      <div className="p-4 sm:p-5 rounded-3xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/20">
              <Icon name="apple" size={20} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base font-black text-[var(--label)] m-0 truncate">
                  طراحی و تجویز رژیم غذایی اختصاصی شاگرد
                </h2>
                <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-700 dark:text-emerald-300">
                  نسخه مربی
                </span>
              </div>
              <p className="text-xs text-[var(--label-3)] m-0 mt-0.5 truncate">
                متصل به بانک غذاهای ایرانی، محاسبه BMR/TDEE و همگام‌سازی بلادرنگ با پروفایل کاربر
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setShowCalculator(v => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-purple-500/10 text-purple-700 dark:text-purple-300 border border-purple-500/25 hover:bg-purple-500/20 cursor-pointer transition-colors"
            >
              <Icon name="scale" size={13} />
              <span>{showCalculator ? 'بستن ماشین‌حساب BMR' : 'محاسبه متابولیک BMR / TDEE'}</span>
            </button>

            <button
              type="button"
              onClick={handleSendAndSyncWithTrainee}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black bg-emerald-600 hover:bg-emerald-500 text-white shadow-xs cursor-pointer transition-all active:scale-95"
            >
              <Icon name="send" size={13} />
              <span>ارسال و همگام‌سازی با شاگرد</span>
            </button>
          </div>
        </div>

        {/* Plan Title & Notes Header Input */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-[var(--sep)]">
          <div>
            <label className="text-[11px] font-bold text-[var(--label-2)] block mb-1">
              عنوان رژیم تجویزی:
            </label>
            <input
              type="text"
              value={planTitle}
              onChange={e => setPlanTitle(e.target.value)}
              placeholder="رژیم هایپرتروفی و کات عضلانی..."
              className="w-full px-3 py-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs font-bold text-[var(--label)] focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="text-[11px] font-bold text-[var(--label-2)] block mb-1">
              دستورالعمل کلی مربی به شاگرد:
            </label>
            <input
              type="text"
              value={generalNotes}
              onChange={e => setGeneralNotes(e.target.value)}
              placeholder="توصیه‌های مصرف آب، زمان‌بندی وعده‌ها و استراحت..."
              className="w-full px-3 py-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        {/* Trainee Dietary Restrictions & Allergies Selector */}
        <DietaryRestrictionsPicker
          selectedRestrictions={dietaryRestrictions}
          onChange={newRestrictions => {
            setDietaryRestrictions(newRestrictions)
            const fullPlan = { ...buildOfficialPlan(), dietaryRestrictions: newRestrictions }
            onUpdateNutrition?.({
              targetCalories: Number(caloriesInput) || 2400,
              proteinGrams: Number(proteinInput) || 160,
              carbsGrams: Number(carbsInput) || 260,
              fatsGrams: Number(fatsInput) || 65,
              waterTargetLiters: Number(waterInput) || 3,
              supplements,
            }, fullPlan)
          }}
        />

        {/* Metabolic Calculator Collapsible Drawer */}
        {showCalculator && (
          <div className="p-4 rounded-2xl bg-purple-500/10 border border-purple-500/25 space-y-3 text-xs">
            <div className="flex items-center justify-between border-b border-purple-500/20 pb-2.5 flex-wrap gap-2">
              <div className="font-extrabold text-purple-800 dark:text-purple-300 flex items-center gap-1.5">
                <Icon name="activity" size={15} />
                <span>فرمول متابولیک علمی (Mifflin-St Jeor & Katch-McArdle)</span>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => {
                    setCalcWeight(Number(selectedTrainee?.biometrics?.weightKg) || Number(selectedTrainee?.weightKg) || 80)
                    setCalcHeight(Number(selectedTrainee?.biometrics?.heightCm) || Number(selectedTrainee?.heightCm) || 178)
                    setCalcAge(Number(selectedTrainee?.age) || 26)
                    setCalcGender(selectedTrainee?.gender || 'male')
                  }}
                  className="px-2 py-1 rounded-lg bg-purple-500/20 hover:bg-purple-500/30 text-purple-700 dark:text-purple-300 text-[11px] font-bold cursor-pointer transition-colors flex items-center gap-1"
                >
                  <Icon name="refreshCw" size={11} />
                  <span>همگام با بیومتریک پرونده</span>
                </button>

                <div className="flex items-center gap-1 bg-[var(--surface)] p-1 rounded-xl border border-[var(--sep)] text-[11px] font-bold">
                  <button
                    type="button"
                    onClick={() => setCalcFormula('mifflin')}
                    className={`px-2.5 py-1 rounded-lg cursor-pointer transition-all ${
                      calcFormula === 'mifflin' ? 'bg-purple-600 text-white' : 'text-[var(--label-2)]'
                    }`}
                  >
                    Mifflin-St Jeor
                  </button>
                  <button
                    type="button"
                    onClick={() => setCalcFormula('katch')}
                    className={`px-2.5 py-1 rounded-lg cursor-pointer transition-all ${
                      calcFormula === 'katch' ? 'bg-purple-600 text-white' : 'text-[var(--label-2)]'
                    }`}
                  >
                    Katch-McArdle (LBM)
                  </button>
                </div>
              </div>
            </div>

            {/* Inputs Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2">
              <div>
                <label className="text-[10.5px] font-bold text-[var(--label-2)] block mb-1">وزن (kg):</label>
                <input
                  type="number"
                  value={calcWeight}
                  onChange={e => setCalcWeight(Number(e.target.value) || 75)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] font-mono font-bold text-[var(--label)] text-center text-xs"
                />
              </div>

              <div>
                <label className="text-[10.5px] font-bold text-[var(--label-2)] block mb-1">قد (cm):</label>
                <input
                  type="number"
                  value={calcHeight}
                  onChange={e => setCalcHeight(Number(e.target.value) || 178)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] font-mono font-bold text-[var(--label)] text-center text-xs"
                />
              </div>

              <div>
                <label className="text-[10.5px] font-bold text-[var(--label-2)] block mb-1">سن (سال):</label>
                <input
                  type="number"
                  value={calcAge}
                  onChange={e => setCalcAge(Number(e.target.value) || 26)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] font-mono font-bold text-[var(--label)] text-center text-xs"
                />
              </div>

              <div>
                <label className="text-[10.5px] font-bold text-[var(--label-2)] block mb-1">جنسیت:</label>
                <select
                  value={calcGender}
                  onChange={e => setCalcGender(e.target.value)}
                  className="w-full px-2 py-1.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-[var(--label)] text-xs font-bold"
                >
                  <option value="male">مرد</option>
                  <option value="female">زن</option>
                </select>
              </div>

              <div>
                <label className="text-[10.5px] font-bold text-[var(--label-2)] block mb-1">سطح فعالیت:</label>
                <select
                  value={calcActivity}
                  onChange={e => setCalcActivity(e.target.value)}
                  className="w-full px-2 py-1.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-[var(--label)] text-xs font-bold"
                >
                  {ACTIVITY_LEVELS.map(a => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10.5px] font-bold text-[var(--label-2)] block mb-1">استراتژی هدف:</label>
                <select
                  value={calcGoal}
                  onChange={e => setCalcGoal(e.target.value)}
                  className="w-full px-2 py-1.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-[var(--label)] text-xs font-bold"
                >
                  {CALORIE_GOALS.map(g => (
                    <option key={g.id} value={g.id}>
                      {g.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Results bar */}
            <div className="flex items-center justify-between bg-[var(--surface)] p-2.5 rounded-xl border border-purple-500/20 flex-wrap gap-2">
              <div className="flex items-center gap-4 flex-wrap">
                <div>
                  <span className="text-[10px] text-[var(--label-3)]">متابولیسم پایه (BMR):</span>
                  <span className="font-mono font-black text-sm text-[var(--label)] ms-1.5">
                    {toPersianDigits(metabolicResults.bmr)} kcal
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-[var(--label-3)]">کالری نگهداری (TDEE):</span>
                  <span className="font-mono font-black text-sm text-[var(--label)] ms-1.5">
                    {toPersianDigits(metabolicResults.tdee)} kcal
                  </span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-emerald-600">کالری هدف محاسبه‌شده:</span>
                  <span className="font-mono font-black text-sm text-emerald-600 ms-1.5">
                    {toPersianDigits(metabolicResults.targetKcal)} kcal
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setCaloriesInput(String(metabolicResults.targetKcal))
                  setProteinInput(String(metabolicResults.pGrams))
                  setCarbsInput(String(metabolicResults.cGrams))
                  setFatsInput(String(metabolicResults.fGrams))
                  notifyParent(
                    metabolicResults.targetKcal,
                    metabolicResults.pGrams,
                    metabolicResults.cGrams,
                    metabolicResults.fGrams,
                    waterInput,
                    supplements,
                    weeklyDays
                  )
                }}
                className="px-3.5 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-black text-xs cursor-pointer shadow-xs"
              >
                اعمال این کالری به عنوان تارگت رژیم
              </button>
            </div>
          </div>
        )}

        {/* 2. Calorie-First Assistant Strip */}
        <div className="p-3.5 rounded-2xl bg-gradient-to-r from-blue-500/10 via-[var(--surface-2)] to-emerald-500/10 border border-blue-500/20 space-y-2.5">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-1.5 font-black text-xs text-[var(--label)]">
              <Icon name="sparkles" size={14} className="text-amber-500" />
              <span>دستیار هوشمند توزیع ماکروها بر پایه کالری:</span>
            </div>
            <span className="text-[11px] text-[var(--label-3)]">
              کالری هدف را مشخص کنید و ماکروها را با نسبت‌های علمی تقسیم نمایید.
            </span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <select
              value={selectedMacroPreset}
              onChange={e => setSelectedMacroPreset(e.target.value)}
              className="flex-1 sm:max-w-xs px-2.5 py-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface)] text-xs font-bold text-[var(--label)] cursor-pointer"
            >
              {MACRO_SPLIT_PRESETS.map(preset => (
                <option key={preset.id} value={preset.id}>
                  {preset.name}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleAutoDistributeMacros}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-black shadow-xs cursor-pointer transition-all active:scale-95 shrink-0"
            >
              <Icon name="refreshCw" size={12} />
              <span>محاسبه مجدد درشت‌مغذی‌ها</span>
            </button>
          </div>
        </div>

        {/* 3. 4-Grid Macro Inputs with Fluid String Buffers */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
          {/* Target Calories */}
          <div className="p-3 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] text-center space-y-1">
            <div className="text-[11px] font-bold text-[var(--label-3)]">کالری هدف روزانه</div>
            <div className="flex items-center justify-center gap-1">
              <input
                type="text"
                inputMode="numeric"
                value={caloriesInput}
                onChange={e => handleCaloriesChange(e.target.value)}
                placeholder="2400"
                className="w-24 text-center font-black font-mono text-lg py-0.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-[var(--label)] focus:outline-none focus:border-emerald-500"
              />
              <span className="text-[10px] text-[var(--label-3)]">kcal</span>
            </div>
            <div className="text-[9.5px] text-[var(--label-3)]">کل انرژی دریافتی</div>
          </div>

          {/* Protein */}
          <div className="p-3 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] text-center space-y-1">
            <div className="text-[11px] font-bold text-rose-500">پروتئین هدف</div>
            <div className="flex items-center justify-center gap-1">
              <input
                type="text"
                inputMode="numeric"
                value={proteinInput}
                onChange={e => handleProteinChange(e.target.value)}
                placeholder="160"
                className="w-20 text-center font-black font-mono text-lg py-0.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-rose-500 focus:outline-none focus:border-rose-500"
              />
              <span className="text-[10px] text-[var(--label-3)]">گرم</span>
            </div>
            <div className="text-[9.5px] text-[var(--label-3)]">
              {toPersianDigits((Number(proteinInput) || 0) * 4)} kcal (٪{caloriesInput ? toPersianDigits(Math.round((((Number(proteinInput) || 0) * 4) / (Number(caloriesInput) || 1)) * 100)) : 0})
            </div>
          </div>

          {/* Carbs */}
          <div className="p-3 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] text-center space-y-1">
            <div className="text-[11px] font-bold text-amber-500">کربوهیدرات هدف</div>
            <div className="flex items-center justify-center gap-1">
              <input
                type="text"
                inputMode="numeric"
                value={carbsInput}
                onChange={e => handleCarbsChange(e.target.value)}
                placeholder="260"
                className="w-20 text-center font-black font-mono text-lg py-0.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-amber-500 focus:outline-none focus:border-amber-500"
              />
              <span className="text-[10px] text-[var(--label-3)]">گرم</span>
            </div>
            <div className="text-[9.5px] text-[var(--label-3)]">
              {toPersianDigits((Number(carbsInput) || 0) * 4)} kcal (٪{caloriesInput ? toPersianDigits(Math.round((((Number(carbsInput) || 0) * 4) / (Number(caloriesInput) || 1)) * 100)) : 0})
            </div>
          </div>

          {/* Fats */}
          <div className="p-3 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] text-center space-y-1">
            <div className="text-[11px] font-bold text-blue-500">چربی‌های سالم</div>
            <div className="flex items-center justify-center gap-1">
              <input
                type="text"
                inputMode="numeric"
                value={fatsInput}
                onChange={e => handleFatsChange(e.target.value)}
                placeholder="65"
                className="w-20 text-center font-black font-mono text-lg py-0.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-blue-500 focus:outline-none focus:border-blue-500"
              />
              <span className="text-[10px] text-[var(--label-3)]">گرم</span>
            </div>
            <div className="text-[9.5px] text-[var(--label-3)]">
              {toPersianDigits((Number(fatsInput) || 0) * 9)} kcal (٪{caloriesInput ? toPersianDigits(Math.round((((Number(fatsInput) || 0) * 9) / (Number(caloriesInput) || 1)) * 100)) : 0})
            </div>
          </div>
        </div>

        {/* Water Target Strip */}
        <div className="p-3 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-between text-xs text-blue-700 dark:text-blue-300">
          <div className="flex items-center gap-2">
            <Icon name="droplet" size={15} className="text-blue-500" />
            <span className="font-bold">هدف آب مصرفی روزانه:</span>
            <input
              type="text"
              inputMode="decimal"
              value={waterInput}
              onChange={e => handleWaterChange(e.target.value)}
              className="w-16 text-center font-black font-mono text-xs py-0.5 rounded-md border border-blue-400/40 bg-[var(--surface)] text-blue-600 focus:outline-none"
            />
            <span className="font-mono">لیتر</span>
          </div>
          <span className="text-[10.5px] opacity-80 hidden sm:inline">
            اتصال خودکار به نشانگر هیدراتاسیون اپلیکیشن شاگرد
          </span>
        </div>
      </div>

      {/* Trainee Real-world Adherence Telemetry Card */}
      <TraineeAdherenceCard
        trainee={selectedTrainee}
        prescribedKcal={Number(caloriesInput) || 2400}
        prescribedProtein={Number(proteinInput) || 160}
        prescribedCarbs={Number(carbsInput) || 260}
        prescribedFat={Number(fatsInput) || 65}
      />

      {/* 2. 7-Day Meal Plan Inspection & Daily Schedule (متصل به بانک غذا) */}
      <div className="p-4 sm:p-5 rounded-3xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs space-y-4">
        {/* Header with Week Days Navigation */}
        <div className="flex items-center justify-between border-b border-[var(--sep)] pb-3 flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <Icon name="calendar" size={16} className="text-emerald-500" />
            <h3 className="text-xs sm:text-sm font-black text-[var(--label)] m-0">
              برنامه هفتگی وعده‌های غذایی (شنبه تا جمعه)
            </h3>
          </div>

          <div className="flex items-center flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setIsPresetsModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-xs font-black cursor-pointer transition-all shadow-xs active:scale-95"
            >
              <span>📋</span>
              <span>الگوهای آماده رژیم ورزشی</span>
            </button>

            <button
              type="button"
              onClick={handleExportWhatsApp}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-bold cursor-pointer transition-all ${
                isCopiedWhatsApp
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-500/25'
              }`}
              title="کپی متن کامل برنامه با فرمت واتساپ برای شاگرد"
            >
              <span>{isCopiedWhatsApp ? '✓ کپی شد' : '💬 خروجی واتساپ'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setCopyTargetDays([])
                setIsCopyDayModalOpen(true)
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 text-blue-600 dark:text-blue-400 border border-blue-500/25 text-xs font-bold cursor-pointer transition-colors"
            >
              <Icon name="copy" size={12} />
              <span>کپی به سایر روزها</span>
            </button>

            <button
              type="button"
              onClick={handleClearDay}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-bold cursor-pointer transition-colors"
              title="پاکسازی تمام وعده‌های این روز"
            >
              <Icon name="trash" size={12} />
              <span>پاکسازی</span>
            </button>
          </div>
        </div>

        {/* 7 Days Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {WEEK_DAYS_FA.map(day => {
            const dayData = weeklyDays[day.idx] || {}
            const isRest = dayData.isRestDay
            const isActive = activeDayIdx === day.idx

            return (
              <button
                key={day.idx}
                type="button"
                onClick={() => setActiveDayIdx(day.idx)}
                className={`px-3.5 py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                  isActive
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)]'
                }`}
              >
                <span>{day.name}</span>
                <span className={`text-[9.5px] px-1.5 py-0.2 rounded-full font-mono ${
                  isActive
                    ? 'bg-white/20 text-white'
                    : isRest
                    ? 'bg-blue-500/15 text-blue-600'
                    : 'bg-emerald-500/15 text-emerald-600'
                }`}>
                  {isRest ? 'استراحت' : 'تمرینی'}
                </span>
              </button>
            )
          })}
        </div>

        {/* Active Day Settings & Coach Notes */}
        <div className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <span className="font-black text-sm text-[var(--label)]">
                {WEEK_DAYS_FA[activeDayIdx]?.name}:
              </span>
              <button
                type="button"
                onClick={handleToggleRestDay}
                className={`px-3 py-1 rounded-xl text-xs font-black cursor-pointer transition-all flex items-center gap-1.5 ${
                  currentDay.isRestDay
                    ? 'bg-blue-500 text-white shadow-2xs'
                    : 'bg-amber-500 text-stone-950 shadow-2xs'
                }`}
              >
                <span>{currentDay.isRestDay ? '🧘 روز استراحت و ریکاوری (Rest)' : '🏋️‍♂️ روز تمرینی (Training Day)'}</span>
              </button>
            </div>

            <div className="flex items-center gap-3 font-mono font-black text-xs">
              <span className="text-emerald-600 dark:text-emerald-400">
                مجموع کالری برنامه این روز: {toPersianDigits(currentDay.targetKcal || 0)} kcal
              </span>
            </div>
          </div>

          <div>
            <label className="text-[11px] font-bold text-[var(--label-2)] block mb-1">
              یادداشت مربی برای روز {WEEK_DAYS_FA[activeDayIdx]?.name}:
            </label>
            <input
              type="text"
              value={currentDay.coachNotes || ''}
              onChange={e => handleDayNotesChange(e.target.value)}
              placeholder="مثلاً: روز تمرین سینه و پشت بازو؛ کربوهیدرات ناهار ۱۰۰٪ مصرف شود..."
              className="w-full px-3 py-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface)] text-xs text-[var(--label)] focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        {/* Athletic Nutrition Quality Radar for Active Day */}
        <DietQualityRadarCard dayRegimen={currentDay} />

        {/* Meals Grid (Breakfast, Lunch, Dinner, Snack) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs">
          {MEAL_CATEGORIES.map(mCategory => {
            const items = currentDay.meals?.[mCategory.key] || []
            const mealTotalKcal = items.reduce((acc, it) => acc + (Number(it.kcal) || 0), 0)
            const mealTotalProtein = items.reduce((acc, it) => acc + (Number(it.protein) || 0), 0)
            const mealTotalCarbs = items.reduce((acc, it) => acc + (Number(it.carbs) || 0), 0)
            const mealTotalFat = items.reduce((acc, it) => acc + (Number(it.fat) || 0), 0)

            return (
              <div
                key={mCategory.key}
                className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-2.5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between border-b border-[var(--sep)] pb-2 mb-2">
                    <div className="flex items-center gap-1.5">
                      <Icon name={mCategory.icon} size={15} className={mCategory.color} />
                      <span className="font-extrabold text-[var(--label)]">{mCategory.label}</span>
                    </div>

                    <div className="flex items-center gap-1.5 flex-wrap">
                      {mealTotalKcal > 0 && (
                        <span className="font-mono text-[11px] font-bold text-emerald-600 dark:text-emerald-400 me-1">
                          {toPersianDigits(mealTotalKcal)} kcal
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setCopyMealSourceKey(mCategory.key)
                          setIsCopyMealModalOpen(true)
                        }}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-xl bg-blue-500/15 hover:bg-blue-500/25 text-blue-700 dark:text-blue-300 border border-blue-500/25 text-[10.5px] font-bold cursor-pointer transition-colors"
                        title="کپی این وعده به سایر روزها یا سایر وعده‌ها"
                      >
                        <Icon name="copy" size={11} />
                        <span>کپی وعده</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenAutoBalance(mCategory.key)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-xl bg-teal-500/15 hover:bg-teal-500/25 text-teal-700 dark:text-teal-300 border border-teal-500/25 text-[10.5px] font-bold cursor-pointer transition-colors"
                        title="چینش خودکار هوشمند پروتئین و کربو این وعده"
                      >
                        <span>⚡</span>
                        <span>چینش خودکار</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenFoodPicker(mCategory.key)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 text-[10.5px] font-bold cursor-pointer transition-colors"
                      >
                        <Icon name="plus" size={11} />
                        <span>از بانک غذا</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setTargetMealKey(mCategory.key)
                          setCustomFoodName('')
                          setCustomFoodPrepNote('')
                          setIsCustomFoodModalOpen(true)
                        }}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-300 border border-amber-500/25 text-[10.5px] font-bold cursor-pointer transition-colors"
                        title="افزودن دستی غذای دلخواه با کالری و ماکروها"
                      >
                        <span>➕</span>
                        <span>غذای دستی</span>
                      </button>
                    </div>
                  </div>

                  {/* Food Items List */}
                  {items.length > 0 ? (
                    <div className="space-y-1.5">
                      {items.map((item, idx) => {
                        const itemConflicts = checkFoodConflicts(item, dietaryRestrictions)
                        return (
                          <div
                            key={item.id || idx}
                            className={`flex items-center justify-between text-xs p-2.5 rounded-xl bg-[var(--surface)] border group shadow-2xs ${
                              itemConflicts.length > 0
                                ? 'border-amber-500/50 bg-amber-500/5'
                                : 'border-[var(--sep)]'
                            }`}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="text-base shrink-0">{item.icon || '🍲'}</span>
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="font-bold text-[var(--label)] truncate">
                                    {item.name}
                                  </span>
                                  {itemConflicts.map((c, ci) => (
                                    <span
                                      key={ci}
                                      className="px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-800 dark:text-amber-300 text-[9px] font-bold"
                                      title={c.message}
                                    >
                                      ⚠️ {c.restrictionLabel}
                                    </span>
                                  ))}
                                </div>
                                <div className="text-[10px] text-[var(--label-3)] font-mono flex items-center gap-1 flex-wrap">
                                  <span>{item.amount}</span>
                                  {item.note && <span className="text-amber-600 dark:text-amber-400">({item.note})</span>}
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <div className="flex items-center gap-0.5">
                                <button
                                  type="button"
                                  onClick={() => handleScaleItemPortion(mCategory.key, idx, 0.75)}
                                  className="px-1 py-0.5 rounded bg-[var(--surface-2)] hover:bg-[var(--surface)] text-[9px] font-mono text-[var(--label-2)] border border-[var(--sep)] cursor-pointer"
                                  title="کاهش ۲۵٪ مقدار"
                                >
                                  -25%
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleScaleItemPortion(mCategory.key, idx, 1.25)}
                                  className="px-1 py-0.5 rounded bg-[var(--surface-2)] hover:bg-[var(--surface)] text-[9px] font-mono text-[var(--label-2)] border border-[var(--sep)] cursor-pointer"
                                  title="افزایش ۲۵٪ مقدار"
                                >
                                  +25%
                                </button>
                              </div>

                              <div className="text-end font-mono text-[10.5px]">
                                <div className="font-bold text-emerald-600 dark:text-emerald-400">
                                  {toPersianDigits(item.kcal)} kcal
                                </div>
                                <div className="text-[9.5px] text-[var(--label-3)]">
                                  P:{toPersianDigits(item.protein || 0)} C:{toPersianDigits(item.carbs || 0)} F:{toPersianDigits(item.fat || 0)}
                                </div>
                              </div>

                              <button
                                type="button"
                                onClick={() => handleOpenSubstitutes(item, mCategory.key, idx)}
                                className="text-[var(--label-3)] hover:text-emerald-500 p-1 cursor-pointer transition-colors"
                                title="جایگزین‌های معادل پروتئین"
                              >
                                <span className="text-xs">🔄</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => handleRemoveFoodFromMeal(mCategory.key, idx)}
                                className="text-[var(--label-3)] hover:text-rose-500 p-1 cursor-pointer transition-colors"
                                title="حذف غذا"
                              >
                                <Icon name="trash" size={12} />
                              </button>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  ) : (
                    <div className="text-xs text-[var(--label-3)] py-4 text-center">
                      هنوز غذایی به وعده {mCategory.label} اضافه نشده است.
                    </div>
                  )}

                  {/* Meal Notes / Instructions with Coach Quick Chips */}
                  <div className="pt-2 border-t border-[var(--sep)] space-y-1.5 mt-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-[var(--label-2)] flex items-center gap-1">
                        <span>📝</span>
                        <span>توضیحات و دستور مربی برای وعده {mCategory.label}:</span>
                      </span>
                    </div>
                    <input
                      type="text"
                      value={currentDay.mealNotes?.[mCategory.key] || ''}
                      onChange={e => handleMealNotesChange(mCategory.key, e.target.value)}
                      placeholder="مثلاً: قبل تمرین همراه با سالاد و آب فراوان مصرف شود..."
                      className="w-full px-2.5 py-1 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-[10.5px] text-[var(--label)] focus:outline-none focus:border-emerald-500"
                    />
                    <div className="flex items-center gap-1 overflow-x-auto scrollbar-none text-[9.5px]">
                      <span className="text-[var(--label-3)] shrink-0">افزودن سریع:</span>
                      {['۴۵ دقیقه قبل تمرین', 'بلافاصله بعد تمرین', 'همراه سالاد و لیموترش', 'بدون روغن و نمک', 'با ۲ لیوان آب', '۱ ساعت قبل خواب'].map(chip => (
                        <button
                          key={chip}
                          type="button"
                          onClick={() => handleAppendMealNote(mCategory.key, chip)}
                          className="px-1.5 py-0.5 rounded bg-[var(--surface)] border border-[var(--sep)] text-[var(--label-2)] hover:border-emerald-500 hover:text-emerald-600 transition-colors shrink-0 cursor-pointer"
                        >
                          +{chip}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {items.length > 0 && (
                  <div className="pt-2 border-t border-[var(--sep)] flex items-center justify-between text-[10.5px] font-mono text-[var(--label-3)]">
                    <span>مجموع درشت‌مغذی‌های وعده:</span>
                    <span>
                      پروتئین: {toPersianDigits(Math.round(mealTotalProtein))}g | کربوهیدرات: {toPersianDigits(Math.round(mealTotalCarbs))}g | چربی: {toPersianDigits(Math.round(mealTotalFat))}g
                    </span>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* 3. High-Speed Athletic Supplement Studio */}
      <CoachSupplementStudio
        supplements={supplements}
        onChangeSupplements={newSups => {
          setSupplements(newSups)
          notifyParent(caloriesInput, proteinInput, carbsInput, fatsInput, waterInput, newSups, weeklyDays)
        }}
        traineeName={selectedTrainee?.name}
        toast={toast}
      />

      {/* 4. Food Database Search & Picker Modal (متصل به بانک غذای ایرانی FOOD_DATABASE) */}
      <AnimatePresence>
        {isFoodPickerOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs select-text">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-[var(--surface)] border border-[var(--sep)] shadow-2xl rounded-3xl p-4 sm:p-5 w-full max-w-lg max-h-[90vh] overflow-y-auto space-y-3.5 text-start font-sans"
            >
              <div className="flex items-center justify-between border-b border-[var(--sep)] pb-2.5">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-600 flex items-center justify-center">
                    <Icon name="apple" size={16} />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <h3 className="text-xs sm:text-sm font-black text-[var(--label)] m-0">
                        بانک جامع غذاهای ایرانی و فیتنس
                      </h3>
                      <span className={`inline-flex items-center gap-1 px-1.5 py-0.2 rounded-full text-[9px] font-black border font-mono ${
                        isDatabaseConnected
                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
                          : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${isDatabaseConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
                        {totalDatabaseCount > 0 ? `${toPersianDigits(totalDatabaseCount)} غذا` : 'پایگاه جامع'}
                      </span>
                    </div>
                    <p className="text-[10.5px] text-[var(--label-3)] m-0">
                      افزودن به وعده «{MEAL_CATEGORIES.find(m => m.key === targetMealKey)?.label}» روز {WEEK_DAYS_FA[activeDayIdx]?.name}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsFoodPickerOpen(false)}
                  className="p-1 rounded-xl text-[var(--label-3)] hover:text-[var(--label)] hover:bg-[var(--surface-2)] cursor-pointer"
                >
                  <Icon name="xmark" size={16} />
                </button>
              </div>

              {/* Search & Category Filter */}
              <div className="space-y-2">
                <div className="relative">
                  <input
                    type="text"
                    value={foodSearchQuery}
                    onChange={e => setFoodSearchQuery(e.target.value)}
                    placeholder="جستجوی غذا (مثلاً فیله مرغ، زرشک‌پلو، سنگک، تخم‌مرغ)..."
                    className="w-full ps-8 pe-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] placeholder:text-[var(--label-3)] focus:outline-none focus:border-emerald-500"
                  />
                  <Icon
                    name="magnifier"
                    size={13}
                    className="absolute start-2.5 top-1/2 -translate-y-1/2 text-[var(--label-3)] pointer-events-none"
                  />
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-[10.5px]">
                  <button
                    type="button"
                    onClick={() => setSelectedFoodCategory('all')}
                    className={`px-2.5 py-1 rounded-lg shrink-0 cursor-pointer font-bold transition-all ${
                      selectedFoodCategory === 'all'
                        ? 'bg-emerald-600 text-white'
                        : 'bg-[var(--surface-2)] text-[var(--label-2)]'
                    }`}
                  >
                    همه دسته‌ها
                  </button>
                  {foodCategories.map(cat => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedFoodCategory(cat.id)}
                      className={`px-2.5 py-1 rounded-lg shrink-0 cursor-pointer font-bold transition-all ${
                        selectedFoodCategory === cat.id
                          ? 'bg-emerald-600 text-white'
                          : 'bg-[var(--surface-2)] text-[var(--label-2)]'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>

                {/* Coach Athletic High-Protein Filter Toolbar */}
                <div className="p-2 rounded-xl bg-gradient-to-r from-emerald-500/10 to-teal-500/10 border border-emerald-500/20 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const next = !coachAthleteOnly
                        setCoachAthleteOnly(next)
                        if (next && coachMinProtein === 0) setCoachMinProtein(15)
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[10.5px] font-black transition-all flex items-center gap-1.5 cursor-pointer shadow-xs active:scale-95 ${
                        coachAthleteOnly
                          ? 'bg-emerald-600 text-white shadow-emerald-500/20'
                          : 'bg-[var(--surface-2)] text-[var(--label)] border border-emerald-500/30'
                      }`}
                    >
                      <span>⚡</span>
                      <span>فقط غذاهای ورزشی و پرپروتئین</span>
                    </button>

                    {coachAthleteOnly && (
                      <button
                        type="button"
                        onClick={() => {
                          setCoachAthleteOnly(false)
                          setCoachMinProtein(0)
                          setCoachProteinSource('all')
                        }}
                        className="text-[10px] text-[var(--label-3)] hover:text-rose-500 underline cursor-pointer"
                      >
                        حذف فیلتر ورزشی
                      </button>
                    )}
                  </div>

                  {coachAthleteOnly && (
                    <div className="space-y-1 pt-0.5 text-[10px]">
                      <div className="flex items-center gap-1 overflow-x-auto scrollbar-none">
                        <span className="font-bold text-[var(--label-3)] shrink-0">حداقل پروتئین:</span>
                        {[
                          { label: 'همه', val: 0 },
                          { label: '+۱۰g', val: 10 },
                          { label: '+۱۵g', val: 15 },
                          { label: '+۲۰g', val: 20 },
                          { label: '+۲۵g', val: 25 },
                        ].map(p => (
                          <button
                            key={p.val}
                            type="button"
                            onClick={() => setCoachMinProtein(p.val)}
                            className={`px-1.5 py-0.5 rounded-md font-bold font-mono transition-all cursor-pointer ${
                              coachMinProtein === p.val
                                ? 'bg-emerald-600 text-white'
                                : 'bg-[var(--surface)] text-[var(--label-2)]'
                            }`}
                          >
                            {p.label}
                          </button>
                        ))}
                      </div>

                      <div className="flex items-center gap-1 overflow-x-auto scrollbar-none">
                        <span className="font-bold text-[var(--label-3)] shrink-0">منبع پروتئین:</span>
                        {[
                          { id: 'all', label: 'همه 🍽️' },
                          { id: 'animal', label: 'گوشت 🥩' },
                          { id: 'seafood', label: 'دریایی 🐟' },
                          { id: 'plant_vegan', label: 'گیاهی 🥗' },
                          { id: 'dairy', label: 'لبنی 🧀' },
                        ].map(s => (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => setCoachProteinSource(s.id)}
                            className={`px-1.5 py-0.5 rounded-md font-bold transition-all cursor-pointer whitespace-nowrap ${
                              coachProteinSource === s.id
                                ? 'bg-teal-600 text-white'
                                : 'bg-[var(--surface)] text-[var(--label-2)]'
                            }`}
                          >
                            {s.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Food Items Selection List */}
              <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1">
                {filteredFoods.map(food => {
                  const isSelected = selectedFoodItem?.id === food.id
                  const itemConflicts = checkFoodConflicts(food, dietaryRestrictions)
                  return (
                    <div
                      key={food.id}
                      onClick={() => {
                        setSelectedFoodItem(food)
                        if (food.defaultUnit) setSelectedUnit(food.defaultUnit)
                        if (food.defaultAmount) setPortionQuantity(String(food.defaultAmount))
                      }}
                      className={`p-2.5 rounded-xl border cursor-pointer transition-all flex items-center justify-between text-xs ${
                        isSelected
                          ? 'bg-emerald-500/10 border-emerald-500 text-[var(--label)] font-bold'
                          : itemConflicts.length > 0
                            ? 'bg-amber-500/5 border-amber-500/40 text-[var(--label-2)] hover:border-amber-500'
                            : 'bg-[var(--surface-2)] border-[var(--sep)] text-[var(--label-2)] hover:border-emerald-500/40'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-base shrink-0">{food.icon || '🍲'}</span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-extrabold text-[var(--label)] truncate">
                              {food.nameFa || food.name}
                            </span>
                            {itemConflicts.length > 0 && (
                              <span
                                className="px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-800 dark:text-amber-300 font-mono text-[9px] font-black shrink-0"
                                title={itemConflicts.map(c => c.message).join(' | ')}
                              >
                                ⚠️ {itemConflicts[0].restrictionLabel}
                              </span>
                            )}
                            {(food.isHighProtein || (food.proteinPer100g >= 12) || ((food.percentEnergy || 0) >= 0.25)) && (
                              <span className="px-1.5 py-0.2 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-mono text-[9px] font-black shrink-0">
                                ⚡ {toPersianDigits(food.proteinPer100g)}g
                              </span>
                            )}
                            {food.proteinSource && food.proteinSource !== 'other' && (
                              <span className="text-[10px]">
                                {food.proteinSource === 'animal' ? '🥩' :
                                 food.proteinSource === 'seafood' ? '🐟' :
                                 food.proteinSource === 'plant_vegan' ? '🥗' : '🧀'}
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] text-[var(--label-3)] truncate">
                            {food.categoryFa}
                          </div>
                        </div>
                      </div>

                      <div className="text-end shrink-0 font-mono text-[10.5px]">
                        <div className="font-bold text-emerald-600 dark:text-emerald-400">
                          {toPersianDigits(food.kcalPer100g)} kcal / 100g
                        </div>
                        <div className="text-[9.5px] text-[var(--label-3)]">
                          P:{toPersianDigits(food.proteinPer100g)} C:{toPersianDigits(food.carbsPer100g)} F:{toPersianDigits(food.fatPer100g)}
                        </div>
                      </div>
                    </div>
                  )
                })}

                {filteredFoods.length === 0 && !isLoadingFoods && (
                  <div className="text-center py-6 px-4 space-y-3 bg-[var(--surface-2)] rounded-2xl border border-dashed border-[var(--sep)]">
                    <div className="text-2xl">🔍</div>
                    <div className="text-xs font-bold text-[var(--label)]">
                      {foodSearchQuery ? `غذای «${foodSearchQuery}» در بانک داده یافت نشد.` : 'غذایی برای نمایش وجود ندارد.'}
                    </div>
                    <p className="text-[11px] text-[var(--label-3)] max-w-xs mx-auto">
                      می‌توانید همین غذا را به همراه مقدار، کالری، پروتئین و ماکروها به عنوان غذای دست‌نویس ثبت کنید.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setIsFoodPickerOpen(false)
                        setCustomFoodName(foodSearchQuery.trim())
                        setCustomFoodPrepNote('')
                        setIsCustomFoodModalOpen(true)
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md cursor-pointer transition-all active:scale-95"
                    >
                      <span>➕</span>
                      <span>ثبت دستی «{foodSearchQuery || 'غذای جدید'}» با کالری و ماکروها</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Load More Button for Complete Database Access */}
              {hasMore && (
                <div className="pt-1 flex justify-center">
                  <button
                    type="button"
                    onClick={handleLoadMore}
                    disabled={isLoadingMore}
                    className="w-full py-1.5 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label)] font-bold text-[11px] flex items-center justify-center gap-2 border border-[var(--sep)] cursor-pointer transition-all active:scale-95 disabled:opacity-50"
                  >
                    {isLoadingMore ? (
                      <span className="animate-pulse">در حال دریافت موارد بیشتر...</span>
                    ) : (
                      <>
                        <Icon name="arrowDown" size={12} />
                        <span>بارگذاری بیشتر (+۸۰ غذا)</span>
                        <span className="text-[10px] text-[var(--label-3)] font-mono">
                          ({toPersianDigits(filteredFoods.length)}{totalDatabaseCount > 0 ? ` از ${toPersianDigits(totalDatabaseCount)}` : ''})
                        </span>
                      </>
                    )}
                  </button>
                </div>
              )}

              {/* Portion Amount, Unit & Live Macro Preview */}
              {selectedFoodItem && pickerItemDetails && (
                <div className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-emerald-500/30 space-y-3">
                  <div className="flex items-center justify-between text-xs pb-1 border-b border-[var(--sep)]">
                    <span className="font-bold text-[var(--label)] flex items-center gap-1.5">
                      <span>{selectedFoodItem.icon || '🍲'}</span>
                      <span>{selectedFoodItem.nameFa}</span>
                    </span>
                    <span className="font-mono text-emerald-600 font-bold">
                      {toPersianDigits(pickerItemDetails.kcal)} kcal
                    </span>
                  </div>

                  {/* Unit & Quantity Selectors */}
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <label className="text-[10.5px] font-bold text-[var(--label-2)] block mb-1">
                        واحد اندازه‌گیری:
                      </label>
                      <select
                        value={selectedUnit}
                        onChange={e => setSelectedUnit(e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface)] font-bold text-[var(--label)] text-xs cursor-pointer"
                      >
                        {availableUnitsForFood.map(u => (
                          <option key={u.id} value={u.id}>
                            {u.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-[10.5px] font-bold text-[var(--label-2)] block mb-1">
                        مقدار / تعداد:
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="2000"
                        value={portionQuantity}
                        onChange={e => setPortionQuantity(e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface)] text-xs font-mono font-bold text-center"
                      />
                    </div>
                  </div>

                  {/* Quick Pill Buttons */}
                  <div className="flex items-center gap-1 justify-center text-[10.5px]">
                    <span className="text-[var(--label-3)] text-[10px] me-1">میانبر مقدار:</span>
                    {selectedUnit === 'grams' ? (
                      ['50', '100', '150', '200', '250'].map(val => (
                        <button
                          key={val}
                          type="button"
                          onClick={() => setPortionQuantity(val)}
                          className="px-2 py-0.5 rounded-lg bg-[var(--surface)] border border-[var(--sep)] font-mono text-[10px] cursor-pointer"
                        >
                          {val}g
                        </button>
                      ))
                    ) : (
                      ['1', '2', '3', '4'].map(val => (
                        <button
                          key={val}
                          type="button"
                          onClick={() => setPortionQuantity(val)}
                          className="px-2 py-0.5 rounded-lg bg-[var(--surface)] border border-[var(--sep)] font-mono text-[10px] cursor-pointer"
                        >
                          {toPersianDigits(val)} {STANDARD_UNITS.find(u => u.id === selectedUnit)?.name}
                        </button>
                      ))
                    )}
                  </div>

                  {/* Preparation Note */}
                  <div>
                    <input
                      type="text"
                      value={foodPreparationNote}
                      onChange={e => setFoodPreparationNote(e.target.value)}
                      placeholder="توضیح آماده‌سازی مربی (مثلاً: آب‌پز، گریل بدون روغن)..."
                      className="w-full px-3 py-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface)] text-xs text-[var(--label)] focus:outline-none"
                    />
                  </div>

                  {/* Live Macros Bar */}
                  <div className="flex items-center justify-around p-2 rounded-xl bg-[var(--surface)] border border-[var(--sep)] text-[11px] font-mono font-bold text-center">
                    <div>
                      <div className="text-[10px] text-rose-500">پروتئین</div>
                      <div>{toPersianDigits(pickerItemDetails.p)}g</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-amber-500">کربوهیدرات</div>
                      <div>{toPersianDigits(pickerItemDetails.c)}g</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-blue-500">چربی</div>
                      <div>{toPersianDigits(pickerItemDetails.f)}g</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-emerald-600">انرژی کل</div>
                      <div>{toPersianDigits(pickerItemDetails.kcal)} kcal</div>
                    </div>
                  </div>
                </div>
              )}

              {/* Modal Footer */}
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--sep)] flex-wrap">
                <button
                  type="button"
                  onClick={() => {
                    setIsFoodPickerOpen(false)
                    setCustomFoodName(foodSearchQuery.trim())
                    setCustomFoodPrepNote('')
                    setIsCustomFoodModalOpen(true)
                  }}
                  className="text-[11px] text-amber-600 dark:text-amber-400 font-bold hover:underline cursor-pointer flex items-center gap-1"
                >
                  <span>✏️</span>
                  <span>غذای مورد نظر در لیست نیست؟ افزودن دستی</span>
                </button>

                <div className="flex items-center gap-2 ms-auto">
                  <button
                    type="button"
                    onClick={() => setIsFoodPickerOpen(false)}
                    className="px-3.5 py-1.5 rounded-xl border border-[var(--sep)] text-[var(--label-2)] text-xs font-bold cursor-pointer"
                  >
                    انصراف
                  </button>

                  <button
                    type="button"
                    disabled={!selectedFoodItem}
                    onClick={handleAddFoodToMeal}
                    className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white text-xs font-black shadow-xs cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <Icon name="plus" size={13} />
                    <span>افزودن به وعده غذایی</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 5. Custom Food Item Modal */}
      <AnimatePresence>
        {isCustomFoodModalOpen && (() => {
          const customConflicts = checkFoodConflicts(
            { name: customFoodName, carbs: customFoodCarbs },
            dietaryRestrictions
          )
          return (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs select-text">
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 10 }}
                className="bg-[var(--surface)] border border-[var(--sep)] shadow-2xl rounded-3xl p-5 w-full max-w-md space-y-3.5 text-start font-sans"
              >
                <div className="flex items-center justify-between border-b border-[var(--sep)] pb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="text-base">{customFoodIcon}</span>
                    <h3 className="text-sm font-black text-[var(--label)] m-0">
                      افزودن غذای دست‌نویس / سفارشی
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsCustomFoodModalOpen(false)}
                    className="p-1 rounded-xl text-[var(--label-3)] hover:text-[var(--label)] cursor-pointer"
                  >
                    ✕
                  </button>
                </div>

                <div className="space-y-2.5 text-xs">
                  {/* Icon Picker */}
                  <div>
                    <label className="text-[10.5px] font-bold text-[var(--label-3)] block mb-1">
                      آیکون غذا:
                    </label>
                    <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                      {['🍲', '🥗', '🥩', '🍗', '🐟', '🍳', '🥣', '🥪', '🥑', '🥛', '🥞', '🍚'].map(emoji => (
                        <button
                          key={emoji}
                          type="button"
                          onClick={() => setCustomFoodIcon(emoji)}
                          className={`w-7 h-7 rounded-lg text-sm flex items-center justify-center border cursor-pointer transition-all ${
                            customFoodIcon === emoji
                              ? 'bg-emerald-500/20 border-emerald-500 scale-110'
                              : 'bg-[var(--surface-2)] border-[var(--sep)] hover:border-emerald-500/30'
                          }`}
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-[var(--label-2)] block mb-1">نام غذا:</label>
                    <input
                      type="text"
                      value={customFoodName}
                      onChange={e => setCustomFoodName(e.target.value)}
                      placeholder="مثلاً: اوتمیل سفارشی با کره بادام‌زمینی"
                      className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  {/* Conflict alert preview */}
                  {customConflicts.length > 0 && (
                    <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-[10.5px] text-amber-800 dark:text-amber-300 space-y-0.5">
                      <span className="font-bold block">⚠️ هشدار تداخل با حساسیت‌های شاگرد:</span>
                      {customConflicts.map((c, i) => (
                        <div key={i}>• {c.message}</div>
                      ))}
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[11px] font-bold text-[var(--label-2)] block mb-1">مقدار و واحد:</label>
                      <input
                        type="text"
                        value={customFoodAmount}
                        onChange={e => setCustomFoodAmount(e.target.value)}
                        placeholder="۱ کاسه (۱۵۰ گرم)"
                        className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] focus:outline-none focus:border-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] font-bold text-[var(--label-2)] block mb-1">کالری (kcal):</label>
                      <input
                        type="number"
                        value={customFoodKcal}
                        onChange={e => setCustomFoodKcal(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs font-mono font-bold focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="text-[10px] font-bold text-rose-500 block mb-1">پروتئین (گرم):</label>
                      <input
                        type="number"
                        value={customFoodProtein}
                        onChange={e => setCustomFoodProtein(e.target.value)}
                        className="w-full px-2 py-1.5 rounded-lg border border-[var(--sep)] bg-[var(--surface-2)] text-xs font-mono text-center font-bold focus:outline-none focus:border-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-amber-500 block mb-1">کربوهیدرات (گرم):</label>
                      <input
                        type="number"
                        value={customFoodCarbs}
                        onChange={e => setCustomFoodCarbs(e.target.value)}
                        className="w-full px-2 py-1.5 rounded-lg border border-[var(--sep)] bg-[var(--surface-2)] text-xs font-mono text-center font-bold focus:outline-none focus:border-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-blue-500 block mb-1">چربی (گرم):</label>
                      <input
                        type="number"
                        value={customFoodFat}
                        onChange={e => setCustomFoodFat(e.target.value)}
                        className="w-full px-2 py-1.5 rounded-lg border border-[var(--sep)] bg-[var(--surface-2)] text-xs font-mono text-center font-bold focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>

                  {/* Preparation Note */}
                  <div>
                    <label className="text-[11px] font-bold text-[var(--label-2)] block mb-1">دستور پخت یا توضیح مربی:</label>
                    <input
                      type="text"
                      value={customFoodPrepNote}
                      onChange={e => setCustomFoodPrepNote(e.target.value)}
                      placeholder="مثلاً: بدون روغن، گریل شود، همراه لیموترش تازه"
                      className="w-full px-3 py-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  {/* Save to Coach Library Checkbox */}
                  <label className="flex items-center gap-2 p-2 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] cursor-pointer text-[11px]">
                    <input
                      type="checkbox"
                      checked={saveToCoachLibrary}
                      onChange={e => setSaveToCoachLibrary(e.target.checked)}
                      className="accent-emerald-600 rounded cursor-pointer"
                    />
                    <span className="font-bold text-[var(--label)]">
                      ذخیره در کتابخانه غذاهای من (⭐ غذاهای شخصی برای مراجعات بعدی)
                    </span>
                  </label>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--sep)]">
                  <button
                    type="button"
                    onClick={() => setIsCustomFoodModalOpen(false)}
                    className="px-3.5 py-1.5 rounded-xl border border-[var(--sep)] text-[var(--label-2)] text-xs font-bold cursor-pointer"
                  >
                    انصراف
                  </button>
                  <button
                    type="button"
                    onClick={handleAddCustomFood}
                    className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black shadow-xs cursor-pointer"
                  >
                    افزودن غذا به وعده
                  </button>
                </div>
              </motion.div>
            </div>
          )
        })()}
      </AnimatePresence>

      {/* 6. Copy Day Modal */}
      <AnimatePresence>
        {isCopyDayModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs select-text">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-[var(--surface)] border border-[var(--sep)] shadow-2xl rounded-3xl p-5 w-full max-w-md space-y-3.5 text-start font-sans"
            >
              <div className="flex items-center justify-between border-b border-[var(--sep)] pb-2.5">
                <h3 className="text-sm font-black text-[var(--label)] m-0">
                  کپی وعده‌های روز {WEEK_DAYS_FA[activeDayIdx]?.name}
                </h3>
                <button
                  type="button"
                  onClick={() => setIsCopyDayModalOpen(false)}
                  className="p-1 rounded-xl text-[var(--label-3)] hover:text-[var(--label)]"
                >
                  ✕
                </button>
              </div>

              <p className="text-xs text-[var(--label-3)] m-0">
                روزهایی را که مایلید تمام وعده‌ها، ماکروها و یادداشت‌های روز {WEEK_DAYS_FA[activeDayIdx]?.name} در آن‌ها کپی شود، انتخاب کنید:
              </p>

              <div className="grid grid-cols-2 gap-2 text-xs">
                {WEEK_DAYS_FA.filter(d => d.idx !== activeDayIdx).map(day => {
                  const isChecked = copyTargetDays.includes(day.idx)
                  return (
                    <button
                      key={day.idx}
                      type="button"
                      onClick={() => {
                        if (isChecked) {
                          setCopyTargetDays(copyTargetDays.filter(i => i !== day.idx))
                        } else {
                          setCopyTargetDays([...copyTargetDays, day.idx])
                        }
                      }}
                      className={`p-2.5 rounded-xl border text-start cursor-pointer transition-all flex items-center justify-between ${
                        isChecked
                          ? 'bg-blue-500/15 border-blue-500 text-blue-900 dark:text-blue-200 font-bold'
                          : 'bg-[var(--surface-2)] border-[var(--sep)] text-[var(--label-2)]'
                      }`}
                    >
                      <span>روز {day.name}</span>
                      <span>{isChecked ? '✓' : '+'}</span>
                    </button>
                  )
                })}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-[var(--sep)]">
                <button
                  type="button"
                  onClick={() => {
                    const allOther = WEEK_DAYS_FA.filter(d => d.idx !== activeDayIdx).map(d => d.idx)
                    setCopyTargetDays(allOther)
                  }}
                  className="text-xs text-blue-600 dark:text-blue-400 font-bold hover:underline cursor-pointer"
                >
                  انتخاب تمام روزها
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsCopyDayModalOpen(false)}
                    className="px-3.5 py-1.5 rounded-xl border border-[var(--sep)] text-[var(--label-2)] text-xs font-bold"
                  >
                    انصراف
                  </button>
                  <button
                    type="button"
                    disabled={!copyTargetDays.length}
                    onClick={handleExecuteCopyDay}
                    className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white text-xs font-black shadow-xs cursor-pointer"
                  >
                    کپی برنامه به روزهای انتخاب‌شده
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 7. Sports Diet Presets Modal */}
      <SportsDietPresetsModal
        isOpen={isPresetsModalOpen}
        onClose={() => setIsPresetsModalOpen(false)}
        onApplyPreset={handleApplySportsPreset}
        coachName={selectedTrainee?.coachName || 'مربی فیتنس'}
      />

      {/* 8. Smart Food Macro Substitutes Modal */}
      <FoodSubstitutesModal
        isOpen={isSubstitutesModalOpen}
        onClose={() => setIsSubstitutesModalOpen(false)}
        sourceFood={substituteTargetItem}
        onApplySubstitute={handleApplySubstitute}
        onAppendNote={handleAppendNoteToFood}
      />

      {/* 9. Smart Auto-Balance Meal Modal */}
      <AutoBalanceMealModal
        isOpen={isAutoBalanceModalOpen}
        onClose={() => setIsAutoBalanceModalOpen(false)}
        initialTargetProtein={Math.round((Number(proteinInput) || 160) / 4)}
        initialTargetKcal={Math.round((Number(caloriesInput) || 2400) / 4)}
        mealTitle={MEAL_CATEGORIES.find(m => m.key === autoBalanceTargetMealKey)?.label || 'وعده'}
        onAddItems={handleAddAutoBalancedItems}
      />

      {/* 10. Smart Copy Meal Modal */}
      <CopyMealModal
        isOpen={isCopyMealModalOpen}
        onClose={() => setIsCopyMealModalOpen(false)}
        sourceMealKey={copyMealSourceKey}
        sourceMealLabel={MEAL_CATEGORIES.find(m => m.key === copyMealSourceKey)?.label || 'این وعده'}
        sourceDayIdx={activeDayIdx}
        onCopyMeal={handleExecuteCopyMeal}
      />
    </div>
  )
}
