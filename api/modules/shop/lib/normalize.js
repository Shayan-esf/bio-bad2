/* Shop constants, field normalizers, and coupon discount calculations (pure). */

export const PLATFORM_COACH_ID = 'biopad'
export const PLATFORM_NAME = 'بیوپاد'
export const PLATFORM_SELLER_NAME = 'فروش مستقیم بیوپاد'

export const ORDER_STATUSES = [
  'pending',
  'awaiting_payment',
  'receipt_submitted',
  'processing',
  'confirmed',
  'shipped',
  'delivered',
  'cancelled'
]
export const ORDER_STATUS_LABELS = {
  pending: 'در انتظار تأیید اولیه',
  awaiting_payment: 'در انتظار واریز و ارسال رسید',
  receipt_submitted: 'رسید پرداخت ارسال شد',
  processing: 'در حال پردازش و آماده‌سازی',
  confirmed: 'تأیید شده',
  shipped: 'ارسال شده',
  delivered: 'تحویل شده',
  cancelled: 'لغو شده'
}
export const NEXT_STATUS = {
  pending: ['awaiting_payment', 'confirmed', 'cancelled'],
  awaiting_payment: ['receipt_submitted', 'cancelled'],
  receipt_submitted: ['processing', 'awaiting_payment', 'cancelled'],
  processing: ['shipped', 'cancelled'],
  confirmed: ['shipped', 'cancelled'],
  shipped: ['delivered', 'cancelled'],
  delivered: [],
  cancelled: []
}
export const PAYMENT_STATUSES = ['unpaid', 'pending_payment', 'pending_verification', 'paid', 'refunded']
export const CATEGORY_LABELS = {
  supplements: 'مکمل‌های ورزشی',
  care: 'مراقبت و ریکاوری',
  apparel: 'پوشاک ورزشی',
  equipment: 'تجهیزات و لوازم تمرین',
  other: 'سایر محصولات'
}

// Fallback taxonomy the admin panel starts from before the owner overrides it in settings.
export const DEFAULT_CATEGORY_OPTIONS = Object.entries(CATEGORY_LABELS).map(([id, label]) => ({ id, label }))

export function normalizeOptionList(list, limit = 40) {
  return (Array.isArray(list) ? list : [])
    .map(entry => ({ id: str(entry?.id || entry?.label).slice(0, 40), label: str(entry?.label).slice(0, 60) }))
    .filter(entry => entry.id && entry.label)
    .slice(0, limit)
}

export function latinDigits(value) {
  return String(value ?? '')
    .replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
}

export function str(value) {
  return String(value ?? '').trim()
}

export function money(value) {
  const n = Math.round(Number(latinDigits(value)))
  return Number.isFinite(n) && n > 0 ? n : 0
}

export function faNum(value) {
  return String(value ?? '').replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d] || d)
}

export function defaultCategoryLabel(category) {
  return CATEGORY_LABELS[category] || category || 'سایر محصولات'
}

export function normalizeSpecs(list, limit = 30) {
  return (Array.isArray(list) ? list : [])
    .map(entry => ({
      label: str(entry?.label || entry?.key).slice(0, 60),
      value: str(entry?.value).slice(0, 160)
    }))
    .filter(entry => entry.label && entry.value)
    .slice(0, limit)
}

// Coaches pick from the tags the admin curates; the product keeps a label snapshot so an order
// created before a rename still renders its tag.
export function normalizeTags(list, limit = 8) {
  const seen = new Set()
  const out = []
  for (const entry of Array.isArray(list) ? list : []) {
    const id = str(entry?.id).slice(0, 40)
    const label = str(entry?.label || entry?.id).slice(0, 60)
    if (!id || !label || seen.has(id)) continue
    seen.add(id)
    out.push({ id, label })
    if (out.length >= limit) break
  }
  return out
}

export function normalizeImages(list, limit = 8) {
  return (Array.isArray(list) ? list : []).map(img => str(img)).filter(Boolean).slice(0, limit)
}

