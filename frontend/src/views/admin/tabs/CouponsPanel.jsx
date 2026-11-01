import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { Button } from '@shared/ui/controls.jsx'

export default function CouponsPanel({
  coupons,
  newCouponCode,
  setNewCouponCode,
  newCouponDiscount,
  setNewCouponDiscount,
  newCouponDesc,
  setNewCouponDesc,
  handleAddCoupon,
  handleRemoveCoupon,
}) {
  return (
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
  )
}
