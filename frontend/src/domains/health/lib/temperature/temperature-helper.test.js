import { describe, it, expect } from 'vitest'
import {
  getTemperatureStatus,
  generateDailyTemperatureSeries,
  generatePeriodTemperatureData,
  resolveTemperatureData,
  TEMPERATURE_STATUSES,
  TEMPERATURE_DAY_EVENTS
} from './temperature-helper.js'

describe('temperature-helper domain logic', () => {
  it('correctly classifies temperature statuses based on delta thresholds', () => {
    expect(getTemperatureStatus(0.1).id).toBe(TEMPERATURE_STATUSES.stable.id)
    expect(getTemperatureStatus(0.6).id).toBe(TEMPERATURE_STATUSES.elevated.id)
    expect(getTemperatureStatus(1.2).id).toBe(TEMPERATURE_STATUSES.high_fever.id)
    expect(getTemperatureStatus(-0.7).id).toBe(TEMPERATURE_STATUSES.drop.id)
    expect(getTemperatureStatus(null).id).toBe(TEMPERATURE_STATUSES.stable.id)
  })

  it('generates 48 points covering 24 hours with valid bounds', () => {
    const series = generateDailyTemperatureSeries(12, 0.3)
    expect(series).toHaveLength(48)
    series.forEach(point => {
      expect(point.delta).toBeGreaterThanOrEqual(-1.45)
      expect(point.delta).toBeLessThanOrEqual(1.45)
      expect(point.absTemp).toBeGreaterThan(34)
      expect(point.absTemp).toBeLessThan(39)
    })
  })

  it('generates periodic data for weekly, monthly and 6months', () => {
    const weekly = generatePeriodTemperatureData('weekly', false)
    expect(weekly).toHaveLength(7)
    expect(weekly[0]).toHaveProperty('delta')

    const monthly = generatePeriodTemperatureData('monthly', true)
    expect(monthly).toHaveLength(5)

    const sixMonths = generatePeriodTemperatureData('sixMonths', false)
    expect(sixMonths).toHaveLength(6)
  })

  it('resolves telemetry data properly with fallback defaults', () => {
    const resolved = resolveTemperatureData({
      telemetry: {
        skinTemperature: {
          hasData: true,
          deltaCelsius: 0.35,
          baselineCelsius: 36.6
        }
      }
    })
    expect(resolved.hasData).toBe(true)
    expect(resolved.deltaCelsius).toBe(0.35)
    expect(resolved.status).toBeDefined()
    expect(resolved.nightAvg).toBeDefined()
    expect(resolved.dayAvg).toBeDefined()
    expect(resolved.dailySeries).toHaveLength(48)
    expect(resolved.events).toBe(TEMPERATURE_DAY_EVENTS)
  })
})
