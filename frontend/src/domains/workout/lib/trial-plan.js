/**
 * Trial Workout Program Generator & Tailoring Engine (موتور تولید برنامه سبک و آزمایشی)
 * Generates lightweight, structured starter programs tailored to user's questionnaire biometrics,
 * goals, training level, weekly availability, and equipment constraints.
 */

import { uid } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { EXIDX } from '../../exercises/lib/exercises.js'
import { eqAvailable } from '../../exercises/lib/equipment.js'
import { substituteFor } from './progression/starter.js'

// Persian day codes: 6: شنبه, 0: یکشنبه, 1: دوشنبه, 2: سه‌شنبه, 3: چهارشنبه, 4: پنج‌شنبه, 5: جمعه
export const PERSIAN_WEEK_DAYS = {
  SATURDAY: 6,
  SUNDAY: 0,
  MONDAY: 1,
  TUESDAY: 2,
  WEDNESDAY: 3,
  THURSDAY: 4,
  FRIDAY: 5,
}

// Lightweight trial catalog definition
// Routine format: [key, nameFa, emoji, [[exerciseId, sets, reps], ...]]
const TRIAL_FULL_BODY = [
  [
    'trial-fb-1',
    'فول‌بادی آزمایشی ۱ (پایه و سینه)',
    'figureStrength',
    [
      ['0025', 3, 10], // Barbell Bench Press (یا جایگزین دمبل)
      ['0043', 3, 10], // Barbell Squat (یا گابلت اسکوات)
      ['1323', 3, 10], // Seated Cable Row (یا زیربغل دمبل)
      ['0334', 2, 12], // Dumbbell Lateral Raise
      ['0586', 2, 12], // Cable Triceps Pushdown
    ],
  ],
  [
    'trial-fb-2',
    'فول‌بادی آزمایشی ۲ (تمرکزی و پشت)',
    'barbell',
    [
      ['2330', 3, 8],  // Pull-up / Lat Pulldown
      ['0047', 3, 10], // Incline Press
      ['0739', 3, 10], // Leg Press
      ['0241', 2, 12], // Dumbbell Biceps Curl
      ['0605', 3, 15], // Calf Raise
    ],
  ],
  [
    'trial-fb-3',
    'فول‌بادی آزمایشی ۳ (تکمیلی و فرم بدنی)',
    'legs',
    [
      ['0085', 3, 8],  // Deadlift (یا رومانیایی دمبل)
      ['0426', 3, 10], // Overhead Press
      ['0027', 3, 10], // Bent Over Row
      ['0585', 2, 10], // Dips / Pushups
      ['0313', 2, 12], // Face Pull
    ],
  ],
]

const TRIAL_UPPER_LOWER = [
  [
    'trial-ul-upper-1',
    'بالاتنه آزمایشی ۱ (قدرتی و ساختاری)',
    'barbell',
    [
      ['0025', 3, 8],  // Bench Press
      ['2330', 3, 10], // Pull-up / Lat Pulldown
      ['0426', 3, 10], // Overhead Press
      ['0031', 2, 12], // Biceps Curl
      ['0586', 2, 12], // Triceps Pushdown
    ],
  ],
  [
    'trial-ul-lower-1',
    'پایین‌تنه آزمایشی ۱ (چهارسر و باسن)',
    'legs',
    [
      ['0043', 3, 10], // Squat
      ['0739', 3, 10], // Leg Press
      ['0586', 3, 12], // Leg Extension / Hamstring
      ['0605', 3, 15], // Calf Raise
    ],
  ],
  [
    'trial-ul-upper-2',
    'بالاتنه آزمایشی ۲ (حجم و تفکیک عضلانی)',
    'barbell',
    [
      ['0047', 3, 10], // Incline Bench Press
      ['1323', 3, 10], // Cable Seated Row
      ['0334', 3, 12], // Lateral Raise
      ['0241', 2, 12], // Dumbbell Curl
      ['0585', 2, 10], // Dips
    ],
  ],
  [
    'trial-ul-lower-2',
    'پایین‌تنه آزمایشی ۲ (زنجیره خلفی و همسترینگ)',
    'legs',
    [
      ['0085', 3, 8],  // Deadlift / RDL
      ['0043', 3, 10], // Goblet Squat / Lunge
      ['0605', 3, 15], // Standing Calf Raise
    ],
  ],
]

