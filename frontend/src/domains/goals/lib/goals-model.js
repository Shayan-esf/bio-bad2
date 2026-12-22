// BioPad Goals & Milestone Tracking Engine
// Multi-dimensional Goal Architecture:
// 1. North Star Body Composition & Milestones
// 2. 1RM & Progressive Overload Performance Targets
// 3. Anatomical Circumference & Body Fat Targets
// 4. Advanced Nutrition & Macro Distribution Targets
// 5. Circadian Sleep, Recovery & Caffeine Limits
// 6. Coach Assigned Micro-Goals

import { todayISO } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { lastBW, effectiveRoutines } from '../../workout/lib/history/history.js'
import { calculateDayTotals } from '../../nutrition/features/calories/calorie-model.js'
import { calculateDailyWaterGoal } from '../../nutrition/lib/hydration/hydration-model.js'

export const DEFAULT_GOALS = {
  // 1. Primary Macro Goal (North Star)
  type: 'fat_loss', // 'fat_loss' | 'hypertrophy' | 'strength' | 'fitness' | 'recovery'
  targetWeightKg: null,
  startWeightKg: null,
  startDate: null,
  weeklyPaceKg: 0.5, // 0.25 (آرام) | 0.5 (استاندارد) | 0.75 (سریع)
  targetDate: null,

  // 2. Daily & Weekly Process Habits
  habits: {
    workoutDaysPerWeek: 4,
    dailyWaterMl: null,
    dailyCalories: null,
    dailyProteinG: null,
    dailySleepHours: 8,
    custom: [],
  },

  // Shared with the Health Connect mobility view.
  activity: { steps: 10000, distance: 7, calories: 450, activeMinutes: 60 },

  // 3. Milestones (4 progressive checkpoints)
  milestones: [],

  // 4. Performance & 1RM Targets
  performance: {
    target1RM: {
      bench_press: { labelFa: 'پرس سینه هالتر', targetKg: null, exerciseId: '0025' },
      squat: { labelFa: 'اسکوات پا', targetKg: null, exerciseId: '0043' },
      deadlift: { labelFa: 'ددلیفت رومانیایی/کلاسیک', targetKg: null, exerciseId: '0032' },
      overhead_press: { labelFa: 'پرس سرشانه هالتر', targetKg: null, exerciseId: '0041' },
    },
    weeklyTargetSetsPerMuscle: {
      chest: 14,
      back: 16,
      quads: 14,
      hamstrings: 12,
      shoulders: 12,
      arms: 10,
    },
  },

  // 5. Anatomical Circumference & Body Fat Targets
  measurements: {
    targetBfp: null, // درصد چربی هدف
    targets: {
      waist: null, // دور کمر
      abdomen: null, // دور شکم
      chest: null, // دور سینه
      upperArmRight: null, // دور بازوی راست
      thighRight: null, // دور ران راست
      hips: null, // دور باسن
    },
  },

  // 6. Advanced Nutrition & Fasting Goals
  nutrition: {
    proteinPerKg: 2.0, // گرم پروتئین به ازای هر کیلو وزن
    carbsPct: 40,
    proteinPct: 30,
    fatPct: 30,
    fastingWindowHours: 16, // ساعات فستینگ متناوب
  },

  // 7. Sleep, Circadian & Caffeine Limits
  recovery: {
    targetSleepMinutes: 480, // ۸ ساعت
    targetBedTime: '23:30',
    targetWakeTime: '07:30',
    maxCaffeineMg: 300,
    caffeineCutoffHoursBeforeSleep: 8,
  },

  // 8. Coach Assigned Micro-Goals
  assignedGoals: [],

  // 9. Weekly Reviews & Check-ins
  reviews: [],
  _ts: 0,
}

export const GOAL_TYPES = [
  { id: 'fat_loss', labelFa: 'چربی‌سوزی و کات', descFa: 'کاهش درصد چربی همزمان با حفظ توده عضلانی', icon: 'flame', color: '#EF4444' },
  { id: 'hypertrophy', labelFa: 'هایپرتروفی و حجم خالص', descFa: 'افزایش وزن عضلانی با مازاد کالری تمیز', icon: 'figureStrength', color: '#3B82F6' },
  { id: 'strength', labelFa: 'افزایش قدرت و توان', descFa: 'ارتقای رکوردهای قدرتی و استحکام مفاصل', icon: 'bolt', color: '#F59E0B' },
  { id: 'fitness', labelFa: 'تناسب و سلامت عمومی', descFa: 'بهبود توان هوازی، تحرک و استقامت بدنی', icon: 'heart', color: '#10B981' },
  { id: 'recovery', labelFa: 'تثبیت وزن و ریکاوری', descFa: 'حفظ ترکیب بدنی فعلی و بهینه‌سازی خواب و اعصاب', icon: 'moon', color: '#8B5CF6' },
]

