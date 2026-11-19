import { api } from '@shared/api/api.js'
import { CLIENT_SHOP_PRODUCTS } from './shop-seeds.js'
import { mergeShopSettings } from './shop-settings.js'

const PRODUCTS_KEY = 'biopad_shop_products'
const ORDERS_KEY = 'biopad_shop_orders'
const ADDRESS_KEY = 'biopad_shop_address'
const PLATFORM_ID = 'biopad'

const readStore = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    const parsed = JSON.parse(raw)
    return parsed ?? fallback
  } catch {
    return fallback
  }
}

const writeStore = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* storage may be unavailable; the server remains the source of truth */
  }
}

const asArray = value => (Array.isArray(value) ? value : [])

const num = value => {
  const n = Number(value)
  return Number.isFinite(n) ? n : 0
}

function decorateOffer(offer) {
  const isPlatform = offer.sellerType === 'platform' || offer.coachId === PLATFORM_ID
  return {
    ...offer,
    sellerType: isPlatform ? 'platform' : 'coach',
    sellerId: isPlatform ? PLATFORM_ID : (offer.coachId || ''),
    sellerName: isPlatform ? 'بیوپاد' : (offer.coachName || 'مربی')
  }
}

function enrichProductSummary(product) {
  const offers = asArray(product.offers)
    .filter(o => o && o.isAvailable !== false && num(o.price) > 0)
    .map(decorateOffer)
    .sort((a, b) => num(a.price) - num(b.price) || num(b.stock) - num(a.stock))

  const platformOffers = offers.filter(o => o.sellerType === 'platform')
  const coachOffers = offers.filter(o => o.sellerType === 'coach')
  const bestOffer = offers[0] || null
  // Single seller per product: the owning coach when set, otherwise the best offer.
  const ownerOffer = product.ownerCoachId
    ? coachOffers.find(o => o.coachId === product.ownerCoachId)
    : null
  const seller = ownerOffer || bestOffer

  return {
    ...product,
    images: asArray(product.images).length > 0 ? product.images : (product.image ? [product.image] : []),
    offers,
    platformOffers,
    coachOffers,
    minPrice: seller ? num(seller.price) : 0,
    maxPrice: offers.length > 0 ? num(offers[offers.length - 1].price) : 0,
    offerCount: offers.length,
    coachCount: new Set(coachOffers.map(o => o.coachId).filter(Boolean)).size,
    hasDirectSale: platformOffers.length > 0,
    bestOffer,
    seller,
    sellerType: seller ? seller.sellerType : null,
    sellerName: seller ? seller.sellerName : '',
    ownerCoachId: product.ownerCoachId || ''
  }
}

function getLocalProducts() {
  const saved = readStore(PRODUCTS_KEY, null)
  return asArray(saved).length > 0 ? saved : CLIENT_SHOP_PRODUCTS
}

function saveLocalProducts(items) {
  writeStore(PRODUCTS_KEY, items)
}

function matchesSearch(product, query) {
  if (!query) return true
  const haystack = [
    product.title,
    product.titleEn,
    product.brand,
    product.description,
    product.categoryLabel,
    ...asArray(product.specs).map(s => `${s.label} ${s.value}`),
    ...asArray(product.offers).map(o => o.coachName)
  ].filter(Boolean).join(' ').toLowerCase()
  return haystack.includes(query)
}

function sortProducts(products, sort) {
  if (sort === 'lowestPrice') products.sort((a, b) => (a.minPrice || Infinity) - (b.minPrice || Infinity))
  else if (sort === 'highestPrice') products.sort((a, b) => (b.maxPrice || 0) - (a.maxPrice || 0))
  else if (sort === 'newest') products.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
  return products
}

function categoriesOf(products) {
  const map = new Map()
  for (const product of products) {
    const id = product.category || 'other'
    const entry = map.get(id) || { id, label: product.categoryLabel || 'سایر محصولات', count: 0 }
    entry.count += 1
    map.set(id, entry)
  }
  return [...map.values()].sort((a, b) => b.count - a.count)
}

