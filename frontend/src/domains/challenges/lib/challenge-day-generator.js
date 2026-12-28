/**
 * Challenge Day Routine Generator (موتور جامع تولید برنامه ۳۰ روزه چالش‌ها)
 * Uses verified built-in catalogue exercise IDs so all animations, media, instructions,
 * and muscle maps load seamlessly.
 */

import { EXIDX, exOr } from '../../exercises/lib/exercises.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import biopadChallengeData from '@shared-core/challenges/biopad-official-challenges.json'

// Standard warm-up routines bank using verified catalogue IDs
export const CATALOGUE_WARMUPS = [
  {
    id: 'wm_jumping_jack',
    exId: '3094',
    name: 'پروانه درجا',
    timeSec: 30,
    type: 'time',
    difficulty: 'light',
    difficultyLabel: 'سبک',
    calories: 18,
  },
  {
    id: 'wm_high_knees',
    exId: '3556',
    name: 'زانوبلند درجا',
    timeSec: 30,
    type: 'time',
    difficulty: 'light',
    difficultyLabel: 'سبک',
    calories: 20,
  },
  {
    id: 'wm_glute_bridge',
    exId: '2471',
    name: 'پل باسن فعال‌سازی',
    timeSec: 35,
    type: 'time',
    difficulty: 'light',
    difficultyLabel: 'سبک',
    calories: 14,
  },
  {
    id: 'wm_bodyweight_squat',
    exId: '3948',
    name: 'اسکوات وزن بدن گرم‌کردن',
    timeSec: 35,
    type: 'time',
    difficulty: 'light',
    difficultyLabel: 'سبک',
    calories: 16,
  },
]

// Standard cool-down stretching routines bank using verified catalogue IDs
export const CATALOGUE_COOLDOWNS = [
  {
    id: 'cd_knee_to_chest',
    exId: '1810',
    name: 'کشش زانو به سینه',
    timeSec: 35,
    type: 'time',
    difficulty: 'light',
    difficultyLabel: 'سبک',
    calories: 6,
  },
  {
    id: 'cd_child_pose',
    exId: '0945',
    name: 'کشش وضعیت کودک',
    timeSec: 40,
    type: 'time',
    difficulty: 'light',
    difficultyLabel: 'سبک',
    calories: 5,
  },
  {
    id: 'cd_cobra_stretch',
    exId: '1482',
    name: 'کشش کبری برای شکم و کمر',
    timeSec: 25,
    type: 'time',
    difficulty: 'light',
    difficultyLabel: 'سبک',
    calories: 5,
  },
]

// Verified Core catalogue exercises
const CORE_CATALOGUE = [
  { exId: '0274', name: 'کرانچ ساده', reps: 15, type: 'reps', difficulty: 'light', difficultyLabel: 'سبک', calories: 20 },
  { exId: '0463', name: 'پلانک ساعد', timeSec: 30, type: 'time', difficulty: 'medium', difficultyLabel: 'متوسط', calories: 24 },
  { exId: '6211', name: 'کرانچ دوچرخه متناوب', reps: 16, type: 'reps', difficulty: 'medium', difficultyLabel: 'متوسط', calories: 26 },
  { exId: '0687', name: 'چرخش روسی', reps: 16, type: 'reps', difficulty: 'medium', difficultyLabel: 'متوسط', calories: 25 },
  { exId: '1163', name: 'بالا آوردن پا خوابیده', reps: 12, type: 'reps', difficulty: 'medium', difficultyLabel: 'متوسط', calories: 22 },
  { exId: '0630', name: 'حرکت کوهنورد سریع', timeSec: 30, type: 'time', difficulty: 'hard', difficultyLabel: 'سخت', calories: 30 },
  { exId: '2475', name: 'پل باسن تک‌پا', reps: 10, type: 'reps', difficulty: 'medium', difficultyLabel: 'متوسط', calories: 18 },
]

