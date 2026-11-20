import React, { useMemo, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits, formatJalaliNumeric } from '@shared/lib/i18n/persian-date.js'
import { fmtToman } from '@domains/shop/lib/format.js'
import { exportShopAnalyticsCsv } from '@domains/shop/index.js'
import { ORDER_STATUSES, orderStatusMeta } from '@domains/shop/lib/order-status.js'

const DAY_MS = 86400000

const TIME_RANGES = [
  { id: '7d', label: '۷ روز اخیر', days: 7 },
  { id: '30d', label: '۳۰ روز اخیر', days: 30 },
  { id: '90d', label: '۳ ماه اخیر', days: 90 },
  { id: 'all', label: 'کل دوره‌ها', days: 0 }
]

function MetricTile({ label, value, subtext, tint, icon, badge }) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3.5 shadow-2xs">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-bold text-[var(--label-3)]">{label}</span>
        {icon && (
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--surface-2)] text-[var(--label-2)]">
            <Icon name={icon} size={14} />
          </div>
        )}
      </div>
      <div className={`mt-1.5 text-[18px] font-black tracking-tight ${tint || 'text-[var(--label)]'}`}>
        {value}
      </div>
      <div className="mt-1 flex items-center justify-between text-[9.5px]">
        <span className="font-medium text-[var(--label-3)]">{subtext}</span>
        {badge && (
          <span className="rounded-md bg-purple-500/10 px-1.5 py-0.5 font-bold text-purple-600 dark:text-purple-400">
            {badge}
          </span>
        )}
      </div>
    </div>
  )
}

