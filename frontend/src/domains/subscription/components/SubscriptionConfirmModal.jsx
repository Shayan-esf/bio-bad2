import SubscriptionGem from './SubscriptionGem.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { formatToman } from '../lib/subscription.js'

export default function SubscriptionConfirmModal({
  show,
  onClose,
  isProcessing,
  selectedTier,
  activePlanObj,
  selectedCycle,
  appliedCoupon,
  discountAmount,
  effectiveTotal,
  handleConfirmPurchase,
  isFa,
  isReferralDiscount,
  referralDiscountAmount,
  onConfirm,
}) {
  if (!show) return null
  const confirmAction = onConfirm || handleConfirmPurchase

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
      onClick={() => !isProcessing && onClose()}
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

        <div
          style={{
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
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--label-2)' }}>
            <span>{isFa ? 'پلن و دوره:' : 'Plan & Cycle:'}</span>
            <span style={{ fontWeight: 700, color: 'var(--label)' }}>
              {isFa
                ? `${activePlanObj.titleFa} (${selectedCycle === 'halfYear' ? 'شش‌ماهه' : 'ماهانه'})`
                : `${activePlanObj.titleEn} (${selectedCycle})`}
            </span>
          </div>
          {appliedCoupon && (
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#10b981' }}>
              <span>{isFa ? `تخفیف (${appliedCoupon.coupon?.code}):` : `Discount (${appliedCoupon.coupon?.code}):`}</span>
              <span style={{ fontWeight: 800 }}>- {formatToman(discountAmount, isFa)}</span>
            </div>
          )}
          {isReferralDiscount && referralDiscountAmount > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#f59e0b' }}>
              <span>{isFa ? 'تخفیف معرف (۲۰٪):' : 'Referral Discount (20%):'}</span>
              <span style={{ fontWeight: 800 }}>- {formatToman(referralDiscountAmount, isFa)}</span>
            </div>
          )}
          <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--sep)', paddingTop: 6, fontWeight: 800 }}>
            <span style={{ color: 'var(--label)' }}>{isFa ? 'مبلغ نهایی:' : 'Final Payable:'}</span>
            <span style={{ color: (appliedCoupon || isReferralDiscount) ? '#10b981' : 'var(--label)', fontSize: 14 }}>
              {formatToman(effectiveTotal, isFa)}
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button
            type="button"
            disabled={isProcessing}
            onClick={onClose}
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
            onClick={confirmAction}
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
  )
}
