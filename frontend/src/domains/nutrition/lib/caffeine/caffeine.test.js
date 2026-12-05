import { describe, it, expect } from 'vitest'
import {
  calcRemainingCaffeine,
  calcCaffeineCutoff,
  calcDrinkBedtimeImpact,
  calcLatestSafeTime,
  calcClearanceTime,
  calcCortisolWindow,
  calcTaperStatus,
  calcMonthlyCaffeineCalendar,
  calcCaffeineReactionInsights,
  calcCaffeineDaySummary,
  addCaffeineEntry,
  removeCaffeineEntry,
  updateCaffeineEntry,
  toggleConfirmCaffeineDay,
  calcCaffeineWeeklyTrend,
  DEFAULT_CAFFEINE_SETTINGS,
  DEFAULT_CAFFEINE_DRINKS,
  SLEEP_THRESHOLD_MG,
} from './caffeine.js'

describe('Caffeine Pharmacokinetic Model', () => {
  it('calculates exponential decay correctly using half-life', () => {
    const intakeTime = new Date('2026-10-15T08:00:00Z')

    // At t = 0, full dose remains
    expect(calcRemainingCaffeine(200, intakeTime, intakeTime, 5.5)).toBe(200)

    // After 1 half-life (5.5h), exactly 50% remains
    const afterOneHalfLife = new Date('2026-10-15T13:30:00Z')
    expect(calcRemainingCaffeine(200, intakeTime, afterOneHalfLife, 5.5)).toBe(100)

    // After 2 half-lives (11h), exactly 25% remains
    const afterTwoHalfLives = new Date('2026-10-15T19:00:00Z')
    expect(calcRemainingCaffeine(200, intakeTime, afterTwoHalfLives, 5.5)).toBe(50)

    // If query time is before intake, returns 0
    const beforeIntake = new Date('2026-10-15T07:00:00Z')
    expect(calcRemainingCaffeine(200, intakeTime, beforeIntake, 5.5)).toBe(0)
  })

  it('calculates caffeine cutoff time accurately based on bedtime and buffer', () => {
    const day = new Date('2026-10-15T12:00:00')
    const settings = {
      bedtime: 23 * 60 + 30, // 23:30
      bufferHours: 8,
    }

    const cutoff = calcCaffeineCutoff(day, settings)
    expect(cutoff.getHours()).toBe(15) // 23 - 8 = 15:30
    expect(cutoff.getMinutes()).toBe(30)
  })

  it('determines clinical sleep safety threshold (50mg) accurately', () => {
    const day = new Date('2026-10-15T12:00:00')
    const now = new Date('2026-10-15T10:00:00')
    const settings = {
      ...DEFAULT_CAFFEINE_SETTINGS,
      bedtime: 23 * 60, // 23:00 (13 hours later)
      halfLifeHours: 5.5,
    }

    // 13 hours = ~2.36 half-lives. 200mg * 0.5^2.36 = ~39mg < 50mg -> Safe!
    const impactEarly = calcDrinkBedtimeImpact(200, now, day, settings, [])
    expect(impactEarly.isSafe).toBe(true)
    expect(impactEarly.totalAtBed).toBeLessThanOrEqual(SLEEP_THRESHOLD_MG)

    // Late afternoon intake: 19:00 (4 hours before 23:00 bedtime).
    // 200mg * 0.5^(4/5.5) = ~120mg > 50mg -> Unsafe!
    const lateTime = new Date('2026-10-15T19:00:00')
    const impactLate = calcDrinkBedtimeImpact(200, lateTime, day, settings, [])
    expect(impactLate.isSafe).toBe(false)
    expect(impactLate.totalAtBed).toBeGreaterThan(SLEEP_THRESHOLD_MG)
  })

  it('finds latest safe time for intake', () => {
    const day = new Date('2026-10-15T12:00:00')
    const settings = {
      ...DEFAULT_CAFFEINE_SETTINGS,
      bedtime: 23 * 60, // 23:00
      halfLifeHours: 5.5,
    }

    // For 200mg pre-workout to decay to <= 50mg:
    // 200 * 0.5^(t/5.5) <= 50 => t/5.5 >= 2 => t >= 11 hours prior to 23:00 => 12:00
    const latestSafe = calcLatestSafeTime(200, day, settings, [], 50)
    expect(latestSafe).not.toBeNull()
    expect(latestSafe.getHours()).toBe(12)
    expect(latestSafe.getMinutes()).toBe(0)
  })

  it('calculates clearance time when active caffeine drops below sleep threshold', () => {
    const now = new Date('2026-10-15T10:00:00Z')
    const entries = [{ id: '1', mg: 200, at: '2026-10-15T10:00:00Z' }]
    // 200mg -> 50mg takes 2 half-lives = 11 hours
    const res = calcClearanceTime(entries, now, 5.5, 50)
    expect(res.isAlreadyClear).toBe(false)
    expect(res.hoursLeft).toBe(11)

    const clearRes = calcClearanceTime([], now, 5.5, 50)
    expect(clearRes.isAlreadyClear).toBe(true)
    expect(clearRes.hoursLeft).toBe(0)
  })

  it('calculates cortisol window, 7-day taper cap, monthly calendar, and reaction insights', () => {
    const day = new Date('2026-10-15T12:00:00')
    const wakeAt7 = { wakeTime: 7 * 60 }
    const cw = calcCortisolWindow(day, wakeAt7, new Date('2026-10-15T07:30:00'))
    expect(cw.phase).toBe('wait')
    expect(cw.windowStart.getHours()).toBe(8)
    expect(cw.windowEnd.getMinutes()).toBe(30)

    const stateWithTaper = {
      settings: { dailyGoal: 200 },
      taperReset: { active: true, startIso: '2026-10-13' }, // Day 3 -> 50%
      logs: {
        '2026-10-14': {
          totalMg: 120,
          entries: [{ id: 'a', mg: 120, at: '2026-10-14T09:00:00', reaction: 'focus' }],
        },
        '2026-10-15': {
          totalMg: 260,
          entries: [{ id: 'b', mg: 260, at: '2026-10-15T10:00:00', reaction: 'jitters' }],
        },
      },
    }
    const taper = calcTaperStatus(stateWithTaper, '2026-10-15', 200)
    expect(taper.active).toBe(true)
    expect(taper.dayNumber).toBe(3)
    expect(taper.effectiveGoal).toBe(100)

    const cal = calcMonthlyCaffeineCalendar(stateWithTaper, '2026-10')
    expect(cal.loggedDaysCount).toBe(2)
    expect(cal.cleanDaysCount).toBe(2)

    const reactions = calcCaffeineReactionInsights(stateWithTaper, '2026-10-15', 30)
    expect(reactions.totalTagged).toBe(2)
    expect(reactions.maxFocusDayMg).toBe(120)
    expect(reactions.minJittersDayMg).toBe(260)
  })
})

