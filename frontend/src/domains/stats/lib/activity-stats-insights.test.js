import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { _setLangState } from '@shared/lib/i18n/i18n-core.js'
import {
  getActivityStatInsight,
  getConsistencyCardInsight,
  MASCOT_STATES,
  ACTIVITY_STAT_KEYS,
} from './activity-stats-insights.js'

beforeEach(() => { _setLangState('fa', null, null, null) })
afterEach(() => { _setLangState('en', null, null, null) })

describe('activity-stats-insights', () => {
  const sampleParams = {
    workouts: [{ id: 1 }, { id: 2 }, { id: 3 }],
    monthW: 2,
    adherence: { score: 19, done: 2, target: 12, weeklyAvg: 0.5 },
    streak: 2,
    bwDelta30: -1.2,
    unit: 'kg',
    mascotState: 'energetic',
    isFa: true,
  }

  it('defines 3 valid mascot states', () => {
    expect(MASCOT_STATES).toHaveLength(3)
    const ids = MASCOT_STATES.map((s) => s.id)
    expect(ids).toEqual(['energetic', 'focused', 'recovery'])
  })

  it('provides comprehensive insights for total workouts', () => {
    const res = getActivityStatInsight({
      statKey: 'total',
      ...sampleParams,
    })
    expect(res.key).toBe('total')
    expect(res.icon).toBe('dumbbell')
    expect(res.color).toBe('blue')
    expect(res.status).toBe('شروع و پایه‌ریزی عادت ورزشی')
    expect(res.chips).toHaveLength(2)
  })

  it('provides insights for monthly workouts', () => {
    const res = getActivityStatInsight({
      statKey: 'month',
      ...sampleParams,
      mascotState: 'focused',
    })
    expect(res.key).toBe('month')
    expect(res.icon).toBe('calendar')
    expect(res.color).toBe('emerald')
    expect(res.quote).toContain('۴ هفته')
  })

  it('provides insights for adherence and streak', () => {
    const res = getActivityStatInsight({
      statKey: 'adherence',
      ...sampleParams,
      mascotState: 'recovery',
    })
    expect(res.key).toBe('adherence')
    expect(res.icon).toBe('flame')
    expect(res.color).toBe('amber')
    expect(res.status).toBe('نیاز به تنظیم واقع‌بینانه‌تر روزها')
  })

  it('provides insights for weight trend', () => {
    const res = getActivityStatInsight({
      statKey: 'weight',
      ...sampleParams,
    })
    expect(res.key).toBe('weight')
    expect(res.icon).toBe('scale')
    expect(res.color).toBe('purple')
    expect(res.status).toBe('روند کاهشی (چربی‌سوزی / کالری منفی)')
  })

  it('handles empty parameters gracefully', () => {
    for (const key of ACTIVITY_STAT_KEYS) {
      const res = getActivityStatInsight({
        statKey: key,
        workouts: [],
        monthW: 0,
        adherence: {},
        streak: 0,
        bwDelta30: null,
        unit: 'kg',
        mascotState: 'energetic',
        isFa: false,
      })
      expect(res.key).toBe(key)
      expect(res.title).toBeTruthy()
      expect(res.summary).toBeTruthy()
      expect(res.chips).toHaveLength(2)
    }
  })
})

