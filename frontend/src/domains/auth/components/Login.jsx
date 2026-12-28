import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { webauthnOK, passkeyLogin, passkeyRegister, passkeyError, describeNetworkError, bio } from '@shared/api/api.js'
import { hasData } from '@store/core/useStore.js'
import { t, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { checkName, fieldError, isPhone, normalizePhone, toLatinDigits } from '@shared/lib/validation/fields.js'
import { DEMO, REPO } from '@app/lib/demo.js'
import { guestAllowed } from '@app/lib/guest.js'
import { useState, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import { Button, Segmented } from '@shared/ui/controls.jsx'
import BioPodLogo from '@shared/ui/BioPodLogo.jsx'
import BrandLoadingScreen from '@shared/ui/BrandLoadingScreen.jsx'
import { askAddDeviceData } from '../sheets/device-data.jsx'
import { passwordOn, PasswordRegisterForm, openPasswordSignIn } from './PasswordAuth.jsx'
import { ConnectSheet } from './MobileOnboarding.jsx'
import { markAppIntroPending, markFirstLoginOnboardingIfNeeded } from '../lib/first-run.js'
import { isLocalhost, loginAsLocalAdmin } from '@app/lib/dev-auth.js'
import { MOBILE, SERVER_URL, isAndroid } from '@app/lib/mobile.js'

const fieldLabelClass = 'block text-start text-[12px] font-bold text-[var(--label-2)] mb-1.5'
const sanitizePhoneInput = raw => toLatinDigits(raw).replace(/(?!^\+)[^\d]/g, '')

function RegisterSheet({ close, autoPasskey = false }) {
  const isFa = baseLang(getLang()) === 'fa'
  const setUser = useStore(s => s.setUser)
  const pushState = useStore(s => s.pushState)
  const pullState = useStore(s => s.pullState)
  const loadConfig = useStore(s => s.loadConfig)
  const config = useStore(s => s.config)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState(null)
  const inviteOnly = !!config?.invite_only
  // A password is offered only where the instance allows it (#118), and is the only choice in a
  // browser that cannot make a passkey. Where both work, the passkey stays the first one.
  const pwOn = passwordOn(config)
  const [how, setHow] = useState(webauthnOK() ? 'passkey' : 'password')
  const ref = useRef(null)
  useEffect(() => {
    const timer = setTimeout(() => ref.current?.focus(), 250)
    return () => clearTimeout(timer)
  }, [])
  // Boot already fetched this; retry here only if that attempt failed, so the invite field still
  // appears on an instance whose config arrived late rather than never.
  useEffect(() => { loadConfig() }, [loadConfig])
  const go = async ev => {
    ev?.preventDefault?.()
    if (busy) return
    const n = name.trim()
    const bad = checkName(n)
    if (bad) { setErr(fieldError(bad)); return }
    const cleanPhone = normalizePhone(phone)
    if (!cleanPhone) { setErr(t("Phone number is required")); return }
    if (!isPhone(cleanPhone)) {
      setErr(t("That is not a valid phone number."))
      return
    }
    if (inviteOnly && !code.trim()) { setErr(t('An invite code is required')); return }
    setBusy(true); setErr(null)
    try {
      const u = await passkeyRegister(n, code.trim(), cleanPhone)
      markAppIntroPending(u.id)
      setUser(u); close()
      if (hasData(useStore.getState().S)) { await pushState(); useUI.getState().toast(t('Profile created, and this device’s data moved into it')) }
      else { await pullState(); useUI.getState().toast(t('Welcome, {0}', u.name)) }
    } catch (e) {
      if (e.name !== 'NotAllowedError' && e.name !== 'AbortError') setErr(passkeyError(e, t('Registration failed')))
    } finally {
      setBusy(false)
    }
  }
  const choose = pwOn && webauthnOK() && <>
    <Segmented options={[{ value: 'passkey', label: t('Passkey'), icon: 'fingerprint' }, { value: 'password', label: t('Password'), icon: 'key' }]}
      value={how} onChange={v => { setErr(null); setHow(v) }} />
    <div style={{ height: 14 }} />
  </>
  if (pwOn && how === 'password') return <>
    <h3>{t('Create your profile')}</h3>
    {choose}
    {autoPasskey && (
      <div className="p-3 mb-3 rounded-2xl bg-amber-500/10 border border-amber-500/25 text-amber-700 dark:text-amber-400 text-xs font-semibold leading-relaxed flex items-center gap-2 text-start">
        <Icon name="info" style={{ fontSize: 16 }} className="shrink-0 text-amber-500" />
        <span>{t("No passkey found on this device. Please create an account to get started:")}</span>
      </div>
    )}
    <div className="muted small text-start" style={{ marginBottom: 14 }}>{t("Pick a name and a password. You sign in with both.")}</div>
    <PasswordRegisterForm close={close} inviteOnly={inviteOnly} name={name} setName={setName} code={code} setCode={setCode} />
  </>
  return <>
    <h3>{t('Create your profile')}</h3>
    {choose}
    {autoPasskey && (
      <div className="p-3 mb-3 rounded-2xl bg-sky-500/10 border border-sky-500/25 text-sky-600 dark:text-sky-400 text-xs font-semibold leading-relaxed flex items-center gap-2 text-start">
        <Icon name="info" style={{ fontSize: 16 }} className="shrink-0 text-sky-500" />
        <span>{t("No passkey found on this device. Enter a name to create your passkey and sign in:")}</span>
      </div>
    )}
    <div className="muted small text-start" style={{ marginBottom: 14 }}>{t('Pick a name, then confirm with {0}. The passkey lives on your device, so no password needed.', bio())}</div>
    <form onSubmit={go} noValidate className="flex flex-col gap-3">
      <div>
        <label htmlFor="pk-reg-name" className={fieldLabelClass}>{t("Your name")}</label>
        <input id="pk-reg-name" ref={ref} className="input" autoComplete="name" placeholder={t("Your name")} maxLength={40}
          value={name} onChange={e => { setName(e.target.value); if (err) setErr(null) }} />
      </div>
      <div>
        <label htmlFor="pk-reg-phone" className={fieldLabelClass}>{t("Phone number")}</label>
        <input id="pk-reg-phone" className="input" type="tel" autoComplete="tel" inputMode="numeric"
          pattern={isFa ? '09[0-9]{9}' : '\\+?[0-9]{10,15}'}
          placeholder={isFa ? '09123456789' : t("Phone number")}
          maxLength={15} value={phone} onChange={e => { setPhone(sanitizePhoneInput(e.target.value)); if (err) setErr(null) }}
          dir="ltr" style={{ textAlign: isFa ? 'right' : 'left' }} />
      </div>
      {inviteOnly && <div>
        <label htmlFor="pk-reg-invite" className={fieldLabelClass}>{t('Invite code')}</label>
        <input id="pk-reg-invite" className="input" placeholder={t('Invite code')} maxLength={40} value={code}
          onChange={e => { setCode(e.target.value.toUpperCase()); if (err) setErr(null) }}
          style={{ letterSpacing: '.14em', fontWeight: 600, textAlign: 'center' }} />
        <div className="dim small text-start" style={{ marginTop: 5 }}>{t('This app is invite-only. Enter the code you were given.')}</div>
      </div>}
      {err && (
        <div className="small rounded-xl px-3 py-2.5 bg-red-500/10 border border-red-500/20 text-start font-semibold" role="alert" style={{ color: 'var(--red)' }}>
          <div>{err}</div>
          {pwOn && (
            <button
              type="button"
              onClick={() => { setErr(null); setHow('password') }}
              className="mt-2 inline-flex items-center gap-1.5 text-[12px] font-bold text-[var(--label)] underline underline-offset-4 cursor-pointer"
            >
              <Icon name="key" size={14} />
              <span>{isFa ? 'ثبت‌نام با رمز عبور به‌جای کلید عبور' : t('Create profile with password instead')}</span>
            </button>
          )}
        </div>
      )}
      <Button type="submit" variant="primary" disabled={busy} className="!min-h-[46px] !rounded-2xl !font-bold">
        {busy ? (isFa ? 'در حال ساخت کلید عبور…' : t('Creating passkey…')) : t("Create passkey")}
      </Button>
    </form>
  </>
}

export default function Login() {
  const isFa = baseLang(getLang()) === 'fa'
  const setUser = useStore(s => s.setUser)
  const adoptProfile = useStore(s => s.adoptProfile)
  const setGuest = useStore(s => s.setGuest)
  const loadConfig = useStore(s => s.loadConfig)
  const config = useStore(s => s.config)
  const fixedMobile = MOBILE && !!SERVER_URL
  const canGuest = guestAllowed(config)
  const pwOn = passwordOn(config)
  const [isLoggingIn, setIsLoggingIn] = useState(false)
  const [showPairing, setShowPairing] = useState(false)
  useEffect(() => {
    loadConfig?.()
  }, [loadConfig])
  useEffect(() => {
    if (fixedMobile) isAndroid().then(setShowPairing)
  }, [fixedMobile])

  const openDeviceLinkRedeem = async () => {
    try {
      const passkeys = await import('./Passkeys.jsx')
      passkeys.openDeviceLinkRedeem()
    } catch {
      useUI.getState().toast(t('Something went wrong'))
    }
  }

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
      const netMsg = describeNetworkError(e)
      if (netMsg) {
        useUI.getState().toast(netMsg)
        return
      }
      const isNotRegistered = e?.data?.code === 'unknown-credential' || e.name === 'NotAllowedError' || e.name === 'NotFoundError'
      if (isNotRegistered) {
        useUI.getState().toast(t("No passkey found. Create an account."))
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
      <BioPodLogo size={108} interactive={true} />
    </div>
    <motion.h1
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.12, duration: 0.35 }}
      style={{ fontSize: 30, fontWeight: 800, letterSpacing: isFa ? '0' : '-.028em', margin: '0 0 28px' }}
    >
      {isFa ? 'بیوپاد' : 'BioPad'}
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

      {fixedMobile || webauthnOK() ? <>
        {/* 1. Primary Sign-In + Secondary Password Sign-In */}
        <div className="flex flex-col gap-3">
          <Button
            variant="primary"
            icon={fixedMobile ? 'key' : 'fingerprint'}
            onClick={signIn}
            className="!w-full !min-h-[52px] !py-3.5 !px-5 !rounded-2xl !text-[15px] !font-extrabold !shadow-sm active:scale-[0.985] transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-blue)] flex items-center justify-center gap-2.5"
          >
            {fixedMobile ? t('Sign in with password') : t('Sign in with passkey')}
          </Button>

          {pwOn && !fixedMobile && (
            <Button
              variant="tinted"
              icon="key"
              onClick={() => openPasswordSignIn()}
              className="!min-h-[48px] !rounded-2xl !text-[14px] !font-bold !bg-[#E8ECF2] hover:!bg-[#DCE2EB] dark:!bg-white/10 dark:hover:!bg-white/15 !border-transparent !text-[var(--label)] active:scale-[0.985] transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-blue)]"
            >
              {t('Sign in with password')}
            </Button>
          )}
        </div>

        {/* 2. New Account Section at the bottom */}
        {!fixedMobile && <>
          <div className="my-6 flex items-center gap-3 select-none" aria-hidden="true">
            <div className="flex-1 h-px bg-black/8 dark:bg-white/10" />
            <span className="text-[12px] font-medium text-[var(--label-2)] shrink-0">
              {isFa ? 'حساب کاربری ندارید؟' : t('or other methods')}
            </span>
            <div className="flex-1 h-px bg-black/8 dark:bg-white/10" />
          </div>

          <Button
            variant="tinted"
            icon="plusCircle"
            onClick={register}
            className="!min-h-[48px] !rounded-2xl !text-[14px] !font-bold !bg-[#E8ECF2] hover:!bg-[#DCE2EB] dark:!bg-white/10 dark:hover:!bg-white/15 !border-transparent !text-[var(--label)] active:scale-[0.985] transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-blue)]"
          >
            {t('Create new profile')}
          </Button>
          <Button variant="ghost" icon="qr" onClick={openDeviceLinkRedeem}>
            {t('Use a code from your other device')}
          </Button>
        </>}

        {showPairing && !fixedMobile && (
          <div className="flex justify-center mt-3">
            <Button
              variant="ghost"
              className="dim !text-xs !min-h-[40px] !py-1.5 !text-[var(--label-2)] hover:!text-[var(--label)]"
              icon="qr"
              onClick={() => useUI.getState().openSheet(close => <ConnectSheet close={close} initialUrl={SERVER_URL} />)}
            >
              {t("Sign in with a pairing code")}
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
            className="!min-h-[48px] !rounded-2xl !font-bold"
            onClick={() => openPasswordSignIn()}
          >
            {t('Sign in with password')}
          </Button>
          <Button
            variant="tinted"
            icon="plusCircle"
            className="!min-h-[48px] !rounded-2xl !text-[14px] !font-bold !bg-[#E8ECF2] hover:!bg-[#DCE2EB] dark:!bg-white/10 dark:hover:!bg-white/15 !border-transparent !text-[var(--label)] active:scale-[0.985] transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-blue)]"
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

      {!isFa && (
        <div className="dim small" style={{ marginTop: 22, lineHeight: 1.65, textWrap: 'balance' }}>
          {pwOn ? t('Passkeys use {0}. A password works too, where passkeys do not.', bio()) : t('Passkeys use {0}. No passwords to remember.', bio())}
          <br />
          {t('Each profile keeps its own plan, workouts & body weight.')}
        </div>
      )}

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
                  {t("Fast Localhost Admin Login")}
                </div>
                <div className="text-[11px] text-[var(--label-2)] mt-0.5 truncate font-medium">
                  {t("Shayan admin profile without passkey or password")}
                </div>
              </div>
            </div>
            <div className="px-2.5 py-1 rounded-lg bg-[#0284C7] text-white text-[11px] font-black shrink-0 flex items-center gap-1 shadow-sm">
              <span>{t("Login")}</span>
              <Icon name="chevronLeft" style={{ fontSize: 11 }} />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
