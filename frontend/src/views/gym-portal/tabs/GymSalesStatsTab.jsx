import React, { useState, useEffect } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { formatToman } from '@shared/lib/i18n/format.js'
import { fetchGymSupplementSales } from '@domains/gym-portal/lib/gym-portal-api.js'

export default function GymSalesStatsTab({ gym }) {
  const [sales, setSales] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    setLoading(true)
    fetchGymSupplementSales(gym.id)
      .then(res => {
        if (active && res) setSales(res)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [gym.id])

  if (loading || !sales) {
    return <div className="p-8 text-center text-xs text-[var(--label-3)]">در حال بارگذاری آمار فروش مکمل...</div>
  }

  const maxWeeklySales = Math.max(...sales.weeklyTrend.map(w => w.sales), 1)

  return (
    <div className="flex flex-col gap-4 font-sans text-start">
      {/* Top Sales KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs">
          <div className="flex items-center justify-between text-[var(--label-3)]">
            <span className="text-xs font-medium">کل گردش مالی مکمل و بوفه</span>
            <Icon name="sparkles" size={16} className="text-amber-500" />
          </div>
          <div className="text-2xl font-black text-[var(--label)] mt-2">
            {formatToman(sales.totalSalesAmount)}
          </div>
          <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold mt-1">
            ↑ ۱۵٪ رشد نسبت به ماه گذشته
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 shadow-xs">
          <div className="flex items-center justify-between text-amber-700 dark:text-amber-300">
            <span className="text-xs font-medium">سود خالص و پورسانت باشگاه</span>
            <Icon name="award" size={16} />
          </div>
          <div className="text-2xl font-black text-amber-600 dark:text-amber-400 mt-2">
            {formatToman(sales.gymCommission)}
          </div>
          <div className="text-[10px] text-amber-700 dark:text-amber-300 font-bold mt-1">
            ۱۲٪ سهم ثابت واریز خودکار هفتگی
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs">
          <div className="flex items-center justify-between text-[var(--label-3)]">
            <span className="text-xs font-medium">تعداد کل سفارشات</span>
            <Icon name="tag" size={16} className="text-teal-500" />
          </div>
          <div className="text-2xl font-black text-[var(--label)] mt-2">
            {toPersianDigits(sales.ordersCount)} سفارش موفق
          </div>
          <div className="text-[10px] text-[var(--label-3)] font-medium mt-1">
            میانگین سبد خرید: ۷۵۶,۰۰۰ تومان
          </div>
        </div>
      </div>

      {/* Weekly Trend Visual Chart */}
      <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Icon name="chartLine" size={16} className="text-teal-600 dark:text-teal-400" />
            <h3 className="text-sm font-black text-[var(--label)]">روند فروش هفتگی مکمل در باشگاه</h3>
          </div>
          <span className="text-xs text-[var(--label-3)]">{sales.period}</span>
        </div>

        <div className="grid grid-cols-4 gap-3 items-end h-36 pt-4 border-b border-[var(--sep)] pb-3">
          {sales.weeklyTrend.map((w, idx) => {
            const heightPct = Math.round((w.sales / maxWeeklySales) * 100)
            const isLast = idx === sales.weeklyTrend.length - 1

            return (
              <div key={w.week} className="flex flex-col items-center justify-end h-full gap-1.5">
                <span className="text-[10px] font-bold text-[var(--label-2)]">
                  {toPersianDigits(Math.round(w.sales / 1000000))}م
                </span>
                <div className="w-full max-w-[48px] bg-[var(--surface-2)] h-full rounded-xl flex items-end overflow-hidden p-0.5">
                  <div
                    className={`w-full rounded-lg transition-all ${
                      isLast ? 'bg-amber-500' : 'bg-teal-500/80'
                    }`}
                    style={{ height: `${heightPct}%` }}
                  />
                </div>
                <span className="text-[11px] font-bold text-[var(--label)] mt-1">{w.week}</span>
              </div>
            )
          })}
        </div>

        <div className="flex items-center justify-between text-[11px] text-[var(--label-3)] pt-2.5">
          <span>* محاسبه بر اساس سفارشات ثبت شده در اپ بیوپاد و استند بوفه مجموعه</span>
          <span className="font-bold text-teal-600 dark:text-teal-400">تامین کالا: شبکه بیوپاد</span>
        </div>
      </div>

      {/* Top Products Grid */}
      <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs">
        <h3 className="text-sm font-black text-[var(--label)] mb-3 flex items-center gap-2">
          <Icon name="sparkles" size={16} className="text-amber-500" />
          <span>پرفروش‌ترین مکمل‌ها در سالن شما</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {sales.topProducts.map(p => (
            <div key={p.id} className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] flex items-center justify-between">
              <div>
                <div className="text-xs font-black text-[var(--label)]">{p.name}</div>
                <div className="text-[10px] text-[var(--label-3)] mt-0.5">
                  {p.brand} · {toPersianDigits(p.unitsSold)} عدد فروخته شده
                </div>
              </div>
              <div className="text-end">
                <div className="text-xs font-black text-amber-600 dark:text-amber-400">
                  {formatToman(p.totalPrice)}
                </div>
                <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">
                  سود باشگاه: {formatToman(p.commission)}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Orders List */}
      <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs">
        <h3 className="text-sm font-black text-[var(--label)] mb-3 flex items-center gap-2">
          <Icon name="clock" size={16} className="text-teal-600 dark:text-teal-400" />
          <span>سفارشات اخیر بوفه و مکمل</span>
        </h3>

        <div className="flex flex-col divide-y divide-[var(--sep)]">
          {sales.recentOrders.map(ord => (
            <div key={ord.id} className="py-2.5 flex items-center justify-between flex-wrap gap-2 text-xs">
              <div>
                <div className="font-bold text-[var(--label)]">
                  {ord.athleteName} — <span className="font-normal text-[var(--label-2)]">{ord.item}</span>
                </div>
                <div className="text-[10px] text-[var(--label-3)] mt-0.5">{ord.time}</div>
              </div>
              <div className="text-end">
                <div className="font-black text-[var(--label)]">{formatToman(ord.amount)}</div>
                <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">
                  + {formatToman(ord.commission)} پورسانت
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
