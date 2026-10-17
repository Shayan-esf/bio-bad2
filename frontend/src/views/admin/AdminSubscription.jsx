import { useState, useMemo, useEffect } from 'react'
import { useStore } from '../../store/core/useStore.js'
import { useUI } from '../../store/ui/useUI.js'
import { api } from '../../lib/api/api.js'
import { toPersianDigits } from '../../lib/i18n/persian-date.js'
import {
  DEFAULT_PLAN_TIERS,
  getActivePlanTiers,
  getActiveCoupons,
  saveAdminSubscriptionConfig,
  resetAdminSubscriptionConfig,
  formatToman,
  calcPlanPrice,
} from '../../lib/subscription/subscription.js'
import Icon from '../../components/ui/Icon.jsx'
import { Button } from '../../components/ui/controls.jsx'
import { confirmSheet } from '../../sheets.jsx'

const COLOR_PRESETS = [
  { name: 'خاکستری (ساده)', color: '#64748b' },
  { name: 'آبی اقیانوسی (بیوپاد)', color: '#0284c7' },
  { name: 'زمردی (پایه سلامت)', color: '#10b981' },
  { name: 'کهربایی (طلایی)', color: '#f59e0b' },
  { name: 'نیلی تیره', color: '#6366f1' },
  { name: 'مرجانی (انرژی)', color: '#ef4444' },
]