const TRIAL_PPL = [
  [
    'trial-ppl-push',
    'فشاری آزمایشی (سینه، سرشانه و پشت‌بازو)',
    'barbell',
    [
      ['0025', 3, 10], // Bench Press
      ['0047', 3, 10], // Incline Press
      ['0426', 3, 10], // Shoulder Press
      ['0334', 3, 12], // Lateral Raise
      ['0586', 2, 12], // Triceps Extension
    ],
  ],
  [
    'trial-ppl-pull',
    'کششی آزمایشی (پشت، زیربغل و جلوبازو)',
    'pullup',
    [
      ['2330', 3, 8],  // Pullup / Lat Pulldown
      ['1323', 3, 10], // Seated Row
      ['0027', 3, 10], // Barbell/DB Row
      ['0313', 2, 12], // Face Pull
      ['0241', 2, 12], // Biceps Curl
    ],
  ],
  [
    'trial-ppl-legs',
    'پا آزمایشی (چهارسر، همسترینگ و ساق)',
    'legs',
    [
      ['0043', 3, 10], // Squat
      ['0739', 3, 10], // Leg Press
      ['0085', 3, 8],  // Romanian Deadlift
      ['0605', 3, 15], // Calf Raise
    ],
  ],
]

// 6-day Classic Arnold Split
const TRIAL_ARNOLD_SPLIT = [
  [
    'trial-arnold-chest-back',
    'سینه و پشت (سوپرست آنتاگونیست)',
    'barbell',
    [
      ['0025', 4, 10], // Bench Press
      ['2330', 4, 10], // Pullup
      ['0047', 3, 10], // Incline Bench Press
      ['0027', 3, 10], // Bent Over Row
      ['0308', 3, 12], // Dumbbell Fly
    ],
  ],
  [
    'trial-arnold-shoulders-arms',
    'سرشانه و دست (بازو و تفکیک)',
    'arm',
    [
      ['0426', 4, 10], // Overhead Press
      ['0334', 4, 12], // Lateral Raise
      ['0031', 3, 10], // Barbell Biceps Curl
      ['0586', 3, 12], // Triceps Pushdown
      ['0319', 3, 12], // Hammer Curl
    ],
  ],
  [
    'trial-arnold-legs',
    'پا و میان‌تنه (چهارسر و شکم)',
    'legs',
    [
      ['0043', 4, 10], // Squat
      ['0739', 4, 10], // Leg Press
      ['0085', 3, 10], // Romanian Deadlift
      ['0605', 4, 15], // Calf Raise
      ['0274', 3, 20], // Crunches
    ],
  ],
]

// Home Dumbbell-only routines
const TRIAL_HOME_DUMBBELL = [
  [
    'trial-home-push-upper',
    'بالاتنه خانگی (دمبل و وزن بدن)',
    'dumbbell',
    [
      ['0289', 3, 10], // Dumbbell Floor/Bench Press
      ['0293', 3, 10], // Dumbbell Row
      ['0405', 3, 10], // Dumbbell Shoulder Press
      ['0334', 3, 12], // Dumbbell Lateral Raise
      ['0241', 2, 12], // Dumbbell Biceps Curl
      ['0662', 2, 15], // Push-ups
    ],
  ],
  [
    'trial-home-lower-core',
    'پایین‌تنه و شکم خانگی (دمبل)',
    'legs',
    [
      ['0810', 3, 12], // Goblet Squat
      ['0385', 3, 10], // Dumbbell Romanian Deadlift
      ['0336', 3, 10], // Dumbbell Lunge
      ['0749', 3, 15], // Dumbbell Calf Raise
      ['0648', 3, 45], // Plank
    ],
  ],
  [
    'trial-home-fullbody',
    'فول‌بادی چربی‌سوزی خانگی (دمبل)',
    'figureStrength',
    [
      ['0810', 3, 10], // Goblet Squat
      ['0289', 3, 10], // Dumbbell Press
      ['0293', 3, 10], // One-Arm Row
      ['0314', 3, 10], // Incline DB Press
      ['0379', 2, 12], // DB Overhead Triceps
    ],
  ],
]

// Calisthenics & Bodyweight-only routines
const TRIAL_CALISTHENICS_BODYWEIGHT = [
  [
    'trial-cali-push',
    'فشاری کالیستنیکس (شنا و دیپ)',
    'arm',
    [
      ['0662', 4, 12], // Push-up
      ['0585', 3, 10], // Dips
      ['wm17', 3, 15], // Mountain Climbers
      ['0648', 3, 45], // Plank
    ],
  ],
  [
    'trial-cali-pull',
    'کششی کالیستنیکس (بارفیکس و موبیلیتی)',
    'pullup',
    [
      ['2330', 4, 8],  // Pull-up / Chin-up
      ['0499', 3, 10], // Inverted Row
      ['wm04', 3, 10], // Scapular Retraction
      ['wm01', 3, 12], // Arm Circles
    ],
  ],
  [
    'trial-cali-legs-core',
    'پا و میان‌تنه وزن بدن (اسکوات و لانج)',
    'legs',
    [
      ['0043', 4, 15], // Bodyweight Squats
      ['0336', 3, 12], // Walking Lunges
      ['0605', 4, 20], // Single-leg Calf Raise
      ['0274', 3, 20], // Crunches
      ['0648', 3, 60], // Plank Hold
    ],
  ],
]