// Verified Fat Loss catalogue exercises
const FATLOSS_CATALOGUE = [
  { exId: '3094', name: 'پروانه انفجاری', timeSec: 40, type: 'time', difficulty: 'medium', difficultyLabel: 'متوسط', calories: 35 },
  { exId: '0630', name: 'حرکت کوهنورد متناوب', timeSec: 35, type: 'time', difficulty: 'medium', difficultyLabel: 'متوسط', calories: 32 },
  { exId: '1160', name: 'برپی سرعتی', reps: 10, type: 'reps', difficulty: 'hard', difficultyLabel: 'سخت', calories: 40 },
  { exId: '3556', name: 'زانوبلند سریع', timeSec: 35, type: 'time', difficulty: 'medium', difficultyLabel: 'متوسط', calories: 30 },
  { exId: '0514', name: 'اسکوات جهشی', reps: 14, type: 'reps', difficulty: 'hard', difficultyLabel: 'سخت', calories: 32 },
  { exId: '0662', name: 'شنا سوئدی ریتمیک', reps: 12, type: 'reps', difficulty: 'medium', difficultyLabel: 'متوسط', calories: 26 },
]

// Verified Hypertrophy catalogue exercises
const HYPERTROPHY_CATALOGUE = [
  { exId: '0662', name: 'شنا سوئدی استاندارد', reps: 12, type: 'reps', difficulty: 'medium', difficultyLabel: 'متوسط', calories: 26 },
  { exId: '0025', name: 'پرس سینه با هالتر', reps: 10, type: 'reps', difficulty: 'medium', difficultyLabel: 'متوسط', calories: 28 },
  { exId: '0027', name: 'زیربغل خم با هالتر', reps: 12, type: 'reps', difficulty: 'medium', difficultyLabel: 'متوسط', calories: 26 },
  { exId: '0043', name: 'اسکوات عمیق تمپو', reps: 12, type: 'reps', difficulty: 'hard', difficultyLabel: 'سخت', calories: 32 },
  { exId: '0334', name: 'نشر از جانب دمبل', reps: 14, type: 'reps', difficulty: 'light', difficultyLabel: 'سبک', calories: 18 },
  { exId: '0129', name: 'دیپ پشت‌بازو روی نیمکت', reps: 10, type: 'reps', difficulty: 'hard', difficultyLabel: 'سخت', calories: 25 },
]

// Verified Lower Body catalogue exercises
const LOWERBODY_CATALOGUE = [
  { exId: '2471', name: 'پل باسن روی زمین', reps: 15, type: 'reps', difficulty: 'medium', difficultyLabel: 'متوسط', calories: 25 },
  { exId: '1460', name: 'لانج راه رفتنی متناوب', reps: 14, type: 'reps', difficulty: 'medium', difficultyLabel: 'متوسط', calories: 28 },
  { exId: '3535', name: 'اسکوات وزن بدن پالسی', reps: 16, type: 'reps', difficulty: 'medium', difficultyLabel: 'متوسط', calories: 30 },
  { exId: '1373', name: 'ساق پا ایستاده ریتمیک', reps: 20, type: 'reps', difficulty: 'light', difficultyLabel: 'سبک', calories: 18 },
  { exId: '3034', name: 'کیک‌بک سرینی چهار دست و پا', reps: 12, type: 'reps', difficulty: 'light', difficultyLabel: 'سبک', calories: 20 },
]

// Verified Calisthenics catalogue exercises
const CALISTHENICS_CATALOGUE = [
  { exId: '0662', name: 'شنا سوئدی تمپودار', reps: 14, type: 'reps', difficulty: 'medium', difficultyLabel: 'متوسط', calories: 28 },
  { exId: '0129', name: 'دیپ پشت‌بازو با وزن بدن', reps: 12, type: 'reps', difficulty: 'medium', difficultyLabel: 'متوسط', calories: 26 },
  { exId: '0463', name: 'پلانک استقامتی', timeSec: 35, type: 'time', difficulty: 'medium', difficultyLabel: 'متوسط', calories: 24 },
  { exId: '1762', name: 'اسکوات تپانچه‌ای تعدیل‌شده', reps: 10, type: 'reps', difficulty: 'hard', difficultyLabel: 'سخت', calories: 30 },
  { exId: '0006', name: 'کرانچ تاچ پاشنه', reps: 18, type: 'reps', difficulty: 'light', difficultyLabel: 'سبک', calories: 20 },
]

