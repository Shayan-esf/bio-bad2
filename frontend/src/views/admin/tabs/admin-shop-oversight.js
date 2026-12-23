import { ORDER_STATUSES } from '@domains/shop/lib/order-status.js'

export const OPEN_STATUSES = ['pending', 'confirmed', 'shipped']
const DAY_MS = 86400000

export const PRODUCT_STATUS_FILTERS = [
  { id: 'all', label: 'همه وضعیت‌ها' },
  { id: 'active', label: 'فعال' },
  { id: 'inactive', label: 'غیرفعال' },
  { id: 'noSeller', label: 'بدون فروشنده' },
  { id: 'out', label: 'ناموجود' },
]

export const PRODUCT_SORTS = [
  { id: 'newest', label: 'جدیدترین' },
  { id: 'priceAsc', label: 'ارزان‌ترین' },
  { id: 'priceDesc', label: 'گران‌ترین' },
  { id: 'title', label: 'نام کالا' },
]

const sum = list => list.reduce((total, order) => total + (Number(order.total) || 0), 0)
const daysSince = iso => Math.max(0, Math.floor((Date.now() - new Date(iso || 0).getTime()) / DAY_MS))

export function computeOpenOrdersByProduct(orders) {
  const map = new Map()
  for (const order of orders) {
    if (!OPEN_STATUSES.includes(order.status)) continue
    for (const item of order.items || []) {
      if (!item.productId) continue
      map.set(item.productId, (map.get(item.productId) || 0) + 1)
    }
  }
  return map
}

export function computeShopOversight(orders, products, settings) {
  const delivered = orders.filter(order => order.status === 'delivered')
  const open = orders.filter(order => OPEN_STATUSES.includes(order.status))
  const unpaid = orders.filter(
    order => order.payment?.status !== 'paid' && order.status !== 'cancelled' && order.payment?.status !== 'refunded'
  )

  const statusCounts = {}
  for (const status of ORDER_STATUSES) {
    if (status.id === 'all') continue
    statusCounts[status.id] = orders.filter(order => order.status === status.id).length
  }

  const platformDelivered = delivered.filter(order => order.seller?.type === 'platform')
  const coachDelivered = delivered.filter(order => order.seller?.type !== 'platform')

  const coachMap = new Map()
  for (const order of orders) {
    if (order.seller?.type === 'platform') continue
    const key = order.seller?.coachId || order.seller?.name || 'unknown'
    if (!coachMap.has(key)) {
      coachMap.set(key, { name: order.seller?.name || 'مربی', orders: 0, delivered: 0, revenue: 0, open: 0 })
    }
    const row = coachMap.get(key)
    row.orders += 1
    if (order.status === 'delivered') {
      row.delivered += 1
      row.revenue += Number(order.total) || 0
    }
    if (OPEN_STATUSES.includes(order.status)) row.open += 1
  }
  const coachRows = [...coachMap.values()].sort((a, b) => b.revenue - a.revenue)

  const aging = open
    .map(order => ({ order, days: daysSince(order.createdAt) }))
    .filter(entry => entry.days >= 3)
    .sort((a, b) => b.days - a.days)

  const activeProducts = products.filter(product => product.active !== false)
  const outOfStock = activeProducts.filter(product => product.seller && Number(product.seller.stock ?? product.stock ?? 0) <= 0)
  const noSeller = activeProducts.filter(product => !product.seller && !product.offerCount && !product.hasDirectSale)

  const lowStockThreshold = Number(settings.lowStockThreshold) || 0
  const lowStock = activeProducts.filter(product => {
    const stock = Number(product.seller?.stock ?? product.stock ?? 0)
    return product.seller && stock > 0 && stock <= lowStockThreshold
  })

  const coachRevenueValue = sum(coachDelivered)
  const commissionPct = Number(settings.commissionPct) || 0
  const coachCommission = Math.round((coachRevenueValue * commissionPct) / 100)
  const coachNet = coachRevenueValue - coachCommission

  const topMap = new Map()
  for (const order of delivered) {
    for (const item of order.items || []) {
      const key = item.productId || item.title
      if (!topMap.has(key)) topMap.set(key, { id: key, title: item.title, qty: 0, revenue: 0 })
      const row = topMap.get(key)
      const qty = Number(item.qty) || 0
      row.qty += qty
      row.revenue += (Number(item.unitPrice ?? item.price) || 0) * qty
    }
  }
  const topProducts = [...topMap.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 5)

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const trend = []
  for (let i = 13; i >= 0; i -= 1) {
    const dayStart = new Date(today.getTime() - i * DAY_MS)
    const startMs = dayStart.getTime()
    const endMs = startMs + DAY_MS
    const dayOrders = orders.filter(order => {
      const t = new Date(order.createdAt || 0).getTime()
      return t >= startMs && t < endMs && order.status !== 'cancelled'
    })
    trend.push({ date: dayStart, revenue: sum(dayOrders), count: dayOrders.length })
  }
  const trendMax = Math.max(1, ...trend.map(day => day.revenue))

  return {
    revenue: sum(delivered),
    openValue: sum(open),
    openCount: open.length,
    unpaidCount: unpaid.length,
    unpaidValue: sum(unpaid),
    unpaid,
    statusCounts,
    platformRevenue: sum(platformDelivered),
    platformCount: platformDelivered.length,
    coachRevenue: coachRevenueValue,
    coachCount: coachDelivered.length,
    coachCommission,
    coachNet,
    commissionPct,
    coachRows,
    aging,
    outOfStock,
    lowStock,
    lowStockThreshold,
    topProducts,
    trend,
    trendMax,
    noSeller,
    activeProducts,
  }
}

