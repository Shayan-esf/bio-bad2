/* Where a sale comes from when nobody wrote a ledger row for it.
 *
 * The ledger only exists from the day it shipped. An instance that has been approving coach
 * packages for a year has all of that history in `db.coachRequests` and `db.videoCoursePurchases`,
 * and a report that started counting today would tell the owner they had no income last month.
 * So the report reads those collections directly and folds them together with the ledger, keyed
 * by the same event id — a row that exists in both is counted once, and the ledger wins because
 * it carries the amount that was actually charged.
 *
 * Nothing here writes: a report is a read, and it must not change the books it is reporting on.
 */
import { buildSale, commissionPctOf } from '../../sales/ledger.js'

const coachOf = (db, id) => (db.coaches || []).find(c => c && c.id === id) || null
const userOf = (db, id) => (db.users || []).find(u => u && u.id === id) || null

/** Every approved/rejected coach-package request, as the sale it was. */
export function coachRequestSales(db) {
  const out = []
  for (const r of db.coachRequests || []) {
    if (!r || !r.id) continue
    if (r.status !== 'approved' && r.status !== 'rejected') continue
    const coach = coachOf(db, r.coachId)
    const user = userOf(db, r.userId)
    const pkg = (coach?.packages || []).find(p => p && p.id === r.packageId)
    const at = r.reviewedAt || r.createdAt
    if (!at) continue
    const gross = Number(r.price ?? pkg?.price ?? coach?.monthlyPackagePrice) || 0
    out.push(buildSale({
      key: `coachRequest:${r.id}`,
      source: 'coachRequest',
      refId: r.id,
      channel: 'coach',
      method: 'other',
      status: r.status === 'approved' ? 'paid' : 'void',
      userId: r.userId,
      userName: r.userName || user?.name,
      userPhone: r.userPhone || user?.phone,
      coachId: r.coachId,
      coachName: r.coachName || coach?.name,
      itemId: r.packageId,
      itemTitle: r.packageTitle || pkg?.title || 'پکیج مربیگری اختصاصی',
      gross,
      discount: Number(r.discount) || 0,
      commissionPct: commissionPctOf(coach),
      periodDays: Number(r.periodDays) || 30,
      at,
      note: r.reviewNote || '',
    }, { now: Date.parse(at) || Date.now() }))
  }
  return out
}

/** Every video-course purchase request, as the sale it was. */
export function coursePurchaseSales(db) {
  const out = []
  for (const p of db.videoCoursePurchases || []) {
    if (!p || !p.id || (p.status !== 'approved' && p.status !== 'rejected')) continue
    const course = (db.videoCourses || []).find(c => c && c.id === p.courseId)
    const coach = coachOf(db, course?.coachId)
    const user = userOf(db, p.userId)
    const at = p.reviewedAt || p.createdAt
    if (!at) continue
    out.push(buildSale({
      key: `coursePurchase:${p.id}`,
      source: 'coursePurchase',
      refId: p.id,
      channel: 'course',
      method: 'other',
      status: p.status === 'approved' ? 'paid' : 'void',
      userId: p.userId,
      userName: p.userName || user?.name,
      userPhone: p.userPhone || user?.phone,
      coachId: course?.coachId || '',
      coachName: course?.coachName || coach?.name || '',
      itemId: p.courseId,
      itemTitle: p.courseTitle || course?.title || 'دوره ویدیویی',
      gross: Number(p.price ?? course?.price) || 0,
      commissionPct: commissionPctOf(coach),
      at,
      note: p.adminNote || '',
    }, { now: Date.parse(at) || Date.now() }))
  }
  return out
}

/** A redeemed subscription code: access granted, no money taken. Counted as activations, not income. */
export function subscriptionCodeSales(db) {
  const out = []
  for (const c of db.subscriptionCodes || []) {
    for (const [i, r] of (c.redeemedBy || []).entries()) {
      if (!r || !r.redeemedAt) continue
      const user = userOf(db, r.userId)
      out.push(buildSale({
        key: `subscriptionCode:${c.id || c.code}:${r.userId || 'guest'}:${i}`,
        source: 'subscriptionCode',
        refId: c.code,
        channel: 'subscription',
        method: 'code',
        status: 'paid',
        userId: r.userId,
        userName: r.userName || user?.name,
        itemTitle: `کد اشتراک ${c.code}`,
        tier: c.tier,
        gross: 0,
        periodDays: Number(c.durationDays) || 0,
        at: r.redeemedAt,
      }, { now: Date.parse(r.redeemedAt) || Date.now() }))
    }
  }
  return out
}

/** A redeemed discount coupon. `orderAmount`/`discountAmount` are what the checkout reported. */
export function couponSales(db) {
  const out = []
  for (const c of db.coupons || []) {
    for (const [i, r] of (c.redeemedBy || []).entries()) {
      if (!r || !r.date) continue
      const user = userOf(db, r.userId)
      out.push(buildSale({
        key: `coupon:${c.id || c.code}:${r.userId || 'guest'}:${i}`,
        source: 'coupon',
        refId: c.code,
        channel: 'subscription',
        method: Number(r.orderAmount) > 0 ? 'online' : 'code',
        status: 'paid',
        userId: r.userId,
        userName: r.userName || user?.name,
        itemTitle: c.title || `کد تخفیف ${c.code}`,
        tier: r.tier === 'unknown' ? '' : r.tier,
        gross: Number(r.orderAmount) || 0,
        discount: Number(r.discountAmount) || 0,
        periodDays: Number(r.durationDays) || 0,
        at: r.date,
      }, { now: Date.parse(r.date) || Date.now() }))
    }
  }
  return out
}

/** Ledger rows first: they hold the charged amount, the derived ones only the list price. */
export function collectSales(db, ledgerRows = []) {
  const byKey = new Map()
  for (const row of ledgerRows) if (row?.key) byKey.set(row.key, row)
  const derived = [
    ...coachRequestSales(db),
    ...coursePurchaseSales(db),
    ...subscriptionCodeSales(db),
    ...couponSales(db),
  ]
  for (const row of derived) if (row?.key && !byKey.has(row.key)) byKey.set(row.key, row)
  return [...byKey.values()].sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0))
}