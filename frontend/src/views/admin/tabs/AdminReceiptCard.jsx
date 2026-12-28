import React, { useEffect, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { api } from '@shared/api/api.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { formatToman } from '@shared/lib/i18n/format.js'
import { TextArea } from '@shared/ui/controls.jsx'
import { useUI } from '@store/ui/useUI.js'

export function AdminReceiptCard({ receipt: r, onApprove, onReject }) {
  const openSheet = useUI(s => s.openSheet)
  const isPending = r.status === 'pending'
  const isApproved = r.status === 'approved'
  const isRejected = r.status === 'rejected'

  return (
    <div
      key={r.id}
      className="card"
      style={{
        margin: 0,
        padding: 16,
        border: isPending ? '1.5px solid rgba(245, 158, 11, 0.4)' : '1px solid var(--sep)',
        background: isPending ? 'rgba(245, 158, 11, 0.03)' : undefined,
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        {/* User info & Plan */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {/* Thumbnail of receipt image */}
          {r.hasImage || r.receiptImage ? (
            <button type="button" className="chip" onClick={() => openSheet(close => (
              <ReceiptImageSheet receipt={r} close={close} />
            ), { kind: 'center' })}>
              <Icon name="magnifier" size={15} /> تصویر فیش
            </button>
          ) : <Icon name="camera" size={20} />}

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 14, fontWeight: 800, color: 'var(--label)' }}>
                {r.userName || 'کاربر بیوپاد'}
              </span>
              <span style={{ fontSize: 11, color: 'var(--label-3)' }}>
                ({toPersianDigits(r.userPhone || '–')})
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4, flexWrap: 'wrap' }}>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 800,
                  padding: '2px 8px',
                  borderRadius: 6,
                  background: r.tier === 'premium' ? 'rgba(168, 85, 247, 0.15)' : 'rgba(2, 132, 199, 0.15)',
                  color: r.tier === 'premium' ? '#a855f7' : '#0284c7',
                }}
              >
                پلن {r.tier === 'premium' ? 'پریمیوم' : 'پلاس'} ({r.cycle === 'halfYear' ? '۶ ماهه' : 'ماهانه'})
              </span>
              <span style={{ fontSize: 12, fontWeight: 800, color: 'var(--label)' }}>
                مبلغ اعلامی: {formatToman(r.declaredAmount ?? r.amount, true)}
                {r.expectedAmount != null && <> · تعرفه پس از تخفیف: {formatToman(r.expectedAmount, true)}</>}
                {r.amountMismatch && <strong style={{ display: 'block', color: 'var(--danger, #dc2626)' }}>
                  اختلاف مبلغ: {formatToman(Math.abs(r.expectedAmount - r.amount), true)}
                </strong>}
              </span>
              {r.couponCode && (
                <span style={{ fontSize: 10.5, color: '#f59e0b', background: 'rgba(245, 158, 11, 0.1)', padding: '2px 6px', borderRadius: 6 }}>
                  کوپن: {r.couponCode}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Status Badge */}
        <div>
          <span
            style={{
              fontSize: 11,
              fontWeight: 800,
              padding: '4px 10px',
              borderRadius: 8,
              background: isPending
                ? 'rgba(245, 158, 11, 0.15)'
                : isApproved
                ? 'rgba(16, 185, 129, 0.15)'
                : 'rgba(239, 68, 68, 0.15)',
              color: isPending ? '#d97706' : isApproved ? '#059669' : '#dc2626',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
            }}
          >
            {isPending && 'در انتظار بررسی ادمین'}
            {isApproved && 'تاییدشده'}
            {isRejected && 'رد شده'}
          </span>
        </div>
      </div>

      {/* Details Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
          fontSize: 11.5,
          color: 'var(--label-3)',
          background: 'var(--surface-2)',
          padding: '8px 12px',
          borderRadius: 10,
        }}
      >
        <div>
          <span>شماره پیگیری / کد رهگیری: </span>
          <strong style={{ color: 'var(--label)', direction: 'ltr', display: 'inline-block' }}>
            {toPersianDigits(r.refNumber)}
          </strong>
          {r.senderCardLast4 && (
            <span style={{ marginInlineStart: 12 }}>
              ۴ رقم آخر کارت: <strong style={{ color: 'var(--label)' }}>{toPersianDigits(r.senderCardLast4)}</strong>
            </span>
          )}
        </div>
        <div>
          <span>تاریخ ارسال: {r.createdAt ? toPersianDigits(r.createdAt.slice(0, 10)) : '–'}</span>
        </div>
      </div>

      {/* Note / Rejection Reason */}
      {r.note && (
        <div style={{ fontSize: 11.5, color: 'var(--label-2)', background: 'rgba(0,0,0,0.1)', padding: '6px 10px', borderRadius: 8 }}>
          <strong>یادداشت کاربر:</strong> {r.note}
        </div>
      )}
      {isRejected && r.rejectReason && (
        <div style={{ fontSize: 11.5, color: '#dc2626', background: 'rgba(239, 68, 68, 0.08)', padding: '6px 10px', borderRadius: 8 }}>
          <strong>علت رد:</strong> {r.rejectReason}
        </div>
      )}

      {/* Actions for Pending */}
      {isPending && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 8, marginTop: 4 }}>
          <button
            type="button"
            onClick={() => openSheet(close => (
              <RejectReceiptSheet
                receipt={r}
                close={close}
                onConfirm={reason => {
                  onReject?.(r, reason)
                  close()
                }}
              />
            ))}
            style={{
              padding: '6px 14px',
              borderRadius: 10,
              border: '1px solid rgba(239, 68, 68, 0.3)',
              background: 'rgba(239, 68, 68, 0.08)',
              color: '#ef4444',
              fontSize: 12,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            رد فیش
          </button>

          <button
            type="button"
            onClick={() => r.amountMismatch
              ? openSheet(close => <ConfirmMismatch receipt={r} onApprove={onApprove} close={close} />, { kind: 'center' })
              : onApprove?.(r)}
            style={{
              padding: '6px 16px',
              borderRadius: 10,
              border: 'none',
              background: '#059669',
              color: '#ffffff',
              fontSize: 12,
              fontWeight: 800,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <Icon name="check" size={14} />
            <span>تایید و فعال‌سازی اشتراک</span>
          </button>
        </div>
      )}
    </div>
  )
}

