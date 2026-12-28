import { describe, it, expect } from 'vitest'
import {
  PLAN_TIERS,
  DEFAULT_PLAN_TIERS,
  getActivePlanTiers,
  getActiveCoupons,
  getActiveModuleTiers,
  saveAdminSubscriptionConfig,
  resetAdminSubscriptionConfig,
  BILLING_CYCLES,
  formatToman,
  calcPlanPrice,
  KNOWN_COUPONS,
  DEFAULT_SUBSCRIPTION,
  effectiveSubscription,
  grantWelcomeTrial,
  grantProfileBonus,
  accountAgeMs,
  isNewAccountWithinDays,
  hasPlusOrProSubscription,
} from './subscription.js'

describe('Subscription Domain Logic', () => {
  it('defines 3 tiers with matching attributes', () => {
    expect(PLAN_TIERS.basic).toBeDefined()
    expect(PLAN_TIERS.plus).toBeDefined()
    expect(PLAN_TIERS.premium).toBeDefined()

    expect(PLAN_TIERS.basic.monthlyPrice).toBe(0)
    expect(PLAN_TIERS.plus.monthlyPrice).toBe(99000)
    expect(PLAN_TIERS.premium.monthlyPrice).toBe(189000)
  })

  it('formats Toman amounts correctly in Persian and English', () => {
    expect(formatToman(0, true)).toBe('رایگان')
    expect(formatToman(0, false)).toBe('Free')
    expect(formatToman(99000, true)).toContain('۹۹٬۰۰۰')
    expect(formatToman(99000, true)).toContain('تومان')
    expect(formatToman(99000, false)).toBe('99,000 Toman')
  })

  it('calculates monthly and half-year pricing with 20% discount', () => {
    // Basic plan
    const basicMonthly = calcPlanPrice('basic', 'monthly')
    expect(basicMonthly.total).toBe(0)
    expect(basicMonthly.savings).toBe(0)

    // Plus monthly
    const plusMonthly = calcPlanPrice('plus', 'monthly')
    expect(plusMonthly.total).toBe(99000)
    expect(plusMonthly.monthlyEquivalent).toBe(99000)
    expect(plusMonthly.discountPct).toBe(0)

    // Plus half-year (20% discount: 99000 * 6 = 594000; 20% off = 475200; monthly eq = 79200)
    const plusHalfYear = calcPlanPrice('plus', 'halfYear')
    expect(plusHalfYear.total).toBe(475200)
    expect(plusHalfYear.monthlyEquivalent).toBe(79200)
    expect(plusHalfYear.discountPct).toBe(20)
    expect(plusHalfYear.savings).toBe(118800)

    // Premium half-year (20% discount: 189000 * 6 = 1134000; 20% off = 907200; monthly eq = 151200)
    const premHalfYear = calcPlanPrice('premium', 'halfYear')
    expect(premHalfYear.total).toBe(907200)
    expect(premHalfYear.monthlyEquivalent).toBe(151200)
    expect(premHalfYear.discountPct).toBe(20)
  })

  it('does not apply unvalidated client-side coupons (coupons are server-authoritative)', () => {
    const withoutCoupon = calcPlanPrice('plus', 'monthly')
    const withCoupon = calcPlanPrice('plus', 'monthly', 'BIOPAD20')

    expect(KNOWN_COUPONS).toEqual({})
    expect(withCoupon.couponDiscountPct).toBe(0)
    expect(withCoupon.total).toBe(withoutCoupon.total)
  })

  it('provides free basic default subscription state without active paid tier', () => {
    expect(DEFAULT_SUBSCRIPTION.tier).toBe('basic')
    expect(DEFAULT_SUBSCRIPTION.cycle).toBe('monthly')
    expect(DEFAULT_SUBSCRIPTION.autoRenew).toBe(false)
    expect(DEFAULT_SUBSCRIPTION.daysLeft).toBeNull()
    expect(DEFAULT_SUBSCRIPTION.invoices).toHaveLength(0)

    // Legacy mock data cleansing test
    const legacyMock = {
      tier: 'plus',
      isTrial: true,
      daysLeft: 38,
      invoices: [{ id: 'inv_1042' }],
    }
    const cleansed = effectiveSubscription(legacyMock)
    expect(cleansed.tier).toBe('basic')
  })

  it('supports admin-customized plan tiers and coupons', () => {
    const customS = {
      subscriptionPlansConfig: {
        tiers: {
          ...DEFAULT_PLAN_TIERS,
          plus: {
            ...DEFAULT_PLAN_TIERS.plus,
            monthlyPrice: 129000,
          },
        },
        coupons: {
          SPRING50: { code: 'SPRING50', discountPct: 50, description: 'Spring 50%' },
        },
        moduleTiers: {
          caffeine_window: ['plus', 'premium'],
        },
      },
    }

    const activeTiers = getActivePlanTiers(customS)
    expect(activeTiers.plus.monthlyPrice).toBe(129000)

    const activeCoupons = getActiveCoupons(customS)
    expect(activeCoupons.SPRING50.discountPct).toBe(50)

    const activeModuleTiers = getActiveModuleTiers(customS)
    expect(activeModuleTiers.caffeine_window).toEqual(['plus', 'premium'])
  })

  it('grants 10-day welcome trial for new users', () => {
    const profile = {}
    const sub = grantWelcomeTrial(DEFAULT_SUBSCRIPTION, profile)

    expect(sub.tier).toBe('plus')
    expect(sub.isTrial).toBe(true)
    expect(sub.daysLeft).toBe(10)
    expect(sub.periodDays).toBe(10)
    expect(sub.trialGrantedAt).toBeTypeOf('number')
    expect(sub.profileBonusClaimed).toBe(false)
    expect(profile.firstLoginAt).toBe(sub.trialGrantedAt)
  })

  it('grants +20 days bonus upon profile completion (total 30 days)', () => {
    const trialSub = {
      tier: 'plus',
      isTrial: true,
      daysLeft: 10,
      periodDays: 10,
      trialGrantedAt: Date.now(),
      profileBonusClaimed: false,
    }

    const res = grantProfileBonus(trialSub)
    expect(res.granted).toBe(true)
    expect(res.daysLeft).toBe(30)
    expect(res.sub.profileBonusClaimed).toBe(true)
    expect(res.sub.tier).toBe('plus')
    expect(res.sub.isTrial).toBe(true)

    // Second call should not grant bonus again
    const res2 = grantProfileBonus(res.sub)
    expect(res2.granted).toBe(false)
    expect(res2.daysLeft).toBe(30)
  })

  it('treats a profile registered within the week as new, and an older one as not', () => {
    const now = Date.now()
    const day = 24 * 60 * 60 * 1000
    expect(isNewAccountWithinDays({ created: new Date(now - 2 * day).toISOString() })).toBe(true)
    expect(isNewAccountWithinDays({ created: new Date(now - 8 * day).toISOString() })).toBe(false)
    // A record from before the server kept a creation stamp falls back to the first-login time.
    expect(isNewAccountWithinDays(null, { firstLoginAt: now - day })).toBe(true)
    // Nothing known at all — a guest, or an account this device never saw sign in.
    expect(isNewAccountWithinDays(null, {})).toBe(false)
    expect(accountAgeMs(null, {})).toBeNull()
    expect(accountAgeMs({ created: new Date(now - 3 * day).toISOString() })).toBeGreaterThanOrEqual(3 * day)
  })

  it('grants Plus and Pro/Premium access only to paid tiers', () => {
    expect(hasPlusOrProSubscription(null)).toBe(false)
    expect(hasPlusOrProSubscription({ tier: 'basic' })).toBe(false)
    expect(hasPlusOrProSubscription({ tier: 'plus' })).toBe(true)
    expect(hasPlusOrProSubscription({ tier: 'premium' })).toBe(true)
    expect(hasPlusOrProSubscription({ tier: 'pro' })).toBe(true)
    // Legacy demo trial is cleansed to basic
    expect(hasPlusOrProSubscription({ tier: 'plus', isTrial: true, invoices: [{ id: 'inv_1042' }] })).toBe(false)
  })
})