export const WEEKLY_PACE_OPTIONS = [
  { value: 0.25, labelFa: 'آرام و پایدار (۰.۲۵ ک‌گ/هفته)', descFa: 'کمترین خستگی و افت انرژی، ماندگاری بسیار بالا' },
  { value: 0.5, labelFa: 'استاندارد علمی (۰.۵ ک‌گ/هفته)', descFa: 'بالانس ایده‌آل سرعت و حفظ سلامت متابولیک' },
  { value: 0.75, labelFa: 'تهاجمی و سریع (۰.۷۵ ک‌گ/هفته)', descFa: 'نیاز به تعهد بالا، مناسب دوره‌های کوتاه‌مدت' },
]

/**
 * Generate 4 milestones between start weight and target weight
 */
export function generateMilestones(startWeightKg, targetWeightKg, goalType = 'fat_loss') {
  const start = Number(startWeightKg) || 0
  const target = Number(targetWeightKg) || 0

  if (!start || !target || Math.abs(start - target) < 0.5) {
    return []
  }

  const isLoss = start > target
  const delta = Math.abs(start - target)
  const steps = [0.25, 0.5, 0.75, 1.0]

  return steps.map((fraction, idx) => {
    const stepDelta = Math.round(delta * fraction * 10) / 10
    const targetKg = isLoss
      ? Math.round((start - stepDelta) * 10) / 10
      : Math.round((start + stepDelta) * 10) / 10

    const labels = [
      'ایستگاه اول (۲۵٪ مسیر)',
      'نیمه راه (۵۰٪ مسیر)',
      'ایستگاه طلایی (۷۵٪ مسیر)',
      'خط پایان و فتح هدف',
    ]

    return {
      id: `ms_${idx + 1}`,
      step: idx + 1,
      pct: Math.round(fraction * 100),
      labelFa: labels[idx],
      targetKg,
      reached: false,
      reachedDate: null,
    }
  })
}

/**
 * Calculate Macro Goal Progress, remaining distance, ETA, and milestone status
 */
export function calculateGoalProgress(S) {
  const goals = S?.goals || DEFAULT_GOALS
  const list = Array.isArray(S?.bodyweight) ? S.bodyweight : []
  const latestBw = list.length > 0 ? lastBW(S) : null
  const curW = latestBw ? Number(latestBw.w) : (S?.profile?.weightKg != null ? Number(S.profile.weightKg) : null)

  // Resolve target weight from goals or legacy targetW
  const targetW = goals.targetWeightKg != null
    ? Number(goals.targetWeightKg)
    : (S?.targetW != null ? Number(S.targetW) : (S?.profile?.targetWeightKg != null ? Number(S.profile.targetWeightKg) : null))

  // Resolve start weight from goals or first entry
  const firstEntry = list.length > 0 ? list[0] : null
  const startW = goals.startWeightKg != null
    ? Number(goals.startWeightKg)
    : (firstEntry ? Number(firstEntry.w) : curW)

  if (!targetW || !curW) {
    return {
      hasGoal: false,
      progressPct: 0,
      curW,
      targetW,
      startW,
      deltaToTarget: 0,
      isLoss: false,
      reached: false,
      activeMilestone: null,
      milestones: [],
      estimatedWeeks: 0,
    }
  }

  const isLoss = startW ? startW >= targetW : curW >= targetW
  const totalSpan = startW != null ? Math.abs(startW - targetW) : 0
  const deltaToTarget = Math.round(Math.abs(curW - targetW) * 10) / 10

  // Calculate percentage achieved
  let progressPct = 0
  if (totalSpan > 0.1) {
    const accomplished = isLoss ? (startW - curW) : (curW - startW)
    progressPct = Math.min(100, Math.max(0, Math.round((accomplished / totalSpan) * 100)))
  } else if (Math.abs(curW - targetW) < 0.2) {
    progressPct = 100
  }

  const reached = (isLoss && curW <= targetW) || (!isLoss && curW >= targetW) || Math.abs(curW - targetW) < 0.2
  if (reached) progressPct = 100

  // Milestones evaluation
  let rawMilestones = Array.isArray(goals.milestones) && goals.milestones.length === 4
    ? goals.milestones
    : generateMilestones(startW || curW, targetW, goals.type)

  const updatedMilestones = rawMilestones.map(m => {
    const isReached = isLoss ? curW <= m.targetKg : curW >= m.targetKg
    return {
      ...m,
      reached: isReached,
    }
  })

  // Find currently active milestone (first unreached)
  const activeMilestone = updatedMilestones.find(m => !m.reached) || updatedMilestones[updatedMilestones.length - 1]

  // Rate and estimated time
  const pace = goals.weeklyPaceKg || 0.5
  const estimatedWeeks = deltaToTarget > 0 ? Math.max(1, Math.ceil(deltaToTarget / pace)) : 0

  return {
    hasGoal: true,
    goalType: goals.type || 'fat_loss',
    progressPct,
    curW,
    targetW,
    startW,
    deltaToTarget,
    isLoss,
    reached,
    activeMilestone,
    milestones: updatedMilestones,
    estimatedWeeks,
    weeklyPaceKg: pace,
  }
}

