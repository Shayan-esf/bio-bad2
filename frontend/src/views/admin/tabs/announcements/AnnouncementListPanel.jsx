import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function AnnouncementListPanel({
  announcements,
  loading,
  loadAnnouncements,
  handleDelete,
  onCancelPush,
  categoryMeta,
  displayModeLabels,
  audienceLabels,
}) {
  return (
    <div className="card" style={{ margin: 0, padding: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <h3 style={{ margin: 0, fontSize: 15, fontWeight: 800 }}>
          اعلانات و پیام‌های فعال ({toPersianDigits(announcements.length)})
        </h3>
        <button
          type="button"
          onClick={loadAnnouncements}
          style={{
            background: 'transparent',
            border: 0,
            color: 'var(--label-3)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 4,
            fontSize: 11.5,
          }}
        >
          <Icon name="reset" size={13} />
          <span>بروزرسانی</span>
        </button>
      </div>

      {loading ? (
        <div style={{ color: 'var(--label-3)', fontSize: 12 }}>درحال دریافت تاریخچه...</div>
      ) : announcements.length === 0 ? (
        <div style={{ color: 'var(--label-3)', fontSize: 12 }}>هنوز اعلان عمومی فعالی ثبت نشده است.</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {announcements.map(a => {
            const cat = categoryMeta[a.category] || categoryMeta.update
            const isExpired = a.expiresAt && new Date(a.expiresAt).getTime() < Date.now()

            return (
              <div
                key={a.id}
                style={{
                  padding: 14,
                  borderRadius: 12,
                  background: 'var(--surface-2)',
                  border: `1px solid ${isExpired ? 'var(--sep)' : cat.color}`,
                  opacity: isExpired ? 0.6 : 1,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                      <span
                        style={{
                          fontSize: 10.5,
                          fontWeight: 800,
                          padding: '2px 7px',
                          borderRadius: 5,
                          background: cat.bg,
                          color: cat.color,
                        }}
                      >
                        {cat.label}
                      </span>
                      <span
                        style={{
                          fontSize: 10,
                          padding: '2px 6px',
                          borderRadius: 5,
                          background: 'var(--surface)',
                          color: 'var(--label-2)',
                        }}
                      >
                        {displayModeLabels[a.displayMode]?.label || 'بنر'}
                      </span>
                      <span
                        style={{
                          fontSize: 10,
                          padding: '2px 6px',
                          borderRadius: 5,
                          background: 'var(--surface)',
                          color: 'var(--label-2)',
                        }}
                      >
                        {audienceLabels[a.targetAudience] || 'همه'}
                      </span>
                      {a.priority === 'urgent' && (
                        <span style={{ fontSize: 10, color: 'var(--red)', fontWeight: 800 }}>⚡ فوری</span>
                      )}
                      {isExpired && (
                        <span style={{ fontSize: 10, color: 'var(--red)', fontWeight: 700 }}>منقضی شده</span>
                      )}
                    </div>
                    <div style={{ fontWeight: 800, fontSize: 13.5, color: 'var(--label)', marginTop: 4 }}>
                      {a.title}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDelete(a.id)}
                    style={{
                      background: 'transparent',
                      border: 0,
                      color: 'var(--red)',
                      cursor: 'pointer',
                      padding: 4,
                    }}
                    title="حذف اعلان"
                  >
                    <Icon name="trash" size={15} />
                  </button>
                </div>

                <div style={{ fontSize: 12, color: 'var(--label-2)', lineHeight: 1.5 }}>
                  {a.content}
                </div>
                {a.pushState === 'queued' && (
                  <div className="flex flex-wrap items-center gap-2 text-sm">
                    <span>در صف · {new Date(a.pushAt).toLocaleString('fa-IR')} · {toPersianDigits(a.pushAudience)} حساب</span>
                    <button className="btn" type="button" onClick={() => onCancelPush(a.id)}>لغو ارسال پوش</button>
                  </div>
                )}
                {a.pushState === 'cancelled' && <p className="text-sm">ارسال پوش لغو شد.</p>}
                {a.pushActivity && a.sendPush && (
                  <p className="text-sm text-[var(--label-2)]">
                    {toPersianDigits(a.pushActivity.shown || 0)} نمایش گزارش‌شده · {toPersianDigits(a.pushActivity.opened || 0)} بازشدن
                  </p>
                )}
                {typeof a.pushAccepted === 'number' && (
                  <div className="text-xs text-[var(--label-2)]">
                    پذیرش پوش برای {toPersianDigits(a.pushAccepted)} حساب
                  </div>
                )}

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 10.5, color: 'var(--label-3)', marginTop: 2, flexWrap: 'wrap', gap: 6 }}>
                  <div>
                    توسط {a.createdBy || 'مدیر'} · {new Date(a.createdAt).toLocaleDateString('fa-IR')}
                  </div>
                  {a.expiresAt && (
                    <div>
                      انقضا: {new Date(a.expiresAt).toLocaleDateString('fa-IR')} {new Date(a.expiresAt).toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}