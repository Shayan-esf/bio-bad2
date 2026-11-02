import React from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function AnalyticsFeedbacksTab({ filteredFeedbacks }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Header Info & Average Rating */}
      <div
        className="card"
        style={{
          margin: 0,
          padding: '16px 20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div>
          <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--label)' }}>
            بازخوردها و امتیازات کیفی شاگردان
          </div>
          <div style={{ fontSize: 12, color: 'var(--label-3)', marginTop: 2 }}>
            نظرات ورزشکاران در مورد اثربخشی برنامه‌های تمرینی، رژیم و پاسخگویی مربیان.
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ textAlign: 'center', padding: '6px 14px', borderRadius: 12, background: 'rgba(245, 158, 11, 0.12)', border: '1px solid rgba(245, 158, 11, 0.25)' }}>
            <div style={{ fontSize: 11, color: '#f59e0b', fontWeight: 700 }}>میانگین امتیاز رضایت</div>
            <div style={{ fontSize: 18, fontWeight: 900, color: '#f59e0b', marginTop: 2 }}>
              ۴.۸ / ۵ ★
            </div>
          </div>
        </div>
      </div>

      {/* Feedbacks Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 12 }}>
        {filteredFeedbacks.length === 0 ? (
          <div className="adm-empty">هیچ بازخوردی با این مشخصات یافت نشد.</div>
        ) : (
          filteredFeedbacks.map((fb, idx) => (
            <div
              key={fb.id || idx}
              style={{
                background: 'var(--surface)',
                border: '1px solid var(--sep)',
                borderRadius: 16,
                padding: 16,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 10,
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                  <div>
                    <span style={{ fontSize: 13.5, fontWeight: 800, color: 'var(--label)' }}>
                      {fb.traineeName}
                    </span>
                    <span style={{ fontSize: 11, color: 'var(--label-3)', marginRight: 6 }}>
                      (مربی: {fb.coachName})
                    </span>
                  </div>

                  <div style={{ display: 'flex', color: '#f59e0b', fontSize: 14 }}>
                    {'★'.repeat(fb.rating)}
                    {'☆'.repeat(5 - fb.rating)}
                  </div>
                </div>

                <div style={{ fontSize: 11, color: 'var(--acc)', fontWeight: 700, marginBottom: 8 }}>
                  {fb.packageTitle}
                </div>

                <p style={{ margin: 0, fontSize: 12.5, color: 'var(--label-2)', lineHeight: 1.6 }}>
                  «{fb.comment}»
                </p>
              </div>

              <div style={{ borderTop: '1px solid var(--sep)', paddingTop: 8, fontSize: 11, color: 'var(--label-3)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span>تاریخ ثبت: {toPersianDigits(fb.date)}</span>
                <span style={{ color: 'var(--green)', fontWeight: 700 }}>✓ خرید تاییدشده</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
