import React, { useState, useEffect, useRef, useSyncExternalStore } from 'react'
import { Section, Row, Button, TextField } from '@shared/ui/controls.jsx'
import { t } from '@shared/lib/i18n/i18n.js'
import { DEMO, REPO } from '@app/lib/demo.js'
import { MOBILE } from '@app/lib/mobile.js'
import { useStore, hasData } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { copyText } from '@app/lib/clipboard.js'
import { api, webauthnOK, passkeyRegister, passkeyError } from '@shared/api/api.js'
import { ServerSyncSection, KeptChangesRows, passkeySignIn, showsConnection, showsLocalLine } from '@domains/sync/index.js'
import { PasswordRow, openPasswordSignIn, openPasswordRegister, PasskeysRow, DeviceLinkRow, openDeviceLinkRedeem } from '@domains/auth/index.js'
import { isLocalhost, loginAsLocalAdmin } from '@app/lib/dev-auth.js'
import { DEFAULT_AVATAR_ID, profileOf, withProfileUpdated } from '@shared/lib/profile/profile-model.js'
import { syncProfileFields } from '@shared/lib/profile/profile-sync.js'
import ProfileSettingsHub from '../components/ProfileSettingsHub.jsx'
import SettingsIllustration, { SettingsIllustratedRow } from '../components/SettingsIllustration.jsx'
import AccountInfoSheet from '../components/AccountInfoSheet.jsx'
import { HealthConnectModalSheet } from '@domains/health/index.js'
import { AvatarPickerSheet } from '@domains/companion/index.js'
import { subscribeMediaStatus, getMediaStatus, pendingRefCount } from '@domains/media/lib/media-owed.js'
import { syncMedia } from '@domains/media/lib/media-sync.js'
import { fmtMB, MB } from '@domains/media/lib/media-limits.js'
import { isCoachUser } from '@domains/coaching/lib/trainer/trainer.js'

export function MediaRow() {
  const S = useStore(s => s.S)
  const user = useStore(s => s.user)
  const config = useStore(s => s.config)
  const status = useSyncExternalStore(subscribeMediaStatus, getMediaStatus)
  const remote = !!user && (config == null || !!config.media)
  useEffect(() => { if (remote) syncMedia() }, [remote])
  const pending = remote ? pendingRefCount(S) : 0
  const u = status.usage
  const usage = remote && u && u.quotaBytes > 0
    ? t('{0} of {1} MB used on your server', fmtMB((u.bytes || 0) / MB), fmtMB(Math.round(u.quotaBytes / MB)))
    : null
  const sub = remote
    ? [usage, pending ? t('{0} waiting to upload', pending) : null].filter(Boolean).join(' · ') || undefined
    : t('Kept on this device only. Export with photos & videos keeps a copy.')
  return <Row className="sp-root-row" iconNode={<SettingsIllustration name="camera" />} title={t('Photos & videos')} subtitle={sub}
    onClick={remote ? () => syncMedia({ force: true, retryRejected: true }) : undefined} />
}

export function AccountIdRow({ id }) {
  const toast = useUI(s => s.toast)
  if (!id) return null
  const copy = async () => { if (await copyText(id)) toast(t('Account ID copied')) }
  return <SettingsIllustratedRow illustration="account-id" accessory="none" title={t('Account ID')} subtitle={<span className="acct-id">{id}</span>} onClick={copy} />
}

export function PairSheet({ close }) {
  const [code, setCode] = useState(null)
  const [err, setErr] = useState(null)
  useEffect(() => { api('/api/pair/create', { method: 'POST', body: '{}' }).then(r => setCode(r.code)).catch(e => setErr(e.message || t('Could not generate a code'))) }, [])
  return <>
    <h3>{t('Pair the mobile app')}</h3>
    <div className="muted small" style={{ marginBottom: 14 }}>
      {t('On the openGym app, choose “Connect to my server”, then enter this address and the code below. It expires in 5 minutes.')}
    </div>
    {err ? <div className="dim small">{err}</div> : (
      <div className="card" style={{ textAlign: 'center', fontSize: 30, fontWeight: 700, letterSpacing: '.16em', padding: '18px 0' }}>
        {code || '········'}
      </div>
    )}
    <div style={{ height: 12 }} />
    <Button onClick={close}>{t('Done')}</Button>
  </>
}

