import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams, useLocation, Navigate } from 'react-router-dom'
import { useStore, DEF } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { weekStartOf, MONDAY, SUNDAY, SATURDAY, fmtPlate } from '@shared/lib/i18n/format.js'
import { t, LANGS, baseLang, dateLocale } from '@shared/lib/i18n/i18n.js'
import { effectiveLang } from '@shared/lib/i18n/default-lang.js'
import { DEMO } from '@app/lib/demo.js'
import { MOBILE, isAndroid } from '@app/lib/mobile.js'
import { referencedFiles } from '@domains/media/lib/media-refs.js'
import { checkServerUpdate as checkForUpdate, downloadAndInstall } from '@app/lib/update.js'
import { REST_MAX, fmtRest } from '@domains/workout/lib/progression/duration.js'
import { confirmSheet } from '@app/sheets.jsx'
import PageHeader from '@shared/ui/PageHeader.jsx'
import { useBackupFolder } from '@domains/sync/components/BackupFolderRow.jsx'
import { leaveServer, useBackupExport } from '@domains/sync/index.js'
import { passwordOn } from '@domains/auth/components/PasswordAuth.jsx'
import { usePasskeys } from '@domains/auth/components/Passkeys.jsx'
import SubscriptionManagementView from '../subscription/SubscriptionManagementView.jsx'
import { PLAN_TIERS, getActivePlanTiers, effectiveSubscription } from '@domains/subscription/lib/subscription.js'
import ComprehensiveBodyAnalysisSheet from '@domains/weight/components/ComprehensiveBodyAnalysisSheet.jsx'
import HealthConnectModalSheet from '@domains/health/components/HealthConnectModalSheet.jsx'
import { wakeLockSupported } from '@app/lib/wakelock.js'
import { queueOf } from '@domains/sync/lib/queue.js'
import { scheduleModeOf, chooseFixedWeek, chooseRotation } from '@domains/workout/lib/rotation.js'
import { vibrateSupported } from '@app/lib/sound.js'
import { webauthnOK, IS_ANDROID } from '@shared/api/api.js'
import { pushSupported } from '@app/lib/push.js'

import { ConnectedGymsView } from '@domains/gym/index.js'
import { SettingsWidgetsPage } from '@domains/widgets/index.js'
import { SettingsRoot } from './SettingsRoot.jsx'

import {
  PAGES,
  pageVisible,
  NotificationsCard,
  SettingsWorkoutPage,
  SettingsAdvancedPage,
  SettingsAlertsPage,
  pickRestSound,
  RestSoundSheet,
  SettingsPlanPage,
  SettingsUnitsPage,
  SettingsDataPage,
  clearMediaAfterReset,
  SettingsAccountPage,
  SettingsAboutPage,
  SettingsLookPage,
  EquipmentCard,
  accentLabel,
  DownloadProgress,
} from '@domains/settings/index.js'

export { pickRestSound, RestSoundSheet, NotificationsCard }

const PAGE_HEADER_TONE = {
  'var(--green)': 'mint',
  'var(--pink)': 'pink',
  'var(--red)': 'rose',
  'var(--orange)': 'peach',
  'var(--teal)': 'cyan',
  'var(--indigo)': 'indigo',
  'var(--purple)': 'purple',
  'var(--blue)': 'blue',
  '#155dfc': 'blue',
  'var(--grey)': 'slate',
}

export function SettingsRoute() {
  const { page: paramPage } = useParams()
  const loc = useLocation()
  const pathPage = loc.pathname.replace(/^\/settings\/?/, '').split('/')[0] || null
  const page = paramPage || (pathPage && PAGES[pathPage] ? pathPage : null)
  const ctx = { user: useStore(s => s.user), mobile: MOBILE }
  if (page && (!PAGES[page] || !pageVisible(PAGES[page].parent || page, ctx))) return <Navigate to="/settings" replace />
  if (page === 'coach') return <Navigate to="/coach/setup" replace />
  if (page === 'marketplace' || page === 'addons') return <Navigate to="/marketplace" replace />
  return <Settings key={page || 'root'} page={page || null} find={loc.state?.find || null} via={loc.state?.via || null} />
}

const shortWeekday = day => {
  try { return new Intl.DateTimeFormat(dateLocale(), { weekday: 'short' }).format(new Date(2024, 0, day === 0 ? 7 : day)) } catch { return day === 0 ? 'Sun' : day === 6 ? 'Sat' : 'Mon' }
}

const standalone = () => {
  try { return !!(window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true) } catch { return false }
}