export async function fetchShopProducts({ category, search, coachId, sort } = {}) {
  const query = String(search || '').trim().toLowerCase()

  try {
    const params = new URLSearchParams()
    if (category && category !== 'all') params.set('category', category)
    if (search) params.set('search', search)
    if (coachId) params.set('coachId', coachId)
    if (sort) params.set('sort', sort)

    const qs = params.toString() ? `?${params.toString()}` : ''
    const res = await api(`/api/shop/products${qs}`)
    if (res?.ok && Array.isArray(res.products)) {
      return {
        products: res.products.map(enrichProductSummary),
        categories: Array.isArray(res.categories) && res.categories.length > 0
          ? res.categories
          : categoriesOf(res.products),
        tags: asArray(res.tags)
      }
    }
  } catch {
    /* backend restarting or offline: fall back to client seeds below */
  }

  let list = getLocalProducts().filter(p => p && p.active !== false)
  const allActive = list

  if (category && category !== 'all') list = list.filter(p => p.category === category)
  if (coachId) list = list.filter(p => asArray(p.offers).some(o => o.coachId === coachId && o.sellerType !== 'platform'))
  if (query) list = list.filter(p => matchesSearch(p, query))

  const products = sortProducts(list.map(enrichProductSummary), sort)
  return { products, categories: categoriesOf(allActive.map(enrichProductSummary)), tags: [] }
}

export async function fetchShopProduct(id) {
  if (!id) throw new Error('شناسه محصول الزامی است')

  try {
    const res = await api(`/api/shop/products/${id}`)
    if (res?.ok && res.product) {
      return {
        product: enrichProductSummary(res.product),
        related: asArray(res.related).map(enrichProductSummary)
      }
    }
  } catch {
    /* fall through to client seeds */
  }

  const found = getLocalProducts().find(p => p.id === id)
  if (!found) throw new Error('کالای مورد نظر یافت نشد')

  const related = getLocalProducts()
    .filter(p => p && p.id !== id && p.active !== false && p.category === found.category)
    .slice(0, 4)
    .map(enrichProductSummary)

  return { product: enrichProductSummary(found), related }
}

export async function createShopProduct(productData) {
  try {
    const res = await api('/api/shop/products', { method: 'POST', body: JSON.stringify(productData) })
    if (res?.product) return enrichProductSummary(res.product)
  } catch (err) {
    if (err?.status && err.status < 500) throw err
  }

  const current = getLocalProducts()
  const newProduct = {
    id: 'prod_' + Date.now().toString(36),
    ...productData,
    active: true,
    createdAt: new Date().toISOString()
  }
  current.unshift(newProduct)
  saveLocalProducts(current)
  return enrichProductSummary(newProduct)
}

export async function updateShopProduct(id, productData) {
  try {
    const res = await api(`/api/shop/products/${id}`, { method: 'PUT', body: JSON.stringify(productData) })
    if (res?.product) return enrichProductSummary(res.product)
  } catch (err) {
    if (err?.status && err.status < 500) throw err
  }

  const current = getLocalProducts()
  const index = current.findIndex(p => p.id === id)
  if (index < 0) return null
  current[index] = { ...current[index], ...productData, updatedAt: new Date().toISOString() }
  saveLocalProducts(current)
  return enrichProductSummary(current[index])
}

export async function deleteShopProduct(id) {
  try {
    const res = await api(`/api/shop/products/${id}`, { method: 'DELETE' })
    if (res?.ok) return true
  } catch (err) {
    if (err?.status && err.status < 500) throw err
  }

  saveLocalProducts(getLocalProducts().filter(p => p.id !== id))
  return true
}

/* ---------------------------------------------------------------- address + orders ---- */

export async function fetchShopAddress() {
  try {
    const res = await api('/api/shop/address')
    if (res?.ok) return res.address || null
  } catch {
    /* local fallback below */
  }
  return readStore(ADDRESS_KEY, null)
}

export async function saveShopAddress(address) {
  try {
    const res = await api('/api/shop/address', { method: 'PUT', body: JSON.stringify(address) })
    if (res?.ok) {
      writeStore(ADDRESS_KEY, res.address || address)
      return res.address || address
    }
  } catch {
    /* local fallback below */
  }
  const saved = { ...address, updatedAt: new Date().toISOString() }
  writeStore(ADDRESS_KEY, saved)
  return saved
}

function localOrderStats(orders) {
  const stats = {
    total: 0, open: 0, pending: 0, awaiting_payment: 0, receipt_submitted: 0,
    processing: 0, confirmed: 0, shipped: 0, delivered: 0, cancelled: 0, sales: 0, unpaid: 0
  }
  const openStatuses = ['pending', 'awaiting_payment', 'receipt_submitted', 'processing', 'confirmed', 'shipped']
  const unpaidStatuses = ['unpaid', 'pending_payment', 'pending_verification']
  for (const order of orders) {
    stats.total += 1
    if (stats[order.status] != null) stats[order.status] += 1
    if (openStatuses.includes(order.status)) stats.open += 1
    if (order.status === 'delivered') stats.sales += num(order.total)
    if (unpaidStatuses.includes(order.payment?.status) && order.status !== 'cancelled') stats.unpaid += 1
  }
  return stats
}

