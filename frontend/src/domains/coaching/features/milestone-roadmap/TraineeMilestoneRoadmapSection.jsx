import { useState, useMemo } from 'react'
import { toPersianDigits, formatPersianDateLong } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import { GOAL_TYPES, WEEKLY_PACE_OPTIONS } from '../../../goals/lib/goals-model.js'

const TRAINING_PHASES = [
  { id: 'hypertrophy', label: 'هایپرتروفی و حجم عضلانی (Hypertrophy)', rpe: 8.0, desc: 'افزایش سطح مقطع عضلانی با ست‌های ۸ تا ۱۲ تکرار' },
  { id: 'strength', label: 'قدرت بیشینه و توان (Max Strength)', rpe: 8.5, desc: 'توسعه سازگاری عصبی-عضلانی با وزنه‌های ۸۵٪+ ۱RM' },
  { id: 'cutting', label: 'کات عضلانی و چگالی (Cutting / Density)', rpe: 8.5, desc: 'حفظ توده عضلانی با کنترل زمان استراحت و RIR پایین' },
  { id: 'endurance', label: 'استقامت عضلانی و تناسب (Endurance)', rpe: 7.5, desc: 'افزایش ظرفیت کاری و میتوکندری با تکرارهای ۱۵+' },
  { id: 'contest_prep', label: 'آماده‌سازی مسابقات / فرم قله (Peak Week)', rpe: 9.0, desc: 'تفکیک حداکثری و تنظیم آب و الکترولیت‌ها' },
]

const MUSCLE_GROUPS = [
  'کل بدن (Full Body)',
  'سینه (Chest)',
  'زیربغل و عضلات پشت (Back / Lats)',
  'سرشانه و دلتوئید (Shoulders)',
  'چهارسر ران (Quads)',
  'همسترینگ و سرینی (Glutes & Hamstrings)',
  'بازوها (Arms / Biceps & Triceps)',
  'عضلات مرکزی و شکم (Core & Abs)',
]

const NOT_LOGGED = 'ثبت نشده'

function num(value) {
  const n = Number(value)
  return Number.isFinite(n) && n > 0 ? n : null
}

