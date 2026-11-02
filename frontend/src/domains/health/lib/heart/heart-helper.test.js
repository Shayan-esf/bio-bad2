import { describe, it, expect } from 'vitest'
import {
  HEART_ZONES,
  getHeartZone,
  HRV_STATUSES,
  getHrvStatus,
  getDailyTimelineData,
  getWeeklyHeartRateData,
  getHrvTrendData,
  getRestingHeartRateTrend,
} from './heart-helper.js'

describe('heart-helper', () => {
  it('correctly categorizes heart rate zones', () => {
    expect(getHeartZone(55).id).toBe(HEART_ZONES.resting.id)
    expect(getHeartZone(75).id).toBe(HEART_ZONES.warmup.id)
    expect(getHeartZone(125).id).toBe(HEART_ZONES.fatBurn.id)
    expect(getHeartZone(155).id).toBe(HEART_ZONES.cardio.id)
    expect(getHeartZone(180).id).toBe(HEART_ZONES.peak.id)
  })

  it('correctly computes HRV recovery statuses based on baseline', () => {
    expect(getHrvStatus(65, 58).id).toBe(HRV_STATUSES.optimal.id)
    expect(getHrvStatus(59, 58).id).toBe(HRV_STATUSES.balanced.id)
    expect(getHrvStatus(48, 58).id).toBe(HRV_STATUSES.strained.id)
  })

  it('generates 24h daily timeline data with valid bounds and events', () => {
    const data = getDailyTimelineData(72, 56)
    expect(data.hours.length).toBeGreaterThan(5)
    expect(data.events.length).toBe(3)
    expect(data.baselineBpm).toBe(56)
    expect(data.maxBpm).toBeGreaterThan(data.minBpm)
  })

  it('generates 7-day weekly heart data', () => {
    const data = getWeeklyHeartRateData(60)
    expect(data.length).toBe(7)
    expect(data[0].day).toBe('شنبه')
    expect(data[6].day).toBe('جمعه')
  })

  it('generates valid HRV trends for week, month, and six months', () => {
    const week = getHrvTrendData('week', 'nightly', 60)
    expect(week.length).toBe(7)
    const month = getHrvTrendData('month', 'daily', 60)
    expect(month.length).toBe(30)
    const sixMonths = getHrvTrendData('sixMonths', 'nightly', 60)
    expect(sixMonths.length).toBe(24)
  })

  it('generates resting heart rate trends', () => {
    const week = getRestingHeartRateTrend('week', 58)
    expect(week.length).toBe(7)
  })
})
