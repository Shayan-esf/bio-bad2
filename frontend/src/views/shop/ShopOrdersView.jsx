import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import PageHeader from '@shared/ui/PageHeader.jsx'
import Icon from '@shared/ui/Icon.jsx'
import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'
import { useUI } from '@store/ui/useUI.js'
import { confirmSheet } from '@app/sheets.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fetchShopOrders, cancelShopOrder, uploadOrderReceipt } from '@domains/shop/lib/shop-api.js'
import { ORDER_STATUSES } from '@domains/shop/lib/order-status.js'
import { InvoiceSheet } from '@domains/shop/index.js'
import OrderCard from './OrderCard.jsx'

export default function ShopOrdersView() {
  const nav = useNavigate()
  const toast = useUI(s => s.toast)
  const [status, setStatus] = useState('all')
  const [orders, setOrders] = useState([])
  const [stats, setStats] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [zoomImage, setZoomImage] = useState(null)
  const [invoiceOrder, setInvoiceOrder] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await fetchShopOrders({ status })
      setOrders(data.orders || [])
      setStats(data.stats || {})
    } catch (err) {
      setError(err?.message || 'بارگذاری سفارش‌ها ناموفق بود')
    } finally {
      setLoading(false)
    }
  }, [status])

  useEffect(() => { load() }, [load])

  const totals = useMemo(() => ({
    total: Number(stats.total ?? stats.all ?? orders.length) || 0,
    pending: Number(stats.pending) || 0,
    shipped: Number(stats.shipped) || 0,
    delivered: Number(stats.delivered) || 0
  }), [stats, orders.length])

  const handleCancel = order => {
    confirmSheet({
      title: 'لغو سفارش',
      message: `سفارش #${order.number} لغو شود؟ این کار قابل بازگشت نیست.`,
      confirmText: 'لغو سفارش',
      danger: true,
      onConfirm: async () => {
        try {
          await cancelShopOrder(order.id, 'لغو توسط خریدار')
          toast?.('سفارش لغو شد')
          load()
        } catch (err) {
          toast?.(err?.message || 'لغو سفارش ناموفق بود')
        }
      }
    })
  }

  const handleUploadReceipt = async (orderId, payload) => {
    await uploadOrderReceipt({ orderId, ...payload })
    load()
  }

  return (
    <div className="narrow pb-24 text-start" dir="rtl">
      <PageHeader
        title="سفارش‌های من"
        subtitle="پیگیری وضعیت سفارش‌های فروشگاه"
        icon="shopOrder"
        iconColor="blue"
        backTo="/shop"
      />

      <div className="px-4">
        <div className="mb-3 grid grid-cols-3 gap-2">
          {[
            { key: 'pending', label: 'در انتظار تأیید', value: totals.pending, tint: 'text-amber-600 dark:text-amber-400' },
            { key: 'shipped', label: 'در راه', value: totals.shipped, tint: 'text-indigo-600 dark:text-indigo-400' },
            { key: 'delivered', label: 'تحویل شده', value: totals.delivered, tint: 'text-emerald-600 dark:text-emerald-400' }
          ].map(item => (
            <div key={item.key} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-2.5 text-center shadow-2xs">
              <div className={`text-[16px] font-black ${item.tint}`}>{toPersianDigits(item.value)}</div>
              <div className="mt-0.5 text-[9.5px] font-bold text-[var(--label-3)]">{item.label}</div>
            </div>
          ))}
        </div>

        <div className="no-scrollbar -mx-4 mb-3 flex items-center gap-1.5 overflow-x-auto px-4">
          {ORDER_STATUSES.map(item => {
            const active = status === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setStatus(item.id)}
                className={`shrink-0 rounded-xl border px-3 py-1.5 text-[11px] font-bold transition-all ${
                  active
                    ? 'border-emerald-600 bg-emerald-600 text-white shadow-xs'
                    : 'border-[var(--border)] bg-[var(--surface)] text-[var(--label-2)]'
                }`}
              >
                {item.label}
              </button>
            )
          })}
        </div>

        {error && (
          <div className="mb-3 flex items-center justify-between rounded-xl border border-rose-500/20 bg-rose-500/10 p-3 text-[11.5px] font-bold text-rose-600 dark:text-rose-400">
            <span>{error}</span>
            <button
              type="button"
              onClick={load}
              className="rounded-lg bg-rose-600 px-2 py-1 text-[10px] font-black text-white"
            >
              تلاش مجدد
            </button>
          </div>
        )}

        {loading && (
          <div className="space-y-3">
            {[1, 2].map(n => (
              <div key={n} className="h-40 animate-pulse rounded-3xl bg-[var(--surface-2)]" />
            ))}
          </div>
        )}

        {!loading && !error && orders.length === 0 && (
          <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] py-14 text-center shadow-xs">
            <IllustratedIcon name="shopOrder" size={66} className="mx-auto mb-2 text-[var(--label-3)]" />
            <h4 className="text-[13px] font-black text-[var(--label)]">هنوز سفارشی ثبت نکرده‌اید</h4>
            <p className="mt-1 text-[11px] font-medium text-[var(--label-3)]">
              کالای مورد نظرتان را از فروشگاه انتخاب کنید.
            </p>
            <button
              type="button"
              onClick={() => nav('/shop')}
              className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-[11.5px] font-black text-white shadow-xs"
            >
              <IllustratedIcon name="shopStore" size={22} />
              <span>رفتن به فروشگاه</span>
            </button>
          </div>
        )}

        {!loading && orders.length > 0 && (
          <div className="space-y-3">
            {orders.map(order => (
              <OrderCard
                key={order.id}
                order={order}
                onCancel={handleCancel}
                onUploadReceipt={handleUploadReceipt}
                onZoomImage={setZoomImage}
                onViewInvoice={setInvoiceOrder}
                toast={toast}
              />
            ))}
          </div>
        )}
      </div>

      {invoiceOrder && (
        <InvoiceSheet
          order={invoiceOrder}
          onClose={() => setInvoiceOrder(null)}
        />
      )}

      {zoomImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setZoomImage(null)}
        >
          <div className="relative max-h-[90vh] max-w-[90vw] overflow-hidden rounded-2xl bg-black">
            <button
              type="button"
              onClick={() => setZoomImage(null)}
              className="absolute start-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
            >
              <Icon name="xmark" size={18} />
            </button>
            <img src={zoomImage} alt="رسید کامل" className="max-h-[90vh] max-w-[90vw] object-contain" />
          </div>
        </div>
      )}
    </div>
  )
}
