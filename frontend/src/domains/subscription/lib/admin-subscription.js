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
