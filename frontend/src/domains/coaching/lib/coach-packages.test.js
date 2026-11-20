import { describe, expect, it } from 'vitest'
import {
  DEFAULT_COACH_PACKAGE_CONFIG,
  getCoachTier,
  getFreeTraineeCap,
  isCoachPro,
  isPackageFeatureAllowed,
  isTraineeCapReached,
} from './coach-packages.js'

const inDays = n => new Date(Date.now() + n * 86400000).toISOString()

describe('coach-packages free trainee cap', () => {
  it('ships a default free quota of 10 trainees', () => {
    expect(DEFAULT_COACH_PACKAGE_CONFIG.freeQuota.trainees).toBe(10)
    expect(getFreeTraineeCap()).toBe(10)
  })

  it('reads the cap from a supplied config', () => {
    expect(getFreeTraineeCap({ freeQuota: { trainees: 3 } })).toBe(3)
    expect(getFreeTraineeCap({ freeQuota: { trainees: 0 } })).toBe(0)
  })

  it('falls back to the default for a missing or invalid cap', () => {
    expect(getFreeTraineeCap({})).toBe(10)
    expect(getFreeTraineeCap(null)).toBe(10)
    expect(getFreeTraineeCap({ freeQuota: { trainees: 'abc' } })).toBe(10)
    expect(getFreeTraineeCap({ freeQuota: { trainees: -1 } })).toBe(10)
  })

  it('caps free coaches and never caps PRO', () => {
    const free = { subscription: { tier: 'pay_per_send' } }
    const pro = { subscription: { tier: 'pro', expiresAt: inDays(30) } }
    const expiredPro = { subscription: { tier: 'pro', expiresAt: inDays(-1) } }

    expect(isTraineeCapReached(free, 9)).toBe(false)
    expect(isTraineeCapReached(free, 10)).toBe(true)
    expect(isTraineeCapReached(free, 11)).toBe(true)

    expect(isTraineeCapReached(pro, 999)).toBe(false)
    expect(isTraineeCapReached(expiredPro, 10)).toBe(true)

    expect(getCoachTier(pro)).toBe('pro')
    expect(getCoachTier(free)).toBe('pay_per_send')
    expect(isCoachPro(expiredPro)).toBe(false)
  })

  it('honours a custom cap when judging the free tier', () => {
    expect(isTraineeCapReached({ subscription: { tier: 'pay_per_send' } }, 2, { freeQuota: { trainees: 2 } })).toBe(true)
    expect(isTraineeCapReached({ subscription: { tier: 'pay_per_send' } }, 1, { freeQuota: { trainees: 2 } })).toBe(false)
  })

  it('correctly gates package features for free and pro tiers based on config', () => {
    const freeCoach = { subscription: { tier: 'pay_per_send' } }
    const proCoach = { subscription: { tier: 'pro', expiresAt: inDays(30) } }

    // Defaults: workout_bank is in free, video_studio is pro only
    expect(isPackageFeatureAllowed(freeCoach, 'workout_bank')).toBe(true)
    expect(isPackageFeatureAllowed(freeCoach, 'video_studio')).toBe(false)
    expect(isPackageFeatureAllowed(proCoach, 'video_studio')).toBe(true)

    // Custom config with video_studio enabled in free
    const customConfig = {
      packageFeatures: {
        free: ['workout_bank', 'video_studio'],
        pro: ['workout_bank', 'video_studio', 'shop'],
      },
    }
    expect(isPackageFeatureAllowed(freeCoach, 'video_studio', customConfig)).toBe(true)
    expect(isPackageFeatureAllowed(freeCoach, 'diet_bank', customConfig)).toBe(false)
  })
})
