import { describe, expect, it } from 'vitest'
import { computeRoutineAdherence, timeBucket } from './adherence.js'

describe('timeBucket', () => {
  it('maps 24h times into morning, noon, evening, night, or anytime', () => {
    expect(timeBucket('08:00')).toBe('morning')
    expect(timeBucket('13:30')).toBe('noon')
    expect(timeBucket('18:00')).toBe('evening')
    expect(timeBucket('22:00')).toBe('night')
    expect(timeBucket('02:00')).toBe('night')
    expect(timeBucket(null)).toBe('anytime')
  })
})

describe('computeRoutineAdherence', () => {
  const dates = ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04']

  it('computes adherence percentage, most-missed supplements, and top missed time slot', () => {
    const items = [
      { id: 'whey', name: 'پروتئین وی', kind: 'supplement', time: '09:00', active: true, days: [0, 1, 2, 3, 4, 5, 6] },
      { id: 'mag', name: 'منیزیم', kind: 'supplement', time: '22:00', active: true, days: [0, 1, 2, 3, 4, 5, 6] },
      { id: 'bp', name: 'قرص فشار', kind: 'medication', time: '08:00', active: true, days: [0, 1, 2, 3, 4, 5, 6] },
    ]
    const takenByDate = {
      '2026-12-01': [
        { id: 'whey', name: 'پروتئین وی', kind: 'supplement', time: '09:00' },
        { id: 'mag', name: 'منیزیم', kind: 'supplement', time: '22:00' },
      ],
      '2026-12-02': [{ id: 'whey', name: 'پروتئین وی', kind: 'supplement', time: '09:00' }],
      '2026-12-03': [{ id: 'whey', name: 'پروتئین وی', kind: 'supplement', time: '09:00' }],
      '2026-12-04': [],
    }

    const res = computeRoutineAdherence({
      dates,
      items,
      takenByDate,
      kind: 'supplement',
      todayIso: '2026-12-04',
    })

    // 4 days * 2 supplements = 8 scheduled; 4 taken => 50%
    expect(res.totalScheduled).toBe(8)
    expect(res.totalTaken).toBe(4)
    expect(res.adherencePct).toBe(50)
    expect(res.mostMissed[0]).toMatchObject({
      id: 'mag',
      name: 'منیزیم',
      bucket: 'night',
      scheduled: 4,
      missed: 3,
      missRate: 75,
    })
    expect(res.mostMissed[1]).toMatchObject({
      id: 'whey',
      missed: 1,
      missRate: 25,
    })
    expect(res.topMissedSlot).toEqual({ slot: 'night', count: 3 })
  })

  it('excludes future dates from scheduled and missed totals', () => {
    const items = [
      { id: 'creatine', name: 'کراتین', kind: 'supplement', time: '14:00', active: true, days: [0, 1, 2, 3, 4, 5, 6] },
    ]
    const res = computeRoutineAdherence({
      dates: ['2026-12-04', '2026-12-05', '2026-12-06'],
      items,
      takenByDate: { '2026-12-04': [{ id: 'creatine', name: 'کراتین', kind: 'supplement' }] },
      kind: 'supplement',
      todayIso: '2026-12-04',
    })
    expect(res.totalScheduled).toBe(1)
    expect(res.totalTaken).toBe(1)
    expect(res.adherencePct).toBe(100)
    expect(res.mostMissed).toEqual([])
  })

  it('falls back cleanly to legacy day counts when no routine is defined', () => {
    const res = computeRoutineAdherence({
      dates: ['2026-12-01', '2026-12-02'],
      items: [],
      takenByDate: {},
      kind: 'supplement',
      todayIso: '2026-12-02',
      legacyCountsByDate: { '2026-12-01': 2, '2026-12-02': 1 },
    })
    expect(res.hasRoutine).toBe(false)
    expect(res.totalScheduled).toBe(0)
    expect(res.totalTaken).toBe(3)
    expect(res.adherencePct).toBeNull()
  })
})
