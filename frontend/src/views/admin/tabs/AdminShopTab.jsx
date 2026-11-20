import React, { useCallback, useEffect, useMemo, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { useUI } from '@store/ui/useUI.js'
import { api } from '@shared/api/api.js'
import { confirmSheet } from '@app/sheets.jsx'
import { toPersianDigits, formatJalaliNumeric } from '@shared/lib/i18n/persian-date.js'
import {
  fetchAdminShopProducts,
  fetchAdminShopOrders,
  fetchAdminShopSettings,
  saveAdminShopSettings,
  updateAdminOrderStatus,
  updateShopProduct
} from '@domains/shop/lib/shop-api.js'
import { fmtToman } from '@domains/shop/lib/format.js'
import { mergeShopSettings, categoryOptionsFor } from '@domains/shop/lib/shop-settings.js'
import {
  ORDER_STATUSES,
  orderStatusMeta,
  paymentMeta
} from '@domains/shop/lib/order-status.js'
import AdminProductModal from '@domains/shop/components/AdminProductModal.jsx'
import AdminShopSettingsPanel from '@domains/shop/components/AdminShopSettingsPanel.jsx'
import { AdminShopCouponsPanel, AdminShopTaxonomyPanel } from '@domains/shop/index.js'
import AdminShipSheet from './AdminShipSheet.jsx'
import AdminOrderDrawer from './AdminOrderDrawer.jsx'
import AdminShopOversight from './AdminShopOversight.jsx'
import AdminShopAnalyticsPanel from './AdminShopAnalyticsPanel.jsx'
import AdminOrderInvoiceModal from './AdminOrderInvoiceModal.jsx'
import AdminCancelRefundSheet from './AdminCancelRefundSheet.jsx'
import AdminShopOrdersPanel from './AdminShopOrdersPanel.jsx'
import AdminShopProductQuickEdit from './AdminShopProductQuickEdit.jsx'

const OPEN_STATUSES = ['pending', 'confirmed', 'shipped']
const DAY_MS = 86400000

const PRODUCT_STATUS_FILTERS = [
  { id: 'all', label: 'همه وضعیت‌ها' },
  { id: 'active', label: 'فعال' },
  { id: 'inactive', label: 'غیرفعال' },
  { id: 'noSeller', label: 'بدون فروشنده' },
  { id: 'out', label: 'ناموجود' }
]

const PRODUCT_SORTS = [
  { id: 'newest', label: 'جدیدترین' },
  { id: 'priceAsc', label: 'ارزان‌ترین' },
  { id: 'priceDesc', label: 'گران‌ترین' },
  { id: 'title', label: 'نام کالا' }
]

const sum = list => list.reduce((total, order) => total + (Number(order.total) || 0), 0)
const daysSince = iso => Math.max(0, Math.floor((Date.now() - new Date(iso || 0).getTime()) / DAY_MS))

function SelectPill({ value, onChange, options, ariaLabel }) {
  return (
    <select
      value={value}
      onChange={e => onChange(e.target.value)}
      aria-label={ariaLabel}
      className="h-9 shrink-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2 text-[10.5px] font-bold text-[var(--label-2)] outline-hidden focus:border-purple-500"
    >
      {options.map(option => (
        <option key={option.id} value={option.id}>{option.label}</option>
      ))}
    </select>
  )
}

export default function AdminShopTab() {
  const toast = useUI(s => s.toast)
  const openSheet = useUI(s => s.openSheet)

  const [tab, setTab] = useState('oversight')
  const [products, setProducts] = useState([])
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const [productSearch, setProductSearch] = useState('')
  const [productCategory, setProductCategory] = useState('all')
  const [productStatusFilter, setProductStatusFilter] = useState('all')
  const [productSort, setProductSort] = useState('newest')

  const [orderStatus, setOrderStatus] = useState('all')
  const [unpaidOnly, setUnpaidOnly] = useState(false)

  const [quickEditId, setQuickEditId] = useState(null)
  const [quickStock, setQuickStock] = useState('')
  const [quickPrice, setQuickPrice] = useState('')
  const [quickSaving, setQuickSaving] = useState(false)

  const [modal, setModal] = useState(null)
  const [settings, setSettings] = useState(() => mergeShopSettings(null))
  const [settingsSaving, setSettingsSaving] = useState(false)

  const load = useCallback(async (silent = false) => {
    if (!silent) {
      setLoading(true)
      setError('')
    }
    try {
      const [productData, orderData, settingsData] = await Promise.all([
        fetchAdminShopProducts(),
        fetchAdminShopOrders(),
        fetchAdminShopSettings().catch(() => null)
      ])
      setProducts(productData.products || [])
      setOrders(orderData.orders || [])
      if (settingsData) setSettings(settingsData)
    } catch (err) {
      if (!silent) setError(err?.message || 'بارگذاری اطلاعات فروشگاه ناموفق بود')
    } finally {
      if (!silent) setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const saveSettings = async payload => {
    setSettingsSaving(true)
    try {
      const saved = await saveAdminShopSettings(payload)
      setSettings(saved)
      toast('تنظیمات فروشگاه ذخیره شد')
    } catch (err) {
      toast(err?.message || 'ذخیره تنظیمات فروشگاه ناموفق بود')
    } finally {
      setSettingsSaving(false)
    }
  }

  const replaceOrder = updated => {
    if (!updated?.id) return
    setOrders(prev => prev.map(order => (order.id === updated.id ? { ...order, ...updated } : order)))
  }

  const changeStatus = async (order, status, extra = {}, message = 'وضعیت سفارش به‌روزرسانی شد') => {
    setBusy(true)
    try {
      const res = await updateAdminOrderStatus({ orderId: order.id, status, ...extra })
      if (res?.order) replaceOrder(res.order)
      toast(message)
      load(true)
    } catch (err) {
      toast(err?.message || 'تغییر وضعیت ناموفق بود')
    } finally {
      setBusy(false)
    }
  }

  const confirmOrder = order => {
    confirmSheet({
      title: `تأیید سفارش #${order.number}`,
      message: 'سفارش تأیید شود و اطلاعات حساب بانکی جهت واریز وجه و ارسال فیش به خریدار ابلاغ گردد؟',
      confirmText: 'تأیید سفارش و ابلاغ پرداخت',
      onConfirm: () => changeStatus(order, 'awaiting_payment', {}, 'سفارش تأیید و جهت پرداخت به خریدار ابلاغ شد')
    })
  }

  const verifyReceipt = order => {
    confirmSheet({
      title: `تأیید رسید پرداخت #${order.number}`,
      message: 'رسید پرداخت بررسی شد و مورد تأیید است؟ وضعیت سفارش به «در حال پردازش» تغییر می‌کند.',
      confirmText: 'تأیید رسید و شروع پردازش',
      onConfirm: () => changeStatus(order, 'processing', {}, 'رسید پرداخت تأیید شد و سفارش به مرحله پردازش رفت')
    })
  }

  const rejectReceipt = (order, reason) => {
    changeStatus(order, 'awaiting_payment', { note: reason }, 'رسید پرداخت رد شد و وضعیت سفارش به در انتظار پرداخت برگشت')
  }

  const openCancelRefundSheet = order => {
    openSheet(
      close => (
        <AdminCancelRefundSheet
          order={order}
          close={close}
          onDone={() => load(true)}
        />
      ),
      { kind: 'center' }
    )
  }

  const cancelOrder = order => {
    openCancelRefundSheet(order)
  }

  const deliverOrder = order => changeStatus(order, 'delivered', {}, 'سفارش تحویل‌شده ثبت شد')

  const openShipSheet = order => {
    openSheet(
      close => (
        <AdminShipSheet
          order={order}
          close={close}
          onDone={() => load(true)}
        />
      ),
      { kind: 'center' }
    )
  }

  const setPayment = (order, paymentStatus) => {
    if (paymentStatus === 'refunded') {
      openCancelRefundSheet(order)
      return
    }
    changeStatus(order, order.status, { paymentStatus }, 'پرداخت خریدار ثبت شد')
  }

  const saveNote = async (order, note) => {
    setBusy(true)
    try {
      const res = await updateAdminOrderStatus({ orderId: order.id, status: order.status, note })
      if (res?.order) replaceOrder(res.order)
      toast('یادداشت مدیریت ذخیره شد')
      load(true)
    } catch (err) {
      toast(err?.message || 'ذخیره یادداشت ناموفق بود')
    } finally {
      setBusy(false)
    }
  }

  const toggleProduct = async product => {
    const isActive = product.active !== false
    try {
      await updateShopProduct(product.id, { active: !isActive })
      toast(isActive ? 'کالا از فروشگاه پنهان شد' : 'کالا در فروشگاه فعال شد')
      load(true)
    } catch (err) {
      toast(err?.message || 'تغییر وضعیت کالا ناموفق بود')
    }
  }

  const deleteProduct = product => {
    confirmSheet({
      title: `حذف ${product.title}`,
      message: 'این کالا از فروشگاه حذف شود؟ اگر سفارش باز داشته باشد حذف انجام نمی‌شود.',
      confirmText: 'حذف کالا',
      danger: true,
      onConfirm: async () => {
        try {
          const res = await api(`/api/shop/products/${product.id}`, { method: 'DELETE' })
          if (!res?.ok) throw new Error(res?.error || 'حذف کالا ناموفق بود')
          toast('کالا حذف شد')
          load(true)
        } catch (err) {
          toast(err?.message || 'حذف کالا ناموفق بود')
        }
      }
    })
  }

  const startQuickEdit = product => {
    setQuickEditId(product.id)
    setQuickStock(String(product.directStock ?? product.seller?.stock ?? product.stock ?? '0'))
    setQuickPrice(String(product.directPrice ?? product.minPrice ?? '0'))
  }

  const cancelQuickEdit = () => {
    setQuickEditId(null)
    setQuickStock('')
    setQuickPrice('')
  }

  const saveQuickEdit = async product => {
    setQuickSaving(true)
    try {
      await updateShopProduct(product.id, {
        directStock: Math.max(0, parseInt(quickStock, 10) || 0),
        directPrice: Math.max(0, parseInt(quickPrice, 10) || 0)
      })
      toast('موجودی و قیمت ذخیره شد')
      setQuickEditId(null)
      load(true)
    } catch (err) {
      toast(err?.message || 'خطا در ذخیره سریع موجودی و قیمت')
    } finally {
      setQuickSaving(false)
    }
  }

  const openOrdersByProduct = useMemo(() => {
    const map = new Map()
    for (const order of orders) {
      if (!OPEN_STATUSES.includes(order.status)) continue
      for (const item of order.items || []) {
        if (!item.productId) continue
        map.set(item.productId, (map.get(item.productId) || 0) + 1)
      }
    }
    return map
  }, [orders])

  const oversight = useMemo(() => {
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
      activeProducts
    }
  }, [orders, products, settings])

  const categoryOptions = useMemo(() => {
    const seen = new Map()
    for (const product of products) {
      if (product.category && !seen.has(product.category)) {
        seen.set(product.category, product.categoryLabel || product.category)
      }
    }
    return [
      { id: 'all', label: 'همه دسته‌ها' },
      ...[...seen.entries()].map(([id, label]) => ({ id, label }))
    ]
  }, [products])

  const visibleProducts = useMemo(() => {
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
  }, [products, productSearch, productCategory, productStatusFilter, productSort])

  const orderStatusCounts = useMemo(() => {
    const counts = { all: orders.length }
    for (const status of ORDER_STATUSES) {
      if (status.id === 'all') continue
      counts[status.id] = orders.filter(order => order.status === status.id).length
    }
    return counts
  }, [orders])

  const openOrderDrawer = order => {
    openSheet(
      close => (
        <AdminOrderDrawer
          order={order}
          busy={busy}
          onClose={close}
          onConfirm={() => confirmOrder(order)}
          onVerifyReceipt={() => verifyReceipt(order)}
          onRejectReceipt={reason => rejectReceipt(order, reason)}
          onShip={() => openShipSheet(order)}
          onDeliver={() => deliverOrder(order)}
          onCancel={() => openCancelRefundSheet(order)}
          onPayment={(_o, status) => setPayment(order, status)}
          onSaveNote={(_o, note) => saveNote(order, note)}
          onInvoice={o => openSheet(c => <AdminOrderInvoiceModal order={o} onClose={c} />, { kind: 'center' })}
        />
      ),
      { kind: 'center', locked: true }
    )
  }

  const focusOrder = order => {
    setOrderStatus('all')
    setOrderSeller('all')
    setUnpaidOnly(false)
    setOrderSearch(String(order.number || ''))
    setTab('orders')
  }

  const productStatusChip = product => {
    if (product.active === false) return { label: 'غیرفعال', chip: 'bg-[var(--surface-2)] text-[var(--label-3)]' }
    if (!product.seller && !product.offerCount && !product.hasDirectSale) {
      return { label: 'بدون فروشنده', chip: 'bg-amber-500/10 text-amber-700 dark:text-amber-300' }
    }
    const stock = Number(product.seller?.stock ?? product.stock ?? 0)
    if (stock <= 0) return { label: 'ناموجود', chip: 'bg-rose-500/10 text-rose-600 dark:text-rose-400' }
    if (product.seller && stock <= (Number(settings.lowStockThreshold) || 0)) {
      return { label: 'کمموجود', chip: 'bg-amber-500/10 text-amber-700 dark:text-amber-300' }
    }
    return { label: 'فعال', chip: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300' }
  }

  const attentionCount = oversight.aging.length + oversight.outOfStock.length + oversight.noSeller.length
  const totalOrders = orders.length || 1

  return (
    <div dir="rtl" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-[15px] font-black text-[var(--label)]">مدیریت فروشگاه و سفارش‌ها</h2>
          <p className="mt-0.5 text-[11px] font-medium text-[var(--label-3)]">
            نظارت بر فروش، مدیریت کالاها و پیگیری کامل سفارش‌های خریداران
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => load()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[11px] font-bold text-[var(--label-2)]"
          >
            <Icon name="undo" size={13} />
            <span>بروزرسانی</span>
          </button>
          <button
            type="button"
            onClick={() => setModal({})}
            className="inline-flex items-center gap-1.5 rounded-xl bg-purple-600 px-3 py-2 text-[11.5px] font-black text-white shadow-xs"
          >
            <Icon name="plus" size={14} />
            <span>افزودن کالا</span>
          </button>
        </div>
      </div>

      <div className="flex rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] p-1 text-[11.5px] font-bold">
        {[
          { id: 'oversight', label: 'نظارت' },
          { id: 'analytics', label: 'گزارش و آمار' },
          { id: 'products', label: `محصولات (${toPersianDigits(products.length)})` },
          { id: 'orders', label: `سفارش‌ها (${toPersianDigits(orders.length)})` },
          { id: 'categories', label: 'دسته‌ها و تگ‌ها' },
          { id: 'coupons', label: 'کدهای تخفیف' },
          { id: 'settings', label: 'تنظیمات' }
        ].map(item => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`flex-1 rounded-xl py-2 ${tab === item.id ? 'bg-[var(--surface)] font-black text-[var(--label)] shadow-xs' : 'text-[var(--label-3)]'}`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="flex items-center justify-between rounded-xl border border-rose-500/20 bg-rose-500/10 p-3 text-[11.5px] font-bold text-rose-600 dark:text-rose-400">
          <span>{error}</span>
          <button type="button" onClick={() => load()} className="rounded-lg bg-rose-600 px-2 py-1 text-[10px] font-black text-white">
            تلاش مجدد
          </button>
        </div>
      )}

      {loading && (
        <div className="space-y-2">
          <div className="h-24 animate-pulse rounded-2xl bg-[var(--surface-2)]" />
          <div className="h-40 animate-pulse rounded-2xl bg-[var(--surface-2)]" />
        </div>
      )}

      {!loading && tab === 'oversight' && (
        <AdminShopOversight
          oversight={oversight}
          orders={orders}
          products={products}
          attentionCount={attentionCount}
          totalOrders={totalOrders}
          onOpenStatusFilter={statusId => {
            setOrderStatus(statusId)
            setOrderSearch('')
            setOrderSeller('all')
            setUnpaidOnly(false)
            setTab('orders')
          }}
          onFocusOrder={focusOrder}
          onShowProducts={filter => {
            setProductStatusFilter(filter)
            setProductSearch('')
            setProductCategory('all')
            setTab('products')
          }}
        />
      )}

      {!loading && tab === 'analytics' && (
        <AdminShopAnalyticsPanel
          orders={orders}
          products={products}
          settings={settings}
          onFocusOrder={focusOrder}
        />
      )}

      {!loading && tab === 'products' && (
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <div className="relative min-w-40 flex-1">
              <span className="pointer-events-none absolute inset-y-0 start-2.5 flex items-center text-[var(--label-3)]">
                <Icon name="search" size={13} />
              </span>
              <input
                type="text"
                value={productSearch}
                onChange={e => setProductSearch(e.target.value)}
                placeholder="جستجوی نام، برند یا دسته…"
                className="h-9 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] ps-8 pe-3 text-[11px] font-bold text-[var(--label)] outline-hidden focus:border-purple-500"
              />
            </div>
            <SelectPill value={productCategory} onChange={setProductCategory} options={categoryOptions} ariaLabel="فیلتر دسته‌بندی" />
            <SelectPill value={productStatusFilter} onChange={setProductStatusFilter} options={PRODUCT_STATUS_FILTERS} ariaLabel="فیلتر وضعیت کالا" />
            <SelectPill value={productSort} onChange={setProductSort} options={PRODUCT_SORTS} ariaLabel="مرتب‌سازی کالاها" />
          </div>

          <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
            {visibleProducts.length === 0 ? (
              <div className="py-12 text-center text-[11.5px] font-bold text-[var(--label-3)]">
                {products.length === 0 ? 'کالایی ثبت نشده است' : 'کالایی با این فیلترها پیدا نشد'}
              </div>
            ) : (
              <div className="divide-y divide-[var(--border)]">
                {visibleProducts.map(product => {
                  const status = productStatusChip(product)
                  const stock = Number(product.seller?.stock ?? product.stock ?? 0)
                  const openCount = openOrdersByProduct.get(product.id) || 0
                  const isActive = product.active !== false
                  return (
                    <div key={product.id}>
                      <div className="flex items-center gap-2.5 p-3">
                      <div className="h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-[var(--surface-2)]">
                        {product.image ? (
                          <img src={product.image} alt="" className="h-full w-full object-cover" />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-[var(--label-3)]">
                            <Icon name="package" size={16} />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="line-clamp-1 text-[12px] font-black text-[var(--label)]">{product.title}</div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[9.5px] font-bold text-[var(--label-3)]">
                          <span className={`rounded-md px-1.5 py-0.5 ${status.chip}`}>{status.label}</span>
                          <span>{product.categoryLabel}</span>
                          {product.seller ? (
                            <span className={product.seller.type === 'platform' ? 'text-blue-600 dark:text-blue-400' : 'text-emerald-600 dark:text-emerald-400'}>
                              فروشنده: {product.seller.type === 'platform' ? 'بیوپاد' : product.seller.name}
                            </span>
                          ) : (
                            <span>بدون فروشنده</span>
                          )}
                          {product.seller && (
                            <span className={stock <= 0 ? 'text-rose-600 dark:text-rose-400' : ''}>
                              موجودی: {toPersianDigits(stock)}
                            </span>
                          )}
                          {openCount > 0 && (
                            <span className="rounded-md bg-sky-500/10 px-1.5 py-0.5 text-sky-700 dark:text-sky-300">
                              {toPersianDigits(openCount)} سفارش باز
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="text-end">
                        <div className="text-[11.5px] font-black text-emerald-600 dark:text-emerald-400">
                          {product.minPrice ? fmtToman(product.minPrice) : '—'}
                        </div>
                        <div className="mt-1 flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => (quickEditId === product.id ? cancelQuickEdit() : startQuickEdit(product))}
                            className={`rounded-lg border p-1.5 transition ${
                              quickEditId === product.id
                                ? 'border-purple-500 bg-purple-500/15 text-purple-600 dark:text-purple-400'
                                : 'border-[var(--border)] bg-[var(--surface-2)] text-[var(--label-2)]'
                            }`}
                            aria-label="ویرایش سریع قیمت و موجودی"
                            title="ویرایش سریع قیمت و موجودی"
                          >
                            <Icon name="bolt" size={12} />
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleProduct(product)}
                            className="rounded-lg border border-[var(--border)] bg-[var(--surface-2)] p-1.5 text-[var(--label-2)]"
                            aria-label={isActive ? 'پنهان کردن کالا' : 'فعال‌سازی کالا'}
                            title={isActive ? 'پنهان کردن از فروشگاه' : 'نمایش در فروشگاه'}
                          >
                            <Icon name={isActive ? 'xmark' : 'checkCircle'} size={12} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setModal({ product })}
                            className="rounded-lg border border-[var(--border)] bg-[var(--surface-2)] p-1.5 text-[var(--label-2)]"
                            aria-label="ویرایش کالا"
                          >
                            <Icon name="pencil" size={12} />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteProduct(product)}
                            className="rounded-lg border border-[var(--border)] bg-[var(--surface-2)] p-1.5 text-[var(--label-3)]"
                            aria-label="حذف کالا"
                          >
                            <Icon name="trash" size={12} />
                          </button>
                        </div>
                      </div>
                    </div>

                    {quickEditId === product.id && (
                      <AdminShopProductQuickEdit
                        product={product}
                        quickStock={quickStock}
                        setQuickStock={setQuickStock}
                        quickPrice={quickPrice}
                        setQuickPrice={setQuickPrice}
                        quickSaving={quickSaving}
                        onSave={saveQuickEdit}
                        onCancel={cancelQuickEdit}
                      />
                    )}
                  </div>
                )
                })}
              </div>
            )}
          </div>
          <div className="text-[10px] font-bold text-[var(--label-3)]">
            {toPersianDigits(visibleProducts.length)} کالا از {toPersianDigits(products.length)}
          </div>
        </div>
      )}

      {!loading && tab === 'orders' && (
        <AdminShopOrdersPanel
          orders={orders}
          orderStatus={orderStatus}
          setOrderStatus={setOrderStatus}
          unpaidOnly={unpaidOnly}
          setUnpaidOnly={setUnpaidOnly}
          busy={busy}
          onConfirmOrder={confirmOrder}
          onOpenShipSheet={openShipSheet}
          onDeliverOrder={deliverOrder}
          onCancelOrder={cancelOrder}
          onOpenOrderDrawer={openOrderDrawer}
        />
      )}

      {!loading && tab === 'categories' && (
        <AdminShopTaxonomyPanel
          settings={settings}
          saving={settingsSaving}
          onSave={saveSettings}
        />
      )}

      {!loading && tab === 'coupons' && (
        <AdminShopCouponsPanel />
      )}

      {!loading && tab === 'settings' && (
        <AdminShopSettingsPanel
          settings={settings}
          saving={settingsSaving}
          onSave={saveSettings}
        />
      )}

      {modal && (
        <AdminProductModal
          product={modal.product || null}
          categories={categoryOptionsFor(settings)}
          tags={settings.tags || []}
          defaultShippingCost={settings.defaultShippingCost}
          defaultDeliveryDays={settings.defaultDeliveryDays}
          onClose={() => setModal(null)}
          onSuccess={() => {
            toast(modal.product ? 'تغییرات کالا ذخیره شد' : 'کالای جدید ثبت شد')
            load(true)
          }}
        />
      )}
    </div>
  )
}