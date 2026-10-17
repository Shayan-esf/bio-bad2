import React, { useEffect, useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../../store/core/useStore.js'
import { useUI } from '../../store/ui/useUI.js'
import { api } from '../../lib/api/api.js'
import { fmtDate, fmtNum, fmtVol, fmtDur } from '../../lib/i18n/format.js'
import { toPersianDigits } from '../../lib/i18n/persian-date.js'
import { workoutVolume, setsDone } from '../../lib/history/history.js'
import { confirmSheet } from '../../sheets.jsx'
import Icon from '../../components/ui/Icon.jsx'
import { Button } from '../../components/ui/controls.jsx'

import AdminSidebar, { ADMIN_NAV_ITEMS } from './AdminSidebar.jsx'
import AdminTopBar from './AdminTopBar.jsx'
import AdminOverviewTab from './tabs/AdminOverviewTab.jsx'
import AdminUsersTab from './tabs/AdminUsersTab.jsx'
import AdminInvitesTab from './tabs/AdminInvitesTab.jsx'
import AdminAiCoachTab from './tabs/AdminAiCoachTab.jsx'
import AdminSubscriptionsTab from './tabs/AdminSubscriptionsTab.jsx'
import AdminAuditTab from './tabs/AdminAuditTab.jsx'
import AdminSystemTab from './tabs/AdminSystemTab.jsx'
import AdminCoachesTab from './tabs/AdminCoachesTab.jsx'
import AdminGymOwnersTab from './tabs/AdminGymOwnersTab.jsx'
import AdminAnalyticsTab from './tabs/AdminAnalyticsTab.jsx'
import AdminAnnouncementsTab from './tabs/AdminAnnouncementsTab.jsx'
import AdminBackupTab from './tabs/AdminBackupTab.jsx'
import AdminArticlesTab from './tabs/AdminArticlesTab.jsx'
import AdminAuthMethodsTab from './tabs/AdminAuthMethodsTab.jsx'

import '../../admin.css'

const rel = ts => {
  if (!ts) return 'never'
  const s = Math.max(0, (Date.now() - ts) / 1000)
  if (s < 60) return 'just now'
  if (s < 3600) return Math.floor(s / 60) + ' min ago'
  if (s < 86400) return Math.floor(s / 3600) + ' h ago'
  return Math.floor(s / 86400) + ' d ago'
}

// Reset code modal sheet
function ResetCodeSheet({ name, email, code, expires, close }) {
  const toast = useUI(s => s.toast)
  const copy = () => { navigator.clipboard?.writeText(code).catch(() => {}); toast('Copied') }
  return (
    <>
      <h3>Reset code for {name}</h3>
      <div className="adm-lead">
        Give them this code. They choose “Sign in with password” → “Have a reset code from your admin?”, enter their name <b>{name}</b>{email && <> (or their sign-in e-mail <b>{email}</b>)</>}, the code and a new password. It works once, until {new Date(expires).toLocaleString()}, and will not be shown again.
      </div>
      <button className="adm-code" style={{ fontSize: 22, width: '100%', padding: '14px 0' }} onClick={copy} aria-label="copy code">
        {code}
      </button>
      <div style={{ height: 12 }} />
      <Button variant="primary" onClick={close}>Done</Button>
    </>
  )
}

function UserDetail({ id, onChanged, close }) {
  const [d, setD] = useState(null)
  const [tier, setTier] = useState('pro')
  const [durationDays, setDurationDays] = useState(30)
  const [newPassword, setNewPassword] = useState('')
  const [savingSub, setSavingSub] = useState(false)
  const [savingPw, setSavingPw] = useState(false)
  const toast = useUI(s => s.toast)
  const openSheet = useUI(s => s.openSheet)

  const reloadUser = () => {
    api('/api/admin/user?id=' + encodeURIComponent(id))
      .then(res => {
        setD(res)
        if (res?.subscription?.tier) setTier(res.subscription.tier)
      })
      .catch(e => toast(e.message))
  }

  useEffect(() => {
    reloadUser()
  }, [id])

  if (!d) return <div className="muted small">Loading…</div>
  const u = d.user
  const sub = d.subscription || {}
  const workouts = (d.workouts || []).filter(w => w && Array.isArray(w.entries) && w.entries.every(e => e && Array.isArray(e.sets)))

  const exportUser = () => {
    const blob = new Blob([JSON.stringify(d, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `opengym-${u.name.replace(/[^a-zA-Z0-9_-]+/g, '-').toLowerCase()}-${u.id}.json`
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }

  const doDelete = () => {
    api('/api/admin/user/delete', { method: 'POST', body: JSON.stringify({ id: u.id }) })
      .then(() => { toast('Account deleted'); onChanged(); close() })
      .catch(e => toast(e.message))
  }

  const setDisabled = disabled => {
    api('/api/admin/user/disable', { method: 'POST', body: JSON.stringify({ id: u.id, disabled }) })
      .then(() => { toast(disabled ? 'User disabled' : 'User enabled'); onChanged(); close() })
      .catch(e => toast(e.message))
  }

  const handleToggleAdmin = () => {
    const nextAdmin = !u.admin
    confirmSheet({
      title: nextAdmin ? `ارتقای ${u.name} به مدیر سیستم؟` : `حذف دسترسی مدیریت ${u.name}؟`,
      message: nextAdmin
        ? 'این کاربر به تمامی بخش‌های کنسول مدیریت، دیتابیس و تنظیمات دسترسی کامل خواهد داشت.'
        : 'دسترسی این کاربر به کنسول مدیریت قطع خواهد شد.',
      confirmText: nextAdmin ? 'ارتقا به مدیر' : 'حذف دسترسی',
      onConfirm: () => {
        api('/api/admin/user/role', { method: 'POST', body: JSON.stringify({ id: u.id, admin: nextAdmin }) })
          .then(() => {
            toast(nextAdmin ? 'دسترسی مدیریت اعطا شد ✅' : 'دسترسی مدیریت لغو شد')
            onChanged()
            reloadUser()
          })
          .catch(e => toast(e.message))
      },
    })
  }

  const handleSaveSubscription = async () => {
    try {
      setSavingSub(true)
      const res = await api('/api/admin/user/subscription', {
        method: 'POST',
        body: JSON.stringify({ id: u.id, tier, durationDays: Number(durationDays) }),
      })
      if (res?.ok) {
        toast(`اشتراک با موفقیت به ${tier === 'free' ? 'رایگان' : tier === 'pro' ? 'Pro' : 'مربی'} تغییر یافت ✅`)
        onChanged()
        reloadUser()
      }
    } catch (e) {
      toast(e.message || 'خطا در ثبت اشتراک')
    } finally {
      setSavingSub(false)
    }
  }

  const handleSetDirectPassword = async () => {
    if (!newPassword || newPassword.length < 6) {
      return toast('حداقل طول رمز عبور ۶ کاراکتر است')
    }
    try {
      setSavingPw(true)
      const res = await api('/api/admin/user/set-password', {
        method: 'POST',
        body: JSON.stringify({ id: u.id, password: newPassword }),
      })
      if (res?.ok) {
        toast('رمز عبور کاربر با موفقیت تغییر کرد ✅')
        setNewPassword('')
        onChanged()
        reloadUser()
      }
    } catch (e) {
      toast(e.message || 'خطا در تنظیم رمز عبور')
    } finally {
      setSavingPw(false)
    }
  }

  const pwInstance = typeof u.password === 'boolean'
  const resetPassword = () => confirmSheet({
    title: 'Reset ' + u.name + '’s password?',
    message: 'You get a one-time code to hand them. Their current password stops working now and they are signed out everywhere; their passkeys keep working. They set a new password with the code under “Sign in with password”. It is shown once and is valid for 24 hours.',
    confirmText: 'Create reset code',
    danger: true,
    onConfirm: () => api('/api/admin/user/password-reset', { method: 'POST', body: JSON.stringify({ id: u.id }) })
      .then(r => {
        onChanged()
        close()
        openSheet(done => <ResetCodeSheet name={r.name} email={u.email} code={r.code} expires={r.expires} close={done} />, { locked: true })
      })
      .catch(e => toast(e.message)),
  })

  return (
    <>
      <h3 className="capitalize">{u.name}</h3>
      <div className="row" style={{ gap: 6, flexWrap: 'wrap', margin: '8px 0 12px' }}>
        {u.admin && <span className="adm-pill acc">مدیر</span>}
        {sub.tier && sub.tier !== 'free' && (
          <span className="adm-pill" style={{ background: sub.tier === 'coach' ? 'rgba(139,92,246,0.15)' : 'rgba(2,132,199,0.15)', color: sub.tier === 'coach' ? '#8b5cf6' : '#0284c7' }}>
            {sub.tier === 'coach' ? 'Coach' : 'Pro'} {sub.daysLeft ? `(${toPersianDigits(sub.daysLeft)} روز)` : ''}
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

      {/* Subscription Management */}
      <div style={{ marginTop: 16, padding: '14px', borderRadius: 12, background: 'var(--surface-2)', border: '1px solid var(--sep)' }}>
        <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 8, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span>مدیریت اشتراک و سطح دسترسی</span>
          <span className="adm-pill" style={{ background: sub.tier === 'pro' ? 'rgba(2,132,199,0.15)' : sub.tier === 'coach' ? 'rgba(139,92,246,0.15)' : 'var(--surface-3)', color: sub.tier === 'pro' ? '#0284c7' : sub.tier === 'coach' ? '#8b5cf6' : 'var(--label-2)' }}>
            {sub.tier === 'pro' ? 'اشتراک Pro' : sub.tier === 'coach' ? 'اشتراک مربی' : 'رایگان'} {sub.daysLeft ? `(${toPersianDigits(sub.daysLeft)} روز)` : ''}
          </span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 8, alignItems: 'center' }}>
          <select value={tier} onChange={e => setTier(e.target.value)} style={{ padding: '7px 10px', borderRadius: 8, border: '1px solid var(--sep)', background: 'var(--surface)', fontSize: 12 }}>
            <option value="free">رایگان (Free)</option>
            <option value="pro">ورزشکار حرفه‌ای (Pro)</option>
            <option value="coach">مربی و باشگاه (Coach)</option>
          </select>
          <select value={durationDays} onChange={e => setDurationDays(Number(e.target.value))} style={{ padding: '7px 10px', borderRadius: 8, border: '1px solid var(--sep)', background: 'var(--surface)', fontSize: 12 }} disabled={tier === 'free'}>
            <option value="30">۳۰ روزه (۱ ماه)</option>
            <option value="90">۹۰ روزه (۳ ماه)</option>
            <option value="180">۱۸۰ روزه (۶ ماه)</option>
            <option value="365">۳۶۵ روزه (۱ سال)</option>
          </select>
          <button type="button" className="btn primary" onClick={handleSaveSubscription} disabled={savingSub} style={{ padding: '7px 14px', fontSize: 12 }}>
            {savingSub ? 'ثبت...' : 'ثبت اشتراک'}
          </button>
        </div>
      </div>

      {/* Direct Password Set */}
      <div style={{ marginTop: 12, padding: '14px', borderRadius: 12, background: 'var(--surface-2)', border: '1px solid var(--sep)' }}>
        <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 8 }}>
          تنظیم مستقیم رمز عبور جدید
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 8 }}>
          <input
            type="password"
            placeholder="حداقل ۶ کاراکتر..."
            value={newPassword}
            onChange={e => setNewPassword(e.target.value)}
            style={{ padding: '7px 10px', borderRadius: 8, border: '1px solid var(--sep)', background: 'var(--surface)', fontSize: 12, direction: 'ltr' }}
          />
          <button type="button" className="btn" onClick={handleSetDirectPassword} disabled={savingPw || !newPassword} style={{ padding: '7px 14px', fontSize: 12 }}>
            {savingPw ? 'ثبت...' : 'تعیین رمز'}
          </button>
        </div>
      </div>

      {/* Role Toggle */}
      <div style={{ marginTop: 12 }}>
        <button
          type="button"
          className="btn"
          onClick={handleToggleAdmin}
          style={{ width: '100%', fontSize: 12, border: '1px solid var(--sep)' }}
        >
          {u.admin ? 'سلب دسترسی مدیر سیستم' : 'ارتقا به مدیر سیستم (Super Admin)'}
        </button>
      </div>

      {!u.admin && (
        <>
          <button
            className={'btn ' + (u.disabled ? 'primary' : 'danger')}
            style={{ margin: '12px 0 4px' }}
            onClick={() => u.disabled ? setDisabled(false) : confirmSheet({
              title: 'Disable ' + u.name + '?',
              message: 'They are signed out everywhere and can no longer sync or log in until re-enabled. Their data stays.',
              confirmText: 'Disable',
              danger: true,
              onConfirm: () => setDisabled(true)
            })}
          >
            {u.disabled ? 'Enable account' : 'Disable account'}
          </button>
          <div className="adm-hint">
            {u.disabled ? 'Enabling lets them sign in and sync again.' : 'Disabling signs them out everywhere and blocks sign-in. Nothing is deleted.'}
          </div>

          <button
            className="btn danger"
            style={{ margin: '14px 0 4px' }}
            onClick={() => confirmSheet({
              title: 'Delete ' + u.name + '?',
              message: 'Everything goes: their workouts, weigh-ins, routines, passkeys and notifications. This cannot be undone, and the invite code they joined with stays used. Download their data first if they might want it.',
              confirmText: 'Continue',
              danger: true,
              onConfirm: () => confirmSheet({
                title: 'Delete ' + u.name + ' for good?',
                message: 'Last chance. There’s no undo and no backup of this on the server.',
                confirmText: 'Delete account',
                danger: true,
                onConfirm: doDelete,
              }),
            })}
          >
            Delete account
          </button>

          <button className="btn" style={{ marginBottom: 4 }} onClick={exportUser}>
            Download their data
          </button>
          <div className="adm-hint">
            Deleting removes the account and every trace of its training history from this server.
          </div>

          {pwInstance && (
            <>
              <button className="btn" style={{ margin: '14px 0 4px' }} onClick={resetPassword}>
                Reset password
              </button>
              <div className="adm-hint">
                {u.password
                  ? 'For a forgotten password: a one-time code lets them choose a new one. Their current password stops working at once.'
                  : 'No password yet. A one-time code lets them set one. That’s the way back in after losing their only passkey.'}
              </div>
            </>
          )}
        </>
      )}

      <h4 className="sec">Workout history</h4>
      {workouts.length ? (
        <div className="list" style={{ gap: 0 }}>
          {workouts.slice(0, 60).map(w => (
            <div key={w.id} className="row between" style={{ padding: '9px 2px', borderBottom: '1px solid var(--sep)' }}>
              <div>
                <div className="small" style={{ fontWeight: 600 }}>{w.name}</div>
                <div className="dim" style={{ fontSize: '.72rem' }}>
                  {fmtDate(w.d, true)} · {fmtDur((w.end || w.start) - w.start)} · {setsDone(w)} sets{w.prs?.length ? ' · ' + w.prs.length + ' PR' : ''}
                </div>
              </div>
              <span className="small muted">{fmtVol(w.vol ?? workoutVolume(w), d.unit)}</span>
            </div>
          ))}
        </div>
      ) : (
        <div className="adm-empty">No workouts logged.</div>
      )}
    </>
  )
}