// 5x5 Base Strength Program
const TRIAL_STRENGTH_5X5 = [
  [
    'trial-str-a',
    'قدرت پایه الف (اسکوات، پرس سینه، زیربغل)',
    'barbell',
    [
      ['0043', 5, 5], // Barbell Squat
      ['0025', 5, 5], // Barbell Bench Press
      ['0027', 5, 5], // Barbell Bent Over Row
    ],
  ],
  [
    'trial-str-b',
    'قدرت پایه ب (ددلیفت، پرس سرشانه، بارفیکس)',
    'barbell',
    [
      ['0085', 3, 5], // Deadlift
      ['0426', 5, 5], // Overhead Press
      ['2330', 4, 6], // Weighted / Strict Pull-up
    ],
  ],
]

// Joint-Friendly (Knee & Lower Back Safe) Program
const TRIAL_JOINT_FRIENDLY = [
  [
    'trial-joint-upper',
    'بالاتنه محافظ مفاصل (بدون فشار به شانه و ستون فقرات)',
    'figureStrength',
    [
      ['1323', 3, 12], // Cable Seated Row
      ['0289', 3, 10], // Neutral Grip Dumbbell Press
      ['0334', 3, 12], // Light DB Lateral Raise
      ['0241', 3, 12], // Incline Dumbbell Curl
      ['0586', 3, 15], // Rope Pushdown
    ],
  ],
  [
    'trial-joint-lower',
    'پایین‌تنه ایمن (بدون فشار به زانو و دیسک کمر)',
    'legs',
    [
      ['0739', 3, 12], // Leg Press
      ['0585', 3, 12], // Seated Leg Curl
      ['0605', 3, 15], // Calf Raise
      ['0648', 3, 30], // Isometric Plank
    ],
  ],
]

// Fat Loss & High Tempo Conditioning
const TRIAL_FAT_LOSS_HIIT = [
  [
    'trial-fatloss-a',
    'چربی‌سوزی اینتروال بالاتنه و میان‌تنه',
    'flame',
    [
      ['0289', 3, 15], // Dumbbell Floor Press
      ['0293', 3, 15], // Dumbbell Row
      ['wm17', 3, 30], // Mountain Climbers
      ['wm15', 3, 40], // Jumping Jacks
      ['0648', 3, 40], // Plank
    ],
  ],
  [
    'trial-fatloss-b',
    'چربی‌سوزی اینتروال پایین‌تنه و هوازی',
    'figureRun',
    [
      ['0810', 3, 15], // Goblet Squat
      ['0336', 3, 12], // Walking Lunges
      ['wm16', 3, 30], // High Knees
      ['wm18', 3, 20], // Burpees
      ['0274', 3, 20], // Crunches
    ],
  ],
]