export async function fetchShopOrders({ status } = {}) {
  try {
    const qs = status && status !== 'all' ? `?status=${encodeURIComponent(status)}` : ''
    const res = await api(`/api/shop/orders${qs}`)
    if (res?.ok && Array.isArray(res.orders)) {
      return { orders: res.orders, address: res.address || null, stats: res.stats || localOrderStats(res.orders) }
    }
  } catch {
    /* local fallback below */
  }

  let orders = readStore(ORDERS_KEY, [])
  if (status && status !== 'all') orders = orders.filter(o => o.status === status)
  return {
    orders: orders.slice().sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)),
    address: readStore(ADDRESS_KEY, null),
    stats: localOrderStats(readStore(ORDERS_KEY, []))
  }
}

function buildLocalOrder(payload) {
  const product = getLocalProducts().find(p => p.id === payload.productId)
  if (!product) throw new Error('کالای مورد نظر یافت نشد')
  const summary = enrichProductSummary(product)
  const offer = summary.offers.find(o => o.id === payload.offerId) || summary.bestOffer
  if (!offer) throw new Error('فروشنده‌ای برای این کالا موجود نیست')

  const qty = Math.min(10, Math.max(1, parseInt(payload.qty, 10) || 1))
  if (offer.stock != null && num(offer.stock) < qty) {
    throw new Error('موجودی این فروشنده برای تعداد انتخابی کافی نیست')
  }

  const shipping = payload.shipping || readStore(ADDRESS_KEY, {}) || {}
  const now = new Date().toISOString()
  const lineTotal = num(offer.price) * qty
  const shippingCost = Math.max(0, num(offer.shippingCost))

  return {
    id: 'ord_' + Date.now().toString(36),
    number: 'BP-' + (1001 + readStore(ORDERS_KEY, []).length),
    userId: 'local',
    buyer: { id: 'local', name: shipping.fullName || '', phone: shipping.phone || '' },
    seller: { type: offer.sellerType, coachId: offer.sellerId, name: offer.sellerName },
    items: [{
      productId: product.id,
      offerId: offer.id,
      title: product.title,
      image: product.image || asArray(product.images)[0] || '',
      categoryLabel: product.categoryLabel || 'سایر محصولات',
      variant: payload.variant || '',
      sellerType: offer.sellerType,
      sellerId: offer.sellerId,
      sellerName: offer.sellerName,
      unitPrice: num(offer.price),
      qty,
      lineTotal,
      deliveryDays: offer.deliveryDays || '',
      shippingCost
    }],
    shipping,
    shippingCost,
    itemsTotal: lineTotal,
    total: lineTotal + shippingCost,
    status: 'pending',
    payment: { method: 'offline', status: 'unpaid', note: 'پرداخت پس از تأیید فروشنده هماهنگ می‌شود' },
    trackingCode: '',
    adminNote: '',
    createdAt: now,
    updatedAt: now,
    statusHistory: [{
      status: 'pending',
      label: 'در انتظار تأیید',
      at: now,
      by: 'local',
      byName: shipping.fullName || '',
      note: 'سفارش ثبت شد و در انتظار تأیید فروشنده است'
    }]
  }
}

export async function createShopOrder(payload) {
  try {
    const res = await api('/api/shop/orders', { method: 'POST', body: JSON.stringify(payload) })
    if (res?.ok && res.order) {
      if (res.address) writeStore(ADDRESS_KEY, res.address)
      return { order: res.order, address: res.address || null }
    }
  } catch (err) {
    // A validation refusal is the server talking, not an outage: show it and stop.
    if (err?.status && err.status < 500) throw err
  }

  const order = buildLocalOrder(payload)
  const orders = readStore(ORDERS_KEY, [])
  orders.unshift(order)
  writeStore(ORDERS_KEY, orders)
  if (payload.saveAddress !== false && payload.shipping) writeStore(ADDRESS_KEY, payload.shipping)
  return { order, address: payload.shipping || null }
}

