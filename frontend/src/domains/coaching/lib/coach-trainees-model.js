// Pure model for the coach trainees screen: filtering, session quota, plan/week builders,
// nutrition and goals payloads, and the trainee factories. No store or React here, so the hook
// keeps only state, effects and toasts.
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { exerciseNameFor } from '@shared/lib/i18n/i18n.js'
import { EXIDX } from '@domains/exercises/lib/exercises.js'
import { generateMilestones } from '@domains/goals/lib/goals-model.js'

const DEFAULT_WEEK_DAYS = ['6', '0', '1', '2', '3', '4']

export function filterTrainees(list, { searchQuery = '', tierFilter = 'all', churnRiskFilter = 'all', traineeFilter = 'all' } = {}) {
  return list.filter(t => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      const match =
        t.name.toLowerCase().includes(q) ||
        t.goal.toLowerCase().includes(q) ||
        t.phone.includes(q)
      if (!match) return false
    }
    if (tierFilter !== 'all' && t.membershipTier !== tierFilter) return false
    if (churnRiskFilter !== 'all' && t.churnRiskLevel !== churnRiskFilter) return false
    if (traineeFilter === 'needs_renewal' && t.planStatus !== 'needs_renewal') return false
    if (traineeFilter === 'active' && t.planStatus !== 'active') return false
    if (traineeFilter === 'expired' && t.planStatus !== 'expired') return false
    if (traineeFilter === 'pending_checkin' && !t.hasPendingCheckin) return false
    return true
  })
}

export function punchSessionQuota(trainee) {
  const currentQuota = trainee.sessionQuota || {
    totalPackageSessions: 12,
    completedSessions: 0,
    remainingSessions: 12,
  }
  if (currentQuota.remainingSessions <= 0) return { trainee, ended: true, remaining: 0 }
  const sessionQuota = {
    ...currentQuota,
    completedSessions: currentQuota.completedSessions + 1,
    remainingSessions: Math.max(0, currentQuota.remainingSessions - 1),
    attendedInGymCount: (currentQuota.attendedInGymCount || 0) + 1,
  }
  return {
    trainee: { ...trainee, sessionQuota, daysSinceLastSession: 0, churnRiskLevel: 'low' },
    ended: false,
    remaining: sessionQuota.remainingSessions,
  }
}

export function extendTraineePlan(trainee) {
  const prevQuota = trainee.sessionQuota || { totalPackageSessions: 12, completedSessions: 0, remainingSessions: 0 }
  return {
    ...trainee,
    planStatus: 'active',
    planExpiryDays: (trainee.planExpiryDays || 0) + 28,
    churnRiskLevel: 'low',
    sessionQuota: {
      ...prevQuota,
      totalPackageSessions: prevQuota.totalPackageSessions + 12,
      remainingSessions: prevQuota.remainingSessions + 12,
    },
  }
}

export function buildWeekPlanFromDays(days, trainee) {
  const routines = days.map((d, i) => {
    const routineId = `routine_coach_${trainee.id}_${i + 1}`
    return {
      id: routineId,
      name: d.title || `جلسه ${toPersianDigits(i + 1)}`,
      emoji: 'dumbbell',
      color: i % 2 === 0 ? 'var(--accent)' : 'var(--blue)',
      ex: (d.exercises || []).map(ex => {
        const catEx = EXIDX[ex.id]
        const exName = catEx ? exerciseNameFor(catEx) : (ex.name || 'حرکت ورزشی')
        const numSets = Number(ex.sets) || 3
        return {
          id: ex.id,
          name: exName,
          sets: numSets,
          reps: String(ex.reps || '10-12'),
          weight: ex.load ? Number(String(ex.load).replace(/[^\d.]/g, '')) || 0 : 0,
          load: ex.load || '',
          restSec: Number(ex.restSec) || 90,
          rpe: ex.rpe || '8',
          cue: ex.cue || '',
          setType: ex.setType || 'normal',
          supersetGroup: ex.supersetGroup || null,
          supersetOrder: ex.supersetOrder || null,
          interExerciseRestSec: Number(ex.interExerciseRestSec) || 0,
          interRoundRestSec: Number(ex.interRoundRestSec) || Number(ex.restSec) || 90,
        }
      }),
    }
  })

  const week = {}
  routines.forEach((r, idx) => {
    week[DEFAULT_WEEK_DAYS[idx % DEFAULT_WEEK_DAYS.length]] = [r.id]
  })

  return {
    routines,
    week,
    rotation: {
      id: `rot_${trainee.id}_${Date.now()}`,
      label: trainee.currentPlanName || `برنامه اختصاصی ${trainee.name}`,
      phase: trainee.periodizationPhase || 'hypertrophy',
      sequence: routines.map(r => r.id),
    },
    nutrition: trainee.nutrition || null,
  }
}

