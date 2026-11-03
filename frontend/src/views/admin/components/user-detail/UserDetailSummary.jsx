import React from 'react'
import { fmtDate } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

const rel = ts => {
  if (!ts) return 'never'
  const s = Math.max(0, (Date.now() - ts) / 1000)
  if (s < 60) return 'just now'
  if (s < 3600) return Math.floor(s / 60) + ' min ago'
  if (s < 86400) return Math.floor(s / 3600) + ' h ago'
  return Math.floor(s / 86400) + ' d ago'
}

export default function UserDetailSummary({ u, sub, d, workouts }) {
  return (
    <>
      <h3 className="capitalize">{u.name}</h3>
      <div className="row" style={{ gap: 6, flexWrap: 'wrap', margin: '8px 0 12px' }}>
        {u.admin && <span className="adm-pill acc">مدیر سیستم</span>}
        {(u.role === 'coach' || u.isCoach) && (
          <span className="adm-pill" style={{ background: 'rgba(245, 158, 11, 0.15)', color: '#d97706', fontWeight: 800 }}>
            مربی رسمی
          </span>
        )}
        {u.role === 'gym_owner' && (
          <span className="adm-pill" style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#10b981', fontWeight: 800 }}>
            مدیر باشگاه
          </span>
        )}
        {sub.tier && sub.tier !== 'free' && sub.tier !== 'basic' && (
          <span
            className="adm-pill"
            style={{
              background: (sub.tier === 'premium' || sub.tier === 'pro') ? 'rgba(139,92,246,0.15)' : 'rgba(2,132,199,0.15)',
              color: (sub.tier === 'premium' || sub.tier === 'pro') ? '#8b5cf6' : '#0284c7',
              fontWeight: 800,
            }}
          >
            {(sub.tier === 'premium' || sub.tier === 'pro') ? 'اشتراک پریمیوم' : 'اشتراک پلاس'} {sub.daysLeft ? `(${toPersianDigits(sub.daysLeft)} روز)` : ''}
          </span>
        )}
        {u.disabled && <span className="adm-pill bad">disabled</span>}
        {u.invitedBy && <span className="adm-pill">invite {u.invitedBy}</span>}
        {u.password && <span className="adm-pill">password</span>}
        {u.email && <span className="adm-pill" title="sign-in e-mail">{u.email}</span>}
        {u.resetUntil && <span className="adm-pill acc">reset code until {new Date(u.resetUntil).toLocaleString()}</span>}
        <span className="adm-pill">joined {u.created ? fmtDate(u.created.slice(0, 10)) : '–'}</span>
      </div>

      <div className="tiles" style={{ textAlign: 'start' }}>
        <div className="tile"><div className="l">Workouts</div><div className="v" style={{ fontSize: '1.1rem' }}>{workouts.length}</div></div>
        <div className="tile"><div className="l">Weigh-ins</div><div className="v" style={{ fontSize: '1.1rem' }}>{d.bodyweight.length}</div></div>
        <div className="tile"><div className="l">Measurements</div><div className="v" style={{ fontSize: '1.1rem' }}>{(d.measurements || []).length}</div></div>
        <div className="tile"><div className="l">Routines</div><div className="v" style={{ fontSize: '1.1rem' }}>{d.routines.length}</div></div>
        <div className="tile"><div className="l">Last sync</div><div className="v" style={{ fontSize: '.95rem' }}>{rel(d.lastSync)}</div></div>
      </div>
    </>
  )
}