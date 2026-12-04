import { describe, expect, it } from 'vitest'
import { normalizeFasting } from './fasting.js'
import { fastingPlanSessions } from './fasting-plan.js'

describe('fasting plan adherence', () => {
  const planned = { time: '20:00', protocol: '14_10' }
  const plan = {
    '2026-12-01': planned,
    '2026-12-02': planned,
    '2026-12-03': planned,
    '2026-12-04': planned,
  }
  const entry = (day, length) => {
    const startMs = new Date(day + 'T20:00').getTime()
    const duration = length * 3600000
    return { startMs, endMs: startMs + duration, duration }
  }

  it('uses the start day for overnight fasts and the planned duration for the target', () => {
    const entries = [entry('2026-12-01', 14), entry('2026-12-02', 12)]
    const now = new Date('2026-12-04T11:00').getTime()
    expect(fastingPlanSessions(plan, entries, now).map(row => row.status)).toEqual([
      'met', 'short', 'unlogged', 'pending',
    ])
  })

  it('preserves valid plans when loading state and omits invalid times and protocols', () => {
    expect(normalizeFasting({ plan: {
      '2026-12-01': planned,
      '2026-12-02': { ...planned, time: '26:00' },
      '2026-12-03': { ...planned, protocol: 'bad' },
    } }).plan).toEqual({ '2026-12-01': planned })
  })
})