/**
 * Calculate 1RM Performance Goal Progress
 */
export function calculate1RMProgress(currentKg, targetKg) {
  const cur = Number(currentKg) || 0
  const tgt = Number(targetKg) || 0

  if (!tgt || tgt <= 0) {
    return { hasTarget: false, curKg: cur, targetKg: null, pct: 0, deltaKg: 0, achieved: false }
  }

  const deltaKg = Math.round((tgt - cur) * 10) / 10
  const achieved = cur >= tgt
  const pct = achieved ? 100 : Math.min(100, Math.max(0, Math.round((cur / tgt) * 100)))

  return {
    hasTarget: true,
    curKg: cur,
    targetKg: tgt,
    pct,
    deltaKg: Math.max(0, deltaKg),
    achieved,
  }
}

/**
 * Calculate Body Measurement & Circumference Goal Progress
 */
export function calculateMeasurementProgress(currentCm, targetCm, isLossGoal = true) {
  const cur = Number(currentCm) || 0
  const tgt = Number(targetCm) || 0

  if (!tgt || tgt <= 0 || !cur || cur <= 0) {
    return { hasTarget: false, curCm: cur, targetCm: null, deltaCm: 0, achieved: false, pct: 0 }
  }

  const deltaCm = Math.round(Math.abs(cur - tgt) * 10) / 10
  const achieved = isLossGoal ? cur <= tgt : cur >= tgt
  const pct = achieved ? 100 : Math.max(0, Math.min(99, Math.round((1 - deltaCm / tgt) * 100)))

  return {
    hasTarget: true,
    curCm: cur,
    targetCm: tgt,
    deltaCm,
    achieved,
    pct,
    isLossGoal,
  }
}

/**
 * Calculate Daily Habits Adherence (Workout with smart Rest Day, Dynamic Water, Custom Habits)
 */
