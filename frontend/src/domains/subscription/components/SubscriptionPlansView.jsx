import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { api } from '@shared/api/api.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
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
import SubscriptionReceiptModal from './SubscriptionReceiptModal.jsx'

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
  const [receiptOpen, setReceiptOpen] = useState(false)
  const [voucherCode, setVoucherCode] = useState('')
  const [isRedeeming, setIsRedeeming] = useState(false)
  const [couponCode, setCouponCode] = useState('')
  const [appliedCoupon, setAppliedCoupon] = useState(null)
  const [validatingCoupon, setValidatingCoupon] = useState(false)

  const pricing = calcPlanPrice(selectedTier, selectedCycle, null, planTiers)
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

  return (
    <div
      className="subscription-plans-view narrow"
      style={{
        paddingBottom: 'calc(186px + env(safe-area-inset-bottom, 0px))',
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

      {/* 5. Sticky bottom action: the amount and the one payment path that is open */}
      <div className="fixed inset-x-0 bottom-0 z-[100] border-t border-[var(--sep)] bg-[var(--surface)]/95 backdrop-blur-xl">
        <div
          className="mx-auto flex w-full max-w-[480px] flex-col gap-2 px-4 pt-2.5"
          style={{ paddingBottom: 'max(12px, env(safe-area-inset-bottom, 0px))' }}
        >
          {/* Notification: payment info */}
          <div
            className={
              'flex items-start gap-2 rounded-xl border px-2.5 py-1.5 text-[11px] font-semibold leading-[1.6] ' +
              (isReferralDiscount
                ? 'border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                : 'border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-400')
            }
          >
            <Icon
              name={isReferralDiscount ? 'gift' : 'info'}
              className={'mt-[3px] flex-none text-[13px] ' + (isReferralDiscount ? 'text-emerald-500' : 'text-amber-500')}
            />
            <span className="min-w-0">
              {isReferralDiscount
                ? (isFa ? 'تخفیف معرف: ۲۰٪ تخفیف ویژه شما بر روی صورت‌حساب اعمال شده است.' : 'Referral discount: 20% discount applied to your order.')
                : (isFa ? 'پرداخت آنلاین غیرفعال است؛ با فیش واریزی کارت‌به‌کارت یا کد گیفت کارت فعال کنید.' : 'Online payment is off. Pay by bank receipt or a gift card code.')}
            </span>
          </div>

          {/* Amount: a struck-through original behind the bold payable figure */}
          <div className="flex items-baseline justify-between gap-3">
            <span className="shrink-0 text-[10.5px] font-bold text-[var(--label-2)]">
              {isFa ? 'مبلغ قابل پرداخت' : 'Total payable'}
            </span>

            <span className="flex min-w-0 flex-wrap items-baseline justify-end gap-x-2 gap-y-0.5">
              {discountAmount > 0 && (
                <span className="text-[10.5px] font-medium text-[var(--label-3)] line-through">
                  {formatToman(pricing.total, isFa)}
                </span>
              )}
              <span
                className={
                  'text-[18px] font-black leading-tight ' +
                  (discountAmount > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-[var(--label)]')
                }
              >
                {formatToman(effectiveTotal, isFa)}
              </span>
            </span>
          </div>

          <button
            type="button"
            onClick={() => setReceiptOpen(true)}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[var(--acc)] text-[13px] font-extrabold text-[var(--on-acc)] shadow-[0_10px_24px_-14px_var(--acc)] transition-transform active:scale-[0.98]"
          >
            <Icon name="camera" className="text-[16px]" />
            <span>{isFa ? 'پرداخت با فیش واریزی کارت‌به‌کارت' : 'Pay by bank transfer receipt'}</span>
          </button>
        </div>
      </div>

      <SubscriptionReceiptModal
        isOpen={receiptOpen}
        onClose={() => setReceiptOpen(false)}
        isFa={isFa}
        initialTier={selectedTier === 'basic' ? 'plus' : selectedTier}
        initialCycle={selectedCycle}
      />
    </div>
  )
}
