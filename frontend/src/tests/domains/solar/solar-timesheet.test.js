import { describe, expect, it } from 'vitest'
import {
  SOLAR_DEVICES,
  SOLAR_PROGRESSION_STEPS,
  getRecommendedSolarMinutes,
  checkIntervalSafety,
  generateTimeSlots,
} from '../../../domains/solar/lib/solar-devices.js'

describe('solar-devices domain logic', () => {
  it('defines the standard solarium devices', () => {
    expect(SOLAR_DEVICES.length).toBe(2)
    expect(SOLAR_DEVICES[0].id).toBe('device_stand_1')
    expect(SOLAR_DEVICES[1].id).toBe('device_lie_2')
    expect(SOLAR_DEVICES[0].shortName).toBe('ایستاده ۱')
    expect(SOLAR_DEVICES[1].shortName).toBe('خوابیده ۲')
  })

  it('generates consistent time slots between 09:00 and 22:00 in 20-min intervals', () => {
    const slots = generateTimeSlots(9, 22, 20)
    expect(slots.length).toBe((22 - 9) * 3) // 13 hours * 3 slots per hour = 39 slots
    expect(slots[0].startTime).toBe('09:00')
    expect(slots[0].endTime).toBe('09:20')
    expect(slots[slots.length - 1].startTime).toBe('21:40')
    expect(slots[slots.length - 1].endTime).toBe('22:00')
  })

  it('recommends progression duration based on session index', () => {
    expect(getRecommendedSolarMinutes(1)).toBe(6)
    expect(getRecommendedSolarMinutes(2)).toBe(6)
    expect(getRecommendedSolarMinutes(3)).toBe(8)
    expect(getRecommendedSolarMinutes(4)).toBe(8)
    expect(getRecommendedSolarMinutes(5)).toBe(10)
    expect(getRecommendedSolarMinutes(6)).toBe(10)
    expect(getRecommendedSolarMinutes(7)).toBe(12)
    expect(getRecommendedSolarMinutes(8)).toBe(12)
    expect(getRecommendedSolarMinutes(9)).toBe(15)
    expect(getRecommendedSolarMinutes(12)).toBe(15)
  })

  it('warns when session interval is less than 48 hours for skin safety', () => {
    // 24 hours apart -> unsafe
    const unsafe = checkIntervalSafety('2026-11-19T10:00:00', '2026-11-20T10:00:00')
    expect(unsafe.safe).toBe(false)
    expect(unsafe.diffHours).toBe(24)
    expect(unsafe.message).toContain('هشدار ایمنی')

    // 48 hours apart -> safe
    const safe = checkIntervalSafety('2026-11-18T10:00:00', '2026-11-20T10:00:00')
    expect(safe.safe).toBe(true)
    expect(safe.diffHours).toBe(48)
    expect(safe.message).toContain('رعایت شده است')
  })

  it('defines 4 standard progressive tanning protocol steps', () => {
    expect(SOLAR_PROGRESSION_STEPS.length).toBe(4)
    expect(SOLAR_PROGRESSION_STEPS[0].minutes).toBe(6)
    expect(SOLAR_PROGRESSION_STEPS[1].minutes).toBe(8)
    expect(SOLAR_PROGRESSION_STEPS[2].minutes).toBe(10)
    expect(SOLAR_PROGRESSION_STEPS[3].minutes).toBe(12)
  })
})
