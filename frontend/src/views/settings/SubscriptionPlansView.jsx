import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../../store/core/useStore.js'
import { useUI } from '../../store/ui/useUI.js'
import { api } from '../../lib/api/api.js'
import { baseLang, getLang } from '../../lib/i18n/i18n.js'
import { toPersianDigits } from '../../lib/i18n/persian-date.js'
import {
  PLAN_TIERS,
  getActivePlanTiers,
  BILLING_CYCLES,
  calcPlanPrice,
  formatToman,
  DEFAULT_SUBSCRIPTION,
  effectiveSubscription,
} from '../../lib/subscription/subscription.js'
import SubscriptionGem from '../../components/subscription/SubscriptionGem.jsx'
import Icon from '../../components/ui/Icon.jsx'

// Subscription and plans management with voucher & promo coupon redemption
export default function SubscriptionPlansView() {
  const nav = useNavigate()
  const isFa = baseLang(getLang()) === 'fa'
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)

  const planTiers = useMemo(() => getActivePlanTiers(S), [S])
  const currentSub = effectiveSubscription(S?.subscription)
  const [selectedTier, setSelectedTier] = useState(currentSub.tier && currentSub.tier !== 'basic' ? currentSub.tier : 'plus')
  const [selectedCycle, setSelectedCycle] = useState(currentSub.cycle || 'halfYear')
  const [isProcessing, setIsProcessing] = useState(false)
  const [showConfirmModal, setShowConfirmModal] = useState(false)
  const [voucherCode, setVoucherCode] = useState('')
  const [isRedeeming, setIsRedeeming] = useState(false)
  const [couponCode, setCouponCode] = useState('')
  const [appliedCoupon, setAppliedCoupon] = useState(null)
  const [validatingCoupon, setValidatingCoupon] = useState(false)

  const pricing = calcPlanPrice(selectedTier, selectedCycle, null, planTiers)
  const activePlanObj = planTiers[selectedTier] || planTiers.plus || PLAN_TIERS.plus
  const isCurrentPlanSelected = selectedTier === currentSub.tier && selectedCycle === currentSub.cycle
  const discountAmount = appliedCoupon?.discountAmount || 0
  const effectiveTotal = Math.max(0, pricing.total - discountAmount)

  const handleApplyCoupon = async () => {
    const code = couponCode.trim().toUpperCase()
    if (!code) return toast(isFa ? 'لطفاً کد تخفیف را وارد کنید' : 'Enter coupon code')
    try {
      setValidatingCoupon(true)
      const res = await api('/api/coupons/validate', {
        method: 'POST',
        body: JSON.stringify({ code, amount: pricing.total }),
      })
      if (res?.valid) {
        setAppliedCoupon(res)
        toast(isFa ? `کد تخفیف ${res.coupon?.code} با موفقیت اعمال شد!` : 'Coupon applied!')
      }
    } catch (err) {
      toast(err.message || (isFa ? 'کد تخفیف نامعتبر یا منقضی شده است' : 'Invalid coupon code'))
    } finally {
      setValidatingCoupon(false)
    }
  }

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null)
    setCouponCode('')
  }

  const handleRedeemVoucher = async () => {
    const code = voucherCode.trim().toUpperCase()
    if (!code) return toast(isFa ? 'لطفاً کد اشتراک را وارد کنید' : 'Enter code')
    try {
      setIsRedeeming(true)
      const res = await api('/api/subscription/redeem', {
        method: 'POST',
        body: JSON.stringify({ code }),
      })
      update(draft => {
        if (!draft.subscription) draft.subscription = { ...DEFAULT_SUBSCRIPTION }
        draft.subscription.tier = res.tier
        draft.subscription.cycle = res.cycle || 'monthly'
        draft.subscription.daysLeft = (draft.subscription.daysLeft || 0) + res.durationDays
        draft.subscription.periodDays = Math.max(draft.subscription.periodDays || 0, res.durationDays)
        draft.subscription.isTrial = false
        draft.subscription.autoRenew = true
        const invoice = {
          id: `inv_${Date.now().toString().slice(-4)}`,
          title: `فعال‌سازی کد اشتراک ${res.code} (${toPersianDigits(res.durationDays)} روزه)`,
          date: isFa ? 'هم‌اکنون' : 'Just now',
          amount: 0,
          status: 'paid',
          refId: 'CODE-' + res.code,
        }
        draft.subscription.invoices = [invoice, ...(draft.subscription.invoices || [])]
      })
      toast(isFa ? `کد اشتراک فعال شد! ${toPersianDigits(res.durationDays)} روز اشتراک افزوده شد.` : res.message)
      setVoucherCode('')
      nav('/settings/subscription')
    } catch (err) {
      toast(err.message || (isFa ? 'کد اشتراک نامعتبر است' : 'Invalid code'))
    } finally {
      setIsRedeeming(false)
    }
  }

  const handleConfirmPurchase = async () => {
    setIsProcessing(true)

    if (appliedCoupon?.coupon?.code) {
      try {
        await api('/api/coupons/redeem', {
          method: 'POST',
          body: JSON.stringify({ code: appliedCoupon.coupon.code, amount: pricing.total }),
        })
      } catch (err) {
        console.warn('Coupon redemption logging warning:', err)
      }
    }

    setTimeout(() => {
      update(draft => {
        if (!draft.subscription) {
          draft.subscription = { ...DEFAULT_SUBSCRIPTION }
        }
        draft.subscription.tier = selectedTier
        draft.subscription.cycle = selectedCycle
        draft.subscription.autoRenew = true
        draft.subscription.isTrial = false

        // In 6-month cycle: 180 days; in monthly: 30 days
        const addedDays = selectedCycle === 'halfYear' ? 180 : 30
        draft.subscription.daysLeft = addedDays
        draft.subscription.periodDays = addedDays

        // Create new invoice record
        const newInvoice = {
          id: `inv_${Date.now().toString().slice(-4)}`,
          title: `اشتراک ${activePlanObj.titleFa} ${selectedCycle === 'halfYear' ? '۶ ماهه' : 'ماهانه'}${appliedCoupon ? ` (کد تخفیف ${appliedCoupon.coupon.code})` : ''}`,
          date: isFa ? 'هم‌اکنون' : 'Just now',
          amount: effectiveTotal,
          status: 'paid',
          refId: `BP-${Math.floor(1000000 + Math.random() * 9000000)}`,
        }

        draft.subscription.invoices = [newInvoice, ...(draft.subscription.invoices || [])]
      })

      setIsProcessing(false)
      setShowConfirmModal(false)

      toast(
        isFa
          ? `اشتراک ${activePlanObj.titleFa} با موفقیت فعال شد!`
          : `${activePlanObj.titleEn} plan successfully activated!`
      )

      nav('/settings/subscription')
    }, 700)
  }

  return (
    <div
      className="subscription-plans-view narrow"
      style={{
        paddingBottom: 110,
        direction: isFa ? 'rtl' : 'ltr',
      }}
    >
      {/* 1. Header Navigation */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '12px 4px 16px',
        }}
      >
        <button
          type="button"
          onClick={() => nav(-1)}
          className="sp-back"
          style={{
            background: 'none',
            border: 'none',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            color: 'var(--label)',
            fontSize: 14,
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          <Icon name="chevronLeft" />
          <span>{isFa ? 'بازگشت' : 'Back'}</span>
        </button>

        <h2 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: 'var(--label)' }}>
          {isFa ? 'انتخاب و ارتقای اشتراک' : 'Subscription Plans'}
        </h2>

        <div style={{ width: 48 }} />
      </div>

      {/* 2. Hero Presentation with 3D Gem */}
      <div
        style={{
          textAlign: 'center',
          padding: '20px 16px 24px',
          borderRadius: 24,
          background: 'radial-gradient(ellipse at top, rgba(14, 165, 233, 0.12), transparent 70%), var(--surface-2)',
          border: '1px solid var(--sep)',
          marginBottom: 20,
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12 }}>
          <SubscriptionGem
            tier={selectedTier}
            size={120}
            interactive={true}
            autoRotate={true}
          />
        </div>

        <h1
          style={{
            margin: '0 0 8px',
            fontSize: 20,
            fontWeight: 900,
            color: 'var(--label)',
            letterSpacing: '-0.02em',
          }}
        >
          {isFa ? 'هرچه بیوپاد بیشتر بداند، دقیق‌تر کمک می‌کند' : 'The more BioPad knows, the better it guides'}
        </h1>

        <p
          className="muted"
          style={{
            margin: '0 auto',
            maxWidth: 360,
            fontSize: 12.5,
            lineHeight: 1.6,
          }}
        >
          {isFa
            ? 'پلن‌های پولی، تحلیل هوش مصنوعی و گزارش‌های تخصصی را باز می‌کنند؛ پایش روزانه همیشه رایگان می‌ماند.'
            : 'Paid plans unlock AI coaching and advanced analytics. Daily tracking remains free forever.'}
        </p>
      </div>

      {/* 3. Billing Cycle Selector (Monthly vs 6-Month with 20% discount) */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          marginBottom: 16,
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            padding: 4,
            background: 'var(--surface-3)',
            borderRadius: 16,
            border: '1px solid var(--sep)',
            width: '100%',
            maxWidth: 360,
          }}
        >
          {Object.values(BILLING_CYCLES).map(cycle => {
            const active = selectedCycle === cycle.id
            return (
              <button
                key={cycle.id}
                type="button"
                onClick={() => setSelectedCycle(cycle.id)}
                style={{
                  flex: 1,
                  padding: '9px 12px',
                  borderRadius: 12,
                  border: 'none',
                  background: active ? 'var(--surface)' : 'transparent',
                  color: active ? 'var(--label)' : 'var(--label-2)',
                  fontWeight: active ? 800 : 600,
                  fontSize: 13,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                  boxShadow: active ? '0 2px 8px rgba(0,0,0,0.08)' : 'none',
                  transition: 'all 0.15s ease',
                }}
              >
                <span>{isFa ? cycle.titleFa : cycle.titleEn}</span>
                {cycle.badgeFa && (
                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 800,
                      padding: '2px 6px',
                      borderRadius: 99,
                      background: 'rgba(16, 185, 129, 0.15)',
                      color: '#059669',
                    }}
                  >
                    {isFa ? cycle.badgeFa : cycle.badgeEn}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* 4. Savings Callout Banner when 6-month is selected */}
      {selectedCycle === 'halfYear' && (
        <div
          style={{
            margin: '0 auto 20px',
            maxWidth: 360,
            padding: '8px 14px',
            borderRadius: 12,
            background: 'rgba(16, 185, 129, 0.08)',
            border: '1px solid rgba(16, 185, 129, 0.25)',
            fontSize: 11.5,
            fontWeight: 700,
            color: '#059669',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
          }}
        >
          <Icon name="sparkles" style={{ fontSize: 13 }} />
          <span>
            {isFa
              ? 'با انتخاب شش‌ماهه، پلاس ماهی ۷۹٬۲۰۰ تومان و پریمیوم ماهی ۱۵۱٬۲۰۰ تومان محاسبه می‌شود.'
              : 'Save 20% on all 6-month memberships.'}
          </span>
        </div>
      )}

      {/* Voucher Code Activation Box */}
      <div
        style={{
          margin: '0 auto 20px',
          padding: '16px 18px',
          borderRadius: 20,
          background: 'var(--surface-2)',
          border: '1px solid var(--sep)',
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: 10,
              background: 'color-mix(in srgb, var(--acc) 15%, transparent)',
              color: 'var(--acc)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name="key" size={17} />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 13.5, color: 'var(--label)' }}>
              {isFa ? 'کد اشتراک یا کارت هدیه دارید؟' : 'Have a Subscription Voucher?'}
            </div>
            <div style={{ fontSize: 11.5, color: 'var(--label-2)' }}>
              {isFa
                ? 'با وارد کردن کد اختصاصی، اشتراک شما بدون نیاز به پرداخت فعال می‌شود.'
                : 'Enter your voucher code to activate membership instantly without payment.'}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
          <input
            type="text"
            value={voucherCode}
            onChange={e => setVoucherCode(e.target.value.toUpperCase())}
            placeholder={isFa ? 'مثال: BIO-PLUS-30' : 'e.g. BIO-PLUS-30'}
            style={{
              flex: 1,
              padding: '10px 14px',
              borderRadius: 12,
              border: '1px solid var(--sep)',
              background: 'var(--surface)',
              color: 'var(--label)',
              fontSize: 13.5,
              fontWeight: 800,
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
              direction: 'ltr',
              textAlign: 'center',
            }}
          />
          <button
            type="button"
            disabled={isRedeeming || !voucherCode.trim()}
            onClick={handleRedeemVoucher}
            className="btn primary"
            style={{
              padding: '10px 18px',
              borderRadius: 12,
              fontSize: 13,
              fontWeight: 700,
              cursor: isRedeeming ? 'wait' : 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            {isRedeeming ? (isFa ? 'درحال بررسی...' : 'Checking...') : (isFa ? 'فعال‌سازی کد' : 'Redeem')}
          </button>
        </div>
      </div>

      {/* 4.5. Promotional Discount Coupon Box */}
      <div
        style={{
          margin: '0 auto 20px',
          padding: '16px 18px',
          borderRadius: 20,
          background: 'var(--surface-2)',
          border: '1px solid var(--sep)',
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: 10,
              background: 'rgba(16, 185, 129, 0.15)',
              color: '#10b981',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name="tag" size={17} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 800, fontSize: 13.5, color: 'var(--label)' }}>
              {isFa ? 'کد تخفیف جشنواره یا کمپین دارید؟' : 'Have a Promo Discount Code?'}
            </div>
            <div style={{ fontSize: 11.5, color: 'var(--label-2)' }}>
              {isFa
                ? 'با وارد کردن کد تخفیف، مبلغ پرداختی شما بلافاصله کاهش می‌یابد.'
                : 'Enter your coupon code to get an instant discount on your membership.'}
            </div>
          </div>
        </div>

        {appliedCoupon ? (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '10px 14px',
              borderRadius: 12,
              background: 'rgba(16, 185, 129, 0.1)',
              border: '1px solid rgba(16, 185, 129, 0.3)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{
                padding: '2px 8px',
                borderRadius: 6,
                background: '#10b981',
                color: '#fff',
                fontSize: 12,
                fontWeight: 900,
                fontFamily: 'monospace',
              }}>
                {appliedCoupon.coupon?.code}
              </span>
              <span style={{ fontSize: 12.5, fontWeight: 700, color: '#10b981' }}>
                {isFa ? `تخفیف ${formatToman(discountAmount, true)} اعمال شد!` : `${formatToman(discountAmount, false)} discount applied!`}
              </span>
            </div>
            <button
              type="button"
              onClick={handleRemoveCoupon}
              style={{
                background: 'transparent',
                border: 'none',
                color: '#ef4444',
                cursor: 'pointer',
                fontSize: 12,
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <Icon name="xmark" size={14} />
              <span>{isFa ? 'حذف' : 'Remove'}</span>
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
            <input
              type="text"
              value={couponCode}
              onChange={e => setCouponCode(e.target.value.toUpperCase())}
              placeholder={isFa ? 'مثال: OFF30 یا NOWRUZ' : 'e.g. OFF30'}
              style={{
                flex: 1,
                padding: '10px 14px',
                borderRadius: 12,
                border: '1px solid var(--sep)',
                background: 'var(--surface)',
                color: 'var(--label)',
                fontSize: 13.5,
                fontWeight: 800,
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
                direction: 'ltr',
                textAlign: 'center',
              }}
            />
            <button
              type="button"
              disabled={validatingCoupon || !couponCode.trim()}
              onClick={handleApplyCoupon}
              style={{
                padding: '10px 18px',
                borderRadius: 12,
                border: 'none',
                background: 'var(--acc)',
                color: 'var(--on-acc)',
                fontSize: 13,
                fontWeight: 700,
                cursor: validatingCoupon ? 'wait' : 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              {validatingCoupon ? (isFa ? 'در حال بررسی...' : 'Checking...') : (isFa ? 'اعمال تخفیف' : 'Apply')}
            </button>
          </div>
        )}
      </div>

      {/* 5. Plan Cards Matrix */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {Object.values(planTiers).map(tier => {
          const isSelected = selectedTier === tier.id
          const isCurrent = currentSub.tier === tier.id
          const planPrice = calcPlanPrice(tier.id, selectedCycle, null, planTiers)

          return (
            <div
              key={tier.id}
              onClick={() => setSelectedTier(tier.id)}
              style={{
                borderRadius: 22,
                padding: '18px 20px',
                background: isSelected
                  ? 'var(--surface)'
                  : 'var(--surface-2)',
                border: isSelected
                  ? `2px solid ${tier.color}`
                  : '1px solid var(--sep)',
                boxShadow: isSelected
                  ? `0 8px 24px ${tier.color}22`
                  : 'none',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                position: 'relative',
              }}
            >
              {/* Badge & Selection Status */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 10,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span
                    style={{
                      width: 14,
                      height: 14,
                      borderRadius: 99,
                      background: tier.color,
                      display: 'inline-block',
                    }}
                  />
                  <h3
                    style={{
                      margin: 0,
                      fontSize: 17,
                      fontWeight: 900,
                      color: 'var(--label)',
                    }}
                  >
                    {isFa ? tier.titleFa : tier.titleEn}
                  </h3>

                  {tier.badgeFa && (
                    <span
                      style={{
                        padding: '2px 8px',
                        borderRadius: 8,
                        background: `${tier.color}1a`,
                        color: tier.color,
                        fontSize: 10.5,
                        fontWeight: 800,
                      }}
                    >
                      {isFa ? tier.badgeFa : tier.badgeEn}
                    </span>
                  )}

                  {isCurrent && (
                    <span
                      style={{
                        padding: '2px 8px',
                        borderRadius: 8,
                        background: 'rgba(16, 185, 129, 0.12)',
                        color: '#059669',
                        fontSize: 10.5,
                        fontWeight: 800,
                      }}
                    >
                      {isFa ? 'پلن فعلی' : 'Current'}
                    </span>
                  )}
                </div>

                {/* Radio Circle Indicator */}
                <div
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: 99,
                    border: isSelected ? `6px solid ${tier.color}` : '2px solid var(--sep)',
                    background: 'var(--surface)',
                    boxSizing: 'border-box',
                    transition: 'border 0.15s ease',
                  }}
                />
              </div>

              {/* Tagline */}
              <div className="muted small" style={{ fontSize: 12, marginBottom: 14, lineHeight: 1.5 }}>
                {isFa ? tier.taglineFa : tier.taglineEn}
              </div>

              {/* Price Row */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'baseline',
                  gap: 6,
                  padding: '10px 14px',
                  borderRadius: 14,
                  background: 'var(--surface-3)',
                  marginBottom: 16,
                }}
              >
                {tier.id === 'basic' ? (
                  <span style={{ fontSize: 18, fontWeight: 900, color: 'var(--label)' }}>
                    {isFa ? 'رایگان برای همیشه' : 'Free Forever'}
                  </span>
                ) : (
                  <>
                    <span style={{ fontSize: 22, fontWeight: 900, color: tier.color }}>
                      {formatToman(planPrice.monthlyEquivalent, isFa)}
                    </span>
                    <span className="muted small" style={{ fontSize: 11 }}>
                      {isFa ? '/ ماهانه' : '/ month'}
                    </span>

                    {selectedCycle === 'halfYear' && (
                      <span
                        className="muted small"
                        style={{
                          marginInlineStart: 'auto',
                          fontSize: 11,
                          fontWeight: 600,
                        }}
                      >
                        {isFa
                          ? `(کل ۶ ماه: ${formatToman(planPrice.total, isFa)})`
                          : `(Total: ${formatToman(planPrice.total, false)})`}
                      </span>
                    )}
                  </>
                )}
              </div>

              {/* Feature Checklist */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
                {tier.features.map((feat, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      fontSize: 12,
                      color: feat.included ? 'var(--label)' : 'var(--label-3)',
                      opacity: feat.included ? 1 : 0.55,
                    }}
                  >
                    <Icon
                      name={feat.included ? 'check' : 'minus'}
                      style={{
                        fontSize: 12,
                        color: feat.included ? tier.color : 'var(--label-3)',
                        flexShrink: 0,
                      }}
                    />
                    <span>{isFa ? feat.textFa : feat.textEn}</span>
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>

      {/* 6. Sticky Floating Bottom Action Bar */}
      <div
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          background: 'var(--surface)',
          borderTop: '1px solid var(--sep)',
          padding: '12px 18px 24px',
          boxShadow: '0 -4px 20px rgba(0,0,0,0.1)',
          zIndex: 100,
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: 480,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <div>
            <div className="muted small" style={{ fontSize: 11 }}>
              {isFa ? 'مبلغ قابل پرداخت:' : 'Total Payable:'}
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
              <div style={{ fontSize: 16, fontWeight: 900, color: appliedCoupon ? '#10b981' : 'var(--label)' }}>
                {formatToman(effectiveTotal, isFa)}
              </div>
              {appliedCoupon && (
                <div style={{ fontSize: 12, color: 'var(--label-3)', textDecoration: 'line-through' }}>
                  {formatToman(pricing.total, isFa)}
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            disabled={isCurrentPlanSelected || isProcessing}
            onClick={() => setShowConfirmModal(true)}
            style={{
              padding: '12px 24px',
              borderRadius: 14,
              border: 'none',
              background: isCurrentPlanSelected ? 'var(--surface-3)' : activePlanObj.color,
              color: isCurrentPlanSelected ? 'var(--label-3)' : '#ffffff',
              fontSize: 14,
              fontWeight: 800,
              cursor: isCurrentPlanSelected ? 'default' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              boxShadow: isCurrentPlanSelected ? 'none' : `0 4px 14px ${activePlanObj.color}44`,
              transition: 'all 0.15s ease',
            }}
          >
            <Icon name="check" style={{ fontSize: 15 }} />
            <span>
              {isCurrentPlanSelected
                ? (isFa ? 'همین پلن فعال است' : 'Current Plan')
                : (isFa ? `فعال‌سازی پلن ${activePlanObj.titleFa}` : `Activate ${activePlanObj.titleEn}`)}
            </span>
          </button>
        </div>
      </div>

      {/* 7. Purchase Confirmation Modal */}
      {showConfirmModal && (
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
          onClick={() => !isProcessing && setShowConfirmModal(false)}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: 400,
              background: 'var(--surface)',
              borderRadius: 24,
              border: '1px solid var(--sep)',
              padding: '24px 20px',
              textAlign: 'center',
              boxShadow: '0 10px 40px rgba(0,0,0,0.3)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12 }}>
              <SubscriptionGem tier={selectedTier} size={88} autoRotate={true} />
            </div>

            <h3 style={{ margin: '0 0 8px', fontSize: 17, fontWeight: 800, color: 'var(--label)' }}>
              {isFa ? `تأیید عضویت پلن ${activePlanObj.titleFa}` : `Confirm ${activePlanObj.titleEn} Plan`}
            </h3>

            <div style={{
              margin: '12px 0 16px',
              padding: '12px 14px',
              borderRadius: 14,
              background: 'var(--surface-2)',
              border: '1px solid var(--sep)',
              textAlign: isFa ? 'right' : 'left',
              fontSize: 12.5,
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--label-2)' }}>
                <span>{isFa ? 'پلن و دوره:' : 'Plan & Cycle:'}</span>
                <span style={{ fontWeight: 700, color: 'var(--label)' }}>
                  {isFa ? `${activePlanObj.titleFa} (${selectedCycle === 'halfYear' ? 'شش‌ماهه' : 'ماهانه'})` : `${activePlanObj.titleEn} (${selectedCycle})`}
                </span>
              </div>
              {appliedCoupon && (
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#10b981' }}>
                  <span>{isFa ? `تخفیف (${appliedCoupon.coupon?.code}):` : `Discount (${appliedCoupon.coupon?.code}):`}</span>
                  <span style={{ fontWeight: 800 }}>- {formatToman(discountAmount, isFa)}</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--sep)', paddingTop: 6, fontWeight: 800 }}>
                <span style={{ color: 'var(--label)' }}>{isFa ? 'مبلغ نهایی:' : 'Final Payable:'}</span>
                <span style={{ color: appliedCoupon ? '#10b981' : 'var(--label)', fontSize: 14 }}>
                  {formatToman(effectiveTotal, isFa)}
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              <button
                type="button"
                disabled={isProcessing}
                onClick={() => setShowConfirmModal(false)}
                style={{
                  flex: 1,
                  padding: '11px',
                  borderRadius: 12,
                  border: '1px solid var(--sep)',
                  background: 'var(--surface-2)',
                  color: 'var(--label)',
                  fontWeight: 700,
                  fontSize: 13,
                  cursor: 'pointer',
                }}
              >
                {isFa ? 'انصراف' : 'Cancel'}
              </button>

              <button
                type="button"
                disabled={isProcessing}
                onClick={handleConfirmPurchase}
                style={{
                  flex: 1.4,
                  padding: '11px',
                  borderRadius: 12,
                  border: 'none',
                  background: activePlanObj.color,
                  color: '#ffffff',
                  fontWeight: 800,
                  fontSize: 13,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                }}
              >
                {isProcessing ? (
                  <span>{isFa ? 'در حال فعال‌سازی…' : 'Processing…'}</span>
                ) : (
                  <>
                    <Icon name="check" style={{ fontSize: 14 }} />
                    <span>{isFa ? 'پرداخت و شروع' : 'Confirm'}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
