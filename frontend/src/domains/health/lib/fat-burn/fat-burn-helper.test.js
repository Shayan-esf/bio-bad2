import { describe, it, expect } from 'vitest'
import {
  FAT_BURN_ZONES_DEF,
  generateDailyFatBurnTimeline,
  generateWeeklyFatBurnSeries,
  getSampleFatBurnData,
  resolveFatBurnData
} from './fat-burn-helper.js'

describe('fat-burn-helper', () => {
  it('defines 5 valid metabolic zones', () => {
    expect(FAT_BURN_ZONES_DEF).toHaveLength(5)
    expect(FAT_BURN_ZONES_DEF[1].key).toBe('fatBurn')
    expect(FAT_BURN_ZONES_DEF[1].fatSharePct).toBe(70)
  })

  it('generates 25 fine 15-minute slots for the 6-hour timeline', () => {
    const timeline = generateDailyFatBurnTimeline()
    expect(timeline).toHaveLength(25)
    expect(timeline[0].time).toBe('00:00')
    expect(timeline[24].time).toBe('06:00')
    expect(timeline.every(p => p.bpm > 0)).toBe(true)
  })

  it('generates weekly 7-day adherence series', () => {
    const weekly = generateWeeklyFatBurnSeries()
    expect(weekly).toHaveLength(7)
    expect(weekly[0].dayFa).toBe('شنبه')
    expect(weekly.every(w => typeof w.fatBurnMinutes === 'number')).toBe(true)
  })

  it('resolves sample mode data properly', () => {
    const data = resolveFatBurnData({ mode: 'sample' })
    expect(data.hasData).toBe(true)
    expect(data.fatBurnMinutes).toBe(42)
    expect(data.activeCalories).toBe(647)
    expect(data.zones).toHaveLength(5)
  })

  it('resolves empty mode data with zero stats', () => {
    const data = resolveFatBurnData({ mode: 'empty' })
    expect(data.hasData).toBe(false)
    expect(data.fatBurnMinutes).toBe(0)
    expect(data.activeCalories).toBe(0)
    expect(data.zones.every(z => z.minutes === 0)).toBe(true)
  })

  it('falls back to sample data on localhost when no live Health Connect data is present', () => {
    const data = resolveFatBurnData({ mode: 'live', isLocalhost: true })
    expect(data.hasData).toBe(true)
    expect(data.isSampleFallback).toBe(true)
    expect(data.fatBurnMinutes).toBeGreaterThan(0)
  })

  it('returns empty state in live mode on production when no device is synced', () => {
    const data = resolveFatBurnData({ mode: 'live', isLocalhost: false })
    expect(data.hasData).toBe(false)
    expect(data.isSampleFallback).toBeUndefined()
  })

  it('uses live analysis when Health Connect data exists', () => {
    const liveAnalysis = {
      activeMinutes: 65,
      fatBurnMinutes: 38,
      activeCalories: 450,
      zones: [
        { id: 'z1', minutes: 10, percent: 15 },
        { id: 'z2', minutes: 38, percent: 60 }
      ]
    }
    const data = resolveFatBurnData({ liveAnalysis, mode: 'live', isLocalhost: true })
    expect(data.hasData).toBe(true)
    expect(data.fatBurnMinutes).toBe(38)
    expect(data.activeMinutes).toBe(65)
    expect(data.isSampleFallback).toBeUndefined()
  })
})
