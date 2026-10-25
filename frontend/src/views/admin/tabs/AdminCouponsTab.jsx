import React, { useState, useEffect, useMemo } from 'react'
import Icon from '../../../components/ui/Icon.jsx'
import { toPersianDigits } from '../../../lib/i18n/persian-date.js'
import { useUI } from '../../../store/ui/useUI.js'
import { api } from '../../../lib/api/api.js'
import { confirmSheet } from '../../../sheets.jsx'

function formatToman(num) {
  if (!num || isNaN(num)) return '۰ تومان'
  return toPersianDigits(Number(num).toLocaleString('fa-IR')) + ' تومان'
}

function CustomSelect({ value, onChange, options = [], style, ...props }) {
  return (
    <div style={{ position: 'relative', width: '100%', ...style }}>
      <select
        value={value}
        onChange={onChange}
        style={{
          width: '100%',
          padding: '10px 14px 10px 36px',
          borderRadius: 12,
          background: 'var(--surface-2, var(--surface))',
          border: '1.5px solid var(--sep)',
          fontSize: 13,
          fontWeight: 600,
          color: 'var(--label)',
          outline: 'none',
          appearance: 'none',
          WebkitAppearance: 'none',
          cursor: 'pointer',
          boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
        }}
        {...props}
      >
        {options.map(opt => (
          <option key={opt.value} value={opt.value} style={{ background: 'var(--surface)', color: 'var(--label)' }}>
            {opt.label}
          </option>
        ))}
      </select>
      <div
        style={{
          position: 'absolute',
          top: '50%',
          left: 12,
          transform: 'translateY(-50%)',
          pointerEvents: 'none',
          color: 'var(--label-2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon name="chevronDown" size={13} />
      </div>
    </div>
  )
}

function CouponFormModal({ coupon, onClose, onSaved }) {
  const toast = useUI(s => s.toast)
  const [code, setCode] = useState(coupon?.code || '')
  const [title, setTitle] = useState(coupon?.title || '')
  const [type, setType] = useState(coupon?.type || 'percent') // 'percent' or 'fixed'
  const [value, setValue] = useState(coupon?.value || 20)
  const [maxUses, setMaxUses] = useState(coupon?.maxUses || 50)
  const [minAmount, setMinAmount] = useState(coupon?.minAmount || 0)
  const [expiresAt, setExpiresAt] = useState(coupon?.expiresAt ? new Date(coupon.expiresAt).toISOString().split('T')[0] : '')
  const [active, setActive] = useState(coupon?.active !== false)
  const [saving, setSaving] = useState(false)

  const handleSubmit = async e => {
    e.preventDefault()
    const cleanCode = code.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '')
    if (!cleanCode) {
      toast('لطفاً کد تخفیف را وارد کنید')
      return
    }
    if (!value || Number(value) <= 0) {
      toast('مقدار تخفیف باید بزرگتر از صفر باشد')
      return
    }
    if (type === 'percent' && Number(value) > 100) {
      toast('درصد تخفیف نمی‌تواند بیش از ۱۰۰ درصد باشد')
      return
    }

    try {
      setSaving(true)
      const payload = {
        id: coupon?.id || undefined,
        code: cleanCode,
        title: title.trim() || undefined,
        type,
        value: Number(value),
        maxUses: maxUses ? Number(maxUses) : null,
        minAmount: minAmount ? Number(minAmount) : 0,
        expiresAt: expiresAt ? new Date(expiresAt).toISOString() : null,
        active,
      }

      await api('/api/admin/coupons', {
        method: 'POST',
        body: JSON.stringify(payload),
      })

      toast(coupon ? 'کد تخفیف با موفقیت بروزرسانی شد' : 'کد تخفیف جدید با موفقیت ایجاد شد')
      onSaved()
      onClose()
    } catch (err) {
      toast(err.message || 'خطا در ذخیره کد تخفیف')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: 'rgba(0, 0, 0, 0.65)',
        backdropFilter: 'blur(5px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 480,
          background: 'var(--surface)',
          borderRadius: 20,
          border: '1px solid var(--sep)',
          boxShadow: '0 20px 50px rgba(0,0,0,0.3)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          maxHeight: '90vh',
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '16px 20px',
          borderBottom: '1px solid var(--sep)',
          background: 'var(--surface-2)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 34,
              height: 34,
              borderRadius: 10,
              background: 'color-mix(in srgb, var(--acc) 15%, transparent)',
              color: 'var(--acc)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <Icon name="tag" size={17} />
            </div>
            <div>
              <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--label)' }}>
                {coupon ? 'ویرایش کد تخفیف' : 'ایجاد کد تخفیف جدید'}
              </div>
              <div style={{ fontSize: 11, color: 'var(--label-3)' }}>
                تنظیم درصد، سقف استفاده و تاریخ انقضا
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--label-3)',
              cursor: 'pointer',
              padding: 4,
            }}
          >
            <Icon name="xmark" size={18} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} style={{ padding: '20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <label className="adm-field-label">کد تخفیف (Coupon Code) *</label>
            <input
              type="text"
              dir="ltr"
              placeholder="مثال: OFF30 یا NOWRUZ1404"
              value={code}
              onChange={e => setCode(e.target.value.toUpperCase())}
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: 10,
                background: 'var(--surface-2)',
                border: '1.5px solid var(--sep)',
                fontSize: 14,
                fontWeight: 800,
                letterSpacing: '0.05em',
                color: 'var(--label)',
                outline: 'none',
                boxSizing: 'border-box',
                fontFamily: 'monospace',
              }}
              required
            />
          </div>

          <div>
            <label className="adm-field-label">عنوان یا نام جشنواره (اختیاری)</label>
            <input
              type="text"
              placeholder="مثال: تخفیف ویژه عید نوروز یا افتتاحیه باشگاه"
              value={title}
              onChange={e => setTitle(e.target.value)}
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: 10,
                background: 'var(--surface-2)',
                border: '1.5px solid var(--sep)',
                fontSize: 13,
                color: 'var(--label)',
                outline: 'none',
                boxSizing: 'border-box',
              }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label className="adm-field-label">نوع تخفیف</label>
              <CustomSelect
                value={type}
                onChange={e => setType(e.target.value)}
                options={[
                  { value: 'percent', label: 'درصدی (%)' },
                  { value: 'fixed', label: 'مبلغ ثابت (تومان)' },
                ]}
              />
            </div>

            <div>
              <label className="adm-field-label">
                {type === 'percent' ? 'درصد تخفیف (%)' : 'مبلغ تخفیف (تومان)'} *
              </label>
              <input
                type="number"
                dir="ltr"
                value={value}
                onChange={e => setValue(e.target.value)}
                placeholder={type === 'percent' ? '30' : '50000'}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: 10,
                  background: 'var(--surface-2)',
                  border: '1.5px solid var(--sep)',
                  fontSize: 13,
                  fontWeight: 700,
                  color: 'var(--label)',
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
                required
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label className="adm-field-label">حداکثر دفعات استفاده</label>
              <input
                type="number"
                dir="ltr"
                placeholder="خالی = نامحدود"
                value={maxUses ?? ''}
                onChange={e => setMaxUses(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: 10,
                  background: 'var(--surface-2)',
                  border: '1.5px solid var(--sep)',
                  fontSize: 13,
                  color: 'var(--label)',
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              />
            </div>

            <div>
              <label className="adm-field-label">حداقل خرید (تومان)</label>
              <input
                type="number"
                dir="ltr"
                placeholder="0"
                value={minAmount ?? ''}
                onChange={e => setMinAmount(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: 10,
                  background: 'var(--surface-2)',
                  border: '1.5px solid var(--sep)',
                  fontSize: 13,
                  color: 'var(--label)',
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              />
            </div>
          </div>

          <div>
            <label className="adm-field-label">تاریخ انقضا (خالی = بدون محدودیت زمانی)</label>
            <input
              type="date"
              dir="ltr"
              value={expiresAt}
              onChange={e => setExpiresAt(e.target.value)}
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: 10,
                background: 'var(--surface-2)',
                border: '1.5px solid var(--sep)',
                fontSize: 13,
                color: 'var(--label)',
                outline: 'none',
                boxSizing: 'border-box',
              }}
            />
          </div>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '12px 14px',
            borderRadius: 10,
            background: 'var(--surface-2)',
            border: '1px solid var(--sep)',
          }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--label)' }}>وضعیت فعال بودن کد</div>
              <div style={{ fontSize: 11, color: 'var(--label-3)' }}>کدهای غیرفعال در زمان پرداخت پذیرفته نمی‌شوند</div>
            </div>
            <input
              type="checkbox"
              checked={active}
              onChange={e => setActive(e.target.checked)}
              style={{ width: 18, height: 18, cursor: 'pointer', accentColor: 'var(--acc)' }}
            />
          </div>

          {/* Submit buttons */}
          <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                flex: 1,
                padding: '11px',
                borderRadius: 12,
                background: 'var(--surface-2)',
                border: '1px solid var(--sep)',
                color: 'var(--label)',
                fontSize: 13,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              انصراف
            </button>
            <button
              type="submit"
              disabled={saving}
              style={{
                flex: 2,
                padding: '11px',
                borderRadius: 12,
                background: 'var(--acc)',
                color: 'var(--on-acc)',
                border: 'none',
                fontSize: 13,
                fontWeight: 800,
                cursor: saving ? 'wait' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
              }}
            >
              <Icon name="check" size={15} />
              <span>{saving ? 'در حال ثبت...' : (coupon ? 'ذخیره تغییرات' : 'ایجاد کد تخفیف')}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function AdminCouponsTab() {
  const toast = useUI(s => s.toast)
  const [coupons, setCoupons] = useState([])
  const [loading, setLoading] = useState(true)
  const [filterQuery, setFilterQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all') // 'all', 'active', 'inactive'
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
    return { total, active, totalUses }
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
      return true
    })
  }, [coupons, filterQuery, statusFilter])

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
        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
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
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 12 }}>
          {filteredCoupons.map(c => {
            const isPercent = c.type === 'percent'
            const discountLabel = isPercent ? `${toPersianDigits(c.value)}٪ تخفیف` : formatToman(c.value)
            const used = c.usedCount || 0
            const max = c.maxUses
            const isExpired = c.expiresAt && new Date(c.expiresAt) < new Date()
            const isLimitReached = max && used >= max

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
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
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

                {/* Middle: Title & Meta */}
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--label)' }}>
                    {c.title || 'تخفیف عمومی'}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--label-3)', marginTop: 4, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                    {c.minAmount > 0 && (
                      <span>حداقل خرید: {formatToman(c.minAmount)}</span>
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
