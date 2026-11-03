import { describe, expect, it } from 'vitest'
import {
  getActivityStatInsight,
  MASCOT_STATES,
  ACTIVITY_STAT_KEYS,
} from './activity-stats-insights.js'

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
