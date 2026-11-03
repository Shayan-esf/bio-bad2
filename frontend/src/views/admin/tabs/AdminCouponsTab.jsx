import React, { useState, useEffect, useMemo } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { useUI } from '@store/ui/useUI.js'
import { api } from '@shared/api/api.js'
import { confirmSheet } from '@app/sheets.jsx'
import { CouponFormModal } from './CouponFormModal.jsx'
import CustomSelect from '../components/CustomSelect.jsx'

function formatToman(num) {
  if (!num || isNaN(num)) return '۰ تومان'
  return toPersianDigits(Number(num).toLocaleString('fa-IR')) + ' تومان'
}

export default function AdminCouponsTab() {
  const toast = useUI(s => s.toast)
  const [coupons, setCoupons] = useState([])
  const [loading, setLoading] = useState(true)
  const [filterQuery, setFilterQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all') // 'all', 'active', 'inactive'
  const [tierFilter, setTierFilter] = useState('all') // 'all', 'plus', 'premium'
  const [modalOpen, setModalOpen] = useState(false)
  const [editingCoupon, setEditingCoupon] = useState(null)

  const fetchCoupons = async () => {
    try {
      setLoading(true)
      const res = await api('/api/admin/coupons')
      setCoupons(res?.coupons || [])
    } catch (err) {
      toast(err.message || 'خطا در دریافت کدهای تخفیف')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCoupons()
  }, [])

  const handleToggleStatus = async (coupon, e) => {
    e?.stopPropagation?.()
    try {
      const newActive = !coupon.active
      await api('/api/admin/coupons/status', {
        method: 'POST',
        body: JSON.stringify({ id: coupon.id, active: newActive }),
      })
      setCoupons(prev => prev.map(c => c.id === coupon.id ? { ...c, active: newActive } : c))
      toast(newActive ? 'کد تخفیف فعال شد' : 'کد تخفیف غیرفعال شد')
    } catch (err) {
      toast(err.message || 'خطا در تغییر وضعیت کد')
    }
  }

  const handleDeleteCoupon = (coupon, e) => {
    e?.stopPropagation?.()
    confirmSheet({
      title: `حذف کد تخفیف ${coupon.code}`,
      message: 'آیا از حذف این کد تخفیف اطمینان دارید؟ این عمل غیرقابل بازگشت است.',
      confirmText: 'حذف کد',
      onConfirm: async () => {
        try {
          await api('/api/admin/coupons/delete', {
            method: 'POST',
            body: JSON.stringify({ id: coupon.id }),
          })
          setCoupons(prev => prev.filter(c => c.id !== coupon.id))
          toast('کد تخفیف با موفقیت حذف شد')
        } catch (err) {
          toast(err.message || 'خطا در حذف کد')
        }
      },
    })
  }

  const handleCopyCode = (code, e) => {
    e?.stopPropagation?.()
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(code)
      toast(`کد ${code} کپی شد`)
    }
  }

  // Summary Metrics
  const stats = useMemo(() => {
    const total = coupons.length
    const active = coupons.filter(c => c.active !== false).length
    const totalUses = coupons.reduce((sum, c) => sum + (c.usedCount || 0), 0)
    const withBonusDays = coupons.filter(c => (c.durationDays || c.bonusDays || 0) > 0).length
    return { total, active, totalUses, withBonusDays }
  }, [coupons])

  // Filtered List
  const filteredCoupons = useMemo(() => {
    return coupons.filter(c => {
      const q = filterQuery.trim().toLowerCase()
      if (q && !c.code.toLowerCase().includes(q) && !(c.title || '').toLowerCase().includes(q)) {
        return false
      }
      if (statusFilter === 'active' && c.active === false) return false
      if (statusFilter === 'inactive' && c.active !== false) return false
      if (tierFilter !== 'all') {
        const tiers = c.applicableTiers || []
        if (tiers.length > 0 && !tiers.includes('all') && !tiers.includes(tierFilter)) {
          return false
        }
      }
      return true
    })
  }, [coupons, filterQuery, statusFilter, tierFilter])

  return (
    <div className="adm-tab-pane" style={{ direction: 'rtl' }}>
      {/* 1. Header Toolbar */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 12,
        marginBottom: 20,
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <h2 style={{ fontSize: 18, fontWeight: 900, color: 'var(--label)', margin: 0 }}>
              مدیریت کدهای تخفیف و جشنواره‌ها
            </h2>
            <span style={{
              padding: '2px 9px',
              borderRadius: 8,
              background: 'color-mix(in srgb, var(--acc) 14%, transparent)',
              color: 'var(--acc)',
              fontSize: 12,
              fontWeight: 800,
            }}>
              {toPersianDigits(coupons.length)} کد
            </span>
          </div>
          <div style={{ fontSize: 12, color: 'var(--label-3)', marginTop: 4 }}>
            تعریف کوپن‌های تخفیف درصدی و ریالی، تعیین سقف استفاده و انقضا برای خرید اشتراک
          </div>
        </div>

        <button
          type="button"
          onClick={() => { setEditingCoupon(null); setModalOpen(true) }}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 7,
            padding: '10px 16px',
            borderRadius: 12,
            background: 'var(--acc)',
            color: 'var(--on-acc)',
            border: 'none',
            fontSize: 13,
            fontWeight: 800,
            cursor: 'pointer',
            boxShadow: '0 4px 14px color-mix(in srgb, var(--acc) 25%, transparent)',
          }}
        >
          <Icon name="plus" size={15} />
          <span>ایجاد کد تخفیف جدید</span>
        </button>
      </div>

      {/* 2. KPI Metrics Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(min(140px, 100%), 1fr))',
        gap: 12,
        marginBottom: 20,
      }}>
        <div style={{
          padding: '14px 16px',
          borderRadius: 14,
          background: 'var(--surface-2)',
          border: '1px solid var(--sep)',
        }}>
          <div style={{ fontSize: 11, color: 'var(--label-3)', fontWeight: 700 }}>کل کدهای تعریف‌شده</div>
          <div style={{ fontSize: 22, fontWeight: 900, color: 'var(--label)', marginTop: 4 }}>
            {toPersianDigits(stats.total)}
          </div>
        </div>

        <div style={{
          padding: '14px 16px',
          borderRadius: 14,
          background: 'var(--surface-2)',
          border: '1px solid var(--sep)',
        }}>
          <div style={{ fontSize: 11, color: 'var(--label-3)', fontWeight: 700 }}>کدهای فعال و در گردش</div>
          <div style={{ fontSize: 22, fontWeight: 900, color: '#10b981', marginTop: 4 }}>
            {toPersianDigits(stats.active)}
          </div>
        </div>

        <div style={{
          padding: '14px 16px',
          borderRadius: 14,
          background: 'var(--surface-2)',
          border: '1px solid var(--sep)',
        }}>
          <div style={{ fontSize: 11, color: 'var(--label-3)', fontWeight: 700 }}>مجموع دفعات استفاده‌شده</div>
          <div style={{ fontSize: 22, fontWeight: 900, color: 'var(--acc)', marginTop: 4 }}>
            {toPersianDigits(stats.totalUses)} بار
          </div>
        </div>

        <div style={{
          padding: '14px 16px',
          borderRadius: 14,
          background: 'var(--surface-2)',
          border: '1px solid var(--sep)',
        }}>
          <div style={{ fontSize: 11, color: 'var(--label-3)', fontWeight: 700 }}>دارای اشتراک هدیه</div>
          <div style={{ fontSize: 22, fontWeight: 900, color: '#d97706', marginTop: 4 }}>
            {toPersianDigits(stats.withBonusDays)} کد
          </div>
        </div>
      </div>

      {/* 3. Search & Filter Bar */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        marginBottom: 16,
        flexWrap: 'wrap',
      }}>
        <div style={{ flex: 1, minWidth: 200, position: 'relative' }}>
          <input
            type="text"
            placeholder="جستجوی کد تخفیف یا نام جشنواره..."
            value={filterQuery}
            onChange={e => setFilterQuery(e.target.value)}
            style={{
              width: '100%',
              padding: '10px 14px',
              borderRadius: 12,
              background: 'var(--surface-2)',
              border: '1px solid var(--sep)',
              fontSize: 13,
              color: 'var(--label)',
              outline: 'none',
              boxSizing: 'border-box',
            }}
          />
        </div>

        <div style={{ width: 160 }}>
          <CustomSelect
            value={tierFilter}
            onChange={e => setTierFilter(e.target.value)}
            options={[
              { value: 'all', label: 'همه پلن‌ها' },
              { value: 'plus', label: 'مشمول پلن پلاس' },
              { value: 'premium', label: 'مشمول پلن پریمیوم' },
            ]}
          />
        </div>

        <div style={{ width: 140 }}>
          <CustomSelect
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            options={[
              { value: 'all', label: 'همه وضعیت‌ها' },
              { value: 'active', label: 'فقط فعال‌ها' },
              { value: 'inactive', label: 'غیرفعال‌ها' },
            ]}
          />
        </div>
      </div>

      {/* 4. Coupons List */}
      {loading ? (
        <div style={{ padding: 40, textAlign: 'center', color: 'var(--label-3)', fontSize: 13 }}>
          در حال بارگذاری کدهای تخفیف...
        </div>
      ) : filteredCoupons.length === 0 ? (
        <div style={{
          padding: '40px 20px',
          textAlign: 'center',
          borderRadius: 16,
          background: 'var(--surface-2)',
          border: '1px dashed var(--sep)',
          color: 'var(--label-3)',
        }}>
          <Icon name="tag" size={32} style={{ opacity: 0.4, marginBottom: 8 }} />
          <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--label)' }}>هیچ کد تخفیفی یافت نشد</div>
          <div style={{ fontSize: 12, marginTop: 4 }}>
            برای ایجاد اولین کوپن تخفیف روی دکمه «ایجاد کد تخفیف جدید» کلیک کنید.
          </div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(280px, 100%), 1fr))', gap: 12 }}>
          {filteredCoupons.map(c => {
            const isPercent = (c.discountType || c.type) === 'percent'
            const val = c.discountValue ?? c.value ?? 0
            const discountLabel = isPercent ? `${toPersianDigits(val)}٪ تخفیف` : formatToman(val)
            const minOrder = c.minOrderAmount ?? c.minAmount ?? 0
            const bonusDays = Number(c.durationDays ?? c.bonusDays) || 0
            const tiers = c.applicableTiers || []
            const cycles = c.applicableCycles || []
            const used = c.usedCount || 0
            const max = c.maxUses
            const isExpired = c.expiresAt && new Date(c.expiresAt) < new Date()
            const isLimitReached = max && used >= max

            const isPlusOnly = tiers.length === 1 && tiers[0] === 'plus'
            const isPremiumOnly = tiers.length === 1 && tiers[0] === 'premium'
            const isMonthlyOnly = cycles.length === 1 && cycles[0] === 'monthly'
            const isHalfYearOnly = cycles.length === 1 && cycles[0] === 'halfYear'

            return (
              <div
                key={c.id}
                style={{
                  padding: '16px 18px',
                  borderRadius: 16,
                  background: 'var(--surface-2)',
                  border: '1px solid var(--sep)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                  position: 'relative',
                  opacity: (c.active === false || isExpired || isLimitReached) ? 0.75 : 1,
                }}
              >
                {/* Top Row: Code & Badge */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span
                      onClick={e => handleCopyCode(c.code, e)}
                      title="برای کپی کلیک کنید"
                      style={{
                        padding: '4px 10px',
                        borderRadius: 8,
                        background: 'var(--surface)',
                        border: '1px solid var(--sep)',
                        fontSize: 14,
                        fontWeight: 900,
                        color: 'var(--acc)',
                        fontFamily: 'monospace',
                        letterSpacing: '0.04em',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                      }}
                    >
                      <span>{c.code}</span>
                      <Icon name="copy" size={12} style={{ opacity: 0.6 }} />
                    </span>

                    <span style={{
                      padding: '3px 8px',
                      borderRadius: 6,
                      fontSize: 11,
                      fontWeight: 800,
                      background: isPercent ? 'rgba(16, 185, 129, 0.12)' : 'rgba(2, 132, 199, 0.12)',
                      color: isPercent ? '#10b981' : '#0284c7',
                    }}>
                      {discountLabel}
                    </span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    {isExpired ? (
                      <span style={{ fontSize: 10.5, fontWeight: 800, color: '#ef4444' }}>منقضی شده</span>
                    ) : isLimitReached ? (
                      <span style={{ fontSize: 10.5, fontWeight: 800, color: '#f59e0b' }}>تکمیل ظرفیت</span>
                    ) : c.active === false ? (
                      <span style={{ fontSize: 10.5, fontWeight: 800, color: 'var(--label-3)' }}>غیرفعال</span>
                    ) : (
                      <span style={{ fontSize: 10.5, fontWeight: 800, color: '#10b981' }}>فعال</span>
                    )}
                  </div>
                </div>

                {/* Condition Badges: Tiers, Cycles, Bonus Days */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                  {/* Tier Badge */}
                  {isPlusOnly ? (
                    <span style={{
                      padding: '2px 8px',
                      borderRadius: 6,
                      fontSize: 10.5,
                      fontWeight: 800,
                      background: 'rgba(2, 132, 199, 0.12)',
                      color: '#0284c7',
                    }}>
                      فقط پلن پلاس
                    </span>
                  ) : isPremiumOnly ? (
                    <span style={{
                      padding: '2px 8px',
                      borderRadius: 6,
                      fontSize: 10.5,
                      fontWeight: 800,
                      background: 'rgba(139, 92, 246, 0.12)',
                      color: '#8b5cf6',
                    }}>
                      فقط پلن پریمیوم
                    </span>
                  ) : (
                    <span style={{
                      padding: '2px 8px',
                      borderRadius: 6,
                      fontSize: 10.5,
                      fontWeight: 700,
                      background: 'var(--surface-3)',
                      color: 'var(--label-2)',
                    }}>
                      همه پلن‌ها
                    </span>
                  )}

                  {/* Bonus Duration Days */}
                  {bonusDays > 0 && (
                    <span style={{
                      padding: '2px 8px',
                      borderRadius: 6,
                      fontSize: 10.5,
                      fontWeight: 800,
                      background: 'rgba(245, 158, 11, 0.14)',
                      color: '#d97706',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                    }}>
                      <Icon name="sparkles" size={11} />
                      <span>+{toPersianDigits(bonusDays)} روز هدیه</span>
                    </span>
                  )}

                  {/* Cycle Restriction */}
                  {isMonthlyOnly && (
                    <span style={{
                      padding: '2px 7px',
                      borderRadius: 6,
                      fontSize: 10,
                      fontWeight: 700,
                      background: 'var(--surface)',
                      color: 'var(--label-3)',
                      border: '1px solid var(--sep)',
                    }}>
                      فقط دوره ماهانه
                    </span>
                  )}
                  {isHalfYearOnly && (
                    <span style={{
                      padding: '2px 7px',
                      borderRadius: 6,
                      fontSize: 10,
                      fontWeight: 700,
                      background: 'var(--surface)',
                      color: 'var(--label-3)',
                      border: '1px solid var(--sep)',
                    }}>
                      فقط دوره ۶ ماهه
                    </span>
                  )}
                </div>

                {/* Middle: Title & Meta */}
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--label)' }}>
                    {c.title || 'تخفیف عمومی'}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--label-3)', marginTop: 4, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                    {minOrder > 0 && (
                      <span>حداقل خرید: {formatToman(minOrder)}</span>
                    )}
                    {c.expiresAt ? (
                      <span>انقضا: {toPersianDigits(new Date(c.expiresAt).toLocaleDateString('fa-IR'))}</span>
                    ) : (
                      <span>بدون انقضا</span>
                    )}
                  </div>
                </div>

                {/* Usage Progress bar */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--label-2)', marginBottom: 4 }}>
                    <span>استفاده:</span>
                    <span>
                      {max ? `${toPersianDigits(used)} از ${toPersianDigits(max)} بار` : `${toPersianDigits(used)} بار (نامحدود)`}
                    </span>
                  </div>
                  {max && (
                    <div style={{ height: 5, borderRadius: 3, background: 'var(--surface-3)', overflow: 'hidden' }}>
                      <div style={{
                        height: '100%',
                        width: `${Math.min(100, (used / max) * 100)}%`,
                        background: used >= max ? '#ef4444' : 'var(--acc)',
                        borderRadius: 3,
                      }} />
                    </div>
                  )}
                </div>

                {/* Bottom Actions */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingTop: 8,
                  borderTop: '1px solid var(--sep)',
                }}>
                  <button
                    type="button"
                    onClick={e => handleToggleStatus(c, e)}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      fontSize: 12,
                      fontWeight: 700,
                      color: c.active !== false ? 'var(--label-2)' : '#10b981',
                      cursor: 'pointer',
                      padding: 0,
                    }}
                  >
                    {c.active !== false ? 'غیرفعال‌سازی' : 'فعال‌سازی مجدد'}
                  </button>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <button
                      type="button"
                      onClick={() => { setEditingCoupon(c); setModalOpen(true) }}
                      style={{
                        padding: '5px 10px',
                        borderRadius: 8,
                        background: 'var(--surface)',
                        border: '1px solid var(--sep)',
                        color: 'var(--label)',
                        fontSize: 11.5,
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      ویرایش
                    </button>

                    <button
                      type="button"
                      onClick={e => handleDeleteCoupon(c, e)}
                      style={{
                        padding: '5px 10px',
                        borderRadius: 8,
                        background: 'rgba(239, 68, 68, 0.08)',
                        border: '1px solid rgba(239, 68, 68, 0.2)',
                        color: '#ef4444',
                        fontSize: 11.5,
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      حذف
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Modal */}
      {modalOpen && (
        <CouponFormModal
          coupon={editingCoupon}
          onClose={() => setModalOpen(false)}
          onSaved={fetchCoupons}
        />
      )}
    </div>
  )
}
