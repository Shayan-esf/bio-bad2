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
import { FOCUSED_PLAN_BANK, TRIAL_ARNOLD_SPLIT, TRIAL_CALISTHENICS_BODYWEIGHT, TRIAL_FAT_LOSS_HIIT, TRIAL_FULL_BODY, TRIAL_HOME_DUMBBELL, TRIAL_JOINT_FRIENDLY, TRIAL_PPL, TRIAL_SCHEDULES, TRIAL_STRENGTH_5X5, TRIAL_UPPER_LOWER } from './trial-plan-templates.js'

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

  // Detailed goals select a curated bank. Rotate sessions across the requested days.
  const focused = FOCUSED_PLAN_BANK.find(item => item.goal === goal && item.detail === profile.goalDetail)
  if (focused) {
    const selected = focused.key === 'fat_conditioning' && (isBeginner || profile.trainingIntensity === 'light')
      ? FOCUSED_PLAN_BANK.find(item => item.key === 'fat_resistance') : focused
    baseRoutines = selected.routines
    scheduleTemplate = scheduleTemplate.map((item, index) => ({ ...item, routineKey: baseRoutines[index % baseRoutines.length][0] }))
    planType = selected.key
    planTitleFa = selected.title
    planSubtitleFa = `${daysCount} جلسه در هفته، متناسب با هدف انتخابی`
  }

  // Adjust for home equipment if needed
  let equipment = profile.accessibleEquipment
  if (isHome && (!equipment || equipment.length === 0)) {
    equipment = ['dumbbell', 'bodyweight']
  }
  const duration = Number(profile.sessionDurationMinutes)
  // Longer sessions add compatible accessory movements after the main movement patterns.
  const accessories = [['0334', 2, 12], ['0241', 2, 12], ['0605', 2, 15], ['0586', 2, 12], ['0274', 2, 12]]
  const expandedRoutines = focused && duration ? baseRoutines.map(([key, name, emoji, exercises]) => {
    const ids = new Set(exercises.map(([id]) => id))
    const additions = accessories.filter(([id]) => !ids.has(id))
    return [key, name, emoji, [...exercises, ...additions]]
  }) : baseRoutines
  const fittedRoutinesRaw = equipment?.length ? fitTrialRoutines(expandedRoutines, equipment) : expandedRoutines
  const exerciseLimit = duration === 30 ? 3 : duration === 45 ? 4 : duration === 60 ? 5 : Infinity
  const intensity = profile.trainingIntensity

  // Mint concrete routines with unique IDs
  const routines = fittedRoutinesRaw.map(([key, name, emoji, exList]) => {
    const ex = exList.slice(0, exerciseLimit).map(([exId, defaultSets, defaultReps]) => {
      const adjusted = adjustSetReps(defaultSets, defaultReps, goal, isBeginner)
      const sets = intensity === 'light' ? Math.max(2, adjusted.sets - 1) : intensity === 'high' && !isBeginner ? Math.min(5, adjusted.sets + 1) : adjusted.sets
      const reps = adjusted.reps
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
    estimatedMinutesPerSession: duration || 35,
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

  for (const focused of FOCUSED_PLAN_BANK) {
    const scheduleTemplate = TRIAL_SCHEDULES.fullBody3.map((item, index) => ({ ...item, routineKey: focused.routines[index % focused.routines.length][0] }))
    items.push(instantiatePlanTemplate({
      key: focused.key, planType: focused.key, planTitleFa: focused.title,
      planSubtitleFa: '۳ جلسه در هفته، قابل تنظیم بر اساس سطح و هدف', category: 'goals',
      icon: 'dumbbell', badgeFa: 'هدف اختصاصی', rawRoutines: focused.routines, scheduleTemplate,
      profile, presetGoal: focused.goal, isRecommended: goal === focused.goal && profile.goalDetail === focused.detail,
    }))
  }

  // Ready-to-use combinations for each main goal, weekly frequency and session length.
  for (const goalKey of ['hypertrophy', 'fat_loss', 'strength', 'fitness']) {
    const focused = FOCUSED_PLAN_BANK.find(item => item.goal === goalKey && item.detail === 'balanced')
    for (const sessions of [2, 3, 4, 5]) for (const minutes of [30, 45, 60]) {
      const variantProfile = { ...profile, goal: goalKey, goalDetail: focused.detail, workoutDaysPerWeek: sessions, sessionDurationMinutes: minutes }
      const plan = buildTailoredTrialPlan(variantProfile, S)
      const title = `${focused.title} - ${sessions} جلسه، ${minutes} دقیقه`
      items.push({
        key: `ready_${goalKey}_${sessions}_${minutes}`, planType: plan.planType,
        planTitleFa: title, planSubtitleFa: `${sessions} جلسه در هفته، زمان هدف ${minutes} دقیقه`,
        category: 'goals', icon: 'dumbbell', badgeFa: `${sessions} جلسه`,
        daysPerWeek: plan.daysPerWeek, estimatedMinutesPerSession: minutes,
        totalExercises: plan.routines.reduce((total, routine) => total + routine.ex.length, 0),
        isRecommended: goal === goalKey && days === sessions && Number(profile.sessionDurationMinutes) === minutes,
        plan: { ...plan, planTitleFa: title },
      })
    }
  }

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

export { PERSIAN_WEEK_DAYS } from './trial-plan-templates.js'