export function buildDaysFromRoutineBank(item) {
  return (item.plan?.routines || []).map((r, rIdx) => ({
    dayId: `day_${Date.now()}_${rIdx}`,
    title: r.name || `جلسه ${toPersianDigits(rIdx + 1)}`,
    targetMuscles: r.name || 'عضلات هدف',
    exercises: (r.ex || []).map(exTuple => {
      const exId = Array.isArray(exTuple) ? exTuple[0] : exTuple.id
      const sets = Array.isArray(exTuple) ? exTuple[1] : exTuple.sets
      const reps = Array.isArray(exTuple) ? exTuple[2] : exTuple.reps
      const load = Array.isArray(exTuple) ? exTuple[3] : exTuple.load
      const catEx = EXIDX[exId]
      const exName = catEx ? exerciseNameFor(catEx) : (typeof exId === 'string' ? exId : 'حرکت ورزشی')
      return {
        id: String(exId),
        name: exName,
        sets: Number(sets) || 3,
        reps: String(reps || '10-12'),
        rpe: '8',
        restSec: 75,
        load: load ? `${load}kg` : '',
        setType: 'normal',
        cue: catEx?.instructions?.[0] || 'فرم استاندارد و تمرکز بر دامنه کامل حرکتی',
      }
    }),
  }))
}

export function normalizeSupplements(supplements) {
  return (supplements || []).map((s, idx) => ({
    id: s.id || `sup_${Date.now()}_${idx}`,
    name: s.name,
    dosage: s.dosage || '۱ واحد',
    timing: s.timing || 'همراه با وعده',
    method: s.method || 'همراه با آب',
    scheduleDays: 'everyday',
    notes: s.notes || '',
  }))
}

const SERVER_TRAINEE_DEFAULTS = () => ({
  workoutDays: [],
  nutrition: { targetCalories: 2400, proteinGrams: 165, carbsGrams: 240, fatsGrams: 65, waterTargetLiters: 3 },
  billing: { subscriptionStatus: 'active', monthlyTuitionToman: 1400000, cycleEndDate: '۱۴۰۵/۰۲/۱۵', daysRemaining: 30, receipts: [] },
  notes: { injuries: 'ندارد', prohibitedExercises: 'ندارد', coachLogs: [] },
})

export function mergeServerTrainee(existing, serverT) {
  return { ...SERVER_TRAINEE_DEFAULTS(), ...existing, ...serverT }
}

export function makeTrainee(form) {
  return {
    id: `tr_${Date.now()}`,
    name: form.name,
    initials: form.name.slice(0, 2),
    age: Number(form.age) || 25,
    phone: form.phone || '۰۹xxxxxxxxx',
    goal: form.goal || 'آمادگی جسمانی',
    level: 'تازه‌وارد',
    membershipTier: form.tier,
    planStatus: 'active',
    planExpiryDays: 30,
    currentPlanName: 'دوره جدید',
    split: 'فول بادی',
    daysPerWeek: 3,
    daysSinceLastSession: 0,
    churnRiskLevel: 'low',
    sessionQuota: {
      totalPackageSessions: form.packageSessions || 12,
      completedSessions: 0,
      remainingSessions: form.packageSessions || 12,
      attendedInGymCount: 0,
      onlineCheckinCount: 0,
    },
    biometrics: { weightKg: 70, bodyFatPct: 18, muscleMassKg: 32, bmi: 22 },
    biopadSync: { sleepAvgHours: 7, waterAvgLiters: 2.5, recoveryBattery: 80, strainAvgRpe: 7 },
    workoutDays: [],
    nutrition: { targetCalories: 2300, proteinGrams: 140, carbsGrams: 260, fatsGrams: 60, waterTargetLiters: 3 },
    billing: { subscriptionStatus: 'active', monthlyTuitionToman: 2000000, cycleEndDate: '۱۴۰۵/۰۲/۳۰', daysRemaining: 30, receipts: [] },
    notes: { injuries: '', prohibitedExercises: '', coachLogs: [] },
  }
}

