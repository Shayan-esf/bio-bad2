import { describe, it, expect } from 'vitest'
import { EXIDX } from '../../exercises/lib/exercises.js'
import { FOCUSED_PLAN_BANK } from './trial-plan-templates.js'
import {
  buildTailoredTrialPlan,
  getTrialPlanSummary,
  applyTrialPlanToStore,
  savePlanToRoutineBank,
  getPresetTrialPlans,
  getRoutineBankCatalog,
  PERSIAN_WEEK_DAYS,
} from './trial-plan.js'

describe('Trial Workout Program Engine (trial-plan.js)', () => {
  it('selects every detailed goal from the bank and schedules valid exercises', () => {
    for (const entry of FOCUSED_PLAN_BANK) {
      const plan = buildTailoredTrialPlan({ goal: entry.goal, goalDetail: entry.detail, workoutDaysPerWeek: 3, experienceYears: 3, trainingIntensity: 'moderate' })
      expect(plan.planType).toBe(entry.key)
      expect(plan.schedule).toHaveLength(3)
      for (const routine of plan.routines) {
        for (const exercise of routine.ex) expect(EXIDX[exercise.id], exercise.id).toBeDefined()
      }
    }
    expect(getRoutineBankCatalog({})).toHaveLength(74)
  })

  it('provides 48 ready variants for main goals, weekly frequency and duration', () => {
    const variants = getRoutineBankCatalog({}).filter(item => item.key.startsWith('ready_'))
    expect(variants).toHaveLength(48)
    expect(new Set(variants.map(item => item.key)).size).toBe(48)
    for (const variant of variants) {
      const [, , days, minutes] = variant.key.match(/^ready_(.+)_(\d+)_(\d+)$/)
      expect(variant.plan.schedule).toHaveLength(Number(days))
      expect(variant.estimatedMinutesPerSession).toBe(Number(minutes))
      expect(variant.plan.routines.every(routine => routine.ex.length === ({ 30: 3, 45: 4, 60: 5 })[minutes])).toBe(true)
    }
  })

  it('builds every questionnaire combination with the requested days and session length', () => {
    for (const entry of FOCUSED_PLAN_BANK) {
      for (const days of [2, 3, 4, 5]) for (const minutes of [30, 45, 60]) {
        for (const intensity of ['light', 'moderate', 'high']) for (const experience of [0, 1, 3, 5]) {
          const plan = buildTailoredTrialPlan({ goal: entry.goal, goalDetail: entry.detail, workoutDaysPerWeek: days, sessionDurationMinutes: minutes, trainingIntensity: intensity, experienceYears: experience })
          expect(plan.schedule).toHaveLength(days)
          expect(new Set(plan.schedule.map(item => item.day)).size).toBe(days)
          expect(plan.routines.every(routine => routine.ex.length === ({ 30: 3, 45: 4, 60: 5 })[minutes])).toBe(true)
        }
      }
    }
  })
  it('selects a goal-specific bank while preserving the requested weekly schedule', () => {
    const strength = buildTailoredTrialPlan({ goal: 'strength', goalDetail: 'foundation', workoutDaysPerWeek: 4, experienceYears: 2 })
    const conditioning = buildTailoredTrialPlan({ goal: 'fitness', goalDetail: 'conditioning', workoutDaysPerWeek: 3, experienceYears: 3, trainingIntensity: 'high' })
    const beginner = buildTailoredTrialPlan({ goal: 'fitness', goalDetail: 'conditioning', workoutDaysPerWeek: 3, experienceYears: 0, trainingIntensity: 'light' })
    expect(strength.planType).toBe('strength_foundation')
    expect(strength.schedule).toHaveLength(4)
    expect(conditioning.planType).toBe('fitness_conditioning')
    expect(beginner.routines.some(routine => routine.key.startsWith('trial-fatloss'))).toBe(false)
  })
  it('generates 3-day Full Body trial plan as default', () => {
    const profile = {}
    const plan = buildTailoredTrialPlan(profile)

    expect(plan.planType).toBe('full-body')
    expect(plan.routines.length).toBe(3)
    expect(plan.schedule.length).toBe(3)
    // Check Persian week days: Saturday(6), Monday(1), Wednesday(3)
    const days = plan.schedule.map(s => s.day)
    expect(days).toContain(PERSIAN_WEEK_DAYS.SATURDAY)
    expect(days).toContain(PERSIAN_WEEK_DAYS.MONDAY)
    expect(days).toContain(PERSIAN_WEEK_DAYS.WEDNESDAY)
  })

  it('adapts to 4 days per week (Upper / Lower)', () => {
    const profile = { workoutDaysPerWeek: 4, goal: 'hypertrophy' }
    const plan = buildTailoredTrialPlan(profile)

    expect(plan.planType).toBe('upper-lower')
    expect(plan.routines.length).toBe(4)
    expect(plan.schedule.length).toBe(4)
    expect(plan.routines[0].name).toContain('بالاتنه')
    expect(plan.routines[1].name).toContain('پایین‌تنه')
  })

  it('adapts to 5 days per week (Push / Pull / Legs)', () => {
    const profile = { workoutDaysPerWeek: 5, goal: 'hypertrophy' }
    const plan = buildTailoredTrialPlan(profile)

    expect(plan.planType).toBe('ppl')
    expect(plan.routines.length).toBe(3)
    expect(plan.schedule.length).toBe(5)
  })

  it('adjusts reps for strength vs fat loss goals', () => {
    const strengthPlan = buildTailoredTrialPlan({ goal: 'strength', workoutDaysPerWeek: 3 })
    const fatLossPlan = buildTailoredTrialPlan({ goal: 'fat_loss', workoutDaysPerWeek: 3 })

    const strengthReps = strengthPlan.routines[0].ex[0].reps
    const fatLossReps = fatLossPlan.routines[0].ex[0].reps

    expect(strengthReps).toBeLessThanOrEqual(6)
    expect(fatLossReps).toBeGreaterThanOrEqual(12)
  })

  it('generates summary for UI cards', () => {
    const profile = { goal: 'hypertrophy', workoutDaysPerWeek: 3 }
    const summary = getTrialPlanSummary(profile)

    expect(summary.title).toContain('۳ روزه')
    expect(summary.goalLabel).toBe('عضله‌سازی و فرم‌دهی')
    expect(summary.daysCount).toBe(3)
    expect(summary.totalExercises).toBeGreaterThan(0)
    expect(summary.isTailored).toBe(true)
  })

  it('returns null goalLabel when profile goal is not set', () => {
    const summary = getTrialPlanSummary({})
    expect(summary.goalLabel).toBe(null)
  })

  it('applies plan to store correctly', () => {
    const mockState = { routines: [], week: {} }
    const update = fn => fn(mockState)
    const plan = buildTailoredTrialPlan({ workoutDaysPerWeek: 3 })

    let toastMessage = null
    const toast = msg => { toastMessage = msg }

    const success = applyTrialPlanToStore(update, plan, toast, true)

    expect(success).toBe(true)
    expect(mockState.routines.length).toBe(3)
    expect(Object.keys(mockState.week).length).toBe(3)
    expect(mockState.trialPlanAdopted).toBe(true)
    expect(toastMessage).toContain('برنامه آزمایشی')
  })

  it('saves trial plan to routine bank without modifying week schedule', () => {
    const existingWeek = { 6: ['existing_routine_id'] }
    const mockState = { routines: [], week: { ...existingWeek } }
    const update = fn => fn(mockState)
    const plan = buildTailoredTrialPlan({ workoutDaysPerWeek: 4 })

    let toastMessage = null
    const toast = msg => { toastMessage = msg }

    const success = savePlanToRoutineBank(update, plan, toast, true)

    expect(success).toBe(true)
    expect(mockState.routines.length).toBe(4)
    // Week schedule must remain unchanged
    expect(mockState.week).toEqual(existingWeek)
    expect(toastMessage).toContain('بانک برنامه‌ها')
  })

  it('provides all preset trial splits via getPresetTrialPlans', () => {
    const presets = getPresetTrialPlans({ goal: 'hypertrophy' })
    expect(presets.length).toBeGreaterThanOrEqual(4)
    expect(presets[0].plan.routines.length).toBeGreaterThan(0)
  })

  it('generates the workout routine bank catalog', () => {
    const catalog = getRoutineBankCatalog({
      workoutDaysPerWeek: 4,
      workoutLocation: 'commercial_gym',
      goal: 'hypertrophy',
    })

    expect(catalog.length).toBe(74)

    const categories = new Set(catalog.map(c => c.category))
    expect(categories.has('splits')).toBe(true)
    expect(categories.has('equipment')).toBe(true)
    expect(categories.has('goals')).toBe(true)

    // Recommended matching for 4 days
    const ul4 = catalog.find(c => c.key === 'split_ul4')
    expect(ul4).toBeDefined()
    expect(ul4.isRecommended).toBe(true)

    // 6-day Arnold Split structure
    const arnold = catalog.find(c => c.key === 'split_arnold6')
    expect(arnold).toBeDefined()
    expect(arnold.daysPerWeek).toBe(6)
    expect(arnold.plan.routines.length).toBe(3)

    // 5x5 Strength structure
    const str5x5 = catalog.find(c => c.key === 'goal_strength_5x5')
    expect(str5x5).toBeDefined()
    expect(str5x5.plan.routines[0].ex[0].reps).toBe(5)

    // Joint-friendly recommendation when injuries present
    const injuredCatalog = getRoutineBankCatalog({
      injuryZones: ['knee', 'lower_back'],
    })
    const jointPlan = injuredCatalog.find(c => c.key === 'goal_joint_friendly')
    expect(jointPlan.isRecommended).toBe(true)
  })
})