// Standard Persian gym week schedules
const TRIAL_SCHEDULES = {
  // 2 or 3 days -> شنبه، دوشنبه، چهارشنبه
  fullBody3: [
    { day: PERSIAN_WEEK_DAYS.SATURDAY, routineKey: 'trial-fb-1' },
    { day: PERSIAN_WEEK_DAYS.MONDAY, routineKey: 'trial-fb-2' },
    { day: PERSIAN_WEEK_DAYS.WEDNESDAY, routineKey: 'trial-fb-3' },
  ],
  // 2 days -> شنبه، سه‌شنبه
  fullBody2: [
    { day: PERSIAN_WEEK_DAYS.SATURDAY, routineKey: 'trial-fb-1' },
    { day: PERSIAN_WEEK_DAYS.TUESDAY, routineKey: 'trial-fb-2' },
  ],
  // 4 days -> شنبه، یکشنبه، سه‌شنبه، چهارشنبه
  upperLower4: [
    { day: PERSIAN_WEEK_DAYS.SATURDAY, routineKey: 'trial-ul-upper-1' },
    { day: PERSIAN_WEEK_DAYS.SUNDAY, routineKey: 'trial-ul-lower-1' },
    { day: PERSIAN_WEEK_DAYS.TUESDAY, routineKey: 'trial-ul-upper-2' },
    { day: PERSIAN_WEEK_DAYS.WEDNESDAY, routineKey: 'trial-ul-lower-2' },
  ],
  // 5 days -> شنبه، یکشنبه، دوشنبه، چهارشنبه، پنج‌شنبه
  ppl5: [
    { day: PERSIAN_WEEK_DAYS.SATURDAY, routineKey: 'trial-ppl-push' },
    { day: PERSIAN_WEEK_DAYS.SUNDAY, routineKey: 'trial-ppl-pull' },
    { day: PERSIAN_WEEK_DAYS.MONDAY, routineKey: 'trial-ppl-legs' },
    { day: PERSIAN_WEEK_DAYS.WEDNESDAY, routineKey: 'trial-ppl-push' },
    { day: PERSIAN_WEEK_DAYS.THURSDAY, routineKey: 'trial-ppl-pull' },
  ],
  // 6 days -> Arnold Split
  arnold6: [
    { day: PERSIAN_WEEK_DAYS.SATURDAY, routineKey: 'trial-arnold-chest-back' },
    { day: PERSIAN_WEEK_DAYS.SUNDAY, routineKey: 'trial-arnold-shoulders-arms' },
    { day: PERSIAN_WEEK_DAYS.MONDAY, routineKey: 'trial-arnold-legs' },
    { day: PERSIAN_WEEK_DAYS.TUESDAY, routineKey: 'trial-arnold-chest-back' },
    { day: PERSIAN_WEEK_DAYS.WEDNESDAY, routineKey: 'trial-arnold-shoulders-arms' },
    { day: PERSIAN_WEEK_DAYS.THURSDAY, routineKey: 'trial-arnold-legs' },
  ],
  // Home 3 days
  home3: [
    { day: PERSIAN_WEEK_DAYS.SATURDAY, routineKey: 'trial-home-push-upper' },
    { day: PERSIAN_WEEK_DAYS.MONDAY, routineKey: 'trial-home-lower-core' },
    { day: PERSIAN_WEEK_DAYS.WEDNESDAY, routineKey: 'trial-home-fullbody' },
  ],
  // Calisthenics 3 days
  calisthenics3: [
    { day: PERSIAN_WEEK_DAYS.SATURDAY, routineKey: 'trial-cali-push' },
    { day: PERSIAN_WEEK_DAYS.MONDAY, routineKey: 'trial-cali-pull' },
    { day: PERSIAN_WEEK_DAYS.WEDNESDAY, routineKey: 'trial-cali-legs-core' },
  ],
  // 5x5 Strength 3 days
  strength3: [
    { day: PERSIAN_WEEK_DAYS.SATURDAY, routineKey: 'trial-str-a' },
    { day: PERSIAN_WEEK_DAYS.MONDAY, routineKey: 'trial-str-b' },
    { day: PERSIAN_WEEK_DAYS.WEDNESDAY, routineKey: 'trial-str-a' },
  ],
  // Joint Friendly 2 days
  jointFriendly2: [
    { day: PERSIAN_WEEK_DAYS.SATURDAY, routineKey: 'trial-joint-upper' },
    { day: PERSIAN_WEEK_DAYS.TUESDAY, routineKey: 'trial-joint-lower' },
  ],
  // Fat Loss HIIT 3 days
  fatLoss3: [
    { day: PERSIAN_WEEK_DAYS.SATURDAY, routineKey: 'trial-fatloss-a' },
    { day: PERSIAN_WEEK_DAYS.MONDAY, routineKey: 'trial-fatloss-b' },
    { day: PERSIAN_WEEK_DAYS.WEDNESDAY, routineKey: 'trial-fatloss-a' },
  ],
}

/**
 * Adjust exercise set count and rep count based on goal and beginner status
 */
function adjustSetReps(rawSets, rawReps, goal, isBeginner) {
  let sets = rawSets
  let reps = rawReps

  if (isBeginner) {
    sets = Math.min(sets, 3)
  }

  if (goal === 'strength') {
    reps = Math.min(reps, 6)
    sets = Math.max(sets, 3)
  } else if (goal === 'fat_loss') {
    reps = Math.max(reps, 12)
  } else if (goal === 'hypertrophy') {
    reps = 10
  }

  return { sets, reps }
}

/**
 * Filters and substitutes exercises if user has equipment limitations (e.g. home gym / bodyweight only)
 */
