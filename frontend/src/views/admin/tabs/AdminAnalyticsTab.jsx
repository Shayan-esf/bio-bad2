import React from 'react'
import Icon from '../../../components/ui/Icon.jsx'
import { toPersianDigits } from '../../../lib/i18n/persian-date.js'
import { fmtDate, fmtNum } from '../../../lib/i18n/format.js'

const TIER_PRICES = {
  plus: 99000,
  pro: 169000,
  coach: 299000,
}

const formatUptimeFa = s => {
  if (!s || s < 60) return `${toPersianDigits(Math.floor(s || 0))} ثانیه`
  if (s < 3600) return `${toPersianDigits(Math.floor(s / 60))} دقیقه`
  if (s < 86400) return `${toPersianDigits(Math.floor(s / 3600))} ساعت`
  return `${toPersianDigits(Math.floor(s / 86400))} روز`
}

export default function AdminAnalyticsTab({
  users = [],
  liveUsers = [],
  activeCount = 0,
  disabledCount = 0,
  serverInfo = null,
  openUser,
}) {
  const paidUsers = users.filter(u => !u.disabled && u.tier && u.tier !== 'free' && u.tier !== 'basic')
  const paidSubscribersCount = paidUsers.length
  const totalMonthlyRevenue = paidUsers.reduce((sum, u) => sum + (TIER_PRICES[u.tier] || 0), 0)
  const formattedRevenue = toPersianDigits(totalMonthlyRevenue.toLocaleString('fa-IR'))

  const isServerOk = serverInfo ? (serverInfo.ok && serverInfo.writable !== false) : true
  const uptimeText = serverInfo?.uptime ? formatUptimeFa(serverInfo.uptime) : null

  const kpis = [
    {
      id: 'total_users',
      title: 'کل کاربران ثبت‌شده',
      value: toPersianDigits(users.length),
      sub: `${toPersianDigits(activeCount)} کاربر فعال هفتگی`,
      icon: 'users',
      color: 'var(--label)',
      accentBg: 'var(--surface-2)',
    },
    {
      id: 'live_training',
      title: 'در حال تمرین آنلاین',
      value: toPersianDigits(liveUsers.length),
      sub: liveUsers.length > 0 ? 'جلسات فعال در سالن‌ها' : 'درحال حاضر تمرین فعالی نیست',
      icon: 'activity',
      color: 'var(--green)',
      accentBg: 'color-mix(in srgb, var(--green) 12%, transparent)',
    },
    {
      id: 'subscriptions',
      title: 'مشترکین فعال پرو و مربی',
      value: toPersianDigits(paidSubscribersCount),
      sub: paidSubscribersCount > 0 ? `درآمد ماهانه: ${formattedRevenue} تومان` : 'بدون مشترک فعال پولی',
      icon: 'star',
      color: 'var(--yellow)',
      accentBg: 'color-mix(in srgb, var(--yellow) 12%, transparent)',
    },
    {
      id: 'server_health',
      title: 'پایداری و سلامت سرویس',
      value: isServerOk ? '۱۰۰٪' : 'خطا',
      sub: uptimeText
        ? `آپ‌تایم: ${uptimeText} · ${toPersianDigits(disabledCount)} کاربر مسدود`
        : `${toPersianDigits(disabledCount)} کاربر مسدود یا غیرفعال`,
      icon: isServerOk ? 'checkCircle2' : 'alertCircle',
      color: isServerOk ? 'var(--blue)' : 'var(--red)',
      accentBg: 'color-mix(in srgb, var(--blue) 12%, transparent)',
    },
  ]

  return (
    <div className="space-y-4">
      {/* KPI Cards Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: 12,
          marginBottom: 16,
        }}
      >
        {kpis.map(k => (
          <div
            key={k.id}
            style={{
              background: 'var(--surface)',
              border: '1px solid var(--sep)',
              borderRadius: 'var(--r, 16px)',
              padding: '14px 16px',
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
              textAlign: 'start',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 13, color: 'var(--label-2)', fontWeight: 600 }}>{k.title}</span>
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 10,
                  background: k.accentBg,
                  color: k.color,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon name={k.icon} size={16} />
              </div>
            </div>
            <div>
              <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--label)', letterSpacing: '-0.02em' }}>
                {k.value}
              </div>
              <div style={{ fontSize: 11.5, color: 'var(--label-3)', marginTop: 2 }}>{k.sub}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Live Training Session Card */}
      {liveUsers.length > 0 ? (
        <div
          style={{
            background: 'var(--surface)',
            border: '1px solid var(--sep)',
            borderRadius: 'var(--r, 16px)',
            padding: 16,
            marginBottom: 16,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: 'var(--green)',
                  boxShadow: '0 0 8px var(--green)',
                }}
              />
              <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: 'var(--label)' }}>
                ورزشکاران در حال تمرین (بلادرنگ)
              </h3>
            </div>
            <span
              style={{
                fontSize: 12,
                fontWeight: 600,
                padding: '2px 8px',
                borderRadius: 999,
                background: 'color-mix(in srgb, var(--green) 14%, transparent)',
                color: 'var(--green)',
              }}
            >
              {toPersianDigits(liveUsers.length)} نفر
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {liveUsers.map(u => (
              <div
                key={u.id}
                onClick={() => openUser(u.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 12px',
                  borderRadius: 10,
                  background: 'var(--surface-2)',
                  border: '1px solid var(--sep)',
                  cursor: 'pointer',
                  transition: 'background 0.15s ease',
                }}
              >
                <div>
                  <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--label)' }}>{u.name}</div>
                  <div style={{ fontSize: 11.5, color: 'var(--label-3)', marginTop: 2 }}>
                    {u.live.name} • حرکت {toPersianDigits(u.live.exIdx)} از {toPersianDigits(u.live.exTotal)} • ست‌های اجرا شده: {toPersianDigits(u.live.setsDone)}/{toPersianDigits(u.live.setsTotal)}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 600,
                      padding: '3px 8px',
                      borderRadius: 999,
                      background: 'var(--acc-soft)',
                      color: 'var(--acc)',
                    }}
                  >
                    فعال
                  </span>
                  <Icon name="chevronLeft" size={14} style={{ color: 'var(--label-3)' }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div
          style={{
            background: 'var(--surface)',
            border: '1px solid var(--sep)',
            borderRadius: 'var(--r, 16px)',
            padding: '24px 16px',
            textAlign: 'center',
            color: 'var(--label-3)',
            fontSize: 13,
            marginBottom: 16,
          }}
        >
          <div style={{ marginBottom: 6 }}>
            <Icon name="dumbbell" size={24} style={{ opacity: 0.5 }} />
          </div>
          در حال حاضر هیچ ورزشکاری در حال لاگ تمرین فعال نیست.
        </div>
      )}

      {/* Platform Activity Overview Breakdown */}
      <div
        style={{
          background: 'var(--surface)',
          border: '1px solid var(--sep)',
          borderRadius: 'var(--r, 16px)',
          padding: 16,
        }}
      >
        <h3 style={{ margin: '0 0 12px', fontSize: 14.5, fontWeight: 700, color: 'var(--label)' }}>
          توزیع پلتفرم و وضعیت پایگاه داده
        </h3>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: 10,
          }}
        >
          <div style={{ padding: 10, borderRadius: 10, background: 'var(--surface-2)' }}>
            <div style={{ fontSize: 11.5, color: 'var(--label-3)' }}>تعداد کل تمرینات ثبت‌شده</div>
            <div style={{ fontSize: 17, fontWeight: 700, color: 'var(--label)', marginTop: 4 }}>
              {toPersianDigits(users.reduce((acc, u) => acc + (u.workouts || 0), 0))} تمرین
            </div>
          </div>
          <div style={{ padding: 10, borderRadius: 10, background: 'var(--surface-2)' }}>
            <div style={{ fontSize: 11.5, color: 'var(--label-3)' }}>میانگین تمرین هر کاربر</div>
            <div style={{ fontSize: 17, fontWeight: 700, color: 'var(--label)', marginTop: 4 }}>
              {users.length > 0
                ? toPersianDigits(Math.round(users.reduce((acc, u) => acc + (u.workouts || 0), 0) / users.length))
                : '۰'}{' '}
              جلسه
            </div>
          </div>
          <div style={{ padding: 10, borderRadius: 10, background: 'var(--surface-2)' }}>
            <div style={{ fontSize: 11.5, color: 'var(--label-3)' }}>کاربران دارای نوتیفیکیشن فعال</div>
            <div style={{ fontSize: 17, fontWeight: 700, color: 'var(--label)', marginTop: 4 }}>
              {toPersianDigits(users.filter(u => u.hasPush).length)} دستگاه
            </div>
          </div>
          <div style={{ padding: 10, borderRadius: 10, background: 'var(--surface-2)' }}>
            <div style={{ fontSize: 11.5, color: 'var(--label-3)' }}>حساب‌های ادمین و مدیریتی</div>
            <div style={{ fontSize: 17, fontWeight: 700, color: 'var(--label)', marginTop: 4 }}>
              {toPersianDigits(users.filter(u => u.admin).length)} نفر
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
