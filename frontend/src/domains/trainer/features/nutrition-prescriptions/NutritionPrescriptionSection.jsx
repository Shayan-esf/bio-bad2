import { useState, useMemo } from 'react'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import Icon from '../../../../components/ui/Icon.jsx'
import { DEFAULT_DIET_PLAN, WEEK_DAYS_FA } from '../../../../lib/diet/diet-service.js'
import { FOOD_DATABASE } from '../../../../domains/calories/calorie-dataset.js'
import { motion, AnimatePresence } from 'framer-motion'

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
  const [activeDayIdx, setActiveDayIdx] = useState(0)
  const [dietPlan, setDietPlan] = useState(selectedTrainee?.dietPlan || DEFAULT_DIET_PLAN)

  // Targets state with buffer strings to avoid input jumping to 0 during editing
  const [caloriesInput, setCaloriesInput] = useState(
    String(selectedTrainee?.nutrition?.targetCalories || 2600)
  )
  const [proteinInput, setProteinInput] = useState(
    String(selectedTrainee?.nutrition?.proteinGrams || 165)
  )
  const [carbsInput, setCarbsInput] = useState(
    String(selectedTrainee?.nutrition?.carbsGrams || 275)
  )
  const [fatsInput, setFatsInput] = useState(
    String(selectedTrainee?.nutrition?.fatsGrams || 65)
  )
  const [waterInput, setWaterInput] = useState(
    String(selectedTrainee?.nutrition?.waterTargetLiters || 3)
  )

  // Supplements list
  const [supplements, setSupplements] = useState(
    selectedTrainee?.nutrition?.supplements || [
      { name: 'پروتئین وی ایزوله (Whey Isolate)', dosage: '۱ اسکوپ (۳۰ گرم)', timing: 'بلافاصله بعد از تمرین' },
      { name: 'کراتین مونوهیدرات', dosage: '۵ گرم', timing: 'همراه با کربوهیدرات ساده بعد از تمرین' },
      { name: 'مولتی‌ویتامین و امگا ۳', dosage: '۱ عدد', timing: 'همراه با وعده صبحانه' },
    ]
  )

  // Calorie-First Assistant Preset Selector
  const [selectedMacroPreset, setSelectedMacroPreset] = useState('hypertrophy')

  // Metabolic Calculator State
  const [showCalculator, setShowCalculator] = useState(false)
  const [calcFormula, setCalcFormula] = useState('mifflin')
  const [calcWeight, setCalcWeight] = useState(selectedTrainee?.weightKg || 80)
  const [calcHeight, setCalcHeight] = useState(selectedTrainee?.heightCm || 178)
  const [calcAge, setCalcAge] = useState(selectedTrainee?.age || 30)
  const [calcGender, setCalcGender] = useState(selectedTrainee?.gender || 'male')
  const [calcLbm, setCalcLbm] = useState(selectedTrainee?.lbmKg || 65)
  const [calcActivity, setCalcActivity] = useState('moderate')
  const [calcGoal, setCalcGoal] = useState('surplus_lean')

  // Supplement Add Form State
  const [newSupName, setNewSupName] = useState('')
  const [newSupDosage, setNewSupDosage] = useState('')
  const [newSupTiming, setNewSupTiming] = useState('')
  const [isAddingSupplement, setIsAddingSupplement] = useState(false)

  // Food Database Drawer State
  const [isFoodPickerOpen, setIsFoodPickerOpen] = useState(false)
  const [targetMealKey, setTargetMealKey] = useState('lunch')
  const [foodSearchQuery, setFoodSearchQuery] = useState('')
  const [selectedFoodCategory, setSelectedFoodCategory] = useState('all')
  const [selectedFoodItem, setSelectedFoodItem] = useState(null)
  const [portionAmount, setPortionAmount] = useState('100') // grams or units

  // BMR & TDEE Calculations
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

    const pGrams = Math.round(calcWeight * 2.1)
    const fGrams = Math.round(calcWeight * 0.85)
    const remainingKcal = targetKcal - (pGrams * 4 + fGrams * 9)
    const cGrams = Math.max(50, Math.round(remainingKcal / 4))

    const trainingCarbs = Math.round(cGrams * 1.25)
    const trainingFats = Math.max(35, Math.round(fGrams * 0.85))
    const trainingKcal = pGrams * 4 + trainingCarbs * 4 + trainingFats * 9

    const restCarbs = Math.max(40, Math.round(cGrams * 0.75))
    const restFats = Math.round(fGrams * 1.15)
    const restKcal = pGrams * 4 + restCarbs * 4 + restFats * 9

    return {
      bmr,
      tdee,
      targetKcal,
      pGrams,
      cGrams,
      fGrams,
      cycling: {
        training: { kcal: trainingKcal, p: pGrams, c: trainingCarbs, f: trainingFats },
        rest: { kcal: restKcal, p: pGrams, c: restCarbs, f: restFats },
      },
    }
  }, [calcWeight, calcHeight, calcAge, calcGender, calcLbm, calcFormula, calcActivity, calcGoal])

  // Sync to Parent Store
  const notifyParent = (kcal, p, c, f, w, sups, updatedPlan) => {
    const payload = {
      targetCalories: Number(kcal) || 0,
      proteinGrams: Number(p) || 0,
      carbsGrams: Number(c) || 0,
      fatsGrams: Number(f) || 0,
      waterTargetLiters: Number(w) || 0,
      supplements: sups || supplements,
    }
    onUpdateNutrition?.(payload, updatedPlan || dietPlan)
  }

  // Calorie-First Assistant: Distribute Macros Based on Target Calories & Chosen Preset
  const handleAutoDistributeMacros = () => {
    const totalKcal = Number(caloriesInput) || 2400
    const preset = MACRO_SPLIT_PRESETS.find(p => p.id === selectedMacroPreset) || MACRO_SPLIT_PRESETS[0]

    // 1g Protein = 4 kcal, 1g Carb = 4 kcal, 1g Fat = 9 kcal
    const pKcal = totalKcal * (preset.pPct / 100)
    const cKcal = totalKcal * (preset.cPct / 100)
    const fKcal = totalKcal * (preset.fPct / 100)

    const pGrams = Math.round(pKcal / 4)
    const cGrams = Math.round(cKcal / 4)
    const fGrams = Math.round(fKcal / 9)

    setProteinInput(String(pGrams))
    setCarbsInput(String(cGrams))
    setFatsInput(String(fGrams))

    notifyParent(caloriesInput, pGrams, cGrams, fGrams, waterInput, supplements, dietPlan)
  }

  // Handle direct field edits without snapping to 0
  const handleCaloriesChange = val => {
    setCaloriesInput(val)
    notifyParent(val, proteinInput, carbsInput, fatsInput, waterInput, supplements, dietPlan)
  }

  const handleProteinChange = val => {
    setProteinInput(val)
    notifyParent(caloriesInput, val, carbsInput, fatsInput, waterInput, supplements, dietPlan)
  }

  const handleCarbsChange = val => {
    setCarbsInput(val)
    notifyParent(caloriesInput, proteinInput, val, fatsInput, waterInput, supplements, dietPlan)
  }

  const handleFatsChange = val => {
    setFatsInput(val)
    notifyParent(caloriesInput, proteinInput, carbsInput, val, waterInput, supplements, dietPlan)
  }

  const handleWaterChange = val => {
    setWaterInput(val)
    notifyParent(caloriesInput, proteinInput, carbsInput, fatsInput, val, supplements, dietPlan)
  }

  // Filter Food Database for Food Picker
  const filteredFoods = useMemo(() => {
    return FOOD_DATABASE.filter(food => {
      if (selectedFoodCategory !== 'all' && food.category !== selectedFoodCategory) {
        return false
      }
      if (foodSearchQuery.trim()) {
        const q = foodSearchQuery.trim().toLowerCase()
        const matchFa = food.nameFa?.toLowerCase().includes(q)
        const matchEn = food.nameEn?.toLowerCase().includes(q)
        const matchCat = food.categoryFa?.toLowerCase().includes(q)
        if (!matchFa && !matchEn && !matchCat) return false
      }
      return true
    })
  }, [foodSearchQuery, selectedFoodCategory])

  // Food categories extracted from database
  const foodCategories = useMemo(() => {
    const map = new Map()
    FOOD_DATABASE.forEach(f => {
      if (f.category && f.categoryFa) {
        map.set(f.category, f.categoryFa)
      }
    })
    return Array.from(map.entries()).map(([id, label]) => ({ id, label }))
  }, [])

  // Open Food Picker for a specific meal
  const handleOpenFoodPicker = mealKey => {
    setTargetMealKey(mealKey)
    setSelectedFoodItem(null)
    setPortionAmount('100')
    setFoodSearchQuery('')
    setIsFoodPickerOpen(true)
  }

  // Add selected food item to the active meal in current day
  const handleAddFoodToMeal = () => {
    if (!selectedFoodItem) return

    const factor = (Number(portionAmount) || 100) / 100
    const foodKcal = Math.round((selectedFoodItem.kcalPer100g || 150) * factor)
    const foodProtein = Math.round((selectedFoodItem.proteinPer100g || 10) * factor * 10) / 10
    const foodCarbs = Math.round((selectedFoodItem.carbsPer100g || 15) * factor * 10) / 10
    const foodFat = Math.round((selectedFoodItem.fatPer100g || 5) * factor * 10) / 10

    const newItem = {
      id: `food_${Date.now()}`,
      name: selectedFoodItem.nameFa,
      amount: `${toPersianDigits(portionAmount)} گرم`,
      kcal: foodKcal,
      p: foodProtein,
      c: foodCarbs,
      f: foodFat,
      icon: selectedFoodItem.icon || '🍲',
    }

    const currentDays = [...(dietPlan?.weeklyDays || DEFAULT_DIET_PLAN.weeklyDays)]
    const day = { ...(currentDays[activeDayIdx] || currentDays[0]) }
    const meals = { ...(day.meals || {}) }
    const currentMealItems = [...(meals[targetMealKey] || [])]

    currentMealItems.push(newItem)
    meals[targetMealKey] = currentMealItems
    day.meals = meals

    // Recalculate day target calories
    let dayKcal = 0
    Object.values(meals).forEach(arr => {
      if (Array.isArray(arr)) {
        arr.forEach(it => {
          dayKcal += Number(it.kcal) || 0
        })
      }
    })
    day.targetKcal = dayKcal
    currentDays[activeDayIdx] = day

    const updatedPlan = { ...dietPlan, weeklyDays: currentDays }
    setDietPlan(updatedPlan)
    setIsFoodPickerOpen(false)

    notifyParent(caloriesInput, proteinInput, carbsInput, fatsInput, waterInput, supplements, updatedPlan)
  }

  // Remove a food item from a meal
  const handleRemoveFoodFromMeal = (mealKey, itemIdx) => {
    const currentDays = [...(dietPlan?.weeklyDays || DEFAULT_DIET_PLAN.weeklyDays)]
    const day = { ...(currentDays[activeDayIdx] || currentDays[0]) }
    const meals = { ...(day.meals || {}) }
    const currentMealItems = [...(meals[mealKey] || [])]

    currentMealItems.splice(itemIdx, 1)
    meals[mealKey] = currentMealItems
    day.meals = meals

    let dayKcal = 0
    Object.values(meals).forEach(arr => {
      if (Array.isArray(arr)) {
        arr.forEach(it => {
          dayKcal += Number(it.kcal) || 0
        })
      }
    })
    day.targetKcal = dayKcal
    currentDays[activeDayIdx] = day

    const updatedPlan = { ...dietPlan, weeklyDays: currentDays }
    setDietPlan(updatedPlan)

    notifyParent(caloriesInput, proteinInput, carbsInput, fatsInput, waterInput, supplements, updatedPlan)
  }

  // Add Supplement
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
    notifyParent(caloriesInput, proteinInput, carbsInput, fatsInput, waterInput, updatedSups, dietPlan)
  }

  // Remove Supplement
  const handleRemoveSupplement = idx => {
    const updatedSups = supplements.filter((_, i) => i !== idx)
    setSupplements(updatedSups)
    notifyParent(caloriesInput, proteinInput, carbsInput, fatsInput, waterInput, updatedSups, dietPlan)
  }

  const currentDayData = dietPlan?.weeklyDays?.[activeDayIdx] || dietPlan?.weeklyDays?.[0] || {}

  return (
    <div className="space-y-3.5 sm:space-y-4.5 font-sans text-start select-text">
      {/* 1. Header Card with Live Action Buttons */}
      <div className="p-3.5 sm:p-5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs space-y-3 sm:space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2.5 sm:gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <Icon name="apple" size={17} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-xs sm:text-base font-black text-[var(--label)] m-0 truncate">
                  تجویز رژیم غذایی، کالری و بانک تغذیه شاگرد
                </h2>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 shrink-0">
                  متصل به بانک غذا
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-[var(--label-3)] m-0 mt-0.5 truncate">
                دستیار هوشمند محاسبه کالری‌اولیه، توزیع درشت‌مغذی‌ها و تنظیم وعده‌ها
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setShowCalculator(v => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-purple-500/10 text-purple-700 dark:text-purple-300 border border-purple-500/25 hover:bg-purple-500/20 cursor-pointer transition-colors"
            >
              <Icon name="scale" size={13} />
              <span>{showCalculator ? 'بستن ماشین‌حساب BMR' : 'ماشین‌حساب متابولیک BMR / TDEE'}</span>
            </button>

            <button
              type="button"
              onClick={() => onSendPlan?.({
                targetCalories: Number(caloriesInput) || 2600,
                proteinGrams: Number(proteinInput) || 165,
                carbsGrams: Number(carbsInput) || 275,
                fatsGrams: Number(fatsInput) || 65,
                waterTargetLiters: Number(waterInput) || 3,
                supplements,
              }, dietPlan)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 sm:py-2 rounded-xl text-xs font-black bg-emerald-600 hover:bg-emerald-500 text-white shadow-xs cursor-pointer transition-all active:scale-95"
            >
              <Icon name="send" size={13} />
              <span>ارسال و همگام‌سازی با شاگرد</span>
            </button>
          </div>
        </div>

        {/* Metabolic Calculator Collapsible Drawer */}
        {showCalculator && (
          <div className="p-3.5 sm:p-4 rounded-2xl bg-purple-500/10 border border-purple-500/25 space-y-3 text-xs">
            <div className="flex items-center justify-between border-b border-purple-500/20 pb-2.5 flex-wrap gap-2">
              <div className="font-extrabold text-purple-800 dark:text-purple-300 flex items-center gap-1.5">
                <Icon name="activity" size={15} />
                <span>فرمول متابولیک علمی (Mifflin-St Jeor & Katch-McArdle)</span>
              </div>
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

            {/* Inputs Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2">
              <div>
                <label className="text-[10.5px] font-bold text-[var(--label-2)] block mb-1">وزن شاگرد (kg):</label>
                <input
                  type="number"
                  value={calcWeight}
                  onChange={e => setCalcWeight(Number(e.target.value) || 75)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] font-mono font-bold text-[var(--label)] text-center text-xs"
                />
              </div>

              <div>
                <label className="text-[10.5px] font-bold text-[var(--label-2)] block mb-1">قد شاگرد (cm):</label>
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
                  onChange={e => setCalcAge(Number(e.target.value) || 30)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] font-mono font-bold text-[var(--label)] text-center text-xs"
                />
              </div>

              <div>
                <label className="text-[10.5px] font-bold text-[var(--label-2)] block mb-1">جنسیت:</label>
                <select
                  value={calcGender}
                  onChange={e => setCalcGender(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] font-bold text-[var(--label)] text-xs"
                >
                  <option value="male">آقا (مرد)</option>
                  <option value="female">خانم (زن)</option>
                </select>
              </div>

              <div>
                <label className="text-[10.5px] font-bold text-[var(--label-2)] block mb-1">فعالیت روزانه:</label>
                <select
                  value={calcActivity}
                  onChange={e => setCalcActivity(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] font-bold text-[var(--label)] text-xs truncate"
                >
                  {ACTIVITY_LEVELS.map(a => (
                    <option key={a.id} value={a.id}>
                      {a.name.split('(')[0].trim()}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10.5px] font-bold text-[var(--label-2)] block mb-1">هدف دوره:</label>
                <select
                  value={calcGoal}
                  onChange={e => setCalcGoal(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] font-bold text-[var(--label)] text-xs truncate"
                >
                  {CALORIE_GOALS.map(g => (
                    <option key={g.id} value={g.id}>
                      {g.name.split('(')[0].trim()}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Metabolic Results Strip */}
            <div className="p-3 rounded-xl bg-[var(--surface)] border border-[var(--sep)] flex items-center justify-between flex-wrap gap-2 text-xs">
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
                    dietPlan
                  )
                }}
                className="px-3.5 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-black text-xs cursor-pointer shadow-2xs"
              >
                اعمال این کالری به عنوان تارگت
              </button>
            </div>
          </div>
        )}

        {/* 2. Calorie-First Assistant Strip (دستیار هوشمند توزیع درشت‌مغذی‌ها بر پایه کالری) */}
        <div className="p-3 sm:p-4 rounded-xl bg-gradient-to-r from-blue-500/10 via-[var(--surface-2)] to-emerald-500/10 border border-blue-500/20 space-y-2.5">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-1.5 font-black text-xs text-[var(--label)]">
              <Icon name="sparkles" size={14} className="text-amber-500" />
              <span>دستیار هوشمند کالری‌محور مربی:</span>
            </div>
            <span className="text-[10.5px] text-[var(--label-3)]">
              ابتدا کالری را تعیین کنید؛ سپس درشت‌مغذی‌ها به صورت خودکار محاسبه می‌شوند.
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
              <span>توزیع خودکار ماکروها بر اساس کالری</span>
            </button>
          </div>
        </div>

        {/* 3. 4-Grid Macro Inputs with Fluid String Buffers */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
          {/* Target Calories */}
          <div className="p-3 sm:p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-center space-y-1">
            <div className="text-[11px] font-bold text-[var(--label-3)]">کالری روزانه</div>
            <div className="flex items-center justify-center gap-1">
              <input
                type="text"
                inputMode="numeric"
                value={caloriesInput}
                onChange={e => handleCaloriesChange(e.target.value)}
                placeholder="2400"
                className="w-24 text-center font-black font-mono text-base sm:text-lg py-0.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-[var(--label)] focus:outline-none focus:border-emerald-500"
              />
              <span className="text-[10px] text-[var(--label-3)]">kcal</span>
            </div>
            <div className="text-[9.5px] text-[var(--label-3)]">کل انرژی دریافتی</div>
          </div>

          {/* Protein */}
          <div className="p-3 sm:p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-center space-y-1">
            <div className="text-[11px] font-bold text-rose-500">پروتئین هدف</div>
            <div className="flex items-center justify-center gap-1">
              <input
                type="text"
                inputMode="numeric"
                value={proteinInput}
                onChange={e => handleProteinChange(e.target.value)}
                placeholder="160"
                className="w-20 text-center font-black font-mono text-base sm:text-lg py-0.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-rose-500 focus:outline-none focus:border-rose-500"
              />
              <span className="text-[10px] text-[var(--label-3)]">گرم</span>
            </div>
            <div className="text-[9.5px] text-[var(--label-3)]">
              {toPersianDigits((Number(proteinInput) || 0) * 4)} kcal (٪{caloriesInput ? toPersianDigits(Math.round((((Number(proteinInput) || 0) * 4) / (Number(caloriesInput) || 1)) * 100)) : 0})
            </div>
          </div>

          {/* Carbs */}
          <div className="p-3 sm:p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-center space-y-1">
            <div className="text-[11px] font-bold text-amber-500">کربوهیدرات</div>
            <div className="flex items-center justify-center gap-1">
              <input
                type="text"
                inputMode="numeric"
                value={carbsInput}
                onChange={e => handleCarbsChange(e.target.value)}
                placeholder="250"
                className="w-20 text-center font-black font-mono text-base sm:text-lg py-0.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-amber-500 focus:outline-none focus:border-amber-500"
              />
              <span className="text-[10px] text-[var(--label-3)]">گرم</span>
            </div>
            <div className="text-[9.5px] text-[var(--label-3)]">
              {toPersianDigits((Number(carbsInput) || 0) * 4)} kcal (٪{caloriesInput ? toPersianDigits(Math.round((((Number(carbsInput) || 0) * 4) / (Number(caloriesInput) || 1)) * 100)) : 0})
            </div>
          </div>

          {/* Fats */}
          <div className="p-3 sm:p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-center space-y-1">
            <div className="text-[11px] font-bold text-blue-500">چربی‌های سالم</div>
            <div className="flex items-center justify-center gap-1">
              <input
                type="text"
                inputMode="numeric"
                value={fatsInput}
                onChange={e => handleFatsChange(e.target.value)}
                placeholder="60"
                className="w-20 text-center font-black font-mono text-base sm:text-lg py-0.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-blue-500 focus:outline-none focus:border-blue-500"
              />
              <span className="text-[10px] text-[var(--label-3)]">گرم</span>
            </div>
            <div className="text-[9.5px] text-[var(--label-3)]">
              {toPersianDigits((Number(fatsInput) || 0) * 9)} kcal (٪{caloriesInput ? toPersianDigits(Math.round((((Number(fatsInput) || 0) * 9) / (Number(caloriesInput) || 1)) * 100)) : 0})
            </div>
          </div>
        </div>

        {/* Water Intake Strip */}
        <div className="p-2.5 sm:p-3 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-between text-xs text-blue-700 dark:text-blue-300">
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
          <span className="text-[10px] opacity-80 hidden sm:inline">
            اتصال خودکار به دایره پیشرفت آب اپلیکیشن شاگرد
          </span>
        </div>
      </div>

      {/* 2. 7-Day Meal Plan Inspection & Daily Schedule (متصل به بانک غذا) */}
      <div className="p-3.5 sm:p-5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs space-y-3.5">
        <div className="flex items-center justify-between border-b border-[var(--sep)] pb-2.5 flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <Icon name="calendar" size={16} className="text-emerald-500" />
            <h3 className="text-xs sm:text-sm font-black text-[var(--label)] m-0">
              برنامه هفتگی وعده‌های غذایی (Weekly Meals)
            </h3>
          </div>
          <span className="text-[11px] text-[var(--label-3)]">
            عنوان دوره: <b className="text-[var(--label)]">{dietPlan?.title || 'رژیم افزایش حجم'}</b>
          </span>
        </div>

        {/* Week Days Navigation Bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {WEEK_DAYS_FA.map(day => (
            <button
              key={day.idx}
              type="button"
              onClick={() => setActiveDayIdx(day.idx)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                activeDayIdx === day.idx
                  ? 'bg-emerald-600 text-white shadow-2xs'
                  : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)]'
              }`}
            >
              {day.name}
            </button>
          ))}
        </div>

        {/* Active Day Overview Bar */}
        <div className="flex items-center justify-between flex-wrap gap-2 bg-[var(--surface-2)] p-2.5 sm:p-3 rounded-xl border border-[var(--sep)] text-xs">
          <div>
            <span className="font-extrabold text-[var(--label)]">
              {currentDayData.dayName || WEEK_DAYS_FA[activeDayIdx]?.name}:
            </span>{' '}
            <span className="text-[var(--label-2)] text-[11px]">
              {currentDayData.coachNotes || 'رعایت زمان‌بندی وعده‌ها و دریافت پروتئین کافی'}
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 font-mono font-bold text-[11px]">
            <span className="text-emerald-600 dark:text-emerald-400">
              {toPersianDigits(currentDayData.targetKcal || caloriesInput)} kcal
            </span>
          </div>
        </div>

        {/* Meals Grid (Breakfast, Lunch, Dinner, Snack) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          {MEAL_CATEGORIES.map(mCategory => {
            const items = currentDayData.meals?.[mCategory.key] || []
            const mealTotalKcal = items.reduce((acc, it) => acc + (Number(it.kcal) || 0), 0)

            return (
              <div
                key={mCategory.key}
                className="p-3 sm:p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-2 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between border-b border-[var(--sep)] pb-2 mb-2">
                    <div className="flex items-center gap-1.5">
                      <Icon name={mCategory.icon} size={14} className={mCategory.color} />
                      <span className="font-extrabold text-[var(--label)]">{mCategory.label}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      {mealTotalKcal > 0 && (
                        <span className="font-mono text-[10.5px] font-bold text-emerald-600 dark:text-emerald-400">
                          {toPersianDigits(mealTotalKcal)} kcal
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => handleOpenFoodPicker(mCategory.key)}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25 text-[10.5px] font-bold cursor-pointer transition-colors"
                      >
                        <Icon name="plus" size={11} />
                        <span>+ افزودن غذا</span>
                      </button>
                    </div>
                  </div>

                  {/* Food Items List */}
                  {items.length > 0 ? (
                    <div className="space-y-1.5">
                      {items.map((item, idx) => (
                        <div
                          key={item.id || idx}
                          className="flex items-center justify-between text-[11px] p-2 rounded-lg bg-[var(--surface)] border border-[var(--sep)] group"
                        >
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span>{item.icon || '🍲'}</span>
                            <div className="min-w-0">
                              <span className="font-bold text-[var(--label)] truncate block">
                                {item.name}
                              </span>
                              <span className="text-[9.5px] text-[var(--label-3)] font-mono">
                                ({item.amount})
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <span className="font-mono text-[10.5px] font-bold text-emerald-600 dark:text-emerald-400">
                              {toPersianDigits(item.kcal)} kcal
                            </span>
                            <button
                              type="button"
                              onClick={() => handleRemoveFoodFromMeal(mCategory.key, idx)}
                              className="text-[var(--label-3)] hover:text-rose-500 p-0.5 cursor-pointer transition-colors opacity-70 group-hover:opacity-100"
                              title="حذف این آیتم"
                            >
                              <Icon name="trash" size={11} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-[11px] text-[var(--label-3)] py-3 text-center">
                      هنوز غذایی به این وعده اضافه نشده است.
                    </div>
                  )}
                </div>

                <div className="pt-2 border-t border-[var(--sep)] flex justify-end">
                  <button
                    type="button"
                    onClick={() => handleOpenFoodPicker(mCategory.key)}
                    className="text-[10.5px] font-bold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                  >
                    جستجو در بانک غذاهای ایرانی...
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* 3. Supplement Prescription Schedule */}
      <div className="p-3.5 sm:p-5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs space-y-3">
        <div className="flex items-center justify-between border-b border-[var(--sep)] pb-2.5 flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <Icon name="activity" size={16} className="text-amber-500" />
            <h3 className="text-xs sm:text-sm font-black text-[var(--label)] m-0">
              جدول زمان‌بندی و تجویز مکمل‌های ورزشی
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setIsAddingSupplement(v => !v)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-[var(--surface-2)] text-[var(--label)] border border-[var(--sep)] hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer transition-colors"
          >
            <Icon name={isAddingSupplement ? 'xmark' : 'plus'} size={13} />
            <span>{isAddingSupplement ? 'انصراف' : 'افزودن مکمل'}</span>
          </button>
        </div>

        {/* Add Supplement Form */}
        {isAddingSupplement && (
          <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 space-y-2.5 text-xs">
            <div className="font-bold text-amber-700 dark:text-amber-400">افزودن مکمل جدید به نسخه شاگرد:</div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="text"
                placeholder="نام مکمل (مثلاً کراتین، گلوتامین)"
                value={newSupName}
                onChange={e => setNewSupName(e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-[var(--label)] focus:outline-none text-xs"
              />
              <input
                type="text"
                placeholder="دوز مصرفی (مثلاً ۵ گرم یا ۱ اسکوپ)"
                value={newSupDosage}
                onChange={e => setNewSupDosage(e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-[var(--label)] focus:outline-none text-xs"
              />
              <input
                type="text"
                placeholder="زمان مصرف (مثلاً ناشتا یا بعد تمرین)"
                value={newSupTiming}
                onChange={e => setNewSupTiming(e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-[var(--label)] focus:outline-none text-xs"
              />
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleAddSupplement}
                className="px-4 py-1.5 rounded-xl bg-amber-600 text-white font-black cursor-pointer shadow-2xs hover:bg-amber-500 text-xs"
              >
                ثبت مکمل
              </button>
            </div>
          </div>
        )}

        {/* Supplements List */}
        <div className="space-y-2">
          {supplements.map((sup, idx) => (
            <div
              key={idx}
              className="p-2.5 sm:p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] flex items-center justify-between text-xs"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-6 h-6 rounded-lg bg-amber-500/15 text-amber-600 flex items-center justify-center font-bold text-[11px] shrink-0">
                  {toPersianDigits(idx + 1)}
                </div>
                <div className="min-w-0">
                  <div className="font-extrabold text-[var(--label)] truncate">{sup.name}</div>
                  <div className="text-[10px] text-[var(--label-3)] mt-0.5 font-mono truncate">
                    دوز: {sup.dosage} • زمان مصرف: {sup.timing}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleRemoveSupplement(idx)}
                className="p-1 rounded-lg text-rose-500 hover:bg-rose-500/10 cursor-pointer transition-colors shrink-0"
                title="حذف مکمل"
              >
                <Icon name="trash" size={13} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Food Database Search & Picker Modal (متصل به بانک غذای ایرانی) */}
      <AnimatePresence>
        {isFoodPickerOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs select-text">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-[var(--surface)] border border-[var(--sep)] shadow-2xl rounded-2xl p-4 sm:p-5 w-full max-w-lg max-h-[90vh] overflow-y-auto space-y-3.5 text-start"
            >
              <div className="flex items-center justify-between border-b border-[var(--sep)] pb-2.5">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-600 flex items-center justify-center">
                    <Icon name="apple" size={16} />
                  </div>
                  <div>
                    <h3 className="text-xs sm:text-sm font-black text-[var(--label)] m-0">
                      بانک غذاهای ایرانی و بین‌المللی
                    </h3>
                    <p className="text-[10.5px] text-[var(--label-3)] m-0">
                      افزودن به وعده «{MEAL_CATEGORIES.find(m => m.key === targetMealKey)?.label}»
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
                    placeholder="جستجوی غذا (مثلاً: فیله مرغ، کباب، برنج کته، تخم‌مرغ)..."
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
              </div>

              {/* Food Items Selection List */}
              <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                {filteredFoods.slice(0, 30).map(food => {
                  const isSelected = selectedFoodItem?.id === food.id
                  return (
                    <div
                      key={food.id}
                      onClick={() => setSelectedFoodItem(food)}
                      className={`p-2.5 rounded-xl border cursor-pointer transition-all flex items-center justify-between text-xs ${
                        isSelected
                          ? 'bg-emerald-500/10 border-emerald-500 text-[var(--label)] font-bold'
                          : 'bg-[var(--surface-2)] border-[var(--sep)] text-[var(--label-2)] hover:border-emerald-500/40'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-base shrink-0">{food.icon || '🍲'}</span>
                        <div className="min-w-0">
                          <div className="font-extrabold text-[var(--label)] truncate">
                            {food.nameFa}
                          </div>
                          <div className="text-[10px] text-[var(--label-3)] truncate">
                            {food.categoryFa}
                          </div>
                        </div>
                      </div>

                      <div className="text-end shrink-0 font-mono text-[10.5px]">
                        <div className="font-bold text-emerald-600 dark:text-emerald-400">
                          {toPersianDigits(food.kcalPer100g)} kcal
                        </div>
                        <div className="text-[9.5px] text-[var(--label-3)]">
                          P:{toPersianDigits(food.proteinPer100g)} C:{toPersianDigits(food.carbsPer100g)} F:{toPersianDigits(food.fatPer100g)}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* Portion Amount & Confirm */}
              {selectedFoodItem && (
                <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-emerald-500/30 space-y-2.5 pt-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[var(--label)]">
                      انتخاب شده: {selectedFoodItem.nameFa}
                    </span>
                    <span className="font-mono text-emerald-600 font-bold">
                      {toPersianDigits(
                        Math.round(
                          (selectedFoodItem.kcalPer100g * (Number(portionAmount) || 100)) / 100
                        )
                      )}{' '}
                      kcal
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <label className="text-[11px] font-bold text-[var(--label-2)] shrink-0">
                      مقدار / وزن (گرم):
                    </label>
                    <input
                      type="number"
                      min="10"
                      max="1500"
                      value={portionAmount}
                      onChange={e => setPortionAmount(e.target.value)}
                      className="flex-1 px-3 py-1.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-xs font-mono font-bold text-center"
                    />
                    <div className="flex gap-1">
                      {['50', '100', '150', '200'].map(val => (
                        <button
                          key={val}
                          type="button"
                          onClick={() => setPortionAmount(val)}
                          className="px-2 py-1 rounded bg-[var(--surface)] border border-[var(--sep)] text-[10px] font-mono cursor-pointer"
                        >
                          {val}g
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Modal Footer */}
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--sep)]">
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
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
