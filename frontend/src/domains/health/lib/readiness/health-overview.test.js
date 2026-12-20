import { describe, it, expect } from 'vitest'
import { calculateHealthOverview, mergeHealthScoreData } from './health-overview.js'
import { dateBefore } from './readiness-pillars.js'

const iso = '2026-10-16'
const now = new Date(iso + 'T16:00:00').getTime()

describe('health overview model', () => {
  it('does not make up health or recovery scores on empty input', () => {
    const result = calculateHealthOverview({}, iso, now)
    expect(result.healthScore).toBeNull()
    expect(result.recovery.score).toBeNull()
    expect(result.dataScore).toBe(0)
  })
  it('counts valid data independently from score, including abnormal readings', () => {
    const S = { healthMetrics: { dailySummaries: { [iso]: { steps: 0, oxygenSaturation: 89, bloodPressureSystolic: 145, bloodPressureDiastolic: 95 } } } }
    const result = calculateHealthOverview(S, iso, now)
    expect(result.dataCount).toBe(3)
    expect(result.healthScore).toBeNull()
  })
  it('requires at least three observed days in two domains, never treats early current-day steps as a deficit', () => {
    const summaries = Object.fromEntries(Array.from({ length: 7 }, (_, i) => [dateBefore(iso, i + 1), { steps: 10000, sleepMinutes: 480 }]))
    const S = { healthMetrics: { dailySummaries: { ...summaries, [iso]: { steps: 10, sleepMinutes: 480 } } } }
    const result = calculateHealthOverview(S, iso, now)
    expect(result.healthScore).toBe(100)
    expect(result.healthCoverage).toBe(65)
    const noHistory = calculateHealthOverview({ healthMetrics: { dailySummaries: { [iso]: summaries[dateBefore(iso, 1)] } } }, iso, now)
    expect(noHistory.healthScore).toBeNull()
  })
  it('uses dated HRV and RHR, ignores future readings and keeps SDNN separate', () => {
    const previous = dateBefore(iso, 1)
    const merged = mergeHealthScoreData({}, [{ date: iso, sleepMinutes: 450 }, { date: '2026-10-17', steps: 10000 }], { vit: {
      hrv: [{ time: new Date(previous + 'T08:00:00').getTime(), rmssd: 45 }, { time: now, sdnn: 61 }],
      restingHeartRate: [{ time: new Date(previous + 'T08:00:00').getTime(), bpm: 62 }],
    } }, iso)
    expect(merged.healthMetrics.dailySummaries[iso]).toEqual({ sleepMinutes: 450, hrvSdnn: 61 })
    expect(merged.healthMetrics.dailySummaries[previous]).toEqual({ hrvRmssd: 45, restingHeartRate: 62 })
    expect(merged.healthMetrics.dailySummaries['2026-10-17']).toBeUndefined()
  })
})