describe('getConsistencyCardInsight', () => {
  const DAY = 86400000
  const NOW = new Date('2026-12-22T12:00:00Z').getTime()
  const textOf = (res) => res.parts.map((p) => p.text).join('')

  it('returns empty insight when there are no workouts', () => {
    const res = getConsistencyCardInsight({ workouts: [], isFa: true })
    expect(res.id).toBe('empty')
    expect(textOf(res)).toContain('اولین تمرین')
    expect(res.parts.some((p) => p.bold)).toBe(true)
  })

  it('detects extended inactivity gap (>= 14 days)', () => {
    const res = getConsistencyCardInsight({
      workouts: [{ start: NOW - 18 * DAY }],
      streakData: { daysSinceLastWorkout: 18, doneThisWeek: 0 },
      weeklyTarget: 4,
      nowMs: NOW,
      isFa: true,
    })
    expect(res.id).toBe('long_gap')
    expect(textOf(res)).toContain('۱۸ روز')
  })

  it('warns when an active streak is at risk after >= 5 days without training', () => {
    const res = getConsistencyCardInsight({
      workouts: [{ start: NOW - 6 * DAY }],
      streakData: { daysSinceLastWorkout: 6, streakWeeks: 4, doneThisWeek: 2 },
      weeklyTarget: 3,
      nowMs: NOW,
      isFa: true,
    })
    expect(res.id).toBe('streak_at_risk')
    expect(textOf(res)).toContain('۶ روز')
    expect(textOf(res)).toContain('۴ هفته‌ای')
    expect(textOf(res)).toContain('فقط ۱ جلسه')
  })

  it('celebrates strong streak with high adherence', () => {
    const res = getConsistencyCardInsight({
      workouts: [{ start: NOW - DAY }],
      adherence: { score: 88, done: 14, target: 16, weeklyAvg: 3.5 },
      streakData: { daysSinceLastWorkout: 1, streakWeeks: 5, doneThisWeek: 2 },
      weeklyTarget: 4,
      nowMs: NOW,
      isFa: true,
    })
    expect(res.id).toBe('strong_streak')
    expect(res.tone).toBe('emerald')
    expect(textOf(res)).toContain('۵ هفته پیوستگی')
    expect(textOf(res)).toContain('۸۸٪')
  })

  it('shows weekly target complete when doneThisWeek >= weeklyTarget', () => {
    const res = getConsistencyCardInsight({
      workouts: [{ start: NOW - DAY }],
      adherence: { score: 63, done: 10, target: 16, weeklyAvg: 2.5 },
      streakData: { daysSinceLastWorkout: 1, streakWeeks: 1, doneThisWeek: 4, isThisWeekDone: true },
      weeklyTarget: 4,
      nowMs: NOW,
      isFa: true,
    })
    expect(res.id).toBe('week_complete')
    expect(textOf(res)).toContain('۴ از ۴ جلسه')
  })

  it('highlights when only 1 session remains for the week', () => {
    const res = getConsistencyCardInsight({
      workouts: [{ start: NOW - DAY }],
      adherence: { score: 56, done: 9, target: 16, weeklyAvg: 2.3 },
      streakData: { daysSinceLastWorkout: 1, streakWeeks: 1, doneThisWeek: 3 },
      weeklyTarget: 4,
      nowMs: NOW,
      isFa: true,
    })
    expect(res.id).toBe('one_left_this_week')
    expect(textOf(res)).toContain('۱ جلسه دیگر')
    expect(textOf(res)).toContain('۳ از ۴')
  })

  it('detects upward 14-day momentum', () => {
    const workouts = [
      { start: NOW - 1 * DAY },
      { start: NOW - 3 * DAY },
      { start: NOW - 6 * DAY },
      { start: NOW - 9 * DAY },
      { start: NOW - 20 * DAY },
    ]
    const res = getConsistencyCardInsight({
      workouts,
      adherence: { score: 31, done: 5, target: 16, weeklyAvg: 1.3 },
      streakData: { daysSinceLastWorkout: 1, streakWeeks: 0, doneThisWeek: 1 },
      weeklyTarget: 4,
      nowMs: NOW,
      isFa: true,
    })
    expect(res.id).toBe('momentum_up')
    expect(res.tone).toBe('emerald')
    expect(textOf(res)).toContain('۴ تمرین در ۲ هفته اخیر')
    expect(textOf(res)).toContain('+۳')
  })

  it('reports low 28-day adherence with exact session counts and weekly avg', () => {
    const workouts = [
      { start: NOW - 2 * DAY },
      { start: NOW - 8 * DAY },
      { start: NOW - 16 * DAY },
      { start: NOW - 22 * DAY },
      { start: NOW - 25 * DAY },
    ]
    const res = getConsistencyCardInsight({
      workouts,
      adherence: { score: 31, done: 5, target: 16, weeklyAvg: 1.3 },
      streakData: { daysSinceLastWorkout: 2, streakWeeks: 0, doneThisWeek: 1 },
      weeklyTarget: 4,
      nowMs: NOW,
      isFa: true,
    })
    expect(res.id).toBe('low_adherence')
    expect(textOf(res)).toContain('۵ از ۱۶ جلسه')
    expect(textOf(res)).toContain('۳۱٪')
    expect(textOf(res)).toContain('۱.۳')
  })
})