export default function Settings({ page = null, find = null, via = null }) {
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const user = useStore(s => s.user)
  const sync = useStore(s => s.sync)
  const coachLocal = useStore(s => s.coachLocal)
  const config = useStore(s => s.config)
  const pwOn = passwordOn(config)
  const lang = effectiveLang(S, config)

  const passkeys = usePasskeys(!!user && !MOBILE && !DEMO && (page === 'account'))
  const [credsV, setCredsV] = useState(0)
  const credsChanged = () => { passkeys.load(); setCredsV(v => v + 1) }
  const update = useStore(s => s.update)
  const setUnit = useStore(s => s.setUnit)
  const resetDemo = useStore(s => s.resetDemo)
  const toast = useUI(s => s.toast)
  const body = useRef(null)
  const wakeOK = wakeLockSupported()

  const liveQ = queueOf(S)
  const externalQ = !!liveQ && (!S.rotation || liveQ.rotationId !== S.rotation.id)

  const setScheduleMode = v => {
    if (v === scheduleModeOf(S)) return
    if (v === 'week') {
      if (!liveQ) { update(s => { chooseFixedWeek(s) }); return }
      confirmSheet({
        title: t('Back to a fixed week?'),
        message: t('The loop stops. Your weekdays stay as they are, and the loop is saved for later.'),
        confirmText: t('Use Fixed Week'),
        onConfirm: () => update(s => { chooseFixedWeek(s) }),
      })
      return
    }
    update(s => { chooseRotation(s) })
  }

  const [updateInfo, setUpdateInfo] = useState(null)
  const [android, setAndroid] = useState(false)
  const [checking, setChecking] = useState(false)
  const [backupDir] = useBackupFolder(MOBILE && android && !!S.autoBackup)

  useEffect(() => {
    if (!MOBILE) return
    isAndroid().then(ok => { setAndroid(ok); if (ok && page === 'about') checkForUpdate().then(setUpdateInfo).catch(() => {}) })
  }, [page])

  useEffect(() => {
    if (!find || !body.current) return
    const el = body.current
    const named = label => [...el.querySelectorAll('.lrow')].find(r => r.querySelector('.lrow-t')?.textContent === label)
      || [...el.querySelectorAll('.btn')].find(b => b.textContent.trim() === label)
      || [...el.querySelectorAll('h3')].find(h => h.textContent.trim() === label)?.closest('.rounded-\\[24px\\], .card, section')
    let tm = null
    const flash = row => {
      row.classList.add('sp-flash')
      if (typeof row.scrollIntoView === 'function') row.scrollIntoView({ block: 'center' })
      tm = setTimeout(() => row.classList.remove('sp-flash'), 1900)
    }
    const row = named(t(find))
    if (row) { flash(row); return () => clearTimeout(tm) }
    let done = false
    const mo = typeof MutationObserver === 'function' ? new MutationObserver(() => {
      const r = named(t(find))
      if (r && !done) { done = true; mo.disconnect(); clearTimeout(wait); flash(r) }
    }) : null
    mo?.observe(el, { childList: true, subtree: true })
    const wait = setTimeout(() => {
      if (done) return
      done = true; mo?.disconnect()
      const r = via && named(t(via))
      if (r) { flash(r); toast(t('Turn on push notifications first.')) }
    }, 1500)
    return () => { done = true; mo?.disconnect(); clearTimeout(wait); clearTimeout(tm) }
  }, [find])

  const checkNow = async () => {
    if (checking) return
    setChecking(true)
    try {
      const info = await checkForUpdate()
      setUpdateInfo(info)
      if (!info.hasUpdate) toast(t('You have the latest version.'))
    } catch {
      toast(t('Couldn’t check for updates. Are you online?'))
    }
    setChecking(false)
  }

  const onUpdateRowClick = () => {
    if (!updateInfo?.hasUpdate) return
    if (updateInfo.serverRelease) {
      window.open(updateInfo.apkUrl, '_blank', 'noopener,noreferrer')
      return
    }
    if (updateInfo.apkUrl) {
      const version = updateInfo.latestVersion
      confirmSheet({
        title: t('Update to {0}?', version),
        message: t('The latest version will be downloaded and the installer will open.'),
        confirmText: t('Download & Install'),
        onConfirm: async () => {
          let closeProgress = null
          let setProgress = null
          useUI.getState().openSheet(close => {
            closeProgress = close
            return <DownloadProgress ref={fn => { setProgress = fn }} />
          }, { locked: true })
          try {
            let expectedHash = null
            if (updateInfo.hashUrl) {
              try {
                const hashRes = await fetch(updateInfo.hashUrl)
                if (hashRes.ok) expectedHash = (await hashRes.text()).split(/\s/)[0]
              } catch (e) { /* reported below */ }
            }
            if (!/^[0-9a-f]{64}$/i.test(expectedHash || '')) throw new Error(t('Checksum not available, so not installing'))
            await downloadAndInstall(updateInfo.apkUrl, expectedHash, (received, total) => {
              if (setProgress) setProgress(received, total)
            })
            if (closeProgress) closeProgress()
          } catch (e) {
            if (closeProgress) closeProgress()
            toast(t('Update failed: {0}', e.message))
          }
        },
      })
    } else {
      window.open('https://gitlab.com/DuarteSantos8/opengym/-/releases', '_blank', 'noopener')
    }
  }

  const hasMedia = referencedFiles(S).length > 0

  const kept = t('The changes your server has not seen are kept on this device, and added back when it connects as this account again.')
  const running = () => S.active ? ' ' + t('You have a workout running. It waits on this device until you’re back on this account.') : ''
  const { doExport, doExportZip } = useBackupExport(lang, toast)
  const leave = (kind, after) => leaveServer(kind, { exportBackup: doExport, exportBackupZip: doExportZip, done: r => { nav('/home'); if (r.stashed) toast(kept); else if (after) toast(after) } })

  const disconnect = () => confirmSheet({
    title: t('Disconnect from your server?'),
    message: t('This phone switches back to local-only and its copy of your account is removed. First it checks that your server has every change. If not, you choose what happens to them.') + running(),
    confirmText: t('Disconnect'), danger: true,
    onConfirm: () => leave('disconnect', t('Disconnected. Back to local-only')),
  })
  const signOutHere = () => confirmSheet({
    title: t('Sign out?'),
    message: t('Your data is removed from this browser; your profile on the server keeps it. First it checks that the server has every change. If not, you choose what happens to them.') + running(),
    confirmText: t('Sign out'), danger: true,
    onConfirm: () => leave('signout'),
  })
  const signOutEverywhere = () => confirmSheet({
    title: t('Sign out everywhere?'),
    message: t('Signs this profile out on every device, including this one. Phones paired with it are disconnected and have to be paired again. Your passkeys keep working, so you can sign in with them again anytime.') + running(),
    confirmText: t('Sign out everywhere'), danger: true,
    onConfirm: () => leave('everywhere', t('Signed out on all devices')),
  })

  const canVibrate = vibrateSupported()
  const ctx = {
    user, mobile: MOBILE, android, demo: DEMO, wakeOK, hasMedia, pwOn, webauthn: webauthnOK(),
    sound: !!S.sound, canVibrate, vibrate: S.vibrate !== false,
    profiles: (S.equipProfiles || []).length > 0,
    pushOK: !MOBILE && pushSupported(), reminderOn: !!S.reminder?.on, nudge: !!S.reminder?.nudge,
    autoBackup: !!S.autoBackup, synced: !!sync, installTip: !MOBILE && !standalone(), androidWeb: IS_ANDROID,
  }
  const mode = scheduleModeOf(S)
  const layout = ['list', 'compact', 'focus'].includes(S.workoutView) ? S.workoutView : 'cards'
  const layoutLabel = { cards: t('Cards'), list: t('List'), compact: t('Compact') }[layout]
  const activeProfile = (S.equipProfiles || []).find(p => p.id === S.activeEquipId)
  const themeLabel = { dark: t('Dark'), light: t('Light'), system: t('System') }[S.theme || 'light'] || t('Light')

  const preview = {
    workout: () => (S.restSec > 0 ? t('{0} rest', fmtRest(S.restSec)) : t('No rest timer')) + ' · ' + layoutLabel,
    alerts: () => [S.sound ? t('Sound') : null, canVibrate && S.vibrate !== false ? t('Vibrate') : null, S.timerFlash ? t('Flash') : null].filter(Boolean).join(' · ') || t('Silent'),
    reminders: () => (S.reminder?.on ? (S.reminder.time || DEF.reminder?.time || '') : t('Off')),
    plan: () => (mode === 'rotation' ? t('Rotation') : t('Fixed Week')) + ' · ' + shortWeekday(weekStartOf(S) === SUNDAY ? 0 : weekStartOf(S) === SATURDAY ? 6 : baseLang(lang) === 'fa' && S?.weekStart !== 0 ? 6 : 1),
    units: () => (S.unit || 'kg') + ' · ' + (LANGS[lang] || lang),
    equipment: () => (S.equipFilterOn && activeProfile ? activeProfile.name : t('Everything')),
    look: () => themeLabel + ' · ' + accentLabel(S),
    widgets: () => (lang === 'fa' ? 'ویجت‌های صفحه اصلی' : 'Home Screen widgets'),
    coach: () => (coachLocal?.mode === 'server' ? t('Your server') : coachLocal?.mode === 'byok' ? t('Your API key') : t('Off')),
    gyms: () => (lang === 'fa' ? 'مشاهده' : 'View'),
    data: () => '',
    about: () => 'v' + __APP_VERSION__,
    subscription: () => {
      const sub = effectiveSubscription(S?.subscription)
      const tiers = getActivePlanTiers(S)
      const tier = tiers[sub.tier] || tiers.plus || PLAN_TIERS.plus
      return lang === 'fa' ? tier.titleFa : tier.titleEn
    },
  }

  const openComprehensiveAnalysisSheet = (stepIndex = null) => {
    useUI.getState().openSheet(close => (
      <ComprehensiveBodyAnalysisSheet
        S={S}
        update={update}
        toast={toast}
        close={close}
        isFa={lang === 'fa'}
        startAtStep={stepIndex}
      />
    ))
  }

  const openDedicatedCoachSheet = () => nav('/coaches')

  const openHealthConnectSheet = () => {
    useUI.getState().openSheet(close => (
      <HealthConnectModalSheet
        S={S}
        update={update}
        toast={toast}
        close={close}
      />
    ))
  }

  const open = id => {
    if (id === 'coach') { nav('/coach/setup'); return }
    if (id === 'dedicated-coach') { openDedicatedCoachSheet(); return }
    if (id === 'health-connect' || id === 'smartwatch') { openHealthConnectSheet(); return }
    if (id === 'marketplace' || id === 'addons') { nav('/marketplace'); return }
    if (id === 'trainees' || id === 'coach-trainees' || id === 'trainer') { nav('/coach/trainees'); return }
    if (id === 'gym-portal' || id === 'gym-manager') { nav('/gym-portal'); return }
    if (id === 'referral') { nav('/referral'); return }
    nav('/settings/' + id)
  }

  const back = () => {
    const up = PAGES[page]?.parent ? '/settings/' + PAGES[page].parent : '/settings'
    if ((window.history.state?.idx || 0) > 0) nav(-1)
    else nav(up, { replace: true })
  }

  const pages = {
    workout: () => <SettingsWorkoutPage S={S} update={update} open={open} wakeOK={wakeOK} />,
    advanced: () => <SettingsAdvancedPage S={S} update={update} />,
    alerts: () => <SettingsAlertsPage S={S} update={update} android={android} toast={toast} />,
    reminders: () => <NotificationsCard S={S} update={update} toast={toast} />,
    plan: () => <SettingsPlanPage S={S} update={update} mode={mode} setScheduleMode={setScheduleMode} liveQ={liveQ} externalQ={externalQ} lang={lang} nav={nav} toast={toast} />,
    units: () => <SettingsUnitsPage S={S} update={update} setUnit={setUnit} lang={lang} ctx={ctx} />,
    equipment: () => <EquipmentCard S={S} update={update} />,
    look: () => <SettingsLookPage S={S} update={update} user={user} />,
    widgets: () => <SettingsWidgetsPage S={S} update={update} android={android} toast={toast} />,
    data: () => <SettingsDataPage S={S} update={update} user={user} coachLocal={coachLocal} android={android} backupDir={backupDir} hasMedia={hasMedia} lang={lang} nav={nav} toast={toast} />,
    about: () => <SettingsAboutPage lang={lang} user={user} android={android} updateInfo={updateInfo} checking={checking} onUpdateRowClick={onUpdateRowClick} checkNow={checkNow} standalone={standalone} />,
    account: () => <SettingsAccountPage S={S} update={update} user={user} passkeys={passkeys} pwOn={pwOn} credsV={credsV} credsChanged={credsChanged} disconnect={disconnect} signOutHere={signOutHere} signOutEverywhere={signOutEverywhere} openComprehensiveAnalysisSheet={openComprehensiveAnalysisSheet} openDedicatedCoachSheet={openDedicatedCoachSheet} resetDemo={resetDemo} lang={lang} nav={nav} toast={toast} />,
    subscription: () => <SubscriptionManagementView />,
    gyms: () => <ConnectedGymsView />,
  }

  if (page && pages[page]) {
    const parent = PAGES[page].parent
    const backLabel = parent ? t(PAGES[parent].title) : t('Settings')
    return <div className="narrow" ref={body}>
      <PageHeader
        title={t(PAGES[page].title)}
        icon={PAGES[page].icon}
        iconColor={PAGE_HEADER_TONE[PAGES[page].tint] || 'blue'}
        onBack={back}
        backAriaLabel={backLabel}
      />
      {pages[page]()}
    </div>
  }

  return <SettingsRoot S={S} update={update} ctx={ctx} preview={preview} open={open} user={user} sync={sync} lang={lang}
    home={() => nav('/home')} nav={nav} signOutHere={signOutHere} toast={toast}
    openComprehensiveAnalysisSheet={openComprehensiveAnalysisSheet}
    openDedicatedCoachSheet={openDedicatedCoachSheet}
    openHealthConnectSheet={openHealthConnectSheet}
    go={(hit) => {
      if (hit.page === 'coach') { nav('/coach/setup'); return }
      nav('/settings/' + hit.page, hit.isPage ? undefined : { state: hit.via ? { find: hit.title, via: hit.via } : { find: hit.title } })
    }} />
}
