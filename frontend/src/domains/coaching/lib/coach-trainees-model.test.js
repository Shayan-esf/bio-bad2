import { describe, expect, it } from 'vitest'
import {
  buildDaysFromRoutineBank,
  buildWeekPlanFromDays,
  extendTraineePlan,
  filterTrainees,
  goalsSync,
  makeTrainee,
  mergeServerTrainee,
  normalizeSupplements,
  nutritionSync,
  punchSessionQuota,
} from './coach-trainees-model.js'

const trainee = (extra = {}) => ({
  id: 'tr_1',
  name: 'سهراب مرادی',
  goal: 'افزایش حجم',
  phone: '۰۹۱۲۳۴۵۶۷۸۹',
  membershipTier: 'private',
  planStatus: 'active',
  churnRiskLevel: 'low',
  hasPendingCheckin: false,
  nutrition: { targetCalories: 2400, proteinGrams: 160, carbsGrams: 250, fatsGrams: 70, waterTargetLiters: 3 },
  workoutDays: [],
  ...extra,
})

describe('filterTrainees', () => {
  const list = [
    trainee({ id: 'a', name: 'سارا', goal: 'چربی سوزی', phone: '۰۹۱۲۰۰۰۰۰۰۱', membershipTier: 'group', churnRiskLevel: 'high', hasPendingCheckin: true }),
    trainee({ id: 'b', name: 'نیما', goal: 'افزایش قدرت', phone: '۰۹۱۲۰۰۰۰۰۰۲', planStatus: 'expired', churnRiskLevel: 'medium' }),
    trainee({ id: 'c', name: 'پویا', planStatus: 'needs_renewal' }),
  ]

  it('matches name, goal and phone case-insensitively', () => {
    expect(filterTrainees(list, { searchQuery: 'سارا' }).map(t => t.id)).toEqual(['a'])
    expect(filterTrainees(list, { searchQuery: 'قدرت' }).map(t => t.id)).toEqual(['b'])
    expect(filterTrainees(list, { searchQuery: '۰۰۰۲' }).map(t => t.id)).toEqual(['b'])
    expect(filterTrainees(list, { searchQuery: 'چیزی که نیست' })).toEqual([])
  })

  it('narrows by tier, churn risk, plan status and pending check-in', () => {
    expect(filterTrainees(list, { tierFilter: 'group' }).map(t => t.id)).toEqual(['a'])
    expect(filterTrainees(list, { churnRiskFilter: 'medium' }).map(t => t.id)).toEqual(['b'])
    expect(filterTrainees(list, { traineeFilter: 'expired' }).map(t => t.id)).toEqual(['b'])
    expect(filterTrainees(list, { traineeFilter: 'needs_renewal' }).map(t => t.id)).toEqual(['c'])
    expect(filterTrainees(list, { traineeFilter: 'active' }).map(t => t.id)).toEqual(['a'])
    expect(filterTrainees(list, { traineeFilter: 'pending_checkin' }).map(t => t.id)).toEqual(['a'])
  })

  it('returns everyone with no filters', () => {
    expect(filterTrainees(list)).toHaveLength(3)
  })
})

describe('session quota', () => {
  it('takes one session and clears the churn signal', () => {
    const t = trainee({ sessionQuota: { totalPackageSessions: 12, completedSessions: 3, remainingSessions: 9, attendedInGymCount: 2 }, daysSinceLastSession: 9, churnRiskLevel: 'high' })
    const { trainee: next, ended, remaining } = punchSessionQuota(t)
    expect(ended).toBe(false)
    expect(remaining).toBe(8)
    expect(next.sessionQuota).toMatchObject({ completedSessions: 4, remainingSessions: 8, attendedInGymCount: 3 })
    expect(next.daysSinceLastSession).toBe(0)
    expect(next.churnRiskLevel).toBe('low')
  })

  it('refuses to go below zero and reports the end of the package', () => {
    const t = trainee({ sessionQuota: { totalPackageSessions: 12, completedSessions: 12, remainingSessions: 0 } })
    const { trainee: next, ended } = punchSessionQuota(t)
    expect(ended).toBe(true)
    expect(next).toBe(t)
  })

  it('assumes a fresh 12-session package when none is recorded', () => {
    const { trainee: next } = punchSessionQuota(trainee())
    expect(next.sessionQuota).toMatchObject({ totalPackageSessions: 12, completedSessions: 1, remainingSessions: 11 })
  })

  it('extends a plan by four weeks and twelve sessions', () => {
    const next = extendTraineePlan(trainee({
      planStatus: 'expired',
      planExpiryDays: 3,
      churnRiskLevel: 'high',
      sessionQuota: { totalPackageSessions: 12, completedSessions: 12, remainingSessions: 0 },
    }))
    expect(next.planStatus).toBe('active')
    expect(next.planExpiryDays).toBe(31)
    expect(next.churnRiskLevel).toBe('low')
    expect(next.sessionQuota).toMatchObject({ totalPackageSessions: 24, remainingSessions: 12 })
  })
})

