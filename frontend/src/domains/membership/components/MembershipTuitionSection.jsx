import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits, formatPersianDateShort } from '@shared/lib/i18n/persian-date.js'
import { formatCurrencyToman } from '../lib/membership-model.js'

export default function MembershipTuitionSection({
  membership,
  isFa,
  openRenewModal,
  handleDeleteMembership,
}) {
  return (
    <div className="card" style={{ padding: 18, marginBottom: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <div>
          <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>
            {isFa ? 'مدیریت اشتراک و سوابق شهریه' : 'Subscription & Tuition Management'}
          </h3>
          <div className="muted small" style={{ marginTop: 3 }}>
            {isFa ? 'تمدید سریع دوره، فاکتورها و سوابق پرداخت' : 'Renew period, invoices and payment logs'}
          </div>
        </div>
      </div>

      {/* Subscription Info Grid */}
      <div
        style={{
          background: 'var(--surface-2)',
          borderRadius: 'var(--r-sm)',
          padding: '12px 14px',
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: 12,
          marginBottom: 16,
        }}
      >
        <div>
          <div className="muted small" style={{ fontSize: 11 }}>{isFa ? 'شروع دوره' : 'Start Date'}</div>
          <div style={{ fontSize: 13, fontWeight: 600, marginTop: 2 }}>
            {formatPersianDateShort(membership.startDate)}
          </div>
        </div>
        <div>
          <div className="muted small" style={{ fontSize: 11 }}>{isFa ? 'پایان دوره' : 'End Date'}</div>
          <div style={{ fontSize: 13, fontWeight: 600, marginTop: 2 }}>
            {formatPersianDateShort(membership.endDate)}
          </div>
        </div>
        <div>
          <div className="muted small" style={{ fontSize: 11 }}>{isFa ? 'کمد اختصاصی' : 'Locker'}</div>
          <div style={{ fontSize: 13, fontWeight: 600, marginTop: 2 }}>
            {membership.lockerNumber ? (isFa ? `شماره ${toPersianDigits(membership.lockerNumber)}` : membership.lockerNumber) : (isFa ? 'تعریف‌نشده' : 'None')}
          </div>
        </div>
        <div>
          <div className="muted small" style={{ fontSize: 11 }}>{isFa ? 'خدمات همراه' : 'Perks'}</div>
          <div style={{ fontSize: 13, fontWeight: 600, marginTop: 2 }}>
            {membership.notes || (isFa ? 'پکیج پایه' : 'Standard')}
          </div>
        </div>
      </div>

      {/* Action Buttons: Hero CTA #0A090A */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <button
          type="button"
          onClick={() => openRenewModal('renew')}
          style={{
            width: '100%',
            height: 48,
            borderRadius: 'var(--r-card)',
            background: 'var(--action-bg, #0A090A)',
            color: 'var(--action-fg, #FFFFFF)',
            border: 'none',
            fontSize: 15,
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            cursor: 'pointer',
            boxShadow: '0 4px 14px rgba(0,0,0,0.18)',
            transition: 'transform 0.15s ease',
          }}
          onMouseDown={e => { e.currentTarget.style.transform = 'scale(0.985)' }}
          onMouseUp={e => { e.currentTarget.style.transform = 'scale(1)' }}
        >
          <Icon name="arrowPath" style={{ fontSize: 18 }} />
          <span>{isFa ? 'تمدید دوره اشتراک باشگاه' : 'Renew Gym Membership'}</span>
        </button>

        <button
          type="button"
          onClick={() => openRenewModal('edit')}
          style={{
            width: '100%',
            height: 42,
            borderRadius: 'var(--r-card)',
            background: 'var(--surface-2)',
            color: 'var(--label)',
            border: '1px solid var(--sep)',
            fontSize: 13,
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            cursor: 'pointer',
          }}
        >
          <Icon name="pencil" style={{ fontSize: 16 }} />
          <span>{isFa ? 'ویرایش مشخصات کارت و کمد' : 'Edit Membership Details'}</span>
        </button>

        <button
          type="button"
          onClick={handleDeleteMembership}
          style={{
            width: '100%',
            height: 40,
            borderRadius: 'var(--r-card)',
            background: 'color-mix(in srgb, var(--red) 8%, transparent)',
            color: 'var(--red)',
            border: '1px solid color-mix(in srgb, var(--red) 25%, transparent)',
            fontSize: 12.5,
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            cursor: 'pointer',
            marginTop: 4,
          }}
        >
          <Icon name="trash" style={{ fontSize: 15 }} />
          <span>{isFa ? 'حذف و غیرفعال‌سازی کارت باشگاه' : 'Delete / Deactivate Pass'}</span>
        </button>
      </div>

      {/* Transaction History Table */}
      {Array.isArray(membership.history) && membership.history.length > 0 && (
        <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid var(--sep)' }}>
          <div className="sub" style={{ fontSize: 12, fontWeight: 700, marginBottom: 10 }}>
            {isFa ? 'سوابق پرداخت‌ها و تمدیدهای قبلی' : 'Past Invoices & Renewals'}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {membership.history.map(item => (
              <div
                key={item.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 12px',
                  borderRadius: 'var(--r-sm)',
                  background: 'var(--surface-2)',
                  fontSize: 12,
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, color: 'var(--label)' }}>{item.title}</div>
                  <div className="muted small" style={{ fontSize: 11, marginTop: 2 }}>
                    {formatPersianDateShort(item.date)}
                  </div>
                </div>
                <div style={{ textAlign: isFa ? 'left' : 'right' }}>
                  <div style={{ fontWeight: 700, color: 'var(--purple)' }}>
                    {formatCurrencyToman(item.amount, isFa)}
                  </div>
                  <span
                    style={{
                      display: 'inline-block',
                      marginTop: 2,
                      fontSize: 10,
                      color: item.status === 'paid' ? 'var(--green)' : 'var(--amber)',
                      fontWeight: 600,
                    }}
                  >
                    {item.status === 'paid' ? (isFa ? 'تسویه‌شده' : 'Paid') : (isFa ? 'معوق' : 'Pending')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
