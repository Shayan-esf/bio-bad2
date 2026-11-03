import Icon from '@shared/ui/Icon.jsx'
import React, { useState } from 'react'
import { api } from '@shared/api/api.js'
import { useUI } from '@store/ui/useUI.js'
import CustomSelect from '../components/CustomSelect.jsx'

export function CouponFormModal({ coupon, onClose, onSaved }) {
  const toast = useUI(s => s.toast)
  const [code, setCode] = useState(coupon?.code || '')
  const [title, setTitle] = useState(coupon?.title || '')
  const [type, setType] = useState(coupon?.discountType || coupon?.type || 'percent') // 'percent' or 'fixed'
  const [value, setValue] = useState(coupon?.discountValue ?? coupon?.value ?? 20)
  const [applicableTier, setApplicableTier] = useState(
    (coupon?.applicableTiers?.length === 1) ? coupon.applicableTiers[0] : 'all'
  )
  const [applicableCycle, setApplicableCycle] = useState(
    (coupon?.applicableCycles?.length === 1) ? coupon.applicableCycles[0] : 'all'
  )
  const [durationDays, setDurationDays] = useState(coupon?.durationDays ?? coupon?.bonusDays ?? 0)
  const [maxUses, setMaxUses] = useState(coupon?.maxUses || 50)
  const [minAmount, setMinAmount] = useState(coupon?.minOrderAmount ?? coupon?.minAmount ?? 0)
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
      const numDuration = Math.max(0, Number(durationDays) || 0)
      const tiersList = applicableTier === 'all' ? ['plus', 'premium'] : [applicableTier]
      const cyclesList = applicableCycle === 'all' ? ['monthly', 'halfYear'] : [applicableCycle]

      const payload = {
        id: coupon?.id || undefined,
        code: cleanCode,
        title: title.trim() || undefined,
        type,
        value: Number(value),
        discountType: type,
        discountValue: Number(value),
        durationDays: numDuration,
        bonusDays: numDuration,
        applicableTiers: tiersList,
        applicableCycles: cyclesList,
        maxUses: maxUses ? Number(maxUses) : null,
        minAmount: minAmount ? Number(minAmount) : 0,
        minOrderAmount: minAmount ? Number(minAmount) : 0,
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

          {/* Conditional Plan & Cycle Selectors */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label className="adm-field-label">پلن‌های مشمول تخفیف</label>
              <CustomSelect
                value={applicableTier}
                onChange={e => setApplicableTier(e.target.value)}
                options={[
                  { value: 'all', label: 'همه پلن‌ها (پلاس و پریمیوم)' },
                  { value: 'plus', label: 'فقط پلن پلاس (Plus)' },
                  { value: 'premium', label: 'فقط پلن پریمیوم (Premium)' },
                ]}
              />
            </div>

            <div>
              <label className="adm-field-label">دوره‌های صورت‌حساب مجاز</label>
              <CustomSelect
                value={applicableCycle}
                onChange={e => setApplicableCycle(e.target.value)}
                options={[
                  { value: 'all', label: 'همه دوره‌ها (ماهانه و ۶ ماهه)' },
                  { value: 'monthly', label: 'فقط دوره ۱ ماهه' },
                  { value: 'halfYear', label: 'فقط دوره ۶ ماهه' },
                ]}
              />
            </div>
          </div>

          {/* Subscription Bonus / Duration Days */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 5 }}>
              <label className="adm-field-label" style={{ margin: 0 }}>
                اشتراک هدیه / مدت اعتبار کوپن (تعداد روز)
              </label>
              <span style={{ fontSize: 11, color: 'var(--label-3)' }}>
                {Number(durationDays) > 0 ? `${durationDays} روز اشتراک رایگان به خریدار اضافه می‌شود` : 'بدون روز هدیه (فقط تخفیف قیمت)'}
              </span>
            </div>
            <input
              type="number"
              dir="ltr"
              placeholder="0 (مثلاً ۳۰ برای یک ماه اشتراک یا ۷ برای بونوس)"
              value={durationDays ?? ''}
              onChange={e => setDurationDays(e.target.value)}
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
            />
            {/* Quick Presets */}
            <div style={{ display: 'flex', gap: 6, marginTop: 6, flexWrap: 'wrap' }}>
              {[
                { label: 'بدون هدیه', days: 0 },
                { label: '۷ روزه', days: 7 },
                { label: '۱۴ روزه', days: 14 },
                { label: '۳۰ روزه (۱ ماه)', days: 30 },
                { label: '۹۰ روزه (۳ ماه)', days: 90 },
                { label: '۱۸۰ روزه (۶ ماه)', days: 180 },
              ].map(p => (
                <button
                  key={p.days}
                  type="button"
                  onClick={() => setDurationDays(p.days)}
                  style={{
                    padding: '3px 8px',
                    borderRadius: 6,
                    fontSize: 11,
                    fontWeight: 600,
                    border: '1px solid var(--sep)',
                    background: Number(durationDays) === p.days ? 'color-mix(in srgb, var(--acc) 15%, transparent)' : 'var(--surface)',
                    color: Number(durationDays) === p.days ? 'var(--acc)' : 'var(--label-2)',
                    cursor: 'pointer',
                  }}
                >
                  {p.label}
                </button>
              ))}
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