export async function cancelShopOrder(orderId, note) {
  try {
    const res = await api('/api/shop/orders/cancel', { method: 'POST', body: JSON.stringify({ orderId, note }) })
    if (res?.ok && res.order) return res.order
  } catch (err) {
    if (err?.status && err.status < 500) throw err
  }

  const orders = readStore(ORDERS_KEY, [])
  const order = orders.find(o => o.id === orderId)
  if (!order) throw new Error('سفارش یافت نشد')
  if (!['pending', 'awaiting_payment', 'confirmed'].includes(order.status)) throw new Error('این سفارش دیگر قابل لغو نیست')
  order.status = 'cancelled'
  order.updatedAt = new Date().toISOString()
  order.statusHistory = asArray(order.statusHistory).concat({
    status: 'cancelled',
    label: 'لغو شده',
    at: order.updatedAt,
    by: 'local',
    note: note || 'لغو توسط خریدار'
  })
  writeStore(ORDERS_KEY, orders)
  return order
}

export async function uploadOrderReceipt({ orderId, image, refNumber, note } = {}) {
  const res = await api('/api/shop/orders/receipt', {
    method: 'POST',
    body: JSON.stringify({ orderId, image, refNumber, note })
  })
  if (!res?.ok) throw new Error(res?.error || 'خطا در ثبت رسید پرداخت')
  return res.order
}

/* ---------------------------------------------------------------- admin ---- */

export async function fetchAdminShopProducts() {
  const res = await api('/api/admin/shop/products')
  if (!res?.ok) throw new Error(res?.error || 'خطا در دریافت محصولات')
  return { products: asArray(res.products).map(enrichProductSummary), stats: res.stats || {} }
}

export async function fetchAdminShopOrders({ status, sellerType, search } = {}) {
  const params = new URLSearchParams()
  if (status && status !== 'all') params.set('status', status)
  if (sellerType && sellerType !== 'all') params.set('sellerType', sellerType)
  if (search) params.set('search', search)
  const qs = params.toString() ? `?${params.toString()}` : ''
  const res = await api(`/api/admin/shop/orders${qs}`)
  if (!res?.ok) throw new Error(res?.error || 'خطا در دریافت سفارش‌ها')
  return { orders: asArray(res.orders), stats: res.stats || localOrderStats(asArray(res.orders)) }
}

export async function updateAdminOrderStatus(payload) {
  const res = await api('/api/admin/shop/orders/status', { method: 'POST', body: JSON.stringify(payload) })
  if (!res?.ok) throw new Error(res?.error || 'خطا در تغییر وضعیت سفارش')
  return res.order
}

// Storefront-wide knobs the owner tunes from the admin console. Kept in sync with the API default
// in modules/shop/routes.js so a settings form always renders a complete object.
export async function fetchAdminShopSettings() {
  const res = await api('/api/admin/shop/settings')
  if (!res?.ok) throw new Error(res?.error || 'خطا در دریافت تنظیمات فروشگاه')
  return mergeShopSettings(res.settings)
}

export async function saveAdminShopSettings(settings) {
  const res = await api('/api/admin/shop/settings', { method: 'PUT', body: JSON.stringify({ settings }) })
  if (!res?.ok) throw new Error(res?.error || 'خطا در ذخیره تنظیمات فروشگاه')
  return mergeShopSettings(res.settings)
}

export async function fetchShopCoupons() {
  const res = await api('/api/admin/shop/coupons')
  if (!res?.ok) throw new Error(res?.error || 'خطا در دریافت کدهای تخفیف')
  return asArray(res.coupons)
}

export async function createShopCoupon(coupon) {
  const res = await api('/api/admin/shop/coupons', { method: 'POST', body: JSON.stringify(coupon) })
  if (!res?.ok) throw new Error(res?.error || 'خطا در ثبت کد تخفیف')
  return res.coupon
}

export async function deleteShopCoupon(code) {
  const res = await api(`/api/admin/shop/coupons/${encodeURIComponent(code)}`, { method: 'DELETE' })
  if (!res?.ok) throw new Error(res?.error || 'خطا در حذف کد تخفیف')
  return res.code
}

export async function validateShopCoupon(code, total) {
  const res = await api('/api/shop/coupons/validate', {
    method: 'POST',
    body: JSON.stringify({ code, total })
  })
  if (!res?.ok) throw new Error(res?.error || 'کد تخفیف معتبر نیست')
  return res
}

/* ---------------------------------------------------------------- coach ---- */

