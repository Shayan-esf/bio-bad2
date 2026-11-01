import { describe, expect, it } from 'vitest'
import {
  BODY_TYPE_REACTIONS,
  BODY_TYPES,
  FEELING_INSIGHTS,
  PACE_PRESETS,
  TARGET_MUSCLES,
  TARGET_PHYSIQUES,
  getAgeInsight,
  getDurationInsight,
  getGoalReaction,
  getMusclesSynthesis,
  synthesizeFeelings,
} from './onboarding-data.jsx'

describe('getAgeInsight', () => {
  it('renders the age in Persian digits', () => {
    expect(getAgeInsight(24).title).toBe('۲۴ سال زندگی.')
  })

  it('returns a distinct tag per age band', () => {
    const tags = [16, 22, 28, 38, 50, 62, 80].map(a => getAgeInsight(a).tag)
    expect(new Set(tags).size).toBe(tags.length)
  })

  it('falls back to 24 for non numeric input', () => {
    expect(getAgeInsight('abc').title).toBe('۲۴ سال زندگی.')
  })
})

describe('getDurationInsight', () => {
  it.each([
    [20, 'وقت فشرده و متمرکز'],
    [40, 'تعادل هوشمند'],
    [60, 'وقت زیاده'],
    [90, 'تعهد حرفه‌ای'],
  ])('%i minutes maps to %s', (duration, tag) => {
    expect(getDurationInsight(duration).tag).toBe(tag)
  })
})

describe('getGoalReaction', () => {
  it('matches the goal or defaults to lose weight', () => {
    expect(getGoalReaction('gain_weight').title).toBe('کمی قوی‌تر.')
    expect(getGoalReaction('maintain').title).toBe('متعادل و پایدار.')
    expect(getGoalReaction('lose_weight').title).toBe('کمی سبک‌تر.')
    expect(getGoalReaction('anything').title).toBe('کمی سبک‌تر.')
  })
})

describe('synthesizeFeelings', () => {
  it('asks for a rhythm when nothing is selected', () => {
    expect(synthesizeFeelings([]).sentence).toContain('ریتم منظم')
  })

  it('joins one to three feelings into one sentence', () => {
    const one = synthesizeFeelings(['تمرکز'])
    expect(one.sentence).toContain(FEELING_INSIGHTS['تمرکز'].action)

    const three = synthesizeFeelings(['قدرت', 'خواب بهتر', 'انرژی بیشتر'])
    expect(three.sentence).toContain(FEELING_INSIGHTS['قدرت'].action)
    expect(three.sentence).toContain(FEELING_INSIGHTS['خواب بهتر'].action)
    expect(three.sentence).toContain(FEELING_INSIGHTS['انرژی بیشتر'].action)
  })

  it('ignores feelings beyond the first three', () => {
    const sentence = synthesizeFeelings(['قدرت', 'خواب بهتر', 'انرژی بیشتر', 'تمرکز']).sentence
    expect(sentence).not.toContain(FEELING_INSIGHTS['تمرکز'].action)
  })

  it('falls back to the raw label for unknown feelings', () => {
    expect(synthesizeFeelings(['حس ناشناخته']).sentence).toContain('حس ناشناخته')
  })
})

describe('getMusclesSynthesis', () => {
  it('defaults to a full body synthesis', () => {
    expect(getMusclesSynthesis().title).toContain('تمام عضلات')
    expect(getMusclesSynthesis(['all']).title).toContain('تمام عضلات')
  })

  it('focuses on a single muscle group', () => {
    expect(getMusclesSynthesis(['chest']).title).toBe('تمرکز ویژه روی عضلات سینه')
  })

  it('prioritizes the first two selections', () => {
    expect(getMusclesSynthesis(['legs', 'arms']).title).toBe('اولویت: پاها و ران و بازو و ساعد')
  })
})

describe('option tables', () => {
  it('keeps stable ids for the avatar and body steps', () => {
    expect(BODY_TYPES.map(b => b.id)).toEqual(['lean', 'average', 'heavy', 'muscular'])
    expect(Object.keys(BODY_TYPE_REACTIONS).sort()).toEqual(['average', 'heavy', 'lean', 'muscular'])
  })

  it('ships three pace presets with gram targets', () => {
    expect(PACE_PRESETS.map(p => [p.id, p.grams])).toEqual([
      ['slow', 250],
      ['recommended', 500],
      ['fast', 800],
    ])
  })

  it('keeps the muscle and physique tables aligned with the UI', () => {
    expect(TARGET_MUSCLES).toHaveLength(7)
    expect(TARGET_MUSCLES[0].id).toBe('abs')
    expect(TARGET_PHYSIQUES.map(p => p.id)).toEqual(['lean', 'athletic', 'muscular', 'heavy_muscle'])
  })
})
