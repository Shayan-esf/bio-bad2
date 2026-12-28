import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { _setLangState } from '@shared/lib/i18n/i18n-core.js'
import { getPlanStatInsight, MASCOT_STATES, STAT_KEYS } from './plan-stats-insights.js'

beforeEach(() => { _setLangState('fa', null, null, null) })
afterEach(() => { _setLangState('en', null, null, null) })

describe('plan-stats-insights', () => {
  const sampleStats = {
    routinesCount: 4,
    exTotal: 51,
    setsTotal: 195,
    estHours: 8.1,
  }

  it('defines 3 valid mascot states', () => {
    expect(MASCOT_STATES).toHaveLength(3)
    const ids = MASCOT_STATES.map(s => s.id)
    expect(ids).toEqual(['energetic', 'focused', 'recovery'])
  })

  it('provides comprehensive insights for routines', () => {
    const res = getPlanStatInsight({
      statKey: 'routines',
      stats: sampleStats,
      mascotState: 'energetic',
      isFa: true,
    })
    expect(res.key).toBe('routines')
    expect(res.icon).toBe('clipboard')
    expect(res.color).toBe('blue')
    expect(res.status).toBe('اسپلیت استاندارد و بهینه')
    expect(res.chips).toHaveLength(2)
    expect(res.quote).toContain('پمپاژ')
  })

  it('provides insights for exercises', () => {
    const res = getPlanStatInsight({
      statKey: 'exercises',
      stats: sampleStats,
      mascotState: 'focused',
      isFa: true,
    })
    expect(res.key).toBe('exercises')
    expect(res.icon).toBe('dumbbell')
    expect(res.color).toBe('emerald')
    expect(res.chips[0].value).toContain('۱۳')
    expect(res.quote).toContain('ترکیبی')
  })

  it('provides insights for sets with high volume classification', () => {
    const res = getPlanStatInsight({
      statKey: 'sets',
      stats: sampleStats,
      mascotState: 'recovery',
      isFa: true,
    })
    expect(res.key).toBe('sets')
    expect(res.icon).toBe('repeat')
    expect(res.color).toBe('amber')
    expect(res.status).toBe('حجم بالا (سیستم ورزشکاران باسابقه)')
    expect(res.quote).toContain('ریکاوری')
  })

  it('provides insights for duration', () => {
    const res = getPlanStatInsight({
      statKey: 'duration',
      stats: sampleStats,
      mascotState: 'energetic',
      isFa: true,
    })
    expect(res.key).toBe('duration')
    expect(res.icon).toBe('clock')
    expect(res.color).toBe('purple')
    expect(res.status).toBe('تعهد زمانی بالا (نیازمند ریکاوری عمیق)')
  })

  it('handles empty stats gracefully', () => {
    for (const key of STAT_KEYS) {
      const res = getPlanStatInsight({ statKey: key, stats: {}, mascotState: 'energetic', isFa: false })
      expect(res.key).toBe(key)
      expect(res.title).toBeTruthy()
      expect(res.summary).toBeTruthy()
      expect(res.chips).toHaveLength(2)
    }
  })
})
