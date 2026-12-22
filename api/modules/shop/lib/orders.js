/* Shop order, shipping, and status-transition helpers (pure). */
import { NEXT_STATUS, ORDER_STATUSES, ORDER_STATUS_LABELS, PAYMENT_STATUSES, latinDigits, money, normalizeBankInfo, normalizeShopSettings, str } from './normalize.js'
import { activeOffersOf, isPlatformOffer, sellerNameOf, sellerTypeOf } from './offers.js'

export function normalizeShipping(input = {}) {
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

export function shippingError(shipping) {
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

export function nextOrderNumber(orders = []) {
  let max = 1000
  for (const order of orders) {
    const n = parseInt(String(order?.number || '').replace(/\D/g, ''), 10)
    if (Number.isFinite(n) && n > max) max = n
  }
  return `BP-${max + 1}`
}

export function orderStats(orders = []) {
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

export function resolveSellerBankInfo(db, order) {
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

export function coerceQty(value) {
  const n = parseInt(latinDigits(value), 10)
  if (!Number.isFinite(n)) return 1
  return Math.min(10, Math.max(1, n))
}

export function orderBelongsToCoach(order, coachId) {
  if (!order || !coachId) return false
  if (order.seller?.coachId === coachId) return true
  return (order.items || []).some(line => line.sellerType === 'coach' && line.sellerId === coachId)
}

export function restoreStock(order, db) {
  if (!order || order.restocked) return false
  for (const line of order.items || []) {
    const product = (db.shopProducts || []).find(p => p && p.id === line.productId)
    const offer = product && (product.offers || []).find(o => o && o.id === line.offerId)
    if (offer) offer.stock = Math.max(0, Number(offer.stock) || 0) + (Number(line.qty) || 0)
  }
  order.restocked = true
  return true
}

export function pushHistory(order, status, actor, note) {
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

export function applyOrderStatus(db, order, status, { actor, trackingCode, note, paymentStatus, refundDetails } = {}) {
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

export function resolveOrderLines(db, items) {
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

