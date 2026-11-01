import Icon from '@shared/ui/Icon.jsx'
import { formatToman } from '../lib/subscription.js'

export default function SubscriptionVoucherCouponSection({
  voucherCode,
  setVoucherCode,
  isRedeeming,
  handleRedeemVoucher,
  couponCode,
  setCouponCode,
  appliedCoupon,
  validatingCoupon,
  handleApplyCoupon,
  handleRemoveCoupon,
  discountAmount,
  isFa,
}) {
  return (
    <>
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

      {/* Promotional Discount Coupon Box */}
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
              <span
                style={{
                  padding: '2px 8px',
                  borderRadius: 6,
                  background: '#10b981',
                  color: '#fff',
                  fontSize: 12,
                  fontWeight: 900,
                  fontFamily: 'monospace',
                }}
              >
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
    </>
  )
}
