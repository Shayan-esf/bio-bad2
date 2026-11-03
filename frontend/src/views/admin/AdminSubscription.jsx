import { useState, useMemo, useEffect } from 'react'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { api } from '@shared/api/api.js'
import {
  DEFAULT_PLAN_TIERS,
  getActivePlanTiers,
  getActiveCoupons,
  saveAdminSubscriptionConfig,
  resetAdminSubscriptionConfig,
} from '@domains/subscription/lib/subscription.js'
import {
  PROTECTED_TIER_IDS,
  DEFAULT_ADMIN_COUPONS,
  calcHalfYearPrice,
  buildCustomTier,
  normalizeCoupon,
  toggleFeatureAt,
  setFeatureTextAt,
  removeFeatureAt,
} from '@domains/subscription/lib/admin-subscription.js'
import Icon from '@shared/ui/Icon.jsx'
import { Button } from '@shared/ui/controls.jsx'
import { confirmSheet } from '@app/sheets.jsx'
import CouponsPanel from './tabs/CouponsPanel.jsx'
import TierEditor from './tabs/TierEditor.jsx'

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
    updateTierField('features', toggleFeatureAt(currentTier.features, index))
  }

  // Edit feature text
  const updateFeatureText = (index, textFa) => {
    if (!currentTier) return
    updateTierField('features', setFeatureTextAt(currentTier.features, index, textFa))
  }

  // Remove feature from current tier
  const removeFeature = index => {
    if (!currentTier) return
    updateTierField('features', removeFeatureAt(currentTier.features, index))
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
    updateTierField('halfYearPrice', calcHalfYearPrice(currentTier.monthlyPrice, 20))
    toast('قیمت شش‌ماهه با ۲۰٪ تخفیف محاسبه شد.')
  }

  // Add a new tier
  const handleAddNewTier = () => {
    const newId = `tier_${Date.now().toString().slice(-4)}`
    setTiers(prev => ({ ...prev, [newId]: buildCustomTier(newId) }))
    setActiveTab(newId)
    setDirty(true)
    toast('پلن جدید افزوده شد.')
  }

  // Remove current tier
  const handleRemoveTier = () => {
    if (PROTECTED_TIER_IDS.includes(activeTab)) {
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
    const coupon = normalizeCoupon(newCouponCode, newCouponDiscount, newCouponDesc)
    if (!coupon) return
    setCoupons(prev => ({ ...prev, [coupon.code]: coupon }))
    setNewCouponCode('')
    setNewCouponDesc('')
    setDirty(true)
    toast(`کد تخفیف ${coupon.code} اضافه شد.`)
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
    const currentModuleTiers = S?.subscriptionPlansConfig?.moduleTiers || null
    saveAdminSubscriptionConfig(update, { tiers, coupons, moduleTiers: currentModuleTiers })
    try {
      await api('/api/admin/subscriptions/save', {
        method: 'POST',
        body: JSON.stringify({ config: { tiers, coupons, moduleTiers: currentModuleTiers } })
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
        setCoupons(JSON.parse(JSON.stringify(DEFAULT_ADMIN_COUPONS)))
        setActiveTab('plus')
        setDirty(false)
        toast('تعرفه‌های اشتراک به حالت پیش‌فرض بازگشت.')
      },
    })
  }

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
        <CouponsPanel
          coupons={coupons}
          newCouponCode={newCouponCode}
          setNewCouponCode={setNewCouponCode}
          newCouponDiscount={newCouponDiscount}
          setNewCouponDiscount={setNewCouponDiscount}
          newCouponDesc={newCouponDesc}
          setNewCouponDesc={setNewCouponDesc}
          handleAddCoupon={handleAddCoupon}
          handleRemoveCoupon={handleRemoveCoupon}
        />
      ) : currentTier ? (
        <TierEditor
          currentTier={currentTier}
          activeTab={activeTab}
          updateTierField={updateTierField}
          toggleFeatureIncluded={toggleFeatureIncluded}
          updateFeatureText={updateFeatureText}
          removeFeature={removeFeature}
          handleAddFeature={handleAddFeature}
          autoCalculateHalfYear={autoCalculateHalfYear}
          newFeatureText={newFeatureText}
          setNewFeatureText={setNewFeatureText}
          newFeatureIncluded={newFeatureIncluded}
          setNewFeatureIncluded={setNewFeatureIncluded}
          handleRemoveTier={handleRemoveTier}
        />
      ) : null}
    </div>
  )
}