const CATEGORY_MAP = {
  core: CORE_CATALOGUE,
  fat_loss: FATLOSS_CATALOGUE,
  hypertrophy: HYPERTROPHY_CATALOGUE,
  lower_body: LOWERBODY_CATALOGUE,
  calisthenics: CALISTHENICS_CATALOGUE,
}

const DAY_QUOTES = [
  'شکم سفت، کمر بی‌قوس.',
  'ریتم تنفس منظم: بازدم در نقطه اوج فشار.',
  'انقباض کامل عضلات هدف در هر تکرار.',
  'پایداری و تعادل بدن در ثانیه‌های پایانی.',
  'کیفیت اجرای حرکت مهم‌تر از سرعت است.',
  'حفظ زاویه مفاصل و دامنه کامل حرکتی.',
  'روز ریکاوری و ترمیم بافت‌های عضلانی.',
]

/**
 * Builds a day from the coach-authored weekly programme. The template repeats across the
 * challenge duration (or maps 1:1 when the coach supplied one entry per day).
 */
function buildCoachProgramDay(challenge, days, dayNum, intensity) {
  const duration = Math.max(1, Number(challenge?.durationDays) || 30)
  const template = days.length === duration
    ? days[Math.min(dayNum, duration) - 1]
    : days[(dayNum - 1) % days.length]

  const quote = template?.note || challenge?.program?.notes || 'برنامه اختصاصی مربی'
  const base = {
    dayNum,
    challengeId: challenge?.id || 'ch_default',
    challengeTitle: challenge?.title || 'چالش ۳۰ روزه',
    categoryLabel: challenge?.categoryLabel || 'چالش ۳۰ روزه تحول بدنی',
    quote,
    intensity,
    dayTitle: template?.title || '',
    dayFocus: template?.targetMuscles || ''
  }

  if (!template || template.rest) {
    const recoveryExercises = template?.restKind === 'recovery'
      ? (template.exercises || []).map((original, index) => {
        const mapped = biopadChallengeData.legacyExerciseMap[original.exId]
        return {
          ...original,
          ...(mapped ? { ...mapped } : {}),
          id: `${original.exId}_recovery_d${dayNum}_${index}`,
          exId: mapped?.exId || original.exId,
          name: mapped?.name || original.name,
          setCount: 1,
          restSec: 0,
        }
      })
      : []
    return {
      ...base,
      isRestDay: true,
      restKind: template?.restKind,
      roundsCount: 1,
      layout: 'sets',
      warmupEnabled: false,
      cooldownEnabled: false,
      warmupExercises: [],
      mainExercises: recoveryExercises,
      cooldownExercises: []
    }
  }

  const multiplier = intensity === 'lighter' ? 0.8 : intensity === 'harder' ? 1.25 : 1
  const difficulty = intensity === 'lighter' ? 'light' : intensity === 'harder' ? 'hard' : 'medium'
  const difficultyLabel = intensity === 'lighter' ? 'سبک' : intensity === 'harder' ? 'سخت' : 'متوسط'
  const mapExercise = (original, index) => {
    const mapped = biopadChallengeData.legacyExerciseMap[original.exId]
    const exercise = mapped ? { ...original, ...(original.name !== mapped.name ? { alternative: '' } : {}), ...mapped } : original
    return ({
    ...exercise,
    id: `${exercise.exId}_coach_d${dayNum}_${index}`,
    exId: exercise.exId,
    name: exercise.name,
    type: exercise.type === 'time' ? 'time' : 'reps',
    difficulty,
    difficultyLabel,
    calories: Math.max(8, Math.round(22 * multiplier)),
    timeSec: exercise.type === 'time'
      ? Math.max(10, Math.round(((Number(exercise.timeSec) || 30) * multiplier) / 5) * 5)
      : undefined,
    reps: exercise.type === 'time'
      ? undefined
      : Math.max(4, Math.round((Number(exercise.reps) || 10) * multiplier))
  }) }
  const mainExercises = (template.exercises || []).map(mapExercise)

  return {
    ...base,
    isRestDay: false,
    roundsCount: Math.max(1, Math.min(6, Number(template.rounds) || 1)),
    layout: template.layout === 'sets' ? 'sets' : 'rounds',
    restBetweenExercises: template.restBetweenExercises,
    restBetweenRounds: template.restBetweenRounds,
    warmupEnabled: true,
    cooldownEnabled: true,
    warmupExercises: Array.isArray(template.warmupExercises) ? template.warmupExercises.map(mapExercise) : CATALOGUE_WARMUPS.map(item => ({ ...item })),
    mainExercises,
    cooldownExercises: Array.isArray(template.cooldownExercises) ? template.cooldownExercises.map(mapExercise) : JSON.parse(JSON.stringify(CATALOGUE_COOLDOWNS))
  }
}