export default function AdminSubscription() {
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)

  const initialTiers = useMemo(() => JSON.parse(JSON.stringify(getActivePlanTiers(S))), [S])
  const initialCoupons = useMemo(() => JSON.parse(JSON.stringify(getActiveCoupons(S))), [S])

  const [tiers, setTiers] = useState(initialTiers)
  const [coupons, setCoupons] = useState(initialCoupons)
  const [activeTab, setActiveTab] = useState('plus') // tierId or 'coupons'
  const [dirty, setDirty] = useState(false)

  // New feature draft input
  const [newFeatureText, setNewFeatureText] = useState('')
  const [newFeatureIncluded, setNewFeatureIncluded] = useState(true)

  // New coupon draft input
  const [newCouponCode, setNewCouponCode] = useState('')
  const [newCouponDiscount, setNewCouponDiscount] = useState('25')
  const [newCouponDesc, setNewCouponDesc] = useState('')

  const tierKeys = Object.keys(tiers)
  const currentTier = tiers[activeTab] || null

  // Update specific tier field
  const updateTierField = (field, value) => {
    if (!currentTier) return
    setTiers(prev => ({
      ...prev,
      [activeTab]: {
        ...prev[activeTab],
        [field]: value,
      },
    }))
    setDirty(true)
  }

  // Toggle feature inclusion in current tier
  const toggleFeatureIncluded = index => {
    if (!currentTier) return
    const updatedFeatures = [...(currentTier.features || [])]
    if (updatedFeatures[index]) {
      updatedFeatures[index] = {
        ...updatedFeatures[index],
        included: !updatedFeatures[index].included,
      }
      updateTierField('features', updatedFeatures)
    }
  }

  // Edit feature text
  const updateFeatureText = (index, textFa) => {
    if (!currentTier) return
    const updatedFeatures = [...(currentTier.features || [])]
    if (updatedFeatures[index]) {
      updatedFeatures[index] = {
        ...updatedFeatures[index],
        textFa,
      }
      updateTierField('features', updatedFeatures)
    }
  }

  // Remove feature from current tier
  const removeFeature = index => {
    if (!currentTier) return
    const updatedFeatures = (currentTier.features || []).filter((_, i) => i !== index)
    updateTierField('features', updatedFeatures)
  }

  // Add new feature to current tier
  const handleAddFeature = () => {
    if (!newFeatureText.trim() || !currentTier) return
    const newFeat = {
      textFa: newFeatureText.trim(),
      textEn: newFeatureText.trim(),
      included: newFeatureIncluded,
    }
    updateTierField('features', [...(currentTier.features || []), newFeat])
    setNewFeatureText('')
  }

  // Auto-calculate 6-month price with 20% discount
  const autoCalculateHalfYear = () => {
    if (!currentTier) return
    const monthly = Number(currentTier.monthlyPrice) || 0
    const rawSixMonth = monthly * 6
    const discounted = Math.round(rawSixMonth * 0.8) // 20% discount
    updateTierField('halfYearPrice', discounted)
    toast('قیمت شش‌ماهه با ۲۰٪ تخفیف محاسبه شد.')
  }

  // Add a new tier
  const handleAddNewTier = () => {
    const newId = `tier_${Date.now().toString().slice(-4)}`
    setTiers(prev => ({
      ...prev,
      [newId]: {
        id: newId,
        titleFa: 'پلن سفارشی',
        titleEn: 'Custom Plan',
        taglineFa: 'ویژه کاربران اختصاصی',
        taglineEn: 'Exclusive custom tier',
        descriptionFa: 'امکانات اختصاصی بر اساس نیاز',
        descriptionEn: 'Custom dedicated features',
        monthlyPrice: 120000,
        halfYearPrice: 576000,
        color: '#0284c7',
        badgeFa: 'جدید',
        badgeEn: 'New',
        isPopular: false,
        features: [
          { textFa: 'امکانات اختصاصی تمرینی', textEn: 'Custom training tools', included: true },
          { textFa: 'پایش سلامت و خواب', textEn: 'Health and sleep monitoring', included: true },
        ],
      },
    }))
    setActiveTab(newId)
    setDirty(true)
    toast('پلن جدید افزوده شد.')
  }

  // Remove current tier
  const handleRemoveTier = () => {
    if (['basic', 'plus', 'premium'].includes(activeTab)) {
      toast('پلن‌های پیش‌فرض پایه، پلاس و پریمیوم قابل حذف نیستند.')
      return
    }
    confirmSheet({
      title: `حذف پلن «${currentTier?.titleFa}»؟`,
      message: 'این پلن از لیست تعرفه‌ها حذف خواهد شد.',
      confirmText: 'حذف پلن',
      danger: true,
      onConfirm: () => {
        setTiers(prev => {
          const next = { ...prev }
          delete next[activeTab]
          return next
        })
        setActiveTab('plus')
        setDirty(true)
        toast('پلن حذف شد.')
      },
    })
  }

  // Add Coupon
  const handleAddCoupon = () => {
    const code = newCouponCode.trim().toUpperCase()
    if (!code) return
    const pct = Math.min(100, Math.max(1, Number(newCouponDiscount) || 10))
    setCoupons(prev => ({
      ...prev,
      [code]: {
        code,
        discountPct: pct,
        description: newCouponDesc.trim() || `کد تخفیف ${pct}٪`,
      },
    }))
    setNewCouponCode('')
    setNewCouponDesc('')
    setDirty(true)
    toast(`کد تخفیف ${code} اضافه شد.`)
  }

  // Remove Coupon
  const handleRemoveCoupon = code => {
    setCoupons(prev => {
      const next = { ...prev }
      delete next[code]
      return next
    })
    setDirty(true)
    toast(`کد تخفیف ${code} حذف شد.`)
  }

  // Fetch server config on mount
  useEffect(() => {
    api('/api/admin/subscriptions')
      .then(res => {
        if (res?.config?.tiers) {
          setTiers(res.config.tiers)
          if (res.config.coupons) setCoupons(res.config.coupons)
          saveAdminSubscriptionConfig(update, res.config)
        }
      })
      .catch(() => {})
  }, [update])

  // Save changes to store, localStorage & server backend
  const handleSave = async () => {
    saveAdminSubscriptionConfig(update, { tiers, coupons })
    try {
      await api('/api/admin/subscriptions/save', {
        method: 'POST',
        body: JSON.stringify({ config: { tiers, coupons } })
      })
      setDirty(false)
      toast('تنظیمات اشتراک‌ها و قیمت‌ها در سرور و دیتابیس سراسری ذخیره شد ✅')
    } catch (e) {
      toast('خطا در ذخیره سرور: ' + (e.message || 'ناموفق'))
    }
  }

  // Reset to default
  const handleReset = () => {
    confirmSheet({
      title: 'بازنشانی تمام تعرفه‌ها به پیش‌فرض؟',
      message: 'تغییرات قیمت‌ها، امکانات و کدهای تخفیف به مقادیر اولیه کارخانه بازمی‌گردد.',
      confirmText: 'بازنشانی به پیش‌فرض',
      danger: true,
      onConfirm: () => {
        resetAdminSubscriptionConfig(update)
        setTiers(JSON.parse(JSON.stringify(DEFAULT_PLAN_TIERS)))
        setCoupons({
          BIOPAD20: { code: 'BIOPAD20', discountPct: 20, description: 'کد تخفیف ۲۰٪ ویژه همراهان بیوپاد' },
          NEWSPORT: { code: 'NEWSPORT', discountPct: 30, description: 'کد تخفیف ۳۰٪ جشنواره ورزشی' },
          VIP50: { code: 'VIP50', discountPct: 50, description: 'کد تخفیف ۵۰٪ عضویت ویژه' },
        })
        setActiveTab('plus')
        setDirty(false)
        toast('تعرفه‌های اشتراک به حالت پیش‌فرض بازگشت.')
      },
    })
  }

  // Live preview pricing for current tier
  const previewPricing = currentTier ? calcPlanPrice(currentTier.id, 'halfYear', null, tiers) : null

  return (
    <div className="card" style={{ borderColor: dirty ? '#0284c7' : undefined }}>
      {/* 1. Header */}
      <div className="row between" style={{ alignItems: 'flex-start', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 className="row" style={{ margin: 0, gap: 8 }}>
            <span
              style={{
                width: 28,
                height: 28,
                borderRadius: 8,
                background: '#0284c720',
                color: '#0284c7',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon name="gem" style={{ fontSize: 16 }} />
            </span>
            <span>مدیریت اشتراک‌ها، تعرفه و قیمت‌ها</span>
          </h2>
          <div className="adm-lead" style={{ margin: '4px 0 0' }}>
            تعیین ویژگی‌های هر پلن، قیمت ماهانه و شش‌ماهه، نشان‌های تخفیف و کدهای کوپن
          </div>
        </div>

        {/* Action Buttons */}
        <div className="row" style={{ gap: 8 }}>
          {dirty && (
            <span className="adm-pill acc" style={{ background: '#f59e0b25', color: '#b45309' }}>
              تغییرات ذخیره‌نشده
            </span>
          )}
          <Button size="sm" onClick={handleReset}>
            بازنشانی پیش‌فرض
          </Button>
          <Button variant="primary" size="sm" onClick={handleSave} style={{ background: '#0284c7' }}>
            ذخیره تغییرات
          </Button>
        </div>
      </div>

      {/* 2. Top Navigation Tabs */}
      <div
        style={{
          display: 'flex',
          gap: 6,
          overflowX: 'auto',
          padding: '10px 0 6px',
          borderBottom: 'var(--hair) solid var(--sep)',
          marginBottom: 16,
        }}
      >
        {tierKeys.map(key => {
          const tObj = tiers[key]
          const isSelected = activeTab === key
          return (
            <button
              key={key}
              type="button"
              onClick={() => setActiveTab(key)}
              style={{
                padding: '6px 14px',
                borderRadius: 12,
                fontSize: 13,
                fontWeight: 800,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                border: isSelected ? `1.5px solid ${tObj.color}` : '1px solid var(--sep)',
                background: isSelected ? `${tObj.color}18` : 'var(--surface-2)',
                color: isSelected ? tObj.color : 'var(--label)',
                transition: 'all 0.15s ease',
              }}
            >
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: tObj.color,
                }}
              />
              <span>{tObj.titleFa}</span>
              {tObj.badgeFa && (
                <span
                  style={{
                    fontSize: 10,
                    padding: '1px 6px',
                    borderRadius: 99,
                    background: `${tObj.color}25`,
                  }}
                >
                  {tObj.badgeFa}
                </span>
              )}
            </button>
          )
        })}

        <button
          type="button"
          onClick={() => setActiveTab('coupons')}
          style={{
            padding: '6px 14px',
            borderRadius: 12,
            fontSize: 13,
            fontWeight: 800,
            cursor: 'pointer',
            border: activeTab === 'coupons' ? '1.5px solid #f59e0b' : '1px solid var(--sep)',
            background: activeTab === 'coupons' ? '#f59e0b18' : 'var(--surface-2)',
            color: activeTab === 'coupons' ? '#d97706' : 'var(--label)',
          }}
        >
          کدهای تخفیف ({Object.keys(coupons).length})
        </button>

        <button
          type="button"
          onClick={handleAddNewTier}
          style={{
            padding: '6px 12px',
            borderRadius: 12,
            fontSize: 12,
            fontWeight: 700,
            cursor: 'pointer',
            border: '1px dashed var(--sep)',
            background: 'transparent',
            color: 'var(--label-2)',
          }}
        >
          + پلن جدید
        </button>
      </div>

      {/* 3. Tab Content */}
      {activeTab === 'coupons' ? (
        /* Coupons Management View */
        <div>
          <h3 style={{ margin: '0 0 8px', fontSize: 15, fontWeight: 800 }}>کدهای تخفیف تعریف‌شده</h3>
          <div className="adm-lead">
            کاربران در صفحه انتخاب پلن می‌توانند این کدها را وارد کنند تا درصد تخفیف روی مبلغ اعمال شود.
          </div>

          {/* New Coupon Input Row */}
          <div
            style={{
              padding: 12,
              borderRadius: 14,
              background: 'var(--surface-2)',
              marginBottom: 16,
              display: 'flex',
              gap: 10,
              flexWrap: 'wrap',
              alignItems: 'center',
            }}
          >
            <input
              type="text"
              placeholder="کد تخفیف (مثلاً NOWRUZ)"
              value={newCouponCode}
              onChange={e => setNewCouponCode(e.target.value)}
              style={{
                flex: 1,
                minWidth: 140,
                padding: '8px 12px',
                borderRadius: 10,
                border: '1px solid var(--sep)',
                background: 'var(--surface-card)',
                color: 'var(--label)',
                fontSize: 13,
                fontWeight: 700,
              }}
            />
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <input
                type="number"
                min="1"
                max="100"
                value={newCouponDiscount}
                onChange={e => setNewCouponDiscount(e.target.value)}
                style={{
                  width: 65,
                  padding: '8px 8px',
                  borderRadius: 10,
                  border: '1px solid var(--sep)',
                  background: 'var(--surface-card)',
                  color: 'var(--label)',
                  fontSize: 13,
                  fontWeight: 700,
                  textAlign: 'center',
                }}
              />
              <span style={{ fontSize: 13, fontWeight: 700 }}>٪</span>
            </div>
            <input
              type="text"
              placeholder="توضیح کوتاه (جشنواره نوروز)"
              value={newCouponDesc}
              onChange={e => setNewCouponDesc(e.target.value)}
              style={{
                flex: 2,
                minWidth: 180,
                padding: '8px 12px',
                borderRadius: 10,
                border: '1px solid var(--sep)',
                background: 'var(--surface-card)',
                color: 'var(--label)',
                fontSize: 13,
              }}
            />
            <Button size="sm" variant="primary" onClick={handleAddCoupon} style={{ background: '#f59e0b', color: '#fff' }}>
              افزودن کوپن
            </Button>
          </div>

          {/* Coupons List */}
          <div className="list">
            {Object.values(coupons).map(cp => (
              <div key={cp.code} className="item" style={{ alignItems: 'center' }}>
                <div className="grow">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span
                      style={{
                        fontFamily: 'monospace',
                        fontWeight: 900,
                        fontSize: 14,
                        padding: '2px 8px',
                        borderRadius: 6,
                        background: '#f59e0b20',
                        color: '#d97706',
                      }}
                    >
                      {cp.code}
                    </span>
                    <span className="adm-pill acc" style={{ background: '#10b98125', color: '#059669' }}>
                      {toPersianDigits(cp.discountPct)}٪ تخفیف
                    </span>
                  </div>
                  <div className="ss" style={{ marginTop: 4 }}>
                    {cp.description}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveCoupon(cp.code)}
                  style={{
                    border: 0,
                    background: 'transparent',
                    color: 'var(--red)',
                    cursor: 'pointer',
                    padding: 8,
                  }}
                  title="حذف کد"
                >
                  <Icon name="trash" />
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : currentTier ? (
        /* Tier Editor View */
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 280px', gap: 20 }}>
          {/* Left Form: Tier Details */}
          <div>
            {/* Row 1: Titles & Badges */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
              <div>
                <label style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--label-2)', display: 'block', marginBottom: 4 }}>
                  نام پلن (فارسی)
                </label>
                <input
                  type="text"
                  value={currentTier.titleFa || ''}
                  onChange={e => updateTierField('titleFa', e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: 10,
                    border: '1px solid var(--sep)',
                    background: 'var(--surface-2)',
                    color: 'var(--label)',
                    fontSize: 13,
                    fontWeight: 800,
                  }}
                />
              </div>
              <div>
                <label style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--label-2)', display: 'block', marginBottom: 4 }}>
                  نشان روی کارت (Badge)
                </label>
                <input
                  type="text"
                  placeholder="محبوب‌ترین / ویژه / کامل‌ترین"
                  value={currentTier.badgeFa || ''}
                  onChange={e => updateTierField('badgeFa', e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: 10,
                    border: '1px solid var(--sep)',
                    background: 'var(--surface-2)',
                    color: 'var(--label)',
                    fontSize: 13,
                  }}
                />
              </div>
            </div>

            {/* Row 2: Tagline & Color */}
            <div style={{ marginBottom: 14 }}>
              <label style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--label-2)', display: 'block', marginBottom: 4 }}>
                شعار / توضیح کوتاه
              </label>
              <input
                type="text"
                value={currentTier.taglineFa || ''}
                onChange={e => updateTierField('taglineFa', e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  borderRadius: 10,
                  border: '1px solid var(--sep)',
                  background: 'var(--surface-2)',
                  color: 'var(--label)',
                  fontSize: 12.5,
                }}
              />
            </div>

            {/* Color Palette Picker */}
            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--label-2)', display: 'block', marginBottom: 6 }}>
                رنگ تم این پلن
              </label>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                {COLOR_PRESETS.map(c => (
                  <button
                    key={c.color}
                    type="button"
                    onClick={() => updateTierField('color', c.color)}
                    title={c.name}
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: 8,
                      background: c.color,
                      border: currentTier.color === c.color ? '3px solid var(--label)' : '1px solid transparent',
                      cursor: 'pointer',
                      transition: 'transform 0.1s ease',
                      transform: currentTier.color === c.color ? 'scale(1.15)' : 'none',
                    }}
                  />
                ))}
                <input
                  type="color"
                  value={currentTier.color || '#0284c7'}
                  onChange={e => updateTierField('color', e.target.value)}
                  style={{
                    width: 28,
                    height: 28,
                    padding: 0,
                    border: 0,
                    borderRadius: 6,
                    cursor: 'pointer',
                  }}
                  title="انتخاب رنگ دلخواه"
                />
              </div>
            </div>

            {/* Row 3: Pricing Inputs */}
            <div
              style={{
                padding: 12,
                borderRadius: 14,
                background: 'var(--surface-2)',
                marginBottom: 16,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                <span style={{ fontSize: 13, fontWeight: 800, color: 'var(--label)' }}>
                  قیمت‌گذاری دوره‌ها (تومان)
                </span>
                {currentTier.id !== 'basic' && (
                  <button
                    type="button"
                    onClick={autoCalculateHalfYear}
                    style={{
                      border: 0,
                      background: 'transparent',
                      color: '#0284c7',
                      fontSize: 11.5,
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    ⚡ محاسبه خودکار شش‌ماهه (-۲۰٪)
                  </button>
                )}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--label-2)', display: 'block', marginBottom: 4 }}>
                    قیمت ماهانه (تومان)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1000"
                    value={currentTier.monthlyPrice ?? 0}
                    onChange={e => updateTierField('monthlyPrice', Number(e.target.value) || 0)}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      borderRadius: 10,
                      border: '1px solid var(--sep)',
                      background: 'var(--surface-card)',
                      color: 'var(--label)',
                      fontSize: 13,
                      fontWeight: 800,
                    }}
                  />
                  <div style={{ fontSize: 11, color: 'var(--label-3)', marginTop: 3 }}>
                    {formatToman(currentTier.monthlyPrice)} / ماه
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--label-2)', display: 'block', marginBottom: 4 }}>
                    قیمت کل دوره ۶ ماهه (تومان)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1000"
                    value={currentTier.halfYearPrice ?? 0}
                    onChange={e => updateTierField('halfYearPrice', Number(e.target.value) || 0)}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      borderRadius: 10,
                      border: '1px solid var(--sep)',
                      background: 'var(--surface-card)',
                      color: 'var(--label)',
                      fontSize: 13,
                      fontWeight: 800,
                    }}
                  />
                  <div style={{ fontSize: 11, color: 'var(--label-3)', marginTop: 3 }}>
                    {formatToman(currentTier.halfYearPrice)} / ۶ ماه
                  </div>
                </div>
              </div>
            </div>

            {/* Row 4: Features Checklist Management */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                <span style={{ fontSize: 13, fontWeight: 800, color: 'var(--label)' }}>
                  ویژگی‌ها و امکانات پلن ({currentTier.features?.length || 0})
                </span>
                <span style={{ fontSize: 11, color: 'var(--label-3)' }}>
                  با کلیک روی آیکون تیک، دسترسی را فعال یا غیرفعال کنید
                </span>
              </div>

              {/* Add feature row */}
              <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
                <button
                  type="button"
                  onClick={() => setNewFeatureIncluded(!newFeatureIncluded)}
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 10,
                    border: '1px solid var(--sep)',
                    background: newFeatureIncluded ? '#10b98125' : 'var(--surface-2)',
                    color: newFeatureIncluded ? '#10b981' : 'var(--label-3)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                  title={newFeatureIncluded ? 'شامل می‌شود (فعال)' : 'شامل نمی‌شود (غیرفعال)'}
                >
                  <Icon name={newFeatureIncluded ? 'check' : 'x'} style={{ fontSize: 14 }} />
                </button>
                <input
                  type="text"
                  placeholder="عنوان ویژگی جدید (مثلاً: ردیابی ضربان و HRV)"
                  value={newFeatureText}
                  onChange={e => setNewFeatureText(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') handleAddFeature() }}
                  style={{
                    flex: 1,
                    padding: '6px 12px',
                    borderRadius: 10,
                    border: '1px solid var(--sep)',
                    background: 'var(--surface-2)',
                    color: 'var(--label)',
                    fontSize: 12.5,
                  }}
                />
                <Button size="sm" onClick={handleAddFeature}>
                  افزودن
                </Button>
              </div>

              {/* Features list items */}
              <div
                style={{
                  borderRadius: 12,
                  border: '1px solid var(--sep)',
                  background: 'var(--surface-card)',
                  maxHeight: 280,
                  overflowY: 'auto',
                }}
              >
                {(currentTier.features || []).map((feat, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '8px 10px',
                      borderBottom: idx < currentTier.features.length - 1 ? '1px solid var(--sep)' : 'none',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => toggleFeatureIncluded(idx)}
                      style={{
                        width: 24,
                        height: 24,
                        borderRadius: 6,
                        border: 0,
                        background: feat.included ? '#10b98120' : '#ef444415',
                        color: feat.included ? '#10b981' : '#94a3b8',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                      title={feat.included ? 'موجود در این پلن' : 'ناموجود در این پلن'}
                    >
                      <Icon name={feat.included ? 'check' : 'x'} style={{ fontSize: 12 }} />
                    </button>

                    <input
                      type="text"
                      value={feat.textFa || ''}
                      onChange={e => updateFeatureText(idx, e.target.value)}
                      style={{
                        flex: 1,
                        background: 'transparent',
                        border: 0,
                        color: feat.included ? 'var(--label)' : 'var(--label-3)',
                        textDecoration: feat.included ? 'none' : 'line-through',
                        fontSize: 12,
                        fontWeight: 600,
                        outline: 'none',
                      }}
                    />

                    <button
                      type="button"
                      onClick={() => removeFeature(idx)}
                      style={{
                        border: 0,
                        background: 'transparent',
                        color: 'var(--red)',
                        cursor: 'pointer',
                        padding: 4,
                        opacity: 0.7,
                      }}
                      title="حذف ویژگی"
                    >
                      <Icon name="trash" style={{ fontSize: 13 }} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Custom Tier Delete option */}
            {!['basic', 'plus', 'premium'].includes(activeTab) && (
              <div style={{ marginTop: 16 }}>
                <Button variant="danger" size="sm" onClick={handleRemoveTier}>
                  حذف این پلن سفارشی
                </Button>
              </div>
            )}
          </div>

          {/* Right Column: Live Buyer Card Preview */}
          <div>
            <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--label-2)', marginBottom: 8 }}>
              پیش‌نمایش زنده در صفحه خرید
            </div>

            <div
              style={{
                borderRadius: 20,
                padding: 16,
                background: `linear-gradient(135deg, ${currentTier.color}15 0%, var(--surface-card) 60%, ${currentTier.color}08 100%)`,
                border: `2px solid ${currentTier.color}45`,
                boxShadow: '0 4px 15px rgba(0,0,0,0.05)',
                position: 'sticky',
                top: 10,
              }}
            >
              {/* Header preview */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 10,
                      background: currentTier.color,
                      color: '#fff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Icon name="gem" style={{ fontSize: 16 }} />
                  </div>
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 900, color: 'var(--label)' }}>
                      پلن {currentTier.titleFa}
                    </div>
                    <div style={{ fontSize: 10, color: 'var(--label-3)' }}>
                      {currentTier.titleEn}
                    </div>
                  </div>
                </div>

                {currentTier.badgeFa && (
                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 800,
                      padding: '2px 8px',
                      borderRadius: 99,
                      background: `${currentTier.color}25`,
                      color: currentTier.color,
                      border: `1px solid ${currentTier.color}40`,
                    }}
                  >
                    {currentTier.badgeFa}
                  </span>
                )}
              </div>

              <div style={{ fontSize: 11, color: 'var(--label-2)', marginBottom: 12, lineHeight: 1.5 }}>
                {currentTier.taglineFa}
              </div>

              {/* Price Preview */}
              <div
                style={{
                  padding: 10,
                  borderRadius: 12,
                  background: 'var(--surface-2)',
                  textAlign: 'center',
                  marginBottom: 12,
                }}
              >
                <div style={{ fontSize: 17, fontWeight: 900, color: currentTier.color }}>
                  {formatToman(currentTier.monthlyPrice)}
                  <span style={{ fontSize: 11, color: 'var(--label-3)', fontWeight: 600 }}> / ماهانه</span>
                </div>
                {currentTier.halfYearPrice > 0 && (
                  <div style={{ fontSize: 10.5, color: 'var(--label-2)', marginTop: 2 }}>
                    دوره ۶ ماهه: {formatToman(currentTier.halfYearPrice)}
                  </div>
                )}
              </div>

              {/* Top 4 Features Preview */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 11 }}>
                {(currentTier.features || []).slice(0, 5).map((f, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ color: f.included ? currentTier.color : '#94a3b8', fontSize: 12 }}>
                      {f.included ? '✓' : '✕'}
                    </span>
                    <span
                      style={{
                        color: f.included ? 'var(--label)' : 'var(--label-3)',
                        textDecoration: f.included ? 'none' : 'line-through',
                        fontSize: 11,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {f.textFa}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