describe('plan builders', () => {
  it('turns trainee days into routines, a week and a rotation', () => {
    const plan = buildWeekPlanFromDays([
      { title: 'Push', exercises: [{ id: 'not-in-catalog', name: 'پرس', sets: 4, reps: '8', load: '60kg', restSec: 120 }] },
      { exercises: [] },
    ], trainee({ currentPlanName: 'هایپرتروفی', periodizationPhase: 'strength' }))

    expect(plan.routines.map(r => r.id)).toEqual(['routine_coach_tr_1_1', 'routine_coach_tr_1_2'])
    expect(plan.routines[1].name).toBe('جلسه ۲')
    expect(plan.routines[0].ex[0]).toMatchObject({ id: 'not-in-catalog', name: 'پرس', sets: 4, weight: 60, restSec: 120, rpe: '8' })
    expect(plan.week).toEqual({ 6: ['routine_coach_tr_1_1'], 0: ['routine_coach_tr_1_2'] })
    expect(plan.rotation).toMatchObject({ label: 'هایپرتروفی', phase: 'strength', sequence: ['routine_coach_tr_1_1', 'routine_coach_tr_1_2'] })
  })

  it('reads routine-bank plans with tuple and object exercises', () => {
    const days = buildDaysFromRoutineBank({
      plan: { routines: [{ name: 'Legs', ex: [['e1', 5, '5', 100], { id: 'e2', sets: 3, reps: '12', load: 20 }] }] },
    })
    expect(days).toHaveLength(1)
    expect(days[0].title).toBe('Legs')
    expect(days[0].exercises[0]).toMatchObject({ id: 'e1', sets: 5, reps: '5', load: '100kg', restSec: 75 })
    expect(days[0].exercises[1]).toMatchObject({ id: 'e2', sets: 3, reps: '12', load: '20kg' })
  })
})

describe('trainee factories', () => {
  it('merges a server trainee over the local copy without inventing records', () => {
    const merged = mergeServerTrainee({ name: 'سارا', goal: 'قدرت' }, { id: 'srv_1', phone: '۰۹۱۲' })
    expect(merged).toMatchObject({ id: 'srv_1', name: 'سارا', goal: 'قدرت', phone: '۰۹۱۲' })
    expect(merged.workoutDays).toEqual([])
    expect(merged.nutrition).toBeUndefined()
    expect(merged.billing).toBeUndefined()
    expect(merged.notes.injuries).toBe('')

    const withServerData = mergeServerTrainee({}, { id: 'srv_2', billing: { subscriptionStatus: 'active', monthlyTuitionToman: 900000 } })
    expect(withServerData.billing).toMatchObject({ subscriptionStatus: 'active', monthlyTuitionToman: 900000 })
  })

  it('builds a new trainee from the intake form', () => {
    const t = makeTrainee({ name: 'آرمان', age: '31', phone: '۰۹۱۲۰۰۰', goal: 'حجم', tier: 'private', packageSessions: 8 })
    expect(t.id).toMatch(/^tr_\d+$/)
    expect(t).toMatchObject({ name: 'آرمان', initials: 'آر', age: 31, membershipTier: 'private', planStatus: 'active' })
    expect(t.sessionQuota).toMatchObject({ totalPackageSessions: 8, remainingSessions: 8 })
  })

  it('does not seed measurements, telemetry, prescription or money for a new trainee', () => {
    const t = makeTrainee({ name: 'ناشناس', age: '', phone: '', goal: '', tier: 'semi_private' })
    expect(t.age).toBeNull()
    expect(t.phone).toBe('')
    expect(t.goal).toBe('')
    expect(t.biometrics).toEqual({})
    expect(t.biopadSync).toBeUndefined()
    expect(t.nutrition).toEqual({})
    expect(t.billing.receipts).toEqual([])
    expect(t.billing.monthlyTuitionToman).toBe(0)
    expect(t.billing.subscriptionStatus).toBe('none')
    expect(t.sessionQuota).toMatchObject({ totalPackageSessions: 12, remainingSessions: 12 })
  })

  it('normalizes supplement rows with defaults', () => {
    const list = normalizeSupplements([{ name: 'وی پروتئین' }, { name: 'کراتین', dosage: '۵ گرم' }])
    expect(list[0]).toMatchObject({ name: 'وی پروتئین', dosage: '۱ واحد', timing: 'همراه با وعده', scheduleDays: 'everyday' })
    expect(list[1]).toMatchObject({ dosage: '۵ گرم' })
    expect(normalizeSupplements()).toEqual([])
  })
})

