import { describe, expect, it } from 'vitest'
import {
  buildSubscriptionHistory,
  formatSubscriptionDay,
  getCoachSubscriptionMeta,
  getSubscriptionQuotaRows,
  getSubscriptionSummary,
  toIsoDay,
} from './coach-subscription-helper.js'

const FIXED_NOW = new Date('2026-11-19T12:00:00Z').getTime()

describe('getCoachSubscriptionMeta', () => {
  const fixedNow = new Date('2026-11-19T12:00:00Z').getTime()

  it('handles coach with undefined or empty subscription', () => {
    const meta = getCoachSubscriptionMeta({}, fixedNow)
    expect(meta.isPro).toBe(false)
    expect(meta.isFree).toBe(true)
    expect(meta.isExpired).toBe(false)
    expect(meta.daysRemaining).toBe(0)
    expect(meta.totalDays).toBe(0)
    expect(meta.remainingPct).toBe(0)
    expect(meta.badgeText).toBe('پلن رایگان')
    expect(meta.tone).toBe('free')
  })

  it('handles coach with expired PRO subscription', () => {
    const coach = {
      subscription: {
        tier: 'pro',
        status: 'active',
        expiresAt: '2026-11-10T12:00:00Z',
      },
    }
    const meta = getCoachSubscriptionMeta(coach, fixedNow)
    expect(meta.isPro).toBe(false)
    expect(meta.isExpired).toBe(true)
    expect(meta.isFree).toBe(false)
    expect(meta.daysRemaining).toBe(0)
    expect(meta.badgeText).toBe('منقضی شده')
    expect(meta.tone).toBe('expired')
    expect(meta.expiresAtJalali).toBe('۱۴۰۵/۰۸/۱۹')
  })

  it('handles coach with active PRO subscription and calculates remaining days', () => {
    const coach = {
      subscription: {
        tier: 'pro',
        status: 'active',
        expiresAt: '2026-12-13T12:00:00Z', // 24 days later
      },
    }
    const meta = getCoachSubscriptionMeta(coach, fixedNow)
    expect(meta.isPro).toBe(true)
    expect(meta.isExpired).toBe(false)
    expect(meta.isFree).toBe(false)
    expect(meta.daysRemaining).toBe(24)
    expect(meta.badgeText).toContain('۲۴ روز')
    expect(meta.tone).toBe('pro')
  })

  it('reports the paid period, its length and the remaining share', () => {
    const coach = {
      subscription: {
        tier: 'pro',
        status: 'active',
        cycle: 'monthly',
        periodStartedAt: '2026-11-13T12:00:00Z',
        expiresAt: '2026-12-13T12:00:00Z',
      },
    }
    const meta = getCoachSubscriptionMeta(coach, fixedNow)
    expect(meta.totalDays).toBe(30)
    expect(meta.elapsedDays).toBe(6)
    expect(meta.remainingPct).toBe(80)
    expect(meta.elapsedPct).toBe(20)
    expect(meta.cycleLabel).toBe('دوره یک‌ماهه')
    expect(meta.startedAtJalali).toBe('۱۴۰۵/۰۸/۲۲')
    expect(meta.expiresAtJalali).toBe('۱۴۰۵/۰۹/۲۲')
    expect(meta.isEndingSoon).toBe(false)
  })

  it('flags a PRO that ends within a week', () => {
    const coach = {
      subscription: {
        tier: 'pro',
        status: 'active',
        cycle: 'monthly',
        expiresAt: '2026-11-24T12:00:00Z', // 5 days later
      },
    }
    const meta = getCoachSubscriptionMeta(coach, fixedNow)
    expect(meta.daysRemaining).toBe(5)
    expect(meta.isEndingSoon).toBe(true)
  })

  it('handles pay_per_send tier as free plan', () => {
    const coach = {
      subscription: {
        tier: 'pay_per_send',
        status: 'free',
      },
    }
    const meta = getCoachSubscriptionMeta(coach, fixedNow)
    expect(meta.isPro).toBe(false)
    expect(meta.isFree).toBe(true)
    expect(meta.tone).toBe('free')
  })
})

describe('date normalization', () => {
  it('reduces ISO timestamps to a day before formatting', () => {
    expect(toIsoDay('2026-12-13T12:00:00.000Z')).toBe('2026-12-13')
    expect(formatSubscriptionDay('2026-12-13T12:00:00.000Z')).toBe('۱۴۰۵/۰۹/۲۲')
  })

  it('keeps an already-Persian legacy date as written', () => {
    expect(formatSubscriptionDay('۱۴۰۴/۱۱/۰۱')).toBe('۱۴۰۴/۱۱/۰۱')
  })

  it('returns an empty string for missing dates', () => {
    expect(formatSubscriptionDay(null)).toBe('')
    expect(formatSubscriptionDay('')).toBe('')
  })
})

