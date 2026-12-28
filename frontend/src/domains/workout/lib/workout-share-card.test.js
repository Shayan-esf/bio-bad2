import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { _setLangState } from '@shared/lib/i18n/i18n-core.js'
import { buildWorkoutReportShareCard, WORKOUT_SESSION_LADDER } from './workout-share-card.js'
import { normalizeShareCard } from '@shared/ui/share/share-card-model.js'

beforeEach(() => { _setLangState('fa', null, null, null) })
afterEach(() => { _setLangState('en', null, null, null) })

describe('buildWorkoutReportShareCard', () => {
  const dummyWorkout = {
    id: 'w101',
    name: 'روز دوم: زیربغل، پشت، کول، شکم و هوازی',
    d: '2026-11-08',
    start: 1700000000000,
    end: 1700003000000, // 50 min
    vol: 8400,
    prs: ['pullup', 'lat_pulldown'],
    note: 'تمرین عالی و سنگین با انرژی بالا',
    entries: [
      {
        id: 'lat_pulldown',
        sets: [
          { w: 50, r: 10, done: true },
          { w: 60, r: 8, done: true },
          { w: 70, r: 6, done: true },
        ],
      },
      {
        id: 'cable_row',
        sets: [
          { w: 45, r: 12, done: true },
          { w: 55, r: 10, done: true },
        ],
      },
    ],
  }

  it('builds a valid share card with workout title, stats, and BioPad branding', () => {
    const card = buildWorkoutReportShareCard(dummyWorkout, {
      st: { unit: 'kg' },
      isFa: true,
      nameOf: (e) => (e.id === 'lat_pulldown' ? 'زیربغل سیم‌کش' : 'قایقی'),
    })

    expect(card).not.toBeNull()
    expect(card.title).toBe('روز دوم: زیربغل، پشت، کول، شکم و هوازی')
    expect(card.eyebrow).toBe('گزارش جلسه تمرینی بیوپاد')
    expect(card.handle).toBe('@biopad.app')
    expect(card.footer).toContain('بیوپاد')
    expect(card.metrics).toHaveLength(4)
    expect(card.metrics[0].label).toBe('کالری سوزانده‌شده')
    expect(card.metrics[0].value).toContain('کالری')
    expect(card.hero.caption).toContain('کیلوکالری')
    expect(card.chart).not.toBeNull()
    expect(card.chart.points.length).toBe(2)

    // Verify it passes full schema normalization for ShareCardStudio
    const normalized = normalizeShareCard(card)
    expect(normalized.title).toBe(card.title)
    expect(normalized.footer).toContain('بیوپاد')
    expect(normalized.hero.trend).toBe('up') // has PRs
  })

  it('returns null when workout is falsy', () => {
    expect(buildWorkoutReportShareCard(null)).toBeNull()
  })

  it('handles english locale correctly', () => {
    _setLangState('en', null, null, null)
    const card = buildWorkoutReportShareCard(dummyWorkout, {
      st: { unit: 'lbs' },
      isFa: false,
    })

    expect(card.eyebrow).toBe('BioPad Workout Report')
    expect(card.footer).toContain('BioPad')
    expect(card.handle).toBe('@biopad.app')
  })
})