function fitTrialRoutines(rawRoutines, equipment) {
  if (!Array.isArray(equipment) || equipment.length === 0) {
    return rawRoutines
  }

  return rawRoutines.map(([key, name, emoji, exList]) => {
    const taken = new Set(exList.map(([id]) => id))
    const fittedEx = []

    for (const [id, sets, reps] of exList) {
      const def = EXIDX[id]
      if (!def || eqAvailable(equipment, def)) {
        fittedEx.push([id, sets, reps])
        continue
      }
      const sub = substituteFor(def, equipment, taken)
      if (sub) {
        taken.add(sub.id)
        fittedEx.push([sub.id, sets, reps])
      } else {
        // Fallback: keep original if no substitution found
        fittedEx.push([id, sets, reps])
      }
    }

    return [key, name, emoji, fittedEx]
  })
}

/**
 * Builds tailored trial plan based on user profile
 */
export function buildTailoredTrialPlan(profile = {}, S = {}) {
  const daysCount = Number(profile.workoutDaysPerWeek) || 3
  const goal = profile.goal || 'hypertrophy'
  const isBeginner = (profile.experienceYears != null && Number(profile.experienceYears) <= 1) ||
    profile.trainingLevel === 'beginner' ||
    profile.trainingExperienceRange === 'under_1y'

  const location = profile.workoutLocation || profile.workoutEnvironment || ''
  const isHome = location === 'home' || location === 'outdoor'

  // Pick plan template
  let baseRoutines = TRIAL_FULL_BODY
  let scheduleTemplate = TRIAL_SCHEDULES.fullBody3
  let planType = 'full-body'
  let planTitleFa = 'برنامه ۳ روزه فول‌بادی آزمایشی'
  let planSubtitleFa = '۳ جلسه در هفته، سبک و متناسب با شروع کار'

  if (daysCount === 2) {
    baseRoutines = TRIAL_FULL_BODY.slice(0, 2)
    scheduleTemplate = TRIAL_SCHEDULES.fullBody2
    planType = 'full-body-2'
    planTitleFa = 'برنامه ۲ روزه فول‌بادی سبک'
    planSubtitleFa = '۲ جلسه در هفته، عالی برای ریکاوری حداکثری و شروع آرام'
  } else if (daysCount === 4) {
    baseRoutines = TRIAL_UPPER_LOWER
    scheduleTemplate = TRIAL_SCHEDULES.upperLower4
    planType = 'upper-lower'
    planTitleFa = 'برنامه ۴ روزه بالاتنه / پایین‌تنه آزمایشی'
    planSubtitleFa = '۴ جلسه تفکیک‌شده در هفته، تعادل بهینه بین حجم و ریکاوری'
  } else if (daysCount >= 5) {
    baseRoutines = TRIAL_PPL
    scheduleTemplate = TRIAL_SCHEDULES.ppl5
    planType = 'ppl'
    planTitleFa = 'برنامه ۵ روزه پوش / پول / لگز آزمایشی'
    planSubtitleFa = 'چرخه حرفه‌ای فشاری، کششی و پا با حجم کنترل‌شده'
  }

  // Adjust for home equipment if needed
  let equipment = profile.accessibleEquipment
  if (isHome && (!equipment || equipment.length === 0)) {
    equipment = ['dumbbell', 'bodyweight']
  }
  const fittedRoutinesRaw = equipment?.length ? fitTrialRoutines(baseRoutines, equipment) : baseRoutines

  // Mint concrete routines with unique IDs
  const routines = fittedRoutinesRaw.map(([key, name, emoji, exList]) => {
    const ex = exList.map(([exId, defaultSets, defaultReps]) => {
      const { sets, reps } = adjustSetReps(defaultSets, defaultReps, goal, isBeginner)
      const def = EXIDX[exId]
      return {
        id: exId,
        sets,
        reps,
        weight: 0,
        targetSets: sets,
        targetReps: reps,
        name: def?.fa || def?.n || 'حرکت تمرینی',
      }
    })

    return {
      id: uid(),
      key,
      name,
      emoji: emoji || 'dumbbell',
      ex,
      type: 'trial',
      isTrial: true,
      category: 'trial',
    }
  })

  // Map schedule keys to generated routine IDs
  const byKey = Object.fromEntries(routines.map(r => [r.key, r.id]))
  const schedule = scheduleTemplate
    .filter(item => byKey[item.routineKey])
    .map(item => ({
      day: item.day,
      routineId: byKey[item.routineKey],
    }))

  return {
    planType,
    planTitleFa,
    planSubtitleFa,
    daysPerWeek: schedule.length,
    estimatedMinutesPerSession: 35,
    goal,
    isBeginner,
    isTailored: Boolean(profile.goal || profile.workoutDaysPerWeek),
    routines,
    schedule,
  }
}

/**
 * Summarizes the trial plan for UI cards and banners
 */