describe('nutrition sync payloads', () => {
  const nutrition = { targetCalories: 2500, proteinGrams: 180, carbsGrams: 260, fatsGrams: 70, waterTargetLiters: 3.5, supplements: [{ name: 'کراتین', dosage: '۵ گرم' }] }

  it('locks the trainee and the device to the coach targets', () => {
    const sync = nutritionSync(trainee({ coachName: 'مربی احمدی', coachId: 'coach_7' }), nutrition, { title: 'رژیم حجم' }, 1700000000000)
    expect(sync.supplementIds).toEqual(['کراتین'])
    expect(sync.traineePatch.nutrition).toMatchObject({ targetCalories: 2500, prescribedSupplements: nutrition.supplements })
    expect(sync.traineePatch.dietPlan).toMatchObject({ title: 'رژیم حجم', supplements: nutrition.supplements })
    expect(sync.storePatch.dietPlan).toMatchObject({ isCoachPrescribed: true, coachName: 'مربی احمدی', coachId: 'coach_7' })
    expect(sync.storePatch.caloriesGoals).toMatchObject({ calories: 2500, isCoachLocked: true })
    expect(sync.storePatch.nutritionTargets).toMatchObject({ water: 3.5, isCoachLocked: true })
    expect(sync.storePatch.nutritionPresets).toEqual([{ id: 'کراتین', name: 'کراتین', amount: '۵ گرم', note: undefined, method: undefined }])
  })

  it('keeps supplements from the nutrition object without a diet plan', () => {
    const sync = nutritionSync(trainee(), nutrition, null)
    expect(sync.supplementList).toHaveLength(1)
    expect(sync.storePatch.dietPlan).toBeNull()
  })
})

describe('goals sync payloads', () => {
  const roadmap = {
    goalType: 'fat_loss',
    targetWeight: 72,
    weeklyRate: 0.5,
    targetBfp: 15,
    estimatedWeeks: 8,
    coachNotes: 'کالری را کم کن',
    nutrition: { targetCalories: 1900, proteinGrams: 140, carbsGrams: 180, fatsGrams: 60, waterTargetLiters: 3.2 },
    workout: { workoutDaysPerWeek: 4, target1RM: { benchPress: 100 } },
    lifestyle: { dailySleepHours: 7, dailySteps: 9000 },
  }

  it('maps the roadmap into trainee, goals and device state', () => {
    const sync = goalsSync(trainee(), roadmap, 'مربی احمدی', 80, 1700000000000)
    expect(sync.traineePatch).toMatchObject({ goalTargetWeight: 72, targetBfp: 15, goalType: 'fat_loss' })
    expect(sync.traineePatch.goals).toMatchObject({ coachName: 'مربی احمدی', assignedAt: new Date(1700000000000).toISOString() })
    expect(sync.goalsDelta).toMatchObject({ type: 'fat_loss', targetWeightKg: 72, weeklyPaceKg: 0.5 })
    expect(sync.goalsDelta.habits).toMatchObject({ workoutDaysPerWeek: 4, dailySleepHours: 7, dailySteps: 9000 })
    expect(sync.goalsDelta.performance.target1RM.bench_press.targetKg).toBe(100)
    expect(sync.goalsDelta.milestones.length).toBeGreaterThan(0)
    expect(sync.profileDelta).toMatchObject({ targetWeight: 72, targetWeightKg: 72, targetBodyFat: 15, dailyWaterMl: 3200 })
    expect(sync.caloriesGoals).toMatchObject({ calories: 1900, waterLiters: 3.2 })
    expect(sync.nutritionMerge).toMatchObject({ targetCalories: 1900, waterTargetLiters: 3.2 })
    expect(sync.targetW).toBe(72)
  })

  it('leaves targetDate alone when no estimate is given and skips milestones without a target', () => {
    const sync = goalsSync(trainee(), { goalType: 'maintain', coachNotes: '' }, 'مربی', 70, 1700000000000)
    expect(sync.goalsDelta.targetDate).toBeUndefined()
    expect(sync.goalsDelta.milestones).toBeUndefined()
    expect(sync.caloriesGoals).toBeNull()
  })
})
