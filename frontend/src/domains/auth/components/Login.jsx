import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { webauthnOK, passkeyLogin, passkeyRegister, passkeyError, bio } from '@shared/api/api.js'
import { hasData } from '@store/core/useStore.js'
import { t, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { checkName, fieldError, isPhone, normalizePhone } from '@shared/lib/validation/fields.js'
import { DEMO, REPO } from '@app/lib/demo.js'
import { guestAllowed } from '@app/lib/guest.js'
import { useState, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import { Button, Segmented } from '@shared/ui/controls.jsx'
import BioPodLogo from '@shared/ui/BioPodLogo.jsx'
import BrandLoadingScreen from '@shared/ui/BrandLoadingScreen.jsx'
import { askAddDeviceData } from '@app/sheets.jsx'
import { passwordOn, PasswordRegisterForm, openPasswordSignIn } from './PasswordAuth.jsx'
import { ConnectSheet } from './MobileOnboarding.jsx'
import { markAppIntroPending, markFirstLoginOnboardingIfNeeded } from '../lib/first-run.js'
import { isLocalhost, loginAsLocalAdmin } from '@app/lib/dev-auth.js'
import { getSavedReferralCode, saveReferralCode } from '@domains/referral/lib/referral-model.js'
import { MOBILE, SERVER_URL, isAndroid } from '@app/lib/mobile.js'

function RegisterSheet({ close, autoPasskey = false }) {
  const isFa = baseLang(getLang()) === 'fa'
  const { setUser, pushState, pullState, loadConfig } = useStore()
  const config = useStore(s => s.config)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [code, setCode] = useState('')
  const [refCode, setRefCode] = useState(() => getSavedReferralCode())
  const inviteOnly = !!config?.invite_only
  // A password is offered only where the instance allows it (#118), and is the only choice in a
  // browser that cannot make a passkey. Where both work, the passkey stays the first one.
  const pwOn = passwordOn(config)
  const fixedMobile = MOBILE && !!SERVER_URL
  const [how, setHow] = useState(webauthnOK() ? 'passkey' : 'password')
  const ref = useRef(null)
  useEffect(() => { setTimeout(() => ref.current?.focus(), 250) }, [])
  // Boot already fetched this; retry here only if that attempt failed, so the invite field still
  // appears on an instance whose config arrived late rather than never.
  useEffect(() => { loadConfig() }, [loadConfig])
  const go = async () => {
    const n = name.trim()
    const bad = checkName(n)
    if (bad) { useUI.getState().toast(fieldError(bad)); return }
    const cleanPhone = normalizePhone(phone)
    if (!cleanPhone) { useUI.getState().toast(isFa ? 'وارد کردن شماره موبایل الزامی است' : t('Phone number is required')); return }
    if (!isPhone(cleanPhone)) {
      useUI.getState().toast(isFa ? 'شماره موبایل معتبر نیست (مثال: ۰۹۱۲۳۴۵۶۷۸۹)' : t('That is not a valid phone number.'))
      return
    }
    if (inviteOnly && !code.trim()) { useUI.getState().toast(t('An invite code is required')); return }
    try {
      const u = await passkeyRegister(n, code.trim(), cleanPhone, refCode.trim().toUpperCase())
      markAppIntroPending(u.id)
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
    <div style={{ height: 10 }} />
    <input className="input" placeholder={isFa ? 'کد معرف (اختیاری)' : t('Referral code (optional)')} maxLength={30}
      value={refCode} onChange={e => { const v = e.target.value.toUpperCase(); setRefCode(v); saveReferralCode(v) }}
      style={{ letterSpacing: '.08em', fontWeight: 600, textAlign: 'center' }} />
    <div className="text-[11.5px] text-amber-600 dark:text-amber-400 font-medium" style={{ marginTop: 4 }}>
      {isFa ? '🎁 با ثبت کد معرف، ۲۰٪ تخفیف روی اولین خرید اشتراک برای شما محاسبه می‌شود.' : t('Get 20% discount on your first subscription purchase with a referral code.')}
    </div>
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
  const fixedMobile = MOBILE && !!SERVER_URL
  const canGuest = guestAllowed(config)
  const pwOn = passwordOn(config)
  const [isLoggingIn, setIsLoggingIn] = useState(false)
  const [showPairing, setShowPairing] = useState(false)
  useEffect(() => {
    if (fixedMobile) isAndroid().then(setShowPairing)
  }, [fixedMobile])

  const register = () => {
    if (fixedMobile) {
      useUI.getState().toast(isFa
        ? 'برای ساخت حساب، فعلاً از نسخهٔ وب استفاده کنید؛ ورود با حساب موجود داخل همین اپ انجام می‌شود.'
        : 'New account creation is not available in this app yet. Sign in here with an existing account.')
      return
    }
    useUI.getState().openSheet(close => <RegisterSheet close={close} />)
  }
  const signIn = async () => {
    // A native WebView cannot perform the server's WebAuthn ceremony on its own origin.
    // Keep the user in the app and use the direct server password flow instead.
    if (fixedMobile) {
      openPasswordSignIn()
      return
    }
    setIsLoggingIn(true)
    try {
      const u = await passkeyLogin()
      setUser(u, { adopt: true })
      await adoptProfile(askAddDeviceData)
      markFirstLoginOnboardingIfNeeded(u.id, useStore.getState().S)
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

      {fixedMobile || webauthnOK() ? <>
        {/* 1. Hero Biometric Passkey Action (Item #2) */}
        <div className="relative group">
          <div className="absolute -inset-0.5 rounded-2xl bg-gradient-to-r from-blue-600 via-sky-500 to-blue-600 opacity-25 group-hover:opacity-45 blur-xs transition-opacity duration-300 pointer-events-none" />
          <Button
            variant="primary"
            icon={fixedMobile ? 'key' : 'fingerprint'}
            onClick={signIn}
            className="!relative !w-full !h-13.5 !py-3.5 !px-5 !rounded-2xl !text-[15px] !font-black !shadow-md shadow-blue-500/25 active:scale-[0.985] transition-all bg-gradient-to-r from-blue-600 via-sky-500 to-blue-600 hover:brightness-105 text-white flex items-center justify-center gap-2.5"
          >
            {fixedMobile ? t('Sign in with password') : t('Sign in with passkey')}
          </Button>
        </div>

        <div className="flex items-center justify-center gap-1.5 text-[11px] text-[var(--label-3)] font-semibold mt-2.5 select-none">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <span>{fixedMobile
            ? (isFa ? 'با کلید عبور در مرورگر وارد شو، سپس کد اتصال را از تنظیمات حساب بگیر.' : t('Sign in with your BioPad account; your data syncs directly from the server.'))
            : (isFa ? 'ورود فوق‌العاده سریع با حسگر بیومتریک یا FaceID' : t('Fast biometric entry with Touch ID / Face ID'))}</span>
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
          {!fixedMobile && <Button
            icon="plusCircle"
            onClick={register}
            className="!h-11 !rounded-xl !text-xs !font-bold !bg-[var(--surface-2)] hover:!bg-[var(--surface-3)] !border !border-black/5 dark:!border-white/5 !text-[var(--label)] shadow-2xs active:scale-[0.98] transition-all flex items-center justify-center gap-1.5"
          >
            {t('Create new profile')}
          </Button>}
        </div>

        {showPairing && !fixedMobile && (
          <div className="flex justify-center mt-3">
            <Button
              variant="ghost"
              className="dim !text-xs !h-9 !py-1 !text-[var(--label-2)] hover:!text-[var(--label)]"
              icon="qr"
              onClick={() => useUI.getState().openSheet(close => <ConnectSheet close={close} initialUrl={SERVER_URL} />)}
            >
              {isFa ? 'ورود با کد اتصال' : t('Sign in with a pairing code')}
            </Button>
          </div>
        )}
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
        </div>
      </> : <div className="card small muted" style={{ textAlign: 'start' }}>
        {canGuest
          ? t("This browser doesn't do passkeys, but you can still use openGym locally on this device.")
          : t("This browser doesn't support passkeys, and this instance requires an account. Try a browser or device with passkey support.")}
      </div>}

      <div className="dim small" style={{ marginTop: 22, lineHeight: 1.5 }}>
        {pwOn ? t('Passkeys use {0}. A password works too, where passkeys do not.', bio()) : t('Passkeys use {0}. No passwords to remember.', bio())}
        <br />
        {t('Each profile keeps its own plan, workouts & body weight.')}
      </div>

      {/* Developer Localhost Admin Fast Login (Dev / Localhost only) */}
      {!fixedMobile && isLocalhost() && (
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