export function getTrialPlanSummary(profile = {}, S = {}) {
  const plan = buildTailoredTrialPlan(profile, S)
  const totalExercises = plan.routines.reduce((sum, r) => sum + (r.ex?.length || 0), 0)

  const goalLabels = {
    hypertrophy: 'عضله‌سازی و فرم‌دهی',
    fat_loss: 'چربی‌سوزی و کات',
    strength: 'افزایش قدرت پایه',
    fitness: 'تناسب و سلامت عمومی',
    recovery: 'ریکاوری و بازتوانی',
  }

  return {
    title: plan.planTitleFa,
    subtitle: plan.planSubtitleFa,
    daysCount: plan.daysPerWeek,
    sessionMinutes: plan.estimatedMinutesPerSession,
    goalLabel: profile?.goal ? (goalLabels[profile.goal] || 'تناسب اندام') : null,
    totalExercises,
    routines: plan.routines,
    schedule: plan.schedule,
    isTailored: plan.isTailored,
    rawPlan: plan,
  }
}

/**
 * Commits the generated trial plan to the store and weekly calendar
 */
export function applyTrialPlanToStore(update, trialPlan, toast, isFa = true) {
  if (!trialPlan || !Array.isArray(trialPlan.routines)) {
    return false
  }

  update(st => {
    st.routines = st.routines || []
    st.week = st.week || {}

    // Add trial routines
    const idMap = {}
    trialPlan.routines.forEach(r => {
      const cleanRoutine = {
        id: r.id || uid(),
        name: r.name,
        emoji: r.emoji || 'dumbbell',
        ex: (r.ex || []).map(e => ({
          id: e.id,
          sets: Number(e.sets) || 3,
          reps: Number(e.reps) || 10,
          weight: Number(e.weight) || 0,
        })),
        isTrial: true,
      }
      st.routines.push(cleanRoutine)
      if (r.key) idMap[r.key] = cleanRoutine.id
      idMap[r.id] = cleanRoutine.id
    })

    // Assign weekly schedule
    trialPlan.schedule.forEach(({ day, routineId }) => {
      const actualId = idMap[routineId] || routineId
      st.week[day] = [actualId]
    })

    // Set weekly session target
    st.targetWeeklySessions = trialPlan.schedule.length
    st.trialPlanAdopted = true
    st.trialPlanDismissed = false
  })

  if (toast) {
    toast(
      isFa
        ? `برنامه آزمایشی «${trialPlan.planTitleFa || 'برنامه سبک و آزمایشی'}» با موفقیت فعال شد!`
        : 'Trial workout plan activated successfully!'
    )
  }

  return true
}

/**
 * Saves trial routines to the user's routine bank without modifying their weekly schedule
 */
export function savePlanToRoutineBank(update, trialPlan, toast, isFa = true) {
  if (!trialPlan || !Array.isArray(trialPlan.routines)) {
    return false
  }

  update(st => {
    st.routines = st.routines || []
    trialPlan.routines.forEach(r => {
      const cleanRoutine = {
        id: uid(),
        name: r.name,
        emoji: r.emoji || 'dumbbell',
        ex: (r.ex || []).map(e => ({
          id: e.id,
          sets: Number(e.sets) || 3,
          reps: Number(e.reps) || 10,
          weight: Number(e.weight) || 0,
        })),
        isTrial: true,
      }
      st.routines.push(cleanRoutine)
    })
  })

  if (toast) {
    toast(
      isFa
        ? `برنامه «${trialPlan.planTitleFa || 'برنامه آزمایشی'}» به بانک برنامه‌های شما اضافه شد.`
        : 'Plan added to your routine bank.'
    )
  }

  return true
}

/**
 * Helper to instantiate a concrete plan from raw routine matrices and schedule template
 */