export function calculateDailyHabitsProgress(S, dateISO = todayISO()) {
  const goals = S?.goals || DEFAULT_GOALS
  const habits = goals.habits || DEFAULT_GOALS.habits
  const fa = v => toPersianDigits(v)

  // 1. Training session & smart rest day
  const workouts = Array.isArray(S?.workouts) ? S.workouts : []
  const hasWorkoutToday = workouts.some(w => (w?.d === dateISO || w?.date === dateISO))
  const hasRoutines = Array.isArray(S?.routines) && S.routines.length > 0
  let plannedToday = []
  try {
    plannedToday = effectiveRoutines(S, dateISO) || []
  } catch {
    plannedToday = []
  }
  const hasRestDayNote = S?.dayNotes?.[dateISO]?.tag === 'rest'
  const isRestDay = !hasWorkoutToday && ((hasRoutines && plannedToday.length === 0) || hasRestDayNote)
  const hasPlannedSession = !isRestDay && plannedToday.some(r => (r?.ex || []).length > 0)
  const workoutDone = hasWorkoutToday || isRestDay

  // 2. Nutrition missions come from the athlete's own calorie/macro plan
  const calState = S?.calories
  const calGoals = calState?.goals || {}
  const dayTotals = calState?.days?.[dateISO] ? calculateDayTotals(calState.days[dateISO]) : { kcal: 0, protein: 0 }
  const targetProtein = Number(habits.dailyProteinG) || Number(calGoals.proteinGrams) || Number(S?.nutrition?.targets?.proteinGrams) || 0
  const targetCalories = Number(habits.dailyCalories) || Number(calGoals.targetKcal) || 0
  const proteinPct = targetProtein > 0 ? Math.min(100, Math.round((dayTotals.protein / targetProtein) * 100)) : 0
  const proteinDone = targetProtein > 0 && dayTotals.protein >= targetProtein * 0.9
  const caloriePct = targetCalories > 0 ? Math.min(100, Math.round((dayTotals.kcal / targetCalories) * 100)) : 0
  const calorieDone = targetCalories > 0 && dayTotals.kcal >= targetCalories * 0.75 && dayTotals.kcal <= targetCalories * 1.2

  // 3. Water — dynamic target based on weight, activity and today's session
  let dynamicTarget = 3000
  try {
    dynamicTarget = calculateDailyWaterGoal(S, dateISO)
  } catch {
    dynamicTarget = 3000
  }
  const targetWaterMl = habits.dailyWaterMl || dynamicTarget || 3000
  let currentWaterMl = 0
  const hydrationTotal = Number(S?.hydration?.[dateISO]?.total)
  if (hydrationTotal > 0) {
    currentWaterMl = hydrationTotal
  } else if (calState?.waterGlassesByDate?.[dateISO] != null) {
    currentWaterMl = (Number(calState.waterGlassesByDate[dateISO]) || 0) * 250
  } else if (calState?.days?.[dateISO]?.waterMl) {
    currentWaterMl = Number(calState.days[dateISO].waterMl) || 0
  }
  const waterDone = currentWaterMl >= targetWaterMl
  const waterPct = Math.min(100, Math.round((currentWaterMl / (targetWaterMl || 1)) * 100))

  // 4. Sleep - keep the commitment visible until a sleep log is recorded
  const sleepLog = S?.sleep?.[dateISO]
  const sleepMinutes = Number(sleepLog?.totalMinutes || sleepLog?.mainMinutes) || 0
  const targetSleepHours = Number(habits.dailySleepHours) || Number(goals.recovery?.targetSleepMinutes) / 60 || 8
  const sleepHours = Math.round((sleepMinutes / 60) * 10) / 10
  const sleepPct = sleepMinutes > 0 ? Math.min(100, Math.round((sleepMinutes / (targetSleepHours * 60)) * 100)) : 0
  const sleepDone = sleepMinutes > 0 && sleepMinutes >= (targetSleepHours - 1) * 60

  // 3. Custom Habits
  const customList = Array.isArray(habits?.custom) && habits.custom.length > 0
    ? habits.custom
    : (Array.isArray(S?.goals?.customHabits) ? S.goals.customHabits : [])
  const customLogs = S?.goals?.customHabitLogs?.[dateISO] || S?.customHabitsLog?.[dateISO] || {}

  const customPillars = customList.filter(Boolean).map(item => {
    const isDone = Boolean(
      customLogs[item.id] ||
      (Array.isArray(item.doneDates) && item.doneDates.includes(dateISO))
    )
    return {
      id: item.id || `custom_${item.labelFa || item.label}`,
      labelFa: item.labelFa || item.label || 'عادت شخصی',
      done: isDone,
      pct: isDone ? 100 : 0,
      icon: item.icon || 'sparkles',
      color: item.color || '#F59E0B',
      isCustom: true,
      statusText: isDone ? 'تکمیل شد' : 'در انتظار',
    }
  })

  // Today's missions: only what this athlete actually has to do
  const pillars = []

  if (hasWorkoutToday || isRestDay || hasPlannedSession) {
    pillars.push({
      id: 'workout',
      labelFa: isRestDay ? 'ریکاوری' : 'جلسه باشگاه',
      done: workoutDone,
      isRestDay,
      pct: workoutDone ? 100 : 0,
      icon: isRestDay ? 'moon' : 'dumbbell',
      color: isRestDay ? '#8B5CF6' : '#3B82F6',
      statusText: isRestDay
        ? 'روز ریکاوری'
        : (workoutDone ? 'انجام شد' : 'در انتظار تمرین'),
    })
  }

  if (targetProtein > 0) {
    pillars.push({
      id: 'protein',
      labelFa: 'پروتئین',
      done: proteinDone,
      pct: proteinPct,
      current: Math.round(dayTotals.protein),
      target: Math.round(targetProtein),
      icon: 'proteinFood',
      color: '#10B981',
      statusText: `${fa(Math.round(dayTotals.protein))} از ${fa(Math.round(targetProtein))} گ`,
    })
  }

  if (targetCalories > 0) {
    pillars.push({
      id: 'calories',
      labelFa: 'کالری',
      done: calorieDone,
      pct: caloriePct,
      current: dayTotals.kcal,
      target: targetCalories,
      icon: 'calorieFood',
      color: '#F59E0B',
      statusText: `${fa(dayTotals.kcal)} از ${fa(targetCalories)}`,
    })
  }

  pillars.push({
    id: 'water',
    labelFa: 'آب',
    done: waterDone,
    pct: waterPct,
    current: currentWaterMl,
    target: targetWaterMl,
    icon: 'drop',
    color: '#0EA5E9',
    statusText: `${fa(currentWaterMl)} از ${fa(targetWaterMl)} م‌ل`,
  })

  if (targetSleepHours > 0) {
    pillars.push({
      id: 'sleep',
      labelFa: 'خواب',
      done: sleepDone,
      pct: sleepPct,
      current: sleepHours,
      target: targetSleepHours,
      icon: 'sleepGoal',
      color: '#8B5CF6',
      statusText: sleepMinutes > 0 ? `${fa(sleepHours)} / ${fa(targetSleepHours)} h` : '\u062b\u0628\u062a \u0646\u0634\u062f\u0647',
    })
  }

  pillars.push(...customPillars)

  const doneCount = pillars.filter(p => p.done).length
  const totalScorePct = pillars.length > 0 ? Math.round((doneCount / pillars.length) * 100) : 0

  return {
    dateISO,
    totalScorePct,
    doneCount,
    totalCount: pillars.length,
    pillars,
    allCompleted: pillars.length > 0 && doneCount === pillars.length,
    isRestDay,
    workoutDone,
    currentWaterMl,
    targetWaterMl,
    waterPct,
  }
}