/**
 * Generates initial day plan for any day from 1 to 30 based on intensity
 */
export function generateChallengeDayPlan(challenge, dayNum = 1, intensity = 'normal') {
  const category = challenge?.category || 'core'
  const programDays = Array.isArray(challenge?.program?.days) ? challenge.program.days : []
  if (programDays.length > 0) {
    return buildCoachProgramDay(challenge, programDays, dayNum, intensity)
  }
  const pool = CATEGORY_MAP[category] || CORE_CATALOGUE

  // Rest day every 7th day (day 7, 14, 21, 28)
  const isRestDay = dayNum % 7 === 0

  const quoteIndex = (dayNum - 1) % DAY_QUOTES.length
  const quote = DAY_QUOTES[quoteIndex]

  // Intensity multipliers
  const intensityMultiplier = intensity === 'lighter' ? 0.75 : intensity === 'harder' ? 1.3 : 1
  const progressionMultiplier = (1 + Math.floor((dayNum - 1) / 7) * 0.1) * intensityMultiplier

  // Number of exercises adjusted by intensity
  const count = isRestDay
    ? (intensity === 'lighter' ? 2 : intensity === 'harder' ? 4 : 3)
    : (intensity === 'lighter' ? 4 : intensity === 'harder' ? 6 : 5)

  // Rounds count adjusted by intensity
  let roundsCount = 2
  if (isRestDay) {
    roundsCount = 1
  } else if (intensity === 'lighter') {
    roundsCount = dayNum > 20 ? 2 : 1
  } else if (intensity === 'harder') {
    roundsCount = dayNum > 14 ? 4 : 3
  } else {
    roundsCount = dayNum > 14 ? 3 : 2
  }

  // Warmup exercises scaling:
  const warmups = CATALOGUE_WARMUPS.map(wm => ({
    ...wm,
    timeSec: intensity === 'lighter' ? 20 : intensity === 'harder' ? 45 : wm.timeSec,
    calories: intensity === 'lighter' ? Math.round(wm.calories * 0.7) : intensity === 'harder' ? Math.round(wm.calories * 1.3) : wm.calories,
  }))

  const startIndex = (dayNum * 2) % pool.length
  const selectedMain = []

  for (let i = 0; i < count; i++) {
    const item = pool[(startIndex + i) % pool.length]
    const baseDifficulty = item.difficulty
    let assignedDifficulty = baseDifficulty
    let assignedDiffLabel = item.difficultyLabel
    if (intensity === 'lighter') {
      assignedDifficulty = baseDifficulty === 'hard' ? 'medium' : 'light'
      assignedDiffLabel = assignedDifficulty === 'medium' ? 'متوسط' : 'سبک'
    } else if (intensity === 'harder') {
      assignedDifficulty = baseDifficulty === 'light' ? 'medium' : 'hard'
      assignedDiffLabel = assignedDifficulty === 'medium' ? 'متوسط' : 'سخت'
    }

    const exCopy = {
      id: `${item.exId}_d${dayNum}_i${intensity}_${i}`,
      exId: item.exId,
      name: item.name,
      type: item.type,
      difficulty: assignedDifficulty,
      difficultyLabel: assignedDiffLabel,
      calories: Math.max(10, Math.round(item.calories * progressionMultiplier)),
      timeSec: item.type === 'time' ? Math.max(15, Math.round(((item.timeSec || 30) * progressionMultiplier) / 5) * 5) : undefined,
      reps: item.type === 'reps' ? Math.max(6, Math.round((item.reps || 10) * progressionMultiplier)) : undefined,
    }
    selectedMain.push(exCopy)
  }

  return {
    dayNum,
    isRestDay,
    challengeId: challenge?.id || 'ch_default',
    challengeTitle: challenge?.title || 'چالش ۳۰ روزه',
    categoryLabel: challenge?.categoryLabel || 'چالش ۳۰ روزه تحول بدنی',
    quote,
    roundsCount,
    warmupEnabled: !isRestDay,
    cooldownEnabled: true,
    intensity,
    warmupExercises: JSON.parse(JSON.stringify(warmups)),
    mainExercises: selectedMain,
    cooldownExercises: JSON.parse(JSON.stringify(CATALOGUE_COOLDOWNS)),
  }
}