export function instantiatePlanTemplate({
  key,
  planType,
  planTitleFa,
  planSubtitleFa,
  rawRoutines,
  scheduleTemplate,
  category = 'splits',
  icon = 'dumbbell',
  badgeFa = '',
  profile = {},
  isRecommended = false,
  presetGoal = null,
}) {
  const goal = presetGoal || profile.goal || 'hypertrophy'
  const isBeginner =
    (profile.experienceYears != null && Number(profile.experienceYears) <= 1) ||
    profile.trainingLevel === 'beginner' ||
    profile.trainingExperienceRange === 'under_1y'

  const routines = rawRoutines.map(([rKey, name, emoji, exList]) => {
    const ex = exList.map(([exId, defaultSets, defaultReps]) => {
      const { sets, reps } = adjustSetReps(defaultSets, defaultReps, goal, isBeginner)
      const def = EXIDX[exId]
      return {
        id: exId,
        sets,
        reps,
        weight: 0,
        targetSets: sets,
        targetReps: reps,
        name: def?.fa || def?.n || 'حرکت تمرینی',
      }
    })

    return {
      id: uid(),
      key: rKey,
      name,
      emoji: emoji || 'dumbbell',
      ex,
      type: 'trial',
      isTrial: true,
      category: 'trial',
    }
  })

  const byKey = Object.fromEntries(routines.map(r => [r.key, r.id]))
  const schedule = (scheduleTemplate || [])
    .filter(item => byKey[item.routineKey])
    .map(item => ({
      day: item.day,
      routineId: byKey[item.routineKey],
    }))

  const totalExercises = routines.reduce((sum, r) => sum + (r.ex?.length || 0), 0)
  const daysPerWeek = schedule.length || routines.length
  const estimatedMinutesPerSession = routines[0]?.ex?.length
    ? Math.min(50, routines[0].ex.length * 8 + 5)
    : 35

  const plan = {
    planType,
    planTitleFa,
    planSubtitleFa,
    daysPerWeek,
    estimatedMinutesPerSession,
    goal,
    isBeginner,
    isTailored: true,
    routines,
    schedule,
  }

  return {
    key,
    planType,
    planTitleFa,
    planSubtitleFa,
    category,
    icon,
    badgeFa,
    daysPerWeek,
    estimatedMinutesPerSession,
    totalExercises,
    isRecommended,
    plan,
  }
}

/**
 * Returns comprehensive Workout Routine Bank catalog organized by user states,
 * splits, equipment, and medical/joint conditions.
 */
