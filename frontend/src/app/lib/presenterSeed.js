// Builds the best-case sample state for Presenter Mode.
// Combines the 12-week progressive workout/bodyweight/measurement history from demoSeed
// with today's Persian meals, hydration, readiness, sleep, and a guaranteed today routine
// so every visible component renders in its cleanest, most compelling presentation state.

import { todayISO, isoOf } from '@shared/lib/i18n/format.js'
import { freshState } from '@store/core/state.js'
import { buildDemoState } from './demoSeed.js'
import { buildPresenterAddonsMap } from './presenter.js'
import { withWaterLogged } from '@domains/nutrition/lib/hydration/hydration-model.js'
import { DEFAULT_THEME_PACK, resolveThemePackId } from './theme-registry.js'

export function buildPresenterState(currentS = null) {
  const base = freshState()
  const demo = buildDemoState()
  const today = todayISO()
  const now = new Date()
  const todayDow = now.getDay() // 0 = Sun .. 6 = Sat

  const S = Object.assign(base, demo)

  // Preserve visual appearance choices so live theme switching works seamlessly in Presenter Mode.
  S.lang = currentS?.lang || 'fa'
  S.langAuto = false
  S.theme = currentS?.theme || 'light'
  S.themePack = resolveThemePackId(currentS) || DEFAULT_THEME_PACK
  S.accent = currentS?.accent || 'lime'
  if (currentS?.accentCustom) S.accentCustom = currentS.accentCustom

  // Keep top shell clean: hide connection/local banners and gym check-in noise.
  S.connStatus = false
  S.connLocal = false
  S.checkIn = false
  S.showWeightCard = true

  // Guarantee today ALWAYS has a scheduled routine (and is ready to start, not already finished)
  // so TodayWorkoutHeroCard renders in its sharpest planned-workout state.
  const pushRoutine = S.routines?.[0]
  const pullRoutine = S.routines?.[1]
  const legsRoutine = S.routines?.[2]
  if (pushRoutine && pullRoutine && legsRoutine) {
    const dayOffset = offset => (todayDow + offset + 7) % 7
    S.week = {
      [dayOffset(0)]: [pushRoutine.id],
      [dayOffset(-2)]: [pullRoutine.id],
      [dayOffset(-4)]: [legsRoutine.id],
      [dayOffset(2)]: [pullRoutine.id],
    }
    // Remove any demo workout stamped on `today` itself so the hero card invites starting today's session.
    S.workouts = (S.workouts || []).filter(w => w?.d !== today)
    // Ensure at least 2 recent sessions exist earlier in the current week for a lively Week Strip.
    const twoDaysAgo = new Date(now)
    twoDaysAgo.setDate(now.getDate() - 2)
    const twoDaysAgoIso = isoOf(twoDaysAgo)
    if (!S.workouts.some(w => w?.d === twoDaysAgoIso) && S.workouts.length > 0) {
      const sample = JSON.parse(JSON.stringify(S.workouts[S.workouts.length - 1]))
      sample.id = 'pres_wk_recent_1'
      sample.d = twoDaysAgoIso
      sample.routineId = pullRoutine.id
      sample.routineIds = [pullRoutine.id]
      sample.name = pullRoutine.name
      S.workouts.push(sample)
    }
  }

  // Polished Persian athlete profile (completed questionnaire, clear targets).
  S.profile = {
    ...(S.profile || {}),
    fullName: 'آرش رحیمی',
    gender: 'male',
    age: 29,
    birthDate: '1375/04/18',
    heightCm: 179,
    weightKg: 78.3,
    targetWeightKg: 75,
    waistCm: 82,
    wristCm: 17.5,
    goal: 'body_recomp',
    goals: ['body_recomp', 'strength'],
    fitnessLevel: 'intermediate',
    trainingLevel: 'intermediate',
    workoutDaysPerWeek: 4,
    sessionDurationMinutes: 55,
    workoutLocation: 'gym',
    dailyCalories: 2150,
    dailyWaterMl: 2500,
    dailySteps: 9500,
    dietaryStyle: 'balanced',
    dailyMeals: 4,
    deepProfileDone: true,
    fullAnalysisDone: true,
    healthSyncEnabled: true,
    notificationsEnabled: true,
    macros: { carbsPercent: 42, proteinPercent: 32, fatPercent: 26 },
  }

  // Clean Plus subscription state so core features aren't locked behind upsell paywalls during demo.
  S.subscription = {
    ...(S.subscription || {}),
    tier: 'plus',
    status: 'active',
    billingCycle: 'yearly',
  }

  // Unified daily goals aligned with profile targets.
  S.goals = {
    ...(S.goals || {}),
    targetWeightKg: 75,
    dailyCalories: 2150,
    dailyProteinG: 155,
    dailyWaterMl: 2500,
    dailySteps: 9500,
  }

  // Best-case today's Calories & Persian Meals (~69% of daily calorie target, strong protein progress).
  S.calories = {
    ...(S.calories || {}),
    goals: {
      ...(S.calories?.goals || {}),
      targetKcal: 2150,
      proteinGrams: 155,
      carbsGrams: 225,
      fatGrams: 62,
      waterMl: 2500,
    },
    days: {
      ...(S.calories?.days || {}),
      [today]: {
        breakfast: [
          {
            id: 'pres_m_1',
            name: 'املت ۳ سفیده و ۱ تخم‌مرغ کامل با نان سنگک',
            kcal: 410,
            protein: 32,
            carbs: 38,
            fat: 14,
            fiber: 5,
            consumed: true,
            time: '08:15',
          },
          {
            id: 'pres_m_2',
            name: 'چای سبز و ۳ عدد خرما',
            kcal: 70,
            protein: 1,
            carbs: 18,
            fat: 0,
            fiber: 2,
            consumed: true,
            time: '08:30',
          },
        ],
        lunch: [
          {
            id: 'pres_m_3',
            name: 'سینه مرغ گریل‌شده (۲۰۰ گرم) با برنج قهوه‌ای و سالاد فصل',
            kcal: 690,
            protein: 62,
            carbs: 74,
            fat: 14,
            fiber: 7,
            consumed: true,
            time: '13:20',
          },
        ],
        snack: [
          {
            id: 'pres_m_4',
            name: 'ماست یونانی پرپروتئین با بادام و بلوبری',
            kcal: 310,
            protein: 24,
            carbs: 26,
            fat: 11,
            fiber: 4,
            consumed: true,
            time: '16:45',
          },
        ],
        dinner: [],
      },
    },
  }

  // Best-case hydration progress today: 1,750 ml / 2,500 ml (70%).
  let hydrated = S
  for (const [amount, type] of [[500, 'water'], [500, 'water'], [500, 'water'], [250, 'water']]) {
    const next = withWaterLogged(hydrated, today, amount, type)
    hydrated.hydration = next.hydration
    if (next.calories) hydrated.calories = next.calories
  }
  if (hydrated.hydration) {
    hydrated.hydration.targetMl = 2500
  }

  // Rich readiness & sleep telemetry for today so Health & Recovery views shine.
  S.readiness = {
    ...(S.readiness || {}),
    [today]: {
      stress: 2,
      mood: 4,
      energy: 4,
      soreness: 2,
      hrvRmssd: 68,
      restingHeartRate: 54,
      recorded: true,
      _ts: Date.now(),
    },
  }
  S.sleep = {
    ...(S.sleep || {}),
    [today]: {
      bedTime: '23:15',
      wakeTime: '07:00',
      mainMinutes: 465,
      napMinutes: 0,
      totalMinutes: 465,
      quality: 4,
      factors: ['consistent_bedtime'],
      notes: '',
      recorded: true,
      _ts: Date.now(),
    },
  }

  // Minimal essential add-ons only (Lite Presenter Mode).
  S.addons = buildPresenterAddonsMap()

  S._ts = Date.now()
  return S
}