export function nutritionSync(trainee, nutrition, dietPlan, now = Date.now()) {
  const supplementList = nutrition.supplements || dietPlan?.supplements || []
  const supplementIds = supplementList.map(s => s.id || s.name)
  const coachLabel = trainee?.coachName || 'مربی رسمی بیو پاد'
  return {
    supplementList,
    supplementIds,
    traineePatch: {
      nutrition: {
        ...nutrition,
        supplements: supplementList,
        prescribedSupplements: supplementList,
      },
      dietPlan: {
        ...dietPlan,
        supplements: supplementList,
      },
      profile: {
        ...(trainee.profile || {}),
        supplements: supplementIds,
        prescribedSupplements: supplementList,
        _ts: now,
      },
    },
    storePatch: {
      dietPlan: dietPlan ? {
        ...dietPlan,
        supplements: supplementList,
        isCoachPrescribed: true,
        coachName: coachLabel,
        coachId: trainee?.coachId || '',
        prescribedAt: dietPlan.prescribedAt || new Date(now).toISOString(),
      } : null,
      caloriesGoals: {
        calories: nutrition.targetCalories,
        protein: nutrition.proteinGrams,
        carbs: nutrition.carbsGrams,
        fat: nutrition.fatsGrams,
        isCoachLocked: true,
        coachName: coachLabel,
      },
      nutritionTargets: {
        calories: nutrition.targetCalories,
        protein: nutrition.proteinGrams,
        carbs: nutrition.carbsGrams,
        fat: nutrition.fatsGrams,
        water: nutrition.waterTargetLiters,
        isCoachLocked: true,
        coachName: coachLabel,
      },
      nutritionPresets: supplementList.map(s => ({
        id: s.name,
        name: s.name,
        amount: s.dosage,
        note: s.timing,
        method: s.method,
      })),
      ts: now,
    },
  }
}

export function goalsSync(trainee, roadmap, coachLabel, currentBw, now = Date.now()) {
  const goalsDelta = {
    type: roadmap.goalType || 'fat_loss',
    targetWeightKg: roadmap.targetWeight,
    weeklyPaceKg: roadmap.weeklyRate,
    habits: {
      workoutDaysPerWeek: roadmap.workout?.workoutDaysPerWeek || 4,
      dailyCalories: roadmap.nutrition?.targetCalories,
      dailyProteinG: roadmap.nutrition?.proteinGrams,
      dailyWaterMl: Math.round((roadmap.nutrition?.waterTargetLiters || 3) * 1000),
      dailySleepHours: roadmap.lifestyle?.dailySleepHours || 8,
      dailySteps: roadmap.lifestyle?.dailySteps || 10000,
    },
    measurements: { targetBfp: roadmap.targetBfp },
    performance: {
      target1RM: {
        bench_press: { labelFa: 'پرس سینه هالتر', targetKg: roadmap.workout?.target1RM?.benchPress },
        squat: { labelFa: 'اسکوات پا', targetKg: roadmap.workout?.target1RM?.squat },
        deadlift: { labelFa: 'ددلیفت رومانیایی/کلاسیک', targetKg: roadmap.workout?.target1RM?.deadlift },
      },
    },
    coachPrescription: {
      coachName: coachLabel,
      coachNotes: roadmap.coachNotes,
      assignedAt: new Date(now).toISOString(),
    },
    _ts: now,
  }
  if (roadmap.estimatedWeeks) {
    goalsDelta.targetDate = new Date(now + roadmap.estimatedWeeks * 7 * 86400000).toISOString()
  }
  if (roadmap.targetWeight) {
    goalsDelta.milestones = generateMilestones(currentBw, roadmap.targetWeight, roadmap.goalType || 'fat_loss')
  }

  const profileDelta = {
    targetWeight: roadmap.targetWeight,
    targetWeightKg: roadmap.targetWeight,
    targetBodyFat: roadmap.targetBfp,
  }
  if (roadmap.nutrition?.waterTargetLiters) {
    profileDelta.dailyWaterMl = Math.round(roadmap.nutrition.waterTargetLiters * 1000)
  }

  const caloriesGoals = roadmap.nutrition ? {
    calories: roadmap.nutrition.targetCalories,
    protein: roadmap.nutrition.proteinGrams,
    carbs: roadmap.nutrition.carbsGrams,
    fat: roadmap.nutrition.fatsGrams,
    waterLiters: roadmap.nutrition.waterTargetLiters,
  } : null

  return {
    traineePatch: {
      goalTargetWeight: roadmap.targetWeight,
      weeklyRate: roadmap.weeklyRate,
      targetBfp: roadmap.targetBfp,
      goalType: roadmap.goalType,
      goals: {
        ...roadmap,
        coachName: coachLabel,
        assignedAt: new Date(now).toISOString(),
      },
      nutrition: {
        ...trainee.nutrition,
        ...(roadmap.nutrition || {}),
      },
      workoutGoals: roadmap.workout,
      lifestyleGoals: roadmap.lifestyle,
    },
    goalsDelta,
    profileDelta,
    caloriesGoals,
    nutritionMerge: roadmap.nutrition ? {
      targetCalories: roadmap.nutrition.targetCalories,
      proteinGrams: roadmap.nutrition.proteinGrams,
      carbsGrams: roadmap.nutrition.carbsGrams,
      fatsGrams: roadmap.nutrition.fatsGrams,
      waterTargetLiters: roadmap.nutrition.waterTargetLiters,
    } : null,
    targetW: roadmap.targetWeight,
  }
}
