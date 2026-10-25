import { useState } from 'react'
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
  formatToman,
  KNOWN_COUPONS,
  DEFAULT_SUBSCRIPTION,
  effectiveSubscription,
} from '../../lib/subscription/subscription.js'
import SubscriptionGem from '../../components/subscription/SubscriptionGem.jsx'
import Icon from '../../components/ui/Icon.jsx'
import { Section, Row, Switch } from '../../components/ui/controls.jsx'

export default function SubscriptionManagementView() {
  const nav = useNavigate()
  const isFa = baseLang(getLang()) === 'fa'
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)

  const sub = effectiveSubscription(S?.subscription)
  const allTiers = getActivePlanTiers(S)
  const tier = allTiers[sub.tier] || allTiers.basic || PLAN_TIERS.basic
  const cycle = BILLING_CYCLES[sub.cycle] || BILLING_CYCLES.monthly
  const isBasic = sub.tier === 'basic'

  const [couponCode, setCouponCode] = useState('')
  const [couponModalOpen, setCouponModalOpen] = useState(false)
  const [autoRenewModalOpen, setAutoRenewModalOpen] = useState(false)

  // Remaining days percentage progress
  const daysTotal = Math.max(1, sub.periodDays || (sub.cycle === 'halfYear' ? 180 : 30))
  const daysLeft = Math.max(0, sub.daysLeft ?? (isBasic ? 0 : 30))
  const daysPassed = Math.max(0, daysTotal - daysLeft)
  const progressPct = Math.min(100, Math.round((daysPassed / daysTotal) * 100))

  const handleToggleAutoRenew = val => {
    if (!val) {
      // Prompt safety confirmation
      setAutoRenewModalOpen(true)
    } else {
      update(draft => {
        if (!draft.subscription) draft.subscription = { ...DEFAULT_SUBSCRIPTION }
        draft.subscription.autoRenew = true
      })
      toast(isFa ? 'تمدید خودکار اشتراک فعال شد' : 'Auto-renew turned on')
    }
  }

  const confirmTurnOffAutoRenew = () => {
    update(draft => {
      if (!draft.subscription) draft.subscription = { ...DEFAULT_SUBSCRIPTION }
      draft.subscription.autoRenew = false
    })
    setAutoRenewModalOpen(false)
    toast(
      isFa
        ? 'تمدید خودکار غیرفعال شد؛ اشتراک تا پایان دوره فعال است.'
        : 'Auto-renew disabled. Membership stays active until period end.'
    )
  }

  const handleApplyCoupon = async () => {
    const code = couponCode.trim().toUpperCase()
    if (!code) return

    // 1. Try redeeming as backend subscription activation code
    try {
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
      toast(isFa ? `کد اشتراک فعال شد! ${toPersianDigits(res.durationDays)} روز اشتراک ${res.tier === 'premium' ? 'پریمیوم' : 'پلاس'} به حسابتان افزوده شد ✅` : res.message)
      setCouponModalOpen(false)
      setCouponCode('')
      return
    } catch (err) {
      if (err.message && !err.message.includes('نامعتبر') && !err.message.includes('not found')) {
        return toast(err.message)
      }
    }

    // 2. Fallback to promo discount coupons
    const match = KNOWN_COUPONS[code]
    if (match) {
      toast(
        isFa
          ? `کد تخفیف ${toPersianDigits(match.discountPct)}٪ اعمال شد: ${match.description}`
          : `${match.discountPct}% discount code applied!`
      )
      setCouponModalOpen(false)
      setCouponCode('')
      nav('/subscription/plans')
    } else {
      toast(isFa ? 'کد اشتراک یا کوپن تخفیف نامعتبر است' : 'Invalid subscription or promo code')
    }
  }

  return (
    <div
      className="subscription-management-view"
      style={{
        direction: isFa ? 'rtl' : 'ltr',
        paddingBottom: 40,
      }}
    >
      {/* 1. Hero Current Plan Card */}
      <div
        style={{
          borderRadius: 24,
          padding: '20px 20px 22px',
          background: `radial-gradient(ellipse at top right, ${tier.color}1f, transparent 70%), var(--surface)`,
          border: `1.5px solid ${tier.color}44`,
          boxShadow: `0 8px 30px ${tier.color}18`,
          marginBottom: 20,
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            marginBottom: 16,
          }}
        >
          <div style={{ flex: 1, minWidth: 0 }}>
            {/* Tier Title + Status Badges */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <h2
                style={{
                  margin: 0,
                  fontSize: 22,
                  fontWeight: 900,
                  color: 'var(--label)',
                  letterSpacing: '-0.02em',
                }}
              >
                {isFa ? `پلن ${tier.titleFa}` : `${tier.titleEn} Plan`}
              </h2>

              {sub.isTrial && (
                <span
                  style={{
                    padding: '3px 8px',
                    borderRadius: 8,
                    background: `${tier.color}22`,
                    color: tier.color,
                    fontSize: 11,
                    fontWeight: 800,
                  }}
                >
                  {isFa ? 'دوره هدیه' : 'Gift Trial'}
                </span>
              )}

              {isBasic ? (
                <span
                  style={{
                    padding: '3px 8px',
                    borderRadius: 8,
                    background: 'rgba(16, 185, 129, 0.12)',
                    color: '#059669',
                    fontSize: 11,
                    fontWeight: 700,
                  }}
                >
                  {isFa ? 'رایگان برای همیشه' : 'Free Forever'}
                </span>
              ) : (
                <span
                  style={{
                    padding: '3px 8px',
                    borderRadius: 8,
                    background: sub.autoRenew ? 'rgba(16, 185, 129, 0.12)' : 'rgba(239, 68, 68, 0.12)',
                    color: sub.autoRenew ? '#059669' : '#dc2626',
                    fontSize: 11,
                    fontWeight: 700,
                  }}
                >
                  {sub.autoRenew
                    ? (isFa ? 'تمدید خودکار فعال' : 'Auto-renew ON')
                    : (isFa ? 'تمدید خودکار خاموش' : 'Auto-renew OFF')}
                </span>
              )}
            </div>

            <div className="muted small" style={{ fontSize: 12, marginTop: 4, lineHeight: 1.5 }}>
              {isFa ? tier.taglineFa : tier.taglineEn}
            </div>
          </div>

          {/* 3D Rotating Gem */}
          <SubscriptionGem
            tier={sub.tier}
            size={78}
            interactive={true}
            autoRotate={true}
          />
        </div>

        {/* Days Left Countdown & Progress Bar OR Free Tier Notice */}
        {isBasic ? (
          <div
            style={{
              marginBottom: 16,
              padding: '10px 14px',
              borderRadius: 12,
              background: 'var(--surface-2)',
              fontSize: 12,
              color: 'var(--label-2)',
              lineHeight: 1.6,
            }}
          >
            {isFa
              ? 'شما در حال استفاده از پلن رایگان بیوپاد هستید. جهت استفاده نامحدود از تحلیل‌های هوش مصنوعی، مربیگری فیزیولوژیک و خروجی گزارش‌های پیشرفته، پلن خود را به پلاس یا پریمیوم ارتقا دهید.'
              : 'You are using the free Basic plan. Upgrade anytime to unlock AI physiological coaching and advanced analytics.'}
          </div>
        ) : (
          <div style={{ marginBottom: 16 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 6,
                fontSize: 12,
                fontWeight: 700,
              }}
            >
              <span style={{ color: 'var(--label)' }}>
                {isFa
                  ? `${toPersianDigits(daysLeft)} روز باقی مانده تا تمدید`
                  : `${daysLeft} days remaining`}
              </span>
              <span className="muted small" style={{ fontSize: 11 }}>
                {isFa
                  ? `تاریخ تمدید: ${sub.renewalDate || '۲۱ فروردین'}`
                  : `Renewal: ${sub.renewalDate || 'Apr 10'}`}
              </span>
            </div>

            <div
              style={{
                height: 7,
                borderRadius: 99,
                background: 'var(--surface-3)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  height: '100%',
                  width: `${100 - progressPct}%`,
                  background: `linear-gradient(90deg, ${tier.color}, #38bdf8)`,
                  borderRadius: 99,
                  transition: 'width 0.4s ease',
                }}
              />
            </div>
          </div>
        )}

        {/* Action Button: Upgrade / Change Plan */}
        <button
          type="button"
          onClick={() => nav('/subscription/plans')}
          style={{
            width: '100%',
            padding: '11px 16px',
            background: isBasic ? '#0284c7' : tier.color,
            color: '#ffffff',
            borderRadius: 14,
            border: 'none',
            fontSize: 13.5,
            fontWeight: 800,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            boxShadow: `0 4px 14px ${isBasic ? '#0284c735' : `${tier.color}35`}`,
          }}
        >
          <Icon name="sparkles" style={{ fontSize: 15 }} />
          <span>{isBasic ? (isFa ? 'مشاهده پلن‌ها و ارتقا به پلاس' : 'View Plans & Upgrade to Plus') : (isFa ? 'تغییر یا ارتقای پلن اشتراک' : 'Change or Upgrade Plan')}</span>
        </button>
      </div>

      {/* 2. Section: Renewal & Payment Controls */}
      <Section title={isFa ? 'تمدید و تنظیمات پرداخت' : 'Billing & Payment'}>
        <Row
          icon="repeat"
          iconTint="var(--green)"
          title={isFa ? 'تمدید خودکار اشتراک' : 'Auto-Renew Membership'}
          subtitle={
            isFa
              ? 'تمدید مجدد در پایان دوره بدون وقفه در دسترسی'
              : 'Automatically renew when current period ends'
          }
        >
          <Switch
            checked={!!sub.autoRenew}
            onChange={handleToggleAutoRenew}
          />
        </Row>

        <Row
          icon="shield"
          iconTint="var(--blue)"
          title={isFa ? 'روش پرداخت متصل' : 'Payment Method'}
          subtitle={isFa ? 'کارت بانکی شتاب / کیف پول امن' : 'Saved Card / Wallet'}
          value={isFa ? 'متصل' : 'Active'}
          accessory="chevron"
          onClick={() => toast(isFa ? 'روش پرداخت پیش‌فرض فعال است' : 'Payment method active')}
        />

        <Row
          icon="star"
          iconTint="var(--orange)"
          title={isFa ? 'ثبت کد تخفیف یا هدیه' : 'Redeem Coupon'}
          subtitle={isFa ? 'افزودن تخفیف برای دوره‌های بعدی' : 'Apply promo code for discounts'}
          accessory="chevron"
          onClick={() => setCouponModalOpen(true)}
        />
      </Section>

      {/* 3. Section: Payment History & Invoices */}
      <Section title={isFa ? 'تاریخچه پرداخت و صورت‌حساب‌ها' : 'Invoice History'}>
        {(sub.invoices || []).map(inv => (
          <Row
            key={inv.id}
            icon="note"
            iconTint="var(--purple)"
            title={inv.title}
            subtitle={`${inv.date} · پیگیری: ${toPersianDigits(inv.refId)}`}
            value={formatToman(inv.amount, isFa)}
          >
            <span
              style={{
                fontSize: 10.5,
                fontWeight: 800,
                padding: '3px 8px',
                borderRadius: 8,
                background: 'rgba(16, 185, 129, 0.12)',
                color: '#059669',
                marginInlineStart: 8,
              }}
            >
              {isFa ? 'پرداخت‌شده' : 'Paid'}
            </span>
          </Row>
        ))}
      </Section>

      {/* 4. Auto-Renew Turn-Off Safety Modal */}
      {autoRenewModalOpen && (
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
          onClick={() => setAutoRenewModalOpen(false)}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: 380,
              background: 'var(--surface)',
              borderRadius: 22,
              border: '1px solid var(--sep)',
              padding: '22px 20px',
              textAlign: 'center',
              boxShadow: '0 10px 40px rgba(0,0,0,0.3)',
            }}
          >
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 99,
                background: 'rgba(239, 68, 68, 0.12)',
                color: '#dc2626',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 14px',
              }}
            >
              <Icon name="warning" style={{ fontSize: 24 }} />
            </div>

            <h3 style={{ margin: '0 0 8px', fontSize: 16, fontWeight: 800, color: 'var(--label)' }}>
              {isFa ? 'غیرفعال‌سازی تمدید خودکار؟' : 'Disable Auto-Renew?'}
            </h3>

            <p className="muted small" style={{ fontSize: 12, lineHeight: 1.6, marginBottom: 18 }}>
              {isFa
                ? 'با خاموش کردن این گزینه، پس از پایان ۳۸ روز باقیمانده، حساب شما به پلن پایه منتقل شده و تحلیل‌های پیشرفته متوقف می‌شوند.'
                : 'After remaining days expire, account will revert to Basic plan.'}
            </p>

            <div style={{ display: 'flex', gap: 10 }}>
              <button
                type="button"
                onClick={() => setAutoRenewModalOpen(false)}
                style={{
                  flex: 1,
                  padding: '10px',
                  borderRadius: 12,
                  border: '1px solid var(--sep)',
                  background: 'var(--surface-2)',
                  color: 'var(--label)',
                  fontWeight: 700,
                  fontSize: 13,
                  cursor: 'pointer',
                }}
              >
                {isFa ? 'ادامه اشتراک' : 'Keep Active'}
              </button>

              <button
                type="button"
                onClick={confirmTurnOffAutoRenew}
                style={{
                  flex: 1,
                  padding: '10px',
                  borderRadius: 12,
                  border: 'none',
                  background: '#dc2626',
                  color: '#ffffff',
                  fontWeight: 800,
                  fontSize: 13,
                  cursor: 'pointer',
                }}
              >
                {isFa ? 'خاموش کردن' : 'Turn Off'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. Coupon Entry Modal */}
      {couponModalOpen && (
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
          onClick={() => setCouponModalOpen(false)}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: 380,
              background: 'var(--surface)',
              borderRadius: 22,
              border: '1px solid var(--sep)',
              padding: '22px 20px',
              boxShadow: '0 10px 40px rgba(0,0,0,0.3)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: 'var(--label)' }}>
                {isFa ? 'ثبت کد اشتراک یا تخفیف' : 'Enter Voucher or Coupon Code'}
              </h3>
              <button
                type="button"
                onClick={() => setCouponModalOpen(false)}
                className="iconbtn"
                style={{ width: 28, height: 28 }}
              >
                <Icon name="xmark" />
              </button>
            </div>

            <p className="muted small" style={{ fontSize: 11.5, marginBottom: 14 }}>
              {isFa
                ? 'کد فعال‌سازی اشتراک (مانند BIO-PLUS-30) یا کوپن تخفیف خود را وارد کنید:'
                : 'Enter your subscription voucher (e.g. BIO-PLUS-30) or promo coupon:'}
            </p>

            <input
              type="text"
              value={couponCode}
              onChange={e => setCouponCode(e.target.value.toUpperCase())}
              placeholder="BIO-PLUS-30"
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: 12,
                border: '1px solid var(--sep)',
                background: 'var(--surface-2)',
                color: 'var(--label)',
                fontSize: 14,
                fontWeight: 800,
                outline: 'none',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                marginBottom: 16,
                direction: 'ltr',
                textAlign: 'center',
              }}
            />

            <button
              type="button"
              onClick={handleApplyCoupon}
              style={{
                width: '100%',
                padding: '11px',
                borderRadius: 12,
                border: 'none',
                background: 'var(--acc)',
                color: '#ffffff',
                fontWeight: 800,
                fontSize: 13.5,
                cursor: 'pointer',
              }}
            >
              {isFa ? 'بررسی و فعال‌سازی کد' : 'Verify & Apply'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