export function getRoutineBankCatalog(profile = {}, S = {}) {
  const days = Number(profile.workoutDaysPerWeek) || 0
  const loc = profile.workoutLocation || profile.workoutEnvironment || ''
  const isHome = loc === 'home'
  const goal = profile.goal || ''
  const hasJointIssues = Boolean(
    (profile.injuries && profile.injuries.length) ||
    (profile.injuryZones &&
      (profile.injuryZones.includes('knee') ||
        profile.injuryZones.includes('lower_back') ||
        profile.injuryZones.includes('spine')))
  )

  const items = [
    // 1. Splits
    instantiatePlanTemplate({
      key: 'split_fb2',
      planType: 'full-body-2',
      planTitleFa: 'فول‌بادی ۲ روزه سبک',
      planSubtitleFa: '۲ جلسه در هفته، سبک و با تمرکز بر ریکاوری و شروع آرام',
      category: 'splits',
      icon: 'figureStrength',
      badgeFa: '۲ روز در هفته',
      rawRoutines: TRIAL_FULL_BODY.slice(0, 2),
      scheduleTemplate: TRIAL_SCHEDULES.fullBody2,
      profile,
      isRecommended: days === 2,
    }),
    instantiatePlanTemplate({
      key: 'split_fb3',
      planType: 'full-body',
      planTitleFa: 'فول‌بادی ۳ روزه کلاسیک',
      planSubtitleFa: '۳ جلسه در هفته (شنبه، دوشنبه، چهارشنبه)، تعادل کامل رشد عضلانی',
      category: 'splits',
      icon: 'dumbbell',
      badgeFa: '۳ روز در هفته',
      rawRoutines: TRIAL_FULL_BODY,
      scheduleTemplate: TRIAL_SCHEDULES.fullBody3,
      profile,
      isRecommended: days === 3 || (!days && !isHome && !hasJointIssues),
    }),
    instantiatePlanTemplate({
      key: 'split_ul4',
      planType: 'upper-lower',
      planTitleFa: 'بالاتنه / پایین‌تنه ۴ روزه',
      planSubtitleFa: '۴ جلسه تفکیک‌شده در هفته، تفکیک بهینه عضلات و مفاصل',
      category: 'splits',
      icon: 'barbell',
      badgeFa: '۴ روز در هفته',
      rawRoutines: TRIAL_UPPER_LOWER,
      scheduleTemplate: TRIAL_SCHEDULES.upperLower4,
      profile,
      isRecommended: days === 4,
    }),
    instantiatePlanTemplate({
      key: 'split_ppl5',
      planType: 'ppl',
      planTitleFa: 'پوش / پول / لگز ۵ روزه',
      planSubtitleFa: '۵ جلسه چرخشی حرفه‌ای: فشاری، کششی و پا با حجم کنترل‌شده',
      category: 'splits',
      icon: 'bolt',
      badgeFa: '۵ روز در هفته',
      rawRoutines: TRIAL_PPL,
      scheduleTemplate: TRIAL_SCHEDULES.ppl5,
      profile,
      isRecommended: days === 5,
    }),
    instantiatePlanTemplate({
      key: 'split_arnold6',
      planType: 'arnold',
      planTitleFa: 'اسپلیت ۶ روزه کلاسیک آرنولدی',
      planSubtitleFa: '۶ جلسه سوپرست‌های سینه+پشت، سرشانه+دست و پا',
      category: 'splits',
      icon: 'crown',
      badgeFa: '۶ روز در هفته',
      rawRoutines: TRIAL_ARNOLD_SPLIT,
      scheduleTemplate: TRIAL_SCHEDULES.arnold6,
      profile,
      isRecommended: days === 6,
    }),

    // 2. Equipment & Environments
    instantiatePlanTemplate({
      key: 'eq_home_db',
      planType: 'home-dumbbell',
      planTitleFa: 'برنامه اختصاصی خانه (دمبل و نیمکت)',
      planSubtitleFa: '۳ جلسه در هفته، حرکات دمبل و وزن بدن بدون نیاز به دستگاه',
      category: 'equipment',
      icon: 'dumbbell',
      badgeFa: 'دمبل خانگی',
      rawRoutines: TRIAL_HOME_DUMBBELL,
      scheduleTemplate: TRIAL_SCHEDULES.home3,
      profile,
      isRecommended: isHome,
    }),
    instantiatePlanTemplate({
      key: 'eq_calisthenics',
      planType: 'calisthenics',
      planTitleFa: 'کالیستنیکس و وزن بدن',
      planSubtitleFa: '۳ جلسه در هفته: بارفیکس، شنا، دیپ و اسکوات وزن بدن',
      category: 'equipment',
      icon: 'arm',
      badgeFa: 'وزن بدن',
      rawRoutines: TRIAL_CALISTHENICS_BODYWEIGHT,
      scheduleTemplate: TRIAL_SCHEDULES.calisthenics3,
      profile,
      isRecommended:
        Array.isArray(profile.accessibleEquipment) &&
        profile.accessibleEquipment.includes('bodyweight') &&
        !profile.accessibleEquipment.includes('barbell'),
    }),

    // 3. Goals & Special Physical Conditions
    instantiatePlanTemplate({
      key: 'goal_strength_5x5',
      planType: 'strength-5x5',
      planTitleFa: 'قدرت پایه ۵×۵',
      planSubtitleFa: '۳ جلسه چرخشی، افزایش رکورد اسکوات، پرس و ددلیفت با بار سنگین',
      category: 'goals',
      icon: 'barbell',
      badgeFa: 'افزایش قدرت ۵×۵',
      rawRoutines: TRIAL_STRENGTH_5X5,
      scheduleTemplate: TRIAL_SCHEDULES.strength3,
      profile,
      presetGoal: 'strength',
      isRecommended: goal === 'strength',
    }),
    instantiatePlanTemplate({
      key: 'goal_fat_loss_hiit',
      planType: 'fat-loss-hiit',
      planTitleFa: 'چربی‌سوزی اینتروال و کات عضلانی',
      planSubtitleFa: '۳ جلسه در هفته با ضربان بالا، کالری‌سوزی مضاعف و ریتم پرفشار',
      category: 'goals',
      icon: 'flame',
      badgeFa: 'چربی‌سوزی HIIT',
      rawRoutines: TRIAL_FAT_LOSS_HIIT,
      scheduleTemplate: TRIAL_SCHEDULES.fatLoss3,
      profile,
      presetGoal: 'fat_loss',
      isRecommended: goal === 'fat_loss',
    }),
    instantiatePlanTemplate({
      key: 'goal_joint_friendly',
      planType: 'joint-friendly',
      planTitleFa: 'محافظ مفاصل (زانو و کمر ایمن)',
      planSubtitleFa: 'حذف فشارهای سنگین دیسک کمر و زانو با حرکات تکیه‌گاهی و کنترل‌شده',
      category: 'goals',
      icon: 'shield',
      badgeFa: 'محافظت از مفاصل',
      rawRoutines: TRIAL_JOINT_FRIENDLY,
      scheduleTemplate: TRIAL_SCHEDULES.jointFriendly2,
      profile,
      isRecommended: hasJointIssues,
    }),
  ]

  return items
}

/**
 * Backward compatibility preset getter
 */
export function getPresetTrialPlans(profile = {}, S = {}) {
  const catalog = getRoutineBankCatalog(profile, S)
  return catalog.map(item => ({
    key: item.key,
    label: item.planTitleFa,
    desc: item.planSubtitleFa,
    plan: item.plan,
  }))
}