/**
 * Synchronize goals state with existing profile and store keys
 */
export function buildSyncedGoals(prevS, partialGoals) {
  const existingGoals = prevS?.goals || DEFAULT_GOALS
  const merged = {
    ...existingGoals,
    ...partialGoals,
    habits: {
      ...existingGoals.habits,
      ...(partialGoals.habits || {}),
    },
    activity: {
      ...DEFAULT_GOALS.activity,
      ...(existingGoals.activity || {}),
      ...(partialGoals.activity || {}),
    },
    performance: {
      ...existingGoals.performance,
      ...(partialGoals.performance || {}),
      // The editor sends the complete list, so it replaces the stored one — otherwise a
      // lift the user deleted would come back on every save through the spread above.
      target1RM: partialGoals.performance?.target1RM
        ? { ...partialGoals.performance.target1RM }
        : { ...(existingGoals.performance?.target1RM || {}) },
      weeklyTargetSetsPerMuscle: {
        ...(existingGoals.performance?.weeklyTargetSetsPerMuscle || {}),
        ...(partialGoals.performance?.weeklyTargetSetsPerMuscle || {}),
      },
    },
    measurements: {
      ...existingGoals.measurements,
      ...(partialGoals.measurements || {}),
      targets: {
        ...(existingGoals.measurements?.targets || {}),
        ...(partialGoals.measurements?.targets || {}),
      },
    },
    nutrition: {
      ...existingGoals.nutrition,
      ...(partialGoals.nutrition || {}),
    },
    recovery: {
      ...existingGoals.recovery,
      ...(partialGoals.recovery || {}),
    },
    _ts: Date.now(),
  }

  // Auto-generate milestones if target changed
  if (
    merged.targetWeightKg &&
    (merged.targetWeightKg !== existingGoals.targetWeightKg || !merged.milestones?.length)
  ) {
    const startW = merged.startWeightKg || (prevS?.bodyweight?.length ? prevS.bodyweight[0].w : merged.targetWeightKg)
    merged.milestones = generateMilestones(startW, merged.targetWeightKg, merged.type)
  }

  return merged
}
