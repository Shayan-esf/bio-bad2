import { describe, it, expect } from 'vitest'
import {
  getOxygenStatus,
  OXYGEN_STATUSES,
  generateDailyOxygenSeries,
  generatePeriodOxygenData,
  resolveOxygenData,
  OXYGEN_FACTS,
  MOCK_OXYGEN_DROPS
} from './oxygen-helper.js'

describe('oxygen-helper', () => {
  it('classifies SpO2 levels correctly into standard clinical statuses', () => {
    expect(getOxygenStatus(99).id).toBe(OXYGEN_STATUSES.optimal.id)
    expect(getOxygenStatus(97).id).toBe(OXYGEN_STATUSES.optimal.id)
    expect(getOxygenStatus(96).id).toBe(OXYGEN_STATUSES.normal.id)
    expect(getOxygenStatus(95).id).toBe(OXYGEN_STATUSES.normal.id)
    expect(getOxygenStatus(94).id).toBe(OXYGEN_STATUSES.attention.id)
    expect(getOxygenStatus(90).id).toBe(OXYGEN_STATUSES.attention.id)
    expect(getOxygenStatus(88).id).toBe(OXYGEN_STATUSES.low.id)
    expect(getOxygenStatus(null).id).toBe(OXYGEN_STATUSES.normal.id)
  })

  it('generates a full 24-hour daily quarter-hourly series with 96 points', () => {
    const series = generateDailyOxygenSeries({ baseSpo2: 98, minNightSpo2: 93 })
    expect(series).toHaveLength(96)
    expect(series[0].hour).toBe(0)
    expect(series[95].hour).toBe(23.75)

    // Values should stay bounded in human physiological bounds
    for (const point of series) {
      expect(point.value).toBeGreaterThanOrEqual(88)
      expect(point.value).toBeLessThanOrEqual(100)
    }
  })

  it('generates period aggregate data for weekly, monthly, and 6-month views', () => {
    const weekly = generatePeriodOxygenData('weekly')
    expect(weekly).toHaveLength(7)
    expect(weekly[0].label).toBe('شنبه')

    const monthly = generatePeriodOxygenData('monthly')
    expect(monthly).toHaveLength(4)

    const sixMonths = generatePeriodOxygenData('sixMonths')
    expect(sixMonths).toHaveLength(6)

    const nightly = generatePeriodOxygenData('nightly', true)
    expect(nightly).toHaveLength(7)
    expect(nightly[0].value).toBeLessThan(weekly[0].value)
  })

  it('resolves oxygen data with sparse Health Connect fallback gracefully', () => {
    const resolvedWithoutData = resolveOxygenData({ telemetry: null, currentIso: '2026-11-02' })
    expect(resolvedWithoutData.hasRealData).toBe(false)
    expect(resolvedWithoutData.spo2).toBe(98)
    expect(resolvedWithoutData.dailySeries).toHaveLength(96)

    const resolvedWithData = resolveOxygenData({
      telemetry: {
        bloodOxygen: {
          hasData: true,
          spo2: 96,
          minNightSpo2: 92
        }
      },
      currentIso: '2026-11-02'
    })
    expect(resolvedWithData.hasRealData).toBe(true)
    expect(resolvedWithData.spo2).toBe(96)
    expect(resolvedWithData.minNightSpo2).toBe(92)
  })

  it('provides scientific facts and drop events matching specification', () => {
    expect(OXYGEN_FACTS.length).toBeGreaterThanOrEqual(4)
    expect(MOCK_OXYGEN_DROPS.length).toBeGreaterThan(0)
    expect(MOCK_OXYGEN_DROPS[0].persianDateLabel).toBeDefined()
  })
})
