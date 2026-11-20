import React, { useState, useEffect, useMemo } from 'react'
import AdminSubscription from '../AdminSubscription.jsx'
import AdminSubscriptionCodes from './AdminSubscriptionCodes.jsx'
import AdminSubscriptionReceiptsPanel from './AdminSubscriptionReceiptsPanel.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { BIOPOD_ADDONS, ADDON_ACCESS, ADDON_GROUPS } from '@domains/addons/lib/addons-data.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { formatToman } from '@shared/lib/i18n/format.js'
import { api } from '@shared/api/api.js'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import {
  getActiveModuleTiers,
  saveAdminSubscriptionConfig,
} from '@domains/subscription/lib/subscription.js'
import {
  subscriptionHistoryBucket,
  subscriptionHistoryStatusLabel,
  summarizeSubscriptionHistory,
} from '@domains/subscription/lib/admin-subscription.js'
import { confirmSheet } from '@app/sheets.jsx'

export default function AdminSubscriptionsTab() {
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)

  const [subTab, setSubTab] = useState('plans') // plans | receipts | codes | addons | history

  // Subscription Receipts State
  const [receiptsList, setReceiptsList] = useState([])
  const [loadingReceipts, setLoadingReceipts] = useState(false)

  const loadReceipts = async () => {
    try {
      setLoadingReceipts(true)
      const res = await api('/api/admin/subscription-receipts')
      if (res?.receipts) {
        setReceiptsList(res.receipts)
      }
    } catch {
      // Mock fallback if needed
    } finally {
      setLoadingReceipts(false)
    }
  }

  useEffect(() => {
    loadReceipts()
  }, [])

  // Opening the receipts tab always pulls the queue, so a receipt sent while the console
  // was already open shows up without a page reload.
  useEffect(() => {
    if (subTab === 'receipts') loadReceipts()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subTab])

  const handleApproveReceipt = async receipt => {
    try {
      await api('/api/admin/subscription-receipts/review', {
        method: 'POST',
        body: JSON.stringify({ receiptId: receipt.id, action: 'approve' }),
      })
      toast('رسید تایید شد و اشتراک کاربر فعال شد.')
      loadReceipts()
    } catch (err) {
      toast('خطا در تایید رسید: ' + (err.message || 'ناموفق'))
    }
  }

  const handleRejectReceipt = async (receipt, rejectReason) => {
    try {
      await api('/api/admin/subscription-receipts/review', {
        method: 'POST',
        body: JSON.stringify({ receiptId: receipt.id, action: 'reject', rejectReason }),
      })
      toast('رسید واریزی رد شد.')
      loadReceipts()
    } catch (err) {
      toast('خطا در رد رسید: ' + (err.message || 'ناموفق'))
    }
  }

  const handleSaveBankInfo = newBankInfo => {
    update(draft => {
      draft.subscriptionBankInfo = newBankInfo
    })
    toast('مشخصات حساب بانکی ادمین ذخیره شد.')
  }

  const pendingReceiptsCount = receiptsList.filter(r => r.status === 'pending').length

  // Module Tier Matrix State
  const [moduleTiers, setModuleTiers] = useState(() => getActiveModuleTiers(S) || {})
  const [dirtyAddons, setDirtyAddons] = useState(false)
  const [savingAddons, setSavingAddons] = useState(false)
  const [addonSearch, setAddonSearch] = useState('')
  const [addonTierFilter, setAddonTierFilter] = useState('all') // all | basic | plus | premium
  const [addonGroupFilter, setAddonGroupFilter] = useState('all')

  useEffect(() => {
    api('/api/admin/subscriptions')
      .then(res => {
        if (res?.config?.moduleTiers) {
          setModuleTiers(res.config.moduleTiers)
          saveAdminSubscriptionConfig(update, { moduleTiers: res.config.moduleTiers })
        }
      })
      .catch(() => {})
  }, [update])

  // Subscription History State
  const [historyList, setHistoryList] = useState([])
  const [loadingHistory, setLoadingHistory] = useState(false)
  const [historyFilter, setHistoryFilter] = useState('all') // all | active | pending | closed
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

  // The history tab used to read `activeCount` / `totalRevenue` from nowhere, so opening it threw
  // a ReferenceError and the error boundary replaced the tab. Both now come from one pass over
  // the loaded rows.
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

  const getEffectiveTiers = addonId => {
    if (moduleTiers[addonId] && Array.isArray(moduleTiers[addonId])) {
      return moduleTiers[addonId]
    }
    const addon = BIOPOD_ADDONS.find(a => a.id === addonId)
    const acc = addon?.access || 'free'
    if (acc === 'free') return ['basic', 'plus', 'premium']
    if (acc === 'plus') return ['plus', 'premium']
    return ['premium']
  }

  const handleToggleAddonTier = (addonId, tierId) => {
    const current = getEffectiveTiers(addonId)
    let next
    if (current.includes(tierId)) {
      next = current.filter(t => t !== tierId)
    } else {
      next = [...current, tierId]
    }
    setModuleTiers(prev => ({
      ...prev,
      [addonId]: next,
    }))
    setDirtyAddons(true)
  }

  const handleSetAddonPreset = (addonId, preset) => {
    let next = []
    if (preset === 'all') next = ['basic', 'plus', 'premium']
    else if (preset === 'plus') next = ['plus', 'premium']
    else if (preset === 'premium') next = ['premium']
    else if (preset === 'none') next = []

    setModuleTiers(prev => ({
      ...prev,
      [addonId]: next,
    }))
    setDirtyAddons(true)
  }

  const handleSetAllAddons = preset => {
    const next = {}
    BIOPOD_ADDONS.forEach(a => {
      if (preset === 'all_free') {
        next[a.id] = ['basic', 'plus', 'premium']
      } else if (preset === 'default') {
        const acc = a.access || 'free'
        next[a.id] = acc === 'free' ? ['basic', 'plus', 'premium'] : (acc === 'plus' ? ['plus', 'premium'] : ['premium'])
      }
    })
    setModuleTiers(next)
    setDirtyAddons(true)
    toast(preset === 'all_free' ? 'همه ماژول‌ها برای تمامی پلن‌ها آزاد شدند.' : 'ماتریس به تنظیمات پیش‌فرض کارخانه بازنشانی شد.')
  }

  const handleSaveModuleTiers = async () => {
    try {
      setSavingAddons(true)
      saveAdminSubscriptionConfig(update, { moduleTiers })
      const res = await api('/api/admin/subscriptions')
      const existingConfig = res?.config || {}
      await api('/api/admin/subscriptions/save', {
        method: 'POST',
        body: JSON.stringify({
          config: {
            ...existingConfig,
            moduleTiers,
          },
        }),
      })
      setDirtyAddons(false)
      toast('ماتریس دسترسی پلن‌های ماژول‌ها در سرور ذخیره شد.')
    } catch (err) {
      toast('خطا در ذخیره ماتریس: ' + (err.message || 'ناموفق'))
    } finally {
      setSavingAddons(false)
    }
  }

  const handleResetModuleTiers = () => {
    confirmSheet({
      title: 'بازنشانی ماتریس ماژول‌ها به پیش‌فرض؟',
      message: 'سطح دسترسی تمام ماژول‌ها به مقادیر پیش‌فرض کارخانه بازمی‌گردد.',
      confirmText: 'بازنشانی به پیش‌فرض',
      danger: true,
      onConfirm: () => {
        handleSetAllAddons('default')
      },
    })
  }

  const getTierStatusMeta = tiers => {
    if (tiers.includes('basic') && tiers.includes('plus') && tiers.includes('premium')) {
      return {
        label: 'رایگان برای همه پلن‌ها',
        badge: 'پایه (عمومی)',
        color: '#10B981',
        bg: 'rgba(16, 185, 129, 0.1)',
        border: 'rgba(16, 185, 129, 0.25)',
      }
    }
    if (!tiers.includes('basic') && tiers.includes('plus') && tiers.includes('premium')) {
      return {
        label: 'پلن پلاس و پریمیوم',
        badge: 'پلاس به بالا',
        color: '#0284C7',
        bg: 'rgba(2, 132, 199, 0.1)',
        border: 'rgba(2, 132, 199, 0.25)',
      }
    }
    if (!tiers.includes('basic') && !tiers.includes('plus') && tiers.includes('premium')) {
      return {
        label: 'انحصاری پلن پریمیوم',
        badge: 'فقط پریمیوم',
        color: '#8B5CF6',
        bg: 'rgba(139, 92, 246, 0.1)',
        border: 'rgba(139, 92, 246, 0.25)',
      }
    }
    if (tiers.length === 0) {
      return {
        label: 'غیرفعال در همه پلن‌ها',
        badge: 'غیرفعال',
        color: '#ef4444',
        bg: 'rgba(239, 68, 68, 0.1)',
        border: 'rgba(239, 68, 68, 0.25)',
      }
    }
    const names = []
    if (tiers.includes('basic')) names.push('پایه')
    if (tiers.includes('plus')) names.push('پلاس')
    if (tiers.includes('premium')) names.push('پریمیوم')
    return {
      label: `شخصی‌سازی شده (${names.join(' + ')})`,
      badge: names.join(' + '),
      color: '#f59e0b',
      bg: 'rgba(245, 158, 11, 0.1)',
      border: 'rgba(245, 158, 11, 0.25)',
    }
  }

  const basicCount = BIOPOD_ADDONS.filter(a => getEffectiveTiers(a.id).includes('basic')).length
  const plusOnlyCount = BIOPOD_ADDONS.filter(a => !getEffectiveTiers(a.id).includes('basic') && getEffectiveTiers(a.id).includes('plus')).length
  const premiumOnlyCount = BIOPOD_ADDONS.filter(a => !getEffectiveTiers(a.id).includes('basic') && !getEffectiveTiers(a.id).includes('plus') && getEffectiveTiers(a.id).includes('premium')).length

  const filteredAddons = BIOPOD_ADDONS.filter(addon => {
    if (addonSearch.trim()) {
      const q = addonSearch.trim().toLowerCase()
      const match =
        addon.name?.toLowerCase().includes(q) ||
        addon.englishName?.toLowerCase().includes(q) ||
        addon.tagline?.toLowerCase().includes(q) ||
        addon.id?.toLowerCase().includes(q)
      if (!match) return false
    }
    if (addonGroupFilter !== 'all' && addon.group !== addonGroupFilter) {
      return false
    }
    if (addonTierFilter !== 'all') {
      const tiers = getEffectiveTiers(addon.id)
      if (addonTierFilter === 'basic' && !tiers.includes('basic')) return false
      if (addonTierFilter === 'plus' && (!tiers.includes('plus') || tiers.includes('basic'))) return false
      if (addonTierFilter === 'premium' && (tiers.includes('basic') || tiers.includes('plus') || !tiers.includes('premium'))) return false
    }
    return true
  })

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
              className={`chip ${subTab === 'receipts' ? 'on' : ''}`}
              onClick={() => setSubTab('receipts')}
              style={{ position: 'relative' }}
            >
              <Icon name="camera" size={14} />
              <span>فیش‌های واریزی</span>
              {pendingReceiptsCount > 0 && (
                <span
                  style={{
                    background: '#f59e0b',
                    color: '#000',
                    fontSize: 10,
                    fontWeight: 900,
                    padding: '1px 6px',
                    borderRadius: 99,
                    marginInlineStart: 4,
                  }}
                >
                  {toPersianDigits(pendingReceiptsCount)}
                </span>
              )}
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
      ) : subTab === 'receipts' ? (
        <AdminSubscriptionReceiptsPanel
          receipts={receiptsList}
          loading={loadingReceipts}
          onRefresh={loadReceipts}
          onApprove={handleApproveReceipt}
          onReject={handleRejectReceipt}
          bankInfo={S?.subscriptionBankInfo}
          onSaveBankInfo={handleSaveBankInfo}
        />
      ) : subTab === 'codes' ? (
        <AdminSubscriptionCodes />
      ) : subTab === 'history' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Summary KPIs */}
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

          {/* Filter & Search Bar */}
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
                const bucket = subscriptionHistoryBucket(sub.status)
                const isActive = bucket === 'active'
                const isPending = bucket === 'pending'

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
                            {subscriptionHistoryStatusLabel(sub.status)}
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
                          {formatToman(sub.finalPrice ?? sub.originalPrice)}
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
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* 1. Summary KPIs for Addon Matrix */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
            <div className="card" style={{ margin: 0, padding: '14px 18px', background: 'var(--surface)' }}>
              <div style={{ fontSize: 11.5, color: 'var(--label-3)' }}>کل ماژول‌های فعال کلاینت</div>
              <div style={{ fontSize: 22, fontWeight: 900, color: 'var(--label)', marginTop: 4 }}>
                {toPersianDigits(BIOPOD_ADDONS.length)} ماژول
              </div>
            </div>

            <div className="card" style={{ margin: 0, padding: '14px 18px', background: 'var(--surface)' }}>
              <div style={{ fontSize: 11.5, color: '#10b981', display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#10b981' }} />
                <span>رایگان برای همه (پلن پایه)</span>
              </div>
              <div style={{ fontSize: 22, fontWeight: 900, color: '#10b981', marginTop: 4 }}>
                {toPersianDigits(basicCount)} ماژول
              </div>
            </div>

            <div className="card" style={{ margin: 0, padding: '14px 18px', background: 'var(--surface)' }}>
              <div style={{ fontSize: 11.5, color: '#0284c7', display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#0284c7' }} />
                <span>اشتراک پلاس به بالا</span>
              </div>
              <div style={{ fontSize: 22, fontWeight: 900, color: '#0284c7', marginTop: 4 }}>
                {toPersianDigits(plusOnlyCount)} ماژول
              </div>
            </div>

            <div className="card" style={{ margin: 0, padding: '14px 18px', background: 'var(--surface)' }}>
              <div style={{ fontSize: 11.5, color: '#8b5cf6', display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#8b5cf6' }} />
                <span>انحصاری پلن پریمیوم (VIP)</span>
              </div>
              <div style={{ fontSize: 22, fontWeight: 900, color: '#8b5cf6', marginTop: 4 }}>
                {toPersianDigits(premiumOnlyCount)} ماژول
              </div>
            </div>
          </div>

          {/* 2. Control Toolbar & Filters */}
          <div className="card" style={{ margin: 0, padding: '16px 20px', borderColor: dirtyAddons ? '#0284c7' : undefined }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 14 }}>
              <div>
                <h3 style={{ margin: 0, fontSize: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span>ماتریس تخصیص ماژول‌ها به پلن‌ها (تیک سه‌تایی)</span>
                  {dirtyAddons && (
                    <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 999, background: 'rgba(2, 132, 199, 0.15)', color: '#0284c7', fontWeight: 800 }}>
                      تغییرات ذخیره‌نشده
                    </span>
                  )}
                </h3>
                <div className="adm-lead" style={{ margin: '4px 0 0' }}>
                  برای هر ماژول مشخص کنید کدام پلن‌ها (پایه، پلاس، پریمیوم) مجاز به استفاده هستند.
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={handleResetModuleTiers}
                  style={{
                    padding: '8px 14px',
                    borderRadius: 10,
                    border: '1px solid var(--sep)',
                    background: 'var(--surface-2)',
                    color: 'var(--label-2)',
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <Icon name="arrowRotateLeft" size={13} />
                  <span>پیش‌فرض کارخانه</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleSetAllAddons('all_free')}
                  style={{
                    padding: '8px 14px',
                    borderRadius: 10,
                    border: '1px solid rgba(16, 185, 129, 0.3)',
                    background: 'rgba(16, 185, 129, 0.1)',
                    color: '#10b981',
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <Icon name="check" size={13} />
                  <span>آزادسازی همه برای پایه</span>
                </button>

                <button
                  type="button"
                  disabled={savingAddons}
                  onClick={handleSaveModuleTiers}
                  style={{
                    padding: '8px 18px',
                    borderRadius: 10,
                    border: 'none',
                    background: dirtyAddons ? '#0284c7' : 'var(--surface-3)',
                    color: dirtyAddons ? '#ffffff' : 'var(--label-3)',
                    fontSize: 13,
                    fontWeight: 800,
                    cursor: savingAddons ? 'wait' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    boxShadow: dirtyAddons ? '0 4px 14px rgba(2, 132, 199, 0.35)' : 'none',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <Icon name="check" size={14} />
                  <span>{savingAddons ? 'در حال ثبت...' : 'ذخیره ماتریس دسترسی'}</span>
                </button>
              </div>
            </div>

            {/* Filters Row */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, borderTop: '1px solid var(--sep)', paddingTop: 14 }}>
              {/* Plan filter chips */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 11.5, color: 'var(--label-3)', fontWeight: 700 }}>فیلتر پلن:</span>
                {[
                  { id: 'all', label: `همه (${toPersianDigits(BIOPOD_ADDONS.length)})` },
                  { id: 'basic', label: `رایگان پایه (${toPersianDigits(basicCount)})` },
                  { id: 'plus', label: `پلاس (${toPersianDigits(plusOnlyCount)})` },
                  { id: 'premium', label: `پریمیوم (${toPersianDigits(premiumOnlyCount)})` },
                ].map(f => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setAddonTierFilter(f.id)}
                    style={{
                      padding: '4px 10px',
                      borderRadius: 8,
                      border: '1px solid var(--sep)',
                      fontSize: 11.5,
                      fontWeight: 700,
                      cursor: 'pointer',
                      background: addonTierFilter === f.id ? 'var(--acc)' : 'var(--surface-2)',
                      color: addonTierFilter === f.id ? 'var(--on-acc)' : 'var(--label-2)',
                    }}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {/* Search box */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 240, flex: '1 1 240px' }}>
                <Icon name="magnifier" size={14} style={{ color: 'var(--label-3)' }} />
                <input
                  type="text"
                  value={addonSearch}
                  onChange={e => setAddonSearch(e.target.value)}
                  placeholder="جستجوی نام یا شناسه ماژول..."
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
          </div>

          {/* 3. Addon Cards Matrix Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 14 }}>
            {filteredAddons.map(addon => {
              const currentTiers = getEffectiveTiers(addon.id)
              const statusMeta = getTierStatusMeta(currentTiers)

              return (
                <div
                  key={addon.id}
                  style={{
                    padding: 16,
                    borderRadius: 16,
                    background: 'var(--surface)',
                    border: '1px solid var(--sep)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: 14,
                    boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
                  }}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {/* Header Row */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                        <div
                          style={{
                            width: 36,
                            height: 36,
                            borderRadius: 10,
                            background: statusMeta.bg,
                            color: statusMeta.color,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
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

                      {/* Status Badge */}
                      <span
                        style={{
                          fontSize: 11,
                          fontWeight: 800,
                          padding: '3px 9px',
                          borderRadius: 999,
                          background: statusMeta.bg,
                          color: statusMeta.color,
                          border: `1px solid ${statusMeta.border}`,
                          flexShrink: 0,
                        }}
                      >
                        {statusMeta.badge}
                      </span>
                    </div>

                    {/* Tagline */}
                    <div style={{ fontSize: 12.5, color: 'var(--label-2)', lineHeight: 1.45 }}>
                      {addon.tagline}
                    </div>
                  </div>

                  {/* 3-Tier Checkbox Selector Panel ("تیک سه‌تایی") */}
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 8,
                      padding: 12,
                      borderRadius: 12,
                      background: 'var(--surface-2)',
                      border: '1px solid var(--sep)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: 11.5, fontWeight: 800, color: 'var(--label)' }}>
                        پلن‌های مجاز (تیک سه‌تایی):
                      </span>

                      {/* Quick 1-click Preset Pills */}
                      <div style={{ display: 'flex', gap: 4 }}>
                        <button
                          type="button"
                          onClick={() => handleSetAddonPreset(addon.id, 'all')}
                          style={{
                            padding: '2px 6px',
                            borderRadius: 6,
                            fontSize: 10,
                            fontWeight: 700,
                            background: 'rgba(16, 185, 129, 0.1)',
                            color: '#10b981',
                            border: '1px solid rgba(16, 185, 129, 0.25)',
                            cursor: 'pointer',
                          }}
                          title="فعال برای همه پلن‌ها"
                        >
                          همه
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSetAddonPreset(addon.id, 'plus')}
                          style={{
                            padding: '2px 6px',
                            borderRadius: 6,
                            fontSize: 10,
                            fontWeight: 700,
                            background: 'rgba(2, 132, 199, 0.1)',
                            color: '#0284c7',
                            border: '1px solid rgba(2, 132, 199, 0.25)',
                            cursor: 'pointer',
                          }}
                          title="پلاس و پریمیوم"
                        >
                          پلاس+
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSetAddonPreset(addon.id, 'premium')}
                          style={{
                            padding: '2px 6px',
                            borderRadius: 6,
                            fontSize: 10,
                            fontWeight: 700,
                            background: 'rgba(139, 92, 246, 0.1)',
                            color: '#8b5cf6',
                            border: '1px solid rgba(139, 92, 246, 0.25)',
                            cursor: 'pointer',
                          }}
                          title="فقط پریمیوم"
                        >
                          پریمیوم
                        </button>
                      </div>
                    </div>

                    {/* 3 Interactive Tier Checkboxes */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6 }}>
                      {[
                        { id: 'basic', label: 'پایه', color: '#10B981', bg: 'rgba(16, 185, 129, 0.12)' },
                        { id: 'plus', label: 'پلاس', color: '#0284C7', bg: 'rgba(2, 132, 199, 0.12)' },
                        { id: 'premium', label: 'پریمیوم', color: '#8B5CF6', bg: 'rgba(139, 92, 246, 0.12)' },
                      ].map(tierOption => {
                        const isChecked = currentTiers.includes(tierOption.id)
                        return (
                          <button
                            key={tierOption.id}
                            type="button"
                            onClick={() => handleToggleAddonTier(addon.id, tierOption.id)}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: 6,
                              padding: '7px 8px',
                              borderRadius: 8,
                              border: `1.5px solid ${isChecked ? tierOption.color : 'var(--sep)'}`,
                              background: isChecked ? tierOption.bg : 'var(--surface)',
                              color: isChecked ? tierOption.color : 'var(--label-3)',
                              fontWeight: 800,
                              fontSize: 12,
                              cursor: 'pointer',
                              transition: 'all 0.15s ease',
                            }}
                          >
                            <span
                              style={{
                                width: 15,
                                height: 15,
                                borderRadius: 4,
                                border: `1.5px solid ${isChecked ? tierOption.color : 'var(--label-3)'}`,
                                background: isChecked ? tierOption.color : 'transparent',
                                color: '#ffffff',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: 10,
                                flexShrink: 0,
                              }}
                            >
                              {isChecked && '✓'}
                            </span>
                            <span>{tierOption.label}</span>
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {/* Card Footer */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid var(--sep)', paddingTop: 10, fontSize: 11.5, color: 'var(--label-3)' }}>
                    <span>نصب‌ها: {toPersianDigits(addon.installs || 0)} کاربر</span>
                    <span style={{ fontFamily: 'monospace', fontSize: 11 }}>{addon.id}</span>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Floating Sticky Save Bar (appears when changes are unsaved) */}
          {dirtyAddons && (
            <div
              style={{
                position: 'fixed',
                bottom: 24,
                left: '50%',
                transform: 'translateX(-50%)',
                background: 'var(--surface)',
                border: '1px solid #0284c7',
                borderRadius: 16,
                padding: '10px 20px',
                boxShadow: '0 10px 30px rgba(0,0,0,0.25)',
                zIndex: 90,
                display: 'flex',
                alignItems: 'center',
                gap: 14,
              }}
            >
              <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--label)' }}>
                تغییرات ماتریس پلن‌های ماژول ذخیره نشده است.
              </div>
              <button
                type="button"
                disabled={savingAddons}
                onClick={handleSaveModuleTiers}
                style={{
                  padding: '8px 20px',
                  borderRadius: 10,
                  border: 'none',
                  background: '#0284c7',
                  color: '#ffffff',
                  fontSize: 13,
                  fontWeight: 800,
                  cursor: savingAddons ? 'wait' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  boxShadow: '0 4px 14px rgba(2, 132, 199, 0.4)',
                }}
              >
                <Icon name="check" size={14} />
                <span>{savingAddons ? 'در حال ثبت...' : 'ذخیره تغییرات'}</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
