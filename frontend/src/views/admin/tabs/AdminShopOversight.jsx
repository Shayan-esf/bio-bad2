import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits, formatJalaliNumeric } from '@shared/lib/i18n/persian-date.js'
import { fmtToman } from '@domains/shop/lib/format.js'
import { ORDER_STATUSES, orderStatusMeta } from '@domains/shop/lib/order-status.js'

const STATUS_BAR_COLORS = {
  pending: 'bg-amber-500',
  confirmed: 'bg-sky-500',
  shipped: 'bg-indigo-500',
  delivered: 'bg-emerald-500',
  cancelled: 'bg-[var(--label-3)]'
}

function KpiCard({ label, value, tint, hint }) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3 shadow-2xs">
      <div className={`text-[16px] font-black ${tint || 'text-[var(--label)]'}`}>{value}</div>
      <div className="mt-0.5 text-[10px] font-bold text-[var(--label-3)]">{label}</div>
      {hint && <div className="mt-0.5 text-[9px] font-medium text-[var(--label-3)]">{hint}</div>}
    </div>
  )
}

export default function AdminShopOversight({
  oversight,
  orders,
  products,
  attentionCount,
  totalOrders,
  onOpenStatusFilter,
  onFocusOrder,
  onShowProducts
}) {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        <KpiCard
          label="درآمد تحویل‌شده"
          value={fmtToman(oversight.revenue)}
          tint="text-emerald-600 dark:text-emerald-400"
          hint={`${toPersianDigits(oversight.statusCounts.delivered || 0)} سفارش تحویل‌شده`}
        />
        <KpiCard
          label="ارزش سفارش‌های باز"
          value={fmtToman(oversight.openValue)}
          tint="text-amber-600 dark:text-amber-400"
          hint={`${toPersianDigits(oversight.openCount)} سفارش در جریان`}
        />
        <KpiCard
          label="در انتظار پرداخت"
          value={fmtToman(oversight.unpaidValue)}
          tint="text-rose-600 dark:text-rose-400"
          hint={`${toPersianDigits(oversight.unpaidCount)} سفارش پرداخت‌نشده`}
        />
        <KpiCard
          label="کل سفارش‌ها"
          value={toPersianDigits(orders.length)}
        />
        <KpiCard
          label="کالاهای فعال"
          value={`${toPersianDigits(oversight.activeProducts.length)} / ${toPersianDigits(products.length)}`}
          tint="text-sky-600 dark:text-sky-400"
        />
        <KpiCard
          label="نیازمند رسیدگی"
          value={toPersianDigits(attentionCount)}
          tint={attentionCount ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'}
          hint="سفارش کهنه، کالای ناموجود یا بدون فروشنده"
        />
      </div>

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3.5">
        <div className="text-[12px] font-black text-[var(--label)]">توزیع وضعیت سفارش‌ها</div>
        <div className="mt-2.5 flex h-3 w-full overflow-hidden rounded-full bg-[var(--surface-2)]" dir="ltr">
          {ORDER_STATUSES.filter(status => status.id !== 'all').map(status => {
            const count = oversight.statusCounts[status.id] || 0
            if (!count) return null
            return (
              <div
                key={status.id}
                className={STATUS_BAR_COLORS[status.id]}
                style={{ width: `${(count / totalOrders) * 100}%` }}
                title={`${status.label}: ${count}`}
              />
            )
          })}
        </div>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {ORDER_STATUSES.filter(status => status.id !== 'all').map(status => (
            <button
              key={status.id}
              type="button"
              onClick={() => onOpenStatusFilter(status.id)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-2)] px-2 py-1 text-[10px] font-bold text-[var(--label-2)]"
            >
              <span className={`h-2 w-2 rounded-full ${STATUS_BAR_COLORS[status.id]}`} />
              <span>{status.label}</span>
              <span className="font-black text-[var(--label)]">{toPersianDigits(oversight.statusCounts[status.id] || 0)}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3.5">
        <div className="text-[12px] font-black text-[var(--label)]">سهم فروشندگان از درآمد تحویل‌شده</div>
        <div className="mt-2.5 space-y-2.5">
          {[
            {
              name: 'بیوپاد (فروش مستقیم)',
              icon: 'shield',
              tint: 'text-blue-600 dark:text-blue-400',
              bar: 'bg-blue-500',
              revenue: oversight.platformRevenue,
              count: oversight.platformCount
            },
            {
              name: 'مربیان',
              icon: 'personCircle',
              tint: 'text-emerald-600 dark:text-emerald-400',
              bar: 'bg-emerald-500',
              revenue: oversight.coachRevenue,
              count: oversight.coachCount
            }
          ].map(row => {
            const total = oversight.revenue || 1
            const pct = Math.round((row.revenue / total) * 100)
            return (
              <div key={row.name}>
                <div className="flex items-center justify-between text-[11px] font-bold">
                  <span className={`inline-flex items-center gap-1.5 ${row.tint}`}>
                    <Icon name={row.icon} size={13} />
                    <span>{row.name}</span>
                    <span className="text-[9.5px] font-medium text-[var(--label-3)]">({toPersianDigits(row.count)} سفارش)</span>
                  </span>
                  <span className="font-black text-[var(--label)]">{fmtToman(row.revenue)}</span>
                </div>
                <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-2)]">
                  <div className={`h-full rounded-full ${row.bar}`} style={{ width: `${pct}%` }} />
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {oversight.coachRevenue > 0 && (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3.5">
          <div className="flex items-center gap-1.5 text-[12px] font-black text-[var(--label)]">
            <Icon name="creditCard" size={13} />
            <span>کمیسیون بیوپاد از فروش مربیان</span>
          </div>
          <div className="mt-2.5 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-[var(--surface-2)] p-2">
              <div className="text-[12.5px] font-black text-[var(--label)]">{fmtToman(oversight.coachRevenue)}</div>
              <div className="mt-0.5 text-[9px] font-bold text-[var(--label-3)]">فروش تحویلشده مربیان</div>
            </div>
            <div className="rounded-xl bg-purple-500/10 p-2">
              <div className="text-[12.5px] font-black text-purple-700 dark:text-purple-300">{fmtToman(oversight.coachCommission)}</div>
              <div className="mt-0.5 text-[9px] font-bold text-[var(--label-3)]">کمیسیون ({toPersianDigits(oversight.commissionPct)}٪)</div>
            </div>
            <div className="rounded-xl bg-emerald-500/10 p-2">
              <div className="text-[12.5px] font-black text-emerald-600 dark:text-emerald-400">{fmtToman(oversight.coachNet)}</div>
              <div className="mt-0.5 text-[9px] font-bold text-[var(--label-3)]">خالص پرداختی به مربیان</div>
            </div>
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-[12px] font-black text-[var(--label)]">
            <Icon name="chart" size={13} />
            <span>روند سفارشها در ۱۴ روز اخیر</span>
          </div>
          <span className="text-[9px] font-bold text-[var(--label-3)]">مجموع مبلغ سفارشهای ثبتشده</span>
        </div>
        <div className="mt-3 flex h-24 items-end gap-1" dir="ltr">
          {oversight.trend.map(day => {
            const pct = Math.round((day.revenue / oversight.trendMax) * 100)
            return (
              <div
                key={day.date.getTime()}
                className="flex h-full flex-1 items-end"
                title={`${formatJalaliNumeric(day.date)} · ${toPersianDigits(day.count)} سفارش · ${fmtToman(day.revenue)}`}
              >
                <div
                  className="w-full rounded-t-md bg-purple-500/70"
                  style={{ height: `${day.revenue > 0 ? Math.max(pct, 5) : 0}%` }}
                />
              </div>
            )
          })}
        </div>
      </div>

      {oversight.topProducts.length > 0 && (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3.5">
          <div className="flex items-center gap-1.5 text-[12px] font-black text-[var(--label)]">
            <Icon name="trophy" size={13} />
            <span>پرفروشترین کالاها (تحویلشده)</span>
          </div>
          <div className="mt-2 divide-y divide-[var(--border)]">
            {oversight.topProducts.map((row, index) => (
              <div key={row.id} className="flex items-center gap-2.5 py-2">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-purple-500/10 text-[10px] font-black text-purple-700 dark:text-purple-300">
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

      {oversight.coachRows.length > 0 && (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3.5">
          <div className="text-[12px] font-black text-[var(--label)]">عملکرد فروش مربیان</div>
          <div className="mt-2 divide-y divide-[var(--border)]">
            {oversight.coachRows.map(row => (
              <div key={row.name} className="flex items-center gap-2.5 py-2">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-[11px] font-black text-emerald-600 dark:text-emerald-400">
                  {String(row.name || 'م').trim().charAt(0)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="line-clamp-1 text-[11.5px] font-black text-[var(--label)]">{row.name}</div>
                  <div className="mt-0.5 text-[9.5px] font-bold text-[var(--label-3)]">
                    {toPersianDigits(row.orders)} سفارش · {toPersianDigits(row.delivered)} تحویل‌شده · {toPersianDigits(row.open)} باز
                  </div>
                </div>
                <div className="text-[11.5px] font-black text-emerald-600 dark:text-emerald-400">{fmtToman(row.revenue)}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid gap-3 lg:grid-cols-2">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3.5">
          <div className="flex items-center gap-1.5 text-[12px] font-black text-[var(--label)]">
            <Icon name="clock" size={13} />
            <span>سفارش‌های بازِ کهنه (۳ روز و بیشتر)</span>
          </div>
          {oversight.aging.length === 0 ? (
            <div className="mt-2 py-4 text-center text-[10.5px] font-bold text-[var(--label-3)]">
              همه سفارش‌های باز به‌موقع در جریان هستند
            </div>
          ) : (
            <div className="mt-2 divide-y divide-[var(--border)]">
              {oversight.aging.map(({ order, days }) => (
                <button
                  key={order.id}
                  type="button"
                  onClick={() => onFocusOrder(order)}
                  className="flex w-full items-center justify-between gap-2 py-2 text-start"
                >
                  <div className="min-w-0">
                    <div className="text-[11px] font-black text-[var(--label)]" dir="ltr">#{order.number}</div>
                    <div className="mt-0.5 line-clamp-1 text-[9.5px] font-bold text-[var(--label-3)]">
                      {order.buyer?.name} · {orderStatusMeta(order.status).label}
                    </div>
                  </div>
                  <span className="shrink-0 rounded-lg bg-amber-500/10 px-2 py-1 text-[9.5px] font-black text-amber-700 dark:text-amber-300">
                    {toPersianDigits(days)} روز
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3.5">
          <div className="flex items-center gap-1.5 text-[12px] font-black text-[var(--label)]">
            <Icon name="creditCard" size={13} />
            <span>سفارش‌های پرداخت‌نشده</span>
          </div>
          {oversight.unpaid.length === 0 ? (
            <div className="mt-2 py-4 text-center text-[10.5px] font-bold text-[var(--label-3)]">
              همه سفارش‌های فعال پرداخت شده‌اند
            </div>
          ) : (
            <div className="mt-2 divide-y divide-[var(--border)]">
              {oversight.unpaid.slice(0, 8).map(order => (
                <button
                  key={order.id}
                  type="button"
                  onClick={() => onFocusOrder(order)}
                  className="flex w-full items-center justify-between gap-2 py-2 text-start"
                >
                  <div className="min-w-0">
                    <div className="text-[11px] font-black text-[var(--label)]" dir="ltr">#{order.number}</div>
                    <div className="mt-0.5 line-clamp-1 text-[9.5px] font-bold text-[var(--label-3)]">
                      {order.buyer?.name} · {orderStatusMeta(order.status).label}
                    </div>
                  </div>
                  <span className="shrink-0 text-[10.5px] font-black text-rose-600 dark:text-rose-400">{fmtToman(order.total)}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {(oversight.outOfStock.length > 0 || oversight.lowStock.length > 0 || oversight.noSeller.length > 0) && (
        <div className="rounded-2xl border border-amber-500/25 bg-amber-500/5 p-3.5">
          <div className="flex items-center gap-1.5 text-[12px] font-black text-amber-700 dark:text-amber-300">
            <Icon name="warning" size={13} />
            <span>کالاهای نیازمند رسیدگی</span>
          </div>
          <div className="mt-2 space-y-1.5">
            {oversight.outOfStock.map(product => (
              <button
                key={product.id}
                type="button"
                onClick={() => onShowProducts('out')}
                className="flex w-full items-center justify-between gap-2 rounded-xl bg-[var(--surface)] px-2.5 py-2 text-start"
              >
                <span className="line-clamp-1 text-[11px] font-bold text-[var(--label)]">{product.title}</span>
                <span className="shrink-0 rounded-md bg-rose-500/10 px-1.5 py-0.5 text-[9px] font-black text-rose-600 dark:text-rose-400">ناموجود</span>
              </button>
            ))}
            {oversight.noSeller.map(product => (
              <button
                key={product.id}
                type="button"
                onClick={() => onShowProducts('noSeller')}
                className="flex w-full items-center justify-between gap-2 rounded-xl bg-[var(--surface)] px-2.5 py-2 text-start"
              >
                <span className="line-clamp-1 text-[11px] font-bold text-[var(--label)]">{product.title}</span>
                <span className="shrink-0 rounded-md bg-amber-500/10 px-1.5 py-0.5 text-[9px] font-black text-amber-700 dark:text-amber-300">بدون فروشنده</span>
              </button>
            ))}
            {oversight.lowStock.map(product => (
              <div
                key={product.id}
                className="flex w-full items-center justify-between gap-2 rounded-xl bg-[var(--surface)] px-2.5 py-2"
              >
                <span className="line-clamp-1 text-[11px] font-bold text-[var(--label)]">{product.title}</span>
                <span className="shrink-0 rounded-md bg-amber-500/10 px-1.5 py-0.5 text-[9px] font-black text-amber-700 dark:text-amber-300">
                  کمموجود ({toPersianDigits(Number(product.seller?.stock ?? product.stock ?? 0))})
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
