import { useStore } from '../../store/core/useStore.js'
import { useUI } from '../../store/ui/useUI.js'
import { webauthnOK, passkeyLogin, passkeyRegister, passkeyError, bio } from '../../lib/api/api.js'
import { hasData } from '../../store/core/useStore.js'
import { t, baseLang, getLang } from '../../lib/i18n/i18n.js'
import { DEMO, REPO } from '../../lib/app/demo.js'
import { guestAllowed } from '../../lib/app/guest.js'
import { useState, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import Icon from '../../components/ui/Icon.jsx'
import { Button, Segmented } from '../../components/ui/controls.jsx'
import BioPodLogo from '../../components/ui/BioPodLogo.jsx'
import BrandLoadingScreen from '../../components/ui/BrandLoadingScreen.jsx'
import { askAddDeviceData } from '../../sheets.jsx'
import { passwordOn, PasswordRegisterForm, openPasswordSignIn } from '../../components/auth/PasswordAuth.jsx'
import { openDeviceLinkRedeem } from '../../components/auth/Passkeys.jsx'
import { isLocalhost, loginAsLocalAdmin } from '../../lib/app/dev-auth.js'

function RegisterSheet({ close, autoPasskey = false }) {
  const isFa = baseLang(getLang()) === 'fa'
  const { setUser, pushState, pullState, loadConfig } = useStore()
  const config = useStore(s => s.config)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [code, setCode] = useState('')
  const inviteOnly = !!config?.invite_only
  // A password is offered only where the instance allows it (#118), and is the only choice in a
  // browser that cannot make a passkey. Where both work, the passkey stays the first one.
  const pwOn = passwordOn(config)
  const [how, setHow] = useState(pwOn ? 'password' : (webauthnOK() ? 'passkey' : 'password'))
  const ref = useRef(null)
  useEffect(() => { setTimeout(() => ref.current?.focus(), 250) }, [])
  // Boot already fetched this; retry here only if that attempt failed, so the invite field still
  // appears on an instance whose config arrived late rather than never.
  useEffect(() => { loadConfig() }, [loadConfig])
  const go = async () => {
    const n = name.trim()
    const p = phone.trim()
    if (!n) { useUI.getState().toast(isFa ? 'نام کاربری را وارد کنید' : t('Enter a name')); return }
    if (!p) { useUI.getState().toast(isFa ? 'وارد کردن شماره موبایل الزامی است' : t('Phone number is required')); return }
    const cleanPhone = p.replace(/[\s\-()]/g, '').replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
    if (!/^(09\d{9}|\+?989\d{9}|00989\d{9}|\+?\d{10,15})$/.test(cleanPhone)) {
      useUI.getState().toast(isFa ? 'شماره موبایل معتبر نیست (مثال: ۰۹۱۲۳۴۵۶۷۸۹)' : t('That is not a valid phone number.'))
      return
    }
    if (inviteOnly && !code.trim()) { useUI.getState().toast(t('An invite code is required')); return }
    try {
      const u = await passkeyRegister(n, code.trim(), cleanPhone)
      setUser(u); close()
      if (hasData(useStore.getState().S)) { await pushState(); useUI.getState().toast(t('Profile created, and this device’s data moved into it')) }
      else { await pullState(); useUI.getState().toast(t('Welcome, {0}', u.name)) }
    } catch (e) { if (e.name !== 'NotAllowedError' && e.name !== 'AbortError') useUI.getState().toast(passkeyError(e, t('Registration failed'))) }
  }
  const choose = pwOn && webauthnOK() && <>
    <Segmented options={[{ value: 'password', label: t('Password'), icon: 'key' }, { value: 'passkey', label: t('Passkey'), icon: 'fingerprint' }]}
      value={how} onChange={setHow} />
    <div style={{ height: 12 }} />
  </>
  if (pwOn && how === 'password') return <>
    <h3>{t('Create your profile')}</h3>
    {choose}
    {autoPasskey && (
      <div className="p-3 mb-3 rounded-2xl bg-amber-500/10 border border-amber-500/25 text-amber-700 dark:text-amber-400 text-xs font-semibold leading-relaxed flex items-center gap-2">
        <Icon name="info" style={{ fontSize: 16 }} className="shrink-0 text-amber-500" />
        <span>{isFa ? 'کلید عبوری روی این دستگاه یافت نشد. لطفاً اطلاعات حساب کاربری خود را وارد کنید:' : t('No passkey found on this device. Please create an account to get started:')}</span>
      </div>
    )}
    <div className="muted small" style={{ marginBottom: 14 }}>{isFa ? 'نام کاربری، شماره موبایل و رمز عبور خود را تعیین کنید:' : t('Pick a name and a password. You sign in with both.')}</div>
    <PasswordRegisterForm close={close} inviteOnly={inviteOnly} name={name} setName={setName} code={code} setCode={setCode} />
  </>
  return <>
    <h3>{t('Create your profile')}</h3>
    {choose}
    {autoPasskey && (
      <div className="p-3 mb-3 rounded-2xl bg-sky-500/10 border border-sky-500/25 text-sky-600 dark:text-sky-400 text-xs font-semibold leading-relaxed flex items-center gap-2">
        <Icon name="info" style={{ fontSize: 16 }} className="shrink-0 text-sky-500" />
        <span>{isFa ? 'کلید عبوری روی این دستگاه یافت نشد. با تعیین نام کاربری، کلید خود را بسازید تا ثبت‌نام و ورود انجام شود:' : 'No passkey found on this device. Enter a name to create your passkey and sign in:'}</span>
      </div>
    )}
    <div className="muted small" style={{ marginBottom: 14 }}>{t('Pick a name, then confirm with {0}. The passkey lives on your device, so no password needed.', bio())}</div>
    <input ref={ref} className="input" placeholder={isFa ? 'نام کاربری (حداقل ۳ حرف)' : t('Your name')} maxLength={40} value={name} onChange={e => setName(e.target.value)} />
    <div style={{ height: 10 }} />
    <input className="input" type="tel" placeholder={isFa ? 'شماره موبایل (اجباری)' : t('Phone number')}
      maxLength={20} value={phone} onChange={e => setPhone(e.target.value)} dir="ltr" style={{ textAlign: isFa ? 'right' : 'left' }} />
    {inviteOnly && <>
      <div style={{ height: 10 }} />
      <input className="input" placeholder={t('Invite code')} maxLength={40} value={code}
        onChange={e => setCode(e.target.value.toUpperCase())} style={{ letterSpacing: '.14em', fontWeight: 600, textAlign: 'center' }} />
      <div className="dim small" style={{ marginTop: 6 }}>{t('This app is invite-only. Enter the code you were given.')}</div>
    </>}
    <div style={{ height: 12 }} />
    <Button variant="primary" onClick={go}>{isFa ? 'ساخت کلید عبور و ورود' : t('Create passkey')}</Button>
    {isLocalhost() && (
      <div className="mt-3.5 pt-2.5 flex justify-center border-t border-[var(--separator)]/40">
        <div
          role="button"
          tabIndex={0}
          onClick={() => loginAsLocalAdmin(close)}
          onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); loginAsLocalAdmin(close) } }}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--surface-2)]/80 hover:bg-[var(--surface-3)] border border-black/5 dark:border-white/5 text-[10.5px] font-semibold text-[var(--label-3)] hover:text-sky-500 cursor-pointer transition-all select-none"
        >
          <Icon name="bolt" style={{ fontSize: 11 }} className="text-sky-500" />
          <span>{isFa ? 'ورود مستقیم مدیر (لوکال)' : 'Local Admin'}</span>
        </div>
      </div>
    )}
  </>
}

