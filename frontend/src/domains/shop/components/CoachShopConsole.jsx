import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '@shared/ui/Icon.jsx'
import { useUI } from '@store/ui/useUI.js'
import { confirmSheet } from '@app/sheets.jsx'
import { toPersianDigits, formatJalaliNumeric } from '@shared/lib/i18n/persian-date.js'
import { fmtToman, calcDiscount } from '../lib/format.js'
import {
  fetchCoachShopProducts,
  fetchCoachShopOrders,
  updateCoachOrderStatus,
  updateCoachProduct,
  deleteCoachProduct,
  fetchCoachShopSettings,
  updateCoachShopSettings
} from '../lib/shop-api.js'
import { ORDER_STATUSES, orderStatusMeta, paymentMeta, canCancelOrder } from '../lib/order-status.js'
import CoachProductModal from './CoachProductModal.jsx'
import CoachShopStats from './CoachShopStats.jsx'
import CoachShopSettingsSheet from './CoachShopSettingsSheet.jsx'
import CoachProductShareModal from './CoachProductShareModal.jsx'
import CoachOrderInvoiceSheet from './CoachOrderInvoiceSheet.jsx'

const PRODUCT_FILTERS = [
  { id: 'all', label: 'همه کالاها' },
  { id: 'active', label: 'فعال و موجود' },
  { id: 'low_stock', label: 'کسری موجودی' },
  { id: 'out', label: 'ناموجود' },
  { id: 'inactive', label: 'غیرفعال' }
]
import { StatCard, StatusChip, PaymentChip, OrderActions, ShipModal, OnboardingCard } from './CoachShopOrderWidgets.jsx'
import { OrderDetailDrawer } from './CoachShopOrderDrawer.jsx'