/**
 * Calculates live stats based on active segments and intensity
 */
export function calculateChallengeDayStats({
  warmupEnabled = true,
  cooldownEnabled = true,
  intensity = 'normal',
  roundsCount = 2,
  layout = 'rounds',
  restBetweenExercises = 20,
  restBetweenRounds = 60,
  warmupExercises = [],
  mainExercises = [],
  cooldownExercises = [],
}) {
  const intensityMultiplier = intensity === 'lighter' ? 0.85 : intensity === 'harder' ? 1.25 : 1

  let totalSeconds = 0
  let totalCalories = 0
  let exercisesCount = 0

  // 1. Warm-up
  if (warmupEnabled && warmupExercises.length > 0) {
    warmupExercises.forEach(ex => {
      const dur = ex.type === 'time' ? ex.timeSec || 30 : (ex.reps || 10) * 3
      totalSeconds += dur + 5
      totalCalories += ex.calories || 12
      exercisesCount += 1
    })
  }

  // 2. Main Workout
  if (mainExercises.length > 0) {
    mainExercises.forEach(ex => {
      const sets = layout === 'sets' ? Number(ex.setCount) || roundsCount : roundsCount
      const dur = (ex.type === 'time' ? ex.timeSec || 30 : (ex.reps || 10) * 3) * sets
      const setRest = ex.restSec != null ? Number(ex.restSec) : restBetweenRounds
      const rest = layout === 'sets' ? Math.max(0, sets - 1) * setRest + restBetweenExercises : 20 * sets
      totalSeconds += dur + rest
      totalCalories += (ex.calories || 20) * sets
      exercisesCount += 1
    })
  }

  // 3. Cool-down
  if (cooldownEnabled && cooldownExercises.length > 0) {
    cooldownExercises.forEach(ex => {
      const dur = ex.type === 'time' ? ex.timeSec || 30 : (ex.reps || 10) * 3
      totalSeconds += dur + 5
      totalCalories += ex.calories || 6
      exercisesCount += 1
    })
  }

  const finalMinutes = Math.max(5, Math.round((totalSeconds / 60) * intensityMultiplier))
  const finalCalories = Math.max(50, Math.round(totalCalories * intensityMultiplier))

  return {
    minutes: finalMinutes,
    exercisesCount,
    calories: finalCalories,
  }
}
