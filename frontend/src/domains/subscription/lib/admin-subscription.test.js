import { describe, expect, it } from 'vitest'
import {
  subscriptionHistoryBucket,
  subscriptionHistoryStatusLabel,
  summarizeSubscriptionHistory,
} from './admin-subscription.js'

describe('admin subscription history', () => {
  it('buckets every status the API writes on a coach request', () => {
    expect(subscriptionHistoryBucket('approved')).toBe('active')
    expect(subscriptionHistoryBucket('active')).toBe('active')
    expect(subscriptionHistoryBucket('pending')).toBe('pending')
    expect(subscriptionHistoryBucket('rejected')).toBe('closed')
    expect(subscriptionHistoryBucket('canceled')).toBe('closed')
    expect(subscriptionHistoryBucket('cancelled')).toBe('closed')
    expect(subscriptionHistoryBucket('expired')).toBe('closed')
    expect(subscriptionHistoryBucket(undefined)).toBe('closed')
  })

  it('labels rejected and canceled rows as such instead of calling them expired', () => {
    expect(subscriptionHistoryStatusLabel('approved')).toBe('اشتراک فعال')
    expect(subscriptionHistoryStatusLabel('pending')).toBe('در انتظار تایید')
    expect(subscriptionHistoryStatusLabel('rejected')).toBe('رد شده')
    expect(subscriptionHistoryStatusLabel('canceled')).toBe('لغو شده')
    expect(subscriptionHistoryStatusLabel('cancelled')).toBe('لغو شده')
    expect(subscriptionHistoryStatusLabel('expired')).toBe('منقضی شده')
  })

  it('counts the buckets and only sums rows that were actually paid', () => {
    const summary = summarizeSubscriptionHistory([
      { status: 'approved', finalPrice: 1200000 },
      { status: 'active', originalPrice: 800000, finalPrice: 0 },
      { status: 'pending', finalPrice: 1300000 },
      { status: 'rejected', finalPrice: 500000 },
      { status: 'cancelled', originalPrice: 400000 },
      { status: 'expired', finalPrice: 900000 },
    ])

    expect(summary).toEqual({
      total: 6,
      activeCount: 2,
      pendingCount: 1,
      closedCount: 3,
      // 1,200,000 + 0 (the active row is fully discounted) + 900,000; pending/rejected leave no money.
      totalRevenue: 2100000,
    })
  })

  it('tolerates a missing list and string amounts', () => {
    expect(summarizeSubscriptionHistory(undefined)).toEqual({
      total: 0,
      activeCount: 0,
      pendingCount: 0,
      closedCount: 0,
      totalRevenue: 0,
    })
    expect(summarizeSubscriptionHistory([{ status: 'approved', finalPrice: '250000' }]).totalRevenue).toBe(250000)
  })
})
