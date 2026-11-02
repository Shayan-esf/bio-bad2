import React from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { formatUptimeFa } from './analytics-uptime.js'

export default function AnalyticsSystemTab({
  users = [],
  liveUsers = [],
  activeCount = 0,
  disabledCount = 0,
  serverInfo = null,
  openUser,
}) {
  // System info
  const isServerOk = serverInfo ? serverInfo.ok && serverInfo.writable !== false : true
  const uptimeText = serverInfo?.uptime ? formatUptimeFa(serverInfo.uptime) : null

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* System KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
        <div className="card" style={{ margin: 0, padding: '14px 16px', textAlign: 'start' }}>
          <div style={{ fontSize: 12, color: 'var(--label-2)', fontWeight: 600 }}>کل کاربران ثبت‌شده</div>
          <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--label)', marginTop: 4 }}>
            {toPersianDigits(users.length)}
          </div>
          <div style={{ fontSize: 11.5, color: 'var(--label-3)', marginTop: 2 }}>
            {toPersianDigits(activeCount)} کاربر فعال هفتگی
          </div>
        </div>

        <div className="card" style={{ margin: 0, padding: '14px 16px', textAlign: 'start' }}>
          <div style={{ fontSize: 12, color: 'var(--label-2)', fontWeight: 600 }}>در حال تمرین آنلاین</div>
          <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--green)', marginTop: 4 }}>
            {toPersianDigits(liveUsers.length)}
          </div>
          <div style={{ fontSize: 11.5, color: 'var(--label-3)', marginTop: 2 }}>
            {liveUsers.length > 0 ? 'جلسات فعال در سالن‌ها' : 'تمرین فعالی در جریان نیست'}
          </div>
        </div>

        <div className="card" style={{ margin: 0, padding: '14px 16px', textAlign: 'start' }}>
          <div style={{ fontSize: 12, color: 'var(--label-2)', fontWeight: 600 }}>سلامت و آپ‌تایم سرور</div>
          <div style={{ fontSize: 24, fontWeight: 800, color: isServerOk ? 'var(--green)' : 'var(--red)', marginTop: 4 }}>
            {isServerOk ? '۱۰۰٪' : 'خطا'}
          </div>
          <div style={{ fontSize: 11.5, color: 'var(--label-3)', marginTop: 2 }}>
            {uptimeText ? `آپ‌تایم: ${uptimeText}` : `${toPersianDigits(disabledCount)} کاربر مسدود`}
          </div>
        </div>
      </div>

      {/* Live Users List */}
      {liveUsers.length > 0 ? (
        <div className="card" style={{ margin: 0, padding: 16 }}>
          <h3 style={{ margin: '0 0 12px', fontSize: 15, fontWeight: 700, color: 'var(--label)' }}>
            ورزشکاران در حال تمرین (بلادرنگ)
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {liveUsers.map(u => (
              <div
                key={u.id}
                onClick={() => openUser?.(u.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 12px',
                  borderRadius: 10,
                  background: 'var(--surface-2)',
                  border: '1px solid var(--sep)',
                  cursor: 'pointer',
                }}
              >
                <div>
                  <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--label)' }}>{u.name}</div>
                  <div style={{ fontSize: 11.5, color: 'var(--label-3)', marginTop: 2 }}>
                    {u.live.name} • حرکت {toPersianDigits(u.live.exIdx)} از {toPersianDigits(u.live.exTotal)}
                  </div>
                </div>
                <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--green)' }}>فعال</span>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  )
}
