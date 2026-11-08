import { describe, it, expect, beforeEach } from 'vitest'
import {
  REFERRAL_MILESTONES,
  calcMilestoneProgress,
  buildReferralUrl,
  buildShareMessage,
  getSavedReferralCode,
  saveReferralCode,
} from './referral-model.js'

describe('referral-model', () => {
  it('defines 4 ascending milestone tiers with tokens and perks', () => {
    expect(REFERRAL_MILESTONES.length).toBe(4)
    expect(REFERRAL_MILESTONES[0].minInvites).toBe(1)
    expect(REFERRAL_MILESTONES[1].minInvites).toBe(3)
    expect(REFERRAL_MILESTONES[2].minInvites).toBe(5)
    expect(REFERRAL_MILESTONES[3].minInvites).toBe(10)
  })

  it('calculates milestone progress correctly for 0 invites', () => {
    const res = calcMilestoneProgress(0)
    expect(res.count).toBe(0)
    expect(res.currentMilestone).toBeNull()
    expect(res.nextMilestone.tier).toBe(1)
    expect(res.percent).toBe(0)
    expect(res.needed).toBe(1)
  })

  it('calculates milestone progress correctly for 2 invites (in Tier 1)', () => {
    const res = calcMilestoneProgress(2)
    expect(res.count).toBe(2)
    expect(res.currentMilestone.tier).toBe(1)
    expect(res.nextMilestone.tier).toBe(2)
    // 2 invites is halfway from 1 to 3 -> (2-1)/(3-1) = 50%
    expect(res.percent).toBe(50)
    expect(res.needed).toBe(1)
  })

  it('calculates milestone progress correctly for 12 invites (Max Tier reached)', () => {
    const res = calcMilestoneProgress(12)
    expect(res.count).toBe(12)
    expect(res.currentMilestone.tier).toBe(4)
    expect(res.nextMilestone).toBeNull()
    expect(res.percent).toBe(100)
    expect(res.needed).toBe(0)
  })

  it('builds valid referral URL with query param', () => {
    const url = buildReferralUrl('REF123')
    expect(url).toContain('?ref=REF123')
  })

  it('builds share messages in Persian and English', () => {
    const faMsg = buildShareMessage('REFABC', true)
    expect(faMsg).toContain('REFABC')
    expect(faMsg).toContain('۲۰٪')

    const enMsg = buildShareMessage('REFABC', false)
    expect(enMsg).toContain('REFABC')
    expect(enMsg).toContain('20%')
  })

  it('handles saveReferralCode and getSavedReferralCode', () => {
    saveReferralCode('TESTCODE')
    expect(getSavedReferralCode()).toBe('TESTCODE')
    saveReferralCode(null)
    expect(getSavedReferralCode()).toBe('')
  })
})
