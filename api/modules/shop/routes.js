/* Multi-Vendor Fitness & Supplement Shop Routes
 *
 * Three ways to sell one catalogue item — platform direct, a single coach, or several coaches
 * co-selling the same master product (buybox). Orders are registered offline: no gateway yet, the
 * seller and buyer settle payment after the order is confirmed. Shipping address is collected on
 * the first purchase and reused afterwards.
 */

import { log } from '../../kernel/log.js'

const PLATFORM_COACH_ID = 'biopad'
const PLATFORM_NAME = 'بیوپاد'
const PLATFORM_SELLER_NAME = 'فروش مستقیم بیوپاد'

const ORDER_STATUSES = [
  'pending',
  'awaiting_payment',
  'receipt_submitted',
  'processing',
  'confirmed',
  'shipped',
  'delivered',
  'cancelled'
]
const ORDER_STATUS_LABELS = {
  pending: 'در انتظار تأیید اولیه',
  awaiting_payment: 'در انتظار واریز و ارسال رسید',
  receipt_submitted: 'رسید پرداخت ارسال شد',
  processing: 'در حال پردازش و آماده‌سازی',
  confirmed: 'تأیید شده',
  shipped: 'ارسال شده',
  delivered: 'تحویل شده',
  cancelled: 'لغو شده'
}
const NEXT_STATUS = {
  pending: ['awaiting_payment', 'confirmed', 'cancelled'],
  awaiting_payment: ['receipt_submitted', 'cancelled'],
  receipt_submitted: ['processing', 'awaiting_payment', 'cancelled'],
  processing: ['shipped', 'cancelled'],
  confirmed: ['shipped', 'cancelled'],
  shipped: ['delivered', 'cancelled'],
  delivered: [],
  cancelled: []
}
const PAYMENT_STATUSES = ['unpaid', 'pending_payment', 'pending_verification', 'paid', 'refunded']
const CATEGORY_LABELS = {
  supplements: 'مکمل‌های ورزشی',
  care: 'مراقبت و ریکاوری',
  apparel: 'پوشاک ورزشی',
  equipment: 'تجهیزات و لوازم تمرین',
  other: 'سایر محصولات'
}

// Fallback taxonomy the admin panel starts from before the owner overrides it in settings.
const DEFAULT_CATEGORY_OPTIONS = Object.entries(CATEGORY_LABELS).map(([id, label]) => ({ id, label }))

function normalizeOptionList(list, limit = 40) {
  return (Array.isArray(list) ? list : [])
    .map(entry => ({ id: str(entry?.id || entry?.label).slice(0, 40), label: str(entry?.label).slice(0, 60) }))
    .filter(entry => entry.id && entry.label)
    .slice(0, limit)
}

function latinDigits(value) {
  return String(value ?? '')
    .replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
}

function str(value) {
  return String(value ?? '').trim()
}

function money(value) {
  const n = Math.round(Number(latinDigits(value)))
  return Number.isFinite(n) && n > 0 ? n : 0
}

function faNum(value) {
  return String(value ?? '').replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d] || d)
}

function defaultCategoryLabel(category) {
  return CATEGORY_LABELS[category] || category || 'سایر محصولات'
}

