import React from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { formatToman } from '@shared/lib/i18n/format.js'

export default function AnalyticsSalesTab({ sales }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Sales KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
        <div className="card" style={{ margin: 0, padding: '16px 18px', textAlign: 'start' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 12.5, color: 'var(--label-2)', fontWeight: 600 }}>مجموع درآمد ناخالص</span>
            <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 6px', borderRadius: 6, background: 'rgba(16, 185, 129, 0.15)', color: 'var(--green)' }}>
              {toPersianDigits(sales.monthlyGrowthRate || '+18.5%')} رشد
            </span>
          </div>
          <div style={{ fontSize: 24, fontWeight: 900, color: 'var(--green)', marginTop: 6, letterSpacing: '-0.02em' }}>
            {formatToman(sales.totalRevenue || 0)} تومان
          </div>
          <div style={{ fontSize: 11.5, color: 'var(--label-3)', marginTop: 2 }}>
            از {toPersianDigits(sales.totalOrders || 0)} دوره و اشتراک ثبت‌شده
          </div>
        </div>

        <div className="card" style={{ margin: 0, padding: '16px 18px', textAlign: 'start' }}>
          <div style={{ fontSize: 12.5, color: 'var(--label-2)', fontWeight: 600 }}>تعداد کل دوره‌های فروخته‌شده</div>
          <div style={{ fontSize: 24, fontWeight: 900, color: 'var(--label)', marginTop: 6 }}>
            {toPersianDigits(sales.totalOrders || 0)} دوره
          </div>
          <div style={{ fontSize: 11.5, color: 'var(--label-3)', marginTop: 2 }}>
            تمرینی، تغذیه، خصوصی و کوچینگ VIP
          </div>
        </div>

        <div className="card" style={{ margin: 0, padding: '16px 18px', textAlign: 'start' }}>
          <div style={{ fontSize: 12.5, color: 'var(--label-2)', fontWeight: 600 }}>میانگین ارزش سفارش (AOV)</div>
          <div style={{ fontSize: 22, fontWeight: 900, color: '#f59e0b', marginTop: 6 }}>
            {formatToman(sales.averageOrderValue || 0)} تومان
          </div>
          <div style={{ fontSize: 11.5, color: 'var(--label-3)', marginTop: 2 }}>
            میانگین مبلغ پرداختی هر شاگرد در هر سفارش
          </div>
        </div>

        <div className="card" style={{ margin: 0, padding: '16px 18px', textAlign: 'start' }}>
          <div style={{ fontSize: 12.5, color: 'var(--label-2)', fontWeight: 600 }}>محبوب‌ترین دسته‌بندی</div>
          <div style={{ fontSize: 17, fontWeight: 800, color: 'var(--label)', marginTop: 6 }}>
            پکیج ترکیبی ماهانه
          </div>
          <div style={{ fontSize: 11.5, color: 'var(--green)', marginTop: 2 }}>
            ۵۹٪ کل سهم فروش پلتفرم
          </div>
        </div>
      </div>

      {/* Package Breakdown & Top Selling Coaches */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 16 }}>
        {/* Package Sales Breakdown */}
        <div className="card" style={{ margin: 0, padding: 18, textAlign: 'start' }}>
          <h3 style={{ margin: '0 0 14px', fontSize: 14.5, fontWeight: 800, color: 'var(--label)' }}>
            تفکیک فروش بر اساس نوع پکیج
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {(sales.packageBreakdown || []).map((pkg, idx) => (
              <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12.5 }}>
                  <span style={{ fontWeight: 700, color: 'var(--label)' }}>{pkg.title}</span>
                  <span style={{ fontWeight: 800, color: 'var(--green)' }}>{formatToman(pkg.revenue)} تومان</span>
                </div>
                <div style={{ width: '100%', height: 7, borderRadius: 99, background: 'var(--surface-3)', overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${pkg.pct}%`,
                      height: '100%',
                      borderRadius: 99,
                      background: idx === 0 ? 'var(--green)' : idx === 1 ? '#f59e0b' : 'var(--acc)',
                    }}
                  />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 11, color: 'var(--label-3)' }}>
                  <span>{toPersianDigits(pkg.count)} سفارش ثبت‌شده</span>
                  <span>{toPersianDigits(pkg.pct)}٪ از کل فروش</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Coaches by Revenue */}
        <div className="card" style={{ margin: 0, padding: 18, textAlign: 'start' }}>
          <h3 style={{ margin: '0 0 14px', fontSize: 14.5, fontWeight: 800, color: 'var(--label)' }}>
            مربیان برتر از نظر جذب و فروش
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {(sales.topCoaches || []).map((c, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 12px',
                  borderRadius: 12,
                  background: 'var(--surface-2)',
                  border: '1px solid var(--sep)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: 8,
                      background: idx === 0 ? '#f59e0b' : idx === 1 ? '#94a3b8' : '#cd7f32',
                      color: '#fff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 900,
                      fontSize: 12,
                    }}
                  >
                    {toPersianDigits(idx + 1)}
                  </div>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--label)' }}>{c.name}</div>
                    <div style={{ fontSize: 11, color: 'var(--label-3)' }}>
                      {toPersianDigits(c.activeTrainees || 0)} شاگرد فعال • {toPersianDigits(c.salesCount)} پکیج فروخته‌شده
                    </div>
                  </div>
                </div>

                <div style={{ textAlign: 'left', direction: 'ltr' }}>
                  <span style={{ fontSize: 13, fontWeight: 800, color: 'var(--green)' }}>
                    {formatToman(c.revenue)} تومان
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