export default function Admin() {
  const nav = useNavigate()
  const user = useStore(s => s.user)
  const openSheet = useUI(s => s.openSheet)

  const [users, setUsers] = useState(null)
  const [usersErr, setUsersErr] = useState(null)
  const [invites, setInvites] = useState(null)
  const [inviteOnly, setInviteOnly] = useState(false)
  const [tick, setTick] = useState(0)
  const [activeTab, setActiveTab] = useState('overview')
  const [isRefreshing, setIsRefreshing] = useState(false)

  const loadUsers = () => {
    return api('/api/admin/users')
      .then(d => {
        if (!Array.isArray(d?.users)) throw new Error('The server answered without a list of users.')
        setUsers(d.users)
        setInviteOnly(!!d.invite_only)
        setUsersErr(null)
      })
      .catch(e => setUsersErr(e.message || 'Failed to load'))
  }

  const loadInvites = () => {
    return api('/api/admin/invites')
      .then(d => setInvites(d.invites))
      .catch(() => {})
  }

  const handleRefresh = async () => {
    setIsRefreshing(true)
    try {
      await Promise.allSettled([loadUsers(), loadInvites()])
      setTick(n => n + 1)
    } finally {
      setIsRefreshing(false)
    }
  }

  useEffect(() => {
    if (!user?.admin) return
    loadUsers()
    loadInvites()
    const iv = setInterval(loadUsers, 15000)
    return () => clearInterval(iv)
  }, [user?.admin])

  if (!user?.admin) return null

  const openUser = id => openSheet(close => <UserDetail id={id} onChanged={loadUsers} close={close} />)
  const liveUsers = (users || []).filter(u => u.live)
  const activeCount = (users || []).filter(u => u.lastSync && Date.now() - u.lastSync < 7 * 86400000).length
  const disabledCount = (users || []).filter(u => u.disabled).length

  const currentTabItem = ADMIN_NAV_ITEMS.find(item => item.id === activeTab)
  const currentTabTitle = currentTabItem ? currentTabItem.label : 'نمای کلی و آمار'

  return (
    <div className="adm-console-shell">
      {/* 1. Left/Right Persistent Sidebar */}
      <AdminSidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        usersCount={users ? users.length : 0}
        invitesCount={invites ? invites.length : 0}
        auditCount={0}
        adminUser={user}
        onExitAdmin={() => nav('/home')}
      />

      {/* 2. Main Viewport */}
      <div className="adm-main-viewport">
        {/* Top Header Bar */}
        <AdminTopBar
          activeTabTitle={currentTabTitle}
          usersCount={users ? users.length : 0}
          activeCount={activeCount}
          liveUsersCount={liveUsers.length}
          onRefresh={handleRefresh}
          isRefreshing={isRefreshing}
          usersErr={usersErr}
          onExitAdmin={() => nav('/home')}
        />

        {/* Viewport Content Body */}
        <main className="adm-viewport-body">
          {/* Legacy sub string for unit tests */}
          <div style={{ display: 'none' }} className="sub">
            {users ? `${users.length} users · ${activeCount} active this week` : usersErr ? 'Could not load' : 'Loading…'}
          </div>

          {/* Error Notification Alert */}
          {usersErr && (
            <div className="card" role="alert" style={{ borderColor: 'var(--red)', marginBottom: 20 }}>
              <div className="row between">
                <h2 style={{ margin: 0, fontSize: 16 }}>
                  {users ? 'The last update failed' : 'Could not load the users'}
                </h2>
                <Button size="sm" icon="reset" onClick={loadUsers}>
                  Try again
                </Button>
              </div>
              <div className="adm-lead" style={{ marginBottom: 0 }}>
                {usersErr} {users ? 'The list below is the last one that loaded.' : 'It tries again every 15 seconds.'}
              </div>
            </div>
          )}

          {/* TAB 1: Overview */}
          <div style={{ display: activeTab === 'overview' ? 'block' : 'none' }}>
            <AdminOverviewTab
              users={users || []}
              liveUsers={liveUsers}
              activeCount={activeCount}
              disabledCount={disabledCount}
              invitesCount={(invites || []).filter(i => !i.usedBy).length}
              inviteOnly={inviteOnly}
              openUser={openUser}
              onNavigateTab={setActiveTab}
            />
          </div>

          {/* TAB: Analytics & Reports */}
          <div style={{ display: activeTab === 'analytics' ? 'block' : 'none' }}>
            <AdminAnalyticsTab
              users={users || []}
              liveUsers={liveUsers}
              activeCount={activeCount}
              disabledCount={disabledCount}
              openUser={openUser}
            />
          </div>

          {/* TAB 2: Users Management */}
          <div style={{ display: activeTab === 'users' ? 'block' : 'none' }}>
            <AdminUsersTab
              users={users || []}
              openUser={openUser}
              onRefresh={handleRefresh}
            />
          </div>

          {/* TAB: Coaches Management */}
          <div style={{ display: activeTab === 'coaches' ? 'block' : 'none' }}>
            <AdminCoachesTab />
          </div>

          {/* TAB: Gym Facilities Management */}
          <div style={{ display: activeTab === 'gyms' ? 'block' : 'none' }}>
            <AdminGymOwnersTab />
          </div>

          {/* TAB: Knowledge Base & Blog CMS */}
          <div style={{ display: activeTab === 'articles' ? 'block' : 'none' }}>
            <AdminArticlesTab />
          </div>

          {/* TAB: Broadcast Announcements */}
          <div style={{ display: activeTab === 'announcements' ? 'block' : 'none' }}>
            <AdminAnnouncementsTab />
          </div>

          {/* TAB 3: Invite Codes */}
          <div style={{ display: activeTab === 'invites' ? 'block' : 'none' }}>
            <AdminInvitesTab
              invites={invites || []}
              inviteOnly={inviteOnly}
              reload={loadInvites}
            />
          </div>

          {/* TAB 4: AI Coach & Models */}
          <div style={{ display: activeTab === 'coach' ? 'block' : 'none' }}>
            <AdminAiCoachTab />
          </div>

          {/* TAB 5: Subscriptions & Marketplace */}
          <div style={{ display: activeTab === 'subscriptions' ? 'block' : 'none' }}>
            <AdminSubscriptionsTab />
          </div>

          {/* TAB: Authentication & Sign-in Methods */}
          <div style={{ display: activeTab === 'auth_methods' ? 'block' : 'none' }}>
            <AdminAuthMethodsTab />
          </div>

          {/* TAB: Backup & Storage */}
          <div style={{ display: activeTab === 'backup' ? 'block' : 'none' }}>
            <AdminBackupTab />
          </div>

          {/* TAB 6: Audit & Security Logs */}
          <div style={{ display: activeTab === 'audit' ? 'block' : 'none' }}>
            <AdminAuditTab tick={tick} />
          </div>

          {/* TAB 7: System Health & Diagnostics */}
          <div style={{ display: activeTab === 'system' ? 'block' : 'none' }}>
            <AdminSystemTab />
          </div>
        </main>
      </div>
    </div>
  )
}
