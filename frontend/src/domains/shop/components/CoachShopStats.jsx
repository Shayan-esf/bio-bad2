import React, { useMemo } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits, formatJalaliNumeric } from '@shared/lib/i18n/persian-date.js'
import { fmtToman } from '../lib/format.js'

const DAY_MS = 86400000
const OPEN_STATUSES = ['pending', 'confirmed', 'shipped']

const sum = list => list.reduce((total, order) => total + (Number(order.total) || 0), 0)

function KpiCard({ label, value, tint = 'text-[var(--label)]', hint }) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3 shadow-2xs">
      <div className={`text-[15px] font-black ${tint}`}>{value}</div>
      <div className="mt-0.5 text-[9.5px] font-bold text-[var(--label-3)]">{label}</div>
      {hint && <div className="mt-0.5 text-[9px] font-medium text-[var(--label-3)]">{hint}</div>}
    </div>
  )
}

// Selling analytics for a single coach: delivered revenue, the 14-day order trend and which
// products actually move. Derived entirely from the coach's own orders/products.
export default function CoachShopStats({ orders = [], products = [] }) {
  const analytics = useMemo(() => {
    const delivered = orders.filter(order => order.status === 'delivered')
    const open = orders.filter(order => OPEN_STATUSES.includes(order.status))
    const revenue = sum(delivered)
    const avgOrder = delivered.length ? Math.round(revenue / delivered.length) : 0
    const conversion = orders.length ? Math.round((delivered.length / orders.length) * 100) : 0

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

    const ranked = [...products].sort((a, b) => (Number(b.soldQty) || 0) - (Number(a.soldQty) || 0))

    return {
      revenue,
      deliveredCount: delivered.length,
      openValue: sum(open),
      openCount: open.length,
      avgOrder,
      conversion,
      trend,
      trendMax,
      topProducts,
      ranked
    }
  }, [orders, products])

  const maxSold = Math.max(1, ...analytics.ranked.map(p => Number(p.soldQty) || 0))

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <KpiCard
          label="درآمد تحویلشده"
          value={fmtToman(analytics.revenue)}
          tint="text-emerald-600 dark:text-emerald-400"
          hint={`${toPersianDigits(analytics.deliveredCount)} سفارش تحویلشده`}
        />
        <KpiCard
          label="فروش در جریان"
          value={fmtToman(analytics.openValue)}
          tint="text-amber-600 dark:text-amber-400"
          hint={`${toPersianDigits(analytics.openCount)} سفارش باز`}
        />
        <KpiCard
          label="میانگین سبد خرید"
          value={fmtToman(analytics.avgOrder)}
        />
        <KpiCard
          label="نرخ تحویل"
          value={`${toPersianDigits(analytics.conversion)}٪`}
          tint="text-sky-600 dark:text-sky-400"
        />
      </div>

      <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-3.5 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-[12px] font-black text-[var(--label)]">
            <Icon name="chart" size={13} />
            <span>روند سفارشها در ۱۴ روز اخیر</span>
          </div>
          <span className="text-[9px] font-bold text-[var(--label-3)]">مجموع مبلغ سفارشهای ثبتشده</span>
        </div>
        <div className="mt-3 flex h-24 items-end gap-1" dir="ltr">
          {analytics.trend.map(day => {
            const pct = Math.round((day.revenue / analytics.trendMax) * 100)
            return (
              <div
                key={day.date.getTime()}
                className="flex h-full flex-1 items-end"
                title={`${formatJalaliNumeric(day.date)} · ${toPersianDigits(day.count)} سفارش · ${fmtToman(day.revenue)}`}
              >
                <div
                  className="w-full rounded-t-md bg-emerald-500/70"
                  style={{ height: `${day.revenue > 0 ? Math.max(pct, 5) : 0}%` }}
                />
              </div>
            )
          })}
        </div>
      </div>

      {analytics.topProducts.length > 0 && (
        <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-3.5 shadow-xs">
          <div className="flex items-center gap-1.5 text-[12px] font-black text-[var(--label)]">
            <Icon name="trophy" size={13} />
            <span>پرفروشترین کالاها</span>
          </div>
          <div className="mt-2 divide-y divide-[var(--border)]">
            {analytics.topProducts.map((row, index) => (
              <div key={row.id} className="flex items-center gap-2.5 py-2">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-[10px] font-black text-emerald-600 dark:text-emerald-400">
                  {toPersianDigits(index + 1)}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="line-clamp-1 text-[11.5px] font-black text-[var(--label)]">{row.title}</div>
                  <div className="mt-0.5 text-[9.5px] font-bold text-[var(--label-3)]">{toPersianDigits(row.qty)} عدد فروختهشده</div>
                </div>
                <div className="text-[11.5px] font-black text-emerald-600 dark:text-emerald-400">{fmtToman(row.revenue)}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {analytics.ranked.length > 0 && (
        <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-3.5 shadow-xs">
          <div className="flex items-center gap-1.5 text-[12px] font-black text-[var(--label)]">
            <Icon name="chartLine" size={13} />
            <span>عملکرد کالاها</span>
          </div>
          <div className="mt-2.5 space-y-2.5">
            {analytics.ranked.slice(0, 8).map(product => {
              const sold = Number(product.soldQty) || 0
              const pct = Math.round((sold / maxSold) * 100)
              return (
                <div key={product.id}>
                  <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                    <span className="line-clamp-1 text-[var(--label)]">{product.title}</span>
                    <span className="shrink-0 text-[var(--label-2)]">
                      {toPersianDigits(sold)} فروش
                      {Number(product.openOrders) > 0 && (
                        <span className="ms-1.5 text-[9px] font-black text-sky-700 dark:text-sky-300">
                          ({toPersianDigits(product.openOrders)} باز)
                        </span>
                      )}
                    </span>
                  </div>
                  <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-2)]">
                    <div className="h-full rounded-full bg-emerald-500" style={{ width: `${sold > 0 ? Math.max(pct, 4) : 0}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {orders.length === 0 && (
        <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] py-12 text-center shadow-xs">
          <Icon name="chart" size={34} className="mx-auto mb-2 text-[var(--label-3)]" />
          <h4 className="text-[13px] font-black text-[var(--label)]">هنوز آماری برای نمایش نیست</h4>
          <p className="mt-1 text-[11px] font-medium text-[var(--label-3)]">پس از ثبت اولین سفارش، آمار فروش شما اینجا نمایش داده میشود.</p>
        </div>
      )}
    </div>
  )
}