describe('Caffeine State & Day Log Operations', () => {
  it('adds, updates, and removes caffeine entries in immutable state', () => {
    let state = {}

    // Add entry
    state = addCaffeineEntry(state, '2026-10-15', {
      drinkId: 'espresso',
      name: 'اسپرسو سینگل',
      kind: 'coffee',
      serving: 'یک شات',
      mgPerServing: 60,
      servings: 1,
      mg: 60,
      at: '2026-10-15T09:00:00Z',
    })

    expect(state.logs['2026-10-15'].entries).toHaveLength(1)
    const entryId = state.logs['2026-10-15'].entries[0].id

    // Update entry (double espresso)
    state = updateCaffeineEntry(state, '2026-10-15', {
      id: entryId,
      name: 'اسپرسو دابل',
      servings: 2,
      mg: 120,
    })

    expect(state.logs['2026-10-15'].entries[0].name).toBe('اسپرسو دابل')
    expect(state.logs['2026-10-15'].entries[0].mg).toBe(120)

    // Remove entry
    state = removeCaffeineEntry(state, '2026-10-15', entryId)
    expect(state.logs['2026-10-15'].entries).toHaveLength(0)
  })

  it('toggles zero caffeine confirmed day', () => {
    let state = {}
    state = toggleConfirmCaffeineDay(state, '2026-10-15')
    expect(state.logs['2026-10-15'].confirmed).toBe(true)

    state = toggleConfirmCaffeineDay(state, '2026-10-15')
    expect(state.logs['2026-10-15'].confirmed).toBe(false)
  })

  it('calculates full day summary with late dose detection', () => {
    const state = {
      settings: {
        ...DEFAULT_CAFFEINE_SETTINGS,
        bedtime: 23 * 60, // 23:00
        bufferHours: 8,   // Cutoff: 15:00
        dailyGoal: 400,
      },
      logs: {
        '2026-10-15': {
          entries: [
            {
              id: '1',
              name: 'Morning Coffee',
              kind: 'coffee',
              mg: 100,
              at: '2026-10-15T08:00:00',
            },
            {
              id: '2',
              name: 'Late Energy Drink',
              kind: 'energy',
              mg: 150,
              at: '2026-10-15T18:00:00', // After 15:00 cutoff!
            },
          ],
        },
      },
    }

    const summary = calcCaffeineDaySummary(state, '2026-10-15')
    expect(summary.totalMg).toBe(250)
    expect(summary.isOverGoal).toBe(false)
    expect(summary.hasLateCaffeine).toBe(true)
    expect(summary.lateEntriesCount).toBe(1)
    expect(summary.byKind.coffee).toBe(100)
    expect(summary.byKind.energy).toBe(150)
  })

  it('computes 7-day weekly trend correctly', () => {
    const state = {
      settings: DEFAULT_CAFFEINE_SETTINGS,
      logs: {
        '2026-10-14': {
          entries: [{ id: 'a', kind: 'coffee', mg: 150, at: '2026-10-14T09:00:00' }],
        },
        '2026-10-15': {
          entries: [{ id: 'b', kind: 'pre_workout', mg: 200, at: '2026-10-15T10:00:00' }],
        },
      },
    }

    const trend = calcCaffeineWeeklyTrend(state, '2026-10-15', 7)
    expect(trend.days).toHaveLength(7)
    expect(trend.totalPeriodMg).toBe(350)
    expect(trend.kindTotals.coffee).toBe(150)
    expect(trend.kindTotals.pre_workout).toBe(200)
  })
})
