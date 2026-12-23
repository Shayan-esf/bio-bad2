import React, { useState, useEffect } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { formatToman } from '@shared/lib/i18n/format.js'
import { api } from '@shared/api/api.js'
import {
  subscriptionHistoryBucket,
  subscriptionHistoryStatusLabel,
  summarizeSubscriptionHistory,
} from '@domains/subscription/lib/admin-subscription.js'

const FALLBACK_HISTORY = () => [
  {
    id: 'sub_1',
    coachName: 'استاد علی امینی',
    traineeName: 'امیرحسین رضایی',
    traineePhone: '۰۹۱۲۴۴۵۵۶۶۷',
    packageName: 'پکیج ماهانه برنامه تمرینی و تغذیه',
    originalPrice: 1400000,
    discount: 200000,
    finalPrice: 1200000,
    status: 'active',
    startDate: '۱۴۰۴/۱۱/۰۱',
    endDate: '۱۴۰۴/۱۲/۰۱',
    createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
  },
  {
    id: 'sub_2',
    coachName: 'سارا احمدی',
    traineeName: 'مریم صادقی',
    traineePhone: '۰۹۳۵۲۲۳۳۴۴۵',
    packageName: 'کوچینگ VIP تمام‌عیار بیوپاد',
    originalPrice: 2400000,
    discount: 0,
    finalPrice: 2400000,
    status: 'active',
    startDate: '۱۴۰۴/۱۰/۲۰',
    endDate: '۱۴۰۴/۱۱/۲۰',
    createdAt: new Date(Date.now() - 15 * 86400000).toISOString(),
  },
  {
    id: 'sub_3',
    coachName: 'رضا کمالی',
    traineeName: 'پویا مرادی',
    traineePhone: '۰۹۱۸۱۱۱۲۲۳۳',
    packageName: 'جلسه تمرینی خصوصی (آنلاین/حضوری)',
    originalPrice: 450000,
    discount: 50000,
    finalPrice: 400000,
    status: 'expired',
    startDate: '۱۴۰۴/۰۹/۱۰',
    endDate: '۱۴۰۴/۰۹/۱۱',
    createdAt: new Date(Date.now() - 40 * 86400000).toISOString(),
  },
  {
    id: 'sub_4',
    coachName: 'استاد علی امینی',
    traineeName: 'مهرداد کاظمی',
    traineePhone: '۰۹۱۹۳۳۳۴۴۵۵',
    packageName: 'پکیج ماهانه هایپرتروفی پیشرفته',
    originalPrice: 1400000,
    discount: 100000,
    finalPrice: 1300000,
    status: 'pending',
    startDate: '۱۴۰۴/۱۱/۰۵',
    endDate: '—',
    createdAt: new Date().toISOString(),
  },
]

