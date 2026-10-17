import { useState, useMemo } from 'react'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import Icon from '../../../../components/ui/Icon.jsx'
import { DEFAULT_DIET_PLAN, WEEK_DAYS_FA } from '../../../../lib/diet/diet-service.js'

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
    // Katch-McArdle: 370 + (21.6 * LBM)
    return Math.round(370 + 21.6 * lbmKg)
  }

  // Mifflin-St Jeor Formula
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

export default function NutritionPrescriptionSection({
  selectedTrainee,
  onSendPlan,
  onUpdateNutrition,
}) {
  const [activeDayIdx, setActiveDayIdx] = useState(0)
  const [dietPlan, setDietPlan] = useState(selectedTrainee?.dietPlan || DEFAULT_DIET_PLAN)
  const [nutritionValues, setNutritionValues] = useState({
    targetCalories: selectedTrainee?.nutrition?.targetCalories || 2600,
    proteinGrams: selectedTrainee?.nutrition?.proteinGrams || 165,
    carbsGrams: selectedTrainee?.nutrition?.carbsGrams || 275,
    fatsGrams: selectedTrainee?.nutrition?.fatsGrams || 65,
    waterTargetLiters: selectedTrainee?.nutrition?.waterTargetLiters || 3,
    supplements: selectedTrainee?.nutrition?.supplements || [
      { name: 'پروتئین وی ایزوله (Whey Isolate)', dosage: '۱ اسکوپ (۳۰ گرم)', timing: 'بلافاصله بعد از تمرین' },
      { name: 'کراتین مونوهیدرات', dosage: '۵ گرم', timing: 'همراه با کربوهیدرات ساده بعد از تمرین' },
      { name: 'مولتی‌ویتامین و امگا ۳', dosage: '۱ عدد', timing: 'همراه با وعده صبحانه' },
    ],
  })

  // Metabolic Calculator State
  const [showCalculator, setShowCalculator] = useState(false)
  const [calcFormula, setCalcFormula] = useState('mifflin') // 'mifflin' | 'katch'
  const [calcWeight, setCalcWeight] = useState(selectedTrainee?.weightKg || 80)
  const [calcHeight, setCalcHeight] = useState(selectedTrainee?.heightCm || 178)
  const [calcAge, setCalcAge] = useState(selectedTrainee?.age || 30)
  const [calcGender, setCalcGender] = useState(selectedTrainee?.gender || 'male')
  const [calcLbm, setCalcLbm] = useState(selectedTrainee?.lbmKg || 65)
  const [calcActivity, setCalcActivity] = useState('moderate')
  const [calcGoal, setCalcGoal] = useState('surplus_lean')

  // Supplement state
  const [newSupName, setNewSupName] = useState('')
  const [newSupDosage, setNewSupDosage] = useState('')
  const [newSupTiming, setNewSupTiming] = useState('')
  const [isAddingSupplement, setIsAddingSupplement] = useState(false)

  // Carb cycling mode: 'normal' | 'training' (high carb) | 'rest' (low carb)
  const [carbCycleView, setCarbCycleView] = useState('training')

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

    // Macros computation based on bodyweight: 2g/kg protein, 0.8g/kg fat, remainder carbs
    const pGrams = Math.round(calcWeight * 2.1)
    const fGrams = Math.round(calcWeight * 0.85)
    const remainingKcal = targetKcal - (pGrams * 4 + fGrams * 9)
    const cGrams = Math.max(50, Math.round(remainingKcal / 4))

    // Carb Cycling Variations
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

  const handleApplyCalculatedMacros = (type = 'baseline') => {
    let targetKcal = metabolicResults.targetKcal
    let p = metabolicResults.pGrams
    let c = metabolicResults.cGrams
    let f = metabolicResults.fGrams

    if (type === 'training') {
      targetKcal = metabolicResults.cycling.training.kcal
      c = metabolicResults.cycling.training.c
      f = metabolicResults.cycling.training.f
    } else if (type === 'rest') {
      targetKcal = metabolicResults.cycling.rest.kcal
      c = metabolicResults.cycling.rest.c
      f = metabolicResults.cycling.rest.f
    }

    const updated = {
      ...nutritionValues,
      targetCalories: targetKcal,
      proteinGrams: p,
      carbsGrams: c,
      fatsGrams: f,
    }
    setNutritionValues(updated)
    onUpdateNutrition?.(updated, dietPlan)
  }

  const currentDayData = dietPlan?.weeklyDays?.[activeDayIdx] || dietPlan?.weeklyDays?.[0] || {}

  const handleFieldChange = (field, val) => {
    const updated = { ...nutritionValues, [field]: Number(val) || 0 }
    setNutritionValues(updated)
    onUpdateNutrition?.(updated, dietPlan)
  }

  const handleAddSupplement = () => {
    if (!newSupName.trim()) return
    const updatedSups = [
      ...nutritionValues.supplements,
      {
        name: newSupName.trim(),
        dosage: newSupDosage.trim() || '۱ وعده',
        timing: newSupTiming.trim() || 'روزانه',
      },
    ]
    const updated = { ...nutritionValues, supplements: updatedSups }
    setNutritionValues(updated)
    setNewSupName('')
    setNewSupDosage('')
    setNewSupTiming('')
    setIsAddingSupplement(false)
    onUpdateNutrition?.(updated, dietPlan)
  }

  const handleRemoveSupplement = idx => {
    const updatedSups = nutritionValues.supplements.filter((_, i) => i !== idx)
    const updated = { ...nutritionValues, supplements: updatedSups }
    setNutritionValues(updated)
    onUpdateNutrition?.(updated, dietPlan)
  }

  const handleApplyDefaultMealPlan = () => {
    setDietPlan(DEFAULT_DIET_PLAN)
    const updated = {
      ...nutritionValues,
      targetCalories: 2650,
      proteinGrams: 175,
      carbsGrams: 285,
      fatsGrams: 65,
    }
    setNutritionValues(updated)
    onUpdateNutrition?.(updated, DEFAULT_DIET_PLAN)
  }

  return (
    <div className="space-y-4 font-sans text-start">
      {/* 1. Target Calories & Macros Card */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Icon name="apple" size={17} />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-extrabold text-[var(--label)] m-0">
                تجویز رژیم غذایی، کالری و اهداف درشت‌مغذی‌ها
              </h2>
              <p className="text-xs text-[var(--label-3)] m-0 mt-0.5">
                تنظیم تارگت‌های تغذیه‌ای متصل به کالری‌شمار، ماشین‌حساب BMR/TDEE و چرخه کربوهیدرات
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
              <span>{showCalculator ? 'بستن ماشین‌حساب متابولیک' : 'ماشین‌حساب متابولیک BMR / TDEE'}</span>
            </button>

            <button
              type="button"
              onClick={handleApplyDefaultMealPlan}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-[var(--surface-2)] text-[var(--label)] border border-[var(--sep)] hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer transition-colors"
            >
              <Icon name="sparkles" size={13} className="text-emerald-500" />
              <span>الگوی آماده هایپرتروفی</span>
            </button>

            <button
              type="button"
              onClick={() => onSendPlan?.(nutritionValues, dietPlan)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-black bg-emerald-600 hover:bg-emerald-500 text-white shadow-xs cursor-pointer transition-colors"
            >
              <Icon name="send" size={13} />
              <span>ارسال و همگام‌سازی با شاگرد</span>
            </button>
          </div>
        </div>

        {/* Metabolic Calculator Collapsible Drawer */}
        {showCalculator && (
          <div className="p-4 rounded-2xl bg-purple-500/10 border border-purple-500/25 space-y-3.5 text-xs">
            <div className="flex items-center justify-between border-b border-purple-500/20 pb-2.5 flex-wrap gap-2">
              <div className="font-extrabold text-purple-800 dark:text-purple-300 flex items-center gap-1.5">
                <Icon name="activity" size={15} />
                <span>ماشین‌حساب متابولیک علمی (Mifflin-St Jeor & Katch-McArdle)</span>
              </div>
              <div className="flex items-center gap-1 bg-[var(--surface)] p-1 rounded-xl border border-[var(--sep)] text-[11px] font-bold">
                <button
                  type="button"
                  onClick={() => setCalcFormula('mifflin')}
                  className={`px-2.5 py-1 rounded-lg cursor-pointer transition-all ${
                    calcFormula === 'mifflin' ? 'bg-purple-600 text-white' : 'text-[var(--label-2)]'
                  }`}
                >
                  Mifflin-St Jeor (عمومی)
                </button>
                <button
                  type="button"
                  onClick={() => setCalcFormula('katch')}
                  className={`px-2.5 py-1 rounded-lg cursor-pointer transition-all ${
                    calcFormula === 'katch' ? 'bg-purple-600 text-white' : 'text-[var(--label-2)]'
                  }`}
                >
                  Katch-McArdle (بر پایه LBM کالیپر)
                </button>
              </div>
            </div>

            {/* Inputs Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
              <div>
                <label className="text-[10.5px] font-bold text-[var(--label-2)] block mb-1">وزن شاگرد (kg):</label>
                <input
                  type="number"
                  value={calcWeight}
                  onChange={e => setCalcWeight(Number(e.target.value) || 75)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] font-mono font-bold text-[var(--label)] text-center"
                />
              </div>

              <div>
                <label className="text-[10.5px] font-bold text-[var(--label-2)] block mb-1">قد شاگرد (cm):</label>
                <input
                  type="number"
                  value={calcHeight}
                  onChange={e => setCalcHeight(Number(e.target.value) || 178)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] font-mono font-bold text-[var(--label)] text-center"
                />
              </div>

              <div>
                <label className="text-[10.5px] font-bold text-[var(--label-2)] block mb-1">سن شاگرد:</label>
                <input
                  type="number"
                  value={calcAge}
                  onChange={e => setCalcAge(Number(e.target.value) || 30)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] font-mono font-bold text-[var(--label)] text-center"
                />
              </div>

              <div>
                <label className="text-[10.5px] font-bold text-[var(--label-2)] block mb-1">جنسیت:</label>
                <select
                  value={calcGender}
                  onChange={e => setCalcGender(e.target.value)}
                  className="w-full px-2 py-1.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] font-bold text-[var(--label)] text-center cursor-pointer"
                >
                  <option value="male">مرد</option>
                  <option value="female">زن</option>
                </select>
              </div>

              {calcFormula === 'katch' && (
                <div>
                  <label className="text-[10.5px] font-bold text-purple-700 dark:text-purple-300 block mb-1">توده عضلانی (LBM kg):</label>
                  <input
                    type="number"
                    value={calcLbm}
                    onChange={e => setCalcLbm(Number(e.target.value) || 60)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-purple-400 bg-[var(--surface)] font-mono font-bold text-purple-700 dark:text-purple-300 text-center"
                  />
                </div>
              )}

              <div className="col-span-2">
                <label className="text-[10.5px] font-bold text-[var(--label-2)] block mb-1">میزان فعالیت فیزیکی:</label>
                <select
                  value={calcActivity}
                  onChange={e => setCalcActivity(e.target.value)}
                  className="w-full px-2 py-1.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] font-bold text-[var(--label)] text-xs cursor-pointer"
                >
                  {ACTIVITY_LEVELS.map(act => (
                    <option key={act.id} value={act.id}>
                      {act.name} (ضریب {act.mult})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Goal Selector & Results Strip */}
            <div className="p-3 rounded-xl bg-[var(--surface)] border border-[var(--sep)] space-y-2.5">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className="font-bold text-[var(--label)]">هدف دوره و تنظیم مازاد/کسری کالری:</span>
                <select
                  value={calcGoal}
                  onChange={e => setCalcGoal(e.target.value)}
                  className="px-2.5 py-1 rounded-lg border border-[var(--sep)] bg-[var(--surface-2)] font-bold text-purple-700 dark:text-purple-300 text-xs cursor-pointer"
                >
                  {CALORIE_GOALS.map(goal => (
                    <option key={goal.id} value={goal.id}>
                      {goal.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center pt-1 border-t border-[var(--sep)]">
                <div>
                  <div className="text-[10px] text-[var(--label-3)]">متابولیسم پایه (BMR)</div>
                  <div className="font-mono font-black text-sm text-[var(--label)] mt-0.5">
                    {toPersianDigits(metabolicResults.bmr)} kcal
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-[var(--label-3)]">کالری نگهداری (TDEE)</div>
                  <div className="font-mono font-black text-sm text-[var(--label)] mt-0.5">
                    {toPersianDigits(metabolicResults.tdee)} kcal
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">کالری هدف دوره</div>
                  <div className="font-mono font-black text-sm text-emerald-600 dark:text-emerald-400 mt-0.5">
                    {toPersianDigits(metabolicResults.targetKcal)} kcal
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-[var(--label-3)]">درشت‌مغذی پیشنهادی</div>
                  <div className="font-mono text-[11px] font-bold text-[var(--label-2)] mt-0.5">
                    P:{toPersianDigits(metabolicResults.pGrams)} C:{toPersianDigits(metabolicResults.cGrams)} F:{toPersianDigits(metabolicResults.fGrams)}
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={() => handleApplyCalculatedMacros('baseline')}
                  className="px-3.5 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-black text-xs cursor-pointer shadow-2xs"
                >
                  اعمال این ارقام بر اهداف شاگرد
                </button>
              </div>
            </div>

            {/* Carb Cycling Strip */}
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 space-y-2">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-1.5 font-bold text-amber-800 dark:text-amber-300">
                  <Icon name="zap" size={14} />
                  <span>چرخه هوشمند کربوهیدرات (Carb Cycling Engine)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleApplyCalculatedMacros('training')}
                    className="px-2.5 py-1 rounded-lg bg-amber-600 text-white font-bold text-[10.5px] cursor-pointer hover:bg-amber-500"
                  >
                    اعمال روز تمرینی (High Carb)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleApplyCalculatedMacros('rest')}
                    className="px-2.5 py-1 rounded-lg bg-blue-600 text-white font-bold text-[10.5px] cursor-pointer hover:bg-blue-500"
                  >
                    اعمال روز استراحت (Low Carb)
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                <div className="p-2 rounded-lg bg-[var(--surface)] border border-[var(--sep)] flex items-center justify-between">
                  <span className="font-bold text-amber-600 dark:text-amber-400">روز تمرینی سنگین (High Carb):</span>
                  <span className="font-mono font-bold">
                    {toPersianDigits(metabolicResults.cycling.training.kcal)} kcal • C: {toPersianDigits(metabolicResults.cycling.training.c)}g • F: {toPersianDigits(metabolicResults.cycling.training.f)}g
                  </span>
                </div>
                <div className="p-2 rounded-lg bg-[var(--surface)] border border-[var(--sep)] flex items-center justify-between">
                  <span className="font-bold text-blue-600 dark:text-blue-400">روز ریکاوری و استراحت (Low Carb):</span>
                  <span className="font-mono font-bold">
                    {toPersianDigits(metabolicResults.cycling.rest.kcal)} kcal • C: {toPersianDigits(metabolicResults.cycling.rest.c)}g • F: {toPersianDigits(metabolicResults.cycling.rest.f)}g
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Macros 4-Grid with Live Editing Inputs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-center space-y-1">
            <div className="text-[11px] font-bold text-[var(--label-3)]">کالری روزانه</div>
            <div className="flex items-center justify-center gap-1">
              <input
                type="number"
                value={nutritionValues.targetCalories}
                onChange={e => handleFieldChange('targetCalories', e.target.value)}
                className="w-24 text-center font-black font-mono text-lg py-0.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-[var(--label)] focus:outline-none focus:border-emerald-500"
              />
              <span className="text-[10px] text-[var(--label-3)]">kcal</span>
            </div>
            <div className="text-[10px] text-[var(--label-3)]">انرژی پایه + فعالیت</div>
          </div>

          <div className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-center space-y-1">
            <div className="text-[11px] font-bold text-rose-500">پروتئین هدف</div>
            <div className="flex items-center justify-center gap-1">
              <input
                type="number"
                value={nutritionValues.proteinGrams}
                onChange={e => handleFieldChange('proteinGrams', e.target.value)}
                className="w-20 text-center font-black font-mono text-lg py-0.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-rose-500 focus:outline-none focus:border-rose-500"
              />
              <span className="text-[10px] text-[var(--label-3)]">گرم</span>
            </div>
            <div className="text-[10px] text-[var(--label-3)]">۲ گرم به ازای وزن بدن</div>
          </div>

          <div className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-center space-y-1">
            <div className="text-[11px] font-bold text-amber-500">کربوهیدرات</div>
            <div className="flex items-center justify-center gap-1">
              <input
                type="number"
                value={nutritionValues.carbsGrams}
                onChange={e => handleFieldChange('carbsGrams', e.target.value)}
                className="w-20 text-center font-black font-mono text-lg py-0.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-amber-500 focus:outline-none focus:border-amber-500"
              />
              <span className="text-[10px] text-[var(--label-3)]">گرم</span>
            </div>
            <div className="text-[10px] text-[var(--label-3)]">تأمین گلیکوژن عضلانی</div>
          </div>

          <div className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-center space-y-1">
            <div className="text-[11px] font-bold text-blue-500">چربی‌های سالم</div>
            <div className="flex items-center justify-center gap-1">
              <input
                type="number"
                value={nutritionValues.fatsGrams}
                onChange={e => handleFieldChange('fatsGrams', e.target.value)}
                className="w-20 text-center font-black font-mono text-lg py-0.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-blue-500 focus:outline-none focus:border-blue-500"
              />
              <span className="text-[10px] text-[var(--label-3)]">گرم</span>
            </div>
            <div className="text-[10px] text-[var(--label-3)]">تنظیم بالانس هورمونی</div>
          </div>
        </div>

        {/* Water Intake Strip */}
        <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-between text-xs text-blue-700 dark:text-blue-300">
          <div className="flex items-center gap-2">
            <Icon name="droplet" size={15} className="text-blue-500" />
            <span className="font-bold">هدف هیدراتاسیون روزانه:</span>
            <input
              type="number"
              step="0.5"
              value={nutritionValues.waterTargetLiters}
              onChange={e => handleFieldChange('waterTargetLiters', e.target.value)}
              className="w-16 text-center font-black font-mono text-xs py-0.5 rounded-md border border-blue-400/40 bg-[var(--surface)] text-blue-600 focus:outline-none"
            />
            <span className="font-mono">لیتر</span>
          </div>
          <span className="text-[10.5px] opacity-80 hidden sm:inline">
            اتصال خودکار به دایره پیشرفت آب اپلیکیشن شاگرد
          </span>
        </div>
      </div>

      {/* 2. 7-Day Meal Plan Inspection & Daily Schedule */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--sep)] pb-3 flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <Icon name="calendar" size={16} className="text-emerald-500" />
            <h3 className="text-sm font-extrabold text-[var(--label)] m-0">
              برنامه وعده‌های غذایی ۷ روز هفته (Weekly Meal Plan)
            </h3>
          </div>
          <span className="text-xs text-[var(--label-3)]">
            عنوان دوره: <b className="text-[var(--label)]">{dietPlan?.title || 'رژیم افزایش حجم'}</b>
          </span>
        </div>

        {/* Week Days Navigation Bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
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

        {/* Active Day Meals Overview */}
        <div className="space-y-3 pt-1">
          <div className="flex items-center justify-between flex-wrap gap-2 bg-[var(--surface-2)] p-3 rounded-xl border border-[var(--sep)] text-xs">
            <div>
              <span className="font-extrabold text-[var(--label)]">
                {currentDayData.dayName || WEEK_DAYS_FA[activeDayIdx]?.name}:
              </span>{' '}
              <span className="text-[var(--label-2)]">{currentDayData.coachNotes || 'رعایت زمان‌بندی وعده‌ها و دریافت پروتئین کافی'}</span>
            </div>
            <div className="flex items-center gap-3 font-mono font-bold text-[11px]">
              <span className="text-emerald-600 dark:text-emerald-400">{toPersianDigits(currentDayData.targetKcal || nutritionValues.targetCalories)} kcal</span>
              <span className="text-rose-500">P: {toPersianDigits(currentDayData.proteinGrams || nutritionValues.proteinGrams)}g</span>
              <span className="text-amber-500">C: {toPersianDigits(currentDayData.carbsGrams || nutritionValues.carbsGrams)}g</span>
              <span className="text-blue-500">F: {toPersianDigits(currentDayData.fatGrams || nutritionValues.fatsGrams)}g</span>
            </div>
          </div>

          {/* Meals Grid (Breakfast, Lunch, Dinner, Snack) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {[
              { key: 'breakfast', label: 'صبحانه', icon: 'sun', color: 'text-amber-500' },
              { key: 'lunch', label: 'ناهار', icon: 'activity', color: 'text-emerald-500' },
              { key: 'dinner', label: 'شام', icon: 'moon', color: 'text-blue-500' },
              { key: 'snack', label: 'میان‌وعده و قبل/بعد تمرین', icon: 'sparkles', color: 'text-purple-500' },
            ].map(mCategory => {
              const items = currentDayData.meals?.[mCategory.key] || []
              return (
                <div key={mCategory.key} className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-2">
                  <div className="flex items-center justify-between border-b border-[var(--sep)] pb-1.5">
                    <div className="flex items-center gap-1.5">
                      <Icon name={mCategory.icon} size={14} className={mCategory.color} />
                      <span className="font-extrabold text-[var(--label)]">{mCategory.label}</span>
                    </div>
                    <span className="text-[10px] text-[var(--label-3)]">{toPersianDigits(items.length)} آیتم</span>
                  </div>

                  {items.length > 0 ? (
                    <div className="space-y-1.5">
                      {items.map((item, idx) => (
                        <div key={item.id || idx} className="flex items-center justify-between text-[11.5px] p-1.5 rounded-lg bg-[var(--surface)] border border-[var(--sep)]">
                          <div>
                            <span className="font-bold text-[var(--label)]">{item.name}</span>
                            <span className="text-[10px] text-[var(--label-3)] mr-1.5 font-mono">({toPersianDigits(item.amount)})</span>
                          </div>
                          <span className="font-mono text-[10.5px] font-bold text-emerald-600 dark:text-emerald-400">
                            {toPersianDigits(item.kcal)} kcal
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-[11px] text-[var(--label-3)] py-2 text-center">
                      آیتمی برای این وعده تنظیم نشده است.
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* 3. Supplement Prescription Schedule */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs space-y-3.5">
        <div className="flex items-center justify-between border-b border-[var(--sep)] pb-3 flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <Icon name="activity" size={16} className="text-amber-500" />
            <h3 className="text-sm font-extrabold text-[var(--label)] m-0">
              جدول زمان‌بندی و تجویز مکمل‌های ورزشی
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setIsAddingSupplement(v => !v)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-[var(--surface-2)] text-[var(--label)] border border-[var(--sep)] hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer transition-colors"
          >
            <Icon name={isAddingSupplement ? 'x' : 'plus'} size={13} />
            <span>{isAddingSupplement ? 'انصراف' : 'افزودن مکمل'}</span>
          </button>
        </div>

        {/* Add Supplement Form */}
        {isAddingSupplement && (
          <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 space-y-3 text-xs">
            <div className="font-bold text-amber-700 dark:text-amber-400">افزودن مکمل جدید به نسخه شاگرد:</div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="text"
                placeholder="نام مکمل (مثلاً کراتین، گلوتامین)"
                value={newSupName}
                onChange={e => setNewSupName(e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-[var(--label)] focus:outline-none"
              />
              <input
                type="text"
                placeholder="دوز مصرفی (مثلاً ۵ گرم یا ۱ اسکوپ)"
                value={newSupDosage}
                onChange={e => setNewSupDosage(e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-[var(--label)] focus:outline-none"
              />
              <input
                type="text"
                placeholder="زمان مصرف (مثلاً ناشتا یا بعد تمرین)"
                value={newSupTiming}
                onChange={e => setNewSupTiming(e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-[var(--label)] focus:outline-none"
              />
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleAddSupplement}
                className="px-4 py-1.5 rounded-xl bg-amber-600 text-white font-black cursor-pointer shadow-2xs hover:bg-amber-500"
              >
                ثبت مکمل
              </button>
            </div>
          </div>
        )}

        {/* Supplements List */}
        <div className="space-y-2">
          {nutritionValues.supplements.map((sup, idx) => (
            <div
              key={idx}
              className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] flex items-center justify-between text-xs"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-amber-500/15 text-amber-600 flex items-center justify-center font-bold">
                  {toPersianDigits(idx + 1)}
                </div>
                <div>
                  <div className="font-extrabold text-[var(--label)]">{sup.name}</div>
                  <div className="text-[10.5px] text-[var(--label-3)] mt-0.5 font-mono">
                    دوز: {sup.dosage} • زمان مصرف: {sup.timing}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleRemoveSupplement(idx)}
                className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10 cursor-pointer transition-colors"
                title="حذف مکمل"
              >
                <Icon name="trash" size={14} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