export function RegisterInline({ close, setUser, pushState, pullState, toast }) {
  const nameRef = useRef(null)
  const [code, setCode] = useState('')
  const [inviteOnly, setInviteOnly] = useState(false)
  useEffect(() => { api('/api/config').then(c => setInviteOnly(!!c.invite_only)).catch(() => {}) }, [])
  const go = async () => {
    const n = (nameRef.current.value || '').trim()
    if (!n) { toast(t('Enter a name')); return }
    if (inviteOnly && !code.trim()) { toast(t('An invite code is required')); return }
    try {
      const u = await passkeyRegister(n, code.trim()); setUser(u); close()
      if (hasData(useStore.getState().S)) { await pushState(); toast(t('Profile created, and your data moved into it')) }
      else { await pullState(); toast(t('Welcome, {0}', u.name)) }
    } catch (e) { if (e.name !== 'NotAllowedError' && e.name !== 'AbortError') toast(passkeyError(e, t('Registration failed'))) }
  }
  return <>
    <h3>{t('Create your profile')}</h3>
    <div className="muted small" style={{ marginBottom: 14 }}>{t('Pick a name, then confirm with your device.')}</div>
    <TextField ref={nameRef} placeholder={t('Your name')} maxLength={40} />
    {inviteOnly && <>
      <div style={{ height: 10 }} />
      <input className="input" placeholder={t('Invite code')} maxLength={40} value={code}
        onChange={e => setCode(e.target.value.toUpperCase())} style={{ letterSpacing: '.14em', fontWeight: 600, textAlign: 'center' }} />
      <div className="dim small" style={{ marginTop: 6 }}>{t('This app is invite-only. Enter the code you were given.')}</div>
    </>}
    <div style={{ height: 12 }} /><Button variant="primary" onClick={go}>{t('Create passkey')}</Button>
  </>
}