export async function fetchCoachShopProducts({ coachId } = {}) {
  const qs = coachId ? `?coachId=${encodeURIComponent(coachId)}` : ''
  const res = await api(`/api/coach/shop/products${qs}`)
  if (!res?.ok) throw new Error(res?.error || 'خطا در دریافت محصولات مربی')
  return {
    coach: res.coach,
    products: asArray(res.products),
    stats: res.stats || {},
    taxonomy: res.taxonomy && typeof res.taxonomy === 'object' ? res.taxonomy : null
  }
}

export async function fetchCoachShopOrders({ status, coachId } = {}) {
  const params = new URLSearchParams()
  if (status && status !== 'all') params.set('status', status)
  if (coachId) params.set('coachId', coachId)
  const qs = params.toString() ? `?${params.toString()}` : ''
  const res = await api(`/api/coach/shop/orders${qs}`)
  if (!res?.ok) throw new Error(res?.error || 'خطا در دریافت سفارش‌ها')
  return { coach: res.coach, orders: asArray(res.orders), stats: res.stats || localOrderStats(asArray(res.orders)) }
}

export async function updateCoachOrderStatus(payload) {
  const res = await api('/api/coach/shop/orders/status', { method: 'POST', body: JSON.stringify(payload) })
  if (!res?.ok) throw new Error(res?.error || 'خطا در تغییر وضعیت سفارش')
  return res.order
}

export async function createCoachProduct(payload) {
  const res = await api('/api/coach/shop/products', { method: 'POST', body: JSON.stringify(payload) })
  if (!res?.ok) throw new Error(res?.error || 'خطا در ثبت محصول')
  return enrichProductSummary(res.product)
}

export async function updateCoachProduct(payload) {
  const res = await api('/api/coach/shop/products', { method: 'PUT', body: JSON.stringify(payload) })
  if (!res?.ok) throw new Error(res?.error || 'خطا در ویرایش محصول')
  return enrichProductSummary(res.product)
}

export async function deleteCoachProduct(productId) {
  const res = await api('/api/coach/shop/products', { method: 'DELETE', body: JSON.stringify({ id: productId }) })
  if (!res?.ok) throw new Error(res?.error || 'خطا در حذف محصول')
  return res.deleted
}

export async function fetchCoachShopSettings() {
  const res = await api('/api/coach/shop/settings')
  if (!res?.ok) throw new Error(res?.error || 'خطا در دریافت تنظیمات فروشگاه مربی')
  return { settings: res.settings || {}, bankInfo: res.bankInfo || {} }
}

export async function updateCoachShopSettings(settings) {
  const res = await api('/api/coach/shop/settings', {
    method: 'PUT',
    body: JSON.stringify(settings)
  })
  if (!res?.ok) throw new Error(res?.error || 'خطا در ذخیره تنظیمات فروشگاه مربی')
  return { settings: res.settings || {}, bankInfo: res.bankInfo || {} }
}

export async function fetchCoachShopCoupons() {
  const res = await api('/api/coach/shop/coupons')
  if (!res?.ok) throw new Error(res?.error || 'خطا در دریافت کدهای تخفیف مربی')
  return asArray(res.coupons)
}

export async function createCoachShopCoupon(coupon) {
  const res = await api('/api/coach/shop/coupons', {
    method: 'POST',
    body: JSON.stringify(coupon)
  })
  if (!res?.ok) throw new Error(res?.error || 'خطا در ثبت کد تخفیف مربی')
  return res.coupon
}

export async function deleteCoachShopCoupon(code) {
  const res = await api(`/api/coach/shop/coupons/${encodeURIComponent(code)}`, {
    method: 'DELETE'
  })
  if (!res?.ok) throw new Error(res?.error || 'خطا در حذف کد تخفیف مربی')
  return res.deleted || code
}

export async function createProductPrescription(payload) {
  const res = await api('/api/coach/shop/prescriptions', {
    method: 'POST',
    body: JSON.stringify(payload)
  })
  if (!res?.ok) throw new Error(res?.error || 'خطا در ثبت تجویز محصول')
  return res.prescription
}

export async function fetchTraineePrescriptions() {
  const res = await api('/api/shop/prescriptions/trainee')
  if (!res?.ok) throw new Error(res?.error || 'خطا در دریافت تجویزهای مربی')
  return asArray(res.prescriptions)
}

export async function dismissTraineePrescription(id) {
  const res = await api('/api/shop/prescriptions/dismiss', {
    method: 'POST',
    body: JSON.stringify({ id })
  })
  if (!res?.ok) throw new Error(res?.error || 'خطا در رد تجویز')
  return Boolean(res.dismissed)
}