export function normalizeSupplementDetails(raw) {
  if (!raw || typeof raw !== 'object') return null
  const nutritionFacts = (Array.isArray(raw.nutritionFacts) ? raw.nutritionFacts : [])
    .map(fact => ({
      label: str(fact?.label).slice(0, 40),
      amount: str(fact?.amount).slice(0, 20),
      unit: str(fact?.unit).slice(0, 16)
    }))
    .filter(fact => fact.label && fact.amount)
    .slice(0, 20)
  return {
    servingSize: str(raw.servingSize).slice(0, 40),
    servingsPerContainer: Math.max(0, parseInt(latinDigits(raw.servingsPerContainer), 10) || 0),
    directions: str(raw.directions).slice(0, 400),
    timing: str(raw.timing).slice(0, 120),
    warnings: str(raw.warnings).slice(0, 400),
    hasGenuineCode: raw.hasGenuineCode !== false,
    flavors: Array.isArray(raw.flavors) ? raw.flavors.map(item => str(item)).filter(Boolean).slice(0, 12) : [],
    weights: Array.isArray(raw.weights) ? raw.weights.map(item => str(item)).filter(Boolean).slice(0, 12) : [],
    nutritionFacts
  }
}

export function normalizeBankInfo(raw) {
  const src = raw && typeof raw === 'object' ? raw : {}
  return {
    cardNumber: str(src.cardNumber).replace(/[^\d]/g, '').slice(0, 20),
    cardHolder: str(src.cardHolder).slice(0, 100),
    iban: str(src.iban).replace(/[^a-zA-Z0-9]/g, '').slice(0, 34),
    bankName: str(src.bankName).slice(0, 60)
  }
}

// Storefront-wide knobs the owner tunes from the admin console. Everything has a safe default so
// a fresh instance (no db.shopSettings yet) reports the same shape the settings form renders.
export const DEFAULT_SHOP_SETTINGS = {
  commissionPct: 10,
  defaultShippingCost: 0,
  freeShippingThreshold: 0,
  lowStockThreshold: 5,
  defaultDeliveryDays: '۱ تا ۳ روز کاری',
  supportNote: '',
  categories: [],
  tags: [],
  bankInfo: {
    cardNumber: '',
    cardHolder: '',
    iban: '',
    bankName: ''
  }
}

export function normalizeShopSettings(raw) {
  const src = raw && typeof raw === 'object' ? raw : {}
  const number0 = value => Math.max(0, Math.round(Number(latinDigits(value)) || 0))
  const pct0 = value => Math.min(100, number0(value))
  const categories = normalizeOptionList(src.categories)
  const tags = normalizeOptionList(src.tags)
  return {
    commissionPct: src.commissionPct == null ? DEFAULT_SHOP_SETTINGS.commissionPct : pct0(src.commissionPct),
    defaultShippingCost: src.defaultShippingCost == null ? DEFAULT_SHOP_SETTINGS.defaultShippingCost : number0(src.defaultShippingCost),
    freeShippingThreshold: src.freeShippingThreshold == null ? DEFAULT_SHOP_SETTINGS.freeShippingThreshold : number0(src.freeShippingThreshold),
    lowStockThreshold: src.lowStockThreshold == null ? DEFAULT_SHOP_SETTINGS.lowStockThreshold : number0(src.lowStockThreshold),
    defaultDeliveryDays: src.defaultDeliveryDays == null ? DEFAULT_SHOP_SETTINGS.defaultDeliveryDays : str(src.defaultDeliveryDays).slice(0, 40),
    supportNote: src.supportNote == null ? DEFAULT_SHOP_SETTINGS.supportNote : str(src.supportNote).slice(0, 300),
    categories,
    tags,
    bankInfo: normalizeBankInfo(src.bankInfo)
  }
}

export const DEFAULT_COACH_SHOP_SETTINGS = {
  defaultShippingCost: 0,
  freeShippingThreshold: 0,
  gymPickupAvailable: false,
  gymPickupNote: '',
  lowStockThreshold: 5,
  senderName: '',
  senderPhone: '',
  senderAddress: '',
  senderPostalCode: '',
  bankInfo: {
    cardNumber: '',
    cardHolder: '',
    iban: '',
    bankName: ''
  }
}

