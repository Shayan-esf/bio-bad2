import React, { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { AdminReceiptCard } from './AdminReceiptCard.jsx'
import { DEFAULT_ADMIN_BANK_INFO } from '@domains/subscription/components/SubscriptionReceiptModal.jsx'

export default function AdminSubscriptionReceiptsPanel({
  receipts = [],
  loading = false,
  onApprove,
  onReject,
  bankInfo = DEFAULT_ADMIN_BANK_INFO,
  onSaveBankInfo,
  onRefresh, counts, filter, setFilter, search, setSearch, previous, next, pageNumber, error,
}) {
  const [showBankSettings, setShowBankSettings] = useState(false)
  const [editBank, setEditBank] = useState(() => ({ ...DEFAULT_ADMIN_BANK_INFO, ...bankInfo }))

  const fallbackCounts = {
    all: receipts.length,
    pending: receipts.filter(r => r.status === 'pending').length,
    approved: receipts.filter(r => r.status === 'approved').length,
    rejected: receipts.filter(r => r.status === 'rejected').length,
  }
  const { all: totalCount = 0, pending: pendingCount = 0, approved: approvedCount = 0, rejected: rejectedCount = 0 } = counts || fallbackCounts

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
              maxLength={100}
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
      ) : error ? (
        <button type="button" className="btn secondary" onClick={onRefresh}>دریافت فیش‌ها ناموفق بود. تلاش دوباره</button>
      ) : receipts.length === 0 ? (
        <div className="card" style={{ padding: 40, textAlign: 'center', color: 'var(--label-3)' }}>
          هیچ فیش واریزی در این دسته‌بندی یافت نشد.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {receipts.map(r => <AdminReceiptCard key={r.id} receipt={r} onApprove={onApprove} onReject={onReject} />)}
        </div>
      )}
      {!loading && !error && (next || previous) && <nav aria-label="صفحه‌های فیش‌ها" style={{display: 'flex', gap: 10, alignItems: 'center'}}>
        <button type="button" className="chip" disabled={!previous} onClick={previous}>قبلی</button>
        <span>صفحهٔ {toPersianDigits(pageNumber)}</span>
        <button type="button" className="chip" disabled={!next} onClick={next}>بعدی</button>
      </nav>}
    </div>
  )
}
