import React, { useMemo, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits, formatJalaliNumeric } from '@shared/lib/i18n/persian-date.js'
import { fmtToman } from '@domains/shop/lib/format.js'
import {
  ORDER_STATUSES,
  orderStatusMeta,
  paymentMeta
} from '@domains/shop/lib/order-status.js'
import { exportOrdersCsv } from '@domains/shop/index.js'

const DAY_MS = 86400000
const OPEN_STATUSES = ['pending', 'confirmed', 'shipped']

const ORDER_SORTS = [
  { id: 'newest', label: 'جدیدترین' },
  { id: 'oldest', label: 'قدیمی‌ترین' },
  { id: 'amount', label: 'بیشترین مبلغ' }
]

const ORDER_DATE_FILTERS = [
  { id: 'all', label: 'همه تاریخ‌ها' },
  { id: 'today', label: 'امروز' },
  { id: 'week', label: '۷ روز گذشته' },
  { id: 'month', label: '۳۰ روز گذشته' }
]

function SelectPill({ value, onChange, options, ariaLabel }) {
  return (
    <select
      value={value}
      onChange={e => onChange(e.target.value)}
      aria-label={ariaLabel}
      className="h-9 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[11px] font-bold text-[var(--label)] outline-hidden focus:border-purple-500"
    >
      {options.map(opt => (
        <option key={opt.id} value={opt.id}>
          {opt.label}
        </option>
      ))}
    </select>
  )
}

