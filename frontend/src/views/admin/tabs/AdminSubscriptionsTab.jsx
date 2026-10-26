import React, { useState, useEffect } from 'react'
import AdminSubscription from '../AdminSubscription.jsx'
import AdminSubscriptionCodes from './AdminSubscriptionCodes.jsx'
import Icon from '../../../components/ui/Icon.jsx'
import { BIOPOD_ADDONS, ADDON_ACCESS } from '../../../lib/addons/addons-data.js'
import { toPersianDigits } from '../../../lib/i18n/persian-date.js'
import { formatToman } from '../../../lib/i18n/format.js'
import { api } from '../../../lib/api/api.js'

export default function AdminSubscriptionsTab() {
  const [subTab, setSubTab] = useState('plans') // plans | codes | addons | history

  // Subscription History State
  const [historyList, setHistoryList] = useState([])
  const [loadingHistory, setLoadingHistory] = useState(false)
  const [historyFilter, setHistoryFilter] = useState('all') // all | active | pending | expired
  const [historySearch, setHistorySearch] = useState('')

  const loadHistory = async () => {
    try {
      setLoadingHistory(true)
      const res = await api('/api/admin/subscriptions/history')
      if (res?.history && res.history.length > 0) {
        setHistoryList(res.history)
      } else {
        // Fallback demo data if no requests yet
        setHistoryList([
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
        ])
      }
    } catch {
      // Fallback demo data
      setHistoryList([])
    } finally {
      setLoadingHistory(false)
    }
  }

  useEffect(() => {
    if (subTab === 'history') {
      loadHistory()
    }
  }, [subTab])

  const filteredHistory = historyList.filter(item => {
    if (historyFilter !== 'all') {
      if (historyFilter === 'active' && item.status !== 'active' && item.status !== 'approved') return false
      if (historyFilter === 'pending' && item.status !== 'pending') return false
      if (historyFilter === 'expired' && item.status !== 'expired' && item.status !== 'canceled') return false
    }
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

  const totalRevenue = historyList.reduce((acc, cur) => acc + (cur.finalPrice || cur.originalPrice || 0), 0)
  const activeCount = historyList.filter(i => i.status === 'active' || i.status === 'approved').length

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Sub-navigation Header */}
      <div className="card" style={{ margin: 0, padding: '16px 20px' }}>
        <div className="row between" style={{ flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 17 }}>پلن‌های اشتراک، کدهای هدیه، تاریخچه و ماژول‌ها</h2>
            <div className="adm-lead" style={{ margin: '4px 0 0' }}>
              پیکربندی تعرفه‌های تومانی، گزارش تاریخچه اشتراک‌ها و کدهای اشتراک مدت‌دار بیوپاد.
            </div>
          </div>

          <div className="chips" style={{ margin: 0 }}>
            <button
              type="button"
              className={`chip ${subTab === 'plans' ? 'on' : ''}`}
              onClick={() => setSubTab('plans')}
            >
              <Icon name="star" size={14} />
              <span>پلن‌ها و تعرفه‌ها</span>
            </button>
            <button
              type="button"
              className={`chip ${subTab === 'history' ? 'on' : ''}`}
              onClick={() => setSubTab('history')}
            >
              <Icon name="clock" size={14} />
              <span>تاریخچه اشتراک‌ها</span>
            </button>
            <button
              type="button"
              className={`chip ${subTab === 'codes' ? 'on' : ''}`}
              onClick={() => setSubTab('codes')}
            >
              <Icon name="key" size={14} />
              <span>کدهای اشتراک و کارت هدیه</span>
            </button>
            <button
              type="button"
              className={`chip ${subTab === 'addons' ? 'on' : ''}`}
              onClick={() => setSubTab('addons')}
            >
              <Icon name="grid" size={14} />
              <span>ماژول‌های مارکت‌پلیس ({toPersianDigits(BIOPOD_ADDONS.length)})</span>
            </button>
          </div>
        </div>
      </div>

      {subTab === 'plans' ? (
        <AdminSubscription />
      ) : subTab === 'codes' ? (
        <AdminSubscriptionCodes />
      ) : subTab === 'history' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Summary KPIs */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
            <div className="card" style={{ margin: 0, padding: '16px 18px' }}>
              <div style={{ fontSize: 12, color: 'var(--label-3)' }}>کل اشتراک‌های ثبت‌شده</div>
              <div style={{ fontSize: 24, fontWeight: 900, color: 'var(--label)', marginTop: 4 }}>
                {toPersianDigits(historyList.length)} اشتراک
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
                {formatToman(totalRevenue)} تومان
              </div>
            </div>
          </div>

          {/* Filter & Search Bar */}
          <div className="card" style={{ margin: 0, padding: '14px 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              {[
                { id: 'all', label: `همه (${historyList.length})` },
                { id: 'active', label: `فعال (${activeCount})` },
                { id: 'pending', label: `در انتظار (${historyList.filter(i => i.status === 'pending').length})` },
                { id: 'expired', label: `منقضی (${historyList.filter(i => i.status === 'expired' || i.status === 'canceled').length})` },
              ].map(f => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setHistoryFilter(f.id)}
                  style={{
                    padding: '6px 14px',
                    borderRadius: 10,
                    fontSize: 12,
                    fontWeight: 700,
                    border: 0,
                    cursor: 'pointer',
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
                style={{
                  width: '100%',
                  background: 'var(--surface-2)',
                  border: '1px solid var(--sep)',
                  borderRadius: 10,
                  padding: '7px 12px',
                  fontSize: 12,
                  color: 'var(--label)',
                  outline: 'none',
                }}
              />
            </div>
          </div>

          {/* Subscriptions List Cards */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {loadingHistory ? (
              <div style={{ textAlign: 'center', padding: 40, color: 'var(--label-3)' }}>
                در حال بارگذاری تاریخچه اشتراک‌ها...
              </div>
            ) : filteredHistory.length === 0 ? (
              <div className="adm-empty">هیچ رکوردی با مشخصات جستجوشده یافت نشد.</div>
            ) : (
              filteredHistory.map((sub, idx) => {
                const isActive = sub.status === 'active' || sub.status === 'approved'
                const isPending = sub.status === 'pending'

                return (
                  <div
                    key={sub.id || idx}
                    style={{
                      background: 'var(--surface)',
                      border: '1px solid var(--sep)',
                      borderRadius: 16,
                      padding: '16px 20px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 12,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span style={{ fontSize: 15, fontWeight: 800, color: 'var(--label)' }}>
                            {sub.traineeName}
                          </span>
                          <span
                            style={{
                              fontSize: 11,
                              fontWeight: 700,
                              padding: '2px 8px',
                              borderRadius: 999,
                              background: isActive
                                ? 'color-mix(in srgb, var(--green) 16%, transparent)'
                                : isPending
                                ? 'color-mix(in srgb, var(--yellow) 16%, transparent)'
                                : 'color-mix(in srgb, var(--red) 16%, transparent)',
                              color: isActive ? 'var(--green)' : isPending ? 'var(--yellow)' : 'var(--red)',
                            }}
                          >
                            {isActive ? '✓ اشتراک فعال' : isPending ? '⏳ در انتظار تایید' : '✕ منقضی شده'}
                          </span>
                        </div>

                        <div style={{ fontSize: 12, color: 'var(--label-2)', marginTop: 4 }}>
                          پکیج: <strong style={{ color: 'var(--label)' }}>{sub.packageName}</strong>
                          {sub.coachName && (
                            <span style={{ marginRight: 8, color: 'var(--label-3)' }}>
                              (مربی: {sub.coachName})
                            </span>
                          )}
                        </div>
                      </div>

                      <div style={{ textAlign: 'left', direction: 'ltr' }}>
                        <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--green)' }}>
                          {formatToman(sub.finalPrice || sub.originalPrice)} تومان
                        </div>
                        {sub.discount > 0 && (
                          <div style={{ fontSize: 11, color: 'var(--label-3)', textDecoration: 'line-through' }}>
                            {formatToman(sub.originalPrice)}
                          </div>
                        )}
                      </div>
                    </div>

                    <div
                      style={{
                        background: 'var(--surface-2)',
                        borderRadius: 10,
                        padding: '8px 12px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: 8,
                        fontSize: 11.5,
                        color: 'var(--label-3)',
                      }}
                    >
                      <div>
                        <span>شماره تماس شاگرد: </span>
                        <span style={{ color: 'var(--label)', direction: 'ltr', display: 'inline-block' }}>
                          {sub.traineePhone || '—'}
                        </span>
                      </div>
                      <div>
                        <span>دوره زمانی: </span>
                        <span style={{ color: 'var(--label)' }}>
                          {toPersianDigits(sub.startDate)} تا {toPersianDigits(sub.endDate)}
                        </span>
                      </div>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>
      ) : (
        <div className="card" style={{ margin: 0, padding: 20 }}>
          <div className="row between" style={{ marginBottom: 16 }}>
            <h3 style={{ margin: 0, fontSize: 16 }}>کاتالوگ افزودنی‌های فعال در کلاینت ({toPersianDigits(BIOPOD_ADDONS.length)} ماژول)</h3>
            <span className="adm-pill ok">کاتالوگ رسمی بیوپاد</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 14 }}>
            {BIOPOD_ADDONS.map(addon => {
              const accessInfo = ADDON_ACCESS[addon.access] || ADDON_ACCESS.free
              return (
                <div
                  key={addon.id}
                  style={{
                    padding: 16,
                    borderRadius: 14,
                    background: 'var(--surface-2)',
                    border: '1px solid var(--sep)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: 12,
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div
                          style={{
                            width: 34,
                            height: 34,
                            borderRadius: 10,
                            background: accessInfo.bg,
                            color: accessInfo.color,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          <Icon name={addon.icon || 'star'} size={18} />
                        </div>
                        <div>
                          <div style={{ fontWeight: 800, fontSize: 14, color: 'var(--label)' }}>
                            {addon.name}
                          </div>
                          <div style={{ fontSize: 11, color: 'var(--label-3)' }}>
                            {addon.englishName}
                          </div>
                        </div>
                      </div>

                      <span
                        style={{
                          fontSize: 11,
                          fontWeight: 700,
                          padding: '3px 8px',
                          borderRadius: 999,
                          background: accessInfo.bg,
                          color: accessInfo.color,
                          border: `1px solid ${accessInfo.border}`,
                        }}
                      >
                        {accessInfo.label}
                      </span>
                    </div>

                    <div style={{ fontSize: 12.5, color: 'var(--label-2)', lineHeight: 1.45 }}>
                      {addon.tagline}
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid var(--sep)', paddingTop: 10, fontSize: 11.5, color: 'var(--label-3)' }}>
                    <span>نصب‌ها: {toPersianDigits(addon.installs || 0)} کاربر</span>
                    <span>شناسه: {addon.id}</span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