// A clean first-run profile for product walkthroughs: defaults only, with no sample history
// or prefilled logs. Keep the device's appearance preferences just like the sample presenter.
export function buildEmptyPresenterState(currentS = null) {
  const S = freshState()
  S.lang = 'fa'
  S.langAuto = false
  S.theme = currentS?.theme || 'light'
  S.themePack = resolveThemePackId(currentS) || DEFAULT_THEME_PACK
  S.accent = currentS?.accent || 'lime'
  if (currentS?.accentCustom) S.accentCustom = currentS.accentCustom
  S.connStatus = false
  S.connLocal = false
  S.checkIn = false
  // Keep the walkthrough visibly identical to a brand-new account, even if a future
  // default in DEF adds sample entries to one of these collections.
  S.bodyweight = []
  S.measurements = []
  S.workouts = []
  S.routines = []
  S.week = {}
  S.dayPlan = {}
  S.readiness = {}
  S.sleep = {}
  S.hydration = {}
  S.calories = { ...(S.calories || {}), days: {} }
  S.nutrition = { ...(S.nutrition || {}), logs: {} }
  S.caffeine = { ...(S.caffeine || {}), logs: {} }
  S.measurementEnabled = null
  S.customMeasurements = []
  S.customEx = []
  S.active = null
  S.queue = null
  S.rotation = null
  S.scheduleMode = null
  S.dayNotes = {}
  S.exNotes = {}
  S.exWeights = {}
  S.favEx = []
  S.temptations = { logs: [] }
  S.gymCards = []
  S.gymMembership = null
  S.dietPlan = null
  S.challengeRuns = []
  S.trackedProgram = null
  S.guidedProgress = {}
  S.coachExercises = []
  S.dedicatedCoachId = null
  S.coachId = null
  S.coach = null
  S.addons = {}
  S.trainer = {
    ...(S.trainer || {}),
    classes: [],
    trainees: [],
    attendance: {},
    templates: [],
    exerciseAliases: {},
  }
  S.profile = {
    ...(S.profile || {}),
    fullName: 'کاربر اولیه',
    firstName: '',
    lastName: '',
    gender: '',
    heightCm: null,
    weightKg: null,
    targetWeightKg: null,
    waistCm: null,
    deepProfileDone: false,
    fullAnalysisDone: false,
  }
  S._ts = Date.now()
  return S
}