export function SettingsAccountPage({
  S,
  update,
  user,
  passkeys,
  pwOn,
  credsV,
  credsChanged,
  disconnect,
  signOutHere,
  signOutEverywhere,
  openComprehensiveAnalysisSheet,
  openDedicatedCoachSheet,
  connectServer,
  resetDemo,
  lang,
  nav,
  toast,
}) {
  const setUser = useStore(s => s.setUser)
  const pushState = useStore(s => s.pushState)
  const pullState = useStore(s => s.pullState)
  const p = profileOf(S, user)

  const openAccountSheet = () => {
    useUI.getState().openSheet(close => (
      <AccountInfoSheet S={S} update={update} toast={toast} close={close} isFa={lang === 'fa'} />
    ))
  }
  const openHealthSheet = () => {
    useUI.getState().openSheet(close => (
      <HealthConnectModalSheet S={S} update={update} toast={toast} close={close} />
    ))
  }
  const openAvatarPicker = () => {
    useUI.getState().openSheet(close => (
      <AvatarPickerSheet
        selectedId={p.avatarId || DEFAULT_AVATAR_ID}
        currentPhoto={p.photoUrl}
        isFa={lang === 'fa'}
        onSelect={avatarId => {
          syncProfileFields({ avatarId, photoUrl: '' }, update)
          toast(lang === 'fa' ? 'آواتار ورزشی انتخاب شد' : 'Character avatar selected')
        }}
        onSelectPhoto={photoUrl => {
          syncProfileFields({ photoUrl }, update)
          toast(lang === 'fa' ? 'تصویر شخصی ذخیره شد' : 'Custom photo saved')
        }}
        onRemovePhoto={() => {
          syncProfileFields({ photoUrl: '' }, update)
          toast(lang === 'fa' ? 'تصویر شخصی حذف شد' : 'Custom photo removed')
        }}
        close={close}
      />
    ), { kind: 'viewer' })
  }

  const registerHere = () => useUI.getState().openSheet(close => (
    <RegisterInline close={close} setUser={setUser} pushState={pushState} pullState={pullState} toast={toast} />
  ))

  return <div className="settings-root">
    <ProfileSettingsHub
      openComprehensiveAnalysisSheet={openComprehensiveAnalysisSheet}
      openAvatarPicker={openAvatarPicker}
      openAccountSheet={openAccountSheet}
      openDedicatedCoachSheet={openDedicatedCoachSheet}
      openHealthSheet={openHealthSheet}
      nav={nav}
    />

    {user && isCoachUser(user, S) && <Section title={lang === 'fa' ? 'پنل مربی' : 'Coach panel'}>
      <SettingsIllustratedRow illustration="whistle" title={lang === 'fa' ? 'مدیریت هنرجویان' : 'Manage trainees'}
        subtitle={lang === 'fa' ? 'برنامه‌ها، پیگیری‌ها و درخواست‌های هنرجویان' : 'Plans, check-ins and trainee requests'}
        onClick={() => nav('/coach/trainees')} />
    </Section>}

    {user && !DEMO && <ServerSyncSection>
      {MOBILE && <>
        {user.admin && <SettingsIllustratedRow illustration="admin" title={t('Admin dashboard')} onClick={() => nav('/admin')} />}
        <AccountIdRow id={user.id} />
        <SettingsIllustratedRow illustration="sign-out" accessory="none" title={t('Disconnect')} danger onClick={disconnect} />
      </>}
    </ServerSyncSection>}

    {!(MOBILE && user) && <Section title={MOBILE ? t('Your data') : DEMO ? t('Demo') : t('Account')}>
      {MOBILE ? <>
        <Row className="sp-root-row" icon="lock" title={t('All data stays on this phone')} subtitle={t('No account, no cloud. Back it up anytime in Data & backup.')} />
        <SettingsIllustratedRow illustration="cloud-sync" title={t('Connect to my server')} subtitle={t('Sync this device to your own self-hosted openGym instead.')}
          onClick={connectServer} />
        <KeptChangesRows />
      </> : DEMO ? <>
        <Row className="sp-root-row" icon="info" title={t('You’re in the demo')} subtitle={t('Example data, stored only in this browser. Go wild and change anything you like.')} />
        <Row icon="reset" title={t('Reset demo data')} accessory="chevron" className="sp-root-row"
          onClick={() => confirmSheet({ title: t('Reset demo data?'), message: t('Puts the example plan, workouts and weigh-ins back the way they started.'), confirmText: t('Reset'), onConfirm: () => { resetDemo(); nav('/home'); toast(t('Demo data reset')) } })} />
        <Row icon="rocket" title={t('Self-host openGym')} subtitle={t('Passkey sign-in, sync across your devices, your own data.')} accessory="chevron" className="sp-root-row"
          onClick={() => window.open(REPO, '_blank', 'noopener')} />
      </> : user ? <>
        {user.admin && <SettingsIllustratedRow illustration="admin" title={t('Admin dashboard')} onClick={() => nav('/admin')} />}
        <PasskeysRow state={passkeys.st} changed={credsChanged} iconNode={<SettingsIllustration name="fingerprint" />} />
        <DeviceLinkRow state={passkeys.st} iconNode={<SettingsIllustration name="devices" />} />
        <SettingsIllustratedRow illustration="pair-app" title={t('Pair the mobile app')} subtitle={t('Connect the openGym app on your phone to this account.')}
          onClick={() => useUI.getState().openSheet(close => <PairSheet close={close} />)} />
        {pwOn && <PasswordRow version={credsV} iconNode={<SettingsIllustration name="password" />} />}
        <SettingsIllustratedRow illustration="sign-out" accessory="none" title={t('Sign out')} danger onClick={signOutHere} />
        <SettingsIllustratedRow illustration="sign-out-all" accessory="none" title={t('Sign out everywhere')} subtitle={t('Ends this profile’s sessions on all your devices.')} danger onClick={signOutEverywhere} />
        <AccountIdRow id={user.id} />
      </> : <>
        {isLocalhost() && (
          <Row
            icon="bolt"
           
            title="ورود سریع به حساب مدیر لوکال‌هاست"
            subtitle="فعال‌سازی آنی اکانت شایان (مدیر) بدون پسکی و بدون پسورد"
            accessory="chevron"
            onClick={() => loginAsLocalAdmin()}
          />
        )}
        {webauthnOK() ? <>
          <Row icon="plusCircle" title={t('Create passkey profile')} subtitle={t('Keeps your data safe and separate per person.')} accessory="chevron" className="sp-root-row" onClick={registerHere} />
          <Row icon="fingerprint" title={t('Sign in with passkey')} accessory="chevron" className="sp-root-row" onClick={passkeySignIn} />
          {pwOn && <Row icon="plusCircle" title={t('Create profile with a password')} accessory="chevron" className="sp-root-row" onClick={openPasswordRegister} />}
          {pwOn && <Row icon="key" title={t('Sign in with password')} accessory="chevron" className="sp-root-row" onClick={() => openPasswordSignIn()} />}
          <Row icon="qr" title={t('Use a code from your other device')} accessory="chevron" className="sp-root-row" onClick={openDeviceLinkRedeem} />
          <KeptChangesRows />
        </> : pwOn ? <>
          <Row icon="plusCircle" title={t('Create new profile')} subtitle={t('Keeps your data safe and separate per person.')} accessory="chevron" className="sp-root-row" onClick={openPasswordRegister} />
          <Row icon="key" title={t('Sign in with password')} accessory="chevron" className="sp-root-row" onClick={() => openPasswordSignIn()} />
          <KeptChangesRows />
        </> : <>
          <Row className="sp-root-row" icon="lock" title={t('Passkeys not supported in this browser.')} />
          <KeptChangesRows />
        </>}
      </>}
    </Section>}

    {!user && !DEMO && !MOBILE && !(showsConnection(S) && showsLocalLine(S)) && <p className="sect-f" style={{ marginTop: -18, marginBottom: 22 }}>{t('Guest mode: your data lives only in this browser.')}</p>}
  </div>
}
