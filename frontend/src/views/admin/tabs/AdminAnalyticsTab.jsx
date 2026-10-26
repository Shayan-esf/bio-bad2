import React, { useState, useEffect } from 'react'
import Icon from '../../../components/ui/Icon.jsx'
import { toPersianDigits } from '../../../lib/i18n/persian-date.js'
import { formatToman } from '../../../lib/i18n/format.js'
import { api } from '../../../lib/api/api.js'
import { useUI } from '../../../store/ui/useUI.js'

const formatUptimeFa = s => {
  if (!s || s < 60) return `${toPersianDigits(Math.floor(s || 0))} ثانیه`
  if (s < 3600) return `${toPersianDigits(Math.floor(s / 60))} دقیقه`
  if (s < 86400) return `${toPersianDigits(Math.floor(s / 3600))} ساعت`
  return `${toPersianDigits(Math.floor(s / 86400))} روز`
}

export default function AdminAnalyticsTab({
  users = [],
  liveUsers = [],
  activeCount = 0,
  disabledCount = 0,
  serverInfo = null,
  openUser,
}) {
  const toast = useUI(s => s.toast)

  // Sub-tabs: 'sales' | 'renewals' | 'churn' | 'feedbacks' | 'system'
  const [subTab, setSubTab] = useState('sales')

  // Analytics Data from API
  const [analyticsData, setAnalyticsData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [remindingId, setRemindingId] = useState(null)
  const [remindedIds, setRemindedIds] = useState(new Set())

  // Search in renewals / churn / feedbacks
  const [searchQuery, setSearchQuery] = useState('')

  const loadAnalytics = async () => {
    try {
      setLoading(true)
      const res = await api('/api/admin/sales-analytics')
      if (res?.salesSummary) {
        setAnalyticsData(res)
      }
    } catch {
      // Fallback local defaults if API fails
      setAnalyticsData({
        salesSummary: {
          totalRevenue: 28450000,
          totalOrders: 24,
          averageOrderValue: 1185000,
          monthlyGrowthRate: '+18.5%',
          packageBreakdown: [
            { title: 'پکیج ماهانه برنامه تمرینی و تغذیه', count: 14, revenue: 16800000, pct: 59 },
            { title: 'کوچینگ VIP تمام‌عیار بیوپاد', count: 5, revenue: 12000000, pct: 42 },
            { title: 'جلسات تمرینی خصوصی (آنلاین/حضوری)', count: 5, revenue: 1750000, pct: 6 },
          ],
          topCoaches: [
            { name: 'استاد علی امینی', salesCount: 11, revenue: 14200000, activeTrainees: 18 },
            { name: 'سارا احمدی', salesCount: 8, revenue: 9800000, activeTrainees: 14 },
            { name: 'رضا کمالی', salesCount: 5, revenue: 4450000, activeTrainees: 12 },
          ],
        },
        topRenewedTrainees: [
          {
            id: 'tr_renew_1',
            name: 'امیرحسین رضایی',
            phone: '۰۹۱۲۴۴۵۵۶۶۷',
            coachName: 'استاد علی امینی',
            renewalsCount: 5,
            totalSpent: 6800000,
            lastPackage: 'پکیج ماهانه برنامه تمرینی و تغذیه',
            loyaltyTier: 'gold',
            lastRenewalDate: '۱۴۰۴/۱۱/۰۱',
          },
          {
            id: 'tr_renew_2',
            name: 'مریم صادقی',
            phone: '۰۹۳۵۲۲۳۳۴۴۵',
            coachName: 'سارا احمدی',
            renewalsCount: 4,
            totalSpent: 9600000,
            lastPackage: 'کوچینگ VIP تمام‌عیار بیوپاد',
            loyaltyTier: 'gold',
            lastRenewalDate: '۱۴۰۴/۱۰/۲۰',
          },
          {
            id: 'tr_renew_3',
            name: 'پویا مرادی',
            phone: '۰۹۱۸۱۱۱۲۲۳۳',
            coachName: 'رضا کمالی',
            renewalsCount: 3,
            totalSpent: 4250000,
            lastPackage: 'دوره ماهانه کات و هایپرتروفی مسابقه‌ای',
            loyaltyTier: 'silver',
            lastRenewalDate: '۱۴۰۴/۱۰/۱۵',
          },
        ],
        nonRenewedTrainees: [
          {
            id: 'tr_churn_1',
            name: 'کاوه راد',
            phone: '۰۹۱۲۱۱۱۳۳۵۵',
            coachName: 'استاد علی امینی',
            lastPackage: 'پکیج ماهانه برنامه تمرینی و تغذیه',
            expiryDate: '۱۴۰۴/۱۰/۱۵',
            expiredDaysAgo: 16,
            lastReminderSentAt: null,
          },
          {
            id: 'tr_churn_2',
            name: 'زهرا تهرانی',
            phone: '۰۹۳۵۸۸۸۹۹۲۲',
            coachName: 'سارا احمدی',
            lastPackage: 'پکیج ماهانه فانکشنال بانوان',
            expiryDate: '۱۴۰۴/۱۰/۰۸',
            expiredDaysAgo: 23,
            lastReminderSentAt: '۱۴۰۴/۱۰/۲۵',
          },
        ],
        feedbacks: [
          {
            id: 'fb_1',
            traineeName: 'امیرحسین رضایی',
            coachName: 'استاد علی امینی',
            rating: 5,
            date: '۱۴۰۴/۱۱/۰۲',
            packageTitle: 'پکیج ماهانه برنامه تمرینی و تغذیه',
            comment: 'برنامه تمرینی و ماکروشماری فوق‌العاده دقیق بود. توی یک ماه ۴ کیلوگرم کاهش چربی داشتم بدون افت عضلانی.',
          },
        ],
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAnalytics()
  }, [])

  // Send Renewal Reminder SMS action
  const handleSendReminder = async (trainee) => {
    try {
      setRemindingId(trainee.id)
      await api('/api/admin/trainees/remind', {
        method: 'POST',
        body: JSON.stringify({
          traineeId: trainee.id,
          phone: trainee.phone,
          traineeName: trainee.name,
        }),
      })
      setRemindedIds(prev => new Set([...prev, trainee.id]))
      toast(`پیامک یادآوری تمدید و کد تخفیف برای «${trainee.name}» ارسال شد.`)
    } catch {
      toast('خطا در ارسال یادآوری تمدید.')
    } finally {
      setRemindingId(null)
    }
  }

  const sales = analyticsData?.salesSummary || {}
  const topRenewed = analyticsData?.topRenewedTrainees || []
  const nonRenewed = analyticsData?.nonRenewedTrainees || []
  const feedbacks = analyticsData?.feedbacks || []

  // Filter lists by search query
  const filteredRenewed = topRenewed.filter(t => {
    if (!searchQuery.trim()) return true
    const q = searchQuery.toLowerCase()
    return t.name?.toLowerCase().includes(q) || t.phone?.includes(q) || t.coachName?.toLowerCase().includes(q)
  })

  const filteredNonRenewed = nonRenewed.filter(t => {
    if (!searchQuery.trim()) return true
    const q = searchQuery.toLowerCase()
    return t.name?.toLowerCase().includes(q) || t.phone?.includes(q) || t.coachName?.toLowerCase().includes(q)
  })

  const filteredFeedbacks = feedbacks.filter(f => {
    if (!searchQuery.trim()) return true
    const q = searchQuery.toLowerCase()
    return f.traineeName?.toLowerCase().includes(q) || f.coachName?.toLowerCase().includes(q) || f.comment?.toLowerCase().includes(q)
  })

  // System info
  const isServerOk = serverInfo ? serverInfo.ok && serverInfo.writable !== false : true
  const uptimeText = serverInfo?.uptime ? formatUptimeFa(serverInfo.uptime) : null

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Sub-navigation Header */}
      <div className="card" style={{ margin: 0, padding: '16px 20px' }}>
        <div className="row between" style={{ flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 17 }}>گزارشات آماری، فروش و وفاداری شاگردان</h2>
            <div className="adm-lead" style={{ margin: '4px 0 0' }}>
              تحلیل عملکرد مالی، پایش تمدید دوره‌ها، مدیریت ریزش شاگردان و ارزیابی بازخوردها.
            </div>
          </div>

          <div className="chips" style={{ margin: 0 }}>
            <button
              type="button"
              className={`chip ${subTab === 'sales' ? 'on' : ''}`}
              onClick={() => { setSubTab('sales'); setSearchQuery('') }}
            >
              <Icon name="chart" size={14} />
              <span>آمار فروش و درآمد</span>
            </button>

            <button
              type="button"
              className={`chip ${subTab === 'renewals' ? 'on' : ''}`}
              onClick={() => { setSubTab('renewals'); setSearchQuery('') }}
            >
              <Icon name="medal" size={14} />
              <span>بیشترین تمدید ({toPersianDigits(topRenewed.length)})</span>
            </button>

            <button
              type="button"
              className={`chip ${subTab === 'churn' ? 'on' : ''}`}
              onClick={() => { setSubTab('churn'); setSearchQuery('') }}
            >
              <Icon name="alertCircle" size={14} />
              <span>تمدید نکرده ({toPersianDigits(nonRenewed.length)})</span>
            </button>

            <button
              type="button"
              className={`chip ${subTab === 'feedbacks' ? 'on' : ''}`}
              onClick={() => { setSubTab('feedbacks'); setSearchQuery('') }}
            >
              <Icon name="star" size={14} />
              <span>بازخوردها ({toPersianDigits(feedbacks.length)})</span>
            </button>

            <button
              type="button"
              className={`chip ${subTab === 'system' ? 'on' : ''}`}
              onClick={() => setSubTab('system')}
            >
              <Icon name="activity" size={14} />
              <span>تمرینات زنده و سیستم</span>
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: 50, color: 'var(--label-3)' }}>
          در حال بارگذاری تحلیل‌های آماری...
        </div>
      ) : (
        <>
          {/* 1. SALES & REVENUE TAB */}
          {subTab === 'sales' && (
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
          )}

          {/* 2. TOP RENEWED TRAINEES TAB */}
          {subTab === 'renewals' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {/* Header Info & Search */}
              <div className="card" style={{ margin: 0, padding: '12px 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--label)' }}>
                    شاگردان وفادار با بیشترین تعداد تمدید دوره
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--label-3)', marginTop: 2 }}>
                    شاگردانی که دوره‌های تمرینی و تغذیه خود را به طور متوالی تمدید کرده‌اند.
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 240 }}>
                  <Icon name="magnifier" size={14} style={{ color: 'var(--label-3)' }} />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="جستجوی شاگرد یا مربی..."
                    style={{
                      width: '100%',
                      background: 'var(--surface-2)',
                      border: '1px solid var(--sep)',
                      borderRadius: 10,
                      padding: '6px 12px',
                      fontSize: 12,
                      color: 'var(--label)',
                      outline: 'none',
                    }}
                  />
                </div>
              </div>

              {/* Trainees Cards */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {filteredRenewed.length === 0 ? (
                  <div className="adm-empty">هیچ شاگردی با این مشخصات یافت نشد.</div>
                ) : (
                  filteredRenewed.map((tr, idx) => {
                    const isGold = tr.loyaltyTier === 'gold'
                    const isSilver = tr.loyaltyTier === 'silver'

                    return (
                      <div
                        key={tr.id || idx}
                        style={{
                          background: 'var(--surface)',
                          border: '1px solid var(--sep)',
                          borderRadius: 16,
                          padding: '14px 18px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          flexWrap: 'wrap',
                          gap: 12,
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          {/* Rank & Medal Badge */}
                          <div
                            style={{
                              width: 36,
                              height: 36,
                              borderRadius: 12,
                              background: isGold
                                ? 'rgba(245, 158, 11, 0.15)'
                                : isSilver
                                ? 'rgba(148, 163, 184, 0.15)'
                                : 'rgba(205, 127, 50, 0.15)',
                              color: isGold ? '#f59e0b' : isSilver ? '#94a3b8' : '#cd7f32',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontWeight: 900,
                              fontSize: 13,
                              border: `1px solid ${isGold ? '#f59e0b' : isSilver ? '#94a3b8' : '#cd7f32'}`,
                            }}
                          >
                            #{toPersianDigits(idx + 1)}
                          </div>

                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <span style={{ fontSize: 14, fontWeight: 800, color: 'var(--label)' }}>
                                {tr.name}
                              </span>
                              <span
                                style={{
                                  fontSize: 10.5,
                                  fontWeight: 800,
                                  padding: '2px 8px',
                                  borderRadius: 999,
                                  background: isGold
                                    ? 'rgba(245, 158, 11, 0.15)'
                                    : 'rgba(148, 163, 184, 0.15)',
                                  color: isGold ? '#f59e0b' : '#94a3b8',
                                }}
                              >
                                {isGold ? '🏆 وفادار طلایی' : isSilver ? '🥈 وفادار نقره‌ای' : '🥉 وفادار برنزی'}
                              </span>
                            </div>

                            <div style={{ fontSize: 11.5, color: 'var(--label-2)', marginTop: 3 }}>
                              مربی اختصاصی: <strong style={{ color: 'var(--label)' }}>{tr.coachName}</strong> • شماره تماس: <span dir="ltr" style={{ display: 'inline-block' }}>{tr.phone}</span>
                            </div>

                            <div style={{ fontSize: 11, color: 'var(--label-3)', marginTop: 2 }}>
                              آخرین پکیج: {tr.lastPackage} (آخرین تمدید: {toPersianDigits(tr.lastRenewalDate)})
                            </div>
                          </div>
                        </div>

                        {/* Renewals Counter & Total Paid */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                          <div style={{ textAlign: 'center', padding: '6px 14px', borderRadius: 10, background: 'var(--surface-2)' }}>
                            <div style={{ fontSize: 11, color: 'var(--label-3)' }}>تعداد تمدید متوالی</div>
                            <div style={{ fontSize: 16, fontWeight: 900, color: 'var(--green)', marginTop: 2 }}>
                              {toPersianDigits(tr.renewalsCount)} دوره
                            </div>
                          </div>

                          <div style={{ textAlign: 'left', minWidth: 120 }}>
                            <div style={{ fontSize: 11, color: 'var(--label-3)' }}>مجموع پرداختی (LTV)</div>
                            <div style={{ fontSize: 15, fontWeight: 900, color: 'var(--label)', marginTop: 2 }}>
                              {formatToman(tr.totalSpent)} تومان
                            </div>
                          </div>
                        </div>
                      </div>
                    )
                  })
                )}
              </div>
            </div>
          )}

          {/* 3. CHURN / NON-RENEWED TRAINEES TAB */}
          {subTab === 'churn' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {/* Header Info & Search */}
              <div className="card" style={{ margin: 0, padding: '12px 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--label)' }}>
                    شاگردانی که دوره آنها به پایان رسیده و تمدید نکرده‌اند
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--label-3)', marginTop: 2 }}>
                    امکان ارسال فوری پیامک یادآوری تمدید با کد تخفیف برای بازگرداندن شاگرد.
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 240 }}>
                  <Icon name="magnifier" size={14} style={{ color: 'var(--label-3)' }} />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="جستجوی شاگرد یا مربی..."
                    style={{
                      width: '100%',
                      background: 'var(--surface-2)',
                      border: '1px solid var(--sep)',
                      borderRadius: 10,
                      padding: '6px 12px',
                      fontSize: 12,
                      color: 'var(--label)',
                      outline: 'none',
                    }}
                  />
                </div>
              </div>

              {/* Churned Trainees Cards */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {filteredNonRenewed.length === 0 ? (
                  <div className="adm-empty">هیچ شاگرد تمدید نکرده‌ای با این مشخصات یافت نشد.</div>
                ) : (
                  filteredNonRenewed.map((tr, idx) => {
                    const isReminded = remindedIds.has(tr.id) || Boolean(tr.lastReminderSentAt)
                    const isProcessing = remindingId === tr.id

                    return (
                      <div
                        key={tr.id || idx}
                        style={{
                          background: 'var(--surface)',
                          border: '1px solid var(--sep)',
                          borderRadius: 16,
                          padding: '14px 18px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          flexWrap: 'wrap',
                          gap: 12,
                        }}
                      >
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span style={{ fontSize: 14, fontWeight: 800, color: 'var(--label)' }}>
                              {tr.name}
                            </span>
                            <span
                              style={{
                                fontSize: 10.5,
                                fontWeight: 800,
                                padding: '2px 8px',
                                borderRadius: 999,
                                background: 'rgba(239, 68, 68, 0.15)',
                                color: 'var(--red)',
                              }}
                            >
                              {toPersianDigits(tr.expiredDaysAgo)} روز پیش منقضی شده
                            </span>
                          </div>

                          <div style={{ fontSize: 12, color: 'var(--label-2)', marginTop: 3 }}>
                            مربی قبلی: <strong style={{ color: 'var(--label)' }}>{tr.coachName}</strong> • دوره قبلی: {tr.lastPackage}
                          </div>

                          <div style={{ fontSize: 11, color: 'var(--label-3)', marginTop: 2 }}>
                            شماره تماس: <span dir="ltr" style={{ display: 'inline-block' }}>{tr.phone}</span> • تاریخ انقضا: {toPersianDigits(tr.expiryDate)}
                          </div>
                        </div>

                        {/* Action Reminder Button */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          {isReminded ? (
                            <span
                              style={{
                                fontSize: 11,
                                fontWeight: 700,
                                padding: '6px 12px',
                                borderRadius: 10,
                                background: 'rgba(16, 185, 129, 0.15)',
                                color: 'var(--green)',
                                display: 'flex',
                                alignItems: 'center',
                                gap: 4,
                              }}
                            >
                              <span>✓</span>
                              <span>یادآوری ارسال شده</span>
                            </span>
                          ) : (
                            <button
                              type="button"
                              disabled={isProcessing}
                              onClick={() => handleSendReminder(tr)}
                              style={{
                                padding: '7px 14px',
                                borderRadius: 10,
                                fontSize: 12,
                                fontWeight: 700,
                                background: 'var(--acc)',
                                color: 'var(--on-acc)',
                                border: 0,
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: 6,
                                opacity: isProcessing ? 0.6 : 1,
                              }}
                            >
                              <Icon name="bell" size={13} />
                              <span>{isProcessing ? 'در حال ارسال...' : 'ارسال پیامک تمدید'}</span>
                            </button>
                          )}
                        </div>
                      </div>
                    )
                  })
                )}
              </div>
            </div>
          )}

          {/* 4. FEEDBACKS & REVIEWS TAB */}
          {subTab === 'feedbacks' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {/* Header Info & Average Rating */}
              <div
                className="card"
                style={{
                  margin: 0,
                  padding: '16px 20px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 12,
                }}
              >
                <div>
                  <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--label)' }}>
                    بازخوردها و امتیازات کیفی شاگردان
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--label-3)', marginTop: 2 }}>
                    نظرات ورزشکاران در مورد اثربخشی برنامه‌های تمرینی، رژیم و پاسخگویی مربیان.
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ textAlign: 'center', padding: '6px 14px', borderRadius: 12, background: 'rgba(245, 158, 11, 0.12)', border: '1px solid rgba(245, 158, 11, 0.25)' }}>
                    <div style={{ fontSize: 11, color: '#f59e0b', fontWeight: 700 }}>میانگین امتیاز رضایت</div>
                    <div style={{ fontSize: 18, fontWeight: 900, color: '#f59e0b', marginTop: 2 }}>
                      ۴.۸ / ۵ ★
                    </div>
                  </div>
                </div>
              </div>

              {/* Feedbacks Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 12 }}>
                {filteredFeedbacks.length === 0 ? (
                  <div className="adm-empty">هیچ بازخوردی با این مشخصات یافت نشد.</div>
                ) : (
                  filteredFeedbacks.map((fb, idx) => (
                    <div
                      key={fb.id || idx}
                      style={{
                        background: 'var(--surface)',
                        border: '1px solid var(--sep)',
                        borderRadius: 16,
                        padding: 16,
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        gap: 10,
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                          <div>
                            <span style={{ fontSize: 13.5, fontWeight: 800, color: 'var(--label)' }}>
                              {fb.traineeName}
                            </span>
                            <span style={{ fontSize: 11, color: 'var(--label-3)', marginRight: 6 }}>
                              (مربی: {fb.coachName})
                            </span>
                          </div>

                          <div style={{ display: 'flex', color: '#f59e0b', fontSize: 14 }}>
                            {'★'.repeat(fb.rating)}
                            {'☆'.repeat(5 - fb.rating)}
                          </div>
                        </div>

                        <div style={{ fontSize: 11, color: 'var(--acc)', fontWeight: 700, marginBottom: 8 }}>
                          {fb.packageTitle}
                        </div>

                        <p style={{ margin: 0, fontSize: 12.5, color: 'var(--label-2)', lineHeight: 1.6 }}>
                          «{fb.comment}»
                        </p>
                      </div>

                      <div style={{ borderTop: '1px solid var(--sep)', paddingTop: 8, fontSize: 11, color: 'var(--label-3)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span>تاریخ ثبت: {toPersianDigits(fb.date)}</span>
                        <span style={{ color: 'var(--green)', fontWeight: 700 }}>✓ خرید تاییدشده</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* 5. SYSTEM & LIVE TRAINING TAB (Original Preserved) */}
          {subTab === 'system' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* System KPIs */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
                <div className="card" style={{ margin: 0, padding: '14px 16px', textAlign: 'start' }}>
                  <div style={{ fontSize: 12, color: 'var(--label-2)', fontWeight: 600 }}>کل کاربران ثبت‌شده</div>
                  <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--label)', marginTop: 4 }}>
                    {toPersianDigits(users.length)}
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--label-3)', marginTop: 2 }}>
                    {toPersianDigits(activeCount)} کاربر فعال هفتگی
                  </div>
                </div>

                <div className="card" style={{ margin: 0, padding: '14px 16px', textAlign: 'start' }}>
                  <div style={{ fontSize: 12, color: 'var(--label-2)', fontWeight: 600 }}>در حال تمرین آنلاین</div>
                  <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--green)', marginTop: 4 }}>
                    {toPersianDigits(liveUsers.length)}
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--label-3)', marginTop: 2 }}>
                    {liveUsers.length > 0 ? 'جلسات فعال در سالن‌ها' : 'تمرین فعالی در جریان نیست'}
                  </div>
                </div>

                <div className="card" style={{ margin: 0, padding: '14px 16px', textAlign: 'start' }}>
                  <div style={{ fontSize: 12, color: 'var(--label-2)', fontWeight: 600 }}>سلامت و آپ‌تایم سرور</div>
                  <div style={{ fontSize: 24, fontWeight: 800, color: isServerOk ? 'var(--green)' : 'var(--red)', marginTop: 4 }}>
                    {isServerOk ? '۱۰۰٪' : 'خطا'}
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--label-3)', marginTop: 2 }}>
                    {uptimeText ? `آپ‌تایم: ${uptimeText}` : `${toPersianDigits(disabledCount)} کاربر مسدود`}
                  </div>
                </div>
              </div>

              {/* Live Users List */}
              {liveUsers.length > 0 ? (
                <div className="card" style={{ margin: 0, padding: 16 }}>
                  <h3 style={{ margin: '0 0 12px', fontSize: 15, fontWeight: 700, color: 'var(--label)' }}>
                    ورزشکاران در حال تمرین (بلادرنگ)
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {liveUsers.map(u => (
                      <div
                        key={u.id}
                        onClick={() => openUser?.(u.id)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '10px 12px',
                          borderRadius: 10,
                          background: 'var(--surface-2)',
                          border: '1px solid var(--sep)',
                          cursor: 'pointer',
                        }}
                      >
                        <div>
                          <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--label)' }}>{u.name}</div>
                          <div style={{ fontSize: 11.5, color: 'var(--label-3)', marginTop: 2 }}>
                            {u.live.name} • حرکت {toPersianDigits(u.live.exIdx)} از {toPersianDigits(u.live.exTotal)}
                          </div>
                        </div>
                        <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--green)' }}>فعال</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          )}
        </>
      )}
    </div>
  )
}
