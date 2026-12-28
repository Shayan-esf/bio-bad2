import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { _setLangState } from '@shared/lib/i18n/i18n-core.js'
import {
  ACTIVITY_LADDERS,
  activityMetricValue,
  getActivityAchievement,
  weightControlScore,
} from './activity-achievements.js'

beforeEach(() => { _setLangState('fa', null, null, null) })
afterEach(() => { _setLangState('en', null, null, null) })

describe('activity achievements', () => {
  it('covers every activity metric with five ascending stages', () => {
    for (const key of ['total', 'month', 'adherence', 'weight']) {
      const ladder = ACTIVITY_LADDERS[key]
      expect(ladder.stages).toHaveLength(5)
      const mins = ladder.stages.map((s) => s.min)
      expect(mins).toEqual([...mins].sort((a, b) => a - b))
      expect(ladder.stages.map((s) => s.tier)).toEqual(['iron', 'bronze', 'silver', 'gold', 'diamond'])
    }
  })

  it('reads each metric from its own source', () => {
    const input = { workouts: [{ id: 1 }, { id: 2 }], monthW: 7, adherence: { score: 64 }, bwDelta30: -1 }
    expect(activityMetricValue('total', input)).toBe(2)
    expect(activityMetricValue('month', input)).toBe(7)
    expect(activityMetricValue('adherence', input)).toBe(64)
    expect(activityMetricValue('weight', input)).toBe(100)
    expect(activityMetricValue('unknown', input)).toBe(2)
  })

  it('rates a weight trend against the optimal band rather than its size', () => {
    expect(weightControlScore(null)).toBe(0)
    expect(weightControlScore(undefined)).toBe(0)
    expect(weightControlScore(0.3)).toBe(60)
    expect(weightControlScore(-1.2)).toBe(100)
    expect(weightControlScore(2.4)).toBe(80)
    expect(weightControlScore(-4.5)).toBe(45)
  })

  it('builds a month ladder from the real session count', () => {
    const res = getActivityAchievement({ statKey: 'month', monthW: 10, adherence: { target: 12 }, isFa: true })
    expect(res.tierId).toBe('silver')
    expect(res.stageLabel).toBe('نقره')
    expect(res.epithet).toBe('ریتم پایدار')
    expect(res.need).toBe(2)
    expect(res.nextHint).toBe('۲ جلسه تا طلا')
    expect(res.basis).toContain('هدف ۱۲ جلسه')
  })

  it('reports adherence with the streak and the 28-day window', () => {
    const res = getActivityAchievement({ statKey: 'adherence', adherence: { score: 82, target: 16 }, streak: 5, isFa: true })
    expect(res.tierId).toBe('gold')
    expect(res.basis).toBe('۸۲٪ تطابق در ۲۸ روز · ۵ هفته پیوسته · هدف ۱۶ جلسه')
  })

  it('keeps an unweighed user on the first stage with an honest basis line', () => {
    const res = getActivityAchievement({ statKey: 'weight', bwDelta30: null, isFa: true })
    expect(res.tierId).toBe('iron')
    expect(res.stageIndex).toBe(0)
    expect(res.basis).toBe('هنوز توزینی در ۳۰ روز اخیر ثبت نشده است')
  })

  it('switches copy to English without Persian digits', () => {
    _setLangState('en', null, null, null)
    const res = getActivityAchievement({ statKey: 'total', workouts: new Array(35).fill({ id: 1 }), isFa: false })
    expect(res.stageLabel).toBe('Silver')
    expect(res.nextHint).toBe('25 sessions to Gold')
    expect(res.basis).toBe('35 sessions completed since you started')
  })
})