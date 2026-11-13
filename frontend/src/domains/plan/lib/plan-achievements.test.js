import { describe, expect, it } from 'vitest'
import { PLAN_LADDERS, getPlanAchievement, planMetricValue } from './plan-achievements.js'

const stats = { routinesCount: 4, exTotal: 51, setsTotal: 195, estHours: 8.1 }

describe('plan achievements', () => {
  it('covers every program metric with five ascending stages', () => {
    for (const key of ['routines', 'exercises', 'sets', 'duration']) {
      const ladder = PLAN_LADDERS[key]
      expect(ladder.stages).toHaveLength(5)
      const mins = ladder.stages.map((s) => s.min)
      expect(mins).toEqual([...mins].sort((a, b) => a - b))
    }
  })

  it('reads each metric from the plan stats', () => {
    expect(planMetricValue('routines', stats)).toBe(4)
    expect(planMetricValue('exercises', stats)).toBe(51)
    expect(planMetricValue('sets', stats)).toBe(195)
    expect(planMetricValue('duration', stats)).toBe(8.1)
    expect(planMetricValue('routines', {})).toBe(0)
  })

  it('places a four-day split on the silver stage', () => {
    const res = getPlanAchievement({ statKey: 'routines', stats, isFa: true })
    expect(res.tierId).toBe('silver')
    expect(res.epithet).toBe('اسپلیت پایه')
    expect(res.nextHint).toBe('۲ برنامه تا طلا')
    expect(res.basis).toBe('۴ روز تمرین در چرخه هفتگی برنامه')
  })

  it('rates weekly volume and explains the set average', () => {
    const res = getPlanAchievement({ statKey: 'sets', stats, isFa: true })
    expect(res.tierId).toBe('gold')
    expect(res.basis).toBe('۱۹۵ ست کاری در هفته · میانگین ۳.۸ ست برای هر حرکت')
  })

  it('explains the duration estimate from the per-session minutes', () => {
    const res = getPlanAchievement({ statKey: 'duration', stats, isFa: true })
    expect(res.tierId).toBe('gold')
    expect(res.basis).toBe('بر پایه ۲.۵ دقیقه برای هر ست · حدود ۱۲۲ دقیقه در هر جلسه')
  })

  it('keeps an empty program on the first stage', () => {
    const res = getPlanAchievement({ statKey: 'exercises', stats: {}, isFa: false })
    expect(res.tierId).toBe('iron')
    expect(res.percent).toBe(0)
    expect(res.basis).toBe('0 movements across 0 routines · 0 per session')
  })
})