export function buildCategoryOptions(products) {
  const seen = new Map()
  for (const product of products) {
    if (product.category && !seen.has(product.category)) {
      seen.set(product.category, product.categoryLabel || product.category)
    }
  }
  return [
    { id: 'all', label: 'همه دسته‌ها' },
    ...[...seen.entries()].map(([id, label]) => ({ id, label })),
  ]
}

export function filterAndSortShopProducts(products, { productSearch, productCategory, productStatusFilter, productSort }) {
  const query = productSearch.trim().toLowerCase()
  let list = products.filter(product => {
    if (productCategory !== 'all' && product.category !== productCategory) return false
    const isActive = product.active !== false
    const hasSeller = !!(product.seller || product.offerCount || product.hasDirectSale)
    const stock = Number(product.seller?.stock ?? product.stock ?? 0)
    if (productStatusFilter === 'active' && !isActive) return false
    if (productStatusFilter === 'inactive' && isActive) return false
    if (productStatusFilter === 'noSeller' && (hasSeller || !isActive)) return false
    if (productStatusFilter === 'out' && (!isActive || !hasSeller || stock > 0)) return false
    if (query) {
      const haystack = `${product.title || ''} ${product.titleEn || ''} ${product.brand || ''} ${product.categoryLabel || ''}`.toLowerCase()
      if (!haystack.includes(query)) return false
    }
    return true
  })
  if (productSort === 'priceAsc') list = [...list].sort((a, b) => (Number(a.minPrice) || 0) - (Number(b.minPrice) || 0))
  else if (productSort === 'priceDesc') list = [...list].sort((a, b) => (Number(b.minPrice) || 0) - (Number(a.minPrice) || 0))
  else if (productSort === 'title') list = [...list].sort((a, b) => String(a.title || '').localeCompare(String(b.title || ''), 'fa'))
  return list
}

export function productStatusChipFor(product, lowStockThreshold) {
  if (product.active === false) return { label: 'غیرفعال', chip: 'bg-[var(--surface-2)] text-[var(--label-3)]' }
  if (!product.seller && !product.offerCount && !product.hasDirectSale) {
    return { label: 'بدون فروشنده', chip: 'bg-amber-500/10 text-amber-700 dark:text-amber-300' }
  }
  const stock = Number(product.seller?.stock ?? product.stock ?? 0)
  if (stock <= 0) return { label: 'ناموجود', chip: 'bg-rose-500/10 text-rose-600 dark:text-rose-400' }
  if (product.seller && stock <= (Number(lowStockThreshold) || 0)) {
    return { label: 'کمموجود', chip: 'bg-amber-500/10 text-amber-700 dark:text-amber-300' }
  }
  return { label: 'فعال', chip: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300' }
}
