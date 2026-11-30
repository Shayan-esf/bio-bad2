import { describe, expect, it } from 'vitest'
import {
  generateHypnogramStages,
  calculateWeeklyStagesDistribution,
  generateNocturnalSignals,
  SLEEP_STAGES_CONFIG,
} from './sleep-stages-helper.js'

describe('sleep-stages-helper', () => {
  it('defines 4 valid sleep stages configuration', () => {
    expect(SLEEP_STAGES_CONFIG.awake.level).toBe(1)
    expect(SLEEP_STAGES_CONFIG.rem.level).toBe(2)
    expect(SLEEP_STAGES_CONFIG.light.level).toBe(3)
    expect(SLEEP_STAGES_CONFIG.deep.level).toBe(4)
  })

  it('generates synthetic hypnogram stages when rawStages are not provided', () => {
    const res = generateHypnogramStages({
      bedTime: '23:00',
      wakeTime: '07:00',
    })

    expect(res.timelineMinutes).toBe(480)
    expect(res.segments.length).toBeGreaterThan(5)
    expect(res.totals.deep).toBeGreaterThan(0)
    expect(res.totals.rem).toBeGreaterThan(0)
    expect(res.totals.light).toBeGreaterThan(0)
    expect(res.totals.awake).toBeGreaterThan(0)
    expect(res.totals.total).toBe(480)
  })

  it('maps raw Health Connect / HealthKit stages into hypnogram segments', () => {
    const raw = [
      { stage: 'deep', start: 1700000000000, end: 1700003600000 }, // 60m
      { stage: 'rem', start: 1700003600000, end: 1700007200000 }, // 60m
      { stage: 'light', start: 1700007200000, end: 1700014400000 }, // 120m
      { stage: 'awake', start: 1700014400000, end: 1700015000000 }, // 10m
    ]

    const res = generateHypnogramStages({
      bedTime: '23:30',
      wakeTime: '07:15',
      rawStages: raw,
      totalDurationMinutes: 250,
    })

    expect(res.segments.length).toBe(4)
    expect(res.totals.deep).toBe(60)
    expect(res.totals.rem).toBe(60)
    expect(res.totals.light).toBe(120)
    expect(res.totals.awake).toBe(10)
  })

  it('preserves the real time gap between recorded fragments', () => {
    const start = Date.UTC(2026, 10, 29, 23)
    const hour = 3600000
    const result = generateHypnogramStages({
      bedTime: '23:00',
      totalDurationMinutes: 120,
      rawStages: [
        { stage: 'deep', start, end: start + hour },
        { stage: 'rem', start: start + 2 * hour, end: start + 3 * hour },
      ],
    })
    expect(result.timelineMinutes).toBe(180)
    expect(result.segments[1]).toMatchObject({ startMinute: 120, startTimeStr: '01:00' })
  })

  it('calculates 7-day weekly stages distribution', () => {
    const mockStore = {
      sleep: {
        '2026-11-01': { totalMinutes: 480, deepMinutes: 100, remMinutes: 110 },
        '2026-10-31': { totalMinutes: 450, deepMinutes: 90, remMinutes: 95 },
      },
    }

    const dist = calculateWeeklyStagesDistribution(mockStore, '2026-11-01')
    expect(dist.days.length).toBe(7)
    expect(dist.avgDuration).toBeGreaterThan(400)
    expect(dist.avgDeep).toBeGreaterThan(0)
    expect(dist.avgRem).toBeGreaterThan(0)
    expect(dist.avgEfficiency).toBeGreaterThan(80)
  })

  it('generates nocturnal signals time series for HRV, HR, and SpO2', () => {
    const signals = generateNocturnalSignals({
      bedTime: '23:30',
      wakeTime: '07:15',
      restingBpm: 56,
      hrvMs: 68,
      spo2: 98,
    })

    expect(signals.hrv.points.length).toBe(14)
    expect(signals.heartRate.points.length).toBe(14)
    expect(signals.spo2.points.length).toBe(14)
    expect(signals.heartRate.min).toBeLessThanOrEqual(56)
    expect(signals.hrv.avg).toBe(68)
  })
})
