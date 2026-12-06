import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fmtDate, fmtNum } from '@shared/lib/i18n/format.js'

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

export default function AdminOverviewTab({
  users = [],
  liveUsers = [],
  activeCount = 0,
  disabledCount = 0,
  invitesCount = 0,
  pendingCounts = { receipts: 0, coaches: 0, auditFails: 0 },
  inviteOnly = false,
  serverInfo = null,
  openUser,
  onNavigateTab,
}) {
  const totalWorkouts = users.reduce((acc, u) => acc + (u.workouts || 0), 0)
  const usersWithPush = users.filter(u => u.hasPush).length
  const adminsCount = users.filter(u => u.admin).length

  // Calculate real paid subscribers based on actual backend tier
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
      unit: 'کاربر',
      sub: `${toPersianDigits(activeCount)} کاربر فعال هفتگی`,
      icon: 'users',
      color: 'var(--label)',
      accentBg: 'var(--surface-2)',
      onClick: () => onNavigateTab?.('users'),
    },
    {
      id: 'live_training',
      title: 'در حال تمرین آنلاین',
      value: toPersianDigits(liveUsers.length),
      unit: 'ورزشکار',
      sub: liveUsers.length > 0 ? 'جلسات فعال در سالن‌ها' : 'درحال حاضر تمرین فعالی نیست',
      icon: 'activity',
      color: 'var(--green)',
      accentBg: 'color-mix(in srgb, var(--green) 12%, transparent)',
      pulse: liveUsers.length > 0,
      onClick: () => onNavigateTab?.('users'),
    },
    {
      id: 'subscriptions',
      title: 'مشترکین فعال پرو و مربی',
      value: toPersianDigits(paidSubscribersCount),
      unit: 'اشتراک',
      sub: paidSubscribersCount > 0 ? `درآمد ماهانه: ${formattedRevenue} تومان` : 'بدون مشترک فعال پولی',
      icon: 'star',
      color: 'var(--yellow, #eab308)',
      accentBg: 'color-mix(in srgb, var(--yellow, #eab308) 12%, transparent)',
      onClick: () => onNavigateTab?.('subscriptions'),
    },
    {
      id: 'server_health',
      title: 'پایداری و سلامت سرویس',
      value: isServerOk ? '۱۰۰٪' : 'خطا',
      unit: isServerOk ? 'آنلاین و پایدار' : 'قطع ارتباط',
      sub: uptimeText
        ? `آپ‌تایم: ${uptimeText} · ${toPersianDigits(disabledCount)} کاربر مسدود`
        : `${toPersianDigits(disabledCount)} کاربر مسدود یا غیرفعال`,
      icon: isServerOk ? 'checkCircle2' : 'alertCircle',
      color: isServerOk ? 'var(--blue, #3b82f6)' : 'var(--red, #ef4444)',
      accentBg: 'color-mix(in srgb, var(--blue, #3b82f6) 12%, transparent)',
      onClick: () => onNavigateTab?.('system'),
    },
  ]

  const totalPendingWork =
    (pendingCounts?.receipts || 0) +
    (pendingCounts?.coaches || 0) +
    (pendingCounts?.auditFails || 0)

  const pendingItems = [
    {
      id: 'receipts',
      label: 'فیش‌های واریزی معلق',
      count: pendingCounts?.receipts || 0,
      tab: 'subscriptions',
      icon: 'creditCard',
      tone: 'var(--amber, #f59e0b)',
    },
    {
      id: 'coaches',
      label: 'مربیان در انتظار تایید',
      count: pendingCounts?.coaches || 0,
      tab: 'coaches',
      icon: 'dumbbell',
      tone: '#8b5cf6',
    },
    {
      id: 'audit',
      label: 'رویدادهای خطای امنیتی',
      count: pendingCounts?.auditFails || 0,
      tab: 'audit',
      icon: 'shield',
      tone: 'var(--red, #ef4444)',
    },
  ]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Actionable Pending Queue Inbox */}
      <div className="card" style={{ margin: 0, padding: '16px 20px' }}>
        <div className="row between" style={{ marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Icon name={totalPendingWork > 0 ? 'bell' : 'checkCircle'} size={17} style={{ color: totalPendingWork > 0 ? 'var(--amber, #f59e0b)' : 'var(--green)' }} />
            <h2 style={{ margin: 0, fontSize: 15, fontWeight: 800 }}>صندوق کارهای معلق</h2>
          </div>
          <span className={`adm-pill ${totalPendingWork > 0 ? 'warn' : 'ok'}`}>
            {totalPendingWork > 0
              ? `${toPersianDigits(totalPendingWork)} مورد نیازمند بررسی`
              : 'همه صف‌ها بررسی شده‌اند'}
          </span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 10 }}>
          {pendingItems.map(item => (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigateTab?.(item.tab)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
                padding: '12px 14px',
                borderRadius: 12,
                border: `1px solid ${item.count > 0 ? `color-mix(in srgb, ${item.tone} 35%, var(--sep))` : 'var(--sep)'}`,
                background: item.count > 0 ? `color-mix(in srgb, ${item.tone} 8%, var(--surface-2))` : 'var(--surface-2)',
                cursor: 'pointer',
                textAlign: 'right',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                <span
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 10,
                    background: 'var(--surface)',
                    color: item.count > 0 ? item.tone : 'var(--label-3)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Icon name={item.icon} size={16} />
                </span>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 12.5, fontWeight: 800, color: 'var(--label)' }}>{item.label}</div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: item.count > 0 ? item.tone : 'var(--label-3)' }}>
                    {item.count > 0 ? `${toPersianDigits(item.count)} مورد منتظر` : 'بدون مورد معلق'}
                  </div>
                </div>
              </div>
              <Icon name="chevronLeft" size={14} style={{ color: 'var(--label-3)', flexShrink: 0 }} />
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="adm-kpi-grid">
        {kpis.map(card => (
          <div
            key={card.id}
            className="adm-kpi-card"
            onClick={card.onClick}
            style={{ cursor: card.onClick ? 'pointer' : 'default' }}
          >
            <div className="adm-kpi-card-header">
              <span className="adm-kpi-title">{card.title}</span>
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  background: card.accentBg,
                  color: card.color,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon name={card.icon} size={18} />
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
              <span className="adm-kpi-val" style={{ color: card.color }}>
                {card.value}
              </span>
              <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--label-2)' }}>
                {card.unit}
              </span>
              {card.pulse && <span className="adm-pulse-dot" style={{ marginInlineStart: 'auto' }} />}
            </div>

            <div className="adm-kpi-sub">
              <span>{card.sub}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Main Two-Column Desktop Section */}
      <div className="adm-desktop-grid">
        {/* Column 1: Live Users & Recent Activity */}
        <div className="adm-col-main">
          {/* Live Active Workouts Card */}
          <div className="card" style={{ margin: 0, padding: 20 }}>
            <div className="row between" style={{ marginBottom: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span className="adm-pulse-dot" />
                <h2 style={{ margin: 0, fontSize: 16 }}>کاربران در حال تمرین زنده (Live Presence)</h2>
              </div>
              <span className="adm-pill ok">{toPersianDigits(liveUsers.length)} آنلاین</span>
            </div>

            {liveUsers.length > 0 ? (
              <div className="list">
                {liveUsers.map(u => (
                  <div
                    key={u.id}
                    className="item"
                    onClick={() => openUser?.(u.id)}
                    style={{
                      padding: '12px 14px',
                      background: 'var(--surface-2)',
                      borderRadius: 12,
                      border: '1px solid var(--sep)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div
                        style={{
                          width: 34,
                          height: 34,
                          borderRadius: '50%',
                          background: 'color-mix(in srgb, var(--green) 18%, transparent)',
                          color: 'var(--green)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 800,
                          fontSize: 13,
                        }}
                      >
                        {u.name ? u.name[0] : 'U'}
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 13.5, color: 'var(--label)' }}>
                          {u.name}
                        </div>
                        <div style={{ fontSize: 11.5, color: 'var(--label-2)' }}>
                          {u.email || u.id}
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span className="adm-pill ok" style={{ fontSize: 11 }}>
                        در حال تمرین
                      </span>
                      <Icon name="chevronLeft" size={15} style={{ color: 'var(--label-3)' }} />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="adm-empty" style={{ textAlign: 'center', padding: '30px 10px' }}>
                <Icon name="activity" size={32} style={{ color: 'var(--label-3)', opacity: 0.5, marginBottom: 8 }} />
                <div style={{ fontWeight: 700, color: 'var(--label-2)' }}>هم‌اکنون کاربری در حال تمرین فعال نیست.</div>
                <div style={{ fontSize: 12, color: 'var(--label-3)', marginTop: 4 }}>
                  با شروع جلسه تمرینی توسط هر کاربر، وضعیت و تمرین جاری در این بخش به نمایش درمی‌آید.
                </div>
              </div>
            )}
          </div>

          {/* Quick System Diagnostics */}
          <div className="card" style={{ margin: 0, padding: 20 }}>
            <h2 style={{ margin: '0 0 14px', fontSize: 16 }}>توزیع پلتفرم و وضعیت پایگاه داده</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(135px, 1fr))', gap: 12 }}>
              <div style={{ padding: 14, borderRadius: 12, background: 'var(--surface-2)', border: '1px solid var(--sep)' }}>
                <div style={{ fontSize: 11.5, color: 'var(--label-3)', fontWeight: 700 }}>تعداد کل تمرینات ثبت‌شده</div>
                <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--label)', marginTop: 4 }}>
                  {toPersianDigits(totalWorkouts)} تمرین
                </div>
                <div style={{ fontSize: 11, color: 'var(--label-2)', marginTop: 2 }}>جلسات ثبت‌شده در سرور</div>
              </div>

              <div style={{ padding: 14, borderRadius: 12, background: 'var(--surface-2)', border: '1px solid var(--sep)' }}>
                <div style={{ fontSize: 11.5, color: 'var(--label-3)', fontWeight: 700 }}>میانگین تمرین هر کاربر</div>
                <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--label)', marginTop: 4 }}>
                  {users.length ? toPersianDigits(Math.round(totalWorkouts / users.length)) : '۰'} جلسه
                </div>
                <div style={{ fontSize: 11, color: 'var(--label-2)', marginTop: 2 }}>فعالیت به ازای هر حساب</div>
              </div>

              <div style={{ padding: 14, borderRadius: 12, background: 'var(--surface-2)', border: '1px solid var(--sep)' }}>
                <div style={{ fontSize: 11.5, color: 'var(--label-3)', fontWeight: 700 }}>کاربران دارای نوتیفیکیشن فعال</div>
                <div style={{ fontSize: 20, fontWeight: 800, color: '#8b5cf6', marginTop: 4 }}>
                  {toPersianDigits(usersWithPush)} دستگاه
                </div>
                <div style={{ fontSize: 11, color: 'var(--label-2)', marginTop: 2 }}>اشتراک پوش فعال</div>
              </div>

              <div style={{ padding: 14, borderRadius: 12, background: 'var(--surface-2)', border: '1px solid var(--sep)' }}>
                <div style={{ fontSize: 11.5, color: 'var(--label-3)', fontWeight: 700 }}>حساب‌های ادمین و مدیریتی</div>
                <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--label)', marginTop: 4 }}>
                  {toPersianDigits(adminsCount)} نفر
                </div>
                <div style={{ fontSize: 11, color: 'var(--label-2)', marginTop: 2 }}>دسترسی کامل اپراتور</div>
              </div>

              <div style={{ padding: 14, borderRadius: 12, background: 'var(--surface-2)', border: '1px solid var(--sep)' }}>
                <div style={{ fontSize: 11.5, color: 'var(--label-3)', fontWeight: 700 }}>کدهای دعوت فعال</div>
                <div style={{ fontSize: 20, fontWeight: 800, color: '#0284c7', marginTop: 4 }}>
                  {toPersianDigits(invitesCount)} کد
                </div>
                <div style={{ fontSize: 11, color: 'var(--label-2)', marginTop: 2 }}>ظرفیت عضویت جدید</div>
              </div>

              <div style={{ padding: 14, borderRadius: 12, background: 'var(--surface-2)', border: '1px solid var(--sep)' }}>
                <div style={{ fontSize: 11.5, color: 'var(--label-3)', fontWeight: 700 }}>حساب‌های غیرفعال یا مسدود</div>
                <div style={{ fontSize: 20, fontWeight: 800, color: disabledCount > 0 ? 'var(--red)' : 'var(--label)', marginTop: 4 }}>
                  {toPersianDigits(disabledCount)} کاربر
                </div>
                <div style={{ fontSize: 11, color: 'var(--label-2)', marginTop: 2 }}>مسدودشده توسط مدیر</div>
              </div>
            </div>
          </div>
        </div>

        {/* Column 2: Quick Links & Operator Shortcuts */}
        <div className="adm-col-side">
          <div className="card" style={{ margin: 0, padding: 20 }}>
            <h2 style={{ margin: '0 0 10px', fontSize: 16 }}>دسترسی سریع اپراتور</h2>
            <div className="adm-lead">ابزارهای پرکاربرد و پرسنلی مدیریت سرور</div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button
                type="button"
                className="btn"
                onClick={() => onNavigateTab?.('users')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 16px',
                  background: 'var(--surface-2)',
                  border: '1px solid var(--sep)',
                  borderRadius: 12,
                  color: 'var(--label)',
                  fontWeight: 700,
                  fontSize: 13,
                  cursor: 'pointer',
                  textAlign: 'right',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Icon name="users" size={17} style={{ color: 'var(--acc)' }} />
                  <span>مدیریت و جستجوی کاربران ({toPersianDigits(users.length)})</span>
                </div>
                <Icon name="chevronLeft" size={15} style={{ color: 'var(--label-3)' }} />
              </button>

              <button
                type="button"
                className="btn"
                onClick={() => onNavigateTab?.('invites')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 16px',
                  background: 'var(--surface-2)',
                  border: '1px solid var(--sep)',
                  borderRadius: 12,
                  color: 'var(--label)',
                  fontWeight: 700,
                  fontSize: 13,
                  cursor: 'pointer',
                  textAlign: 'right',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Icon name="key" size={17} style={{ color: '#0284c7' }} />
                  <span>ایجاد و ابطال کدهای دعوت</span>
                </div>
                <Icon name="chevronLeft" size={15} style={{ color: 'var(--label-3)' }} />
              </button>

              <button
                type="button"
                className="btn"
                onClick={() => onNavigateTab?.('coach')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 16px',
                  background: 'var(--surface-2)',
                  border: '1px solid var(--sep)',
                  borderRadius: 12,
                  color: 'var(--label)',
                  fontWeight: 700,
                  fontSize: 13,
                  cursor: 'pointer',
                  textAlign: 'right',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Icon name="sparkles" size={17} style={{ color: '#8b5cf6' }} />
                  <span>تنظیمات ارائه‌دهنده هوش مصنوعی (Claude / OpenAI)</span>
                </div>
                <Icon name="chevronLeft" size={15} style={{ color: 'var(--label-3)' }} />
              </button>

              <button
                type="button"
                className="btn"
                onClick={() => onNavigateTab?.('audit')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 16px',
                  background: 'var(--surface-2)',
                  border: '1px solid var(--sep)',
                  borderRadius: 12,
                  color: 'var(--label)',
                  fontWeight: 700,
                  fontSize: 13,
                  cursor: 'pointer',
                  textAlign: 'right',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Icon name="shield" size={17} style={{ color: '#f59e0b' }} />
                  <span>مشاهده لاگ‌های امنیتی و تلاش‌های ناموفق</span>
                </div>
                <Icon name="chevronLeft" size={15} style={{ color: 'var(--label-3)' }} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
