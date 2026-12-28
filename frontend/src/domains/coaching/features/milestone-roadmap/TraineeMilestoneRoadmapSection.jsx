import { useState, useMemo } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { toPersianDigits, formatPersianDateLong } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import DossierCard from '@domains/coaching/components/ui/DossierCard.jsx'
import DossierChipRail from '@domains/coaching/components/ui/DossierChipRail.jsx'
import StatusPill from '@domains/coaching/components/ui/StatusPill.jsx'
import { GOAL_TYPES, WEEKLY_PACE_OPTIONS } from '../../../goals/lib/goals-model.js'
import { TraineeLifestyleTab, TraineeMilestonesTab } from './TraineeRoadmapTabs.jsx'
import TraineeTrainingGoalTab from './TraineeTrainingGoalTab.jsx'

const EASE = [0.22, 1, 0.36, 1]
const numField =
  'min-h-11 w-full min-w-0 rounded-lg border border-[var(--sep)] bg-[var(--surface)] px-2.5 text-[16px] font-black tabular-nums text-[var(--label)] outline-none transition-colors focus:border-[var(--amber)] sm:text-[12.5px]'
const pickerField =
  'min-h-11 w-full min-w-0 cursor-pointer rounded-lg border border-[var(--sep)] bg-[var(--surface)] px-2.5 text-[16px] font-bold text-[var(--label)] outline-none transition-colors focus:border-[var(--amber)] sm:text-[12px]'
const hintText = 'block text-[10px] font-semibold leading-4 text-[var(--label-3)]'
const tile = 'flex min-w-0 flex-col gap-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] p-2.5'

