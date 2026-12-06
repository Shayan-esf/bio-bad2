import React, { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { formatToman } from '@shared/lib/i18n/format.js'
import { DEFAULT_ADMIN_BANK_INFO } from '@domains/subscription/components/SubscriptionReceiptModal.jsx'
import { TextArea } from '@shared/ui/controls.jsx'
import { useUI } from '@store/ui/useUI.js'

export default function AdminSubscriptionReceiptsPanel({
  receipts = [],
  loading = false,
  onApprove,
  onReject,
  bankInfo = DEFAULT_ADMIN_BANK_INFO,
  onSaveBankInfo,
  onRefresh,
}) {
  const openSheet = useUI(s => s.openSheet)
  const [filter, setFilter] = useState('pending') // pending | all | approved | rejected
  const [search, setSearch] = useState('')
  const [showBankSettings, setShowBankSettings] = useState(false)
  const [editBank, setEditBank] = useState(() => ({ ...DEFAULT_ADMIN_BANK_INFO, ...bankInfo }))

  const totalCount = receipts.length
  const pendingCount = receipts.filter(r => r.status === 'pending').length
  const approvedCount = receipts.filter(r => r.status === 'approved').length
  const rejectedCount = receipts.filter(r => r.status === 'rejected').length

  const filtered = receipts.filter(r => {
    if (filter !== 'all' && r.status !== filter) return false
    if (search.trim()) {
      const q = search.trim().toLowerCase()
      const match =
        r.userName?.toLowerCase().includes(q) ||
        r.userPhone?.includes(q) ||
        r.refNumber?.toLowerCase().includes(q) ||
        r.tier?.toLowerCase().includes(q)
      if (!match) return false
    }
    return true
  })

  const handleSaveBank = e => {
    e.preventDefault()
    onSaveBankInfo?.(editBank)
    setShowBankSettings(false)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Top Banner: Bank Card Settings & Overview */}
      <div className="card" style={{ margin: 0, padding: '16px 20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 14,
                background: 'rgba(2, 132, 199, 0.12)',
                color: 'var(--acc, #0284c7)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon name="camera" size={22} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800 }}>فیش‌های واریزی اشتراک کاربران</h3>
              <p style={{ margin: '3px 0 0', fontSize: 12, color: 'var(--label-3)' }}>
                بررسی رسیدهای واریز کارت‌به‌کارت و فعال‌سازی فوری پلن پلاس یا پریمیوم برای ورزشکاران
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="chip"
              onClick={() => onRefresh?.()}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
            >
              <Icon name="repeat" size={14} />
              <span>به‌روزرسانی صف</span>
            </button>
            <button
              type="button"
              className="chip"
              onClick={() => setShowBankSettings(v => !v)}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
            >
              <Icon name="creditCard" size={14} />
              <span>تنظیم مشخصات کارت بانکی ادمین</span>
            </button>
          </div>
        </div>

        {/* Bank Settings Drawer/Accordion */}
        {showBankSettings && (
          <form
            onSubmit={handleSaveBank}
            style={{
              marginTop: 16,
              padding: 16,
              borderRadius: 14,
              background: 'var(--surface-2, rgba(0,0,0,0.2))',
              border: '1px solid var(--sep)',
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 800, marginBottom: 12, color: 'var(--acc)' }}>
              اطلاعات حساب جهت نمایش به کاربران در فرم واریز:
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12, marginBottom: 12 }}>
              <div>
                <label style={{ display: 'block', fontSize: 11, color: 'var(--label-3)', marginBottom: 4 }}>نام بانک</label>
                <input
                  type="text"
                  value={editBank.bankName}
                  onChange={e => setEditBank(b => ({ ...b, bankName: e.target.value }))}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface)', color: 'var(--label)', fontSize: 12 }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 11, color: 'var(--label-3)', marginBottom: 4 }}>نام صاحب حساب</label>
                <input
                  type="text"
                  value={editBank.ownerName}
                  onChange={e => setEditBank(b => ({ ...b, ownerName: e.target.value }))}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface)', color: 'var(--label)', fontSize: 12 }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 11, color: 'var(--label-3)', marginBottom: 4 }}>شماره کارت (۱۶ رقمی)</label>
                <input
                  type="text"
                  value={editBank.cardNumber}
                  onChange={e => setEditBank(b => ({ ...b, cardNumber: e.target.value }))}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface)', color: 'var(--label)', fontSize: 12, direction: 'ltr' }}
                />
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button type="button" className="btn secondary" onClick={() => setShowBankSettings(false)}>انصراف</button>
              <button type="submit" className="btn primary">ذخیره مشخصات بانکی</button>
            </div>
          </form>
        )}
      </div>

      {/* Summary KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
        <div className="card" style={{ margin: 0, padding: 14 }}>
          <div style={{ fontSize: 11.5, color: 'var(--label-3)' }}>کل فیش‌های ارسالی</div>
          <div style={{ fontSize: 22, fontWeight: 900, marginTop: 4 }}>{toPersianDigits(totalCount)}</div>
        </div>
        <div
          className="card"
          style={{
            margin: 0,
            padding: 14,
            border: pendingCount > 0 ? '1.5px solid #f59e0b' : '1px solid var(--sep)',
            background: pendingCount > 0 ? 'rgba(245, 158, 11, 0.06)' : undefined,
          }}
        >
          <div style={{ fontSize: 11.5, color: pendingCount > 0 ? '#d97706' : 'var(--label-3)', fontWeight: 800 }}>
            در انتظار بررسی ادمین
          </div>
          <div style={{ fontSize: 22, fontWeight: 900, marginTop: 4, color: pendingCount > 0 ? '#f59e0b' : undefined }}>
            {toPersianDigits(pendingCount)}
          </div>
        </div>
        <div className="card" style={{ margin: 0, padding: 14 }}>
          <div style={{ fontSize: 11.5, color: '#059669' }}>تاییدشده</div>
          <div style={{ fontSize: 22, fontWeight: 900, marginTop: 4, color: '#10b981' }}>{toPersianDigits(approvedCount)}</div>
        </div>
        <div className="card" style={{ margin: 0, padding: 14 }}>
          <div style={{ fontSize: 11.5, color: '#dc2626' }}>رد شده</div>
          <div style={{ fontSize: 22, fontWeight: 900, marginTop: 4, color: '#ef4444' }}>{toPersianDigits(rejectedCount)}</div>
        </div>
      </div>

      {/* Filters and Search Bar */}
      <div className="card" style={{ margin: 0, padding: '12px 16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            {[
              { id: 'all', label: `همه (${toPersianDigits(totalCount)})` },
              { id: 'pending', label: `در انتظار (${toPersianDigits(pendingCount)})` },
              { id: 'approved', label: `تایید شده (${toPersianDigits(approvedCount)})` },
              { id: 'rejected', label: `رد شده (${toPersianDigits(rejectedCount)})` },
            ].map(tab => (
              <button
                key={tab.id}
                type="button"
                className={`chip ${filter === tab.id ? 'on' : ''}`}
                onClick={() => setFilter(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div style={{ position: 'relative', minWidth: 220 }}>
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="جستجو با نام، شماره، کد پیگیری..."
              style={{
                width: '100%',
                padding: '7px 12px',
                borderRadius: 10,
                border: '1px solid var(--sep)',
                background: 'var(--surface)',
                color: 'var(--label)',
                fontSize: 12,
              }}
            />
          </div>
        </div>
      </div>

      {/* Receipts List */}
      {loading ? (
        <div className="card" style={{ padding: 40, textAlign: 'center', color: 'var(--label-3)' }}>
          در حال بارگذاری فیش‌های واریزی...
        </div>
      ) : filtered.length === 0 ? (
        <div className="card" style={{ padding: 40, textAlign: 'center', color: 'var(--label-3)' }}>
          هیچ فیش واریزی در این دسته‌بندی یافت نشد.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {filtered.map(r => {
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
                    {r.receiptImage ? (
                      <div
                        onClick={() => openSheet(close => <ReceiptImageSheet src={r.receiptImage} close={close} />, { kind: 'center' })}
                        style={{
                          width: 60,
                          height: 60,
                          borderRadius: 12,
                          overflow: 'hidden',
                          border: '1px solid var(--sep)',
                          cursor: 'pointer',
                          position: 'relative',
                          flexShrink: 0,
                        }}
                        title="مشاهده تصویر فیش"
                      >
                        <img
                          src={r.receiptImage}
                          alt="Receipt"
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                        <div
                          style={{
                            position: 'absolute',
                            inset: 0,
                            background: 'rgba(0,0,0,0.3)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#fff',
                          }}
                        >
                          <Icon name="magnifier" size={14} />
                        </div>
                      </div>
                    ) : (
                      <div
                        style={{
                          width: 60,
                          height: 60,
                          borderRadius: 12,
                          background: 'var(--surface-2)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: 'var(--muted)',
                          flexShrink: 0,
                        }}
                      >
                        <Icon name="camera" size={20} />
                      </div>
                    )}

                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontSize: 14, fontWeight: 800, color: 'var(--label)' }}>
                          {r.userName || 'کاربر بیوپاد'}
                        </span>
                        <span style={{ fontSize: 11, color: 'var(--label-3)' }}>
                          ({toPersianDigits(r.userPhone || '—')})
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
                          مبلغ: {formatToman(r.amount, true)}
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
                    <span>تاریخ ارسال: {r.createdAt ? toPersianDigits(r.createdAt.slice(0, 10)) : '—'}</span>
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
                      onClick={() => onApprove?.(r)}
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
          })}
        </div>
      )}

    </div>
  )
}

// The image preview and the rejection prompt are sheets, not private full-screen layers:
// the console's sheet host has to stay above them (architecture/admin-overlays.test.js).
function ReceiptImageSheet({ src, close }) {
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
        <img
          src={src}
          alt="رسید واریز"
          style={{ width: '100%', maxHeight: '58vh', objectFit: 'contain', display: 'block' }}
        />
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
        {receipt.userName} · پیگیری {toPersianDigits(receipt.refNumber || '—')}
      </p>
      <p style={{ marginBottom: 8, fontSize: 12, color: 'var(--label-2)' }}>
        دلیل رد فیش را بنویسید تا در پنل کاربر ثبت شود.
      </p>
      <TextArea
        rows={3}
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
