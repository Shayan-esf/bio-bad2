import { test } from 'vitest'
import assert from 'node:assert/strict'
import { detectTodayEvents as detect } from './smart-events-detector.js'

// The detector reads the whole store shape: lastBW() wants S.bodyweight and streakWeeks() wants
// S.workouts, and the store always has both. Each fixture below describes one rule, so the arrays
// come from here instead of being repeated in every fixture.
const detectTodayEvents = args => detect({ ...args, S: { workouts: [], bodyweight: [], ...(args.S || {}) } })

test('detectTodayEvents returns empty array when state S is empty', () => {
  const events = detectTodayEvents({ S: {} })
  assert.equal(Array.isArray(events), true)
})

test('detectTodayEvents detects weight overdue (> 5 days)', () => {
  const S = {
    bodyweight: [{ d: '2026-10-01', w: 80 }],
  }
  const events = detectTodayEvents({
    S,
    today: '2026-10-18',
  })
  const weightEvent = events.find(e => e.id === 'weight_overdue')
  assert.ok(weightEvent)
  assert.equal(weightEvent.category, 'weight')
  assert.equal(weightEvent.tone, 'blue')
  assert.equal(weightEvent.actionType, 'weight')
  assert.equal(weightEvent.route, '/weight-trend')
  assert.match(weightEvent.titleFa, /وزن/i)
})

test('detectTodayEvents detects initial weight logging for workout users with no weight', () => {
  const S = {
    bodyweight: [],
    workouts: [{ d: '2026-10-10' }, { d: '2026-10-12' }],
  }
  const events = detectTodayEvents({
    S,
    today: '2026-10-18',
  })
  const weightEvent = events.find(e => e.id === 'weight_initial')
  assert.ok(weightEvent)
  assert.equal(weightEvent.category, 'weight')
  assert.equal(weightEvent.actionType, 'weight')
  assert.equal(weightEvent.route, '/weight-trend')
  assert.equal(weightEvent.actionLabelFa, 'ثبت وزن')
})

test('detectTodayEvents detects low hydration and routes to /hydration', () => {
  const S = {
    nutrition: { hydration: { '2026-10-18': { entries: [] } } },
  }
  const events = detectTodayEvents({
    S,
    today: '2026-10-18',
    currentHour: 18,
  })
  const waterEvent = events.find(e => e.id === 'water_low')
  assert.ok(waterEvent)
  assert.equal(waterEvent.category, 'water')
  assert.equal(waterEvent.route, '/hydration')
  assert.equal(waterEvent.actionType, 'route')
})

test('detectTodayEvents detects calorie surplus when exceeding target', () => {
  const S = {
    calories: {
      goals: { targetKcal: 2000 },
      days: {
        '2026-10-18': {
          lunch: [{ id: '1', name: 'پلو کباب', kcal: 2300, protein: 50, carbs: 200, fat: 40 }],
        },
      },
    },
  }
  const events = detectTodayEvents({
    S,
    today: '2026-10-18',
  })
  const calorieEvent = events.find(e => e.id === 'calorie_surplus')
  assert.ok(calorieEvent)
  assert.equal(calorieEvent.category, 'calorie')
  assert.equal(calorieEvent.tone, 'red')
  assert.match(calorieEvent.titleFa, /افزایش کالری/i)
})

test('detectTodayEvents detects gym membership expiring or expired', () => {
  const S = {
    gymMembership: {
      gymName: 'باشگاه اکسیژن',
      planName: '۱۲ جلسه',
      totalSessions: 12,
      startDate: '2026-09-01',
      endDate: '2026-10-20',
      isActive: true,
    },
    workouts: [
      { d: '2026-09-05' },
      { d: '2026-09-10' },
      { d: '2026-09-15' },
      { d: '2026-09-20' },
      { d: '2026-09-25' },
      { d: '2026-10-01' },
      { d: '2026-10-05' },
      { d: '2026-10-08' },
      { d: '2026-10-10' },
      { d: '2026-10-12' },
      { d: '2026-10-15' }, // 11 sessions attended out of 12 (1 remaining -> expiring soon)
    ],
  }
  const events = detectTodayEvents({
    S,
    today: '2026-10-18',
  })
  const gymEvent = events.find(e => e.id === 'gym_expiring')
  assert.ok(gymEvent)
  assert.equal(gymEvent.category, 'gym')
  assert.match(gymEvent.titleFa, /اشتراک باشگاه/i)
})