export default function TraineeMilestoneRoadmapSection({
  selectedTrainee,
  onSaveRoadmap,
}) {
  const biometrics = selectedTrainee?.biometrics || {}
  const currentWeight = num(biometrics.weightKg ?? selectedTrainee?.weightKg)
  const currentBfp = num(biometrics.bodyFatPct ?? selectedTrainee?.bodyFatPct)
  const currentHeightCm = num(biometrics.heightCm ?? selectedTrainee?.heightCm)
  const currentAge = num(selectedTrainee?.age)

  // Tab Dimension Navigation inside Goal Hub
  const [activeDimension, setActiveDimension] = useState('body') // 'body' | 'nutrition' | 'training' | 'lifestyle' | 'milestones'

  // 1. Dimension: Body & Weight Goals
  const [goalType, setGoalType] = useState(
    selectedTrainee?.goals?.goalType || selectedTrainee?.goalType || 'fat_loss'
  )
  const [targetWeight, setTargetWeight] = useState(() =>
    Number(selectedTrainee?.goals?.targetWeight || selectedTrainee?.goalTargetWeight) ||
      (currentWeight == null ? '' : currentWeight > 75 ? currentWeight - 5 : currentWeight + 4)
  )
  const [weeklyRate, setWeeklyRate] = useState(
    Number(selectedTrainee?.goals?.weeklyRate || selectedTrainee?.weeklyRate) || 0.5
  )
  const [targetBfp, setTargetBfp] = useState(() =>
    Number(selectedTrainee?.goals?.targetBfp || selectedTrainee?.targetBfp) ||
      (currentBfp == null ? '' : currentBfp > 15 ? 12 : currentBfp - 2)
  )

  const targetWeightNum = num(targetWeight)
  const diffKg = currentWeight == null || targetWeightNum == null ? null : Math.abs(currentWeight - targetWeightNum)
  const isLoss = currentWeight == null || targetWeightNum == null ? null : currentWeight > targetWeightNum
  const estimatedWeeks = diffKg == null ? null : Math.max(1, Math.ceil(diffKg / (weeklyRate || 0.5)))

  // 2. Dimension: Nutrition & Calories Goals
  const initialNutrition = selectedTrainee?.nutrition || {}
  const [targetCalories, setTargetCalories] = useState(
    Number(selectedTrainee?.goals?.nutrition?.targetCalories || initialNutrition.targetCalories) || 2400
  )
  const [proteinGrams, setProteinGrams] = useState(
    Number(selectedTrainee?.goals?.nutrition?.proteinGrams || initialNutrition.proteinGrams) || 160
  )
  const [carbsGrams, setCarbsGrams] = useState(
    Number(selectedTrainee?.goals?.nutrition?.carbsGrams || initialNutrition.carbsGrams) || 240
  )
  const [fatsGrams, setFatsGrams] = useState(
    Number(selectedTrainee?.goals?.nutrition?.fatsGrams || initialNutrition.fatsGrams) || 60
  )
  const [waterTargetLiters, setWaterTargetLiters] = useState(
    Number(selectedTrainee?.goals?.nutrition?.waterTargetLiters || initialNutrition.waterTargetLiters) || 3.0
  )

  // 3. Dimension: Training & Performance Goals
  const initialWorkoutGoals = selectedTrainee?.goals?.workout || {}
  const [workoutDaysPerWeek, setWorkoutDaysPerWeek] = useState(
    Number(initialWorkoutGoals.workoutDaysPerWeek) || 4
  )
  const [trainingPhase, setTrainingPhase] = useState(
    initialWorkoutGoals.trainingPhase || 'hypertrophy'
  )
  const [targetRpe, setTargetRpe] = useState(
    Number(initialWorkoutGoals.targetRpe) || 8.0
  )
  const [priorityMuscle, setPriorityMuscle] = useState(
    initialWorkoutGoals.priorityMuscle || 'سینه (Chest)'
  )
  const [benchPressTarget, setBenchPressTarget] = useState(
    Number(initialWorkoutGoals.target1RM?.benchPress) || 100
  )
  const [squatTarget, setSquatTarget] = useState(
    Number(initialWorkoutGoals.target1RM?.squat) || 130
  )
  const [deadliftTarget, setDeadliftTarget] = useState(
    Number(initialWorkoutGoals.target1RM?.deadlift) || 150
  )

  // 4. Dimension: Lifestyle & Recovery Goals
  const initialLifestyle = selectedTrainee?.goals?.lifestyle || {}
  const [dailySleepHours, setDailySleepHours] = useState(
    Number(initialLifestyle.dailySleepHours) || 8.0
  )
  const [dailySteps, setDailySteps] = useState(
    Number(initialLifestyle.dailySteps) || 10000
  )
  const [weeklyCardioMinutes, setWeeklyCardioMinutes] = useState(
    Number(initialLifestyle.weeklyCardioMinutes) || 90
  )

  // Coach Note / Strategic Prescription
  const [coachNotes, setCoachNotes] = useState(
    selectedTrainee?.goals?.coachNotes || 'تمرکز روی اضافه بار تدریجی، انقباض قله و پروتکل آب‌رسانی'
  )

  // Auto-Calculate Nutrition based on Target Weight & Pace
  const [autoCalcNotice, setAutoCalcNotice] = useState('')
  const handleAutoCalculateNutrition = () => {
    const missing = [
      currentWeight == null && 'وزن کنونی',
      currentHeightCm == null && 'قد',
      currentAge == null && 'سن',
      targetWeightNum == null && 'وزن هدف',
    ].filter(Boolean)
    if (missing.length > 0) {
      setAutoCalcNotice(`برای محاسبه خودکار، ${missing.join(' و ')} این شاگرد باید ثبت شده باشد.`)
      return
    }
    setAutoCalcNotice('')
    // Basic BMR via Mifflin
    const bmr = 10 * currentWeight + 6.25 * currentHeightCm - 5 * currentAge + 5
    const tdee = Math.round(bmr * 1.5) // Moderate activity
    let cal = tdee

    if (goalType === 'fat_loss') {
      cal = Math.round(tdee - (weeklyRate === 0.25 ? 250 : weeklyRate === 0.5 ? 500 : 750))
    } else if (goalType === 'hypertrophy') {
      cal = Math.round(tdee + (weeklyRate === 0.25 ? 250 : 400))
    }

    const prot = Math.round(targetWeightNum * 2.2) // 2.2g per kg
    const fat = Math.round(targetWeightNum * 0.8) // 0.8g per kg
    const remainingCal = Math.max(200, cal - (prot * 4 + fat * 9))
    const carbs = Math.round(remainingCal / 4)

    setTargetCalories(cal)
    setProteinGrams(prot)
    setFatsGrams(fat)
    setCarbsGrams(carbs)
    setWaterTargetLiters(Math.round((currentWeight * 0.04) * 10) / 10)
  }

  // 5. Milestone Stages definition — a forward plan for the cycle, not recorded progress
  const stages = useMemo(() => {
    if (estimatedWeeks == null || isLoss == null) return []
    return [
      {
        id: 1,
        title: 'فاز ۱: تطبیق اولیه و تنظیم آب میان‌بافتی',
        weeks: `هفته ۱ الی ${toPersianDigits(Math.max(2, Math.floor(estimatedWeeks * 0.25)))}`,
        desc: isLoss
          ? 'تخلیه آب اضافی و گلیکوژن با اصلاح الگوی نمک و کربوهیدرات و آغاز تطبیق میتوکندریال'
          : 'بهبود اشتها و افزایش ذخایر داخل سلولی عضلانی با بارگیری هوشمند کربوهیدرات',
        badge: 'تطبیق ساختاری',
        color: 'border-[var(--sep)] bg-[var(--surface-3)] text-[var(--label-2)]',
      },
      {
        id: 2,
        title: isLoss ? 'فاز ۲: اکسیداسیون چربی و حفظ حجم عضلانی' : 'فاز ۲: هایپرتروفی فعال و پیشرفت بار مکانیکی',
        weeks: `هفته ${toPersianDigits(Math.max(3, Math.floor(estimatedWeeks * 0.25) + 1))} الی ${toPersianDigits(Math.floor(estimatedWeeks * 0.75))}`,
        desc: isLoss
          ? 'چربی‌سوزی پیشرونده با حفظ توان عضلانی از طریق ست‌های سنگین RIR 1-2 و پروتئین بالا'
          : 'اضافه بار تدریجی با افزایش وزنه‌ها در حرکات چندمفصلی پایه و دریافت مازاد کالری کنترل‌شده',
        badge: 'فاز پیشرونده اصلی',
        color: 'border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400',
      },
      {
        id: 3,
        title: 'فاز ۳: تثبیت متابولیک و نگهداری دستاوردها',
        weeks: `هفته ${toPersianDigits(Math.floor(estimatedWeeks * 0.75) + 1)} الی ${toPersianDigits(estimatedWeeks)}`,
        desc: 'تنظیم مجدد متابولیسم پایه (Reverse Dieting) جهت پیشگیری از بازگشت وزن و ماندگاری فرم بدنی',
        badge: 'تثبیت و اوج‌گیری',
        color: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
      },
    ]
  }, [estimatedWeeks, isLoss])

  const [milestonesChecklist, setMilestonesChecklist] = useState(
    selectedTrainee?.goals?.milestones || [
      { id: 'm1', label: 'تثبیت خواب شبانه حداقل ۷.۵ ساعت و پایبندی به آب‌رسانی', done: false },
      { id: 'm2', label: 'اجرای ۳ هفته متوالی برنامه تمرینی بدون غیبت', done: false },
      { id: 'm3', label: diffKg == null ? 'رسیدن به میانه مسیر' : `رسیدن به میانه مسیر (${toPersianDigits(Math.round(diffKg / 2))} کیلوگرم تغییر)`, done: false },
      { id: 'm4', label: 'ثبت رکورد جدید در حرکت اسکوات یا پرس سینه', done: false },
      { id: 'm5', label: targetWeightNum == null ? 'دستیابی به وزن و درصد چربی هدف' : `دستیابی به وزن نهایی ${toPersianDigits(targetWeightNum)}kg و درصد چربی ${toPersianDigits(targetBfp || '—')}٪`, done: false },
    ]
  )

  const toggleMilestone = id => {
    setMilestonesChecklist(prev =>
      prev.map(m => (m.id === id ? { ...m, done: !m.done } : m))
    )
  }

  const completedMilestones = milestonesChecklist.filter(m => m.done).length
  const progressPct = Math.round((completedMilestones / milestonesChecklist.length) * 100)

  // Primary Dispatcher: Bundles all dimensions and sends to onSaveRoadmap
  const handleSaveAndSyncAllGoals = () => {
    const payload = {
      // 1. Core Biometric
      targetWeight,
      weeklyRate,
      targetBfp,
      goalType,
      estimatedWeeks,

      // 2. Nutrition
      nutrition: {
        targetCalories: Number(targetCalories),
        proteinGrams: Number(proteinGrams),
        carbsGrams: Number(carbsGrams),
        fatsGrams: Number(fatsGrams),
        waterTargetLiters: Number(waterTargetLiters),
      },

      // 3. Workout & Performance
      workout: {
        workoutDaysPerWeek: Number(workoutDaysPerWeek),
        trainingPhase,
        targetRpe: Number(targetRpe),
        priorityMuscle,
        target1RM: {
          benchPress: Number(benchPressTarget),
          squat: Number(squatTarget),
          deadlift: Number(deadliftTarget),
        },
      },

      // 4. Lifestyle & Habits
      lifestyle: {
        dailySleepHours: Number(dailySleepHours),
        dailySteps: Number(dailySteps),
        weeklyCardioMinutes: Number(weeklyCardioMinutes),
      },

      // 5. Notes & Milestones
      coachNotes,
      milestones: milestonesChecklist,
      syncedAt: new Date().toISOString(),
    }

    onSaveRoadmap?.(payload)
  }

  return (
    <div className="dossier-section-wrap">
      {/* Top Header & Live Sync Banner */}
      <div className="coach-card space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--sep)] pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[var(--amber)]/15 text-[var(--amber)] border border-[var(--amber)]/30 flex items-center justify-center font-black shrink-0">
              <Icon name="flag" size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-sm sm:text-base font-black text-[var(--label)] m-0">
                  مرکز هدف‌گذاری جامع شاگرد: {selectedTrainee?.name}
                </h2>
                <span className="text-[10.5px] px-2 py-0.5 rounded-full bg-[var(--surface-3)] text-[var(--label-2)] font-bold border border-[var(--sep)]">
                  همگام با اپلیکیشن شاگرد
                </span>
              </div>
              <p className="text-[11px] text-[var(--label-3)] m-0 mt-0.5">
                تعیین دقیق اهداف وزن، کالری و ماکروها، رکوردهای تمرینی، خواب و مایل‌استون‌های دوره‌ای
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSaveAndSyncAllGoals}
            className="min-h-11 px-4 rounded-xl bg-[var(--label)] hover:opacity-90 text-[var(--surface)] text-xs font-black cursor-pointer transition-opacity flex items-center justify-center gap-2 self-stretch sm:self-auto"
          >
            <Icon name="repeat" size={15} />
            <span>ثبت و سینک اهداف با پروفایل شاگرد</span>
          </button>
        </div>

        {/* 5-Dimensional Tab Segmented Controller */}
        <div className="dossier-nav">
          <div className="dossier-rail" role="group" aria-label="ابعاد هدف">
            {[
              { id: 'body', label: 'وزن و ترکیب بدنی', icon: 'scale' },
              { id: 'nutrition', label: 'تغذیه، کالری و ماکروها', icon: 'apple' },
              { id: 'training', label: 'تمرین و رکوردهای ۱RM', icon: 'dumbbell' },
              { id: 'lifestyle', label: 'خواب، گام و ریکاوری', icon: 'heart' },
              { id: 'milestones', label: 'فازها و مایل‌استون‌ها', icon: 'flag' },
            ].map(tab => {
              const isActive = activeDimension === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveDimension(tab.id)}
                  aria-current={isActive ? 'true' : undefined}
                  className={`dossier-chip${isActive ? ' is-active' : ''}`}
                >
                  <Icon name={tab.icon} size={14} />
                  <span>{tab.label}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* TAB 1: BODY & WEIGHT COMPOSITION */}
        {activeDimension === 'body' && (
          <div className="space-y-3.5 animate-[fadeIn_0.15s_ease-out]">
            {/* Goal Types Selector */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-[var(--label-2)]">استراتژی و هدف کلان شاگرد:</label>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {GOAL_TYPES.map(g => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setGoalType(g.id)}
                    className={`p-2.5 rounded-xl border text-start cursor-pointer transition-all ${
                      goalType === g.id
                        ? 'bg-amber-500/15 border-amber-500 text-amber-500 font-bold shadow-2xs'
                        : 'bg-[var(--surface-2)] border-[var(--sep)] text-[var(--label-2)] hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-xs font-black">
                      <Icon name={g.icon} size={13} />
                      <span>{g.labelFa}</span>
                    </div>
                    <div className="text-[10px] opacity-75 mt-1 truncate">{g.descFa}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Inputs row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-1.5">
                <label className="block text-xs font-bold text-[var(--label-3)]">
                  وزن هدف نهایی (kg)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    step="0.5"
                    value={targetWeight}
                    onChange={e => setTargetWeight(Number(e.target.value))}
                    className="w-full min-h-11 px-3 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-base font-black text-[var(--label)] focus:outline-none focus:border-[var(--amber)]"
                  />
                  <span className="text-xs text-[var(--label-3)] font-bold">kg</span>
                </div>
                <span className="text-[10.5px] text-[var(--label-3)] block">
                  {currentWeight == null
                    ? `وزن کنونی: ${NOT_LOGGED}`
                    : diffKg == null
                    ? `وزن کنونی: ${toPersianDigits(currentWeight)}kg`
                    : `وزن کنونی: ${toPersianDigits(currentWeight)}kg (${isLoss ? 'کاهش' : 'افزایش'} ${toPersianDigits(diffKg)}kg)`}
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-1.5">
                <label className="block text-xs font-bold text-[var(--label-3)]">
                  آهنگ تغییر در هر هفته (kg/week)
                </label>
                <select
                  value={weeklyRate}
                  onChange={e => setWeeklyRate(Number(e.target.value))}
                  className="w-full min-h-11 px-3 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-base sm:text-xs font-black text-[var(--label)] focus:outline-none focus:border-[var(--amber)] cursor-pointer"
                >
                  <option value="0.25">۰.۲۵ کیلوگرم (آرام و پایدار)</option>
                  <option value="0.5">۰.۵ کیلوگرم (استاندارد فیزیولوژیک)</option>
                  <option value="0.75">۰.۷۵ کیلوگرم (پیشرفته و متمرکز)</option>
                  <option value="1.0">۱.۰ کیلوگرم (سریع و تهاجمی)</option>
                </select>
                <span className="text-[10.5px] text-[var(--label-3)] block">
                  {estimatedWeeks == null
                    ? 'برای تخمد مدت دوره، وزن کنونی و وزن هدف لازم است.'
                    : `مدت تخمینی دوره: ${toPersianDigits(estimatedWeeks)} هفته (${toPersianDigits(Math.round(estimatedWeeks / 4.3))} ماه)`}
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-1.5">
                <label className="block text-xs font-bold text-[var(--label-3)]">
                  درصد چربی هدف (BFP ٪)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    step="0.5"
                    value={targetBfp}
                    onChange={e => setTargetBfp(Number(e.target.value))}
                    className="w-full min-h-11 px-3 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-base font-black text-[var(--label)] focus:outline-none focus:border-[var(--amber)]"
                  />
                  <span className="text-xs text-[var(--label-3)] font-bold">٪</span>
                </div>
                <span className="text-[10.5px] text-[var(--label-3)] block">
                  درصد چربی فعلی: {currentBfp == null ? NOT_LOGGED : `${toPersianDigits(currentBfp)}٪`}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: NUTRITION, CALORIES & MACROS */}
        {activeDimension === 'nutrition' && (
          <div className="space-y-3.5 animate-[fadeIn_0.15s_ease-out]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl bg-[var(--amber)]/[0.08] border border-[var(--amber)]/25 text-xs text-[var(--label-2)]">
              <span className="flex items-center gap-1.5 font-bold">
                <Icon name="sparkles" size={14} className="text-[var(--amber)]" />
                <span>
                  محاسبه هوشمند بر پایه {targetWeightNum == null ? 'وزن هدف (ثبت‌نشده)' : `وزن هدف (${toPersianDigits(targetWeightNum)}kg)`} و آهنگ تغییر:
                </span>
              </span>
              <button
                type="button"
                onClick={handleAutoCalculateNutrition}
                className="shrink-0 min-h-11 px-3.5 rounded-lg bg-[var(--amber)] hover:brightness-105 text-[#20160a] font-black text-xs cursor-pointer transition-[filter]"
              >
                محاسبه خودکار مقادیر
              </button>
            </div>

            {autoCalcNotice && (
              <p className="text-[11px] text-[var(--amber)] m-0 font-bold">{autoCalcNotice}</p>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-1">
                <label className="block text-[11px] font-bold text-[var(--label-3)]">انرژی هدف (کالری)</label>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    value={targetCalories}
                    onChange={e => setTargetCalories(Number(e.target.value))}
                    className="w-full min-h-11 px-2 rounded-lg border border-[var(--sep)] bg-[var(--surface)] font-mono font-black text-base text-[var(--label)] focus:outline-none focus:border-[var(--amber)]"
                  />
                  <span className="text-[10.5px] text-[var(--label-3)]">kcal</span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-1">
                <label className="block text-[11px] font-bold text-[var(--label)]">پروتئین خالص</label>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    value={proteinGrams}
                    onChange={e => setProteinGrams(Number(e.target.value))}
                    className="w-full min-h-11 px-2 rounded-lg border border-[var(--sep)] bg-[var(--surface)] font-mono font-black text-base text-[var(--label)] focus:outline-none focus:border-[var(--amber)]"
                  />
                  <span className="text-[10.5px] text-[var(--label-3)]">g</span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-1">
                <label className="block text-[11px] font-bold text-[var(--amber)]">کربوهیدرات</label>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    value={carbsGrams}
                    onChange={e => setCarbsGrams(Number(e.target.value))}
                    className="w-full min-h-11 px-2 rounded-lg border border-[var(--sep)] bg-[var(--surface)] font-mono font-black text-base text-[var(--label)] focus:outline-none focus:border-[var(--amber)]"
                  />
                  <span className="text-[10.5px] text-[var(--label-3)]">g</span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-1">
                <label className="block text-[11px] font-bold text-[var(--label-2)]">چربی مفید</label>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    value={fatsGrams}
                    onChange={e => setFatsGrams(Number(e.target.value))}
                    className="w-full min-h-11 px-2 rounded-lg border border-[var(--sep)] bg-[var(--surface)] font-mono font-black text-base text-[var(--label)] focus:outline-none focus:border-[var(--amber)]"
                  />
                  <span className="text-[10.5px] text-[var(--label-3)]">g</span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-1">
                <label className="block text-[11px] font-bold text-[var(--label-2)]">هدف آب مصرفی</label>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    step="0.5"
                    value={waterTargetLiters}
                    onChange={e => setWaterTargetLiters(Number(e.target.value))}
                    className="w-full min-h-11 px-2 rounded-lg border border-[var(--sep)] bg-[var(--surface)] font-mono font-black text-base text-[var(--label)] focus:outline-none focus:border-[var(--amber)]"
                  />
                  <span className="text-[10.5px] text-[var(--label-3)]">لیتر</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: WORKOUT & PERFORMANCE 1RM */}
        {activeDimension === 'training' && (
          <div className="space-y-3.5 animate-[fadeIn_0.15s_ease-out]">
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-1">
                <label className="block text-[11px] font-bold text-[var(--label-3)]">جلسات تمرین در هفته</label>
                <select
                  value={workoutDaysPerWeek}
                  onChange={e => setWorkoutDaysPerWeek(Number(e.target.value))}
                  className="w-full min-h-11 px-2 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-base sm:text-xs font-bold text-[var(--label)] focus:outline-none focus:border-[var(--amber)] cursor-pointer"
                >
                  <option value="2">۲ جلسه در هفته</option>
                  <option value="3">۳ جلسه در هفته</option>
                  <option value="4">۴ جلسه در هفته (استاندارد)</option>
                  <option value="5">۵ جلسه در هفته (پیشرفته)</option>
                  <option value="6">۶ جلسه در هفته (حرفه‌ای)</option>
                </select>
              </div>

              <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-1">
                <label className="block text-[11px] font-bold text-[var(--label-3)]">فاز فیزیولوژیک تمرینی</label>
                <select
                  value={trainingPhase}
                  onChange={e => setTrainingPhase(e.target.value)}
                  className="w-full min-h-11 px-2 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-base sm:text-xs font-bold text-[var(--label)] focus:outline-none focus:border-[var(--amber)] cursor-pointer"
                >
                  {TRAINING_PHASES.map(ph => (
                    <option key={ph.id} value={ph.id}>{ph.label}</option>
                  ))}
                </select>
              </div>

              <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-1">
                <label className="block text-[11px] font-bold text-[var(--label-3)]">میانگین شدت هدف (RPE)</label>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    step="0.5"
                    value={targetRpe}
                    onChange={e => setTargetRpe(Number(e.target.value))}
                    className="w-full min-h-11 px-2 rounded-lg border border-[var(--sep)] bg-[var(--surface)] font-mono font-black text-base text-[var(--label)] focus:outline-none focus:border-[var(--amber)]"
                  />
                  <span className="text-[10px] text-[var(--label-3)]">RPE</span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-1">
                <label className="block text-[11px] font-bold text-[var(--label-3)]">عضله با اولویت تمرکز</label>
                <select
                  value={priorityMuscle}
                  onChange={e => setPriorityMuscle(e.target.value)}
                  className="w-full min-h-11 px-2 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-base sm:text-xs font-bold text-[var(--label)] focus:outline-none focus:border-[var(--amber)] cursor-pointer"
                >
                  {MUSCLE_GROUPS.map(m => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Target 1RMs */}
            <div className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-2">
              <span className="text-xs font-black text-[var(--label)] block">اهداف رکوردی توان بیشینه (Target 1RM Bench / Squat / Deadlift):</span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10.5px] text-[var(--label-3)] mb-1">پرس سینه هالتر (1RM):</label>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      value={benchPressTarget}
                      onChange={e => setBenchPressTarget(Number(e.target.value))}
                      className="w-full min-h-11 px-2 rounded-lg border border-[var(--sep)] bg-[var(--surface)] font-mono font-bold text-base text-[var(--label)] focus:outline-none focus:border-[var(--amber)]"
                    />
                    <span className="text-xs text-[var(--label-3)]">kg</span>
                  </div>
                </div>
                <div>
                  <label className="block text-[10.5px] text-[var(--label-3)] mb-1">اسکوات پا هالتر (1RM):</label>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      value={squatTarget}
                      onChange={e => setSquatTarget(Number(e.target.value))}
                      className="w-full min-h-11 px-2 rounded-lg border border-[var(--sep)] bg-[var(--surface)] font-mono font-bold text-base text-[var(--label)] focus:outline-none focus:border-[var(--amber)]"
                    />
                    <span className="text-xs text-[var(--label-3)]">kg</span>
                  </div>
                </div>
                <div>
                  <label className="block text-[10.5px] text-[var(--label-3)] mb-1">ددلیفت کلاسیک (1RM):</label>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      value={deadliftTarget}
                      onChange={e => setDeadliftTarget(Number(e.target.value))}
                      className="w-full min-h-11 px-2 rounded-lg border border-[var(--sep)] bg-[var(--surface)] font-mono font-bold text-base text-[var(--label)] focus:outline-none focus:border-[var(--amber)]"
                    />
                    <span className="text-xs text-[var(--label-3)]">kg</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: LIFESTYLE, SLEEP & RECOVERY */}
        {activeDimension === 'lifestyle' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 animate-[fadeIn_0.15s_ease-out]">
            <div className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-1.5">
              <label className="block text-xs font-bold text-[var(--label-3)]">حداقل ساعت خواب شبانه</label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  step="0.5"
                  value={dailySleepHours}
                  onChange={e => setDailySleepHours(Number(e.target.value))}
                  className="w-full min-h-11 px-3 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-base font-black text-[var(--label)] focus:outline-none focus:border-[var(--amber)]"
                />
                <span className="text-xs text-[var(--label-3)] font-bold">ساعت</span>
              </div>
              <span className="text-[10px] text-[var(--label-3)] block">توصیه ورزشی: بین ۷.۵ تا ۹ ساعت خواب پیوسته</span>
            </div>

            <div className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-1.5">
              <label className="block text-xs font-bold text-[var(--label-3)]">هدف گام‌های روزانه (تحرک NEAT)</label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  step="500"
                  value={dailySteps}
                  onChange={e => setDailySteps(Number(e.target.value))}
                  className="w-full min-h-11 px-3 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-base font-black text-[var(--label)] focus:outline-none focus:border-[var(--amber)]"
                />
                <span className="text-xs text-[var(--label-3)] font-bold">گام</span>
              </div>
              <span className="text-[10px] text-[var(--label-3)] block">میانگین استاندارد چربی‌سوزی: ۱۰,۰۰۰ گام</span>
            </div>

            <div className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-1.5">
              <label className="block text-xs font-bold text-[var(--label-3)]">دقایق هوازی هفتگی (Cardio)</label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  step="10"
                  value={weeklyCardioMinutes}
                  onChange={e => setWeeklyCardioMinutes(Number(e.target.value))}
                  className="w-full min-h-11 px-3 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-base font-black text-[var(--label)] focus:outline-none focus:border-[var(--amber)]"
                />
                <span className="text-xs text-[var(--label-3)] font-bold">دقیقه</span>
              </div>
              <span className="text-[10px] text-[var(--label-3)] block">شامل تمرینات هوازی LISS شیب‌دار یا اینتروال</span>
            </div>
          </div>
        )}

        {/* TAB 5: PHASES & MILESTONES */}
        {activeDimension === 'milestones' && (
          <div className="space-y-4 animate-[fadeIn_0.15s_ease-out]">
            {/* Visual Roadmap Stages */}
            <div className="space-y-2.5">
              <span className="text-xs font-black text-[var(--label)] block">
                فازهای پیشنهادی دوره (طرح زمانی، پیشرفت ثبت‌شده نیست):
              </span>
              {stages.length === 0 ? (
                <p className="text-[11px] text-[var(--label-3)] m-0 p-3 rounded-xl bg-[var(--surface)] border border-dashed border-[var(--sep)]">
                  برای تقسیم دوره بر فازها، ابتدا وزن کنونی و وزن هدف را وارد یا در پرونده ثبت کنید.
                </p>
              ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {stages.map(st => (
                  <div
                    key={st.id}
                    className="p-3.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] transition-all"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className={`text-[10px] font-black px-2 py-0.5 rounded-md ${st.color}`}>
                        {st.badge}
                      </span>
                      <span className="text-[10px] font-mono text-[var(--label-3)] font-bold">
                        {st.weeks}
                      </span>
                    </div>
                    <div className="text-xs font-black text-[var(--label)] mb-1">
                      {st.title}
                    </div>
                    <div className="text-[11px] text-[var(--label-3)] leading-relaxed">
                      {st.desc}
                    </div>
                  </div>
                ))}
              </div>
              )}
            </div>

            {/* Checklist */}
            <div className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-black text-[var(--label)]">مایل‌استون‌های بررسی عملکرد شاگرد:</span>
                <span className="font-mono text-amber-500 font-bold">
                  پیشرفت: {toPersianDigits(progressPct)}٪
                </span>
              </div>
              <div className="space-y-1.5">
                {milestonesChecklist.map(m => (
                  <label
                    key={m.id}
                    className="flex items-center gap-2.5 min-h-11 p-2.5 rounded-lg bg-[var(--surface)] border border-[var(--sep)] cursor-pointer text-xs"
                  >
                    <input
                      type="checkbox"
                      checked={m.done}
                      onChange={() => toggleMilestone(m.id)}
                      className="accent-amber-500"
                    />
                    <span className={m.done ? 'line-through opacity-60' : 'font-bold text-[var(--label)]'}>
                      {m.label}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Coach Special Instructions Box */}
        <div className="pt-2 border-t border-[var(--sep)]">
          <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
            دستورالعمل و توصیه راهبردی مربی برای دوره شاگرد:
          </label>
          <input
            type="text"
            value={coachNotes}
            onChange={e => setCoachNotes(e.target.value)}
            className="w-full min-h-11 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-base sm:text-xs text-[var(--label)] font-bold focus:outline-none focus:border-[var(--amber)]"
            placeholder="مثال: کنترل فاز منفی ۲ ثانیه، تمرکز روی پروتکل آب‌رسانی و ثبت منظم وزن صبحگاهی"
          />
        </div>
      </div>
    </div>
  )
}