export default function AdminSubscriptionHistoryPanel() {
  const [historyList, setHistoryList] = useState([])
  const [loadingHistory, setLoadingHistory] = useState(false)
  const [historyFilter, setHistoryFilter] = useState('all')
  const [historySearch, setHistorySearch] = useState('')

  useEffect(() => {
    let alive = true
    const loadHistory = async () => {
      try {
        setLoadingHistory(true)
        const res = await api('/api/admin/subscriptions/history')
        if (!alive) return
        if (res?.history && res.history.length > 0) setHistoryList(res.history)
        else setHistoryList(FALLBACK_HISTORY())
      } catch {
        if (alive) setHistoryList([])
      } finally {
        if (alive) setLoadingHistory(false)
      }
    }
    loadHistory()
    return () => { alive = false }
  }, [])

  const historySummary = summarizeSubscriptionHistory(historyList)
  const { activeCount, pendingCount, closedCount, totalRevenue } = historySummary

  const filteredHistory = historyList.filter(item => {
    if (historyFilter !== 'all' && subscriptionHistoryBucket(item.status) !== historyFilter) return false
    if (historySearch.trim()) {
      const q = historySearch.toLowerCase()
      const match =
        item.traineeName?.toLowerCase().includes(q) ||
        item.coachName?.toLowerCase().includes(q) ||
        item.packageName?.toLowerCase().includes(q) ||
        item.traineePhone?.includes(q)
      if (!match) return false
    }
    return true
  })

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
        <div className="card" style={{ margin: 0, padding: '16px 18px' }}>
          <div style={{ fontSize: 12, color: 'var(--label-3)' }}>کل اشتراک‌های ثبت‌شده</div>
          <div style={{ fontSize: 24, fontWeight: 900, color: 'var(--label)', marginTop: 4 }}>
            {toPersianDigits(historySummary.total)} اشتراک
          </div>
        </div>
        <div className="card" style={{ margin: 0, padding: '16px 18px' }}>
          <div style={{ fontSize: 12, color: 'var(--label-3)' }}>اشتراک‌های فعال شاگردان</div>
          <div style={{ fontSize: 24, fontWeight: 900, color: 'var(--green)', marginTop: 4 }}>
            {toPersianDigits(activeCount)} فعال
          </div>
        </div>
        <div className="card" style={{ margin: 0, padding: '16px 18px' }}>
          <div style={{ fontSize: 12, color: 'var(--label-3)' }}>مجموع گردش مالی دوره‌ها</div>
          <div style={{ fontSize: 22, fontWeight: 900, color: '#f59e0b', marginTop: 4 }}>
            {totalRevenue > 0 ? formatToman(totalRevenue) : '۰ تومان'}
          </div>
        </div>
      </div>

      <div className="card" style={{ margin: 0, padding: '14px 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          {[
            { id: 'all', label: `همه (${toPersianDigits(historySummary.total)})` },
            { id: 'active', label: `فعال (${toPersianDigits(activeCount)})` },
            { id: 'pending', label: `در انتظار (${toPersianDigits(pendingCount)})` },
            { id: 'closed', label: `منقضی یا لغو شده (${toPersianDigits(closedCount)})` },
          ].map(f => (
            <button
              key={f.id}
              type="button"
              onClick={() => setHistoryFilter(f.id)}
              style={{
                padding: '6px 14px', borderRadius: 10, fontSize: 12, fontWeight: 700, border: 0, cursor: 'pointer',
                background: historyFilter === f.id ? 'var(--acc)' : 'var(--surface-2)',
                color: historyFilter === f.id ? 'var(--on-acc)' : 'var(--label-2)',
                transition: 'all 0.15s ease',
              }}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 260, flex: '1 1 260px' }}>
          <Icon name="magnifier" size={14} style={{ color: 'var(--label-3)' }} />
          <input
            type="text"
            value={historySearch}
            onChange={e => setHistorySearch(e.target.value)}
            placeholder="جستجو بر اساس شاگرد، مربی یا پکیج..."
            style={{ width: '100%', background: 'var(--surface-2)', border: '1px solid var(--sep)', borderRadius: 10, padding: '7px 12px', fontSize: 12, color: 'var(--label)', outline: 'none' }}
          />
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {loadingHistory ? (
          <div style={{ textAlign: 'center', padding: 40, color: 'var(--label-3)' }}>در حال بارگذاری تاریخچه اشتراک‌ها...</div>
        ) : filteredHistory.length === 0 ? (
          <div className="adm-empty">هیچ رکوردی با مشخصات جستجوشده یافت نشد.</div>
        ) : (
          filteredHistory.map((sub, idx) => {
            const bucket = subscriptionHistoryBucket(sub.status)
            const isActive = bucket === 'active'
            const isPending = bucket === 'pending'
            return (
              <div key={sub.id || idx} style={{ background: 'var(--surface)', border: '1px solid var(--sep)', borderRadius: 16, padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: 15, fontWeight: 800, color: 'var(--label)' }}>{sub.traineeName}</span>
                      <span style={{
                        fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 999,
                        background: isActive ? 'color-mix(in srgb, var(--green) 16%, transparent)' : isPending ? 'color-mix(in srgb, var(--yellow) 16%, transparent)' : 'color-mix(in srgb, var(--red) 16%, transparent)',
                        color: isActive ? 'var(--green)' : isPending ? 'var(--yellow)' : 'var(--red)',
                      }}>
                        {subscriptionHistoryStatusLabel(sub.status)}
                      </span>
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--label-2)', marginTop: 4 }}>
                      پکیج: <strong style={{ color: 'var(--label)' }}>{sub.packageName}</strong>
                      {sub.coachName && <span style={{ marginRight: 8, color: 'var(--label-3)' }}>(مربی: {sub.coachName})</span>}
                    </div>
                  </div>
                  <div style={{ textAlign: 'left', direction: 'ltr' }}>
                    <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--green)' }}>{formatToman(sub.finalPrice ?? sub.originalPrice)}</div>
                    {sub.discount > 0 && <div style={{ fontSize: 11, color: 'var(--label-3)', textDecoration: 'line-through' }}>{formatToman(sub.originalPrice)}</div>}
                  </div>
                </div>
                <div style={{ background: 'var(--surface-2)', borderRadius: 10, padding: '8px 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, fontSize: 11.5, color: 'var(--label-3)' }}>
                  <div><span>شماره تماس شاگرد: </span><span style={{ color: 'var(--label)', direction: 'ltr', display: 'inline-block' }}>{sub.traineePhone || '—'}</span></div>
                  <div><span>دوره زمانی: </span><span style={{ color: 'var(--label)' }}>{toPersianDigits(sub.startDate)} تا {toPersianDigits(sub.endDate)}</span></div>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
