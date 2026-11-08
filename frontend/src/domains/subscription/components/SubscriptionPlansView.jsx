import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { api } from '@shared/api/api.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  PLAN_TIERS,
  getActivePlanTiers,
  calcPlanPrice,
  formatToman,
  DEFAULT_SUBSCRIPTION,
  effectiveSubscription,
} from '../lib/subscription.js'
import SubPageHeader from '@shared/ui/SubPageHeader.jsx'
import Icon from '@shared/ui/Icon.jsx'
import SubscriptionHeroSection from './SubscriptionHeroSection.jsx'
import SubscriptionVoucherCouponSection from './SubscriptionVoucherCouponSection.jsx'
import SubscriptionPlanCard from './SubscriptionPlanCard.jsx'
import SubscriptionConfirmModal from './SubscriptionConfirmModal.jsx'

// Subscription and plans management with voucher & promo coupon redemption
export default function SubscriptionPlansView() {
  const nav = useNavigate()
  const isFa = baseLang(getLang()) === 'fa'
  const S = useStore(s => s.S)
  const user = useStore(s => s.user)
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
  const isReferralDiscount = Boolean(user?.referralDiscountAvailable)
  const referralDiscountAmount = isReferralDiscount ? Math.round(pricing.total * 0.2) : 0
  const couponDiscountAmount = appliedCoupon?.discountAmount || 0
  const discountAmount = couponDiscountAmount + referralDiscountAmount
  const effectiveTotal = Math.max(0, pricing.total - discountAmount)

  const handleApplyCoupon = async () => {
    const code = couponCode.trim().toUpperCase()
    if (!code) return toast(isFa ? 'لطفاً کد تخفیف را وارد کنید' : 'Enter coupon code')
    try {
      setValidatingCoupon(true)
      const res = await api('/api/coupons/validate', {
        method: 'POST',
        body: JSON.stringify({
          code,
          amount: pricing.total,
          tier: selectedTier,
          cycle: selectedCycle,
        }),
      })
      if (res?.valid) {
        setAppliedCoupon(res)
        const bonusDays = res.durationDays || res.bonusDays || 0
        const bonusMsg = bonusDays > 0 ? ` (${toPersianDigits(bonusDays)} روز اشتراک هدیه)` : ''
        toast(isFa ? `کد تخفیف ${res.coupon?.code} با موفقیت اعمال شد!${bonusMsg}` : 'Coupon applied!')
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

        // In 6-month cycle: 180 days; in monthly: 30 days + bonus days from coupon
        const bonusDays = appliedCoupon?.durationDays || appliedCoupon?.bonusDays || 0
        const baseDays = selectedCycle === 'halfYear' ? 180 : 30
        const addedDays = baseDays + bonusDays
        draft.subscription.daysLeft = addedDays
        draft.subscription.periodDays = addedDays

        // Create new invoice record
        const bonusInvoiceText = bonusDays > 0 ? ` + ${toPersianDigits(bonusDays)} روز هدیه` : ''
        const newInvoice = {
          id: `inv_${Date.now().toString().slice(-4)}`,
          title: `اشتراک ${activePlanObj.titleFa} ${selectedCycle === 'halfYear' ? '۶ ماهه' : 'ماهانه'}${appliedCoupon ? ` (کد تخفیف ${appliedCoupon.coupon.code}${bonusInvoiceText})` : ''}`,
          date: isFa ? 'هم‌اکنون' : 'Just now',
          amount: effectiveTotal,
          status: 'paid',
          refId: `BP-${Math.floor(1000000 + Math.random() * 9000000)}`,
        }

        draft.subscription.invoices = [newInvoice, ...(draft.subscription.invoices || [])]
      })

      if (user?.referralDiscountAvailable) {
        useStore.getState().setUser({ ...user, referralDiscountAvailable: false })
      }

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
        paddingBottom: 150,
        direction: isFa ? 'rtl' : 'ltr',
      }}
    >
      {/* 1. Header Navigation */}
      <SubPageHeader
        title={isFa ? 'انتخاب و ارتقای اشتراک' : 'Subscription Plans'}
        backLabel={isFa ? 'بازگشت' : 'Back'}
        onBack={() => nav(-1)}
      />

      {/* 2. Hero Gem & Billing Cycle */}
      <SubscriptionHeroSection
        selectedTier={selectedTier}
        selectedCycle={selectedCycle}
        setSelectedCycle={setSelectedCycle}
        isFa={isFa}
      />

      {/* Referral Discount Notice */}
      {isReferralDiscount && (
        <div className="p-3.5 mb-3 rounded-2xl bg-gradient-to-r from-amber-500/15 to-orange-500/15 border border-amber-500/30 flex items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-500 flex items-center justify-center shrink-0">
              <Icon name="gift" style={{ fontSize: 16 }} />
            </span>
            <div>
              <div className="text-[12.5px] font-extrabold text-amber-600 dark:text-amber-400">
                {isFa ? '۲۰٪ تخفیف معرف شما فعال است!' : '20% Referral Discount Active!'}
              </div>
              <div className="text-[11px] text-[var(--label-2)] mt-0.5">
                {isFa ? 'این تخفیف به‌صورت خودکار بر روی مبلغ کل اولین خرید اشتراک شما کسر گردید.' : 'Automatically deducted from your first subscription purchase.'}
              </div>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-amber-500 text-white text-[11px] font-black shrink-0">
            {isFa ? '۲۰٪ هدیه' : '20% OFF'}
          </span>
        </div>
      )}

      {/* 3. Voucher & Coupon Sections */}
      <SubscriptionVoucherCouponSection
        voucherCode={voucherCode}
        setVoucherCode={setVoucherCode}
        isRedeeming={isRedeeming}
        handleRedeemVoucher={handleRedeemVoucher}
        couponCode={couponCode}
        setCouponCode={setCouponCode}
        appliedCoupon={appliedCoupon}
        validatingCoupon={validatingCoupon}
        handleApplyCoupon={handleApplyCoupon}
        handleRemoveCoupon={handleRemoveCoupon}
        discountAmount={discountAmount}
        isFa={isFa}
      />

      {/* 4. Plan Cards Matrix */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {Object.values(planTiers).map(tier => (
          <SubscriptionPlanCard
            key={tier.id}
            tier={tier}
            selectedTier={selectedTier}
            setSelectedTier={setSelectedTier}
            currentSub={currentSub}
            selectedCycle={selectedCycle}
            planTiers={planTiers}
            isFa={isFa}
          />
        ))}
      </div>

      {/* 5. Sticky Floating Bottom Action Bar */}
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
            flexDirection: 'column',
            gap: 10,
          }}
        >
          {/* Notification: Payment info */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '8px 12px',
              borderRadius: 10,
              background: isReferralDiscount ? 'rgba(16, 185, 129, 0.12)' : 'rgba(245, 158, 11, 0.12)',
              border: isReferralDiscount ? '1px solid rgba(16, 185, 129, 0.28)' : '1px solid rgba(245, 158, 11, 0.28)',
              color: isReferralDiscount ? '#059669' : '#d97706',
              fontSize: 12,
              fontWeight: 600,
              lineHeight: 1.4,
            }}
          >
            <Icon name={isReferralDiscount ? 'gift' : 'info'} size={15} style={{ flexShrink: 0, color: isReferralDiscount ? '#10b981' : '#f59e0b' }} />
            <span>
              {isReferralDiscount
                ? (isFa ? 'تخفیف معرف: ۲۰٪ تخفیف ویژه شما بر روی صورت‌حساب اعمال شده است.' : 'Referral discount: 20% discount applied to your order.')
                : (isFa ? 'پرداخت در حال حاضر فقط با کد تخفیف موقت امکان‌پذیر است.' : 'Payment is currently only available with temporary discount coupon.')}
            </span>
          </div>

          <div
            style={{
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
                <div style={{ fontSize: 16, fontWeight: 900, color: discountAmount > 0 ? '#10b981' : 'var(--label)' }}>
                  {formatToman(effectiveTotal, isFa)}
                </div>
                {discountAmount > 0 && (
                  <div style={{ fontSize: 12, color: 'var(--label-3)', textDecoration: 'line-through' }}>
                    {formatToman(pricing.total, isFa)}
                  </div>
                )}
              </div>
            </div>

            {(() => {
              const canCheckout = Boolean(appliedCoupon || isReferralDiscount)
              return (
                <button
                  type="button"
                  disabled={!canCheckout || isCurrentPlanSelected || isProcessing}
                  onClick={() => {
                    if (!canCheckout) return
                    setShowConfirmModal(true)
                  }}
                  style={{
                    padding: '12px 24px',
                    borderRadius: 14,
                    border: 'none',
                    background: (!canCheckout || isCurrentPlanSelected) ? 'var(--surface-3)' : activePlanObj.color,
                    color: (!canCheckout || isCurrentPlanSelected) ? 'var(--label-3)' : '#ffffff',
                    fontSize: 14,
                    fontWeight: 800,
                    cursor: (!canCheckout || isCurrentPlanSelected) ? 'not-allowed' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    boxShadow: (!canCheckout || isCurrentPlanSelected) ? 'none' : `0 4px 14px ${activePlanObj.color}44`,
                    transition: 'all 0.15s ease',
                    opacity: (!canCheckout && !isCurrentPlanSelected) ? 0.75 : 1,
                  }}
                >
                  <Icon name={!canCheckout && !isCurrentPlanSelected ? 'lock' : 'check'} style={{ fontSize: 15 }} />
                  <span>
                    {isCurrentPlanSelected
                      ? (isFa ? 'همین پلن فعال است' : 'Current Plan')
                      : (isFa ? `فعال‌سازی پلن ${activePlanObj.titleFa}` : `Activate ${activePlanObj.titleEn}`)}
                  </span>
                </button>
              )
            })()}
          </div>
        </div>
      </div>

      {/* 6. Purchase Confirmation Modal */}
      <SubscriptionConfirmModal
        show={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        isProcessing={isProcessing}
        selectedTier={selectedTier}
        activePlanObj={activePlanObj}
        selectedCycle={selectedCycle}
        pricing={pricing}
        effectiveTotal={effectiveTotal}
        appliedCoupon={appliedCoupon}
        discountAmount={discountAmount}
        isReferralDiscount={isReferralDiscount}
        referralDiscountAmount={referralDiscountAmount}
        onConfirm={handleConfirmPurchase}
        isFa={isFa}
      />
    </div>
  )
}
