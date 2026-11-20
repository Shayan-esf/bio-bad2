// Pure helpers for the admin subscription editor. Store-free.

export const PROTECTED_TIER_IDS = ['basic', 'plus', 'premium']

export const DEFAULT_ADMIN_COUPONS = {
  BIOPAD20: { code: 'BIOPAD20', discountPct: 20, description: 'کد تخفیف ۲۰٪ ویژه همراهان بیوپاد' },
  NEWSPORT: { code: 'NEWSPORT', discountPct: 30, description: 'کد تخفیف ۳۰٪ جشنواره ورزشی' },
  VIP50: { code: 'VIP50', discountPct: 50, description: 'کد تخفیف ۵۰٪ عضویت ویژه' },
}

export function calcHalfYearPrice(monthlyPrice, discountPct = 20) {
  const monthly = Number(monthlyPrice) || 0
  const discount = Math.min(100, Math.max(0, Number(discountPct) || 0))
  return Math.round(monthly * 6 * (1 - discount / 100))
}

export function buildCustomTier(id) {
  return {
    id,
    titleFa: 'پلن سفارشی',
    titleEn: 'Custom Plan',
    taglineFa: 'ویژه کاربران اختصاصی',
    taglineEn: 'Exclusive custom tier',
    descriptionFa: 'امکانات اختصاصی بر اساس نیاز',
    descriptionEn: 'Custom dedicated features',
    monthlyPrice: 120000,
    halfYearPrice: 576000,
    color: '#0284c7',
    badgeFa: 'جدید',
    badgeEn: 'New',
    isPopular: false,
    features: [
      { textFa: 'امکانات اختصاصی تمرینی', textEn: 'Custom training tools', included: true },
      { textFa: 'پایش سلامت و خواب', textEn: 'Health and sleep monitoring', included: true },
    ],
  }
}

export function normalizeCoupon(code, discountPct, description) {
  const normalizedCode = String(code || '').trim().toUpperCase()
  if (!normalizedCode) return null
  const pct = Math.min(100, Math.max(1, Number(discountPct) || 10))
  return {
    code: normalizedCode,
    discountPct: pct,
    description: String(description || '').trim() || `کد تخفیف ${pct}٪`,
  }
}

// The admin history tab projects `db.coachRequests`, whose statuses are written by
// api/modules/coaching/routes.js (pending / canceled), api/modules/admin/coaches.js and
// api/modules/coach/management.js (approved / rejected / cancelled). 'active' and 'expired'
// stay in the map because older rows and the demo fallback carry them.
const ACTIVE_STATUSES = ['active', 'approved']

export function subscriptionHistoryBucket(status) {
  if (ACTIVE_STATUSES.includes(status)) return 'active'
  if (status === 'pending') return 'pending'
  return 'closed'
}

// One pass over the rows feeds both the KPI cards and the filter chips, so the two can never
// disagree. Only a paid row (approved/active, or a legacy expired one) counts as turnover:
// a pending request has not been paid and a rejected/canceled one never will be.
export function summarizeSubscriptionHistory(rows) {
  const list = Array.isArray(rows) ? rows : []
  const summary = { total: list.length, activeCount: 0, pendingCount: 0, closedCount: 0, totalRevenue: 0 }
  for (const row of list) {
    const bucket = subscriptionHistoryBucket(row?.status)
    if (bucket === 'active') summary.activeCount += 1
    else if (bucket === 'pending') summary.pendingCount += 1
    else summary.closedCount += 1

    if (bucket === 'active' || row?.status === 'expired') {
      summary.totalRevenue += Number(row?.finalPrice ?? row?.originalPrice) || 0
    }
  }
  return summary
}

export function subscriptionHistoryStatusLabel(status) {
  if (status === 'rejected') return 'رد شده'
  if (status === 'canceled' || status === 'cancelled') return 'لغو شده'
  if (status === 'expired') return 'منقضی شده'
  if (subscriptionHistoryBucket(status) === 'active') return 'اشتراک فعال'
  if (status === 'pending') return 'در انتظار تایید'
  return 'منقضی شده'
}

export function toggleFeatureAt(features, index) {
  const updated = [...(features || [])]
  if (updated[index]) updated[index] = { ...updated[index], included: !updated[index].included }
  return updated
}

export function setFeatureTextAt(features, index, textFa) {
  const updated = [...(features || [])]
  if (updated[index]) updated[index] = { ...updated[index], textFa }
  return updated
}

export function removeFeatureAt(features, index) {
  return (features || []).filter((_, i) => i !== index)
}