describe('getSubscriptionQuotaRows', () => {
  it('shows used, max and the remaining count of each PRO quota', () => {
    const rows = getSubscriptionQuotaRows({
      quota: { workoutPlans: { used: 2, max: 6 }, dietPlans: { used: 2, max: 2 } },
    })
    const workout = rows.find(row => row.key === 'workoutPlans')
    const diet = rows.find(row => row.key === 'dietPlans')
    const missing = rows.find(row => row.key === 'questionnaires')

    expect(workout).toMatchObject({ used: 2, max: 6, remaining: 4, pct: 33 })
    expect(workout.usedText).toBe('۲')
    expect(diet.pct).toBe(100)
    expect(missing).toMatchObject({ used: 0, max: 0, remaining: 0, pct: 0 })
  })
})

describe('buildSubscriptionHistory', () => {
  it('lists events newest first and does not repeat an invoice an event already points at', () => {
    const rows = buildSubscriptionHistory({
      events: [
        {
          id: 'e_revoke',
          type: 'revoke',
          at: '2026-10-01T10:00:00Z',
          by: 'مدیر کل',
          source: 'admin',
          previousExpiresAt: '2026-10-01T00:00:00Z',
        },
        {
          id: 'e_grant',
          type: 'grant',
          at: '2026-09-01T10:00:00Z',
          cycle: 'monthly',
          days: 30,
          by: 'مدیر کل',
          source: 'admin',
          expiresAt: '2026-10-01T10:00:00Z',
          invoiceId: 'inv_1',
        },
      ],
      invoices: [
        { id: 'inv_1', title: 'اشتراک PRO ماهانه', amount: 159200, date: '2026-09-01', status: 'paid' },
      ],
    })

    expect(rows.map(row => row.type)).toEqual(['revoke', 'grant'])
    expect(rows[1].title).toBe('اعطای اشتراک PRO')
    expect(rows[1].dateText).toBe('۱۴۰۵/۰۶/۱۰')
    expect(rows[1].detailText).toContain('۳۰ روز')
    expect(rows[1].actorText).toContain('مدیر کل')
    expect(rows[0].detailText).toContain('بازگشت به پلن پرداخت به ازای ارسال')
    expect(rows[0].expiresText).toContain('۱۴۰۵/۰۷/۰۹')
  })

  it('turns invoices of older records into purchase rows with the amount', () => {
    const rows = buildSubscriptionHistory({
      tier: 'pro',
      cycle: 'monthly',
      expiresAt: '2026-12-13T12:00:00Z',
      invoices: [
        { id: 'inv_9', title: 'اشتراک PRO مربیان', amount: 159200, date: '2026-11-13', status: 'paid', cycle: 'monthly' },
      ],
    })

    expect(rows).toHaveLength(1)
    expect(rows[0].type).toBe('purchase')
    expect(rows[0].amountText).toBe('۱۵۹,۲۰۰ تومان')
    expect(rows[0].note).toBe('اشتراک PRO مربیان')
  })

  it('derives one activation row for a live PRO that predates the event log', () => {
    const rows = buildSubscriptionHistory({
      tier: 'pro',
      status: 'active',
      cycle: 'monthly',
      expiresAt: '2026-12-13T12:00:00Z',
    }, FIXED_NOW)

    expect(rows).toHaveLength(1)
    expect(rows[0].type).toBe('activate')
    expect(rows[0].detailText).toContain('۳۰ روز')
    expect(rows[0].dateText).toBe('۱۴۰۵/۰۸/۲۲')
  })

  it('rebuilds the activation and the expiry for an expired PRO without a log', () => {
    const rows = buildSubscriptionHistory({
      tier: 'pro',
      status: 'active',
      cycle: 'monthly',
      expiresAt: '2026-11-10T12:00:00Z',
    }, FIXED_NOW)

    expect(rows.map(row => row.type)).toEqual(['expire', 'activate'])
    expect(rows[0].title).toBe('پایان مهلت اشتراک')
    expect(rows[1].dateText).toBe('۱۴۰۵/۰۷/۱۹')
  })

  it('returns nothing for a coach who never had a paid plan', () => {
    expect(buildSubscriptionHistory({ tier: 'pay_per_send', status: 'free' })).toEqual([])
  })
})

describe('getSubscriptionSummary', () => {
  it('totals invoices and granted days', () => {
    const summary = getSubscriptionSummary({
      events: [
        { id: 'e1', type: 'grant', at: '2026-09-01T10:00:00Z', days: 30, cycle: 'monthly', invoiceId: 'inv_1' },
        { id: 'e2', type: 'renew', at: '2026-10-01T10:00:00Z', days: 30, cycle: 'monthly', invoiceId: 'inv_2' },
      ],
      invoices: [
        { id: 'inv_1', amount: 159200, date: '2026-09-01', status: 'paid' },
        { id: 'inv_2', amount: 100000, date: '2026-10-01', status: 'paid' },
      ],
    })

    expect(summary.purchases).toBe(2)
    expect(summary.purchasesText).toBe('۲')
    expect(summary.totalPaid).toBe(259200)
    expect(summary.totalPaidText).toBe('۲۵۹,۲۰۰')
    expect(summary.totalDays).toBe(60)
    expect(summary.totalDaysText).toBe('۶۰')
    expect(summary.changes).toBe(2)
  })
})