export default function Login() {
  const isFa = baseLang(getLang()) === 'fa'
  const { setUser, adoptProfile, setGuest } = useStore()
  const config = useStore(s => s.config)
  const canGuest = guestAllowed(config)
  const pwOn = passwordOn(config)
  const [isLoggingIn, setIsLoggingIn] = useState(false)

  const register = () => useUI.getState().openSheet(close => <RegisterSheet close={close} />)
  const signIn = async () => {
    setIsLoggingIn(true)
    try {
      const u = await passkeyLogin()
      setUser(u, { adopt: true })
      await adoptProfile(askAddDeviceData)
      useUI.getState().toast(t('Welcome back, {0}', u.name))
    } catch (e) {
      if (e?.status === 403 && (e?.data?.code === 'account_disabled' || e?.data?.banned)) {
        useStore.getState().setBanInfo({
          isBanned: true,
          reason: e.data.reason || '',
          banDate: e.data.banDate,
          bannedBy: e.data.bannedBy,
          userName: e.data.userName || 'کاربر'
        })
        return
      }
      const isNotRegistered = e?.data?.code === 'unknown-credential' || e.name === 'NotAllowedError' || e.name === 'NotFoundError'
      if (isNotRegistered) {
        useUI.getState().toast(isFa ? 'کلید عبوری یافت نشد. لطفاً حساب کاربری ایجاد کنید.' : t('No passkey found. Create an account.'))
        useUI.getState().openSheet(close => <RegisterSheet close={close} autoPasskey={true} />)
      } else if (e.name !== 'AbortError') {
        useUI.getState().toast(passkeyError(e, t('Sign-in failed')))
      }
    } finally {
      setIsLoggingIn(false)
    }
  }

  if (isLoggingIn) {
    return <BrandLoadingScreen message="در حال تأیید هویت و بارگذاری حساب..." />
  }
  const head = <>
    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 16 }}>
      <BioPodLogo size={76} interactive={true} />
    </div>
    <motion.h1
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.15, duration: 0.4 }}
      style={{ fontSize: 32, fontWeight: 700, letterSpacing: '-.028em', margin: '4px 0 4px' }}
    >
      بیو پاد · BioPad
    </motion.h1>
  </>
  const wrap = { display: 'flex', flexDirection: 'column', justifyContent: 'center', minHeight: '78vh', textAlign: 'center' }

  // Demo build: no backend to sign in against — the only way in is the local guest profile.
  if (DEMO) return (
    <div className="narrow" style={wrap}>
      {head}
      <div className="muted" style={{ marginBottom: 30 }}>{t('Live demo. Everything stays in this browser.')}</div>
      <Button variant="primary" icon="play" onClick={() => setGuest(true)}>{t('Start the demo')}</Button>
      <div className="card small muted" style={{ textAlign: 'start', marginTop: 16 }}>
        {t('This demo runs entirely in your browser on example data. Nothing is sent anywhere. Passkey sign-in and sync across your devices come with the openGym server, which you get by self-hosting it.')}
      </div>
      <div className="dim small" style={{ marginTop: 22, lineHeight: 1.6 }}>
        <a href={REPO} target="_blank" rel="noopener">{t('Self-host it in a minute →')}</a>
      </div>
    </div>
  )

  return (
    <div className="narrow" style={wrap}>
      {head}
      <div className="muted" style={{ marginBottom: 28 }}>{t('Your workouts. Your weights. Your profile.')}</div>

      {webauthnOK() ? <>
        {/* 1. Hero Biometric Passkey Action (Item #2) */}
        <div className="relative group">
          <div className="absolute -inset-0.5 rounded-2xl bg-gradient-to-r from-blue-600 via-sky-500 to-blue-600 opacity-25 group-hover:opacity-45 blur-xs transition-opacity duration-300 pointer-events-none" />
          <Button
            variant="primary"
            icon="fingerprint"
            onClick={signIn}
            className="!relative !w-full !h-13.5 !py-3.5 !px-5 !rounded-2xl !text-[15px] !font-black !shadow-md shadow-blue-500/25 active:scale-[0.985] transition-all bg-gradient-to-r from-blue-600 via-sky-500 to-blue-600 hover:brightness-105 text-white flex items-center justify-center gap-2.5"
          >
            {t('Sign in with passkey')}
          </Button>
        </div>

        {/* Biometric subtle assurance tag */}
        <div className="flex items-center justify-center gap-1.5 text-[11px] text-[var(--label-3)] font-semibold mt-2.5 select-none">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <span>{isFa ? 'ورود فوق‌العاده سریع با حسگر بیومتریک یا FaceID' : t('Fast biometric entry with Touch ID / Face ID')}</span>
        </div>

        {/* 2. Split Action Divider (Item #3) */}
        <div className="relative my-4 flex items-center justify-center">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-[var(--separator)] opacity-60" />
          </div>
          <span className="relative px-3 bg-[var(--surface-1)] text-[11px] font-bold text-[var(--label-3)] select-none">
            {isFa ? 'یا روش‌های دیگر' : t('or other methods')}
          </span>
        </div>

        {/* 3. Secondary Actions Grid */}
        <div className={pwOn ? 'grid grid-cols-2 gap-2.5' : 'flex flex-col'}>
          {pwOn && (
            <Button
              icon="key"
              onClick={() => openPasswordSignIn()}
              className="!h-11 !rounded-xl !text-xs !font-bold !bg-[var(--surface-2)] hover:!bg-[var(--surface-3)] !border !border-black/5 dark:!border-white/5 !text-[var(--label)] shadow-2xs active:scale-[0.98] transition-all flex items-center justify-center gap-1.5"
            >
              {t('Sign in with password')}
            </Button>
          )}
          <Button
            icon="plusCircle"
            onClick={register}
            className="!h-11 !rounded-xl !text-xs !font-bold !bg-[var(--surface-2)] hover:!bg-[var(--surface-3)] !border !border-black/5 dark:!border-white/5 !text-[var(--label)] shadow-2xs active:scale-[0.98] transition-all flex items-center justify-center gap-1.5"
          >
            {t('Create new profile')}
          </Button>
        </div>

        {/* 4. Footer Utility Links */}
        <div className="flex flex-col items-center gap-1 mt-3">
          <Button
            variant="ghost"
            className="dim !text-xs !h-9 !py-1 !text-[var(--label-2)] hover:!text-[var(--label)]"
            icon="qr"
            onClick={openDeviceLinkRedeem}
          >
            {t('Use a code from your other device')}
          </Button>
          {/* {canGuest && (
            <Button
              variant="ghost"
              className="dim !text-xs !h-8 !py-0.5 !text-[var(--label-3)] hover:!text-[var(--label)]"
              onClick={() => setGuest(true)}
            >
              {t('Continue without account')}
            </Button>
          )} */}
        </div>
      </> : pwOn ? <>
        {/* Plain http on a LAN address, or a browser without passkey support: the password is
            the way in, and the only way to create a profile from here. */}
        <div className="card small muted" style={{ textAlign: 'start', marginBottom: 14 }}>
          {t("This browser doesn't support passkeys. Sign in with your name and password instead.")}
        </div>
        <div className="flex flex-col gap-2.5">
          <Button
            variant="primary"
            icon="key"
            className="!h-12 !rounded-2xl !font-bold"
            onClick={() => openPasswordSignIn()}
          >
            {t('Sign in with password')}
          </Button>
          <Button
            icon="plusCircle"
            className="!h-11 !rounded-xl !font-bold"
            onClick={register}
          >
            {t('Create new profile')}
          </Button>
          {/* {canGuest && (
            <Button
              variant="ghost"
              className="dim !text-xs"
              onClick={() => setGuest(true)}
            >
              {t('Continue without account')}
            </Button>
          )} */}
        </div>
      </> : <div className="card small muted" style={{ textAlign: 'start' }}>
        {canGuest
          ? t("This browser doesn't do passkeys, but you can still use openGym locally on this device.")
          : t("This browser doesn't support passkeys, and this instance requires an account. Try a browser or device with passkey support.")}
        {/* {canGuest && (
          <Button
            variant="ghost"
            className="dim !text-xs mt-3"
            onClick={() => setGuest(true)}
          >
            {t('Continue without account')}
          </Button>
        )} */}
      </div>}

      <div className="dim small" style={{ marginTop: 22, lineHeight: 1.5 }}>
        {pwOn ? t('Passkeys use {0}. A password works too, where passkeys do not.', bio()) : t('Passkeys use {0}. No passwords to remember.', bio())}
        <br />
        {t('Each profile keeps its own plan, workouts & body weight.')}
      </div>

      {/* Developer Localhost Admin Fast Login (Dev / Localhost only) */}
      {isLocalhost() && (
        <div className="mt-6 pt-3 border-t border-[var(--separator)]/40">
          <div
            role="button"
            tabIndex={0}
            onClick={() => loginAsLocalAdmin()}
            onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); loginAsLocalAdmin() } }}
            className="p-3.5 rounded-2xl bg-gradient-to-r from-sky-500/15 via-blue-500/10 to-indigo-500/15 border border-sky-500/30 flex items-center justify-between gap-3 cursor-pointer hover:bg-sky-500/20 active:scale-[0.98] transition-all select-none text-start shadow-sm"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-[#0284C7] flex items-center justify-center text-white shrink-0 shadow-sm">
                <Icon name="bolt" style={{ fontSize: 16 }} />
              </div>
              <div className="min-w-0">
                <div className="text-[13px] font-black text-[#0284C7] dark:text-sky-400 leading-tight">
                  {isFa ? 'ورود سریع به حساب مدیر (لوکال‌هاست)' : 'Fast Localhost Admin Login'}
                </div>
                <div className="text-[11px] text-[var(--label-2)] mt-0.5 truncate font-medium">
                  {isFa ? 'اکانت شایان (مدیر) بدون نیاز به پسکی یا پسورد' : 'Shayan admin profile without passkey or password'}
                </div>
              </div>
            </div>
            <div className="px-2.5 py-1 rounded-lg bg-[#0284C7] text-white text-[11px] font-black shrink-0 flex items-center gap-1 shadow-sm">
              <span>{isFa ? 'ورود' : 'Login'}</span>
              <Icon name="chevronLeft" style={{ fontSize: 11 }} />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