function normalizeSpecs(list, limit = 30) {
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
function normalizeTags(list, limit = 8) {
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

function normalizeImages(list, limit = 8) {
  return (Array.isArray(list) ? list : []).map(img => str(img)).filter(Boolean).slice(0, limit)
}

function normalizeSupplementDetails(raw) {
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

function normalizeBankInfo(raw) {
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
const DEFAULT_SHOP_SETTINGS = {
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

function normalizeShopSettings(raw) {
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

const DEFAULT_COACH_SHOP_SETTINGS = {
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

function normalizeCoachShopSettings(raw) {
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

function normalizeCoupon(raw) {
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

function calculateCouponDiscount(coupon, total, options = {}) {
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

function isPlatformOffer(offer) {
  return !!offer && (offer.sellerType === 'platform' || offer.coachId === PLATFORM_COACH_ID)
}

function sellerTypeOf(offer) {
  return isPlatformOffer(offer) ? 'platform' : 'coach'
}

function sellerNameOf(offer) {
  if (isPlatformOffer(offer)) return PLATFORM_NAME
  return str(offer.coachName) || 'مربی'
}

function decorateOffer(offer) {
  const sellerType = sellerTypeOf(offer)
  return {
    ...offer,
    sellerType,
    sellerName: sellerNameOf(offer),
    sellerId: sellerType === 'platform' ? PLATFORM_COACH_ID : (offer.coachId || '')
  }
}

function activeOffersOf(product) {
  return (product?.offers || [])
    .filter(o => o && o.isAvailable !== false && money(o.price) > 0)
    .map(decorateOffer)
    .sort((a, b) => money(a.price) - money(b.price) || (Number(b.stock) || 0) - (Number(a.stock) || 0))
}

function enrichProductSummary(product) {
  const offers = activeOffersOf(product)
  const platformOffers = offers.filter(o => o.sellerType === 'platform')
  const coachOffers = offers.filter(o => o.sellerType === 'coach')
  const coachCount = new Set(coachOffers.map(o => o.coachId).filter(Boolean)).size
  const bestOffer = offers[0] || null

  return {
    ...product,
    images: Array.isArray(product.images) && product.images.length > 0
      ? product.images
      : (product.image ? [product.image] : []),
    variants: product.variants || null,
    offers,
    platformOffers,
    coachOffers,
    minPrice: bestOffer ? money(bestOffer.price) : 0,
    maxPrice: offers.length > 0 ? money(offers[offers.length - 1].price) : 0,
    offerCount: offers.length,
    coachCount,
    sellerCount: coachCount + (platformOffers.length > 0 ? 1 : 0),
    hasDirectSale: platformOffers.length > 0,
    bestOffer
  }
}

/* The platform's own offer is derived from the product's direct* fields, so an admin edit keeps a
   sensible direct price, and a coach price change still leaves the platform offer intact. */
function platformOfferFor(product, existing) {
  const coachOffers = (product.offers || []).filter(o => o && !isPlatformOffer(o) && money(o.price) > 0)
  const cheapest = coachOffers.reduce(
    (best, offer) => (!best || Number(offer.price) < Number(best.price) ? offer : best),
    null
  )

  const explicitPrice = money(product.directPrice)
  const price = Math.ceil(
    money(explicitPrice || existing?.price || (cheapest ? Number(cheapest.price) * 1.04 : 0)) / 10000
  ) * 10000
  if (!price) return null

  const fallbackOriginal = cheapest ? (money(cheapest.originalPrice) || money(cheapest.price)) : price
  const originalPrice = Math.max(
    price,
    money(product.directOriginalPrice) || money(existing?.originalPrice) || fallbackOriginal
  )

  return {
    id: existing?.id || `off_platform_${product.id}`,
    sellerType: 'platform',
    sellerName: PLATFORM_NAME,
    coachId: PLATFORM_COACH_ID,
    coachName: PLATFORM_SELLER_NAME,
    coachAvatar: '',
    price,
    originalPrice,
    stock: product.directStock != null
      ? Math.max(0, parseInt(latinDigits(product.directStock), 10) || 0)
      : (existing?.stock != null ? Math.max(0, parseInt(existing.stock, 10) || 0) : 25),
    isAvailable: product.directAvailable !== false && product.active !== false,
    deliveryDays: str(product.directDeliveryDays) || existing?.deliveryDays || '۱ تا ۳ روز کاری',
    shippingCost: product.directShippingCost != null
      ? Math.max(0, money(product.directShippingCost))
      : Math.max(0, money(existing?.shippingCost)),
    shippingNote: str(product.directShippingNote) || existing?.shippingNote || 'ارسال با پست پیشتاز یا تیپاکس به سراسر کشور',
    warranty: 'ضمانت اصالت و سلامت کالا از بیوپاد',
    notes: existing?.notes || 'ارسال و پشتیبانی مستقیم توسط تیم بیوپاد',
    fulfilledBy: PLATFORM_COACH_ID,
    createdAt: existing?.createdAt || product.createdAt || new Date().toISOString()
  }
}

function syncPlatformOffer(product) {
  if (!product) return false
  product.offers = Array.isArray(product.offers) ? product.offers : []

  const index = product.offers.findIndex(isPlatformOffer)
  const existing = index >= 0 ? product.offers[index] : null

  if (product.directSelling === false) {
    if (index >= 0) {
      product.offers.splice(index, 1)
      return true
    }
    return false
  }

  if (product.directSelling === undefined) product.directSelling = true

  const direct = platformOfferFor(product, existing)
  if (!direct) return false

  if (existing) {
    for (const key of Object.keys(direct)) {
      if (existing[key] !== direct[key] && (existing[key] == null || key === 'isAvailable' || key === 'stock' || key === 'price' || key === 'originalPrice')) {
        existing[key] = direct[key]
      }
    }
    return true
  }

  product.offers.unshift(direct)
  return true
}

function normalizeShipping(input = {}) {
  const phone = latinDigits(input.phone).replace(/[^\d]/g, '')
  const postalCode = latinDigits(input.postalCode).replace(/[^\d]/g, '')
  return {
    fullName: str(input.fullName || input.name),
    phone,
    province: str(input.province),
    city: str(input.city),
    address: str(input.address),
    postalCode,
    note: str(input.note)
  }
}

function shippingError(shipping) {
  if (!shipping.fullName || shipping.fullName.length < 3) {
    return 'نام و نام خانوادگی گیرنده را کامل وارد کنید'
  }
  if (!/^09\d{9}$/.test(shipping.phone)) {
    return 'شماره موبایل گیرنده باید ۱۱ رقم و با ۰۹ شروع شود'
  }
  if (!shipping.province) return 'استان را انتخاب کنید'
  if (!shipping.city || shipping.city.length < 2) return 'شهر را وارد کنید'
  if (!shipping.address || shipping.address.length < 10) {
    return 'نشانی کامل پستی را (حداقل ۱۰ کاراکتر شامل خیابان و پلاک) وارد کنید'
  }
  if (!/^\d{10}$/.test(shipping.postalCode)) return 'کد پستی باید دقیقاً ۱۰ رقم باشد'
  return ''
}

function nextOrderNumber(orders = []) {
  let max = 1000
  for (const order of orders) {
    const n = parseInt(String(order?.number || '').replace(/\D/g, ''), 10)
    if (Number.isFinite(n) && n > max) max = n
  }
  return `BP-${max + 1}`
}

function orderStats(orders = []) {
  const stats = {
    total: 0, open: 0, pending: 0, awaiting_payment: 0, receipt_submitted: 0,
    processing: 0, confirmed: 0, shipped: 0, delivered: 0, cancelled: 0,
    sales: 0, unpaid: 0
  }
  const openStatuses = ['pending', 'awaiting_payment', 'receipt_submitted', 'processing', 'confirmed', 'shipped']
  const unpaidPaymentStatuses = ['unpaid', 'pending_payment', 'pending_verification']
  for (const order of orders) {
    stats.total += 1
    if (stats[order.status] != null) stats[order.status] += 1
    if (openStatuses.includes(order.status)) stats.open += 1
    if (order.status === 'delivered') stats.sales += Number(order.total) || 0
    if (unpaidPaymentStatuses.includes(order.payment?.status) && order.status !== 'cancelled') stats.unpaid += 1
  }
  return stats
}

function resolveSellerBankInfo(db, order) {
  if (!order) return null
  const sellerType = order.seller?.type
  if (sellerType === 'platform') {
    return normalizeBankInfo(db.shopSettings?.bankInfo)
  }
  const coachId = order.seller?.coachId || order.seller?.id
  const coachSettings = db.coachShopSettings && db.coachShopSettings[coachId]
  if (coachSettings?.bankInfo?.cardNumber) {
    return normalizeBankInfo(coachSettings.bankInfo)
  }
  const coach = (db.coaches || []).find(c => c && (c.id === coachId || c.coachId === coachId || c.userId === coachId))
  if (coach && coach.bankInfo && coach.bankInfo.cardNumber) {
    return normalizeBankInfo(coach.bankInfo)
  }
  return normalizeBankInfo(db.shopSettings?.bankInfo)
}

function coerceQty(value) {
  const n = parseInt(latinDigits(value), 10)
  if (!Number.isFinite(n)) return 1
  return Math.min(10, Math.max(1, n))
}

function orderBelongsToCoach(order, coachId) {
  if (!order || !coachId) return false
  if (order.seller?.coachId === coachId) return true
  return (order.items || []).some(line => line.sellerType === 'coach' && line.sellerId === coachId)
}

function restoreStock(order, db) {
  if (!order || order.restocked) return false
  for (const line of order.items || []) {
    const product = (db.shopProducts || []).find(p => p && p.id === line.productId)
    const offer = product && (product.offers || []).find(o => o && o.id === line.offerId)
    if (offer) offer.stock = Math.max(0, Number(offer.stock) || 0) + (Number(line.qty) || 0)
  }
  order.restocked = true
  return true
}

function pushHistory(order, status, actor, note) {
  order.statusHistory = Array.isArray(order.statusHistory) ? order.statusHistory : []
  order.statusHistory.push({
    status,
    label: ORDER_STATUS_LABELS[status] || status,
    at: new Date().toISOString(),
    by: actor?.id || '',
    byName: str(actor?.name || actor?.displayName),
    note: str(note)
  })
}

function applyOrderStatus(db, order, status, { actor, trackingCode, note, paymentStatus, refundDetails } = {}) {
  if (!ORDER_STATUSES.includes(status)) return 'وضعیت سفارش نامعتبر است'

  if (status !== order.status) {
    const allowed = NEXT_STATUS[order.status] || []
    if (!allowed.includes(status)) {
      return `تغییر وضعیت از «${ORDER_STATUS_LABELS[order.status] || order.status}» به «${ORDER_STATUS_LABELS[status]}» مجاز نیست`
    }
    if (status === 'cancelled' && order.status !== 'delivered') restoreStock(order, db)
    if (status === 'awaiting_payment') {
      if (!order.sellerBankInfo || !order.sellerBankInfo.cardNumber) {
        order.sellerBankInfo = resolveSellerBankInfo(db, order)
      }
      if (order.payment) {
        order.payment.status = 'pending_payment'
      }
    }
    if (order.status === 'receipt_submitted' && status === 'awaiting_payment') {
      order.receiptRejections = Array.isArray(order.receiptRejections) ? order.receiptRejections : []
      order.receiptRejections.push({
        reason: str(note) || 'رسید نامعتبر است یا با مبلغ سفارش همخوانی ندارد',
        at: new Date().toISOString(),
        by: actor?.id || '',
        byName: str(actor?.name || actor?.displayName)
      })
      if (order.payment) {
        order.payment.status = 'pending_payment'
      }
    }
    if (status === 'processing') {
      if (order.payment) {
        order.payment.status = 'paid'
        order.payment.paidAt = new Date().toISOString()
      }
    }
    if (status === 'shipped' && !str(trackingCode) && !str(order.trackingCode)) {
      return 'برای ثبت وضعیت ارسال، کد رهگیری مرسوله را وارد کنید'
    }
    if (status === 'delivered' && !str(order.trackingCode) && str(trackingCode)) {
      order.trackingCode = str(trackingCode)
    }
    if (status === 'delivered' && order.payment && (order.payment.status === 'unpaid' || order.payment.status === 'pending_payment')) {
      order.payment.status = 'paid'
      order.payment.note = str(order.payment.note) || 'تسویه هنگام تحویل کالا'
    }
  }

  if (trackingCode !== undefined) order.trackingCode = str(trackingCode)
  if (paymentStatus && PAYMENT_STATUSES.includes(paymentStatus) && order.payment) {
    order.payment.status = paymentStatus
  }
  if (note !== undefined && str(note)) order.adminNote = str(note)
  if (refundDetails && typeof refundDetails === 'object') {
    order.refundDetails = {
      reason: str(refundDetails.reason).slice(0, 300),
      amount: Math.max(0, Number(latinDigits(refundDetails.amount)) || 0),
      iban: str(refundDetails.iban).slice(0, 50),
      refNumber: str(refundDetails.refNumber).slice(0, 50),
      refundedAt: refundDetails.refundedAt || new Date().toISOString()
    }
  }

  order.status = status
  order.updatedAt = new Date().toISOString()
  pushHistory(order, status, actor, note)
  return ''
}

function resolveOrderLines(db, items) {
  const lines = []

  for (const raw of items) {
    const productId = str(raw.productId)
    const offerId = str(raw.offerId)
    const product = (db.shopProducts || []).find(p => p && p.id === productId && p.active !== false)
    if (!product) return { error: 'یکی از محصولات سبد خرید یافت نشد یا از فروش خارج شده است' }

    const offer = (product.offers || []).find(o => o && o.id === offerId)
    if (!offer) return { error: `فروشنده انتخابی برای «${product.title}» یافت نشد` }
    if (offer.isAvailable === false) {
      return { error: `«${product.title}» در حال حاضر توسط این فروشنده موجود نیست` }
    }

    const qty = coerceQty(raw.qty)
    const stock = Number(offer.stock) || 0
    if (stock < qty) {
      return { error: `موجودی «${product.title}» کافی نیست (باقی‌مانده: ${faNum(stock)} عدد)` }
    }

    const unitPrice = money(offer.price)
    if (!unitPrice) return { error: `قیمت «${product.title}» معتبر نیست` }

    const sellerType = sellerTypeOf(offer)
    lines.push({
      productId: product.id,
      offerId: offer.id,
      title: product.title,
      image: product.image || (product.images || [])[0] || '',
      categoryLabel: product.categoryLabel || defaultCategoryLabel(product.category),
      variant: str(raw.variant),
      sellerType,
      sellerId: sellerType === 'platform' ? PLATFORM_COACH_ID : (offer.coachId || ''),
      sellerName: sellerNameOf(offer),
      unitPrice,
      qty,
      lineTotal: unitPrice * qty,
      deliveryDays: str(offer.deliveryDays),
      shippingCost: Math.max(0, money(offer.shippingCost))
    })
  }

  return { lines }
}

export function shopRoutes({
  crypto, db, json, readBody, requireAdmin, saveDb, sessionOf
}) {
  function isAdminUser(user) {
    return !!user && (user.role === 'admin' || user.isAdmin === true)
  }

  function isCoach(user) {
    if (!user || !user.id) return false
    if (isAdminUser(user)) return true
    return (db.coaches || []).some(c => c && (c.id === user.id || c.userId === user.id || c.id === user.coachId))
  }

  function getCoachProfile(user) {
    if (!user) return null
    const found = (db.coaches || []).find(c => c && (c.id === user.id || c.userId === user.id || c.id === user.coachId))
    if (found) {
      return {
        coachId: found.id,
        coachName: found.name || user.displayName || user.name || 'مربی',
        coachAvatar: found.photo || found.avatar || ''
      }
    }
    return {
      coachId: user.coachId || user.id,
      coachName: user.displayName || user.name || 'مربی',
      coachAvatar: user.photo || user.avatar || ''
    }
  }

  function currentUser(req) {
    return (typeof sessionOf === 'function' ? sessionOf(req) : null)?.user || null
  }

  // The category + tag taxonomy the admin curates lives in shop settings; the coach's product form
  // reads the same list so owner edits and coach choices never drift apart.
  function shopTaxonomy() {
    const settings = normalizeShopSettings(db.shopSettings)
    return {
      categories: settings.categories.length ? settings.categories : DEFAULT_CATEGORY_OPTIONS,
      tags: settings.tags
    }
  }

  // A coach may only attach tags the owner actually defined; the label is re-read from settings so a
  // renamed tag renders with its current title.
  function taxonomyTags(list) {
    const allowed = new Map(shopTaxonomy().tags.map(tag => [tag.id, tag.label]))
    return normalizeTags(list)
      .filter(tag => allowed.has(tag.id))
      .map(tag => ({ id: tag.id, label: allowed.get(tag.id) }))
  }

  function offersForCoach(coachId) {
    const offers = []
    for (const product of db.shopProducts || []) {
      if (!product || product.active === false) continue
      for (const offer of product.offers || []) {
        if (!offer || isPlatformOffer(offer) || offer.coachId !== coachId) continue
        const siblings = activeOffersOf(product).filter(o => o.id !== offer.id)
        offers.push({
          ...decorateOffer(offer),
          productId: product.id,
          productTitle: product.title,
          productImage: product.image || (product.images || [])[0] || '',
          categoryLabel: product.categoryLabel || defaultCategoryLabel(product.category),
          ownerCoachId: product.ownerCoachId || '',
          productActive: product.active !== false,
          competitorCount: siblings.length,
          lowestOtherPrice: siblings.length > 0 ? money(siblings[0].price) : 0
        })
      }
    }
    return offers
  }

  return {
    // GET /api/shop/products
    'GET /api/shop/products': async (req, res) => {
      try {
        const url = new URL(req.url, 'http://localhost')
        const category = str(url.searchParams.get('category'))
        const coachId = str(url.searchParams.get('coachId'))
        const seller = str(url.searchParams.get('seller'))
        const search = str(url.searchParams.get('search')).toLowerCase()
        const sort = str(url.searchParams.get('sort')) || 'popular'
        const tag = str(url.searchParams.get('tag'))

        let list = (db.shopProducts || []).filter(p => p && p.active !== false)

        if (category && category !== 'all') {
          list = list.filter(p => p.category === category)
        }

        if (tag && tag !== 'all') {
          list = list.filter(p => (p.tags || []).some(t => t && t.id === tag))
        }

        if (coachId) {
          list = list.filter(p => (p.offers || []).some(o => o && !isPlatformOffer(o) && o.coachId === coachId && o.isAvailable !== false))
        }

        if (seller === 'platform' || seller === 'biopad') {
          list = list.filter(p => (p.offers || []).some(o => isPlatformOffer(o) && o.isAvailable !== false))
        } else if (seller === 'coach') {
          list = list.filter(p => (p.offers || []).some(o => o && !isPlatformOffer(o) && o.isAvailable !== false))
        }

        if (search) {
          list = list.filter(p => {
            const haystack = [
              p.title, p.titleEn, p.brand, p.description, p.categoryLabel,
              ...(p.specs || []).map(s => `${s.label} ${s.value}`),
              ...(p.tags || []).map(t => t?.label),
              ...(p.offers || []).map(o => o.coachName)
            ].filter(Boolean).join(' ').toLowerCase()
            return haystack.includes(search)
          })
        }

        const products = list.map(enrichProductSummary)

        if (sort === 'lowestPrice') {
          products.sort((a, b) => (a.minPrice || Infinity) - (b.minPrice || Infinity))
        } else if (sort === 'highestPrice') {
          products.sort((a, b) => (b.maxPrice || 0) - (a.maxPrice || 0))
        } else if (sort === 'newest') {
          products.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
        } else if (sort === 'offersCount') {
          products.sort((a, b) => (b.offerCount || 0) - (a.offerCount || 0))
        }

        // Category chips stay stable while a category/seller/search filter is applied.
        const categoryMap = new Map()
        const configuredCategories = normalizeOptionList(db.shopSettings?.categories)
        const baseCategories = configuredCategories.length > 0 ? configuredCategories : DEFAULT_CATEGORY_OPTIONS
        for (const c of baseCategories) {
          categoryMap.set(c.id, { id: c.id, label: c.label, count: 0 })
        }
        for (const product of (db.shopProducts || []).filter(p => p && p.active !== false)) {
          const id = product.category || 'other'
          const entry = categoryMap.get(id) || {
            id,
            label: product.categoryLabel || defaultCategoryLabel(id),
            count: 0
          }
          entry.count += 1
          categoryMap.set(id, entry)
        }

        const tagMap = new Map()
        const configuredTags = normalizeOptionList(db.shopSettings?.tags)
        for (const t of configuredTags) {
          tagMap.set(t.id, { id: t.id, label: t.label, count: 0 })
        }
        for (const product of (db.shopProducts || []).filter(p => p && p.active !== false)) {
          for (const t of product.tags || []) {
            if (!t || !t.id) continue
            const entry = tagMap.get(t.id) || { id: t.id, label: t.label || t.id, count: 0 }
            entry.count += 1
            tagMap.set(t.id, entry)
          }
        }

        return json(res, 200, {
          ok: true,
          products,
          count: products.length,
          categories: [...categoryMap.values()].sort((a, b) => b.count - a.count),
          tags: [...tagMap.values()].sort((a, b) => b.count - a.count)
        })
      } catch (err) {
        log.error('[shopRoutes] GET /api/shop/products error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در دریافت لیست محصولات' })
      }
    },

    // GET /api/shop/products/{id}
    'GET /api/shop/products/{id}': async (req, res) => {
      try {
        const product = (db.shopProducts || []).find(p => p && p.id === req.productId && p.active !== false)
        if (!product) {
          return json(res, 404, { ok: false, error: 'محصول مورد نظر یافت نشد' })
        }

        const related = (db.shopProducts || [])
          .filter(p => p && p.id !== product.id && p.active !== false && p.category === product.category)
          .slice(0, 4)
          .map(enrichProductSummary)

        return json(res, 200, { ok: true, product: enrichProductSummary(product), related })
      } catch (err) {
        log.error('[shopRoutes] GET /api/shop/products/{id} error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در بارگذاری جزئیات محصول' })
      }
    },

    // POST /api/shop/products (Admin creates master product)
    'POST /api/shop/products': async (req, res) => {
      const admin = requireAdmin(req, res, 'shop', 'edit')
      if (!admin) return

      try {
        const body = await readBody(req)
        if (!str(body.title) || !str(body.category)) {
          return json(res, 400, { ok: false, error: 'نام محصول و دسته‌بندی الزامی هستند' })
        }

        const now = new Date().toISOString()
        const id = 'prod_' + Date.now().toString(36) + '_' + (crypto?.randomUUID ? crypto.randomUUID().slice(0, 6) : Math.random().toString(36).slice(2, 8))
        const newProduct = {
          id,
          title: str(body.title),
          titleEn: str(body.titleEn),
          brand: str(body.brand) || PLATFORM_NAME,
          category: str(body.category),
          categoryLabel: str(body.categoryLabel) || defaultCategoryLabel(str(body.category)),
          image: str(body.image),
          images: Array.isArray(body.images) ? body.images.map(img => str(img)).filter(Boolean) : (str(body.image) ? [str(body.image)] : []),
          description: str(body.description),
          badge: str(body.badge),
          tags: taxonomyTags(body.tags),
          specs: normalizeSpecs(body.specs),
          variants: body.variants && typeof body.variants === 'object' ? body.variants : null,
          supplementDetails: normalizeSupplementDetails(body.supplementDetails),
          offers: [],
          directSelling: body.directSelling !== false,
          directPrice: body.directPrice,
          directOriginalPrice: body.directOriginalPrice,
          directStock: body.directStock,
          directAvailable: body.directAvailable !== false,
          directDeliveryDays: str(body.directDeliveryDays),
          directShippingCost: body.directShippingCost,
          directShippingNote: str(body.directShippingNote),
          active: body.active !== false,
          createdAt: now,
          updatedAt: now
        }

        syncPlatformOffer(newProduct)

        db.shopProducts = db.shopProducts || []
        db.shopProducts.push(newProduct)
        saveDb?.()

        return json(res, 201, { ok: true, product: enrichProductSummary(newProduct) })
      } catch (err) {
        log.error('[shopRoutes] POST /api/shop/products error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در ایجاد محصول' })
      }
    },

    // PUT /api/shop/products/{id} (Admin updates master product + direct selling)
    'PUT /api/shop/products/{id}': async (req, res) => {
      const admin = requireAdmin(req, res, 'shop', 'edit')
      if (!admin) return

      try {
        db.shopProducts = db.shopProducts || []
        const product = db.shopProducts.find(p => p && p.id === req.productId)
        if (!product) {
          return json(res, 404, { ok: false, error: 'محصول یافت نشد' })
        }

        const body = await readBody(req)
        const textFields = ['title', 'titleEn', 'brand', 'category', 'categoryLabel', 'image', 'description', 'badge', 'directDeliveryDays', 'directShippingNote']
        for (const key of textFields) {
          if (body[key] !== undefined) product[key] = str(body[key])
        }
        if (body.category !== undefined && body.categoryLabel === undefined) {
          product.categoryLabel = defaultCategoryLabel(product.category)
        }
        if (Array.isArray(body.images)) product.images = normalizeImages(body.images)
        if (body.specs !== undefined) product.specs = normalizeSpecs(body.specs)
        if (body.tags !== undefined) product.tags = taxonomyTags(body.tags)
        if (body.supplementDetails !== undefined) product.supplementDetails = normalizeSupplementDetails(body.supplementDetails)
        if (body.variants !== undefined) product.variants = body.variants && typeof body.variants === 'object' ? body.variants : null
        if (body.active !== undefined) product.active = Boolean(body.active)
        if (body.directSelling !== undefined) product.directSelling = Boolean(body.directSelling)
        if (body.directPrice !== undefined) product.directPrice = body.directPrice
        if (body.directOriginalPrice !== undefined) product.directOriginalPrice = body.directOriginalPrice
        if (body.directStock !== undefined) product.directStock = body.directStock
        if (body.directAvailable !== undefined) product.directAvailable = Boolean(body.directAvailable)
        if (body.directShippingCost !== undefined) product.directShippingCost = body.directShippingCost

        syncPlatformOffer(product)
        product.updatedAt = new Date().toISOString()
        saveDb?.()

        return json(res, 200, { ok: true, product: enrichProductSummary(product) })
      } catch (err) {
        log.error('[shopRoutes] PUT /api/shop/products/{id} error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در ویرایش محصول' })
      }
    },

    // DELETE /api/shop/products/{id} (Admin removes a master product)
    'DELETE /api/shop/products/{id}': async (req, res) => {
      const admin = requireAdmin(req, res, 'shop', 'delete')
      if (!admin) return

      try {
        db.shopProducts = db.shopProducts || []
        const product = db.shopProducts.find(p => p && p.id === req.productId)
        if (!product) {
          return json(res, 404, { ok: false, error: 'محصول یافت نشد' })
        }

        const openOrder = (db.shopOrders || []).find(order =>
          order && ['pending', 'confirmed', 'shipped'].includes(order.status) &&
          (order.items || []).some(line => line.productId === product.id)
        )
        if (openOrder) {
          return json(res, 400, {
            ok: false,
            error: 'این محصول سفارش باز دارد؛ ابتدا سفارش‌های در جریان را تعیین تکلیف کنید'
          })
        }

        db.shopProducts = db.shopProducts.filter(p => p && p.id !== product.id)
        saveDb?.()
        return json(res, 200, { ok: true, deleted: product.id })
      } catch (err) {
        log.error('[shopRoutes] DELETE /api/shop/products/{id} error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در حذف محصول' })
      }
    },

    // POST /api/shop/products/{id}/offers (Coach or Admin lists/updates a selling offer)
    'POST /api/shop/products/{id}/offers': async (req, res) => {
      const user = currentUser(req)
      if (!user || !user.id) {
        return json(res, 401, { ok: false, error: 'برای ثبت پیشنهاد فروش ابتدا وارد شوید' })
      }

      const admin = isAdminUser(user)
      if (!admin && !isCoach(user)) {
        return json(res, 403, { ok: false, error: 'تنها مربیان و ادمین‌ها مجاز به فروش در این بخش هستند' })
      }

      try {
        const product = (db.shopProducts || []).find(p => p && p.id === req.productId)
        if (!product) {
          return json(res, 404, { ok: false, error: 'محصول یافت نشد' })
        }

        const body = await readBody(req)

        if (admin && (body.sellerType === 'platform' || body.coachId === PLATFORM_COACH_ID)) {
          if (body.price !== undefined) product.directPrice = body.price
          if (body.originalPrice !== undefined) product.directOriginalPrice = body.originalPrice
          if (body.stock !== undefined) product.directStock = body.stock
          if (body.shippingCost !== undefined) product.directShippingCost = body.shippingCost
          if (body.deliveryDays !== undefined) product.directDeliveryDays = body.deliveryDays
          if (body.shippingNote !== undefined) product.directShippingNote = body.shippingNote
          if (body.isAvailable !== undefined) product.directAvailable = body.isAvailable !== false
          product.directSelling = body.isAvailable !== false
          syncPlatformOffer(product)
          product.updatedAt = new Date().toISOString()
          saveDb?.()
          return json(res, 200, {
            ok: true,
            offer: activeOffersOf(product).find(o => o.sellerType === 'platform') || null,
            product: enrichProductSummary(product)
          })
        }

        const price = money(body.price)
        if (!price) {
          return json(res, 400, { ok: false, error: 'مبلغ معتبر وارد نمایید' })
        }

        const coachProfile = getCoachProfile(user)
        const targetCoachId = admin && body.coachId ? str(body.coachId) : coachProfile.coachId
        const targetCoachName = admin && body.coachName ? str(body.coachName) : coachProfile.coachName
        const targetCoachAvatar = admin && body.coachAvatar ? str(body.coachAvatar) : coachProfile.coachAvatar

        product.offers = Array.isArray(product.offers) ? product.offers : []
        const existingIndex = product.offers.findIndex(o => o && !isPlatformOffer(o) && o.coachId === targetCoachId)
        const existing = existingIndex >= 0 ? product.offers[existingIndex] : null

        const offer = {
          ...(existing || {}),
          id: existing?.id || 'off_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6),
          sellerType: 'coach',
          coachId: targetCoachId,
          coachName: targetCoachName,
          coachAvatar: targetCoachAvatar,
          price,
          originalPrice: money(body.originalPrice) > price ? money(body.originalPrice) : 0,
          stock: Math.max(0, parseInt(latinDigits(body.stock), 10) || 0),
          isAvailable: body.isAvailable !== false,
          deliveryDays: str(body.deliveryDays) || '۱ تا ۳ روز کاری',
          shippingCost: Math.max(0, money(body.shippingCost)),
          shippingNote: str(body.shippingNote),
          warranty: str(body.warranty) || 'ضمانت اصالت و سلامت فیزیکی کالا',
          notes: str(body.notes),
          updatedAt: new Date().toISOString()
        }
        if (!existing) offer.createdAt = new Date().toISOString()

        if (existingIndex >= 0) product.offers[existingIndex] = offer
        else product.offers.push(offer)

        product.updatedAt = new Date().toISOString()
        saveDb?.()

        return json(res, 200, { ok: true, offer: decorateOffer(offer), product: enrichProductSummary(product) })
      } catch (err) {
        log.error('[shopRoutes] POST /api/shop/products/{id}/offers error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در ثبت پیشنهاد مربی' })
      }
    },

    // DELETE /api/shop/products/{id}/offers/{offerId}
    'DELETE /api/shop/products/{id}/offers/{offerId}': async (req, res) => {
      const user = currentUser(req)
      if (!user || !user.id) {
        return json(res, 401, { ok: false, error: 'برای حذف پیشنهاد ابتدا وارد شوید' })
      }

      const admin = isAdminUser(user)
      const myCoachId = getCoachProfile(user)?.coachId

      try {
        const product = (db.shopProducts || []).find(p => p && p.id === req.productId)
        if (!product) {
          return json(res, 404, { ok: false, error: 'محصول یافت نشد' })
        }

        const offer = (product.offers || []).find(o => o && o.id === req.offerId)
        if (!offer) {
          return json(res, 404, { ok: false, error: 'پیشنهاد مورد نظر یافت نشد' })
        }

        if (isPlatformOffer(offer)) {
          if (!admin) return json(res, 403, { ok: false, error: 'فقط ادمین مجاز به حذف فروش مستقیم بیوپاد است' })
          product.directSelling = false
        } else if (!admin && offer.coachId !== myCoachId) {
          return json(res, 403, { ok: false, error: 'شما فقط مجاز به حذف پیشنهاد خود هستید' })
        }

        const openOrder = (db.shopOrders || []).find(order =>
          order && ['pending', 'confirmed', 'shipped'].includes(order.status) &&
          (order.items || []).some(line => line.offerId === offer.id && line.productId === product.id)
        )
        if (openOrder) {
          return json(res, 400, {
            ok: false,
            error: 'برای این پیشنهاد سفارش در جریان وجود دارد؛ پس از تعیین تکلیف سفارش‌ها حذف کنید'
          })
        }

        product.offers = (product.offers || []).filter(o => o && o.id !== offer.id)
        product.updatedAt = new Date().toISOString()
        saveDb?.()

        return json(res, 200, { ok: true, deleted: offer.id, product: enrichProductSummary(product) })
      } catch (err) {
        log.error('[shopRoutes] DELETE /api/shop/products/{id}/offers/{offerId} error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در حذف پیشنهاد' })
      }
    },

    // GET /api/shop/address
    'GET /api/shop/address': async (req, res) => {
      const user = currentUser(req)
      if (!user || !user.id) return json(res, 401, { ok: false, error: 'برای مشاهده آدرس ابتدا وارد شوید' })
      return json(res, 200, { ok: true, address: user.shopAddress || null })
    },

    // PUT /api/shop/address
    'PUT /api/shop/address': async (req, res) => {
      const user = currentUser(req)
      if (!user || !user.id) return json(res, 401, { ok: false, error: 'برای ذخیره آدرس ابتدا وارد شوید' })

      try {
        const body = await readBody(req)
        const shipping = normalizeShipping(body)
        const error = shippingError(shipping)
        if (error) return json(res, 400, { ok: false, error })

        user.shopAddress = { ...shipping, updatedAt: new Date().toISOString() }
        saveDb?.()
        return json(res, 200, { ok: true, address: user.shopAddress })
      } catch (err) {
        log.error('[shopRoutes] PUT /api/shop/address error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در ذخیره آدرس' })
      }
    },

    // GET /api/shop/orders
    'GET /api/shop/orders': async (req, res) => {
      const user = currentUser(req)
      if (!user || !user.id) return json(res, 401, { ok: false, error: 'برای مشاهده سفارش‌ها ابتدا وارد شوید' })

      try {
        const url = new URL(req.url, 'http://localhost')
        const status = str(url.searchParams.get('status'))

        const mine = (db.shopOrders || []).filter(o => o && o.userId === user.id)
        let orders = mine
        if (status && status !== 'all') orders = orders.filter(o => o.status === status)
        orders = orders.slice().sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))

        return json(res, 200, {
          ok: true,
          orders,
          address: user.shopAddress || null,
          stats: orderStats(mine)
        })
      } catch (err) {
        log.error('[shopRoutes] GET /api/shop/orders error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در دریافت سفارش‌ها' })
      }
    },

    // POST /api/shop/orders (register an offline-payment order; stock is reserved here)
    'POST /api/shop/orders': async (req, res) => {
      const user = currentUser(req)
      if (!user || !user.id) return json(res, 401, { ok: false, error: 'برای ثبت سفارش ابتدا وارد شوید' })

      try {
        const body = await readBody(req)
        const rawItems = Array.isArray(body.items) && body.items.length > 0
          ? body.items
          : [{ productId: body.productId, offerId: body.offerId, qty: body.qty, variant: body.variant }]

        if (!rawItems.every(item => item && str(item.productId) && str(item.offerId))) {
          return json(res, 400, { ok: false, error: 'اطلاعات سبد خرید کامل نیست' })
        }

        const { lines, error: lineError } = resolveOrderLines(db, rawItems)
        if (lineError) return json(res, 400, { ok: false, error: lineError })

        const sellerKeys = new Set(lines.map(line => `${line.sellerType}:${line.sellerId}`))
        if (sellerKeys.size > 1) {
          return json(res, 400, {
            ok: false,
            error: 'هر سفارش فقط از یک فروشنده ثبت می‌شود؛ لطفاً اقلام فروشندگان مختلف را در سفارش‌های جداگانه ثبت کنید'
          })
        }

        const deliveryMethod = body?.deliveryMethod === 'pickup' ? 'pickup' : 'shipping'
        const rawShipping = body.shipping || body.address || user.shopAddress || {}
        let shipping = normalizeShipping(rawShipping)
        if (deliveryMethod === 'pickup') {
          shipping.fullName = str(rawShipping.fullName || user.name || 'مشتری')
          shipping.phone = str(rawShipping.phone || user.phone || '')
          if (!shipping.fullName || !shipping.phone) {
            return json(res, 400, { ok: false, error: 'نام و شماره تماس تحویل‌گیرنده الزامی است' })
          }
        } else {
          const shipError = shippingError(shipping)
          if (shipError) return json(res, 400, { ok: false, error: shipError, needAddress: true })
        }

        const itemsTotal = lines.reduce((sum, line) => sum + line.lineTotal, 0)
        const shippingCost = deliveryMethod === 'pickup' ? 0 : lines.reduce((max, line) => Math.max(max, line.shippingCost), 0)

        let discountAmount = 0
        let appliedCoupon = null
        const couponCodeInput = str(body.couponCode).trim().toUpperCase()
        if (couponCodeInput) {
          const coupon = (db.shopCoupons || []).find(c => c && c.code && c.code.toUpperCase() === couponCodeInput)
          if (!coupon) {
            return json(res, 400, { ok: false, error: 'کد تخفیف معتبر نیست' })
          }
          const val = calculateCouponDiscount(coupon, itemsTotal)
          if (!val.valid) {
            return json(res, 400, { ok: false, error: val.error })
          }
          discountAmount = val.discountAmount
          appliedCoupon = { code: coupon.code, discountAmount }
          coupon.usageCount = (coupon.usageCount || 0) + 1
        }

        const now = new Date().toISOString()
        const firstLine = lines[0]
        const order = {
          id: 'ord_' + Date.now().toString(36) + '_' + (crypto?.randomUUID ? crypto.randomUUID().slice(0, 6) : Math.random().toString(36).slice(2, 8)),
          number: nextOrderNumber(db.shopOrders || []),
          userId: user.id,
          buyer: {
            id: user.id,
            name: str(user.name || user.fullName) || shipping.fullName,
            phone: str(user.phone) || shipping.phone
          },
          seller: {
            type: firstLine.sellerType,
            coachId: firstLine.sellerId,
            name: firstLine.sellerName
          },
          deliveryMethod,
          prescriptionId: str(body?.prescriptionId) || undefined,
          items: lines,
          shipping,
          shippingCost,
          itemsTotal,
          discountAmount,
          coupon: appliedCoupon,
          total: Math.max(0, itemsTotal + shippingCost - discountAmount),
          status: 'pending',
          payment: {
            method: 'offline',
            status: 'unpaid',
            note: 'پرداخت پس از تأیید فروشنده هماهنگ می‌شود'
          },
          trackingCode: '',
          adminNote: '',
          createdAt: now,
          updatedAt: now,
          statusHistory: [{
            status: 'pending',
            label: ORDER_STATUS_LABELS.pending,
            at: now,
            by: user.id,
            byName: str(user.name),
            note: 'سفارش ثبت شد و در انتظار تأیید فروشنده است'
          }]
        }

        for (const line of lines) {
          const product = (db.shopProducts || []).find(p => p && p.id === line.productId)
          const offer = product && (product.offers || []).find(o => o && o.id === line.offerId)
          if (offer) offer.stock = Math.max(0, (Number(offer.stock) || 0) - line.qty)
        }

        if (body.saveAddress !== false) {
          user.shopAddress = { ...shipping, updatedAt: now }
        }

        if (body?.prescriptionId) {
          const pres = (db.shopPrescriptions || []).find(p => p && p.id === str(body.prescriptionId))
          if (pres) {
            pres.status = 'ordered'
            pres.orderId = order.id
            pres.orderedAt = now
            pres.updatedAt = now
          }
        }

        db.shopOrders = db.shopOrders || []
        db.shopOrders.push(order)
        saveDb?.()

        return json(res, 201, { ok: true, order, address: user.shopAddress || null })
      } catch (err) {
        log.error('[shopRoutes] POST /api/shop/orders error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در ثبت سفارش' })
      }
    },

    // POST /api/shop/orders/cancel
    'POST /api/shop/orders/cancel': async (req, res) => {
      const user = currentUser(req)
      if (!user || !user.id) return json(res, 401, { ok: false, error: 'برای لغو سفارش ابتدا وارد شوید' })

      try {
        const body = await readBody(req)
        const order = (db.shopOrders || []).find(o => o && o.id === str(body.orderId || body.id))
        if (!order) return json(res, 404, { ok: false, error: 'سفارش یافت نشد' })
        if (order.userId !== user.id) return json(res, 403, { ok: false, error: 'این سفارش متعلق به شما نیست' })
        if (order.status !== 'pending' && order.status !== 'awaiting_payment' && order.status !== 'confirmed') {
          return json(res, 400, { ok: false, error: 'تنها سفارش‌های در انتظار بررسی یا پرداخت قابل لغو هستند؛ برای بقیه با پشتیبانی تماس بگیرید' })
        }

        const error = applyOrderStatus(db, order, 'cancelled', {
          actor: user,
          note: str(body.note) || 'لغو توسط خریدار'
        })
        if (error) return json(res, 400, { ok: false, error })

        saveDb?.()
        return json(res, 200, { ok: true, order })
      } catch (err) {
        log.error('[shopRoutes] POST /api/shop/orders/cancel error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در لغو سفارش' })
      }
    },

    // POST /api/shop/orders/receipt (buyer submits card-to-card payment slip)
    'POST /api/shop/orders/receipt': async (req, res) => {
      const user = currentUser(req)
      if (!user || !user.id) return json(res, 401, { ok: false, error: 'برای ارسال رسید ابتدا وارد شوید' })

      try {
        const body = await readBody(req)
        const orderId = str(body.orderId || body.id)
        const order = (db.shopOrders || []).find(o => o && o.id === orderId && o.userId === user.id)
        if (!order) return json(res, 404, { ok: false, error: 'سفارش یافت نشد' })

        if (order.status !== 'awaiting_payment' && order.status !== 'receipt_submitted') {
          return json(res, 400, { ok: false, error: 'این سفارش در مرحله دریافت رسید نیست' })
        }

        const image = str(body.image || body.receiptImage)
        if (!image) {
          return json(res, 400, { ok: false, error: 'تصویر رسید پرداخت الزامی است' })
        }

        const refNumber = str(body.refNumber || body.trackingNumber)
        const buyerNote = str(body.note)

        order.paymentReceipt = {
          image,
          refNumber,
          note: buyerNote,
          submittedAt: new Date().toISOString()
        }

        order.status = 'receipt_submitted'
        if (order.payment) {
          order.payment.status = 'pending_verification'
          order.payment.note = refNumber ? `شماره پیگیری: ${refNumber}` : 'رسید پرداخت بارگذاری شد'
        }
        order.updatedAt = new Date().toISOString()
        pushHistory(order, 'receipt_submitted', user, buyerNote || 'ارسال فیش واریزی توسط خریدار')

        saveDb?.()
        return json(res, 200, { ok: true, order })
      } catch (err) {
        log.error('[shopRoutes] POST /api/shop/orders/receipt error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در ثبت رسید پرداخت' })
      }
    },

    // POST /api/shop/coupons/validate
    'POST /api/shop/coupons/validate': async (req, res) => {
      try {
        const body = await readBody(req)
        const user = currentUser(req)
        const code = str(body?.code).trim().toUpperCase()
        if (!code) return json(res, 400, { ok: false, valid: false, error: 'کد تخفیف را وارد کنید' })
        const total = Number(latinDigits(body?.total)) || 0
        const coachId = str(body?.coachId)
        const coupon = (db.shopCoupons || []).find(c => c && c.code && c.code.toUpperCase() === code)
        if (!coupon) return json(res, 404, { ok: false, valid: false, error: 'کد تخفیف یافت نشد' })
        const result = calculateCouponDiscount(coupon, total, { userId: user?.id, coachId, db })
        if (!result.valid) return json(res, 400, { ok: false, valid: false, error: result.error })
        return json(res, 200, {
          ok: true,
          valid: true,
          code: result.code,
          discountAmount: result.discountAmount,
          discountType: result.discountType,
          discountValue: result.discountValue
        })
      } catch (err) {
        log.error('[shopRoutes] POST /api/shop/coupons/validate error:', err)
        return json(res, 500, { ok: false, valid: false, error: err.message || 'خطا در اعتبارسنجی کد تخفیف' })
      }
    },

    // GET /api/admin/shop/products
    'GET /api/admin/shop/products': async (req, res) => {
      const admin = requireAdmin(req, res, 'shop', 'view')
      if (!admin) return

      try {
        const products = (db.shopProducts || []).map(enrichProductSummary)
        const orders = db.shopOrders || []

        return json(res, 200, {
          ok: true,
          products,
          stats: {
            products: products.length,
            active: products.filter(p => p.active !== false).length,
            inactive: products.filter(p => p.active === false).length,
            direct: products.filter(p => p.hasDirectSale).length,
            coachOffers: products.reduce((sum, p) => sum + (p.coachCount || 0), 0),
            offers: products.reduce((sum, p) => sum + (p.offerCount || 0), 0),
            orders: orders.length,
            openOrders: orders.filter(o => ['pending', 'confirmed', 'shipped'].includes(o.status)).length
          }
        })
      } catch (err) {
        log.error('[shopRoutes] GET /api/admin/shop/products error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در دریافت محصولات' })
      }
    },

    // GET /api/admin/shop/orders
    'GET /api/admin/shop/orders': async (req, res) => {
      const admin = requireAdmin(req, res, 'shop', 'view')
      if (!admin) return

      try {
        const url = new URL(req.url, 'http://localhost')
        const status = str(url.searchParams.get('status'))
        const sellerType = str(url.searchParams.get('sellerType'))
        const search = str(url.searchParams.get('search')).toLowerCase()

        let orders = db.shopOrders || []
        if (status && status !== 'all') orders = orders.filter(o => o.status === status)
        if (sellerType && sellerType !== 'all') orders = orders.filter(o => o.seller?.type === sellerType)
        if (search) {
          orders = orders.filter(o => {
            const haystack = [
              o.number, o.buyer?.name, o.buyer?.phone, o.shipping?.fullName, o.shipping?.phone,
              o.seller?.name, o.trackingCode,
              ...(o.items || []).map(line => line.title)
            ].filter(Boolean).join(' ').toLowerCase()
            return haystack.includes(search)
          })
        }

        orders = orders.slice().sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))

        return json(res, 200, {
          ok: true,
          orders,
          stats: orderStats(db.shopOrders || [])
        })
      } catch (err) {
        log.error('[shopRoutes] GET /api/admin/shop/orders error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در دریافت سفارش‌ها' })
      }
    },

    // POST /api/admin/shop/orders/status
    'POST /api/admin/shop/orders/status': async (req, res) => {
      const admin = requireAdmin(req, res, 'shop', 'edit')
      if (!admin) return

      try {
        const body = await readBody(req)
        const order = (db.shopOrders || []).find(o => o && o.id === str(body.orderId || body.id))
        if (!order) return json(res, 404, { ok: false, error: 'سفارش یافت نشد' })

        const error = applyOrderStatus(db, order, str(body.status), {
          actor: admin,
          trackingCode: body.trackingCode,
          note: body.note,
          paymentStatus: body.paymentStatus,
          refundDetails: body.refundDetails
        })
        if (error) return json(res, 400, { ok: false, error })

        saveDb?.()
        return json(res, 200, { ok: true, order, stats: orderStats(db.shopOrders || []) })
      } catch (err) {
        log.error('[shopRoutes] POST /api/admin/shop/orders/status error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در تغییر وضعیت سفارش' })
      }
    },

    // GET /api/admin/shop/settings
    'GET /api/admin/shop/settings': async (req, res) => {
      const admin = requireAdmin(req, res, 'shop', 'view')
      if (!admin) return

      try {
        return json(res, 200, { ok: true, settings: normalizeShopSettings(db.shopSettings) })
      } catch (err) {
        log.error('[shopRoutes] GET /api/admin/shop/settings error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در دریافت تنظیمات فروشگاه' })
      }
    },

    // PUT /api/admin/shop/settings
    'PUT /api/admin/shop/settings': async (req, res) => {
      const admin = requireAdmin(req, res, 'shop', 'edit')
      if (!admin) return

      try {
        const body = await readBody(req)
        const patch = body && typeof body.settings === 'object' ? body.settings : body
        const next = normalizeShopSettings({ ...(db.shopSettings || {}), ...(patch || {}) })
        db.shopSettings = next
        saveDb?.()
        return json(res, 200, { ok: true, settings: next })
      } catch (err) {
        log.error('[shopRoutes] PUT /api/admin/shop/settings error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در ذخیره تنظیمات فروشگاه' })
      }
    },

    // GET /api/admin/shop/coupons
    'GET /api/admin/shop/coupons': async (req, res) => {
      const admin = requireAdmin(req, res, 'shop', 'view')
      if (!admin) return

      try {
        const coupons = (db.shopCoupons || []).map(normalizeCoupon).filter(Boolean)
        return json(res, 200, { ok: true, coupons })
      } catch (err) {
        log.error('[shopRoutes] GET /api/admin/shop/coupons error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در دریافت کدهای تخفیف' })
      }
    },

    // POST /api/admin/shop/coupons
    'POST /api/admin/shop/coupons': async (req, res) => {
      const admin = requireAdmin(req, res, 'shop', 'edit')
      if (!admin) return

      try {
        const body = await readBody(req)
        const coupon = normalizeCoupon(body)
        if (!coupon || !coupon.code) {
          return json(res, 400, { ok: false, error: 'کد تخفیف معتبر نیست' })
        }

        db.shopCoupons = db.shopCoupons || []
        const existingIdx = db.shopCoupons.findIndex(c => c && c.code && c.code.toUpperCase() === coupon.code)
        if (existingIdx >= 0) {
          db.shopCoupons[existingIdx] = { ...db.shopCoupons[existingIdx], ...coupon }
        } else {
          db.shopCoupons.push(coupon)
        }
        saveDb?.()

        return json(res, 201, { ok: true, coupon })
      } catch (err) {
        log.error('[shopRoutes] POST /api/admin/shop/coupons error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در ثبت کد تخفیف' })
      }
    },

    // DELETE /api/admin/shop/coupons/{code}
    'DELETE /api/admin/shop/coupons/{code}': async (req, res) => {
      const admin = requireAdmin(req, res, 'shop', 'edit')
      if (!admin) return

      try {
        const code = str(req.code).toUpperCase()
        if (!code) return json(res, 400, { ok: false, error: 'کد تخفیف مشخص نشده است' })

        db.shopCoupons = (db.shopCoupons || []).filter(c => c && c.code && c.code.toUpperCase() !== code)
        saveDb?.()

        return json(res, 200, { ok: true, code })
      } catch (err) {
        log.error('[shopRoutes] DELETE /api/admin/shop/coupons/{code} error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در حذف کد تخفیف' })
      }
    },

    // GET /api/coach/shop/offers
    'GET /api/coach/shop/offers': async (req, res) => {
      const user = currentUser(req)
      if (!user || !user.id) return json(res, 401, { ok: false, error: 'برای مشاهده پیشنهادها ابتدا وارد شوید' })
      if (!isCoach(user)) return json(res, 403, { ok: false, error: 'این بخش فقط برای مربیان است' })

      try {
        const url = new URL(req.url, 'http://localhost')
        const requested = str(url.searchParams.get('coachId'))
        const profile = getCoachProfile(user)
        const coachId = isAdminUser(user) && requested ? requested : profile.coachId

        const offers = offersForCoach(coachId).sort((a, b) => (a.productTitle || '').localeCompare(b.productTitle || ''))
        const orders = (db.shopOrders || []).filter(o => orderBelongsToCoach(o, coachId))

        return json(res, 200, {
          ok: true,
          coach: { id: coachId, name: profile.coachName },
          offers,
          stats: {
            offers: offers.length,
            activeOffers: offers.filter(o => o.isAvailable !== false && o.productActive).length,
            outOfStock: offers.filter(o => (Number(o.stock) || 0) <= 0).length,
            openOrders: orders.filter(o => ['pending', 'confirmed', 'shipped'].includes(o.status)).length,
            sales: orders.filter(o => o.status === 'delivered').reduce((sum, o) => sum + (Number(o.total) || 0), 0)
          }
        })
      } catch (err) {
        log.error('[shopRoutes] GET /api/coach/shop/offers error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در دریافت پیشنهادها' })
      }
    },

    // GET /api/coach/shop/products — the coach's own catalogue (incl. inactive) for management
    'GET /api/coach/shop/products': async (req, res) => {
      const user = currentUser(req)
      if (!user || !user.id) return json(res, 401, { ok: false, error: 'برای مشاهده محصولات ابتدا وارد شوید' })
      if (!isCoach(user)) return json(res, 403, { ok: false, error: 'این بخش فقط برای مربیان است' })

      try {
        const url = new URL(req.url, 'http://localhost')
        const requested = str(url.searchParams.get('coachId'))
        const profile = getCoachProfile(user)
        const coachId = isAdminUser(user) && requested ? requested : profile.coachId

        const orders = db.shopOrders || []
        const openStatuses = ['pending', 'confirmed', 'shipped']
        const products = (db.shopProducts || [])
          .filter(p => p && p.ownerCoachId === coachId)
          .map(product => {
            const offer = (product.offers || []).find(o => o && !isPlatformOffer(o) && o.coachId === coachId) || null
            const productOrders = orders.filter(o => (o.items || []).some(line => line.productId === product.id))
            const openOrders = productOrders.filter(o => openStatuses.includes(o.status)).length
            const soldQty = productOrders
              .filter(o => o.status === 'delivered')
              .reduce((sum, o) => sum + (o.items || [])
                .filter(line => line.productId === product.id)
                .reduce((s, line) => s + (Number(line.qty) || 0), 0), 0)
            return {
              ...enrichProductSummary(product),
              offer: offer ? decorateOffer(offer) : null,
              price: offer ? money(offer.price) : 0,
              originalPrice: offer ? money(offer.originalPrice) : 0,
              stock: offer ? Math.max(0, Number(offer.stock) || 0) : 0,
              isAvailable: offer ? offer.isAvailable !== false : false,
              deliveryDays: offer ? str(offer.deliveryDays) : '',
              shippingCost: offer ? Math.max(0, money(offer.shippingCost)) : 0,
              openOrders,
              soldQty,
              deleted: product.active === false
            }
          })
          .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))

        return json(res, 200, {
          ok: true,
          coach: { id: coachId, name: profile.coachName },
          products,
          taxonomy: shopTaxonomy(),
          stats: {
            products: products.length,
            active: products.filter(p => p.active !== false && p.isAvailable).length,
            inactive: products.filter(p => p.active === false).length,
            outOfStock: products.filter(p => p.active !== false && p.stock <= 0).length,
            openOrders: products.reduce((sum, p) => sum + p.openOrders, 0)
          }
        })
      } catch (err) {
        log.error('[shopRoutes] GET /api/coach/shop/products error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در دریافت محصولات مربی' })
      }
    },

    // GET /api/coach/shop/orders
    'GET /api/coach/shop/orders': async (req, res) => {
      const user = currentUser(req)
      if (!user || !user.id) return json(res, 401, { ok: false, error: 'برای مشاهده سفارش‌ها ابتدا وارد شوید' })
      if (!isCoach(user)) return json(res, 403, { ok: false, error: 'این بخش فقط برای مربیان است' })

      try {
        const url = new URL(req.url, 'http://localhost')
        const status = str(url.searchParams.get('status'))
        const requested = str(url.searchParams.get('coachId'))
        const profile = getCoachProfile(user)
        const coachId = isAdminUser(user) && requested ? requested : profile.coachId

        let orders = isAdminUser(user) && !requested
          ? (db.shopOrders || [])
          : (db.shopOrders || []).filter(o => orderBelongsToCoach(o, coachId))
        if (status && status !== 'all') orders = orders.filter(o => o.status === status)
        orders = orders.slice().sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))

        return json(res, 200, {
          ok: true,
          coach: { id: coachId, name: profile.coachName },
          orders,
          stats: orderStats(orders)
        })
      } catch (err) {
        log.error('[shopRoutes] GET /api/coach/shop/orders error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در دریافت سفارش‌ها' })
      }
    },

    // POST /api/coach/shop/orders/status
    'POST /api/coach/shop/orders/status': async (req, res) => {
      const user = currentUser(req)
      if (!user || !user.id) return json(res, 401, { ok: false, error: 'برای تغییر وضعیت سفارش ابتدا وارد شوید' })
      if (!isCoach(user)) return json(res, 403, { ok: false, error: 'این بخش فقط برای مربیان است' })

      try {
        const body = await readBody(req)
        const coachId = getCoachProfile(user).coachId
        const order = (db.shopOrders || []).find(o => o && o.id === str(body.orderId || body.id))
        if (!order) return json(res, 404, { ok: false, error: 'سفارش یافت نشد' })
        if (!isAdminUser(user) && !orderBelongsToCoach(order, coachId)) {
          return json(res, 403, { ok: false, error: 'این سفارش مربوط به فروش شما نیست' })
        }

        const error = applyOrderStatus(db, order, str(body.status), {
          actor: user,
          trackingCode: body.trackingCode,
          note: body.note,
          paymentStatus: body.paymentStatus
        })
        if (error) return json(res, 400, { ok: false, error })

        saveDb?.()
        return json(res, 200, { ok: true, order })
      } catch (err) {
        log.error('[shopRoutes] POST /api/coach/shop/orders/status error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در تغییر وضعیت سفارش' })
      }
    },

    // POST /api/coach/shop/products (Coach adds a product of their own)
    'POST /api/coach/shop/products': async (req, res) => {
      const user = currentUser(req)
      if (!user || !user.id) return json(res, 401, { ok: false, error: 'برای ثبت محصول ابتدا وارد شوید' })
      if (!isCoach(user)) return json(res, 403, { ok: false, error: 'این بخش فقط برای مربیان است' })

      try {
        const body = await readBody(req)
        if (!str(body.title) || !str(body.category)) {
          return json(res, 400, { ok: false, error: 'نام محصول و دسته‌بندی الزامی هستند' })
        }
        const price = money(body.price)
        if (!price) return json(res, 400, { ok: false, error: 'قیمت فروش محصول را وارد کنید' })

        const profile = getCoachProfile(user)
        const now = new Date().toISOString()
        const id = 'prod_coach_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6)
        const images = normalizeImages(body.images)
        const image = str(body.image)
        const product = {
          id,
          title: str(body.title),
          titleEn: str(body.titleEn),
          brand: str(body.brand) || profile.coachName,
          category: str(body.category),
          categoryLabel: str(body.categoryLabel) || defaultCategoryLabel(str(body.category)),
          image,
          images: images.length ? images : (image ? [image] : []),
          description: str(body.description),
          badge: str(body.badge),
          tags: taxonomyTags(body.tags),
          specs: normalizeSpecs(body.specs),
          variants: body.variants && typeof body.variants === 'object' ? body.variants : null,
          supplementDetails: normalizeSupplementDetails(body.supplementDetails),
          ownerCoachId: profile.coachId,
          directSelling: false,
          offers: [{
            id: 'off_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6),
            sellerType: 'coach',
            coachId: profile.coachId,
            coachName: profile.coachName,
            coachAvatar: profile.coachAvatar,
            price,
            originalPrice: money(body.originalPrice) > price ? money(body.originalPrice) : 0,
            stock: Math.max(0, parseInt(latinDigits(body.stock), 10) || 0),
            isAvailable: body.isAvailable !== false,
            deliveryDays: str(body.deliveryDays) || '۱ تا ۳ روز کاری',
            shippingCost: Math.max(0, money(body.shippingCost)),
            shippingNote: str(body.shippingNote),
            warranty: str(body.warranty) || 'ضمانت اصالت و سلامت کالا',
            notes: str(body.notes),
            createdAt: now,
            updatedAt: now
          }],
          active: true,
          createdAt: now,
          updatedAt: now
        }

        db.shopProducts = db.shopProducts || []
        db.shopProducts.push(product)
        saveDb?.()

        return json(res, 201, { ok: true, product: enrichProductSummary(product) })
      } catch (err) {
        log.error('[shopRoutes] POST /api/coach/shop/products error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در ثبت محصول' })
      }
    },

    // PUT /api/coach/shop/products
    'PUT /api/coach/shop/products': async (req, res) => {
      const user = currentUser(req)
      if (!user || !user.id) return json(res, 401, { ok: false, error: 'برای ویرایش محصول ابتدا وارد شوید' })
      if (!isCoach(user)) return json(res, 403, { ok: false, error: 'این بخش فقط برای مربیان است' })

      try {
        const body = await readBody(req)
        const profile = getCoachProfile(user)
        const productId = str(body.id || body.productId)
        const product = (db.shopProducts || []).find(p => p && p.id === productId)
        if (!product) return json(res, 404, { ok: false, error: 'محصول یافت نشد' })
        if (!isAdminUser(user) && product.ownerCoachId !== profile.coachId) {
          return json(res, 403, { ok: false, error: 'شما فقط مجاز به ویرایش محصولات خودتان هستید' })
        }

        const textFields = ['title', 'titleEn', 'brand', 'category', 'categoryLabel', 'image', 'description', 'badge']
        for (const key of textFields) {
          if (body[key] !== undefined) product[key] = str(body[key])
        }
        if (body.images !== undefined) product.images = normalizeImages(body.images)
        if (body.specs !== undefined) product.specs = normalizeSpecs(body.specs)
        if (body.tags !== undefined) product.tags = taxonomyTags(body.tags)
        if (body.supplementDetails !== undefined) product.supplementDetails = normalizeSupplementDetails(body.supplementDetails)
        if (body.variants !== undefined) product.variants = body.variants && typeof body.variants === 'object' ? body.variants : null
        if (body.active !== undefined) product.active = Boolean(body.active)

        if (body.price !== undefined || body.stock !== undefined || body.originalPrice !== undefined ||
            body.deliveryDays !== undefined || body.shippingCost !== undefined || body.isAvailable !== undefined ||
            body.shippingNote !== undefined || body.warranty !== undefined || body.notes !== undefined) {
          const offer = (product.offers || []).find(o => o && !isPlatformOffer(o) && o.coachId === profile.coachId)
          if (offer) {
            if (body.price !== undefined) {
              const price = money(body.price)
              if (!price) return json(res, 400, { ok: false, error: 'قیمت معتبر وارد کنید' })
              offer.price = price
            }
            if (body.originalPrice !== undefined) offer.originalPrice = money(body.originalPrice)
            if (body.stock !== undefined) offer.stock = Math.max(0, parseInt(latinDigits(body.stock), 10) || 0)
            if (body.deliveryDays !== undefined) offer.deliveryDays = str(body.deliveryDays)
            if (body.shippingCost !== undefined) offer.shippingCost = Math.max(0, money(body.shippingCost))
            if (body.isAvailable !== undefined) offer.isAvailable = Boolean(body.isAvailable)
            if (body.shippingNote !== undefined) offer.shippingNote = str(body.shippingNote)
            if (body.warranty !== undefined) offer.warranty = str(body.warranty)
            if (body.notes !== undefined) offer.notes = str(body.notes)
            offer.updatedAt = new Date().toISOString()
          }
        }

        product.updatedAt = new Date().toISOString()
        saveDb?.()
        return json(res, 200, { ok: true, product: enrichProductSummary(product) })
      } catch (err) {
        log.error('[shopRoutes] PUT /api/coach/shop/products error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در ویرایش محصول' })
      }
    },



    // POST /api/coach/shop/prescriptions
    'POST /api/coach/shop/prescriptions': async (req, res) => {
      const user = currentUser(req)
      if (!user || !user.id) return json(res, 401, { ok: false, error: 'برای تجویز کالا ابتدا وارد شوید' })
      if (!isCoach(user)) return json(res, 403, { ok: false, error: 'این بخش فقط برای مربیان است' })

      try {
        const body = await readBody(req)
        const profile = getCoachProfile(user)
        const traineeId = str(body?.traineeId)
        if (!traineeId) return json(res, 400, { ok: false, error: 'شناسه شاگرد مشخص نشده است' })

        const rawItems = Array.isArray(body?.items) ? body.items : []
        if (rawItems.length === 0) {
          return json(res, 400, { ok: false, error: 'حداقل یک محصول برای تجویز انتخاب کنید' })
        }

        const items = rawItems.map(item => {
          const product = (db.shopProducts || []).find(p => p && p.id === str(item.productId))
          const offer = product && (product.offers || []).find(o => o && o.id === str(item.offerId))
          return {
            productId: str(item.productId),
            offerId: str(item.offerId),
            qty: Math.max(1, Number(item.qty) || 1),
            dosage: str(item.dosage).slice(0, 200),
            instructions: str(item.instructions).slice(0, 300),
            productTitle: product?.title || '',
            productImage: product?.image || (product?.images || [])[0] || '',
            brand: product?.brand || '',
            price: offer ? money(offer.price) : 0,
            sellerType: offer ? sellerTypeOf(offer) : 'coach',
            sellerId: offer?.coachId || PLATFORM_COACH_ID
          }
        })

        const now = new Date().toISOString()
        const prescription = {
          id: 'pres_' + Math.random().toString(36).slice(2, 9),
          coachId: profile.coachId,
          coachName: profile.coachName,
          coachAvatar: profile.coachAvatar,
          traineeId,
          items,
          note: str(body?.note).slice(0, 500),
          status: 'active',
          createdAt: now,
          updatedAt: now
        }

        db.shopPrescriptions = db.shopPrescriptions || []
        db.shopPrescriptions.unshift(prescription)
        saveDb?.()
        return json(res, 201, { ok: true, prescription })
      } catch (err) {
        log.error('[shopRoutes] POST /api/coach/shop/prescriptions error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در ثبت تجویز محصول' })
      }
    },

    // GET /api/shop/prescriptions/trainee
    'GET /api/shop/prescriptions/trainee': async (req, res) => {
      const user = currentUser(req)
      if (!user || !user.id) return json(res, 401, { ok: false, error: 'ابتدا وارد شوید' })

      try {
        const traineeRecords = (db.trainees || []).filter(t => t && (t.userId === user.id || t.id === user.id))
        const traineeIds = new Set([user.id, ...traineeRecords.map(t => t.id)])
        const prescriptions = (db.shopPrescriptions || []).filter(p => p && traineeIds.has(p.traineeId) && p.status === 'active')
        return json(res, 200, { ok: true, prescriptions })
      } catch (err) {
        log.error('[shopRoutes] GET /api/shop/prescriptions/trainee error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در دریافت تجویزها' })
      }
    },

    // POST /api/shop/prescriptions/dismiss
    'POST /api/shop/prescriptions/dismiss': async (req, res) => {
      const user = currentUser(req)
      if (!user || !user.id) return json(res, 401, { ok: false, error: 'ابتدا وارد شوید' })

      try {
        const body = await readBody(req)
        const id = str(body?.id)
        const pres = (db.shopPrescriptions || []).find(p => p && p.id === id)
        if (!pres) return json(res, 404, { ok: false, error: 'تجویز یافت نشد' })

        pres.status = 'dismissed'
        pres.updatedAt = new Date().toISOString()
        saveDb?.()
        return json(res, 200, { ok: true, dismissed: true })
      } catch (err) {
        log.error('[shopRoutes] POST /api/shop/prescriptions/dismiss error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در رد تجویز' })
      }
    },
    // GET /api/coach/shop/coupons
    'GET /api/coach/shop/coupons': async (req, res) => {
      const user = currentUser(req)
      if (!user || !user.id) return json(res, 401, { ok: false, error: 'برای مشاهده کوپن‌ها ابتدا وارد شوید' })
      if (!isCoach(user)) return json(res, 403, { ok: false, error: 'این بخش فقط برای مربیان است' })

      try {
        const profile = getCoachProfile(user)
        const coupons = (db.shopCoupons || [])
          .filter(c => c && c.coachId === profile.coachId)
          .map(normalizeCoupon)
          .filter(Boolean)
        return json(res, 200, { ok: true, coupons })
      } catch (err) {
        log.error('[shopRoutes] GET /api/coach/shop/coupons error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در دریافت کدهای تخفیف' })
      }
    },

    // POST /api/coach/shop/coupons
    'POST /api/coach/shop/coupons': async (req, res) => {
      const user = currentUser(req)
      if (!user || !user.id) return json(res, 401, { ok: false, error: 'برای ثبت کد تخفیف ابتدا وارد شوید' })
      if (!isCoach(user)) return json(res, 403, { ok: false, error: 'این بخش فقط برای مربیان است' })

      try {
        const body = await readBody(req)
        const profile = getCoachProfile(user)
        const normalized = normalizeCoupon({ ...body, coachId: profile.coachId })
        if (!normalized || !normalized.code) {
          return json(res, 400, { ok: false, error: 'کد تخفیف معتبر نیست' })
        }
        if (!normalized.discountValue) {
          return json(res, 400, { ok: false, error: 'مقدار تخفیف باید بزرگتر از صفر باشد' })
        }
        db.shopCoupons = db.shopCoupons || []
        const existingIdx = db.shopCoupons.findIndex(c => c && c.code && c.code.toUpperCase() === normalized.code)
        if (existingIdx !== -1 && db.shopCoupons[existingIdx].coachId !== profile.coachId) {
          return json(res, 400, { ok: false, error: 'این کد تخفیف قبلاً توسط فروشنده دیگری ثبت شده است' })
        }
        if (existingIdx !== -1) {
          db.shopCoupons[existingIdx] = { ...db.shopCoupons[existingIdx], ...normalized }
        } else {
          db.shopCoupons.push(normalized)
        }
        saveDb?.()
        return json(res, 201, { ok: true, coupon: normalized })
      } catch (err) {
        log.error('[shopRoutes] POST /api/coach/shop/coupons error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در ذخیره کد تخفیف' })
      }
    },

    // DELETE /api/coach/shop/coupons/{code}
    'DELETE /api/coach/shop/coupons/{code}': async (req, res) => {
      const user = currentUser(req)
      if (!user || !user.id) return json(res, 401, { ok: false, error: 'برای حذف کد تخفیف ابتدا وارد شوید' })
      if (!isCoach(user)) return json(res, 403, { ok: false, error: 'این بخش فقط برای مربیان است' })

      try {
        const profile = getCoachProfile(user)
        const code = str(req.code).trim().toUpperCase()
        db.shopCoupons = db.shopCoupons || []
        const initialCount = db.shopCoupons.length
        db.shopCoupons = db.shopCoupons.filter(c => !(c && c.code && c.code.toUpperCase() === code && (isAdminUser(user) || c.coachId === profile.coachId)))
        if (db.shopCoupons.length === initialCount) {
          return json(res, 404, { ok: false, error: 'کد تخفیف یافت نشد یا متعلق به شما نیست' })
        }
        saveDb?.()
        return json(res, 200, { ok: true, deleted: code })
      } catch (err) {
        log.error('[shopRoutes] DELETE /api/coach/shop/coupons/{code} error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در حذف کد تخفیف' })
      }
    },
    // DELETE /api/coach/shop/products (soft-delete own product)
    'DELETE /api/coach/shop/products': async (req, res) => {
      const user = currentUser(req)
      if (!user || !user.id) return json(res, 401, { ok: false, error: 'برای حذف محصول ابتدا وارد شوید' })
      if (!isCoach(user)) return json(res, 403, { ok: false, error: 'این بخش فقط برای مربیان است' })

      try {
        const body = await readBody(req)
        const profile = getCoachProfile(user)
        const productId = str(body.id || body.productId)
        const product = (db.shopProducts || []).find(p => p && p.id === productId)
        if (!product) return json(res, 404, { ok: false, error: 'محصول یافت نشد' })
        if (!isAdminUser(user) && product.ownerCoachId !== profile.coachId) {
          return json(res, 403, { ok: false, error: 'شما فقط مجاز به حذف محصولات خودتان هستید' })
        }

        const openOrder = (db.shopOrders || []).find(order =>
          order && ['pending', 'confirmed', 'shipped'].includes(order.status) &&
          (order.items || []).some(line => line.productId === product.id)
        )
        if (openOrder) {
          return json(res, 400, { ok: false, error: 'این محصول سفارش در جریان دارد؛ پس از تحویل سفارش‌ها حذف کنید' })
        }

        product.active = false
        product.deletedAt = new Date().toISOString()
        product.updatedAt = product.deletedAt
        saveDb?.()
        return json(res, 200, { ok: true, deleted: product.id })
      } catch (err) {
        log.error('[shopRoutes] DELETE /api/coach/shop/products error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در حذف محصول' })
      }
    },

    // GET /api/coach/shop/settings
    'GET /api/coach/shop/settings': async (req, res) => {
      const user = currentUser(req)
      if (!user || !user.id) return json(res, 401, { ok: false, error: 'برای مشاهده تنظیمات ابتدا وارد شوید' })
      if (!isCoach(user)) return json(res, 403, { ok: false, error: 'این بخش فقط برای مربیان است' })

      try {
        const profile = getCoachProfile(user)
        const coachId = profile.coachId
        db.coachShopSettings = db.coachShopSettings || {}
        const settings = normalizeCoachShopSettings(db.coachShopSettings[coachId])
        return json(res, 200, { ok: true, settings, bankInfo: settings.bankInfo })
      } catch (err) {
        log.error('[shopRoutes] GET /api/coach/shop/settings error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در دریافت تنظیمات فروشگاه' })
      }
    },

    // PUT /api/coach/shop/settings
    'PUT /api/coach/shop/settings': async (req, res) => {
      const user = currentUser(req)
      if (!user || !user.id) return json(res, 401, { ok: false, error: 'برای ویرایش تنظیمات ابتدا وارد شوید' })
      if (!isCoach(user)) return json(res, 403, { ok: false, error: 'این بخش فقط برای مربیان است' })

      try {
        const body = await readBody(req)
        const profile = getCoachProfile(user)
        const coachId = profile.coachId
        db.coachShopSettings = db.coachShopSettings || {}
        const current = normalizeCoachShopSettings(db.coachShopSettings[coachId])
        const updated = normalizeCoachShopSettings({
          ...current,
          ...(body || {}),
          bankInfo: body?.bankInfo ? normalizeBankInfo(body.bankInfo) : (body?.cardNumber ? normalizeBankInfo(body) : current.bankInfo)
        })
        db.coachShopSettings[coachId] = updated
        const coach = (db.coaches || []).find(c => c && (c.id === coachId || c.userId === user.id))
        if (coach) {
          coach.bankInfo = updated.bankInfo
        }
        saveDb?.()
        return json(res, 200, { ok: true, settings: updated, bankInfo: updated.bankInfo })
      } catch (err) {
        log.error('[shopRoutes] PUT /api/coach/shop/settings error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در ذخیره تنظیمات فروشگاه' })
      }
    },

    // POST /api/coach/shop/settings
    'POST /api/coach/shop/settings': async (req, res) => {
      const user = currentUser(req)
      if (!user || !user.id) return json(res, 401, { ok: false, error: 'برای ویرایش تنظیمات ابتدا وارد شوید' })
      if (!isCoach(user)) return json(res, 403, { ok: false, error: 'این بخش فقط برای مربیان است' })

      try {
        const body = await readBody(req)
        const profile = getCoachProfile(user)
        const coachId = profile.coachId
        db.coachShopSettings = db.coachShopSettings || {}
        const current = normalizeCoachShopSettings(db.coachShopSettings[coachId])
        const updated = normalizeCoachShopSettings({
          ...current,
          ...(body || {}),
          bankInfo: body?.bankInfo ? normalizeBankInfo(body.bankInfo) : (body?.cardNumber ? normalizeBankInfo(body) : current.bankInfo)
        })
        db.coachShopSettings[coachId] = updated
        const coach = (db.coaches || []).find(c => c && (c.id === coachId || c.userId === user.id))
        if (coach) {
          coach.bankInfo = updated.bankInfo
        }
        saveDb?.()
        return json(res, 200, { ok: true, settings: updated, bankInfo: updated.bankInfo })
      } catch (err) {
        log.error('[shopRoutes] POST /api/coach/shop/settings error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در ذخیره تنظیمات فروشگاه' })
      }
    }
  }
}