export default function CoachShopConsole({ coachId = '' }) {
  const toast = useUI(s => s.toast)

  const [tab, setTab] = useState('orders')
  const [products, setProducts] = useState([])
  const [taxonomy, setTaxonomy] = useState(null)
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const [orderStatus, setOrderStatus] = useState('all')
  const [orderSearch, setOrderSearch] = useState('')
  const [productFilter, setProductFilter] = useState('all')
  const [productSearch, setProductSearch] = useState('')

  const [modal, setModal] = useState(null)
  const [shipTarget, setShipTarget] = useState(null)
  const [detailId, setDetailId] = useState(null)
  const [showSettings, setShowSettings] = useState(false)
  const [shareProduct, setShareProduct] = useState(null)
  const [invoiceOrder, setInvoiceOrder] = useState(null)
  const initialized = useRef(false)

  const loadAll = useCallback(async (silent = false) => {
    if (!silent) {
      setLoading(true)
      setError('')
    }
    try {
      const [productsData, ordersData] = await Promise.all([
        fetchCoachShopProducts({ coachId }),
        fetchCoachShopOrders({ coachId })
      ])
      setProducts(productsData.products || [])
      setTaxonomy(productsData.taxonomy || null)
      setOrders(ordersData.orders || [])
      if (!initialized.current) {
        initialized.current = true
        if ((productsData.products || []).length === 0) setTab('products')
      }
    } catch (err) {
      if (!silent) setError(err?.message || 'بارگذاری اطلاعات فروشگاه ناموفق بود')
    } finally {
      if (!silent) setLoading(false)
    }
  }, [coachId])

  useEffect(() => { loadAll() }, [loadAll])

  const replaceOrder = useCallback(updated => {
    if (!updated?.id) return
    setOrders(prev => prev.map(o => (o.id === updated.id ? updated : o)))
  }, [])

  const changeStatus = useCallback(async (order, nextStatus, payload = {}, message = 'وضعیت سفارش به‌روزرسانی شد') => {
    setBusy(true)
    try {
      const updated = await updateCoachOrderStatus({ orderId: order.id, status: nextStatus, ...payload })
      replaceOrder(updated)
      toast?.(message)
      loadAll(true)
    } catch (err) {
      toast?.(err?.message || 'تغییر وضعیت ناموفق بود')
    } finally {
      setBusy(false)
    }
  }, [replaceOrder, toast, loadAll])

  const confirmOrder = order => {
    confirmSheet({
      title: 'تأیید سفارش',
      message: `سفارش #${order.number} تأیید شود و مشخصات حساب بانکی جهت واریز وجه و ارسال فیش به خریدار ابلاغ گردد؟`,
      confirmText: 'تأیید و ابلاغ پرداخت',
      onConfirm: () => changeStatus(order, 'awaiting_payment', {}, 'سفارش تأیید شد و به خریدار جهت واریز ابلاغ گردید')
    })
  }

  const verifyReceipt = order => {
    confirmSheet({
      title: `تأیید رسید پرداخت #${order.number}`,
      message: 'رسید پرداخت بررسی شد و مورد تأیید است؟ سفارش وارد مرحله پردازش و آماده‌سازی می‌شود.',
      confirmText: 'تأیید فیش و شروع پردازش',
      onConfirm: () => changeStatus(order, 'processing', {}, 'فیش واریزی تأیید شد و سفارش وارد مرحله پردازش شد')
    })
  }

  const rejectReceipt = (order, reason) => {
    changeStatus(order, 'awaiting_payment', { note: reason }, 'فیش پرداخت رد شد و وضعیت سفارش به در انتظار پرداخت برگشت')
  }

  const cancelOrder = order => {
    confirmSheet({
      title: 'لغو سفارش',
      message: `سفارش #${order.number} لغو شود؟ موجودی کالا به انبار برمی‌گردد.`,
      confirmText: 'لغو سفارش',
      danger: true,
      onConfirm: () => changeStatus(order, 'cancelled', { note: 'لغو توسط فروشنده' }, 'سفارش لغو شد')
    })
  }

  const deliverOrder = order => {
    changeStatus(order, 'delivered', {}, 'سفارش تحویل‌شده ثبت شد؛ پرداخت نیز تسویه شد')
  }

  const submitShip = async code => {
    if (!shipTarget) return
    await changeStatus(shipTarget, 'shipped', { trackingCode: code }, 'کد رهگیری ثبت شد و سفارش ارسال‌شده علامت خورد')
    setShipTarget(null)
  }

  const setPayment = (order, paymentStatus) => {
    if (paymentStatus === 'refunded') {
      confirmSheet({
        title: 'ثبت بازپرداخت',
        message: `مبلغ سفارش #${order.number} به خریدار بازپرداخت شد؟`,
        confirmText: 'ثبت بازپرداخت',
        danger: true,
        onConfirm: () => changeStatus(order, order.status, { paymentStatus }, 'بازپرداخت ثبت شد')
      })
      return
    }
    changeStatus(order, order.status, { paymentStatus }, 'پرداخت خریدار ثبت شد')
  }

  const saveNote = (order, note) => {
    changeStatus(order, order.status, { note }, 'یادداشت سفارش ذخیره شد')
  }

  const toggleProduct = async product => {
    setBusy(true)
    try {
      await updateCoachProduct({ id: product.id, active: !!product.deleted })
      toast?.(product.deleted ? 'کالا دوباره در فروشگاه نمایش داده می‌شود' : 'کالا از فروشگاه پنهان شد')
      loadAll(true)
    } catch (err) {
      toast?.(err?.message || 'تغییر وضعیت کالا ناموفق بود')
    } finally {
      setBusy(false)
    }
  }

  const removeProduct = product => {
    confirmSheet({
      title: 'حذف کالا',
      message: `«${product.title}» حذف شود؟ اگر سفارش در جریان داشته باشد، حذف انجام نمی‌شود.`,
      confirmText: 'حذف کالا',
      danger: true,
      onConfirm: async () => {
        try {
          await deleteCoachProduct(product.id)
          toast?.('کالا حذف شد')
          loadAll(true)
        } catch (err) {
          toast?.(err?.message || 'حذف کالا ناموفق بود')
        }
      }
    })
  }

  const stats = useMemo(() => {
    const open = orders.filter(o => ['pending', 'confirmed', 'shipped'].includes(o.status)).length
    const sales = orders.filter(o => o.status === 'delivered').reduce((sum, o) => sum + (Number(o.total) || 0), 0)
    const unpaid = orders.filter(o => o.payment?.status === 'unpaid' && o.status !== 'cancelled').length
    const active = products.filter(p => !p.deleted && p.isAvailable !== false).length
    return { open, sales, unpaid, active }
  }, [orders, products])

  const statusCounts = useMemo(() => {
    const counts = { all: orders.length }
    for (const o of orders) counts[o.status] = (counts[o.status] || 0) + 1
    return counts
  }, [orders])

  const visibleOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase()
    return orders
      .filter(o => orderStatus === 'all' || o.status === orderStatus)
      .filter(o => {
        if (!q) return true
        const haystack = [
          o.number,
          o.buyer?.name,
          o.buyer?.phone,
          o.trackingCode,
          ...(o.items || []).map(i => i.title)
        ].filter(Boolean).join(' ').toLowerCase()
        return haystack.includes(q)
      })
      .slice()
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
  }, [orders, orderStatus, orderSearch])

  const visibleProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase()
    return products
      .filter(p => {
        if (productFilter === 'active') return !p.deleted && p.isAvailable !== false && Number(p.stock) > 0
        if (productFilter === 'low_stock') return !p.deleted && p.isAvailable !== false && Number(p.stock) > 0 && Number(p.stock) <= 5
        if (productFilter === 'out') return !p.deleted && Number(p.stock) <= 0
        if (productFilter === 'inactive') return p.deleted || p.isAvailable === false
        return true
      })
      .filter(p => {
        if (!q) return true
        return [p.title, p.brand, p.categoryLabel].filter(Boolean).join(' ').toLowerCase().includes(q)
      })
  }, [products, productFilter, productSearch])

  const detailOrder = detailId ? orders.find(o => o.id === detailId) : null
  const hasProducts = products.length > 0

  return (
    <div className="space-y-3.5 text-start" dir="rtl">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <StatCard label="سفارش‌های باز" value={toPersianDigits(stats.open)} tint="text-amber-600 dark:text-amber-400" />
        <StatCard label="کالاهای فعال" value={toPersianDigits(stats.active)} tint="text-sky-600 dark:text-sky-400" />
        <StatCard label="فروش تحویل‌شده" value={fmtToman(stats.sales)} tint="text-emerald-600 dark:text-emerald-400" />
        <StatCard label="در انتظار پرداخت" value={toPersianDigits(stats.unpaid)} tint="text-rose-600 dark:text-rose-400" />
      </div>

      <div className="flex items-center gap-1.5">
        <div className="flex flex-1 rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] p-1 text-[11.5px] font-bold">
          <button
            type="button"
            onClick={() => setTab('orders')}
            className={`flex-1 rounded-xl py-2 transition-all ${tab === 'orders' ? 'bg-[var(--surface)] font-black text-[var(--label)] shadow-xs' : 'text-[var(--label-3)]'}`}
          >
            سفارش‌ها ({toPersianDigits(orders.length)})
          </button>
          <button
            type="button"
            onClick={() => setTab('products')}
            className={`flex-1 rounded-xl py-2 transition-all ${tab === 'products' ? 'bg-[var(--surface)] font-black text-[var(--label)] shadow-xs' : 'text-[var(--label-3)]'}`}
          >
            کالاهای من ({toPersianDigits(products.length)})
          </button>
          <button
            type="button"
            onClick={() => setTab('stats')}
            className={`flex-1 rounded-xl py-2 transition-all ${tab === 'stats' ? 'bg-[var(--surface)] font-black text-[var(--label)] shadow-xs' : 'text-[var(--label-3)]'}`}
          >
            آمار فروش
          </button>
        </div>
        <button
          type="button"
          onClick={() => setShowSettings(true)}
          title="تنظیمات ارسال و کدهای تخفیف"
          className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] text-[var(--label-2)] transition-colors hover:border-emerald-500 hover:text-emerald-600"
        >
          <Icon name="gear" size={16} />
        </button>
      </div>

      {error && (
        <div className="flex items-center justify-between rounded-xl border border-rose-500/20 bg-rose-500/10 p-3 text-[11.5px] font-bold text-rose-600 dark:text-rose-400">
          <span>{error}</span>
          <button type="button" onClick={() => loadAll()} className="rounded-lg bg-rose-600 px-2 py-1 text-[10px] font-black text-white">
            تلاش مجدد
          </button>
        </div>
      )}

      {loading && (
        <div className="space-y-3">
          {[1, 2, 3].map(n => <div key={n} className="h-28 animate-pulse rounded-3xl bg-[var(--surface-2)]" />)}
        </div>
      )}

      {!loading && tab === 'orders' && (
        <>
          <div className="relative">
            <input
              value={orderSearch}
              onChange={e => setOrderSearch(e.target.value)}
              placeholder="جستجوی شماره سفارش، نام یا تلفن خریدار، کد رهگیری…"
              className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] pe-9 ps-3 text-[11.5px] font-bold text-[var(--label)] outline-hidden placeholder:text-[var(--label-3)] focus:border-emerald-500"
            />
            <div className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-[var(--label-3)]">
              <Icon name="magnifier" size={15} />
            </div>
          </div>

          <div className="no-scrollbar -mx-1 flex items-center gap-1.5 overflow-x-auto px-1 pb-0.5">
            {ORDER_STATUSES.map(item => (
              <button
                key={item.id}
                type="button"
                onClick={() => setOrderStatus(item.id)}
                className={`shrink-0 whitespace-nowrap rounded-xl border px-3 py-1.5 text-[10.5px] font-bold transition-colors ${
                  orderStatus === item.id
                    ? 'border-emerald-600 bg-emerald-600 text-white'
                    : 'border-[var(--border)] bg-[var(--surface)] text-[var(--label-2)]'
                }`}
              >
                {item.label}
                {statusCounts[item.id] > 0 && (
                  <span className={`ms-1 rounded-full px-1.5 text-[9px] font-black ${orderStatus === item.id ? 'bg-white/20' : 'bg-[var(--surface-2)]'}`}>
                    {toPersianDigits(statusCounts[item.id])}
                  </span>
                )}
              </button>
            ))}
          </div>

          {visibleOrders.length === 0 ? (
            <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] py-12 text-center shadow-xs">
              <Icon name="package" size={36} className="mx-auto mb-2 text-[var(--label-3)]" />
              <h4 className="text-[13px] font-black text-[var(--label)]">
                {orders.length === 0 ? 'هنوز سفارشی ثبت نشده است' : 'سفارشی با این فیلتر یافت نشد'}
              </h4>
              <p className="mt-1 text-[11px] font-medium text-[var(--label-3)]">
                {orders.length === 0
                  ? 'پس از ثبت اولین کالا، سفارش‌های خریداران اینجا نمایش داده می‌شود.'
                  : 'فیلتر وضعیت یا عبارت جستجو را تغییر دهید.'}
              </p>
              {orders.length === 0 && (
                <button
                  type="button"
                  onClick={() => { setTab('products'); setModal({}) }}
                  className="mt-3 inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-2 text-[11px] font-black text-white"
                >
                  <Icon name="plus" size={13} />
                  ثبت کالا برای شروع فروش
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {visibleOrders.map(order => (
                <div key={order.id} className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-3.5 shadow-xs">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="text-[11.5px] font-black text-[var(--label)]" dir="ltr">#{order.number}</span>
                      <span className="truncate text-[9.5px] font-bold text-[var(--label-3)]">{formatJalaliNumeric(order.createdAt)}</span>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <PaymentChip order={order} />
                      <StatusChip status={order.status} />
                    </div>
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10.5px] font-bold text-[var(--label-2)]">
                    <span className="inline-flex items-center gap-1">
                      <Icon name="personCircle" size={12} className="text-[var(--label-3)]" />
                      {order.buyer?.name || 'خریدار'}
                      {order.buyer?.phone && <span dir="ltr" className="text-[var(--label)]">{order.buyer.phone}</span>}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Icon name="package" size={12} className="text-[var(--label-3)]" />
                      {(order.items || []).length > 1
                        ? `${toPersianDigits(order.items.length)} قلم · ${order.items[0]?.title || ''}`
                        : order.items?.[0]?.title || ''}
                    </span>
                  </div>

                  <div className="mt-2 flex items-center justify-between border-t border-[var(--border)] pt-2">
                    <span className="text-[12px] font-black text-emerald-600 dark:text-emerald-400">{fmtToman(order.total)}</span>
                    <div className="flex flex-wrap items-center justify-end gap-2">
                      <OrderActions
                        order={order}
                        compact
                        onConfirm={confirmOrder}
                        onVerifyReceipt={verifyReceipt}
                        onRejectReceipt={rejectReceipt}
                        onShip={o => setShipTarget(o)}
                        onDeliver={deliverOrder}
                        onCancel={cancelOrder}
                      />
                      <button
                        type="button"
                        onClick={() => setDetailId(order.id)}
                        className="inline-flex items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1.5 text-[10.5px] font-black text-[var(--label)]"
                      >
                        <Icon name="fileText" size={11} />
                        جزئیات
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {!loading && tab === 'products' && (
        <>
          {!hasProducts ? (
            <OnboardingCard onAdd={() => setModal({})} />
          ) : (
            <>
              <div className="flex items-center gap-1.5">
                <div className="relative flex-1">
                  <input
                    value={productSearch}
                    onChange={e => setProductSearch(e.target.value)}
                    placeholder="جستجوی نام کالا یا برند…"
                    className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] pe-9 ps-3 text-[11.5px] font-bold text-[var(--label)] outline-hidden placeholder:text-[var(--label-3)] focus:border-emerald-500"
                  />
                  <div className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-[var(--label-3)]">
                    <Icon name="magnifier" size={15} />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setModal({})}
                  className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-emerald-600 px-3 text-[11px] font-black text-white shadow-xs transition-transform active:scale-95"
                >
                  <Icon name="plus" size={14} />
                  <span>کالای جدید</span>
                </button>
              </div>

              <div className="no-scrollbar -mx-1 flex items-center gap-1.5 overflow-x-auto px-1 pb-0.5">
                {PRODUCT_FILTERS.map(item => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setProductFilter(item.id)}
                    className={`shrink-0 whitespace-nowrap rounded-xl border px-3 py-1.5 text-[10.5px] font-bold transition-colors ${
                      productFilter === item.id
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-[var(--border)] bg-[var(--surface)] text-[var(--label-2)]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              {visibleProducts.length === 0 ? (
                <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] py-10 text-center shadow-xs">
                  <Icon name="tag" size={32} className="mx-auto mb-2 text-[var(--label-3)]" />
                  <h4 className="text-[12.5px] font-black text-[var(--label)]">کالایی با این فیلتر نیست</h4>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {visibleProducts.map(product => {
                    const stock = Number(product.stock) || 0
                    const inactive = product.deleted || product.isAvailable === false
                    const discount = calcDiscount(product.originalPrice, product.price)
                    return (
                      <div key={product.id} className={`rounded-2xl border bg-[var(--surface)] p-3 shadow-2xs ${inactive ? 'border-[var(--border)] opacity-75' : 'border-[var(--border)]'}`}>
                        <div className="flex items-center gap-2.5">
                          <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-[var(--surface-2)]">
                            {product.image ? (
                              <img src={product.image} alt="" className="h-full w-full object-cover" />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-[var(--label-3)]">
                                <Icon name="package" size={18} />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <Link to={`/shop/${product.id}`} className="line-clamp-1 text-[12px] font-black text-[var(--label)] hover:text-emerald-600">
                              {product.title}
                            </Link>
                            <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[9px] font-bold">
                              <span className="whitespace-nowrap rounded-md bg-[var(--surface-2)] px-1.5 py-0.5 text-[var(--label-3)]">
                                {product.categoryLabel}
                              </span>
                              {product.deleted ? (
                                <span className="whitespace-nowrap rounded-md bg-[var(--surface-2)] px-1.5 py-0.5 text-[var(--label-3)]">پنهان از فروشگاه</span>
                              ) : product.isAvailable === false ? (
                                <span className="whitespace-nowrap rounded-md bg-[var(--surface-2)] px-1.5 py-0.5 text-[var(--label-3)]">توقف فروش</span>
                              ) : stock <= 0 ? (
                                <span className="whitespace-nowrap rounded-md bg-rose-500/10 px-1.5 py-0.5 text-rose-600 dark:text-rose-400">ناموجود</span>
                              ) : (
                                <>
                                  <span className={`whitespace-nowrap rounded-md px-1.5 py-0.5 ${stock <= 5 ? 'bg-amber-500/10 text-amber-700 dark:text-amber-300' : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'}`}>
                                    موجودی: {toPersianDigits(stock)}
                                  </span>
                                  {stock <= 5 && (
                                    <span className="whitespace-nowrap rounded-md bg-amber-500/10 px-1.5 py-0.5 font-black text-amber-600 dark:text-amber-400">
                                      کسری موجودی
                                    </span>
                                  )}
                                </>
                              )}
                              {Number(product.openOrders) > 0 && (
                                <span className="whitespace-nowrap rounded-md bg-sky-500/10 px-1.5 py-0.5 text-sky-700 dark:text-sky-300">
                                  {toPersianDigits(product.openOrders)} سفارش باز
                                </span>
                              )}
                              {Number(product.soldQty) > 0 && (
                                <span className="whitespace-nowrap text-[var(--label-3)]">
                                  فروش: {toPersianDigits(product.soldQty)} عدد
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="shrink-0 text-end">
                            {discount > 0 && (
                              <div className="text-[9px] font-bold text-[var(--label-3)] line-through">{fmtToman(product.originalPrice)}</div>
                            )}
                            <div className="text-[12.5px] font-black text-emerald-600 dark:text-emerald-400">{fmtToman(product.price)}</div>
                            <div className="mt-0.5 text-[8.5px] font-bold text-[var(--label-3)]">
                              {Number(product.shippingCost) > 0 ? `ارسال ${fmtToman(product.shippingCost)}` : 'ارسال رایگان'}
                            </div>
                          </div>
                        </div>

                        <div className="mt-2.5 flex items-center justify-between border-t border-[var(--border)] pt-2">
                          <span className="text-[9px] font-bold text-[var(--label-3)]">
                            {product.deliveryDays || '۱ تا ۳ روز کاری'}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => toggleProduct(product)}
                              className="inline-flex items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1 text-[10px] font-black text-[var(--label-2)] disabled:opacity-50"
                            >
                              <Icon name={product.deleted ? 'checkCircle' : 'xmark'} size={11} />
                              {product.deleted ? 'فعال‌سازی' : 'پنهان کردن'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setShareProduct(product)}
                              className="inline-flex items-center gap-1 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-1 text-[10px] font-black text-indigo-700 dark:text-indigo-300"
                            >
                              <Icon name="share" size={11} />
                              اشتراک
                            </button>
                            <button
                              type="button"
                              onClick={() => setModal({ product })}
                              className="inline-flex items-center gap-1 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-black text-emerald-700 dark:text-emerald-300"
                            >
                              <Icon name="pencil" size={11} />
                              ویرایش
                            </button>
                            <button
                              type="button"
                              onClick={() => removeProduct(product)}
                              aria-label={`حذف ${product.title}`}
                              className="inline-flex items-center justify-center rounded-xl border border-rose-500/25 bg-rose-500/5 p-1.5 text-rose-600 dark:text-rose-400"
                            >
                              <Icon name="trash" size={12} />
                            </button>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </>
          )}
        </>
      )}

      {!loading && tab === 'stats' && (
        <CoachShopStats orders={orders} products={products} />
      )}

      {modal && (
        <CoachProductModal
          product={modal.product || null}
          taxonomy={taxonomy}
          onClose={() => setModal(null)}
          onSuccess={() => {
            toast?.(modal.product ? 'تغییرات کالا ذخیره شد' : 'کالای جدید ثبت شد و در فروشگاه نمایش داده می‌شود')
            loadAll(true)
          }}
        />
      )}

      {shipTarget && (
        <ShipModal
          order={shipTarget}
          busy={busy}
          onClose={() => setShipTarget(null)}
          onSubmit={submitShip}
        />
      )}

      {detailOrder && (
        <OrderDetailDrawer
          order={detailOrder}
          busy={busy}
          onClose={() => setDetailId(null)}
          onConfirm={confirmOrder}
          onVerifyReceipt={verifyReceipt}
          onRejectReceipt={rejectReceipt}
          onShip={o => setShipTarget(o)}
          onDeliver={deliverOrder}
          onCancel={cancelOrder}
          onPayment={setPayment}
          onSaveNote={saveNote}
          onPrintInvoice={o => setInvoiceOrder(o)}
        />
      )}

      {showSettings && (
        <CoachShopSettingsSheet
          coachId={coachId}
          onClose={() => setShowSettings(false)}
        />
      )}

      {shareProduct && (
        <CoachProductShareModal
          product={shareProduct}
          coachId={coachId}
          onClose={() => setShareProduct(null)}
        />
      )}

      {invoiceOrder && (
        <CoachOrderInvoiceSheet
          order={invoiceOrder}
          onClose={() => setInvoiceOrder(null)}
        />
      )}
    </div>
  )
}
