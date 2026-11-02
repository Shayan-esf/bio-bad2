import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function AnalyticsChurnTab({
  filteredNonRenewed,
  searchQuery,
  setSearchQuery,
  remindingId,
  remindedIds,
  handleSendReminder,
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Header Info & Search */}
      <div className="card" style={{ margin: 0, padding: '12px 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--label)' }}>
            شاگردانی که دوره آنها به پایان رسیده و تمدید نکرده‌اند
          </div>
          <div style={{ fontSize: 11.5, color: 'var(--label-3)', marginTop: 2 }}>
            امکان ارسال فوری پیامک یادآوری تمدید با کد تخفیف برای بازگرداندن شاگرد.
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 240 }}>
          <Icon name="magnifier" size={14} style={{ color: 'var(--label-3)' }} />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="جستجوی شاگرد یا مربی..."
            style={{
              width: '100%',
              background: 'var(--surface-2)',
              border: '1px solid var(--sep)',
              borderRadius: 10,
              padding: '6px 12px',
              fontSize: 12,
              color: 'var(--label)',
              outline: 'none',
            }}
          />
        </div>
      </div>

      {/* Churned Trainees Cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {filteredNonRenewed.length === 0 ? (
          <div className="adm-empty">هیچ شاگرد تمدید نکرده‌ای با این مشخصات یافت نشد.</div>
        ) : (
          filteredNonRenewed.map((tr, idx) => {
            const isReminded = remindedIds.has(tr.id) || Boolean(tr.lastReminderSentAt)
            const isProcessing = remindingId === tr.id

            return (
              <div
                key={tr.id || idx}
                style={{
                  background: 'var(--surface)',
                  border: '1px solid var(--sep)',
                  borderRadius: 16,
                  padding: '14px 18px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 12,
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 14, fontWeight: 800, color: 'var(--label)' }}>
                      {tr.name}
                    </span>
                    <span
                      style={{
                        fontSize: 10.5,
                        fontWeight: 800,
                        padding: '2px 8px',
                        borderRadius: 999,
                        background: 'rgba(239, 68, 68, 0.15)',
                        color: 'var(--red)',
                      }}
                    >
                      {toPersianDigits(tr.expiredDaysAgo)} روز پیش منقضی شده
                    </span>
                  </div>

                  <div style={{ fontSize: 12, color: 'var(--label-2)', marginTop: 3 }}>
                    مربی قبلی: <strong style={{ color: 'var(--label)' }}>{tr.coachName}</strong> • دوره قبلی: {tr.lastPackage}
                  </div>

                  <div style={{ fontSize: 11, color: 'var(--label-3)', marginTop: 2 }}>
                    شماره تماس: <span dir="ltr" style={{ display: 'inline-block' }}>{tr.phone}</span> • تاریخ انقضا: {toPersianDigits(tr.expiryDate)}
                  </div>
                </div>

                {/* Action Reminder Button */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  {isReminded ? (
                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 700,
                        padding: '6px 12px',
                        borderRadius: 10,
                        background: 'rgba(16, 185, 129, 0.15)',
                        color: 'var(--green)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 4,
                      }}
                    >
                      <span>✓</span>
                      <span>یادآوری ارسال شده</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={isProcessing}
                      onClick={() => handleSendReminder(tr)}
                      style={{
                        padding: '7px 14px',
                        borderRadius: 10,
                        fontSize: 12,
                        fontWeight: 700,
                        background: 'var(--acc)',
                        color: 'var(--on-acc)',
                        border: 0,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        opacity: isProcessing ? 0.6 : 1,
                      }}
                    >
                      <Icon name="bell" size={13} />
                      <span>{isProcessing ? 'در حال ارسال...' : 'ارسال پیامک تمدید'}</span>
                    </button>
                  )}
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