const DIMENSIONS = [
  { id: 'body', label: 'وزن و ترکیب بدنی', icon: 'scale' },
  { id: 'nutrition', label: 'تغذیه، کالری و ماکروها', icon: 'apple' },
  { id: 'training', label: 'تمرین و رکوردهای ۱RM', icon: 'dumbbell' },
  { id: 'lifestyle', label: 'خواب، گام و ریکاوری', icon: 'heart' },
  { id: 'milestones', label: 'فازها و مایل‌استون‌ها', icon: 'flag' },
]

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
  const reduce = useReducedMotion()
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
      { id: 'm5', label: targetWeightNum == null ? 'دستیابی به وزن و درصد چربی هدف' : `دستیابی به وزن نهایی ${toPersianDigits(targetWeightNum)}kg و درصد چربی ${toPersianDigits(targetBfp || '–')}٪`, done: false },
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
      <DossierCard
        icon="flag"
        tone="amber"
        title={`مرکز هدف‌گذاری جامع شاگرد: ${selectedTrainee?.name || 'شاگرد'}`}
        subtitle="اهداف وزن، کالری و ماکرو، رکوردهای تمرینی، خواب و مایل‌استون‌های دوره"
        status={<StatusPill tone="amber">همگام با اپلیکیشن شاگرد</StatusPill>}
        actions={
          <button
            type="button"
            onClick={handleSaveAndSyncAllGoals}
            className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[var(--label)] px-4 text-[12.5px] font-black text-[var(--surface)] transition-opacity hover:opacity-90 active:scale-[0.98] sm:w-auto"
          >
            <Icon name="repeat" size={15} />
            <span className="whitespace-nowrap">ثبت و سینک اهداف با پروفایل شاگرد</span>
          </button>
        }
      >
        <DossierChipRail ariaLabel="ابعاد هدف">
          {DIMENSIONS.map(tab => {
            const isActive = activeDimension === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveDimension(tab.id)}
                aria-current={isActive ? 'true' : undefined}
                className={`dossier-chip !min-h-11 shrink-0 snap-start whitespace-nowrap${isActive ? ' is-active' : ''}`}
              >
                <Icon name={tab.icon} size={14} />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </DossierChipRail>

        {activeDimension === 'body' && (
          <motion.div
            key="body"
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduce ? 0 : 0.24, ease: EASE }}
            className="flex min-w-0 flex-col gap-3"
          >
            <div className="flex min-w-0 flex-col gap-1.5">
              <span className="text-[11.5px] font-extrabold text-[var(--label-2)]">استراتژی و هدف کلان شاگرد</span>
              <div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-2 sm:grid-cols-5">
                {GOAL_TYPES.map(g => {
                  const active = goalType === g.id
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setGoalType(g.id)}
                      aria-pressed={active}
                      className={`flex min-h-[62px] min-w-0 cursor-pointer flex-col justify-center gap-0.5 rounded-xl border px-2.5 py-2 text-start transition-colors active:scale-[0.98] ${
                        active
                          ? 'border-[var(--amber)]/60 bg-[var(--amber)]/12 text-[var(--label)]'
                          : 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)]'
                      }`}
                    >
                      <span className={`flex items-center gap-1.5 text-[11.5px] font-black ${active ? 'text-[var(--amber)]' : ''}`}>
                        <Icon name={g.icon} size={13} className="shrink-0" />
                        <span className="min-w-0 truncate">{g.labelFa}</span>
                      </span>
                      <span className="line-clamp-2 text-[10px] font-semibold leading-4 opacity-70">{g.descFa}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5 min-[520px]:grid-cols-3">
              <div className={tile}>
                <label htmlFor="goal-target-weight" className="text-[11px] font-extrabold text-[var(--label-3)]">
                  وزن هدف نهایی (kg)
                </label>
                <span className="flex items-baseline gap-1.5">
                  <input
                    id="goal-target-weight"
                    type="number"
                    step="0.5"
                    value={targetWeight}
                    onChange={e => setTargetWeight(Number(e.target.value))}
                    className={numField}
                  />
                  <span className="shrink-0 text-[11px] font-bold text-[var(--label-3)]">kg</span>
                </span>
                <span className={hintText}>
                  {currentWeight == null
                    ? `وزن کنونی: ${NOT_LOGGED}`
                    : diffKg == null
                    ? `وزن کنونی: ${toPersianDigits(currentWeight)}kg`
                    : `وزن کنونی: ${toPersianDigits(currentWeight)}kg (${isLoss ? 'کاهش' : 'افزایش'} ${toPersianDigits(diffKg)}kg)`}
                </span>
              </div>

              <div className={tile}>
                <label htmlFor="goal-weekly-rate" className="text-[11px] font-extrabold text-[var(--label-3)]">
                  آهنگ تغییر در هر هفته (kg/week)
                </label>
                <select
                  id="goal-weekly-rate"
                  value={weeklyRate}
                  onChange={e => setWeeklyRate(Number(e.target.value))}
                  className={pickerField}
                >
                  <option value="0.25">۰.۲۵ کیلوگرم (آرام و پایدار)</option>
                  <option value="0.5">۰.۵ کیلوگرم (استاندارد فیزیولوژیک)</option>
                  <option value="0.75">۰.۷۵ کیلوگرم (پیشرفته و متمرکز)</option>
                  <option value="1.0">۱.۰ کیلوگرم (سریع و تهاجمی)</option>
                </select>
                <span className={hintText}>
                  {estimatedWeeks == null
                    ? 'برای تخمد مدت دوره، وزن کنونی و وزن هدف لازم است.'
                    : `مدت تخمینی دوره: ${toPersianDigits(estimatedWeeks)} هفته (${toPersianDigits(Math.round(estimatedWeeks / 4.3))} ماه)`}
                </span>
              </div>

              <div className={tile}>
                <label htmlFor="goal-target-bfp" className="text-[11px] font-extrabold text-[var(--label-3)]">
                  درصد چربی هدف (BFP ٪)
                </label>
                <span className="flex items-baseline gap-1.5">
                  <input
                    id="goal-target-bfp"
                    type="number"
                    step="0.5"
                    value={targetBfp}
                    onChange={e => setTargetBfp(Number(e.target.value))}
                    className={numField}
                  />
                  <span className="shrink-0 text-[11px] font-bold text-[var(--label-3)]">٪</span>
                </span>
                <span className={hintText}>
                  درصد چربی فعلی: {currentBfp == null ? NOT_LOGGED : `${toPersianDigits(currentBfp)}٪`}
                </span>
              </div>
            </div>
          </motion.div>
        )}

        {/* TAB 2: NUTRITION, CALORIES & MACROS */}
        {activeDimension === 'nutrition' && (
          <motion.div
            key="nutrition"
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduce ? 0 : 0.24, ease: EASE }}
            className="flex min-w-0 flex-col gap-3"
          >
            <div className="flex flex-col gap-2 rounded-xl border border-[var(--amber)]/25 bg-[var(--amber)]/[0.08] p-2.5 min-[520px]:flex-row min-[520px]:items-center min-[520px]:justify-between">
              <span className="flex min-w-0 items-start gap-1.5 text-[11px] font-bold leading-5 text-[var(--label-2)]">
                <Icon name="sparkles" size={14} className="mt-0.5 shrink-0 text-[var(--amber)]" />
                <span className="min-w-0">
                  محاسبه هوشمند بر پایه {targetWeightNum == null ? 'وزن هدف (ثبت‌نشده)' : `وزن هدف (${toPersianDigits(targetWeightNum)}kg)`} و آهنگ تغییر:
                </span>
              </span>
              <button
                type="button"
                onClick={handleAutoCalculateNutrition}
                className="inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[var(--amber)] px-3.5 text-[12px] font-black text-[#20160a] transition-[filter] hover:brightness-105 active:scale-[0.98]"
              >
                <Icon name="calculator" size={14} />
                محاسبه خودکار مقادیر
              </button>
            </div>

            {autoCalcNotice && (
              <p className="m-0 rounded-lg bg-[var(--amber)]/10 px-2.5 py-2 text-[11px] font-bold leading-5 text-[var(--amber)]">
                {autoCalcNotice}
              </p>
            )}

            <div className="grid grid-cols-2 gap-2 min-[560px]:grid-cols-5">
              <div className={tile}>
                <label htmlFor="goal-kcal" className="text-[10.5px] font-extrabold text-[var(--label-3)]">انرژی هدف (کالری)</label>
                <span className="flex items-baseline gap-1">
                  <input
                    id="goal-kcal"
                    type="number"
                    value={targetCalories}
                    onChange={e => setTargetCalories(Number(e.target.value))}
                    className={`${numField} px-1.5 text-center`}
                  />
                  <span className="shrink-0 text-[10px] font-bold text-[var(--label-3)]">kcal</span>
                </span>
              </div>

              <div className={tile}>
                <label htmlFor="goal-protein" className="text-[10.5px] font-extrabold text-[var(--label)]">پروتئین خالص</label>
                <span className="flex items-baseline gap-1">
                  <input
                    id="goal-protein"
                    type="number"
                    value={proteinGrams}
                    onChange={e => setProteinGrams(Number(e.target.value))}
                    className={`${numField} px-1.5 text-center`}
                  />
                  <span className="shrink-0 text-[10px] font-bold text-[var(--label-3)]">g</span>
                </span>
              </div>

              <div className={tile}>
                <label htmlFor="goal-carbs" className="text-[10.5px] font-extrabold text-[var(--amber)]">کربوهیدرات</label>
                <span className="flex items-baseline gap-1">
                  <input
                    id="goal-carbs"
                    type="number"
                    value={carbsGrams}
                    onChange={e => setCarbsGrams(Number(e.target.value))}
                    className={`${numField} px-1.5 text-center`}
                  />
                  <span className="shrink-0 text-[10px] font-bold text-[var(--label-3)]">g</span>
                </span>
              </div>

              <div className={tile}>
                <label htmlFor="goal-fats" className="text-[10.5px] font-extrabold text-[var(--label-2)]">چربی مفید</label>
                <span className="flex items-baseline gap-1">
                  <input
                    id="goal-fats"
                    type="number"
                    value={fatsGrams}
                    onChange={e => setFatsGrams(Number(e.target.value))}
                    className={`${numField} px-1.5 text-center`}
                  />
                  <span className="shrink-0 text-[10px] font-bold text-[var(--label-3)]">g</span>
                </span>
              </div>

              <div className={`${tile} col-span-2 min-[560px]:col-span-1`}>
                <label htmlFor="goal-water" className="text-[10.5px] font-extrabold text-[var(--label-2)]">هدف آب مصرفی</label>
                <span className="flex items-baseline gap-1">
                  <input
                    id="goal-water"
                    type="number"
                    step="0.5"
                    value={waterTargetLiters}
                    onChange={e => setWaterTargetLiters(Number(e.target.value))}
                    className={`${numField} px-1.5 text-center`}
                  />
                  <span className="shrink-0 text-[10px] font-bold text-[var(--label-3)]">لیتر</span>
                </span>
              </div>
            </div>
          </motion.div>
        )}

        {/* TAB 3: WORKOUT & PERFORMANCE 1RM */}
        {activeDimension === 'training' && (
          <TraineeTrainingGoalTab
            reduce={reduce}
            EASE={EASE}
            tile={tile}
            pickerField={pickerField}
            numField={numField}
            TRAINING_PHASES={TRAINING_PHASES}
            MUSCLE_GROUPS={MUSCLE_GROUPS}
            workoutDaysPerWeek={workoutDaysPerWeek}
            setWorkoutDaysPerWeek={setWorkoutDaysPerWeek}
            trainingPhase={trainingPhase}
            setTrainingPhase={setTrainingPhase}
            targetRpe={targetRpe}
            setTargetRpe={setTargetRpe}
            priorityMuscle={priorityMuscle}
            setPriorityMuscle={setPriorityMuscle}
            benchPressTarget={benchPressTarget}
            setBenchPressTarget={setBenchPressTarget}
            squatTarget={squatTarget}
            setSquatTarget={setSquatTarget}
            deadliftTarget={deadliftTarget}
            setDeadliftTarget={setDeadliftTarget}
          />
        )}

        {activeDimension === 'lifestyle' && (
          <TraineeLifestyleTab
            reduce={reduce}
            EASE={EASE}
            tile={tile}
            numField={numField}
            hintText={hintText}
            dailySleepHours={dailySleepHours}
            setDailySleepHours={setDailySleepHours}
            dailySteps={dailySteps}
            setDailySteps={setDailySteps}
            weeklyCardioMinutes={weeklyCardioMinutes}
            setWeeklyCardioMinutes={setWeeklyCardioMinutes}
          />
        )}

        {activeDimension === 'milestones' && (
          <TraineeMilestonesTab
            reduce={reduce}
            EASE={EASE}
            stages={stages}
            milestonesChecklist={milestonesChecklist}
            progressPct={progressPct}
            toggleMilestone={toggleMilestone}
          />
        )}

        <div className="flex min-w-0 flex-col gap-1.5 border-t border-[var(--sep)] pt-3">
          <label htmlFor="goal-coach-notes" className="text-[11.5px] font-extrabold text-[var(--label-2)]">
            دستورالعمل و توصیه راهبردی مربی برای دوره شاگرد
          </label>
          <input
            id="goal-coach-notes"
            type="text"
            value={coachNotes}
            onChange={e => setCoachNotes(e.target.value)}
            className="min-h-11 w-full min-w-0 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 text-[16px] font-bold text-[var(--label)] outline-none transition-colors placeholder:font-medium placeholder:text-[var(--label-4)] focus:border-[var(--amber)] sm:text-[12.5px]"
            placeholder="مثال: کنترل فاز منفی ۲ ثانیه، تمرکز روی پروتکل آب‌رسانی و ثبت منظم وزن صبحگاهی"
          />
        </div>
      </DossierCard>
    </div>
  )
}
