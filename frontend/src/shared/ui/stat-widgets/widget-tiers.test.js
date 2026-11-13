import { describe, expect, it } from 'vitest'
import {
  WIDGET_TIERS,
  TIER_IDS,
  COACH_TONES,
  buildWidgetAchievement,
  getTier,
  stateForTier,
  tierUi,
} from './widget-tiers.js'

const stages = [
  { id: 's1', tier: 'iron', min: 0, epithetFa: 'شروع', epithetEn: 'Start' },
  { id: 's2', tier: 'bronze', min: 10, epithetFa: 'برنز', epithetEn: 'Bronze' },
  { id: 's3', tier: 'silver', min: 30, epithetFa: 'نقره', epithetEn: 'Silver' },
  { id: 's4', tier: 'gold', min: 60, epithetFa: 'طلا', epithetEn: 'Gold' },
  { id: 's5', tier: 'diamond', min: 120, epithetFa: 'الماس', epithetEn: 'Diamond' },
]

describe('widget tiers', () => {
  it('defines five ordered tiers, each with a full widget palette', () => {
    expect(TIER_IDS).toEqual(['iron', 'bronze', 'silver', 'gold', 'diamond'])
    for (const tier of WIDGET_TIERS) {
      for (const key of ['primary', 'primaryLight', 'secondary', 'secondaryLight', 'glow', 'glowSoft', 'surfaceDark', 'surfaceMid', 'rim', 'accent']) {
        expect(tier[key], `${tier.id}.${key}`).toBeTruthy()
      }
      expect(tierUi(tier.id).card).toContain('from-')
    }
  })

  it('maps tiers onto the quote vocabulary the insight libs speak', () => {
    expect(stateForTier('iron')).toBe('attention')
    expect(stateForTier('silver')).toBe('moderate')
    expect(stateForTier('diamond')).toBe('optimal')
    expect(COACH_TONES.map((tone) => tone.id)).toEqual(['energetic', 'focused', 'recovery'])
  })

  it('falls back to iron for an unknown tier', () => {
    expect(getTier('nope').id).toBe('iron')
    expect(tierUi('nope')).toBe(tierUi('iron'))
  })
})

describe('buildWidgetAchievement', () => {
  it('places a value in its stage and measures the climb to the next one', () => {
    const res = buildWidgetAchievement({ statKey: 'total', value: 20, stages, unitFa: 'جلسه', isFa: true })
    expect(res.stageIndex).toBe(1)
    expect(res.tierId).toBe('bronze')
    expect(res.stageLabel).toBe('برنز')
    expect(res.progressWithinStage).toBeCloseTo(0.5)
    expect(res.percent).toBe(50)
    expect(res.need).toBe(10)
    expect(res.nextHint).toBe('۱۰ جلسه تا نقره')
    expect(res.headline).toBe('مرحله ۲ از ۵')
    expect(res.burstKey).toBe('total:bronze:1')
  })

  it('marks reached stages and locks the ones ahead', () => {
    const res = buildWidgetAchievement({ statKey: 'total', value: 65, stages, isFa: true })
    expect(res.stages.map((s) => s.reached)).toEqual([true, true, true, true, false])
    expect(res.stages.map((s) => s.current)).toEqual([false, false, false, true, false])
    expect(res.stages[4].requirement).toBe('۱۲۰')
    expect(res.tier.effect).toBe('shimmer')
  })

  it('caps the top stage at full progress with no next stage', () => {
    const res = buildWidgetAchievement({ statKey: 'total', value: 400, stages, isFa: true })
    expect(res.stageIndex).toBe(4)
    expect(res.next).toBeNull()
    expect(res.percent).toBe(100)
    expect(res.progressOverall).toBe(1)
    expect(res.nextHint).toBe('بالاترین مرحله را فتح کردی')
  })

  it('keeps a zero value on the first stage without dividing by zero', () => {
    const res = buildWidgetAchievement({ statKey: 'month', value: 0, stages, unitEn: 'sessions', isFa: false })
    expect(res.stageIndex).toBe(0)
    expect(res.percent).toBe(0)
    expect(res.nextHint).toBe('10 sessions to Bronze')
    expect(res.progressOverall).toBe(0)
  })

  it('survives a missing ladder and a non-numeric value', () => {
    const res = buildWidgetAchievement({ statKey: 'x', value: NaN, stages: [] })
    expect(res.stageIndex).toBe(0)
    expect(res.value).toBe(0)
    expect(res.percent).toBe(100)
    expect(res.stages).toHaveLength(1)
  })

  it('rounds fractional metrics to one decimal', () => {
    const hours = [
      { id: 'h1', tier: 'iron', min: 0, epithetFa: '', epithetEn: '' },
      { id: 'h2', tier: 'gold', min: 7, epithetFa: '', epithetEn: '' },
    ]
    const res = buildWidgetAchievement({ statKey: 'duration', value: 5.25, stages: hours, unitFa: 'ساعت', isFa: true })
    expect(res.valueText).toBe('۵.۳')
    expect(res.needText).toBe('۱.۸')
  })
})