test('detectTodayEvents detects morning workout reminder', () => {
  const S = { workouts: [] }
  const events = detectTodayEvents({
    S,
    today: '2026-10-18',
    currentHour: 9,
    todayRoutines: [{ id: 'push', name: 'تمرین سینه' }],
    doneToday: null,
    todayName: 'تمرین سینه',
  })
  const morningEvent = events.find(e => e.id === 'workout_today_morning')
  assert.ok(morningEvent)
  assert.equal(morningEvent.category, 'workout')
  assert.equal(morningEvent.actionType, 'workout')
  assert.match(morningEvent.descFa, /تمرین سینه/i)
})

test('detectTodayEvents detects evening workout reminder', () => {
  const S = { workouts: [] }
  const events = detectTodayEvents({
    S,
    today: '2026-10-18',
    currentHour: 18,
    todayRoutines: [{ id: 'push', name: 'تمرین سینه و سرشانه' }],
    doneToday: null,
    todayName: 'تمرین سینه و سرشانه',
  })
  const eveningEvent = events.find(e => e.id === 'workout_today_evening')
  assert.ok(eveningEvent)
  assert.equal(eveningEvent.category, 'workout')
  assert.equal(eveningEvent.actionType, 'workout')
})

test('detectTodayEvents detects streak risk when user worked out yesterday but not today after 18:00', () => {
  const S = {
    workouts: [
      { d: '2026-10-17' }, // yesterday
    ],
  }
  const events = detectTodayEvents({
    S,
    today: '2026-10-18',
    currentHour: 19,
    todayRoutines: [],
    doneToday: null,
  })
  const streakEvent = events.find(e => e.id === 'workout_streak_risk')
  assert.ok(streakEvent)
  assert.equal(streakEvent.category, 'workout')
  assert.match(streakEvent.titleFa, /استریک/i)
})

test('detectTodayEvents detects inactivity churn when user has not worked out for 4 days', () => {
  const S = {
    workouts: [
      { d: '2026-10-14' }, // 4 days ago
    ],
  }
  const events = detectTodayEvents({
    S,
    today: '2026-10-18',
    currentHour: 12,
    todayRoutines: [],
    doneToday: null,
  })
  const inactivityEvent = events.find(e => e.id === 'inactivity_reengagement')
  assert.ok(inactivityEvent)
  assert.equal(inactivityEvent.category, 'workout')
  assert.match(inactivityEvent.titleFa, /دلتنگ/i)
})

test('detectTodayEvents detects subscription expiring soon and attaches discount code', () => {
  const S = {
    subscription: {
      tier: 'plus',
      daysLeft: 3,
    },
    workouts: [],
  }
  const events = detectTodayEvents({
    S,
    today: '2026-10-18',
  })
  const subEvent = events.find(e => e.id === 'sub_expiring_soon')
  assert.ok(subEvent)
  assert.equal(subEvent.category, 'remarketing')
  assert.ok(subEvent.discountCode)
  assert.match(subEvent.descFa, /۳/i)
})

test('detectTodayEvents detects free tier paywall conversion hook', () => {
  const S = {
    subscription: { tier: 'basic' },
    workouts: [
      { d: '2026-10-10' },
      { d: '2026-10-12' },
      { d: '2026-10-15' },
    ],
  }
  const events = detectTodayEvents({
    S,
    today: '2026-10-18',
  })
  const paywallEvent = events.find(e => e.id === 'free_tier_paywall')
  assert.ok(paywallEvent)
  assert.equal(paywallEvent.category, 'remarketing')
  assert.match(paywallEvent.titleFa, /پلاس/i)
})

test('detectTodayEvents adds the solar session reminder only for an active add-on', () => {
  const base = {
    addons: { solar_lotion: 'active' },
    solar: { packageId: 'steady', visits: [], reminder: { on: true, time: '18:00' } },
  }
  const events = detectTodayEvents({ S: base, today: '2026-10-18', currentHour: 19 })
  const solarEvent = events.find(e => e.id === 'solar_session_reminder')
  assert.ok(solarEvent)
  assert.equal(solarEvent.category, 'health')
  assert.equal(solarEvent.route, '/solar')
  assert.equal(solarEvent.actionType, 'route')

  const inactive = detectTodayEvents({
    S: { ...base, addons: { solar_lotion: 'disabled' } },
    today: '2026-10-18',
    currentHour: 19,
  })
  assert.equal(inactive.find(e => e.id === 'solar_session_reminder'), undefined)
})

test('detectTodayEvents respects custom rules and disabled state from admin', () => {
  const S = {
    bodyweight: [{ d: '2026-10-01', w: 80 }],
  }
  const customRules = [
    { id: 'weight_overdue', enabled: false }, // disabled by admin
  ]
  const events = detectTodayEvents({
    S,
    today: '2026-10-18',
    rules: customRules,
  })
  const weightEvent = events.find(e => e.id === 'weight_overdue')
  assert.equal(weightEvent, undefined)
})