// The image preview and the rejection prompt are sheets, not private full-screen layers:
// the console's sheet host has to stay above them (architecture/admin-overlays.test.js).
function ConfirmMismatch({ receipt, onApprove, close }) {
  return <>
    <h3>بررسی اختلاف مبلغ</h3>
    <p>مبلغ اعلام‌شده {formatToman(receipt.amount, true)} است. فاکتور با مبلغ {formatToman(receipt.expectedAmount, true)} ثبت می‌شود.</p>
    <button type="button" className="btn primary" onClick={() => { close(); onApprove(receipt, true) }}>
      واریز را بررسی کردم، تأیید اشتراک
    </button>
    <button type="button" className="btn secondary" onClick={close}>انصراف</button>
  </>
}

function ReceiptImageSheet({ receipt, close }) {
  const [src, setSrc] = useState(receipt.receiptImage || null)
  useEffect(() => {
    if (receipt.receiptImage) return
    let alive = true
    api('/api/admin/subscription-receipts?id=' + encodeURIComponent(receipt.id))
      .then(res => { if (alive) setSrc(res.receipts?.[0]?.receiptImage || '') })
      .catch(() => { if (alive) setSrc('') })
    return () => { alive = false }
  }, [receipt])
  return (
    <>
      <h3>تصویر فیش واریزی</h3>
      <div
        style={{
          borderRadius: 16,
          overflow: 'hidden',
          border: '1px solid var(--sep)',
          background: 'var(--surface-2)',
        }}
      >
        {src ? <img
          src={src}
          alt="رسید واریز"
          style={{ width: '100%', maxHeight: '58vh', objectFit: 'contain', display: 'block' }}
        /> : <p>{src === null ? 'در حال دریافت تصویر…' : 'تصویر در دسترس نیست.'}</p>}
      </div>
      <button type="button" className="btn primary" style={{ width: '100%', marginTop: 12 }} onClick={close}>
        بستن
      </button>
    </>
  )
}

function RejectReceiptSheet({ receipt, onConfirm, close }) {
  const [reason, setReason] = useState('')

  return (
    <>
      <h3>رد فیش واریزی</h3>
      <p className="muted small" style={{ marginBottom: 10 }}>
        {receipt.userName} · پیگیری {toPersianDigits(receipt.refNumber || '–')}
      </p>
      <p style={{ marginBottom: 8, fontSize: 12, color: 'var(--label-2)' }}>
        دلیل رد فیش را بنویسید تا در پنل کاربر ثبت شود.
      </p>
      <TextArea
        rows={3}
        maxLength={300}
        value={reason}
        onChange={e => setReason(e.target.value)}
        placeholder="مثلاً عدم تطابق مبلغ واریزی یا تصویر ناخوانا"
        style={{ marginBottom: 12 }}
      />
      <div style={{ display: 'flex', gap: 8 }}>
        <button type="button" className="btn secondary" style={{ flex: 1 }} onClick={close}>
          انصراف
        </button>
        <button
          type="button"
          className="btn danger"
          style={{ flex: 1 }}
          onClick={() => {
            onConfirm(reason)
            close()
          }}
        >
          ثبت رد فیش
        </button>
      </div>
    </>
  )
}