export default function AdminShopOrdersPanel({
  orders,
  orderStatus,
  setOrderStatus,
  unpaidOnly,
  setUnpaidOnly,
  busy = false,
  onConfirmOrder,
  onOpenShipSheet,
  onDeliverOrder,
  onCancelOrder,
  onOpenOrderDrawer
}) {
  const [orderSearch, setOrderSearch] = useState('')
  const [orderSeller, setOrderSeller] = useState('all')
  const [orderSort, setOrderSort] = useState('newest')
  const [orderDateFilter, setOrderDateFilter] = useState('all')

  const orderStatusCounts = useMemo(() => {
    const counts = { all: orders.length }
    for (const order of orders) {
      counts[order.status] = (counts[order.status] || 0) + 1
    }
    return counts
  }, [orders])

  const visibleOrders = useMemo(() => {
    const query = orderSearch.trim().toLowerCase()
    let list = orders.filter(order => {
      if (orderStatus !== 'all' && order.status !== orderStatus) return false
      if (orderSeller === 'platform' && order.seller?.type !== 'platform') return false
      if (orderSeller === 'coach' && order.seller?.type === 'platform') return false
      if (unpaidOnly && (order.payment?.status === 'paid' || order.payment?.status === 'refunded' || order.status === 'cancelled')) return false
      if (orderDateFilter !== 'all') {
        const orderTime = new Date(order.createdAt || 0).getTime()
        const now = Date.now()
        if (orderDateFilter === 'today' && now - orderTime > DAY_MS) return false
        if (orderDateFilter === 'week' && now - orderTime > 7 * DAY_MS) return false
        if (orderDateFilter === 'month' && now - orderTime > 30 * DAY_MS) return false
      }
      if (query) {
        const haystack = [
          order.number,
          order.buyer?.name,
          order.buyer?.phone,
          order.trackingCode,
          order.seller?.name,
          ...(order.items || []).map(item => item.title)
        ].filter(Boolean).join(' ').toLowerCase()
        if (!haystack.includes(query)) return false
      }
      return true
    })
    if (orderSort === 'oldest') {
      list = [...list].sort((a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0))
    } else if (orderSort === 'amount') {
      list = [...list].sort((a, b) => (Number(b.total) || 0) - (Number(a.total) || 0))
    } else {
      list = [...list].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    }
    return list
  }, [orders, orderSearch, orderStatus, orderSeller, orderSort, orderDateFilter, unpaidOnly])

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center gap-1.5">
        <div className="relative min-w-40 flex-1">
          <span className="pointer-events-none absolute inset-y-0 start-2.5 flex items-center text-[var(--label-3)]">
            <Icon name="search" size={13} />
          </span>
          <input
            type="text"
            value={orderSearch}
            onChange={e => setOrderSearch(e.target.value)}
            placeholder="جستجوی شماره، خریدار، کد رهگیری…"
            className="h-9 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] ps-8 pe-3 text-[11px] font-bold text-[var(--label)] outline-hidden focus:border-purple-500"
          />
        </div>
        <SelectPill
          value={orderSeller}
          onChange={setOrderSeller}
          options={[
            { id: 'all', label: 'همه فروشندگان' },
            { id: 'platform', label: 'بیوپاد' },
            { id: 'coach', label: 'مربیان' }
          ]}
          ariaLabel="فیلتر فروشنده"
        />
        <SelectPill
          value={orderDateFilter}
          onChange={setOrderDateFilter}
          options={ORDER_DATE_FILTERS}
          ariaLabel="فیلتر بازه زمانی"
        />
        <SelectPill value={orderSort} onChange={setOrderSort} options={ORDER_SORTS} ariaLabel="مرتب‌سازی سفارش‌ها" />
        <button
          type="button"
          onClick={() => exportOrdersCsv(visibleOrders, `orders-${orderStatus}-${orderDateFilter}.csv`)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[10.5px] font-bold text-[var(--label-2)] shadow-2xs transition hover:bg-[var(--surface-2)]"
          title="خروجی فایل اکسل و CSV از سفارش‌ها"
        >
          <Icon name="arrowDown" size={13} />
          <span>خروجی اکسل</span>
        </button>
      </div>

      <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto">
        {ORDER_STATUSES.map(item => (
          <button
            key={item.id}
            type="button"
            onClick={() => setOrderStatus(item.id)}
            className={`shrink-0 rounded-xl border px-3 py-1.5 text-[10.5px] font-bold ${
              orderStatus === item.id
                ? 'border-purple-600 bg-purple-600 text-white'
                : 'border-[var(--border)] bg-[var(--surface)] text-[var(--label-2)]'
            }`}
          >
            {item.label} ({toPersianDigits(orderStatusCounts[item.id] || 0)})
          </button>
        ))}
        <button
          type="button"
          onClick={() => setUnpaidOnly(value => !value)}
          className={`shrink-0 rounded-xl border px-3 py-1.5 text-[10.5px] font-bold ${
            unpaidOnly
              ? 'border-rose-600 bg-rose-600 text-white'
              : 'border-[var(--border)] bg-[var(--surface)] text-[var(--label-2)]'
          }`}
        >
          پرداخت‌نشده
        </button>
      </div>

      {visibleOrders.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] py-12 text-center text-[11.5px] font-bold text-[var(--label-3)]">
          سفارشی با این فیلترها پیدا نشد
        </div>
      ) : (
        <div className="space-y-2.5">
          {visibleOrders.map(order => {
            const meta = orderStatusMeta(order.status)
            const payment = paymentMeta(order.payment?.status)
            return (
              <div key={order.id} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[12px] font-black text-[var(--label)]" dir="ltr">#{order.number}</span>
                    <span className="text-[9.5px] font-bold text-[var(--label-3)]">{formatJalaliNumeric(order.createdAt)}</span>
                    <span className={`rounded-md px-1.5 py-0.5 text-[9.5px] font-black ${meta.chip}`}>{meta.label}</span>
                    <span className={`rounded-md px-1.5 py-0.5 text-[9.5px] font-black ${payment.chip}`}>{payment.label}</span>
                  </div>
                  <div className="text-[12px] font-black text-emerald-600 dark:text-emerald-400">{fmtToman(order.total)}</div>
                </div>

                <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] font-bold text-[var(--label-2)]">
                  <span>خریدار: {order.buyer?.name}</span>
                  {order.buyer?.phone && <span dir="ltr">{order.buyer.phone}</span>}
                  <span className={order.seller?.type === 'platform' ? 'text-blue-600 dark:text-blue-400' : 'text-emerald-600 dark:text-emerald-400'}>
                    فروشنده: {order.seller?.type === 'platform' ? 'بیوپاد' : order.seller?.name}
                  </span>
                  <span className="text-[var(--label-3)]">
                    {order.shipping?.province}، {order.shipping?.city}
                  </span>
                </div>

                <div className="mt-1.5 text-[10.5px] font-bold text-[var(--label-2)]">
                  {(order.items || []).map(item => `${item.title} ×${toPersianDigits(item.qty)}`).join(' • ')}
                </div>

                <div className="mt-2 flex flex-wrap justify-end gap-1.5">
                  {order.status === 'pending' && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => onConfirmOrder(order)}
                      className="rounded-lg bg-emerald-600 px-2.5 py-1 text-[10px] font-black text-white disabled:opacity-50"
                    >
                      تأیید سفارش
                    </button>
                  )}
                  {order.status === 'confirmed' && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => onOpenShipSheet(order)}
                      className="rounded-lg bg-emerald-600 px-2.5 py-1 text-[10px] font-black text-white disabled:opacity-50"
                    >
                      ثبت ارسال
                    </button>
                  )}
                  {order.status === 'shipped' && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => onDeliverOrder(order)}
                      className="rounded-lg bg-emerald-600 px-2.5 py-1 text-[10px] font-black text-white disabled:opacity-50"
                    >
                      تحویل شد
                    </button>
                  )}
                  {OPEN_STATUSES.includes(order.status) && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => onCancelOrder(order)}
                      className="rounded-lg border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1 text-[10px] font-black text-[var(--label-2)] disabled:opacity-50"
                    >
                      لغو
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onOpenOrderDrawer(order)}
                    className="rounded-lg bg-purple-600/10 px-2.5 py-1 text-[10px] font-black text-purple-700 dark:text-purple-300"
                  >
                    جزئیات
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <div className="text-[10px] font-bold text-[var(--label-3)]">
        {toPersianDigits(visibleOrders.length)} سفارش از {toPersianDigits(orders.length)}
      </div>
    </div>
  )
}