export default function AdminShopAnalyticsPanel({
  orders = [],
  products = [],
  settings = {},
  onFocusOrder
}) {
  const [rangeId, setRangeId] = useState('30d')
  const [hoveredDay, setHoveredDay] = useState(null)

  const activeRange = TIME_RANGES.find(r => r.id === rangeId) || TIME_RANGES[1]

  const analytics = useMemo(() => {
    const now = Date.now()
    const daysLimit = activeRange.days
    const cutoff = daysLimit > 0 ? now - daysLimit * DAY_MS : 0

    // Filter orders in range
    const inRange = orders.filter(o => {
      const t = new Date(o.createdAt || 0).getTime()
      return t >= cutoff
    })

    const delivered = inRange.filter(o => o.status === 'delivered')
    const cancelled = inRange.filter(o => o.status === 'cancelled')
    const inTransit = inRange.filter(o => ['confirmed', 'shipped'].includes(o.status))
    const pending = inRange.filter(o => o.status === 'pending')

    const grossRevenue = inRange
      .filter(o => o.status !== 'cancelled')
      .reduce((sum, o) => sum + (Number(o.total) || 0), 0)

    const deliveredRevenue = delivered.reduce((sum, o) => sum + (Number(o.total) || 0), 0)
    const totalDiscounts = inRange.reduce((sum, o) => sum + (Number(o.discountAmount) || 0), 0)
    const totalShipping = inRange.reduce((sum, o) => sum + (Number(o.shippingCost) || 0), 0)

    const validOrdersCount = inRange.filter(o => o.status !== 'cancelled').length || 1
    const aov = Math.round(grossRevenue / validOrdersCount)

    const commissionPct = Number(settings.commissionPct) || 10
    let coachDeliveredRevenue = 0
    let platformDeliveredRevenue = 0

    for (const order of delivered) {
      const orderTotal = Number(order.total) || 0
      if (order.seller?.type === 'platform') {
        platformDeliveredRevenue += orderTotal
      } else {
        coachDeliveredRevenue += orderTotal
      }
    }

    const platformCommissionFromCoaches = Math.round((coachDeliveredRevenue * commissionPct) / 100)
    const platformNetTotal = platformDeliveredRevenue + platformCommissionFromCoaches
    const coachNetTotal = Math.max(0, coachDeliveredRevenue - platformCommissionFromCoaches)

    // Daily Trend
    const chartDays = daysLimit > 0 ? daysLimit : 30
    const dayBuckets = []
    for (let i = chartDays - 1; i >= 0; i--) {
      const dayStart = new Date(now - i * DAY_MS)
      dayStart.setHours(0, 0, 0, 0)
      const dayEnd = new Date(now - i * DAY_MS)
      dayEnd.setHours(23, 59, 59, 999)

      const bucketOrders = inRange.filter(o => {
        const t = new Date(o.createdAt || 0).getTime()
        return t >= dayStart.getTime() && t <= dayEnd.getTime()
      })

      const dayRevenue = bucketOrders
        .filter(o => o.status !== 'cancelled')
        .reduce((sum, o) => sum + (Number(o.total) || 0), 0)

      dayBuckets.push({
        date: dayStart.toISOString(),
        label: formatJalaliNumeric(dayStart.toISOString()).slice(5),
        revenue: dayRevenue,
        orders: bucketOrders.length,
        deliveredCount: bucketOrders.filter(o => o.status === 'delivered').length
      })
    }

    const maxDayRevenue = Math.max(...dayBuckets.map(b => b.revenue), 1)

    // Product breakdown
    const productStats = new Map()
    let totalUnitsSold = 0

    for (const order of inRange) {
      if (order.status === 'cancelled') continue
      for (const item of order.items || []) {
        if (!item.productId) continue
        const pid = item.productId
        const qty = Number(item.qty) || 1
        const lineRevenue = Number(item.lineTotal) || (Number(item.unitPrice) * qty) || 0
        totalUnitsSold += qty

        if (!productStats.has(pid)) {
          productStats.set(pid, {
            id: pid,
            title: item.title || 'کالا',
            image: item.image || '',
            categoryLabel: item.categoryLabel || 'عمومی',
            qty: 0,
            revenue: 0
          })
        }
        const record = productStats.get(pid)
        record.qty += qty
        record.revenue += lineRevenue
      }
    }

    const topProducts = [...productStats.values()]
      .sort((a, b) => b.revenue - a.revenue)
      .map(p => ({
        ...p,
        pct: grossRevenue > 0 ? Math.round((p.revenue / grossRevenue) * 100) : 0
      }))

    // Category breakdown
    const catStats = new Map()
    for (const p of topProducts) {
      const cat = p.categoryLabel || 'سایر'
      if (!catStats.has(cat)) catStats.set(cat, { label: cat, revenue: 0, qty: 0 })
      const c = catStats.get(cat)
      c.revenue += p.revenue
      c.qty += p.qty
    }

    const categoryList = [...catStats.values()]
      .sort((a, b) => b.revenue - a.revenue)
      .map(c => ({
        ...c,
        pct: grossRevenue > 0 ? Math.round((c.revenue / grossRevenue) * 100) : 0
      }))

    // Vendor / Coach Breakdown
    const coachStats = new Map()
    for (const order of inRange) {
      if (order.seller?.type === 'platform') continue
      const cid = order.seller?.coachId || order.seller?.name || 'unknown'
      if (!coachStats.has(cid)) {
        coachStats.set(cid, {
          name: order.seller?.name || 'مربی',
          orders: 0,
          delivered: 0,
          revenue: 0,
          commission: 0,
          net: 0
        })
      }
      const c = coachStats.get(cid)
      c.orders += 1
      if (order.status === 'delivered') {
        const rev = Number(order.total) || 0
        c.delivered += 1
        c.revenue += rev
        c.commission += Math.round((rev * commissionPct) / 100)
        c.net += rev - Math.round((rev * commissionPct) / 100)
      }
    }

    const coachLeaderboard = [...coachStats.values()].sort((a, b) => b.revenue - a.revenue)

    // Geographic Breakdown (Provinces)
    const provinceStats = new Map()
    for (const order of inRange) {
      const prov = order.shipping?.province?.trim() || 'نامشخص'
      if (!provinceStats.has(prov)) provinceStats.set(prov, { province: prov, count: 0, revenue: 0 })
      const row = provinceStats.get(prov)
      row.count += 1
      if (order.status !== 'cancelled') row.revenue += Number(order.total) || 0
    }

    const topProvinces = [...provinceStats.values()]
      .sort((a, b) => b.count - a.count)
      .slice(0, 6)

    return {
      inRangeCount: inRange.length,
      grossRevenue,
      deliveredRevenue,
      totalDiscounts,
      totalShipping,
      aov,
      totalUnitsSold,
      fulfillmentRate: inRange.length > 0 ? Math.round((delivered.length / inRange.length) * 100) : 0,
      cancellationRate: inRange.length > 0 ? Math.round((cancelled.length / inRange.length) * 100) : 0,
      counts: {
        delivered: delivered.length,
        inTransit: inTransit.length,
        pending: pending.length,
        cancelled: cancelled.length
      },
      platformNetTotal,
      coachNetTotal,
      dayBuckets,
      maxDayRevenue,
      topProducts,
      categoryList,
      coachLeaderboard,
      topProvinces
    }
  }, [orders, activeRange, settings])

  const handleExportAnalytics = () => {
    exportShopAnalyticsCsv({
      topProducts: analytics.topProducts,
      categories: analytics.categoryList,
      coaches: analytics.coachLeaderboard
    }, `shop-analytics-${rangeId}.csv`)
  }

  return (
    <div className="space-y-4" dir="rtl">
      {/* Top Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3">
        <div className="flex items-center gap-1.5">
          <Icon name="chart" size={17} className="text-purple-600 dark:text-purple-400" />
          <span className="text-[13px] font-black text-[var(--label)]">تحلیل عملکرد و گزارشات فروشگاه</span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <div className="flex rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-0.5 text-[10.5px] font-bold">
            {TIME_RANGES.map(range => (
              <button
                key={range.id}
                type="button"
                onClick={() => setRangeId(range.id)}
                className={`rounded-lg px-2.5 py-1 transition ${
                  rangeId === range.id
                    ? 'bg-purple-600 text-white shadow-xs'
                    : 'text-[var(--label-2)] hover:text-[var(--label)]'
                }`}
              >
                {range.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleExportAnalytics}
            className="flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1.5 text-[10.5px] font-bold text-[var(--label)] shadow-2xs hover:bg-[var(--surface-3)]"
          >
            <Icon name="arrowDown" size={13} />
            <span>خروجی اکسل گزارش</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <MetricTile
          label="فروش ناخالص دوره"
          value={fmtToman(analytics.grossRevenue)}
          subtext={`${toPersianDigits(analytics.inRangeCount)} سفارش ثبت‌شده`}
          tint="text-purple-600 dark:text-purple-400"
          icon="activity"
        />
        <MetricTile
          label="فروش خالص تحویل‌شده"
          value={fmtToman(analytics.deliveredRevenue)}
          subtext={`${toPersianDigits(analytics.counts.delivered)} تحویل موفق`}
          tint="text-emerald-600 dark:text-emerald-400"
          icon="checkCircle"
          badge={`${toPersianDigits(analytics.fulfillmentRate)}٪ موفق`}
        />
        <MetricTile
          label="میانگین هر سفارش (AOV)"
          value={fmtToman(analytics.aov)}
          subtext={`${toPersianDigits(analytics.totalUnitsSold)} کالا فروخته‌شده`}
          tint="text-blue-600 dark:text-blue-400"
          icon="shoppingBag"
        />
        <MetricTile
          label="خالص سهم پلتفرم"
          value={fmtToman(analytics.platformNetTotal)}
          subtext="فروش مستقیم + کمیسیون"
          tint="text-amber-600 dark:text-amber-400"
          icon="creditCard"
        />
      </div>

      {/* Second KPI Strip */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3">
          <div className="text-[10px] font-bold text-[var(--label-3)]">تخفیف‌های کوپن اعمال‌شده</div>
          <div className="mt-1 text-[14px] font-black text-rose-600 dark:text-rose-400">
            {fmtToman(analytics.totalDiscounts)}
          </div>
        </div>
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3">
          <div className="text-[10px] font-bold text-[var(--label-3)]">مجموع هزینه ارسال جمع‌آوری‌شده</div>
          <div className="mt-1 text-[14px] font-black text-[var(--label)]">
            {fmtToman(analytics.totalShipping)}
          </div>
        </div>
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3">
          <div className="text-[10px] font-bold text-[var(--label-3)]">خالص درآمد مربیان</div>
          <div className="mt-1 text-[14px] font-black text-emerald-600 dark:text-emerald-400">
            {fmtToman(analytics.coachNetTotal)}
          </div>
        </div>
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3">
          <div className="text-[10px] font-bold text-[var(--label-3)]">نرخ لغو و استرداد سفارش</div>
          <div className="mt-1 text-[14px] font-black text-rose-600 dark:text-rose-400">
            {toPersianDigits(analytics.cancellationRate)}٪ ({toPersianDigits(analytics.counts.cancelled)})
          </div>
        </div>
      </div>

      {/* Daily Revenue Chart */}
      <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-2xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Icon name="barbell" size={15} className="text-purple-600" />
            <h4 className="text-[12.5px] font-black text-[var(--label)]">
              روند روزانه فروش و حجم سفارشات ({activeRange.label})
            </h4>
          </div>
          {hoveredDay && (
            <div className="text-[10.5px] font-bold text-purple-600 dark:text-purple-400" dir="ltr">
              {hoveredDay.label}: {fmtToman(hoveredDay.revenue)} ({toPersianDigits(hoveredDay.orders)} orders)
            </div>
          )}
        </div>

        {/* Bar Visualizer */}
        <div className="mt-4 flex h-32 items-end gap-1.5 overflow-x-auto pb-2" dir="ltr">
          {analytics.dayBuckets.map((day, idx) => {
            const heightPct = Math.max(6, Math.round((day.revenue / analytics.maxDayRevenue) * 100))
            const isHovered = hoveredDay === day
            return (
              <div
                key={idx}
                onMouseEnter={() => setHoveredDay(day)}
                onMouseLeave={() => setHoveredDay(null)}
                className="group relative flex flex-1 min-w-3 flex-col items-center h-full justify-end cursor-pointer"
              >
                <div
                  style={{ height: `${heightPct}%` }}
                  className={`w-full rounded-t-md transition-all ${
                    day.revenue > 0
                      ? isHovered
                        ? 'bg-purple-600'
                        : 'bg-purple-500/80 hover:bg-purple-600'
                      : 'bg-[var(--surface-2)]'
                  }`}
                />
                <span className="mt-1 text-[8px] font-mono text-[var(--label-3)]">
                  {idx % Math.ceil(analytics.dayBuckets.length / 10) === 0 ? day.label : ''}
                </span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Orders Pipeline Funnel */}
      <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-2xs">
        <h4 className="text-[12.5px] font-black text-[var(--label)]">قیف پردازش و وضعیت سفارش‌ها</h4>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <div className="rounded-2xl border border-amber-500/25 bg-amber-500/5 p-3 text-center">
            <div className="text-[16px] font-black text-amber-600 dark:text-amber-400">
              {toPersianDigits(analytics.counts.pending)}
            </div>
            <div className="mt-0.5 text-[10px] font-bold text-[var(--label-2)]">در انتظار تأیید</div>
          </div>
          <div className="rounded-2xl border border-sky-500/25 bg-sky-500/5 p-3 text-center">
            <div className="text-[16px] font-black text-sky-600 dark:text-sky-400">
              {toPersianDigits(analytics.counts.inTransit)}
            </div>
            <div className="mt-0.5 text-[10px] font-bold text-[var(--label-2)]">تأییدشده و در حال ارسال</div>
          </div>
          <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/5 p-3 text-center">
            <div className="text-[16px] font-black text-emerald-600 dark:text-emerald-400">
              {toPersianDigits(analytics.counts.delivered)}
            </div>
            <div className="mt-0.5 text-[10px] font-bold text-[var(--label-2)]">تحویل موفق به خریدار</div>
          </div>
          <div className="rounded-2xl border border-rose-500/25 bg-rose-500/5 p-3 text-center">
            <div className="text-[16px] font-black text-rose-600 dark:text-rose-400">
              {toPersianDigits(analytics.counts.cancelled)}
            </div>
            <div className="mt-0.5 text-[10px] font-bold text-[var(--label-2)]">لغو شده یا مرجوعی</div>
          </div>
        </div>
      </div>

      {/* Grid: Top Products & Categories */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Top Products (2 cols) */}
        <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-2xs lg:col-span-2">
          <h4 className="text-[12.5px] font-black text-[var(--label)]">پرفروش‌ترین کالاها در بازه انتخابی</h4>
          {analytics.topProducts.length === 0 ? (
            <div className="py-8 text-center text-[11px] text-[var(--label-3)]">سفارشی در این بازه ثبت نشده است.</div>
          ) : (
            <div className="mt-3 divide-y divide-[var(--border)]">
              {analytics.topProducts.slice(0, 5).map((product, idx) => (
                <div key={product.id} className="flex items-center gap-2.5 py-2.5">
                  <span className="w-5 text-center text-[11px] font-black text-[var(--label-3)]">
                    {toPersianDigits(idx + 1)}
                  </span>
                  <div className="h-10 w-10 shrink-0 overflow-hidden rounded-xl bg-[var(--surface-2)]">
                    {product.image ? (
                      <img src={product.image} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[var(--label-3)]">
                        <Icon name="tag" size={14} />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="line-clamp-1 text-[11.5px] font-black text-[var(--label)]">{product.title}</div>
                    <div className="mt-0.5 text-[9.5px] font-bold text-[var(--label-3)]">
                      {product.categoryLabel} • {toPersianDigits(product.qty)} عدد فروخته‌شده
                    </div>
                  </div>
                  <div className="text-end">
                    <div className="text-[12px] font-black text-emerald-600 dark:text-emerald-400">
                      {fmtToman(product.revenue)}
                    </div>
                    <div className="text-[9px] font-bold text-[var(--label-3)]">
                      {toPersianDigits(product.pct)}٪ از کل
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Category Share (1 col) */}
        <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-2xs">
          <h4 className="text-[12.5px] font-black text-[var(--label)]">سهم دسته‌بندی‌ها از فروش</h4>
          {analytics.categoryList.length === 0 ? (
            <div className="py-8 text-center text-[11px] text-[var(--label-3)]">داده‌ای موجود نیست.</div>
          ) : (
            <div className="mt-3 space-y-3">
              {analytics.categoryList.map(cat => (
                <div key={cat.label} className="space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-bold text-[var(--label)]">{cat.label}</span>
                    <span className="font-black text-purple-600 dark:text-purple-400">{fmtToman(cat.revenue)}</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--surface-2)]">
                    <div
                      style={{ width: `${cat.pct}%` }}
                      className="h-full rounded-full bg-purple-600"
                    />
                  </div>
                  <div className="flex justify-between text-[9px] text-[var(--label-3)]">
                    <span>{toPersianDigits(cat.qty)} عدد</span>
                    <span>{toPersianDigits(cat.pct)}٪ از کل</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Grid: Coaches Breakdown & Top Provinces */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Marketplace Coaches Ranking */}
        <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-2xs">
          <h4 className="text-[12.5px] font-black text-[var(--label)]">عملکرد مربیان و فروشندگان مارکت‌پلیس</h4>
          {analytics.coachLeaderboard.length === 0 ? (
            <div className="py-8 text-center text-[11px] text-[var(--label-3)]">فروشی توسط مربیان ثبت نشده است.</div>
          ) : (
            <div className="mt-3 divide-y divide-[var(--border)]">
              {analytics.coachLeaderboard.map((coach, idx) => (
                <div key={coach.name + idx} className="flex items-center justify-between py-2.5 text-[11px]">
                  <div>
                    <div className="font-black text-[var(--label)]">{coach.name}</div>
                    <div className="text-[9.5px] font-medium text-[var(--label-3)]">
                      {toPersianDigits(coach.orders)} سفارش ({toPersianDigits(coach.delivered)} تحویل‌شده)
                    </div>
                  </div>
                  <div className="text-end">
                    <div className="font-black text-emerald-600 dark:text-emerald-400">{fmtToman(coach.revenue)}</div>
                    <div className="text-[9px] font-bold text-purple-600 dark:text-purple-400">
                      کمیسیون: {fmtToman(coach.commission)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Geographic Distribution */}
        <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-2xs">
          <h4 className="text-[12.5px] font-black text-[var(--label)]">پرتراکنش‌ترین استان‌های مقصد</h4>
          {analytics.topProvinces.length === 0 ? (
            <div className="py-8 text-center text-[11px] text-[var(--label-3)]">آدرس سفارشی ثبت نشده است.</div>
          ) : (
            <div className="mt-3 divide-y divide-[var(--border)]">
              {analytics.topProvinces.map((p, idx) => (
                <div key={p.province} className="flex items-center justify-between py-2 text-[11px]">
                  <div className="flex items-center gap-2">
                    <span className="flex h-5 w-5 items-center justify-center rounded-md bg-[var(--surface-2)] text-[10px] font-bold text-[var(--label-3)]">
                      {toPersianDigits(idx + 1)}
                    </span>
                    <span className="font-bold text-[var(--label)]">{p.province}</span>
                  </div>
                  <div className="text-end">
                    <span className="rounded-md bg-purple-500/10 px-2 py-0.5 text-[10px] font-bold text-purple-700 dark:text-purple-300">
                      {toPersianDigits(p.count)} سفارش
                    </span>
                    <div className="mt-0.5 text-[9.5px] font-medium text-[var(--label-3)]">
                      {fmtToman(p.revenue)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