export function normalizeCoachShopSettings(raw) {
  const src = raw && typeof raw === 'object' ? raw : {}
  const number0 = value => Math.max(0, Math.round(Number(latinDigits(value)) || 0))
  return {
    defaultShippingCost: src.defaultShippingCost == null ? DEFAULT_COACH_SHOP_SETTINGS.defaultShippingCost : number0(src.defaultShippingCost),
    freeShippingThreshold: src.freeShippingThreshold == null ? DEFAULT_COACH_SHOP_SETTINGS.freeShippingThreshold : number0(src.freeShippingThreshold),
    gymPickupAvailable: src.gymPickupAvailable === true,
    gymPickupNote: str(src.gymPickupNote).slice(0, 300),
    lowStockThreshold: src.lowStockThreshold == null ? DEFAULT_COACH_SHOP_SETTINGS.lowStockThreshold : number0(src.lowStockThreshold),
    senderName: str(src.senderName).slice(0, 100),
    senderPhone: str(src.senderPhone).slice(0, 20),
    senderAddress: str(src.senderAddress).slice(0, 300),
    senderPostalCode: str(src.senderPostalCode).slice(0, 20),
    bankInfo: normalizeBankInfo(src.bankInfo)
  }
}

export function normalizeCoupon(raw) {
  if (!raw || typeof raw !== 'object') return null
  const code = str(raw.code).trim().toUpperCase().slice(0, 32)
  if (!code) return null
  const discountType = raw.discountType === 'fixed' ? 'fixed' : 'percent'
  const discountValue = Math.max(0, Number(latinDigits(raw.discountValue)) || 0)
  const minOrderAmount = Math.max(0, Number(latinDigits(raw.minOrderAmount)) || 0)
  const maxDiscount = Math.max(0, Number(latinDigits(raw.maxDiscount)) || 0)
  const active = raw.active !== false
  const expiresAt = raw.expiresAt ? str(raw.expiresAt) : null
  const usageLimit = Math.max(0, Number(latinDigits(raw.usageLimit)) || 0)
  const usageCount = Math.max(0, Number(latinDigits(raw.usageCount)) || 0)
  const coachId = str(raw.coachId) || null
  const traineeOnly = Boolean(raw.traineeOnly)
  return {
    id: str(raw.id) || ('cpn_' + Math.random().toString(36).slice(2, 9)),
    code,
    discountType,
    discountValue,
    minOrderAmount,
    maxDiscount,
    active,
    expiresAt,
    usageLimit,
    usageCount,
    coachId,
    traineeOnly
  }
}

export function calculateCouponDiscount(coupon, total, options = {}) {
  if (!coupon || !coupon.active) return { valid: false, error: 'کد تخفیف فعال نیست' }
  if (coupon.expiresAt && new Date(coupon.expiresAt).getTime() < Date.now()) {
    return { valid: false, error: 'مهلت استفاده از این کد تخفیف به پایان رسیده است' }
  }
  if (coupon.usageLimit > 0 && (coupon.usageCount || 0) >= coupon.usageLimit) {
    return { valid: false, error: 'ظرفیت استفاده از این کد تخفیف تکمیل شده است' }
  }
  if (coupon.minOrderAmount > 0 && total < coupon.minOrderAmount) {
    return { valid: false, error: `حداقل مبلغ سفارش برای این کد ${coupon.minOrderAmount.toLocaleString('fa-IR')} تومان است` }
  }
  if (coupon.coachId && options.coachId && coupon.coachId !== options.coachId) {
    return { valid: false, error: 'این کد تخفیف متعلق به این فروشگاه نیست' }
  }
  if (coupon.traineeOnly) {
    const userId = options.userId
    if (!userId) {
      return { valid: false, error: 'این کد تخفیف فقط ویژه شاگردان مربی است. لطفاً وارد حساب خود شوید' }
    }
    const isTrainee = (options.db?.trainees || []).some(t =>
      t && (t.userId === userId || t.id === userId) && (!coupon.coachId || t.coachId === coupon.coachId)
    )
    if (!isTrainee) {
      return { valid: false, error: 'این کد تخفیف فقط ویژه شاگردان فعال این مربی است' }
    }
  }
  let discountAmount = 0
  if (coupon.discountType === 'percent') {
    discountAmount = Math.round((total * coupon.discountValue) / 100)
    if (coupon.maxDiscount > 0) {
      discountAmount = Math.min(discountAmount, coupon.maxDiscount)
    }
  } else {
    discountAmount = Math.min(coupon.discountValue, total)
  }
  return {
    valid: true,
    code: coupon.code,
    discountAmount,
    discountType: coupon.discountType,
    discountValue: coupon.discountValue
  }
}

