import { useEffect, useRef, useState, forwardRef, useSyncExternalStore } from 'react'
import { useNavigate, useParams, useLocation, Navigate } from 'react-router-dom'
import { useStore, DEF, hasData } from '../../store/core/useStore.js'
import { healthStatus, loadHealth, enableHealth, disableHealth, openHealthConnect, onHealthChange } from '../../lib/app/health-sync.js'
import { workoutControls } from '../../lib/workout/workout-controls.js'
import { speedUnitOf } from '../../lib/progression/speed.js'
import { formulaOf, FORMULA_NAMES } from '../../lib/progression/onerm.js'
import { copyText } from '../../lib/app/clipboard.js'
import { useUI } from '../../store/ui/useUI.js'
import { ACCENTS, ACCENT_NAMES, todayISO, localTZ, weekStartOf, MONDAY, SUNDAY, SATURDAY, fmtPlate } from '../../lib/i18n/format.js'
import { inventoryFor, ownsPlates } from '../../lib/workout/plates.js'
import { newProfile } from '../../lib/exercise/equipment.js'
import { dumbbellsOf } from '../../lib/exercise/dumbbells.js'
import { effortOf } from '../../lib/history/history.js'
import { figureOf } from '../../lib/exercise/exercises.js'
import { unlock, chime, playOnSilentSupported, vibrateSupported, appleTouchDevice } from '../../lib/app/sound.js'
import { REST_SOUND_IDS, restSoundOf } from '../../lib/workout/rest-sounds.js'
import { scheduleModeOf, chooseFixedWeek, chooseRotation } from '../../lib/workout/rotation.js'
import { deleteRoutine } from '../../lib/workout/routines.js'
import PlanExerciseManagerSheet from '../../domains/plan/components/PlanExerciseManagerSheet.jsx'
import { queueOf } from '../../lib/sync/queue.js'
import { api, webauthnOK, passkeyRegister, passkeyError, IS_ANDROID } from '../../lib/api/api.js'
import { pushSupported, enablePush, disablePush, sendTestPush, syncPushSubscription } from '../../lib/app/push.js'
import { wakeLockSupported } from '../../lib/app/wakelock.js'
import { t, tn, LANGS, INSTR_LANGS, EXERCISE_NAME_LANGS, baseLang, dateLocale, getLang } from '../../lib/i18n/i18n.js'
import { effectiveLang } from '../../lib/i18n/default-lang.js'
import { DEMO, REPO } from '../../lib/app/demo.js'
import { MOBILE, isAndroid, shareExport, shareExportBlob, syncReminder } from '../../lib/app/mobile.js'
import { NUDGE_COPY, NUDGE_TONES, toneOf } from '../../lib/app/nudge.js'
import { referencedFiles } from '../../lib/media/media-refs.js'
import { mediaStore } from '../../lib/media/media-store.js'
import { syncMedia, fetchToStore } from '../../lib/media/media-sync.js'
import { getMediaStatus, subscribeMediaStatus, pendingRefCount } from '../../lib/media/media-owed.js'
import { limitsFrom, fmtMB, MB } from '../../lib/media/media-limits.js'
import { setRestAccent } from '../../lib/workout/rest-alert.js'
import { CUSTOM, accentKey, adjustedIn, applyAccent, cleanHex, inkOn, isGrey } from '../../lib/app/accent.js'
import { checkForUpdate, downloadAndInstall } from '../../lib/app/update.js'
import { forgetCoach } from '../../lib/coach/coach-api.js'
import { REST_MAX, REST_PAUSE_MIN, REST_PAUSE_MAX, fmtRest, fmtDuration } from '../../lib/progression/duration.js'
import { starterPlanSheet, confirmSheet, importFromApp, importSportsWatchFile, importFromHevy, equipmentProfileSheet, plateInventorySheet, dumbbellInventorySheet, menuSheet, goalSheet } from '../../sheets.jsx'
import Icon from '../../components/ui/Icon.jsx'
import ChangelogModal from '../../components/ui/ChangelogModal.jsx'
import { durationSheet } from '../../components/ui/DurationWheel.jsx'
import { showsConnection, showsLocalLine } from '../../components/sync/SyncBanner.jsx'
import BackupFolderRow, { useBackupFolder, autoBackupSubtitle } from '../../components/sync/BackupFolderRow.jsx'
import { ServerSyncSection, KeptChangesRows, leaveServer, connectServer, passkeySignIn } from '../../components/sync/ServerSync.jsx'
import { passwordOn, PasswordRow, openPasswordSignIn, openPasswordRegister } from '../../components/auth/PasswordAuth.jsx'
import { usePasskeys, PasskeysRow, DeviceLinkRow, openDeviceLinkRedeem } from '../../components/auth/Passkeys.jsx'
import { Section, Row, SelectRow, Switch, Segmented, Button, TextField, SearchField } from '../../components/ui/controls.jsx'
import { PAGES, ROOT_GROUPS, pageVisible, searchSettings, pageTrail } from './settings-pages.js'
import { toPersianDigits } from '../../lib/i18n/persian-date.js'
import { activeAddonsCount } from '../../lib/addons/addon-store.js'
import SubscriptionManagementView from './SubscriptionManagementView.jsx'
import { PLAN_TIERS, getActivePlanTiers, DEFAULT_SUBSCRIPTION, effectiveSubscription } from '../../lib/subscription/subscription.js'
import AddonCube3dSvg from '../../components/ui/AddonCube3dSvg.jsx'
import GemDiamond3dSvg from '../../components/ui/GemDiamond3dSvg.jsx'
import CoachWhistle3dSvg from '../../components/ui/CoachWhistle3dSvg.jsx'
import SubscriptionGem from '../../components/subscription/SubscriptionGem.jsx'
import {
  profileOf,
  calculateProfileCompletion,
  getQuestionnaireStats,
  calculateBMI,
  FITNESS_GOALS,
  SPECIALTY_OPTIONS,
  withProfileUpdated,
} from '../../lib/profile/profile-model.js'
import ProfileCompletionSheet from './ProfileCompletionSheet.jsx'
import ComprehensiveBodyAnalysisSheet from './ComprehensiveBodyAnalysisSheet.jsx'
import AccountInfoSheet from './AccountInfoSheet.jsx'
import DedicatedCoachSheet from './DedicatedCoachSheet.jsx'
import HealthConnectModalSheet from './HealthConnectModalSheet.jsx'
import { CharacterAvatar, AvatarPickerSheet, AVATAR_CHARACTERS } from '../../lib/profile/avatar-bank.jsx'
import { isLocalhost, loginAsLocalAdmin } from '../../lib/app/dev-auth.js'
import { getGhostCoach, isCoachUser } from '../../lib/trainer/trainer.js'

/* Settings (v1.3.11). The root is one screen: an account card, eleven rows that each open a page
   (/settings/<page>), and a search over every row. Rare things live one level further down
   (Workout → Fine-tuning). The rows and their rules are the ones the single long page had; only
   where they sit changed. settings-pages.js says which page holds what, and is what the search
   reads. `page` is the open page (null for the root), `find` a row a search hit asked for, which
   is scrolled to and flashed. */

// What was typed into the search, kept while you step into a hit and back out again: tied to
// the history entry it was typed on, so Back (in the app, the browser's or Android's) brings the
// results back, while Settings opened afresh from anywhere (the gear, a tab) starts at the root.
let lastQuery = { q: '', key: null }

// The route: /settings and /settings/<page>. An unknown page, or one this device does not have
// (the Coach page off the phone app), goes back to the root.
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

// "Mon" / "Sun" in the app's language, for the Plan & schedule row's preview.
const shortWeekday = day => {
  try { return new Intl.DateTimeFormat(dateLocale(), { weekday: 'short' }).format(new Date(2024, 0, day === 0 ? 7 : day)) } catch { return day === 0 ? 'Sun' : day === 6 ? 'Sat' : 'Mon' }
}

// Running as an installed app (home-screen web app or the phone app): no install tip then.
const standalone = () => {
  try { return !!(window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true) } catch { return false }
}

export default function Settings({ page = null, find = null, via = null }) {
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const user = useStore(s => s.user)
  const sync = useStore(s => s.sync)
  const coachLocal = useStore(s => s.coachLocal)
  // Name-and-password sign-in, where the instance offers it (#118).
  const config = useStore(s => s.config)
  const pwOn = passwordOn(config)
  // What the app is showing, which for a profile that never picked a language is worked out on
  // this device rather than stored (#303).
  const lang = effectiveLang(S, config)
  // This profile's passkeys and the code for another device (#95). A change to them is read back
  // here and by the password row, whose "Remove" depends on there being a passkey.
  const passkeys = usePasskeys(!!user && !MOBILE && !DEMO && (page === 'account'))
  const [credsV, setCredsV] = useState(0)
  const credsChanged = () => { passkeys.load(); setCredsV(v => v + 1) }
  const { update, importConflict, importBackup, setUnit, resetEverything: resetAll, setUser, pullState, pushState, resetDemo } = useStore()
  const toast = useUI(s => s.toast)
  const fileRef = useRef(null)
  const importRef = useRef(null)
  const sportsWatchFileRef = useRef(null)
  const body = useRef(null)
  const wakeOK = wakeLockSupported()
  const [isDraggingBackup, setIsDraggingBackup] = useState(false)
  const [isImportingBackup, setIsImportingBackup] = useState(false)
  const [isExportingBackup, setIsExportingBackup] = useState(false)
  const [showChangelogModal, setShowChangelogModal] = useState(false)

  // A planner's own queue (no rotationId, or one that doesn't match the saved rotation here) is
  // not this app's to switch off or overwrite. The Scheduling row goes read-only for it.
  const liveQ = queueOf(S)
  const externalQ = !!liveQ && (!S.rotation || liveQ.rotationId !== S.rotation.id)

  // Two honest choices on a unit switch (issue #22): convert the numbers, or keep them and only
  // change the label — the old behaviour, still right for someone who logged in lb all along
  // under a kg label. Closing the sheet leaves the unit as it was.
  const switchUnit = v => {
    if (v === S.unit) return
    menuSheet({
      title: t('Convert to {0}?', v),
      subtitle: t('Every stored weight (logged sets, working weights, routine targets, body weight, bar weights) is in {0}. Convert the numbers, or keep them and only change the label?', S.unit),
      items: [
        { icon: 'calculator', label: t('Convert the numbers'), onClick: () => setUnit(v) },
        { icon: 'pencil', label: t('Keep the numbers, change the label'), onClick: () => setUnit(v, { convert: false }) },
      ],
    })
  }

  // Fixed Week or Rotation. A live queue always wins (scheduleModeOf, lib/workout/rotation.js) — a queue
  // written by a planner switches the app to Rotation on its own — but choosing Rotation with
  // nothing built yet has no queue to derive from, so S.scheduleMode is what keeps it selected
  // (and the weekday grid hidden, on both Home and Plan) until the first routine is added.
  // Fixed Week behaves as on Plan (views/plan/Plan.jsx setMode), with the same words: with no loop
  // running there is nothing to lose and it switches at once; a running loop asks first.
  const setScheduleMode = v => {
    if (v === scheduleModeOf(S)) return
    if (v === 'week') {
      // A planner's own queue is never this app's to drop — this control is text-only while one
      // is live (below), but the guard stays here too rather than trust the render alone.
      if (!liveQ) { update(s => { chooseFixedWeek(s) }); return }
      confirmSheet({
        title: t('Back to a fixed week?'),
        message: t('The loop stops. Your weekdays stay as they are, and the loop is saved for later.'),
        confirmText: t('Use Fixed Week'),
        onConfirm: () => update(s => { chooseFixedWeek(s) }),
      })
      return
    }
    // The same switch as Plan's "How you train" (lib/workout/rotation.js). With nothing to start (no
    // saved sequence, or a malformed queue Plan has to sort out) the choice holds and you stay
    // here: the page then offers the way to Plan (below), so picking a value never leaves it.
    update(s => { chooseRotation(s) })
  }

  // --- update check state ---
  const [updateInfo, setUpdateInfo] = useState(null) // { hasUpdate, latestVersion, apkUrl, hashUrl } | null
  const [android, setAndroid] = useState(false)
  const [checking, setChecking] = useState(false)
  // Where auto-backup writes on this Android phone, for the Auto-backup row's own subtitle.
  const [backupDir] = useBackupFolder(MOBILE && android && !!S.autoBackup)

  useEffect(() => {
    // The in-app updater installs an .apk, so it only applies to the native Android build.
    // On iOS and the web this check is skipped and the update row never appears. isAndroid()
    // already answers false off the mobile build; the MOBILE check on top keeps the web bundle
    // from even asking (and from calling gitlab.com on every Settings visit). Only the pages
    // that show it ask: the root (for nothing but `android`) skips the release check.
    if (!MOBILE) return
    isAndroid().then(ok => { setAndroid(ok); if (ok && page === 'about') checkForUpdate().then(setUpdateInfo).catch(() => {}) })
  }, [page])

  // A search hit: scroll its row (or button) into view and flash it once. A row that shows only
  // once the page has heard back from the server (web push, the passkey list) is waited for a
  // moment; still missing, the hit's `via` row, if it names one, is flashed instead, with a word
  // on why.
  useEffect(() => {
    if (!find || !body.current) return
    const el = body.current
    const named = label => [...el.querySelectorAll('.lrow')].find(r => r.querySelector('.lrow-t')?.textContent === label)
      || [...el.querySelectorAll('.btn')].find(b => b.textContent.trim() === label)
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

  // The same check, on demand: the automatic one is silent when it finds nothing or cannot
  // reach gitlab.com, and a person who taps "Check for updates" deserves an answer either way.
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
    if (updateInfo.apkUrl) {
      // Start download & install
      const version = updateInfo.latestVersion
      confirmSheet({
        title: t('Update to {0}?', version),
        message: t('The latest version will be downloaded and the installer will open.'),
        confirmText: t('Download & Install'),
        onConfirm: async () => {
          // Open a progress sheet
          let closeProgress = null
          let setProgress = null
          useUI.getState().openSheet(close => {
            closeProgress = close
            return <DownloadProgress ref={fn => { setProgress = fn }} />
          }, { locked: true })
          try {
            // The release always publishes the checksum next to the APK. Without it the file is
            // not installed — a sideloaded binary is exactly the thing that should be verified.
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
      // Update available but no APK asset — open the releases page
      window.open('https://gitlab.com/DuarteSantos8/opengym/-/releases', '_blank', 'noopener')
    }
  }

  // Reads the store at the moment of the tap: the sheet that asks before a sign-out offers it too,
  // and the copy it exports is the one that has not reached the server.
  const doExport = async () => {
    setIsExportingBackup(true)
    try {
      const json = JSON.stringify(useStore.getState().S, null, 2)
      const name = 'biopod-backup-' + todayISO() + '.json'
      // WKWebView can't download blob URLs — the native build hands the file to the share sheet.
      if (MOBILE) {
        try { await shareExport(json, name); toast(lang === 'fa' ? 'فایل پشتیبان بیوپاد صادر شد' : t('Backup exported')) } catch (e) { /* share sheet dismissed */ }
        return
      }
      const blob = new Blob([json], { type: 'application/json' })
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); URL.revokeObjectURL(a.href)
      toast(lang === 'fa' ? `فایل پشتیبان بیوپاد صادر شد (${name})` : t('Backup exported'))
    } finally {
      setIsExportingBackup(false)
    }
  }
  // "Export with photos & videos": the same JSON plus every file the state refers to, in a zip
  // (lib/sync/backup-media.js). Signed in, a file this device never downloaded is fetched for it; one
  // nobody has is left out and counted. The sign-out sheet offers it while media are waiting.
  const doExportZip = async () => {
    setIsExportingBackup(true)
    toast(lang === 'fa' ? 'در حال آماده‌سازی فایل پشتیبان کامل...' : 'Preparing full backup...')
    try {
      const { exportBackupZip } = await import('../../lib/sync/backup-media.js')
      const st = useStore.getState()
      const signedIn = !!(st.user && st.config?.media)
      let out
      try { out = await exportBackupZip(st.S, { fetchOne: signedIn ? fetchToStore : null }) }
      catch { toast(t('Something went wrong')); return }
      const name = 'biopod-backup-' + todayISO() + '.zip'
      if (out.missing) toast(tn('{0} file could not be included', '{0} files could not be included', out.missing))
      if (MOBILE) {
        try { await shareExportBlob(out.blob, name); if (!out.missing) toast(lang === 'fa' ? 'فایل پشتیبان کامل بیوپاد صادر شد' : t('Backup exported')) } catch (e) { /* share sheet dismissed */ }
        return
      }
      const a = document.createElement('a'); a.href = URL.createObjectURL(out.blob); a.download = name; a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 60000)
      if (!out.missing) toast(lang === 'fa' ? `فایل پشتیبان کامل بیوپاد صادر شد (${name})` : t('Backup exported'))
    } finally {
      setIsExportingBackup(false)
    }
  }
  // Process and validate backup file from either file picker or drag-and-drop
  const handleBackupFile = async f => {
    if (!f) return
    setIsImportingBackup(true)
    let read
    try {
      const { readBackupFile } = await import('../../lib/sync/backup-media.js')
      read = await readBackupFile(f)
    } catch (e) {
      setIsImportingBackup(false)
      const { backupImportError } = await import('../../lib/sync/backup-media.js')
      toast(backupImportError(e)); return
    }
    setIsImportingBackup(false)

    const apply = async mergeWith => {
      setIsImportingBackup(true)
      try {
        if (read.files.length) {
          const { storeBackupMedia } = await import('../../lib/sync/backup-media.js')
          await storeBackupMedia(read.files, { limits: limitsFrom(useStore.getState().config) })
        }
        importBackup(read.state, { mergeWith })
        // The photos it brought are pending here and maybe gone from the server (a reset): sent now,
        // not after the ten-minute dedupe of the run before the reset.
        if (read.files.length) syncMedia({ force: true })
        toast(lang === 'fa' ? 'پشتیبان بیوپاد با موفقیت درون‌ریزی شد' : t('Backup imported'))
      } finally {
        setIsImportingBackup(false)
      }
    }
    // Signed in, the server is asked first: a workout logged since the backup was made, or on
    // another device meanwhile, would be deleted from the profile by the replace — said, with the
    // choice to merge those in instead (useStore importConflict / importBackup).
    const conflict = await importConflict(read.state)
    if (conflict) {
      const n = conflict.workouts
      menuSheet({
        title: t('Import backup?'),
        subtitle: t(n === 1
          ? 'The server has 1 workout that is not in this backup, logged since it was made or on another device. Replacing deletes it.'
          : 'The server has {0} workouts that are not in this backup, logged since it was made or on another device. Replacing deletes them.', n),
        items: [
          { icon: 'trash', label: t('Replace anyway'), danger: true, onClick: () => apply(null) },
          { icon: 'merge', label: t('Merge them in'), onClick: () => apply(conflict) },
          { icon: 'xmark', label: t('Cancel'), onClick: () => {} },
        ],
      })
      return
    }

    const nWorkouts = read.state?.workouts?.length || 0
    const nRoutines = read.state?.routines?.length || 0
    const nMedia = read.files?.length || 0
    const hasProfile = Boolean(read.state?.profile && (read.state.profile.fullName || read.state.profile.onboardingDone || read.state.profile.heightCm || read.state.profile.weightKg))
    const confirmMessage = lang === 'fa'
      ? (nWorkouts > 0 || nRoutines > 0
          ? `این فایل پشتیبان شامل ${toPersianDigits(nWorkouts)} تمرین و ${toPersianDigits(nRoutines)} برنامه است.${nMedia > 0 ? ` (${toPersianDigits(nMedia)} فایل رسانه)` : ''}\nاین کار تمام داده‌های فعلی را با فایل پشتیبان بیوپاد جایگزین می‌کند.`
          : hasProfile
            ? `این فایل شامل پرونده و مشخصات پروفایل بیوپاد است.${nMedia > 0 ? ` (${toPersianDigits(nMedia)} فایل رسانه)` : ''}\nبا درون‌ریزی، تمام مشخصات پروفایل و تنظیمات با موفقیت فعال و پرونده تکمیل خواهد شد.`
            : 'این کار تمام داده‌های فعلی را با فایل پشتیبان بیوپاد جایگزین می‌کند.')
      : (nWorkouts || nRoutines
          ? `${t('This replaces all current data with the backup file.')} (${nWorkouts} workouts, ${nRoutines} routines)`
          : t('This replaces all current data with the backup file.'))

    confirmSheet({
      title: t('Import backup?'),
      message: confirmMessage,
      confirmText: t('Import'),
      danger: true,
      onConfirm: () => apply(null)
    })
  }

  // Import takes the JSON backup and the zip alike, told apart by their first bytes. A zip's
  // files go into the local store only once the import is confirmed, each checked against its
  // name first; the state's media refs and links pass the usual gates (lib/sync/backup-media.js).
  const doImport = async ev => {
    const f = ev.target.files[0]; if (!f) return
    ev.target.value = ''
    await handleBackupFile(f)
  }
  // Whether any custom exercise has a photo or video: the rows about them only show then.
  const hasMedia = referencedFiles(S).length > 0
  const registerHere = () => useUI.getState().openSheet(close => <RegisterInline close={close} setUser={setUser} pushState={pushState} pullState={pullState} toast={toast} />)
  /* Disconnect (phone), Sign out, Sign out everywhere. None of them wipes this device while the
     server is missing a change: the confirm no longer promises a sync it never checked, and when
     something is owed, a second sheet says how much and offers to try again, to export a backup,
     or to go ahead anyway with the changes kept on this device (components/sync/ServerSync.jsx).
     "Sign out everywhere" also ends every paired phone's token — the phones have no passkey to
     sign in with, so they have to be paired again, and the confirm says so. Failing, it touches
     nothing local: still signed in here, and the toast says so. */
  const kept = t('The changes your server has not seen are kept on this device, and added back when it connects as this account again.')
  // A workout running here is kept aside by the sign-out (useStore stashActive): the confirm says so.
  const running = () => S.active ? ' ' + t('You have a workout running. It waits on this device until you’re back on this account.') : ''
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
  // Signed in, the empty state is pushed to the profile like any other change, so the wipe
  // reaches the server and every device that syncs with it — the dialog has to say so. The Coach
  // keeps its data outside S in two homes that can both be in use on one phone: a file per
  // profile on the server, and — when it runs with the phone's own key — a file on the device.
  // Each is cleared on its own; forgetCoach() alone would pick one by mode. A failed call must
  // not stop the reset.
  const resetEverything = () => confirmSheet({
    title: t('Reset everything?'),
    message: user
      ? t('Deletes your plan, workouts, body weight, photos and videos from your profile on this server and on every signed-in device. This cannot be undone.')
      : t('Deletes your plan, workouts, body weight, photos and videos on this device. This cannot be undone.'),
    confirmText: t('Delete everything'), danger: true,
    onConfirm: () => {
      if (user) api('/api/coach/forget', { method: 'POST', body: '{}' }).catch(() => {})
      if (coachLocal?.mode === 'byok') forgetCoach().catch(() => {})
      resetAll()
      nav('/home'); toast(t('All data reset'))
      clearMediaAfterReset(!!user).catch(() => {})
    },
  })

  /* ---------------- what the pages and the search need to know about this device ---------------- */
  const canVibrate = vibrateSupported()
  const ctx = {
    user, mobile: MOBILE, android, demo: DEMO, wakeOK, hasMedia, pwOn, webauthn: webauthnOK(),
    sound: !!S.sound, playOnSilent: playOnSilentSupported(), canVibrate, vibrate: S.vibrate !== false,
    profiles: (S.equipProfiles || []).length > 0, nameLang: EXERCISE_NAME_LANGS.includes(baseLang(lang)),
    pushOK: !MOBILE && pushSupported(), reminderOn: !!S.reminder?.on, nudge: !!S.reminder?.nudge,
    autoBackup: !!S.autoBackup, synced: !!sync, installTip: !MOBILE && !standalone(), androidWeb: IS_ANDROID,
  }
  const mode = scheduleModeOf(S)
  const layout = ['list', 'compact', 'focus'].includes(S.workoutView) ? S.workoutView : 'cards'
  const layoutLabel = { cards: t('Cards'), list: t('List'), compact: t('Compact') }[layout]
  const activeProfile = (S.equipProfiles || []).find(p => p.id === S.activeEquipId)
  const themeLabel = { dark: t('Dark'), light: t('Light'), system: t('System') }[S.theme || 'light'] || t('Light')
  // The value a root row shows, so most questions are answered without opening the page.
  const preview = {
    workout: () => (S.restSec > 0 ? t('{0} rest', fmtRest(S.restSec)) : t('No rest timer')) + ' · ' + layoutLabel,
    alerts: () => [S.sound ? t('Sound') : null, canVibrate && S.vibrate !== false ? t('Vibrate') : null, S.timerFlash ? t('Flash') : null].filter(Boolean).join(' · ') || t('Silent'),
    reminders: () => (S.reminder?.on ? (S.reminder.time || DEF.reminder?.time || '') : t('Off')),
    plan: () => (mode === 'rotation' ? t('Rotation') : t('Fixed Week')) + ' · ' + shortWeekday(weekStartOf(S) === SUNDAY ? 0 : weekStartOf(S) === SATURDAY ? 6 : baseLang(lang) === 'fa' && S?.weekStart !== 0 ? 6 : 1),
    units: () => (S.unit || 'kg') + ' · ' + (LANGS[lang] || lang),
    equipment: () => (S.equipFilterOn && activeProfile ? activeProfile.name : t('Everything')),
    look: () => themeLabel + ' · ' + accentLabel(S),
    coach: () => (coachLocal?.mode === 'server' ? t('Your server') : coachLocal?.mode === 'byok' ? t('Your API key') : t('Off')),
    data: () => '',
    about: () => 'v' + __APP_VERSION__,
    subscription: () => {
      const sub = S?.subscription || DEFAULT_SUBSCRIPTION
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

  const openDedicatedCoachSheet = () => {
    useUI.getState().openSheet(close => (
      <DedicatedCoachSheet
        S={S}
        update={update}
        toast={toast}
        close={close}
        isFa={lang === 'fa'}
        user={user}
      />
    ))
  }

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
    nav('/settings/' + id)
  }
  // Back the way you came when there is a way (the browser's back, Android's back, this button
  // all do the same); a page opened from a link with nothing behind it goes up to its parent.
  const back = () => {
    const up = PAGES[page]?.parent ? '/settings/' + PAGES[page].parent : '/settings'
    if ((window.history.state?.idx || 0) > 0) nav(-1)
    else nav(up, { replace: true })
  }

  /* ---------------- the pages ---------------- */
  const restRow = <Row icon="timer" iconTint="var(--orange)" title={t('Rest timer')} value={fmtRest(S.restSec)} accessory="chevron"
    onClick={() => durationSheet({
      title: t('Rest timer'), value: S.restSec, max: REST_MAX, off: t('Off'),
      footer: t('Scroll to 0:00 to turn the rest timer off.'),
      onDone: v => update(s => { s.restSec = v }),
    })} />
  // Default for a rest-pause burst added live on a plain set. A planned exercise's own "Rest (s)"
  // (in its drop set / burst config) overrides it, the same way the main rest timer is the
  // fallback for an exercise without a rest of its own. On the wheel too, 5 s to 5 min: the
  // burst's rest is never 0 (lib/history/history.js keeps it at 5 s at least), so the wheel stops there.
  const restPauseRow = <Row icon="bolt" iconTint="var(--orange)" title={t('Rest-pause rest')} value={fmtDuration(S.restPauseSec || 15)} accessory="chevron"
    onClick={() => durationSheet({
      title: t('Rest-pause rest'), value: S.restPauseSec || 15, min: REST_PAUSE_MIN, max: REST_PAUSE_MAX,
      footer: t('The short break between the bursts of a rest-pause set.'),
      onDone: v => update(s => { s.restPauseSec = v }),
    })} />

  const pages = {
    workout: () => <>
      <Section title={t('Rest')} footer={t('Each exercise can have its own rest too. Set it in the exercise settings of a routine.')}>
        {restRow}
        {restPauseRow}
        <Row icon="drop" iconTint="var(--blue)" title={t('Intra-workout hydration pacer')}
          subtitle={t('Remind to sip 150–200ml water or electrolytes during rest periods.')}>
          <Switch checked={S.intraHydrationPacer !== false} onChange={v => update(s => { s.intraHydrationPacer = v })} />
        </Row>
      </Section>
      <Section title={t('Logging')}>
        {/* Two names for the same judgement, so the column asks in the scale you already think in.
            The (i) sits before the control: you read it on the way to the choice, not after it. */}
        <Row icon="gauge" iconTint="var(--purple)" title={t('Effort per set')}>
          <button className="helpbtn" aria-label={t('What are RIR and RPE?')} onClick={effortHelpSheet}><Icon name="info" /></button>
          <Segmented className="seg-inline"
            options={[{ value: 'none', label: t('Off') }, { value: 'rir', label: t('RIR') }, { value: 'rpe', label: t('RPE') }]}
            value={effortOf(S)} onChange={v => update(s => { s.effort = v; delete s.showRir })} />
        </Row>
        {/* The line under each exercise that the rows are held against (#173). Tapping the line in
            a workout switches it too; this is where the choice can be found without knowing that. */}
        <SelectRow icon="history" iconTint="var(--blue)" title={t('Shown under each exercise')}
          value={S.logRef === 'best' ? 'best' : 'last'} onChange={v => update(s => { s.logRef = v })}
          options={[
            { value: 'last', label: t('Last time'), subtitle: t('What you did the last time, in that routine.') },
            { value: 'best', label: t('Best set'), subtitle: t('Your heaviest set of the exercise, from any workout.') },
          ]} />
        {/* One exercise at a time (cards with Prev/Next), the whole session stacked as a
            scrollable list, or that list stripped to just names and set rows (compact). Legacy or
            unknown values read as cards. The workout's ⋯ menu can override it for one session. */}
        <Row icon="layout" iconTint="var(--blue)" title={t('Layout')}>
          <Segmented className="seg-inline"
            options={[{ value: 'cards', label: t('Cards') }, { value: 'list', label: t('List') }, { value: 'compact', label: t('Compact') }, { value: 'focus', label: t('Focus') }]}
            value={layout} onChange={v => update(s => { s.workoutView = v })} />
        </Row>
        {/* The saved side of the Layout menu's "Collapse completed exercises" (#241): on here, every
            session starts with it, and the menu still flips it for one session. Setting it here
            also drops a running session's own choice, so the switch does what it says right away. */}
        <Row icon="minimize" iconTint="var(--teal)" title={t('Collapse completed exercises')}
          subtitle={t('In List and Compact, a finished exercise folds into one line.')}>
          <Switch aria-label={t('Collapse completed exercises')} checked={!!S.collapseCompleted}
            onChange={v => update(s => { s.collapseCompleted = v; if (s.active) delete s.active.collapseCompleted })} />
        </Row>
      </Section>
      <Section title={t('Before and during')}>
        {/* The quick weigh-in that opens on Start (sheets.jsx startFlow, issue #137); off skips
            straight to the session. Home and Stats still log weight by hand. */}
        <Row icon="scale" iconTint="var(--green)" title={t('Weigh in before workouts')}
          subtitle={t('Asks for your body weight when a workout starts. Off starts the session straight away.')}>
          <Switch checked={S.weighIn !== false} onChange={v => update(s => { s.weighIn = v })} />
        </Row>
        {(wakeOK || !MOBILE) && (
          <Row icon="phoneScreen" iconTint="var(--yellow)" title={t('Keep screen awake')}
            subtitle={wakeOK ? t('The screen stays on while a workout is running, so you don’t have to unlock your phone between sets.') : t('Not supported in this browser.')}>
            <Switch checked={wakeOK && S.keepAwake !== false} disabled={!wakeOK}
              onChange={v => update(s => { s.keepAwake = v })} />
          </Row>
        )}
        {/* 'full'/'mini' is also what the tap-toggle on the workout animation writes; 'off' hides
            workout media entirely (library, detail sheet and picker thumbs are unaffected).
            Legacy/unknown values read as 'full'. */}
        <Row icon="image" iconTint="var(--teal)" title={t('Exercise animations')}>
          <Segmented className="seg-inline"
            options={[{ value: 'full', label: t('Full') }, { value: 'mini', label: t('Small') }, { value: 'off', label: t('Hidden') }]}
            value={S.gifSize === 'mini' || S.gifSize === 'off' ? S.gifSize : 'full'}
            onChange={v => update(s => { s.gifSize = v })} />
        </Row>
      </Section>
      <Section>
        <Row icon="wrench" iconTint="var(--grey)" title={t('Fine-tuning')} subtitle={t('Buttons, timed sets')} accessory="chevron" onClick={() => open('advanced')} />
      </Section>
    </>,

    advanced: () => {
      // S.wc overlays DEF.wc, so a profile from before these switches existed reads as the lean default.
      const wc = workoutControls(S)
      const setWc = (k, v) => update(s => { s.wc = { ...workoutControls(s), [k]: v } })
      return <>
        <Section title={t('Sessions and timed sets')}>
          {/* Whose reps a planned session opens with (lib/workout/session-start.js). The plan's by default:
              the routine is what you said you would do, and history and progression decide the
              weight. The other choice is the old behaviour, reps carried over from last time.
              Absent (an older profile) reads as the plan. */}
          <SelectRow icon="clipboard" iconTint="var(--green)" title={t('Planned sessions start from')}
            value={S.startFrom === 'last' ? 'last' : 'plan'} onChange={v => update(s => { s.startFrom = v })}
            options={[
              { value: 'plan', label: t('Your plan'), subtitle: t('The routine’s sets and reps. Your history decides the weight.') },
              { value: 'last', label: t('Your last session'), subtitle: t('The reps you logged last time in that routine, carried over.') },
            ]} />
          <Row icon="stopwatch" iconTint="var(--orange)" title={t('Keep timing after target')}
            subtitle={t('Timed sets continue up to 15 extra minutes. Tap Done to log the actual duration.')}>
            <Switch aria-label={t('Keep timing after target')} checked={!!S.timedSetOvertime}
              onChange={v => update(s => { s.timedSetOvertime = v })} />
          </Row>
        </Section>
        {/* The lean workout screen keeps the sets and one "more" button per exercise; each switch
            brings one of the old always-visible button groups back for people who liked them. */}
        <Section title={t('Buttons on the workout screen')} footer={t('Everything hidden here stays one tap away: the ⋯ button of an exercise and the number of a set.')}>
          <Row icon="plusCircle" iconTint="var(--green)" title={t('Weight and reps buttons')} subtitle={t('Off: tap the number and type it')}>
            <Switch checked={wc.steppers} onChange={v => setWc('steppers', v)} />
          </Row>
          <Row icon="bolt" iconTint="var(--orange)" title={t('Drop and burst shortcuts on every set')}>
            <Switch checked={wc.setShortcuts} onChange={v => setWc('setShortcuts', v)} />
          </Row>
          {/* Swipe actions (v1.3.11): not a button, but the same question of what a set row does. The
              one switch covers Plan's lists too; the stored key keeps its old name, swipeSets. */}
          <Row icon="swap" iconTint="var(--indigo)" title={t('Swipe actions')} subtitle={t('Sets, routines and the loop: left removes, right copies')}>
            <Switch aria-label={t('Swipe actions')} checked={wc.swipeSets} onChange={v => setWc('swipeSets', v)} />
          </Row>
          {/* The chip row at the top of a workout (#323): not a button row, but the same question of
              what the workout screen shows. On by default, it is about one line tall. */}
          <Row icon="more" iconTint="var(--mint)" title={t('Exercise chips at the top')} subtitle={t('A numbered dot per exercise, filled as you go. Tap one to jump there.')}>
            <Switch aria-label={t('Exercise chips at the top')} checked={wc.exerciseChips} onChange={v => setWc('exerciseChips', v)} />
          </Row>
          <Row icon="link" iconTint="var(--blue)" title={t('Superset buttons in the exercise header')}>
            <Switch checked={wc.pairButtons} onChange={v => setWc('pairButtons', v)} />
          </Row>
          <Row icon="swap" iconTint="var(--teal)" title={t('Move, swap and remove buttons below the exercise')}>
            <Switch checked={wc.exerciseButtons} onChange={v => setWc('exerciseButtons', v)} />
          </Row>
        </Section>
      </>
    },

    alerts: () => {
      const iPhone = appleTouchDevice()
      return <>
        <Section title={t('When a rest ends')}>
          <Row icon="speaker" iconTint="var(--pink)" title={t('Play a sound')}>
            {/* Turning the sound on is a tap: unlock the audio context now so a timer that ends
                before the next set check can already sound (iOS, #152). */}
            <Switch checked={!!S.sound} onChange={v => { if (v) unlock(true); update(s => { s.sound = v }) }} />
          </Row>
          {/* The chime that replaced the original three beeps (Discord: "too quiet under music")
              is not an improvement for everyone: louder is a cost with headphones or in a quiet
              room, and some want a sound that feels like theirs (#306). The chime by default; the
              sheet plays each one as you tap it (restSoundSheet). */}
          {S.sound && <Row icon="speaker" iconTint="var(--pink)" title={t('Sound')} value={t(REST_SOUND_LABEL[restSoundOf(S)])}
            accessory="chevron" onClick={restSoundSheet} />}
          {/* iOS only (WebKit's audio-session API, iOS 17+): with it off the ring/silent switch
              mutes the timer. On, the phone treats the timer like a music player (exclusive, and
              the music app is not told it may resume), so it is a choice, off by default. */}
          {S.sound && playOnSilentSupported() && (
            <Row icon="speaker" iconTint="var(--orange)" title={t('Play even on silent')}
              subtitle={<>{t('Music playing on this phone stops during a workout and does not resume by itself.')}<br />{t('iPhone only')}</>}>
              <Switch checked={!!S.soundOnSilent} onChange={v => update(s => { s.soundOnSilent = v })} />
            </Row>
          )}
        </Section>
        {/* The buzz at the end of a rest or a hold and on a set tick, on its own switch like the
            sound (Discord, asierlama). iOS has no navigator.vibrate: the row stays, greyed out,
            and says so, instead of an iPhone user looking for a setting that is not there. */}
        <Section footer={!canVibrate && iPhone ? t('iPhone doesn’t let openGym vibrate. A sound or a flash does the job.') : null}>
          <Row icon="vibrate" iconTint="var(--indigo)" title={t('Vibrate')} className={canVibrate ? '' : 'dis'}
            subtitle={canVibrate ? null : iPhone ? t('Not on iPhone') : t('Not supported in this browser.')}>
            <Switch checked={canVibrate && S.vibrate !== false} disabled={!canVibrate} onChange={v => update(s => { s.vibrate = v })} />
          </Row>
          {/* Android app only (#375), and only shown there, so it needs no "Android app only" hint: silent mode mutes the ordinary buzz and the notification's,
              so the end of a rest or a hold can buzz as an alarm instead. Opt-in, like the iOS row
              above: an alarm-class buzz is the most insistent thing an app can do on some phones. */}
          {MOBILE && android && canVibrate && S.vibrate !== false && (
            <Row icon="vibrate" iconTint="var(--indigo)" title={t('Vibrate on silent too')}
              subtitle={t('The end of a rest or a hold buzzes like an alarm, even in silent mode.')}>
              <Switch checked={!!S.vibrateOnSilent} onChange={v => update(s => { s.vibrateOnSilent = v })} />
            </Row>
          )}
          <Row icon="sun" iconTint="var(--yellow)" title={t('Flash the screen')}>
            <Switch checked={!!S.timerFlash} onChange={v => update(s => { s.timerFlash = v })} />
          </Row>
        </Section>
      </>
    },

    reminders: () => <NotificationsCard S={S} update={update} toast={toast} />,

    plan: () => {
      const routines = S?.routines || []
      const totalExercises = routines.reduce((acc, r) => acc + (r.exercises?.length || 0), 0)
      const isFa = baseLang(lang) === 'fa'

      const openExerciseSelectorSheet = () => {
        useUI.getState().openSheet(close => (
          <PlanExerciseManagerSheet close={close} nav={nav} />
        ))
      }

      const deleteAllRoutines = () => {
        if (!routines.length) {
          toast(isFa ? 'هیچ روتین یا تمرینی برای حذف وجود ندارد.' : t('No routines to delete'))
          return
        }
        confirmSheet({
          title: isFa ? 'حذف تمام تمارین و روتین‌ها؟' : t('Delete all routines and exercises?'),
          message: isFa
            ? `آیا از حذف تمام ${toPersianDigits(routines.length)} روتین و ${toPersianDigits(totalExercises)} تمرین ثبت شده اطمینان دارید؟ این عمل قابل بازگشت نیست.`
            : t('Are you sure you want to delete all {0} routines and {1} exercises? This cannot be undone.', routines.length, totalExercises),
          confirmText: isFa ? 'حذف همه تمارین' : t('Delete all'),
          danger: true,
          onConfirm: () => {
            update(s => {
              s.routines = []
              s.week = {}
              s.dayPlan = {}
              if (s.rotation) delete s.rotation
              if (s.queue) delete s.queue
            })
            toast(isFa ? 'تمامی تمارین و روتین‌ها حذف شدند.' : t('All routines and exercises removed'))
          },
        })
      }

      const clearScheduleOnly = () => {
        confirmSheet({
          title: isFa ? 'پاک کردن زمان‌بندی روزها؟' : t('Clear weekly schedule?'),
          message: isFa
            ? 'روتین‌ها حفظ می‌شوند، اما اختصاص آنها به روزهای هفته پاک خواهد شد.'
            : t('Routines will be kept, but their schedule on calendar days will be cleared.'),
          confirmText: isFa ? 'پاک کردن زمان‌بندی' : t('Clear schedule'),
          danger: true,
          onConfirm: () => {
            update(s => {
              s.week = {}
              s.dayPlan = {}
            })
            toast(isFa ? 'زمان‌بندی روزهای هفته پاک شد.' : t('Weekly schedule cleared'))
          },
        })
      }

      const deleteSingleRoutine = (r) => {
        confirmSheet({
          title: isFa ? `حذف روتین «${r.name}»؟` : t('Delete “{0}”?', r.name),
          message: isFa
            ? `این روتین و ${toPersianDigits(r.exercises?.length || 0)} تمرین داخل آن حذف خواهند شد.`
            : t('This routine and its {0} exercises will be deleted.', r.exercises?.length || 0),
          confirmText: isFa ? 'حذف روتین' : t('Delete routine'),
          danger: true,
          onConfirm: () => {
            update(s => { deleteRoutine(s, r.id) })
            toast(isFa ? `روتین «${r.name}» حذف شد.` : t('Routine deleted'))
          },
        })
      }

      return <>
        <Section>
          {/* Fixed Week (S.week) or Rotation (the live queue, lib/sync/queue.js + lib/workout/rotation.js).
              Derived from the queue, never stored. */}
          <Row icon="repeat" iconTint="var(--orange)" title={t('How you train')}>
            {externalQ
              ? <span className="small dim">{t('Rotation')} · {t('Externally managed')}</span>
              : <Segmented className="seg-inline"
                  options={[{ value: 'week', label: t('Fixed Week') }, { value: 'rotation', label: t('Rotation') }]}
                  value={mode} onChange={setScheduleMode} />}
          </Row>
          {/* Rotation chosen with no loop running yet: the loop is built on Plan. */}
          {mode === 'rotation' && !liveQ && <Row icon="calendar" iconTint="var(--orange)" title={t('Build your loop in Plan')}
            accessory="chevron" onClick={() => nav('/plan')} />}
          {/* Monday or Sunday: the Plan list, the Home strip, the calendar grid and every "this
            week" total follow it. Stored as a getDay() index (see lib/i18n/format.js). */}
          <Row icon="calendar" iconTint="var(--orange)" title={t('Week starts on')}>
            <Segmented className="seg-inline"
              options={baseLang(lang) === 'fa' ? [
                { value: SATURDAY, label: t('Saturday') },
                { value: MONDAY, label: t('Monday') },
                { value: SUNDAY, label: t('Sunday') },
              ] : [
                { value: MONDAY, label: t('Monday') },
                { value: SUNDAY, label: t('Sunday') },
              ]}
              value={S?.weekStart === SUNDAY ? SUNDAY : S?.weekStart === SATURDAY ? SATURDAY : baseLang(lang) === 'fa' && S?.weekStart !== MONDAY ? SATURDAY : weekStartOf(S)}
              onChange={v => update(s => { s.weekStart = v })} />
          </Row>
        </Section>
        <Section>
          <Row icon="clipboard" iconTint="var(--green)" title={t('Load starter plan')} accessory="chevron" onClick={starterPlanSheet} />
        </Section>
        <Section
          title={isFa ? 'مدیریت و حذف تمارین' : t('Manage & delete exercises')}
          footer={isFa ? 'می‌توانید روتین‌ها و تمارین را تکی ویرایش یا حذف کنید، یا تمام برنامه را پاک نمایید.' : t('Manage or delete planned routines and exercises.')}
        >
          {routines.length > 0 ? (
            <>
              <Row
                icon="check"
                iconTint="var(--indigo)"
                title={isFa ? 'انتخاب و حذف تمارین خاص' : t('Select & delete specific exercises')}
                subtitle={isFa ? 'باز کردن پنجره انتخاب چندگانه و حذف گزینشی تمارین' : t('Open multi-select sheet to delete specific exercises')}
                accessory="chevron"
                onClick={openExerciseSelectorSheet}
              />
              {routines.map(r => (
                <Row
                  key={r.id}
                  icon="dumbbell"
                  iconTint="var(--blue)"
                  title={r.name || (isFa ? 'روتین بدون نام' : t('Unnamed routine'))}
                  subtitle={isFa ? `${toPersianDigits(r.exercises?.length || 0)} تمرین ثبت شده` : t('{0} exercises', r.exercises?.length || 0)}
                  accessory={
                    <button
                      type="button"
                      className="iconbtn danger text-red-500 hover:text-red-700 p-1"
                      onClick={(e) => {
                        e.stopPropagation()
                        deleteSingleRoutine(r)
                      }}
                      title={isFa ? 'حذف این روتین' : t('Delete routine')}
                      aria-label={isFa ? `حذف روتین ${r.name}` : t('Delete {0}', r.name)}
                    >
                      <Icon name="trash" />
                    </button>
                  }
                  onClick={() => nav(`/plan/routine/${r.id}`)}
                />
              ))}
              <Row
                icon="calendar"
                iconTint="var(--orange)"
                title={isFa ? 'پاک کردن زمان‌بندی روزهای هفته' : t('Clear weekly schedule')}
                subtitle={isFa ? 'برداشتن روتین‌ها از تقویم بدون حذف خود تمرین‌ها' : t('Remove routines from week days')}
                onClick={clearScheduleOnly}
              />
              <Row
                icon="trash"
                iconTint="var(--red)"
                title={isFa ? 'حذف تمام تمارین و روتین‌ها' : t('Delete all routines and exercises')}
                subtitle={isFa ? `حذف کامل ${toPersianDigits(routines.length)} روتین و تمام تمارین` : t('Delete all {0} routines and exercises', routines.length)}
                danger
                onClick={deleteAllRoutines}
              />
            </>
          ) : (
            <Row
              icon="dumbbell"
              iconTint="var(--grey)"
              title={isFa ? 'برنامه تمرینی خالی است' : t('No routines in plan')}
              subtitle={isFa ? 'در حال حاضر هیچ روتین یا تمرینی برای حذف وجود ندارد.' : t('Your plan is currently empty.')}
            />
          )}
        </Section>
      </>
    },

    units: () => <>
      <Section>
        <SelectRow
          icon="globe" iconTint="var(--blue)" title={t('Language')}
          value={lang} onChange={v => update(s => { s.lang = v; s.langAuto = false })}
          options={Object.entries(LANGS).map(([k, name]) => ({
            value: k, label: name,
            subtitle: INSTR_LANGS.includes(k) ? null : t("Exercise instructions aren't translated into this language yet, so they stay in English."),
          }))}
        />
        {ctx.nameLang && <>
          <Row icon="globe" iconTint="var(--purple)" title={t('English exercise names')}
            subtitle={t('Show the English name in parentheses next to the translated one.')}>
            <Switch checked={S.enParens?.[baseLang(lang)] ?? (baseLang(lang) === 'fa' ? false : true)}
              disabled={S.enOnly?.[baseLang(lang)] === true}
              onChange={v => update(s => { s.enParens = { ...(s.enParens || {}), [baseLang(lang)]: v } })} />
          </Row>
          <Row icon="globe" iconTint="var(--purple)" title={t('English names only')}
            subtitle={t('Replace the translated names with the original English ones.')}>
            <Switch checked={S.enOnly?.[baseLang(lang)] === true}
              onChange={v => update(s => { s.enOnly = { ...(s.enOnly || {}), [baseLang(lang)]: v } })} />
          </Row>
        </>}
      </Section>
      <Section footer={t('Switching the unit offers to convert every stored weight.')}>
        <Row icon="scale" iconTint="var(--teal)" title={t('Weight unit')}>
          <Segmented className="seg-inline"
            options={[{ value: 'kg', label: 'kg' }, { value: 'lb', label: 'lb' }]}
            value={S.unit} onChange={v => switchUnit(v)} />
        </Row>
        {/* Display only: one decimal reads fine for plate-loadable numbers, two for anyone whose
            per-side figure lands on .25 or .75, or who loads microplates (issue #139). Nothing is
            stored or rounded differently; lib/i18n/format.js fmtNum just prints what is already there. */}
        <Row icon="ruler" iconTint="var(--teal)" title={t('Weight decimals')} subtitle={t('How precisely weights are shown.')}>
          <Segmented className="seg-inline"
            options={[{ value: 1, label: t('0.5') }, { value: 2, label: t('0.25') }]}
            value={S.wdec === 2 ? 2 : 1} onChange={v => update(s => { s.wdec = v })} />
        </Row>
        {/* Cardio speed (Discord "miles per hour"). Unlike the weight unit this converts nothing:
            speeds stay stored in km/h and only what is shown and typed follows it (lib/progression/speed.js).
            Until chosen it follows the weight unit, so a profile in pounds already reads mph. */}
        <Row icon="figureRun" iconTint="var(--teal)" title={t('Speed unit')}>
          <Segmented className="seg-inline"
            options={[{ value: 'kmh', label: 'km/h' }, { value: 'mph', label: 'mph' }]}
            value={speedUnitOf(S)} onChange={v => update(s => { s.speedUnit = v })} />
        </Row>
        {/* Which formula turns a set into an estimated 1RM (Discord, #155): the exercise page,
            the 1RM chart and records all follow it. Formula names are people, not words. */}
        <SelectRow icon="chart" iconTint="var(--teal)" title={t('1RM formula')}
          value={formulaOf(S)} onChange={v => update(s => { s.oneRmFormula = v })}
          options={[
            { value: 'epley', label: 'Epley', subtitle: t('The common one. A bit generous at higher reps.') },
            { value: 'brzycki', label: 'Brzycki', subtitle: t('More conservative above five reps.') },
            { value: 'lombardi', label: 'Lombardi', subtitle: t('Generous, especially at high reps.') },
            { value: 'oconner', label: FORMULA_NAMES.oconner, subtitle: t('The most conservative of the classics.') },
            { value: 'mayhew', label: 'Mayhew' },
            { value: 'wathan', label: 'Wathan' },
            { value: 'lander', label: 'Lander' },
            { value: 'weighted', label: t('Blend of all'), subtitle: t('Averages seven formulas and reads your RIR when you log it.') },
          ]} />
      </Section>
    </>,

    equipment: () => <EquipmentCard S={S} update={update} />,

    look: () => <>
      <Section footer={DEMO || MOBILE || !user ? undefined : t('synced with your profile')}>
        <Row icon="moon" iconTint="var(--indigo)" title={t('Theme')}>
          <Segmented
            className="seg-inline seg-theme"
            options={[
              { value: 'light', icon: 'sun', 'aria-label': t('Light'), title: t('Light') },
              { value: 'dark', icon: 'moon', 'aria-label': t('Dark'), title: t('Dark') },
              { value: 'system', icon: 'mobile', 'aria-label': t('System'), title: t('System') },
            ]}
            value={S.theme || 'light'}
            onChange={v => update(s => { s.theme = v })}
          />
        </Row>
        <div className="lrow" style={{ flexWrap: 'wrap', rowGap: 12, paddingBottom: 14 }}>
          <span className="lrow-i" style={{ '--tint': 'var(--purple)' }}><Icon name="palette" /></span>
          <span className="lrow-m"><span className="lrow-t">{t('Accent color')}</span></span>
          <span className="lrow-v">{accentLabel(S)}</span>
          <AccentSwatches S={S} update={update} />
        </div>
        {/* How the muscle map is drawn. The exercise drawings follow it until they are set below. */}
        <Row icon="figureStrength" iconTint="var(--teal)" title={t('Body diagram')}>
          <Segmented
            className="seg-inline"
            options={[{ value: 'male', label: t('Male') }, { value: 'female', label: t('Female') }]}
            value={S.body === 'female' ? 'female' : 'male'}
            onChange={v => update(s => { s.body = v })}
          />
        </Row>
        {/* Which figure the exercise animations show where both exist (about 940 exercises; the
            rest are drawn once). Only the picture changes: the exercise and its id stay the same,
            so nothing logged is touched, on this device or any other. */}
        <Row icon="figureStrength" iconTint="var(--teal)" title={t('Exercise drawings')}
          subtitle={t('Where an exercise is drawn on both figures. Your workouts stay exactly as they are.')}>
          <Segmented
            className="seg-inline"
            options={[{ value: 'male', label: t('Male') }, { value: 'female', label: t('Female') }]}
            value={figureOf(S)}
            onChange={v => update(s => { s.exFigure = v })}
          />
        </Row>
      </Section>
      <Section title={t('On Home')}>
        {/* Membership QR codes on Home (views/today/CheckIn.jsx); off = no Home card, no route. */}
        <Row icon="qr" iconTint="var(--blue)" title={t('Gym check-in')}
          subtitle={t('Show a card on Home with your membership QR codes.')}>
          <Switch checked={S.checkIn !== false} onChange={v => update(s => { s.checkIn = v })} />
        </Row>
        {/* The Home summary is optional; hiding it leaves weight logging, history and Stats intact. */}
        <Row icon="scale" iconTint="var(--green)" title={t('Body weight')}
          subtitle={t('Show the body weight card on Home.')}>
          <Switch checked={S.showWeightCard !== false} onChange={v => update(s => { s.showWeightCard = v })} />
        </Row>
        {/* The bar at the top that says the app is offline, kept local, or not synced (#369, #330).
            Here and not under Server & sync, which a phone kept local never shows. Switching it on
            also brings back the no-server line its × hid (#454). */}
        {!DEMO && <Row icon="cloud" iconTint="var(--blue)" title={t('Show connection status')}
          subtitle={t('Off: the bar at the top is hidden. A dot on Home still warns when syncing is stuck.')}>
          <Switch checked={S.connStatus !== false} onChange={v => update(s => { s.connStatus = v; if (v) s.connLocal = true })} />
        </Row>}
      </Section>
    </>,

    data: () => <>
      <Section title={t('Back up')}>
        <Row
          icon="share"
          iconTint="var(--blue)"
          title={t('Export backup (JSON)')}
          subtitle={isExportingBackup ? (lang === 'fa' ? 'در حال آماده‌سازی فایل پشتیبان...' : 'Preparing export...') : (hasMedia ? t('Without photos and videos') : undefined)}
          accessory="chevron"
          onClick={isExportingBackup ? undefined : doExport}
        />
        {hasMedia && (
          <Row
            icon="share"
            iconTint="var(--blue)"
            title={t('Export with photos & videos (.zip)')}
            subtitle={isExportingBackup ? (lang === 'fa' ? 'در حال آماده‌سازی فایل پشتیبان کامل...' : 'Preparing full export...') : undefined}
            accessory="chevron"
            onClick={isExportingBackup ? undefined : doExportZip}
          />
        )}
        {/* 14 is AUTO_BACKUP_KEEP in lib/app/mobile.js, written out because the Settings tests mock
            that module wholesale; mobile.autobackup.test.js pins the two together. */}
        {MOBILE && <Row icon="folder" iconTint="var(--blue)" title={t('Auto-backup on changes')}
          subtitle={autoBackupSubtitle(android && S.autoBackup ? backupDir : null, 14)}>
          <Switch checked={!!S.autoBackup} onChange={v => update(s => { s.autoBackup = v })} />
        </Row>}
        {/* Android only: the system folder picker (#161). iOS shows Documents in Files already. */}
        {MOBILE && android && S.autoBackup && <BackupFolderRow />}
      </Section>
      {MOBILE && android && <HealthConnectCard S={S} toast={toast} update={update} />}
      <Section title={t('Bring data in')}>
        {/* Drag and Drop Dropzone */}
        <div
          onDragOver={e => {
            e.preventDefault()
            e.stopPropagation()
            if (!isDraggingBackup) setIsDraggingBackup(true)
          }}
          onDragEnter={e => {
            e.preventDefault()
            e.stopPropagation()
            setIsDraggingBackup(true)
          }}
          onDragLeave={e => {
            e.preventDefault()
            e.stopPropagation()
            setIsDraggingBackup(false)
          }}
          onDrop={async e => {
            e.preventDefault()
            e.stopPropagation()
            setIsDraggingBackup(false)
            const files = e.dataTransfer?.files
            if (!files || !files.length) return
            const file = files[0]
            const ext = file.name.split('.').pop()?.toLowerCase()
            if (ext === 'fit' || ext === 'gpx' || ext === 'tcx') {
              importSportsWatchFile(file)
              return
            }
            if (ext === 'csv' || ext === 'xml') {
              importFromApp(file)
              return
            }
            if (ext !== 'json' && ext !== 'zip') {
              toast(lang === 'fa'
                ? 'فرمت فایل نامعتبر است. لطفاً فایل پشتیبان (.json/.zip) یا فایل ساعت ورزشی (.fit/.gpx/.tcx) وارد کنید.'
                : 'Invalid file format. Please drop a backup file (.json/.zip) or sports watch file (.fit/.gpx/.tcx).')
              return
            }
            await handleBackupFile(file)
          }}
          onClick={() => fileRef.current?.click()}
          style={{
            margin: '8px 12px 14px',
            padding: '18px 16px',
            borderRadius: 14,
            border: isDraggingBackup
              ? '2px dashed var(--acc)'
              : '1.5px dashed color-mix(in srgb, var(--label-3) 35%, transparent)',
            background: isDraggingBackup
              ? 'color-mix(in srgb, var(--acc) 14%, var(--surface-2))'
              : 'var(--surface-2)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            cursor: 'pointer',
            transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
            textAlign: 'center',
            boxShadow: isDraggingBackup ? '0 0 20px color-mix(in srgb, var(--acc) 25%, transparent)' : 'none',
          }}
        >
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: 12,
              background: isDraggingBackup
                ? 'var(--acc)'
                : 'color-mix(in srgb, var(--teal) 15%, transparent)',
              color: isDraggingBackup ? 'var(--on-acc)' : 'var(--teal)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transform: isDraggingBackup ? 'scale(1.1)' : 'scale(1)',
              transition: 'transform 0.2s ease',
            }}
          >
            <Icon name={isImportingBackup ? 'clock' : (isDraggingBackup ? 'download' : 'folder')} size={20} />
          </div>

          <div>
            <div style={{ fontWeight: 700, fontSize: 13, color: isDraggingBackup ? 'var(--acc)' : 'var(--label)' }}>
              {isImportingBackup
                ? (lang === 'fa' ? 'در حال اعتبارسنجی فایل پشتیبان...' : 'Reading backup...')
                : isDraggingBackup
                  ? (lang === 'fa' ? 'فایل پشتیبان را اینجا رها کنید...' : 'Drop backup file here...')
                  : (lang === 'fa' ? 'کشیدن و رها کردن فایل پشتیبان بیوپاد' : 'Drag & drop backup file (.json or .zip)')}
            </div>
            <div style={{ fontSize: 11, color: 'var(--label-3)', marginTop: 2 }}>
              {lang === 'fa'
                ? 'پشتیبانی از فرمت‌های json.، zip. و فایل‌های ساعت ورزشی fit.، gpx. و tcx.'
                : 'Supports .json, .zip, and sports watch .fit, .gpx, .tcx files'}
            </div>
          </div>
        </div>

        <Row icon="download" iconTint="var(--teal)" title={t('Import backup')} accessory="chevron" onClick={() => fileRef.current.click()} />
        <Row icon="activity" iconTint="var(--acc)"
          title={lang === 'fa' ? 'فایل‌های تخصصی ساعت ورزشی (FIT / GPX / TCX)' : t('Sports watch files (FIT / GPX / TCX)')}
          subtitle={lang === 'fa' ? 'ایمپورت از Garmin، Polar، Coros و Suunto (توان، ضربان ثانیه‌ای و مسیر)' : t('Import from Garmin, Polar, Coros & Suunto (power, HR, track)')}
          accessory="chevron" onClick={() => sportsWatchFileRef.current?.click()} />
        <Row icon="download" iconTint="var(--teal)" title={t('Import from another app')}
          subtitle={t('FitNotes, Strong, Hevy, or body weight from Apple Health')}
          accessory="chevron" onClick={() => importRef.current.click()} />
        <Row icon="key" iconTint="var(--teal)" title={t('Import from Hevy')}
          subtitle={t('Pull your history with a Hevy Pro API key')}
          accessory="chevron" onClick={importFromHevy} />
      </Section>
      {hasMedia && <Section><MediaRow /></Section>}
      <Section>
        <Row icon="trash" iconTint="var(--red)" title={t('Reset everything')} danger onClick={resetEverything} />
      </Section>
      <input ref={fileRef} type="file" accept=".json,.zip,application/json,application/zip" style={{ display: 'none' }} onChange={doImport} />
      <input ref={sportsWatchFileRef} type="file" accept=".fit,.gpx,.tcx" style={{ display: 'none' }}
        onChange={ev => { const f = ev.target.files[0]; if (f) importSportsWatchFile(f); ev.target.value = '' }} />
      {/* Reset after reading so picking the same file twice still fires onChange. */}
      <input ref={importRef} type="file" accept=".csv,.xml,text/csv,text/xml" style={{ display: 'none' }}
        onChange={ev => { const f = ev.target.files[0]; if (f) importFromApp(f); ev.target.value = '' }} />
    </>,

    about: () => {
      const isFa = lang === 'fa'

      return <>
        {/* BioPad App Hero Card */}
        <div
          className="mb-5 p-5 sm:p-6 rounded-3xl relative overflow-hidden transition-all text-center"
          style={{
            background: 'linear-gradient(145deg, rgba(var(--acc-rgb, 99, 102, 241), 0.12) 0%, rgba(16, 185, 129, 0.05) 50%, var(--surface) 100%)',
            border: '1.5px solid rgba(var(--acc-rgb, 99, 102, 241), 0.22)',
            boxShadow: '0 10px 30px -10px rgba(0, 0, 0, 0.08), 0 0 20px rgba(var(--acc-rgb, 99, 102, 241), 0.06)',
          }}
        >
          {/* Ambient Glows */}
          <div
            className="absolute -top-10 -right-10 w-36 h-36 rounded-full pointer-events-none opacity-30 blur-2xl"
            style={{ background: 'var(--acc)' }}
          />
          <div
            className="absolute -bottom-10 -left-10 w-32 h-32 rounded-full pointer-events-none opacity-20 blur-xl"
            style={{ background: 'var(--green)' }}
          />

          <div className="relative z-10 flex flex-col items-center">
            {/* App Icon Badge with active pulsing indicator */}
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center mb-3 shadow-lg relative"
              style={{
                background: 'linear-gradient(135deg, var(--acc), #8b5cf6)',
                color: '#fff',
                boxShadow: '0 8px 24px rgba(99, 102, 241, 0.35)',
              }}
            >
              <Icon name="sparkles" style={{ fontSize: 32 }} />
              <span
                className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-[var(--surface)] flex items-center justify-center"
                style={{ background: 'var(--green)' }}
                title="Active"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-[var(--label-1)] mb-1">
              {isFa ? 'بیو پاد · BioPad' : 'BioPad'}
            </h2>

            <p className="text-[12.5px] text-[var(--label-2)] max-w-xs font-medium leading-relaxed mb-3.5">
              {isFa
                ? 'سامانه هوشمند تمرین، پایش بیومتریک و فیزیولوژی ورزشی'
                : 'Smart Athletic Performance & Biometric Monitoring System'}
            </p>

            {/* Version & Status Badges */}
            <div className="flex flex-wrap items-center justify-center gap-2">
              <span
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold"
                style={{
                  background: 'rgba(var(--acc-rgb, 99, 102, 241), 0.12)',
                  color: 'var(--acc)',
                  border: '1px solid rgba(var(--acc-rgb, 99, 102, 241), 0.25)',
                }}
              >
                <span>{isFa ? `نسخه ${toPersianDigits(__APP_VERSION__)}` : `v${__APP_VERSION__}`}</span>
              </span>

              <span
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold text-emerald-600 dark:text-emerald-400"
                style={{
                  background: 'rgba(16, 185, 129, 0.12)',
                  border: '1px solid rgba(16, 185, 129, 0.25)',
                }}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>{isFa ? 'نسخه رسمی و فعال' : 'Active & Stable'}</span>
              </span>
            </div>
          </div>
        </div>

        {/* 4 Feature Highlights Grid */}
        <div className="grid grid-cols-2 gap-2.5 mb-5">
          {[
            {
              icon: 'sparkles',
              tint: 'var(--acc)',
              title: isFa ? 'مربی هوشمند' : 'AI Coaching',
              desc: isFa ? 'ارزیابی مستمر و راهنمایی تکنیکی' : 'Adaptive guidance & feedback',
            },
            {
              icon: 'chartLine',
              tint: 'var(--blue)',
              title: isFa ? 'پایش فیزیولوژی' : 'Biometrics',
              desc: isFa ? 'آنالیز پیشرفته هایپرتروفی' : 'Volume & muscle progression',
            },
            {
              icon: 'flame',
              tint: 'var(--orange)',
              title: isFa ? 'تغذیه تطبیقی' : 'Nutrition',
              desc: isFa ? 'محاسبه ماکروها و کالری TDEE' : 'Live macros & metabolic balance',
            },
            {
              icon: 'shield',
              tint: 'var(--green)',
              title: isFa ? 'امنیت و حریم خصوصی' : 'Privacy First',
              desc: isFa ? 'ذخیره‌سازی رمزنگاری‌شده داده‌ها' : 'Local-first encrypted data',
            },
          ].map((item, idx) => (
            <div
              key={idx}
              className="p-3.5 rounded-2xl flex flex-col justify-between transition-all border"
              style={{
                background: 'var(--surface)',
                borderColor: 'var(--border)',
              }}
            >
              <div
                className="w-8 h-8 rounded-xl flex items-center justify-center mb-2"
                style={{
                  background: `color-mix(in srgb, ${item.tint} 14%, transparent)`,
                  color: item.tint,
                }}
              >
                <Icon name={item.icon} style={{ fontSize: 17 }} />
              </div>
              <div>
                <div className="text-[12.5px] font-bold text-[var(--label-1)] mb-0.5">{item.title}</div>
                <div className="text-[10.5px] text-[var(--label-3)] leading-snug font-medium">{item.desc}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Updates Section.
            توجه: لینک دریافت اپلیکیشن موقتا برای کاربران فارسی حذف شد.
            در اندروید نیتیو بررسی آپدیت فعال است. */}
        <Section
          title={isFa ? 'به‌روزرسانی و تغییرات برنامه' : t('Updates')}
          footer={isFa
            ? 'به‌روزرسانی‌های بیو پاد به صورت خودکار یا از این بخش قابل بررسی و دریافت است.'
            : (MOBILE ? (android ? t('Releases are checked on gitlab.com. The download is verified against its checksum before the installer opens.') : null) : t('The web app updates together with your server. The Android app installs its own updates from here.'))}>
          <Row icon="info" iconTint="var(--grey)" title={t('Version')} value={(isFa ? 'بیو پاد v' : 'v') + (isFa ? toPersianDigits(__APP_VERSION__) : __APP_VERSION__)} />
          <Row
            icon="sparkles"
            iconTint="var(--acc)"
            title={isFa ? 'امکانات و تغییرات نسخه (Changelog)' : t("What's New in this Version")}
            subtitle={isFa ? 'مشاهده امکانات جدید این نسخه و به‌زودی' : t('See latest updates and upcoming roadmap')}
            accessory="chevron"
            onClick={() => setShowChangelogModal(true)}
          />
          {MOBILE
            ? android && <Row icon="download" iconTint="var(--green)"
                title={updateInfo?.hasUpdate ? (isFa ? `به‌روزرسانی به بیو پاد v${toPersianDigits(updateInfo.latestVersion)}` : t('Update to openGym v{0}', updateInfo.latestVersion)) : t('Check for updates')}
                subtitle={checking ? t('Checking…') : (isFa ? `نسخه فعلی شما v${toPersianDigits(__APP_VERSION__)}` : t('You have v{0}', __APP_VERSION__))}
                accessory="chevron"
                onClick={() => (updateInfo?.hasUpdate ? onUpdateRowClick() : checkNow())} />
            : (!isFa && <Row icon="download" iconTint="var(--green)" title={t('Get the Android app')}
                subtitle={t('Download the APK from opengym.ch')} accessory="chevron"
                onClick={() => window.open('https://opengym.ch/#download', '_blank', 'noopener')} />)}
        </Section>

        {/* "Add to Home screen": not inside the phone app, and not once it is installed. */}
        {!MOBILE && !standalone() && <Section title={t('Tip')}>
          <Row icon="share" iconTint="var(--blue)"
            title={IS_ANDROID ? t('In Chrome: ⋮ menu → Add to Home screen') : t('In Safari: Share → Add to Home Screen')}
            subtitle={(isFa ? 'برای نصب بیو پاد به عنوان یک اپلیکیشن تمام‌صفحه و سریع.' : t('to install openGym as a full-screen app.')) + ' ' + (user ? (isFa ? 'داده‌ها با حساب کاربری شما همگام است.' : t('Your data syncs with your profile. Sign in anywhere and it’s there.')) : (isFa ? 'داده‌ها روی این دستگاه ذخیره می‌شود؛ گاهی پشتیبان بگیرید.' : t('Guest data stays on this device, so export a backup now and then!')))} />
        </Section>}

        {/* Medical disclaimer & refined credits */}
        <div
          className="mt-6 mb-4 p-4 rounded-2xl text-center border"
          style={{
            background: 'var(--surface-2, rgba(0,0,0,0.02))',
            borderColor: 'var(--border)',
          }}
        >
          <div className="text-[11.5px] text-[var(--label-2)] leading-relaxed font-medium mb-2">
            {isFa
              ? 'بیو پاد ابزار پایش سلامت و عملکرد ورزشی است و جایگزین توصیه‌ی مستقیم پزشک نیست.'
              : 'BioPad is an athletic performance & wellness monitoring tool and does not replace medical advice.'}
          </div>
          <div className="text-[11px] text-[var(--label-3)] leading-relaxed">
            <span className="font-bold text-[var(--label-2)]">بیو پاد · BioPad</span> v{__APP_VERSION__}
            <br />
            {isFa ? 'سامانه هوشمند تمرین و مدیریت برنامه ورزشی' : t('free & open source (AGPL v3)')}
            <div className="mt-1 opacity-70">
              Exercise media © Aliaksandr Makatserchyk, Gym visual.
            </div>
          </div>
        </div>

        {showChangelogModal && (
          <ChangelogModal
            isOpen={showChangelogModal}
            onClose={() => setShowChangelogModal(false)}
          />
        )}
      </>
    },

    account: () => {
      const p = profileOf(S, user)
      const completion = calculateProfileCompletion(p)
      const bmi = calculateBMI(p.heightCm, p.weightKg)
      const goalObj = FITNESS_GOALS.find(g => g.id === p.goal) || null
      const specialtyObj = SPECIALTY_OPTIONS.find(s => s.id === p.specialty) || null
      const openAccountSheet = () => {
        useUI.getState().openSheet(close => (
          <AccountInfoSheet S={S} update={update} toast={toast} close={close} isFa={lang === 'fa'} />
        ))
      }
      const openCompletionSheet = () => openComprehensiveAnalysisSheet(0)
      const openHealthSheet = () => {
        useUI.getState().openSheet(close => (
          <HealthConnectModalSheet S={S} update={update} toast={toast} close={close} />
        ))
      }
      const openAvatarPicker = () => {
        useUI.getState().openSheet(close => (
          <AvatarPickerSheet
            selectedId={p.avatarId || 'gym_titan'}
            currentPhoto={p.photoUrl}
            isFa={lang === 'fa'}
            onSelect={avatarId => {
              update(s => withProfileUpdated(s, { avatarId, photoUrl: '' }))
              toast(lang === 'fa' ? 'آواتار ورزشی انتخاب شد' : 'Character avatar selected')
            }}
            onSelectPhoto={photoUrl => {
              update(s => withProfileUpdated(s, { photoUrl }))
              toast(lang === 'fa' ? 'تصویر شخصی ذخیره شد' : 'Custom photo saved')
            }}
            close={close}
          />
        ))
      }

      return <>
        {/* Delband-style Profile & Biometrics Card */}
        <div className="card mb-4 p-4.5 rounded-3xl bg-[var(--surface-card)] border border-black/5 dark:border-white/5 shadow-sm text-start">
          <div className="flex items-center gap-3.5 mb-3.5">
            <div
              role="button"
              tabIndex={0}
              onClick={openAvatarPicker}
              onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openAvatarPicker() } }}
              className="relative shrink-0 cursor-pointer group"
              title={lang === 'fa' ? 'کلیک برای تغییر آواتار یا تصویر پروفایل' : 'Change avatar or profile photo'}
            >
              <CharacterAvatar
                id={p.avatarId || 'gym_titan'}
                src={p.photoUrl}
                size={58}
                ring={true}
              />
              <div className="absolute -bottom-1 -end-1 w-6 h-6 rounded-full bg-[#0284C7] text-white flex items-center justify-center shadow-md border-2 border-[var(--surface-card)] group-hover:scale-110 transition-transform">
                <Icon name="camera" style={{ fontSize: 11 }} />
              </div>
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[17px] font-extrabold text-[var(--label)] truncate">
                  {p.fullName || (user?.name) || (lang === 'fa' ? 'ورزشکار بیوپاد' : 'BioPad Athlete')}
                </span>
                <span className="text-[11px] font-black px-2.5 py-0.5 rounded-full bg-[#0284C7]/15 text-[#0284C7] border border-[#0284C7]/20 shrink-0">
                  {lang === 'fa' ? `${toPersianDigits(completion)}٪ تکمیل` : `${completion}% complete`}
                </span>
              </div>
              <div className="text-[12px] text-[var(--label-2)] mt-0.5 font-medium flex items-center gap-2">
                <span>{p.phone || user?.email || (lang === 'fa' ? 'حساب محلی' : 'Local account')}</span>
                {goalObj && (
                  <>
                    <span>•</span>
                    <span>{lang === 'fa' ? goalObj.labelFa : goalObj.labelEn}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Completion Progress Bar */}
          <div className="w-full bg-black/5 dark:bg-white/10 h-2 rounded-full overflow-hidden mb-3">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#0284C7] to-[#38BDF8] transition-all duration-500"
              style={{ width: `${completion}%` }}
            />
          </div>

          {/* Questionnaire CTA Callout if not 100% */}
          {!(p.fullAnalysisDone || p.deepProfileDone) ? (
            <div
              role="button"
              tabIndex={0}
              onClick={openCompletionSheet}
              onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openCompletionSheet() } }}
              className="p-3 rounded-2xl bg-gradient-to-r from-amber-400/20 via-orange-400/15 to-[#0284C7]/20 border border-amber-400/40 flex items-center justify-between gap-2 cursor-pointer hover:opacity-95 transition-all"
            >
              <div className="min-w-0">
                <div className="text-[12.5px] font-black text-[var(--label)] flex items-center gap-1.5">
                  <Icon name="sparkles" style={{ fontSize: 13, color: '#F59E0B' }} />
                  <span>{lang === 'fa' ? 'تکمیل پروفایل و آنالیز ۱۸ مرحله‌ای بدن' : '18-Step Body & Fitness Analysis'}</span>
                  <span className="text-[10px] font-black px-1.5 py-0.2 rounded-md bg-amber-400 text-stone-950">
                    {lang === 'fa' ? '+۳۰٪ امتیاز' : '+30%'}
                  </span>
                </div>
                <div className="text-[11px] text-[var(--label-2)] mt-0.5 truncate">
                  {lang === 'fa'
                    ? 'چالش‌ها، عضلات تمرکز، آسیب‌ها، قد، وزن هدف و خواب'
                    : 'Challenges, target muscles, injuries & circadian rhythm'}
                </div>
              </div>
              <div className="flex items-center gap-1 text-[11.5px] font-black text-amber-500 shrink-0">
                <span>{lang === 'fa' ? 'شروع آنالیز' : 'Start'}</span>
                <Icon name={lang === 'fa' ? 'chevronLeft' : 'chevronRight'} style={{ fontSize: 12 }} />
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between text-[11px] text-[var(--label-2)] pt-1">
              <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-bold">
                <Icon name="checkCircle" style={{ fontSize: 12 }} />
                <span>{lang === 'fa' ? 'پرونده بیومتریک و آنالیز بدن تکمیل است (۱۰۰٪)' : 'Full analysis 100% complete'}</span>
              </span>
              <button
                type="button"
                onClick={openCompletionSheet}
                className="text-[#0284C7] font-bold hover:underline cursor-pointer"
              >
                {lang === 'fa' ? 'ویرایش آنالیز' : 'Edit analysis'}
              </button>
            </div>
          )}
        </div>

        {/* Section: Biometrics & Physiology (Delband account_info_screen.dart) */}
        <Section title={lang === 'fa' ? 'مشخصات بدنی و فیزیولوژی' : 'Biometrics & Physiology'}>
          <Row
            icon="sparkles"
            iconTint="#0284C7"
            title={lang === 'fa' ? 'آواتار و تصویر پروفایل' : 'Avatar & Profile Picture'}
            subtitle={lang === 'fa' ? 'انتخاب از بانک کاراکترهای ورزشی یا عکس دلخواه' : 'Pick athletic character or upload custom photo'}
            value={p.photoUrl
              ? (lang === 'fa' ? 'عکس شخصی' : 'Custom photo')
              : (AVATAR_CHARACTERS.find(c => c.id === p.avatarId)?.nameFa || (lang === 'fa' ? 'کاراکتر ورزشی' : 'Athletic avatar'))}
            accessory="chevron"
            onClick={openAvatarPicker}
          />
          <Row
            icon="figureStrength"
            iconTint="var(--blue)"
            title={lang === 'fa' ? 'قد' : 'Height'}
            value={p.heightCm > 0 ? (lang === 'fa' ? `${toPersianDigits(p.heightCm)} سانتی‌متر` : `${p.heightCm} cm`) : (lang === 'fa' ? 'ثبت نشده' : 'Not set')}
            accessory="chevron"
            onClick={openAccountSheet}
          />
          <Row
            icon="scale"
            iconTint="var(--acc)"
            title={lang === 'fa' ? 'وزن بدن' : 'Body Weight'}
            value={p.weightKg > 0 ? (lang === 'fa' ? `${toPersianDigits(p.weightKg)} کیلوگرم` : `${p.weightKg} kg`) : (lang === 'fa' ? 'ثبت نشده' : 'Not set')}
            accessory="chevron"
            onClick={openAccountSheet}
          />
          <Row
            icon="chart"
            iconTint="var(--teal)"
            title={lang === 'fa' ? 'شاخص توده‌ی بدنی (BMI)' : 'Body Mass Index (BMI)'}
            subtitle={lang === 'fa' ? bmi.labelFa : bmi.labelEn}
            value={bmi.bmi > 0 ? (lang === 'fa' ? toPersianDigits(bmi.bmi) : String(bmi.bmi)) : '–'}
            accessory={null}
          />
          <Row
            icon="heart"
            iconTint="var(--red)"
            title={lang === 'fa' ? 'گروه خونی' : 'Blood Type'}
            value={p.bloodType || (lang === 'fa' ? 'ثبت نشده' : 'Not set')}
            accessory="chevron"
            onClick={openAccountSheet}
          />
          <Row
            icon="flame"
            iconTint="var(--orange)"
            title={lang === 'fa' ? 'هدف‌گذاری و تعهدات بیوپاد' : 'BioPad Goals & Habits'}
            subtitle={lang === 'fa' ? 'تعریف هدف کلان، ایستگاه‌های ۴گانه و عادات روزانه' : 'Configure North Star, 4-step milestones & daily habits'}
            value={goalObj ? (lang === 'fa' ? goalObj.labelFa : goalObj.labelEn) : (lang === 'fa' ? 'تنظیم هدف' : 'Set goal')}
            accessory="chevron"
            onClick={() => goalSheet()}
          />
          <Row
            icon="figureStrength"
            iconTint="var(--orange)"
            title={lang === 'fa' ? 'آنالیز جامع ۱۸ مرحله‌ای بدن و تمرین' : 'Comprehensive 18-Step Analysis'}
            subtitle={p.fullAnalysisDone
              ? (lang === 'fa' ? 'پرونده بیومتریک و آناتومیک تکمیل است' : 'Biometric & anatomical profile completed')
              : (lang === 'fa' ? 'چالش‌ها، عضلات تمرکز، تجهیزات، آسیب‌ها و وزن هدف' : 'Challenges, muscle focus, equipment, injuries & target weight')}
            value={p.fullAnalysisDone ? (lang === 'fa' ? 'تکمیل شده' : 'Complete') : (lang === 'fa' ? 'شروع آنالیز' : 'Start')}
            accessory="chevron"
            onClick={() => openComprehensiveAnalysisSheet(0)}
          />
          <Row
            icon="trophy"
            iconTint="#F59E0B"
            title={lang === 'fa' ? 'استفاده از مربی اختصاصی' : 'Dedicated Coach'}
            subtitle={p.dedicatedCoachName
              ? (lang === 'fa' ? `مربی منتخب: ${p.dedicatedCoachName}` : `Coach: ${p.dedicatedCoachName}`)
              : (lang === 'fa' ? 'انتخاب مربی رسمی فدراسیون و دریافت برنامه' : 'Pick certified coach for custom plan')}
            value={p.dedicatedCoachName ? (lang === 'fa' ? 'انتخاب شده' : 'Assigned') : (lang === 'fa' ? 'مشاهده مربیان' : 'Browse')}
            accessory="chevron"
            onClick={openDedicatedCoachSheet}
          />
          <Row
            icon="dumbbell"
            iconTint="var(--teal)"
            title={lang === 'fa' ? 'تخصص و رشته‌های ورزشی' : 'Specialty & Sports'}
            subtitle={p.sports?.length ? (lang === 'fa' ? `${toPersianDigits(p.sports.length)} رشته ورزشی انتخاب شده` : `${p.sports.length} sports selected`) : null}
            value={specialtyObj ? specialtyObj.labelFa : (p.specialty || (lang === 'fa' ? 'تعیین نشده' : 'Not set'))}
            accessory="chevron"
            onClick={openAccountSheet}
          />
          <Row
            icon="heart"
            iconTint="#EF4444"
            title={lang === 'fa' ? 'ساعت هوشمند و حسگرهای سلامت' : 'Smartwatch & Health Sensors'}
            subtitle={lang === 'fa' ? 'اتصال به Health Connect، Apple Health، پایش خواب و ضربان قلب' : 'Sync Health Connect, Apple Health, sleep & heart rate'}
            value={lang === 'fa' ? 'مدیریت و اتصال' : 'Connect'}
            accessory="chevron"
            onClick={openHealthSheet}
          />
          <Row
            icon="person"
            iconTint="var(--indigo)"
            title={lang === 'fa' ? 'ویرایش اطلاعات حساب و بیومتریک' : 'Edit Account Info & Biometrics'}
            subtitle={lang === 'fa' ? 'نام، تلفن، ایمیل، تاریخ تولد و مقادیر دقیق' : 'Name, phone, email & exact values'}
            accessory="chevron"
            onClick={openAccountSheet}
          />
        </Section>

        {/* The server: which one, which account, how that stands, "Sync now". A paired phone's
            Admin and Disconnect sit in the same block; a browser's account rows follow in their own. */}
        {user && !DEMO && <ServerSyncSection>
          {MOBILE && <>
            {user.admin && <Row icon="crown" iconTint="var(--indigo)" title={t('Admin dashboard')} accessory="chevron" onClick={() => nav('/admin')} />}
            <AccountIdRow id={user.id} />
            <Row icon="signOut" iconTint="var(--red)" title={t('Disconnect')} danger onClick={disconnect} />
          </>}
        </ServerSyncSection>}

      {/* account (demo and mobile builds have nothing to sign in to) */}
      {!(MOBILE && user) && <Section title={MOBILE ? t('Your data') : DEMO ? t('Demo') : t('Account')}>
        {MOBILE ? <>
          <Row icon="lock" iconTint="var(--acc)" title={t('All data stays on this phone')} subtitle={t('No account, no cloud. Back it up anytime in Data & backup.')} />
          <Row icon="cloud" iconTint="var(--indigo)" title={t('Connect to my server')} subtitle={t('Sync this device to your own self-hosted openGym instead.')} accessory="chevron"
            onClick={connectServer} />
          <KeptChangesRows />
        </> : DEMO ? <>
          <Row icon="info" iconTint="var(--acc)" title={t('You’re in the demo')} subtitle={t('Example data, stored only in this browser. Go wild and change anything you like.')} />
          <Row icon="reset" iconTint="var(--blue)" title={t('Reset demo data')} accessory="chevron"
            onClick={() => confirmSheet({ title: t('Reset demo data?'), message: t('Puts the example plan, workouts and weigh-ins back the way they started.'), confirmText: t('Reset'), onConfirm: () => { resetDemo(); nav('/home'); toast(t('Demo data reset')) } })} />
          <Row icon="rocket" iconTint="var(--indigo)" title={t('Self-host openGym')} subtitle={t('Passkey sign-in, sync across your devices, your own data.')} accessory="chevron"
            onClick={() => window.open(REPO, '_blank', 'noopener')} />
        </> : user ? <>
          {user.admin && <Row icon="crown" iconTint="var(--indigo)" title={t('Admin dashboard')} accessory="chevron" onClick={() => nav('/admin')} />}
          <PasskeysRow state={passkeys.st} changed={credsChanged} />
          <DeviceLinkRow state={passkeys.st} />
          <Row icon="qr" iconTint="var(--blue)" title={t('Pair the mobile app')} subtitle={t('Connect the openGym app on your phone to this account.')} accessory="chevron"
            onClick={() => useUI.getState().openSheet(close => <PairSheet close={close} />)} />
          {pwOn && <PasswordRow version={credsV} />}
          <Row icon="signOut" iconTint="var(--red)" title={t('Sign out')} danger onClick={signOutHere} />
          <Row icon="shield" iconTint="var(--red)" title={t('Sign out everywhere')} subtitle={t('Ends this profile’s sessions on all your devices.')} danger onClick={signOutEverywhere} />
          <AccountIdRow id={user.id} />
        </> : <>
          {isLocalhost() && (
            <Row
              icon="bolt"
              iconTint="#0284C7"
              title="ورود سریع به حساب مدیر لوکال‌هاست"
              subtitle="فعال‌سازی آنی اکانت شایان (مدیر) بدون پسکی و بدون پسورد"
              accessory="chevron"
              onClick={() => loginAsLocalAdmin()}
            />
          )}
          {webauthnOK() ? <>
            <Row icon="plusCircle" iconTint="var(--acc)" title={t('Create passkey profile')} subtitle={t('Keeps your data safe and separate per person.')} accessory="chevron" onClick={registerHere} />
            <Row icon="fingerprint" iconTint="var(--blue)" title={t('Sign in with passkey')} accessory="chevron" onClick={passkeySignIn} />
            {/* The Login screen offers both of these; a guest who skipped it had no way to either from here. */}
            {pwOn && <Row icon="plusCircle" iconTint="var(--orange)" title={t('Create profile with a password')} accessory="chevron" onClick={openPasswordRegister} />}
            {pwOn && <Row icon="key" iconTint="var(--orange)" title={t('Sign in with password')} accessory="chevron" onClick={() => openPasswordSignIn()} />}
            <Row icon="qr" iconTint="var(--blue)" title={t('Use a code from your other device')} accessory="chevron" onClick={openDeviceLinkRedeem} />
            <KeptChangesRows />
          </> : pwOn ? <>
            {/* No passkeys in this browser (plain http on a LAN address, say): a password is the way in. */}
            <Row icon="plusCircle" iconTint="var(--acc)" title={t('Create new profile')} subtitle={t('Keeps your data safe and separate per person.')} accessory="chevron" onClick={openPasswordRegister} />
            <Row icon="key" iconTint="var(--orange)" title={t('Sign in with password')} accessory="chevron" onClick={() => openPasswordSignIn()} />
            <KeptChangesRows />
          </> : <>
            <Row icon="lock" iconTint="var(--grey)" title={t('Passkeys not supported in this browser.')} />
            <KeptChangesRows />
          </>}
        </>}
      </Section>}
      {/* The connection banner already says this to a guest; the line is for when it is switched
          off, or its × hid it (#454). */}
      {!user && !DEMO && !MOBILE && !(showsConnection(S) && showsLocalLine(S)) && <p className="sect-f" style={{ marginTop: -18, marginBottom: 22 }}>{t('Guest mode: your data lives only in this browser.')}</p>}
      </>
    },

    subscription: () => <SubscriptionManagementView />,
  }

  /* ---------------- a page ---------------- */
  if (page && pages[page]) {
    const parent = PAGES[page].parent
    return <div className="narrow" ref={body}>
      <div className="sp-nav">
        {/* Named by what it says ("Settings", "Workout"), so a voice command for the visible
            word finds it; the chevron is hidden from assistive tech. */}
        <button className="sp-back" onClick={back}>
          <Icon name="chevronLeft" /><span>{parent ? t(PAGES[parent].title) : t('Settings')}</span>
        </button>
        <h1 className="sp-title">{t(PAGES[page].title)}</h1>
      </div>
      {pages[page]()}
    </div>
  }

  /* ---------------- the root ---------------- */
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

function SettingsRoot({
  S,
  update,
  ctx,
  preview,
  open,
  user,
  sync,
  home,
  nav: propNav,
  go,
  lang,
  signOutHere,
  toast,
  openComprehensiveAnalysisSheet: propOpenSheet,
  openDedicatedCoachSheet: propOpenCoachSheet,
  openHealthConnectSheet: propOpenHealthConnectSheet,
}) {
  const routerNav = useNavigate()
  const nav = propNav || routerNav
  const [showChangelogModal, setShowChangelogModal] = useState(false)

  const openHealthConnectSheet = propOpenHealthConnectSheet || (() => {
    useUI.getState().openSheet(close => (
      <HealthConnectModalSheet
        S={S}
        update={update}
        toast={toast}
        close={close}
      />
    ))
  })

  const openComprehensiveAnalysisSheet = propOpenSheet || ((stepIndex = null) => {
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
  })

  const openDedicatedCoachSheet = propOpenCoachSheet || (() => {
    useUI.getState().openSheet(close => (
      <DedicatedCoachSheet
        S={S}
        update={update}
        toast={toast}
        close={close}
        isFa={lang === 'fa'}
        user={user}
      />
    ))
  })
  const profile = profileOf(S, user)
  const questionnaireStats = getQuestionnaireStats(profile)
  const isQuestionnaireComplete = Boolean(profile.deepProfileDone || profile.fullAnalysisDone || questionnaireStats.isComplete)
  const ghostCoach = getGhostCoach()
  const isCoach = isCoachUser(user, S)
  const canSeeCoachCard = Boolean(user?.admin || isCoach || ghostCoach)
  const completionPercent = calculateProfileCompletion(profile)
  const bmi = calculateBMI(profile.heightCm, profile.weightKg)
  const goalObj = FITNESS_GOALS.find(g => g.id === profile.goal) || null
  const sub = effectiveSubscription(S?.subscription)
  const allTiers = getActivePlanTiers(S)
  const tier = allTiers[sub.tier] || allTiers.basic || PLAN_TIERS.basic
  // The router's key for this history entry (what useLocation().key reads), taken once.
  const [key] = useState(() => window.history.state?.key || null)
  const [q, setQ] = useState(() => (key && lastQuery.key === key ? lastQuery.q : ''))
  const set = v => { lastQuery = { q: v, key }; setQ(v) }
  const hits = q.trim() ? searchSettings(q, ctx) : null
  // The account card: who this is, and the one line that matters about it.
  const acct = DEMO ? { title: t('Demo'), sub: t('Example data, only in this browser.') }
    : user ? {
      title: user.name || profile.fullName || t('Account'),
      sub: sync && sync.status && sync.status !== 'ok' ? t('Sync needs a look') : MOBILE ? t('Synced with your server') : t('Account, devices and sync'),
    }
    : MOBILE ? { title: profile.fullName || t('This phone'), sub: t('All data stays on this phone') }
    : { title: profile.fullName || t('Guest'), sub: t('Your data lives on this device. Sign in to sync.') }
  const initial = (user?.name || profile.fullName) && !DEMO ? String(user?.name || profile.fullName || '?').trim().charAt(0).toUpperCase() : null
  return <div className="narrow">
    <div className="sp-root-header sp-root-hdr">
      <h1 className="sp-root-title">{t('Settings')}</h1>
      <button className="iconbtn sp-back" onClick={home} aria-label={t('Home')}>
        <Icon name="chevronLeft" /><span className="sr-only">{t('Home')}</span>
      </button>
    </div>
    <div className="sp-search">
      <SearchField value={q} onChange={e => set(e.target.value)} onClear={() => set('')}
        placeholder={t('Search…')} aria-label={t('Search settings')} inputMode="search" enterKeyHint="search" autoComplete="off" />
    </div>
    {hits ? (hits.length ? <Section title={tn('{0} result', '{0} results', hits.length)}>
      {hits.slice(0, 40).map(h => (
        <Row key={h.page + ':' + h.title} icon={h.icon} iconTint={h.tint} title={h.label} subtitle={h.trail} accessory="chevron" onClick={() => go(h)} />
      ))}
    </Section> : <div className="sp-empty">{t('No setting matches “{0}”.', q.trim())}</div>) : <>
      <div className="card card-sleep" style={{ padding: '16px 18px', marginBottom: 16 }}>
        <div className="row between" style={{ gap: 12, alignItems: 'center' }}>
          <div className="row" style={{ gap: 14, alignItems: 'center' }}>
            <span className="card-icon-squircle blue">
              <Icon name="palette" />
            </span>
            <span style={{ fontSize: 16, fontWeight: 700 }}>{t('Theme')}</span>
          </div>
          <Segmented
            className="seg-inline seg-theme"
            options={[
              { value: 'light', icon: 'sun', 'aria-label': t('Light'), title: t('Light') },
              { value: 'dark', icon: 'moon', 'aria-label': t('Dark'), title: t('Dark') },
              { value: 'system', icon: 'mobile', 'aria-label': t('System'), title: t('System') },
            ]}
            value={S.theme || 'light'}
            onChange={v => update(s => { s.theme = v })}
          />
        </div>
      </div>
      <Section>
        <div
          role="button"
          tabIndex={0}
          onClick={() => open('account')}
          onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open('account') } }}
          className="lrow tap sp-acct relative overflow-hidden rounded-3xl p-4.5 bg-gradient-to-br from-white via-white/95 to-sky-50/50 dark:from-[var(--surface-card)] dark:via-[var(--surface-card)] dark:to-sky-950/25 border border-sky-500/15 dark:border-sky-400/15 shadow-sm hover:shadow-md transition-all duration-300 text-start flex flex-col !items-stretch !h-auto cursor-pointer group"
          style={{ minHeight: 'unset' }}
        >
          {/* Subtle Ambient Radial Mesh Aura */}
          <div
            className="pointer-events-none absolute -top-14 -end-14 w-48 h-48 rounded-full blur-2xl opacity-60 dark:opacity-30"
            style={{
              background: `radial-gradient(circle, ${tier.color}35 0%, #38BDF820 50%, transparent 80%)`,
            }}
          />

          {/* Top Identity Row: Avatar, Verified Pip, Title, Subtitle & Plan Tier */}
          <div className="flex items-center justify-between gap-3 w-full relative z-10">
            <div className="flex items-center min-w-0 flex-1">
              {/* Luxury Squircle Avatar with Ring Gradient */}
              <div className="relative shrink-0">
                <div
                  className="rounded-full cursor-pointer hover:scale-105 transition-transform"
                >
                  <CharacterAvatar
                    id={profile.avatarId || 'gym_titan'}
                    src={profile.photoUrl}
                    size={52}
                    ring={true}
                  />
                </div>
              </div>

              {/* Title & Sync Metadata */}
              <div className="lrow-m min-w-0 flex-1 ps-3.5">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="lrow-t text-[17px] font-black text-[var(--label)] tracking-tight truncate">
                    {acct.title}
                  </span>
              
                </div>
                <div className="lrow-s text-[11.5px] text-[var(--label-2)] mt-0.5 flex items-center gap-1.5 font-medium truncate">
                  <span
                    className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                      sync && sync.status && sync.status !== 'ok'
                        ? 'bg-amber-500 animate-pulse'
                        : user
                          ? 'bg-emerald-500'
                          : 'bg-neutral-400'
                    }`}
                  />
                  <span className="truncate">{acct.sub}</span>
                </div>
              </div>
            </div>

            {/* Interactive Subscription / Tier Pill */}
            {/* <div
              role="button"
              tabIndex={0}
              onClick={e => {
                e.stopPropagation()
                open('subscription')
              }}
              onKeyDown={e => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.stopPropagation()
                  e.preventDefault()
                  open('subscription')
                }
              }}
              className="px-2.5 py-1.5 rounded-xl text-[11px] font-black flex items-center gap-1.5 shrink-0 transition-all active:scale-95 shadow-2xs hover:shadow-xs cursor-pointer border"
              style={{
                background: sub.tier === 'basic'
                  ? 'var(--surface-2)'
                  : `linear-gradient(135deg, ${tier.color}22 0%, ${tier.color}10 100%)`,
                color: sub.tier === 'basic' ? 'var(--label-2)' : tier.color,
                borderColor: sub.tier === 'basic' ? 'var(--sep)' : `${tier.color}40`,
              }}
            >
              <Icon name={sub.tier === 'basic' ? 'sparkles' : 'gem'} style={{ fontSize: 11 }} />
              <span>{lang === 'fa' ? tier.titleFa : tier.titleEn}</span>
              {sub.tier === 'basic' && (
                <span className="text-[9.5px] font-bold text-sky-600 dark:text-sky-400 ms-0.5">
                  ({lang === 'fa' ? 'رایگان' : 'Free'})
                </span>
              )}
              <Icon name={lang === 'fa' ? 'chevronLeft' : 'chevronRight'} style={{ fontSize: 9.5 }} className="opacity-70 group-hover:translate-x-[-1px] transition-transform" />
            </div> */}
          </div>

          

          {/* Delband-style Profile Completion Progress Bar */}
          <div className="mt-3.5 pt-3 border-t border-black/5 dark:border-white/10 relative z-10">
            <div className="flex items-center justify-between text-[11px] font-bold mb-1.5">
              <div className="flex items-center gap-1.5 text-[var(--label)]">
                <Icon name="chart" style={{ fontSize: 12 }} className="text-sky-500" />
                <span>{lang === 'fa' ? 'تکمیل پرونده بیومتریک' : 'Biometric Profile Completion'}</span>
              </div>
              <span className="text-[#0284C7] dark:text-sky-400 font-black tabular-nums">
                {lang === 'fa' ? `${toPersianDigits(completionPercent)}٪` : `${completionPercent}%`}
              </span>
            </div>
            <div className="w-full bg-black/5 dark:bg-white/10 h-2 rounded-full overflow-hidden p-[1px]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#0284C7] via-[#38BDF8] to-indigo-500 transition-all duration-700 shadow-xs"
                style={{ width: `${completionPercent}%` }}
              />
            </div>
          </div>

          {/* Delband-style Questionnaire Callout («بهتر بشناسیمت» - آنالیز جامع ۱۸ مرحله‌ای) */}
          {!isQuestionnaireComplete ? (
            <div
              role="button"
              tabIndex={0}
              onClick={e => {
                e.stopPropagation()
                openComprehensiveAnalysisSheet(questionnaireStats.firstIncompleteStep)
              }}
              onKeyDown={e => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.stopPropagation()
                  e.preventDefault()
                  openComprehensiveAnalysisSheet(questionnaireStats.firstIncompleteStep)
                }
              }}
              className="mt-3 p-3.5 rounded-2xl bg-gradient-to-br from-sky-500/15 via-blue-500/10 to-indigo-500/15 border border-sky-500/25 cursor-pointer hover:bg-sky-500/20 active:scale-[0.99] transition-all text-start shadow-xs group/cta relative z-10"
            >
              {/* Header row: Icon + Title and Score Badge */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-7 h-7 rounded-xl bg-sky-500/20 flex items-center justify-center text-sky-600 dark:text-sky-400 shrink-0">
                    <Icon name="sparkles" style={{ fontSize: 13 }} />
                  </span>
                  <span className="text-[12.5px] font-black text-sky-950 dark:text-sky-100 truncate">
                    {lang === 'fa' ? 'پرسشنامه بیوپاد: بهتر بشناسیمت' : 'BioPad Deep Profile Quiz'}
                  </span>
                </div>
                <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-sky-500/20 text-sky-600 dark:text-sky-400 shrink-0 border border-sky-500/25 tabular-nums">
                  {lang === 'fa' ? '+۳۰٪ امتیاز' : '+30%'}
                </span>
              </div>

              {/* Description without truncation */}
              <p className="text-[11.5px] text-[var(--label-2)] mt-2 leading-relaxed font-medium">
                {lang === 'fa'
                  ? 'آنالیز ۱۸ مرحله‌ای فیزیولوژی، ریتم خواب، پنجره کافئین و سابقه تمرین'
                  : '18-step physiology, circadian sleep rhythm, caffeine window & training history'}
              </p>

              {/* Progress bar if partially completed */}
              {questionnaireStats.completedCount > 0 && (
                <div className="mt-2.5 space-y-1">
                  <div className="flex items-center justify-between text-[10px] font-bold text-sky-700 dark:text-sky-300">
                    <span>
                      {lang === 'fa'
                        ? `${toPersianDigits(questionnaireStats.completedCount)} از ${toPersianDigits(questionnaireStats.total)} سوال پاسخ داده شده`
                        : `${questionnaireStats.completedCount} of ${questionnaireStats.total} answered`}
                    </span>
                    <span className="tabular-nums">
                      {lang === 'fa'
                        ? `${toPersianDigits(questionnaireStats.percent)}٪`
                        : `${questionnaireStats.percent}%`}
                    </span>
                  </div>
                  <div className="w-full bg-black/5 dark:bg-white/10 h-1.5 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-sky-500 to-indigo-500 rounded-full transition-all duration-300"
                      style={{ width: `${questionnaireStats.percent}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Footer action row */}
              <div className="mt-2.5 pt-2 border-t border-sky-500/15 flex items-center justify-between gap-2">
                <span className="text-[10.5px] font-medium text-sky-600/85 dark:text-sky-400/85">
                  {questionnaireStats.completedCount > 0
                    ? (lang === 'fa'
                        ? `${toPersianDigits(questionnaireStats.remainingCount)} سوال باقی‌مانده (مرحله ${toPersianDigits(questionnaireStats.firstIncompleteStep + 1)} از ${toPersianDigits(questionnaireStats.total)})`
                        : `${questionnaireStats.remainingCount} questions remaining (Step ${questionnaireStats.firstIncompleteStep + 1}/${questionnaireStats.total})`)
                    : (lang === 'fa'
                        ? `${toPersianDigits(questionnaireStats.total)} سوال جامع • حدود ۴ دقیقه`
                        : `${questionnaireStats.total} quick questions • ~4 min`)}
                </span>
                <div className="flex items-center gap-1.5 text-[11px] font-extrabold px-3 py-1.5 rounded-xl bg-sky-600 text-white shadow-xs shrink-0 group-hover/cta:bg-sky-500 transition-colors">
                  <span>
                    {questionnaireStats.completedCount > 0
                      ? (lang === 'fa' ? 'ادامه پرسشنامه' : 'Continue')
                      : (lang === 'fa' ? 'شروع پرسشنامه' : 'Start')}
                  </span>
                  <Icon name={lang === 'fa' ? 'chevronRight' : 'chevronRight'} style={{ fontSize: 10 }} />
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-3 pt-1 flex items-center justify-between text-[11px] relative z-10">
              <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-bold">
                <Icon name="checkCircle" style={{ fontSize: 12.5 }} />
                <span>
                  {lang === 'fa'
                    ? `پرسشنامه جامع تکمیل شده است (${toPersianDigits(questionnaireStats.total)} از ${toPersianDigits(questionnaireStats.total)})`
                    : `Deep questionnaire complete (${questionnaireStats.total}/${questionnaireStats.total})`}
                </span>
              </span>
              <button
                type="button"
                onClick={e => {
                  e.stopPropagation()
                  openComprehensiveAnalysisSheet(0)
                }}
                className="text-[#0284C7] dark:text-sky-400 font-extrabold hover:underline cursor-pointer flex items-center gap-1"
              >
                <span>{lang === 'fa' ? 'ویرایش پاسخ‌ها' : 'Edit'}</span>
                <Icon name={lang === 'fa' ? 'chevronLeft' : 'chevronRight'} style={{ fontSize: 9 }} />
              </button>
            </div>
          )}
        </div>
      </Section>

      {/* BioPad Special Add-ons & Marketplace Entry Card (Two-Tier, Double Height) */}
      <div className="mb-4">
        <div
          role="button"
          tabIndex={0}
          onClick={e => {
            e.preventDefault()
            open('marketplace')
          }}
          onKeyDown={e => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              open('marketplace')
            }
          }}
          className="w-full text-start p-4 sm:p-4.5 rounded-3xl relative overflow-hidden transition-all hover:scale-[1.01] active:scale-[0.99] border border-black/5 dark:border-white/10 shadow-sm cursor-pointer select-none min-h-[104px] sm:min-h-[114px] flex flex-col justify-between"
          style={{
            background: 'linear-gradient(135deg, rgba(224, 242, 254, 0.85) 0%, rgba(240, 249, 255, 0.7) 50%, rgba(224, 231, 255, 0.85) 100%)',
          }}
        >
          {/* Tier 1: Header Row */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3.5 min-w-0">
              <AddonCube3dSvg size={48} />
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[16px] font-extrabold text-[#17131E] truncate">
                    {lang === 'fa' ? 'افزودنی‌های ویژه‌ی بیوپاد' : 'BioPad Special Add-ons'}
                  </span>
                  <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-[#0284C7]/15 text-[#0284C7] shrink-0 border border-[#0284C7]/20">
                    {lang === 'fa' ? `${toPersianDigits(activeAddonsCount(S))} فعال` : `${activeAddonsCount(S)} active`}
                  </span>
                </div>
                <div className="text-[11.5px] text-[#4A4553] truncate mt-0.5 font-medium">
                  {lang === 'fa'
                    ? 'شخصی‌سازی ماژول‌های هوشمند، پایشگرها و رژیم'
                    : 'Smart modules, health sensors & nutrition'}
                </div>
              </div>
            </div>
          </div>

          {/* Tier 2: Active Chips & Swapped/Reversed Market Action Button */}
          <div className="mt-3 pt-2.5 border-t border-black/5 dark:border-white/10 flex items-center justify-end sm:justify-between gap-2">
            {/* Active module tags preview - hidden on mobile to avoid badge clutter */}
            <div className="hidden sm:flex items-center gap-1.5 overflow-hidden text-[11px] font-bold">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/80 dark:bg-black/30 backdrop-blur-sm text-[#0284C7] border border-[#0284C7]/20">
                <Icon name="drop" style={{ fontSize: 11 }} />
                <span>{lang === 'fa' ? 'آب' : 'Water'}</span>
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/80 dark:bg-black/30 backdrop-blur-sm text-[#8B5E34] border border-[#8B5E34]/20">
                <Icon name="coffee" style={{ fontSize: 11 }} />
                <span>{lang === 'fa' ? 'کافئین' : 'Caffeine'}</span>
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/80 dark:bg-black/30 backdrop-blur-sm text-[#059669] border border-[#059669]/20">
                <Icon name="flame" style={{ fontSize: 11 }} />
                <span>{lang === 'fa' ? 'پروتئین' : 'Protein'}</span>
              </span>
            </div>

            {/* Action Button: Swapped side, Reversed Chevron Arrow */}
            <div className="w-full sm:w-auto flex items-center justify-center sm:justify-start gap-1.5 px-3 py-1.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-extrabold text-[11.5px] shadow-sm shrink-0 transition-transform active:scale-95">
              <span>{lang === 'fa' ? 'جزئیات مارکت' : 'Details & Market'}</span>
                            <Icon name={lang === 'fa' ? 'chevronRight' : 'chevronLeft'} style={{ fontSize: 12 }} />

            </div>
          </div>
        </div>
      </div>

      {/* BioPad Dedicated Coach Card (For All Users) */}
      <div className="mb-4">
        <div
          role="button"
          tabIndex={0}
          onClick={e => {
            e.preventDefault()
            openDedicatedCoachSheet()
          }}
          onKeyDown={e => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              openDedicatedCoachSheet()
            }
          }}
          className="w-full text-start p-4 sm:p-4.5 rounded-3xl relative overflow-hidden transition-all hover:scale-[1.01] active:scale-[0.99] border border-black/5 dark:border-white/10 shadow-sm cursor-pointer select-none min-h-[104px] sm:min-h-[114px] flex flex-col justify-between group"
          style={{
            background: 'linear-gradient(135deg, rgba(254, 243, 199, 0.9) 0%, rgba(254, 249, 195, 0.75) 50%, rgba(254, 215, 170, 0.85) 100%)',
          }}
        >
          {/* Subtle Ambient Radial Mesh Aura */}
          <div
            className="pointer-events-none absolute -top-12 -end-12 w-40 h-40 rounded-full blur-2xl opacity-60 dark:opacity-30"
            style={{
              background: 'radial-gradient(circle, #F59E0B40 0%, #D9770620 50%, transparent 80%)',
            }}
          />

          {/* Tier 1: Header Row */}
          <div className="flex items-center justify-between gap-3 relative z-10">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="shrink-0 p-1 rounded-2xl bg-white/70 dark:bg-black/20 backdrop-blur-xs border border-amber-500/20 shadow-xs">
                <CoachWhistle3dSvg size={44} idPrefix="dedicatedCoachCard" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[16px] font-extrabold text-[#17131E] truncate">
                    {lang === 'fa' ? 'استفاده از مربی اختصاصی' : 'Dedicated Coach Service'}
                  </span>
                  <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-900 dark:text-amber-200 shrink-0 border border-amber-500/30">
                    {profile.dedicatedCoachName
                      ? (lang === 'fa' ? `مربی: ${profile.dedicatedCoachName}` : `Coach: ${profile.dedicatedCoachName}`)
                      : (lang === 'fa' ? 'رسمی فدراسیون' : 'Certified')}
                  </span>
                </div>
                <div className="text-[11.5px] text-[#4A4553] truncate mt-0.5 font-medium">
                  {profile.dedicatedCoachName
                    ? (lang === 'fa' ? 'پایش فعال روند تمرین، تغذیه و آنالیز هفتگی' : 'Active training, nutrition and progress oversight')
                    : (lang === 'fa' ? 'انتخاب مربی رسمی، دریافت برنامه اختصاصی و نظارت مستمر' : 'Pick certified coach for custom plan & continuous feedback')}
                </div>
              </div>
            </div>
          </div>

          {/* Tier 2: Feature Chips & Action Button */}
          <div className="mt-3 pt-2.5 border-t border-amber-900/10 dark:border-white/10 flex items-center justify-end sm:justify-between gap-2 relative z-10">
            {/* Active service tags preview - hidden on mobile to avoid badge clutter */}
            <div className="hidden sm:flex items-center gap-1.5 overflow-hidden text-[11px] font-bold">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/80 dark:bg-black/30 backdrop-blur-sm text-amber-900 dark:text-amber-200 border border-amber-600/20">
                <Icon name="dumbbell" style={{ fontSize: 11 }} />
                <span>{lang === 'fa' ? 'برنامه تمرینی' : 'Workout'}</span>
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/80 dark:bg-black/30 backdrop-blur-sm text-[#059669] border border-[#059669]/20">
                <Icon name="flame" style={{ fontSize: 11 }} />
                <span>{lang === 'fa' ? 'رژیم غذایی' : 'Diet'}</span>
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/80 dark:bg-black/30 backdrop-blur-sm text-[#0284C7] border border-[#0284C7]/20">
                <Icon name="messageSquare" style={{ fontSize: 11 }} />
                <span>{lang === 'fa' ? 'پشتیبانی' : 'Chat'}</span>
              </span>
            </div>

            {/* Action Button: Swapped side, Reversed Chevron Arrow */}
            <div className="w-full sm:w-auto flex items-center justify-center sm:justify-start gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-black text-[11.5px] shadow-sm shrink-0 transition-transform active:scale-95">
              <span>
                {profile.dedicatedCoachName
                  ? (lang === 'fa' ? 'مشاهده و تغییر مربی' : 'View / Change')
                  : (lang === 'fa' ? 'مشاهده لیست مربیان' : 'Browse Coaches')}
              </span>
                            <Icon name={lang === 'fa' ? 'chevronRight' : 'chevronLeft'} style={{ fontSize: 12 }} />

            </div>
          </div>
        </div>
      </div>

      {/* BioPad Smartwatch & Health Connect Card */}
      {/* <div className="mb-4">
        <div
          role="button"
          tabIndex={0}
          onClick={e => {
            e.preventDefault()
            openHealthConnectSheet()
          }}
          onKeyDown={e => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              openHealthConnectSheet()
            }
          }}
          className="w-full text-start p-4.5 rounded-3xl relative overflow-hidden transition-all hover:scale-[1.01] active:scale-[0.99] border border-black/5 dark:border-white/10 shadow-sm cursor-pointer select-none min-h-[114px] flex flex-col justify-between group"
          style={{
            background: 'linear-gradient(135deg, rgba(254, 226, 226, 0.9) 0%, rgba(255, 241, 242, 0.75) 50%, rgba(254, 205, 211, 0.85) 100%)',
          }}
        >
          <div
            className="pointer-events-none absolute -top-12 -end-12 w-40 h-40 rounded-full blur-2xl opacity-60 dark:opacity-30"
            style={{
              background: 'radial-gradient(circle, #EF444440 0%, #E11D4820 50%, transparent 80%)',
            }}
          />

          <div className="flex items-center justify-between gap-3 relative z-10">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="shrink-0 p-2 rounded-2xl bg-white/75 dark:bg-black/20 backdrop-blur-xs border border-rose-500/20 shadow-xs flex items-center justify-center text-rose-500">
                <Icon name="heart" style={{ fontSize: 26 }} />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[16px] font-extrabold text-[#17131E] truncate">
                    {lang === 'fa' ? 'ساعت هوشمند و حسگرهای سلامت' : 'Smartwatch & Health Sensors'}
                  </span>
                  <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-rose-500/15 text-rose-800 dark:text-rose-200 shrink-0 border border-rose-500/25">
                    {lang === 'fa' ? 'Health Connect · Apple Health' : 'Live Sync'}
                  </span>
                </div>
                <div className="text-[11.5px] text-[#4A4553] truncate mt-0.5 font-medium">
                  {lang === 'fa'
                    ? 'پایش خودکار ضربان قلب، مراحل خواب عمیق/REM، گام‌شمار و کالری'
                    : 'Heart rate, sleep stages, daily steps & active calories'}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-3 pt-2.5 border-t border-rose-900/10 dark:border-white/10 flex items-center justify-between gap-2 relative z-10">
            <div className="flex items-center gap-1.5 overflow-hidden text-[11px] font-bold">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/80 dark:bg-black/30 backdrop-blur-sm text-rose-600 border border-rose-500/20">
                <Icon name="heart" style={{ fontSize: 11 }} />
                <span>{lang === 'fa' ? 'ضربان قلب' : 'Heart Rate'}</span>
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/80 dark:bg-black/30 backdrop-blur-sm text-[#0284C7] border border-[#0284C7]/20">
                <Icon name="moon" style={{ fontSize: 11 }} />
                <span>{lang === 'fa' ? 'پایش خواب' : 'Sleep'}</span>
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/80 dark:bg-black/30 backdrop-blur-sm text-[#D97706] border border-[#D97706]/20">
                <Icon name="steps" style={{ fontSize: 11 }} />
                <span>{lang === 'fa' ? 'گام‌شمار' : 'Steps'}</span>
              </span>
            </div>

            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-black text-[11.5px] shadow-sm shrink-0 transition-transform active:scale-95">
              <Icon name={lang === 'fa' ? 'chevronRight' : 'chevronLeft'} style={{ fontSize: 12 }} />
              <span>{lang === 'fa' ? 'اتصال و پایش' : 'Connect & Sync'}</span>
            </div>
          </div>
        </div>
      </div> */}

      {/* BioPad Coach & Trainee Hub Card (Strictly for Coach Role or Admin / Ghost Mode) */}
      {canSeeCoachCard && (
        <div className="mb-4">
          <div
            role="button"
            tabIndex={0}
            onClick={e => {
              e.preventDefault()
              open('trainees')
            }}
            onKeyDown={e => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                open('trainees')
              }
            }}
            className="w-full text-start p-4 sm:p-4.5 rounded-3xl relative overflow-hidden transition-all hover:scale-[1.01] active:scale-[0.99] border border-black/5 dark:border-white/10 shadow-sm cursor-pointer select-none min-h-[104px] sm:min-h-[114px] flex flex-col justify-between"
            style={{
              background: ghostCoach
                ? 'linear-gradient(135deg, rgba(237, 233, 254, 0.92) 0%, rgba(245, 243, 255, 0.8) 50%, rgba(221, 214, 254, 0.92) 100%)'
                : 'linear-gradient(135deg, rgba(209, 250, 229, 0.85) 0%, rgba(236, 253, 245, 0.7) 50%, rgba(224, 231, 255, 0.85) 100%)',
            }}
          >
            {/* Tier 1: Header Row */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <CoachWhistle3dSvg size={48} />
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[16px] font-extrabold text-[#17131E] truncate">
                      {ghostCoach
                        ? (lang === 'fa' ? `پنل مربیگری (${ghostCoach.name})` : `Coach Portal (${ghostCoach.name})`)
                        : (lang === 'fa' ? 'پنل مربی و مدیریت شاگردان' : 'Coach & Trainee Portal')}
                    </span>
                    {ghostCoach ? (
                      <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-900 dark:text-purple-200 shrink-0 border border-purple-500/30">
                        {lang === 'fa' ? 'حالت گوست فعال' : 'Ghost Mode'}
                      </span>
                    ) : (
                      <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-[#059669]/15 text-[#059669] shrink-0 border border-[#059669]/20">
                        {lang === 'fa'
                          ? (user?.admin ? 'دسترسی ادمین' : `${toPersianDigits(profile.coachActiveTrainees || 12)} شاگرد فعال`)
                          : (user?.admin ? 'Admin Access' : '12 active trainees')}
                      </span>
                    )}
                  </div>
                  <div className="text-[11.5px] text-[#4A4553] truncate mt-0.5 font-medium">
                    {ghostCoach
                      ? (lang === 'fa'
                          ? `مشاهده پنل مربی به عنوان «${ghostCoach.name}» (تخصص: ${ghostCoach.specialty || 'بدنسازی'})`
                          : `Viewing coach panel as ${ghostCoach.name}`)
                      : (lang === 'fa'
                          ? 'مدیریت سانس‌ها، پایش پیشرفت و طراحی برنامه تمرینی و تغذیه'
                          : 'Classes, biometric progress & personalized workout plans')}
                  </div>
                </div>
              </div>
            </div>

            {/* Tier 2: Active Chips & Action Button */}
            <div className="mt-3 pt-2.5 border-t border-black/5 dark:border-white/10 flex items-center justify-end sm:justify-between gap-2">
              {/* Feature Chips - hidden on mobile to avoid badge clutter */}
              <div className="hidden sm:flex items-center gap-1.5 overflow-hidden text-[11px] font-bold">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/80 dark:bg-black/30 backdrop-blur-sm text-[#059669] border border-[#059669]/20">
                  <Icon name="personCircle" style={{ fontSize: 11 }} />
                  <span>{lang === 'fa' ? 'شاگردان' : 'Trainees'}</span>
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/80 dark:bg-black/30 backdrop-blur-sm text-[#0284C7] border border-[#0284C7]/20">
                  <Icon name="calendar" style={{ fontSize: 11 }} />
                  <span>{lang === 'fa' ? 'سانس‌ها' : 'Classes'}</span>
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/80 dark:bg-black/30 backdrop-blur-sm text-[#6366F1] border border-[#6366F1]/20">
                  <Icon name="dumbbell" style={{ fontSize: 11 }} />
                  <span>{lang === 'fa' ? 'برنامه شخصی' : 'Plans'}</span>
                </span>
              </div>

              {/* Action Button */}
              <div
                className={`w-full sm:w-auto flex items-center justify-center sm:justify-start gap-1.5 px-3 py-1.5 rounded-xl text-white font-extrabold text-[11.5px] shadow-sm shrink-0 transition-transform active:scale-95 ${
                  ghostCoach ? 'bg-purple-600 hover:bg-purple-700' : 'bg-[#059669] hover:bg-[#047857]'
                }`}
              >
                <span>
                  {ghostCoach
                    ? (lang === 'fa' ? 'مشاهده پنل گوست' : 'Enter Ghost Hub')
                    : (lang === 'fa' ? 'ورود به پنل مربی' : 'Coach Hub')}
                </span>
                                <Icon name={lang === 'fa' ? 'chevronRight' : 'chevronLeft'} style={{ fontSize: 12 }} />

              </div>
            </div>
          </div>
        </div>
      )}

      {/* BioPad Subscription Entry Card */}
      {(() => {
        const sub = S?.subscription || DEFAULT_SUBSCRIPTION
        const currentTiers = getActivePlanTiers(S)
        const tier = currentTiers[sub.tier] || currentTiers.plus || PLAN_TIERS.plus
        const daysLeft = sub.daysLeft ?? (sub.tier === 'basic' ? 0 : (sub.isTrial ? 10 : 0))
        return (
          <div className="mb-4">
            <div
              role="button"
              tabIndex={0}
              onClick={() => open('subscription')}
              onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open('subscription') } }}
              className="w-full text-start p-4 rounded-3xl relative overflow-hidden transition-all hover:scale-[1.01] active:scale-[0.99] border border-black/5 dark:border-white/10 shadow-sm cursor-pointer"
              style={{
                background: `linear-gradient(135deg, ${tier.color}15 0%, var(--surface) 60%, ${tier.color}08 100%)`,
                border: `1.5px solid ${tier.color}35`,
              }}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 shadow-sm relative overflow-hidden"
                    style={{
                      background: `linear-gradient(135deg, ${tier.color}25 0%, ${tier.color}10 100%)`,
                      border: `1px solid ${tier.color}40`,
                    }}
                  >
                    <SubscriptionGem
                      tier={sub.tier}
                      color={tier.color}
                      size={42}
                      interactive={false}
                      autoRotate={true}
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[16px] font-extrabold text-[var(--label)] truncate">
                        {lang === 'fa' ? `اشتراک بیوپاد · ${tier.titleFa}` : `BioPad ${tier.titleEn}`}
                      </span>
                      <span
                        className="text-[10px] font-black px-2.5 py-0.5 rounded-full shrink-0 border"
                        style={{
                          background: `${tier.color}22`,
                          color: tier.color,
                          borderColor: `${tier.color}44`,
                        }}
                      >
                        {sub.tier === 'basic'
                          ? (lang === 'fa' ? 'پلن پایه' : 'Basic Free')
                          : (lang === 'fa' ? `${toPersianDigits(daysLeft)} روز باقی‌مانده` : `${daysLeft}d left`)}
                      </span>
                      {sub.isTrial && (
                        <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 shrink-0">
                          {lang === 'fa' ? 'هدیه' : 'Gift'}
                        </span>
                      )}
                    </div>
                    <div className="text-[11.5px] text-[var(--label-2)] truncate mt-0.5 font-medium">
                      {lang === 'fa' ? tier.taglineFa : tier.taglineEn}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-3 pt-2.5 border-t border-black/5 dark:border-white/10 flex items-center justify-end sm:justify-between gap-2">
                {/* Feature Chips - hidden on mobile to avoid badge clutter */}
                <div className="hidden sm:flex items-center gap-1.5 overflow-hidden text-[11px] font-bold">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/80 dark:bg-black/30 backdrop-blur-sm text-[var(--label-2)] border border-black/5 dark:border-white/10">
                    <Icon name="sparkles" style={{ fontSize: 11, color: tier.color }} />
                    <span>{sub.tier === 'premium' ? (lang === 'fa' ? 'پریمیوم نامحدود' : 'Premium VIP') : sub.tier === 'plus' ? (lang === 'fa' ? 'امکانات پلاس' : 'Plus Tier') : (lang === 'fa' ? 'ارتقا به پلاس' : 'Upgrade')}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/80 dark:bg-black/30 backdrop-blur-sm text-[var(--label-2)] border border-black/5 dark:border-white/10">
                    <span>{sub.autoRenew ? (lang === 'fa' ? 'تمدید خودکار فعال' : 'Auto-renew ON') : (lang === 'fa' ? 'تمدید دستی' : 'Manual')}</span>
                  </span>
                </div>

                <div
                  className="w-full sm:w-auto flex items-center justify-center sm:justify-start gap-1.5 px-3 py-1.5 rounded-xl text-white font-extrabold text-[11.5px] shadow-sm shrink-0 transition-transform active:scale-95"
                  style={{ background: tier.color }}
                >
                  <span>{lang === 'fa' ? (sub.tier === 'basic' ? 'خرید اشتراک' : 'مدیریت اشتراک') : (sub.tier === 'basic' ? 'Upgrade' : 'Manage')}</span>
                                    <Icon name={lang === 'fa' ? 'chevronRight' : 'chevronLeft'} style={{ fontSize: 12 }} />

                </div>
              </div>
            </div>
          </div>
        )
      })()}
      {ROOT_GROUPS.map(g => g.filter(id => pageVisible(id, ctx))).filter(g => g.length).map(g => (
        <Section key={g[0]}>
          {g.map(id => <Row key={id} icon={PAGES[id].icon} iconTint={PAGES[id].tint} title={t(PAGES[id].title)}
            value={preview[id]?.() || null} accessory="chevron" onClick={() => open(id)} className="sp-root-row" />)}
        </Section>
      ))}

      {/* Admin Panel Direct Entry */}
      {(user?.admin || isLocalhost()) && (
        <Section title={lang === 'fa' ? 'مدیریت و کنترل سرور' : 'Administration'}>
          <Row
            icon="crown"
            iconTint="#0284C7"
            title={lang === 'fa' ? 'پنل مدیریت ادمین' : 'Admin dashboard'}
            subtitle={lang === 'fa' ? 'مدیریت کاربران، وضعیت هوش مصنوعی، کدهای دعوت و لاگ‌ها' : 'Users, AI Coach, invites and audit'}
            accessory="chevron"
            onClick={() => nav('/admin')}
            className="sp-root-row"
          />
          <Row
            icon="clipboard"
            iconTint="#F59E0B"
            title={lang === 'fa' ? 'مشاهده پرسشنامه ۱۸ مرحله‌ای (تست ادمین)' : 'View 18-step questionnaire (Admin test)'}
            subtitle={lang === 'fa' ? 'آنالیز فیزیولوژی، ترکیب بدنی و استانداردهای سلامت' : 'Full 18-step body & fitness analysis flow'}
            accessory="chevron"
            onClick={() => openComprehensiveAnalysisSheet(0)}
            className="sp-root-row"
          />
          <Row
            icon="sparkles"
            iconTint="#2563EB"
            title={lang === 'fa' ? 'آنبوردینگ ساخت کاراکتر ۳بعدی (فندق)' : '3D Companion Character Onboarding'}
            subtitle={lang === 'fa' ? 'پیش‌نمایش و شخصی‌سازی کاراکتر کیوت ۳بعدی، نام‌گذاری و انتخاب شخصیت' : 'Create & customize cute 3D companion mascot'}
            accessory="chevron"
            onClick={() => nav('/companion/onboarding')}
            className="sp-root-row"
          />
        </Section>
      )}

      <Section title={lang === 'fa' ? 'اطلاع‌رسانی و نسخه جدید' : 'Updates & Changelog'}>
        <Row
          icon="sparkles"
          iconTint="var(--acc)"
          title={lang === 'fa' ? 'تغییرات و امکانات نسخه جدید (Changelog)' : t("What's New in this Version")}
          subtitle={lang === 'fa' ? 'مشاهده قابلیت‌های اضافه شده و برنامه‌های آینده' : t('See latest updates and upcoming roadmap')}
          accessory="chevron"
          onClick={() => setShowChangelogModal(true)}
          className="sp-root-row"
        />
      </Section>

      {/* Delband-style Logout Button */}
      {user && !DEMO && (
        <div className="mt-6 mb-2">
          <button
            type="button"
            onClick={signOutHere}
            className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-2xl bg-red-500/10 hover:bg-red-500/15 text-red-600 dark:text-red-400 font-extrabold text-[13px] transition-all border border-red-500/20 active:scale-[0.98] cursor-pointer"
          >
            <Icon name="signOut" style={{ fontSize: 16 }} />
            <span>{lang === 'fa' ? 'خروج از حساب' : t('Sign out')}</span>
          </button>
        </div>
      )}

      {/* Delband-style Medical Disclaimer & Version Note */}
      <div className="text-center text-[11px] text-[var(--label-3)] py-3 px-4 leading-relaxed font-medium">
        {lang === 'fa'
          ? 'نسخه‌ی ۱٫۸٫۰ — بیوپاد ابزار پایش سلامت و عملکرد ورزشی است و جایگزین توصیه‌ی مستقیم پزشک نیست.'
          : 'BioPad is a health & athletic performance monitoring tool and does not replace medical advice.'}
      </div>
      <div className="dim small sp-version">{lang === 'fa' ? 'بیو پاد · BioPad v' + __APP_VERSION__ : 'openGym v' + __APP_VERSION__}</div>

      {showChangelogModal && (
        <ChangelogModal
          isOpen={showChangelogModal}
          onClose={() => setShowChangelogModal(false)}
        />
      )}
    </>}
  </div>
}

// The whole point is that the two scales are one judgement counted from opposite ends, and a
// paragraph is a bad way to say that — the conversion table shows it in one look. Reading down
// a column is the answer to "what do I put here", so the numbers get their own aligned columns.
const EFFORT_ROWS = [
  ['0', '10', 'Nothing left, went to failure'],
  ['1', '9', 'One more rep in the tank'],
  ['2', '8', 'Two more reps'],
  ['3', '7', 'Three more reps'],
  ['4+', '≤6', 'Easy, warm-up territory'],
]
// RIR 2 / RPE 8: the row a working set usually lands on — the anchor the others are read
// against. Not where the stepper starts; + walks up from the bottom of the scale.
const EFFORT_TYPICAL = 2


// Download progress sheet — receives a ref callback that exposes a (received, total) setter.
// Uses forwardRef so the caller can push byte counts in without re-rendering the whole Settings tree.
const DownloadProgress = forwardRef(function DownloadProgress(_, ref) {
  const [pct, setPct] = useState(0)
  const [text, setText] = useState(t('Starting download…'))
  // Expose a setter the caller can invoke directly
  if (ref) ref(function update(received, total) {
    if (total > 0) {
      const p = Math.min(100, Math.round((received / total) * 100))
      setPct(p)
      setText(t('{0} %', p))
    } else {
      setText(t('{0} MB', (received / 1_000_000).toFixed(1)))
    }
  })
  return (
    <div style={{ textAlign: 'center', padding: '8px 0' }}>
      <h3>{t('Downloading update…')}</h3>
      <div style={{ margin: '16px 0', height: 6, borderRadius: 3, background: 'var(--fill-3)', overflow: 'hidden' }}>
        <div style={{ height: '100%', width: pct + '%', background: 'var(--acc)', borderRadius: 3, transition: 'width .2s' }} />
      </div>
      <div className="muted small">{text}</div>
    </div>
  )
})

// Settings → Sound (#306): every end-of-rest sound, each played as it is picked so you hear it
// before the next rest does. The sheet stays open for the next one; Done closes it. Stored as
// S.restSound, with S.classicChime kept for an app from before (lib/workout/rest-sounds.js restSoundOf).
const REST_SOUND_LABEL = { chime: 'Chime (louder)', classic: 'Classic beeps', bell: 'Bell', beep: 'Beep-beep', whistle: 'Whistle', soft: 'Soft' }
const REST_SOUND_HINT = {
  classic: 'The quieter three-beep sound from before 1.3.9, instead of the louder chime.',
  bell: 'Ding-dong. Rest is over, class is in.',
  beep: 'Your sports watch, calling you back.',
  whistle: 'Coach wants you back on the bar.',
  soft: 'Gentle, for headphones or a quiet room.',
}
export function pickRestSound(id) {
  unlock(true)
  useStore.getState().update(s => { s.restSound = id; s.classicChime = id === 'classic' })
  chime(true, id)
}
export function RestSoundSheet({ close }) {
  const S = useStore(s => s.S)
  const cur = restSoundOf(S)
  return <>
    <h3>{t('Sound')}</h3>
    <div className="muted small" style={{ marginBottom: 12 }}>{t('Tap one to hear it.')}</div>
    <Section>
      {REST_SOUND_IDS.map(id => <Row key={id} icon={id === cur ? 'speaker' : 'play'} iconTint="var(--pink)" title={t(REST_SOUND_LABEL[id])}
        subtitle={REST_SOUND_HINT[id] ? t(REST_SOUND_HINT[id]) : null} accessory={id === cur ? 'check' : 'none'}
        onClick={() => pickRestSound(id)} />)}
    </Section>
    <div style={{ height: 14 }} />
    <Button variant="primary" onClick={close}>{t('Done')}</Button>
  </>
}
const restSoundSheet = () => useUI.getState().openSheet(close => <RestSoundSheet close={close} />)

function effortHelpSheet() {
  useUI.getState().openSheet(close => <>
    <h3>{t('Effort per set')}</h3>
    <div className="muted small" style={{ lineHeight: 1.5 }}>
      {t('How hard a set was, logged next to weight and reps. Two scales for the same judgement, counted from opposite ends.')}
    </div>
    <div className="efftbl">
      <div className="r hd"><span className="n">{t('RIR')}</span><span className="n">{t('RPE')}</span><span className="f">{t('How it felt')}</span></div>
      {EFFORT_ROWS.map(([rir, rpe, feel], i) => (
        <div key={rir} className={'r' + (i === EFFORT_TYPICAL ? ' on' : '')}>
          <span className="n">{rir}</span><span className="n">{rpe}</span><span className="f">{t(feel)}</span>
        </div>
      ))}
    </div>
    <div className="dim small" style={{ lineHeight: 1.5, display: 'grid', gap: 8 }}>
      <div>{t('RIR counts the reps you left in the tank; RPE reads the same effort off a 10-point scale, so RPE ≈ 10 − RIR. Pick whichever you already think in.')}</div>
      <div>{t('The highlighted row is where most working sets land. Sets you have already logged keep their own scale, and nothing else reads the value, so progression and estimated 1RM are unaffected.')}</div>
    </div>
    <div style={{ height: 8 }} />
  </>)
}

function NotificationsCard({ S, update, toast }) {
  if (MOBILE) return <MobileReminderCard S={S} update={update} toast={toast} />
  return <PushCard S={S} update={update} toast={toast} />
}

// Mobile build: the reminder is a native local notification scheduled on planned weekdays —
// no push server involved. The schedule itself is (re)synced by the store on every persist;
// this card only owns the OS permission prompt when the switch turns on.
function MobileReminderCard({ S, update, toast }) {
  const setReminder = patch => update(s => { s.reminder = { ...(s.reminder || DEF.reminder), ...patch, tz: localTZ() } })
  const toggle = async () => {
    const on = !S.reminder?.on
    if (on) {
      const ok = await syncReminder({ ...S, reminder: { ...(S.reminder || DEF.reminder), on: true } }, true)
      if (!ok) { toast(t('Could not change notification settings')); return }
    }
    setReminder({ on })
  }
  return (
    <>
      <Section title={t('Notifications')}
        footer={S.reminder?.on ? t('Reminds you at this time on days that have a routine planned.') + nudgeNote(S) : null}>
      <Row icon="calendar" iconTint="var(--orange)" title={t('Workout day reminder')}>
        <Switch checked={!!S.reminder?.on} onChange={toggle} />
      </Row>
      {S.reminder?.on && (
        <Row icon="clock" iconTint="var(--purple)" title={t('Reminder time')}>
          <input type="time" className="timef" value={S.reminder?.time || DEF.reminder.time}
            onChange={e => setReminder({ time: e.target.value })} />
        </Row>
      )}
      {S.reminder?.on && (
        <Row icon="sun" iconTint="var(--amber)" title={t('Morning recovery check-in')}>
          <Switch checked={S.reminder?.morningCheckIn !== false} onChange={() => setReminder({ morningCheckIn: S.reminder?.morningCheckIn === false ? true : false })} />
        </Row>
      )}
      {S.reminder?.on && S.reminder?.morningCheckIn !== false && (
        <Row icon="clock" iconTint="var(--blue)" title={t('Check-in time')}>
          <input type="time" className="timef" value={S.reminder?.morningTime || '07:30'}
            onChange={e => setReminder({ morningTime: e.target.value })} />
        </Row>
      )}
      {S.reminder?.on && <NudgeRows S={S} setReminder={setReminder} />}
    </Section>
    <WaterReminderSection S={S} setReminder={setReminder} />
  </>
)
}

// The missed-workout nudge (lib/app/nudge.js): a switch and its tone, under the reminder they ride
// on — the server sends it with the same push (or the phone schedules it beside the reminder).
function NudgeRows({ S, setReminder }) {
  const r = S.reminder || {}
  return <>
    <Row icon="bell" iconTint="var(--red)" title={t('Nudge me when I skip a planned workout')}>
      <Switch checked={!!r.nudge} onChange={() => setReminder({ nudge: !r.nudge })} />
    </Row>
    {r.nudge && (
      <SelectRow icon="chat" iconTint="var(--blue)" title={t('Nudge tone')}
        value={toneOf(r)} onChange={v => setReminder({ tone: v })}
        options={NUDGE_TONES.map(k => ({ value: k, label: toneLabel(k), subtitle: t(NUDGE_COPY[k].title) }))} />
    )}
  </>
}
const toneLabel = k => k === 'guilt' ? t('Guilt trip') : k === 'drill' ? t('Drill sergeant') : t('Friendly')
const nudgeNote = S => S.reminder?.nudge
  ? ' ' + t('One nudge in the evening of a planned day with nothing logged, between 20:00 and 21:30. After 3 missed days in a row it goes quiet until your next workout.')
  : ''

function PushCard({ S, update, toast }) {
  const [on, setOn] = useState(false)
  const [busy, setBusy] = useState(false)
  const supported = pushSupported()

  // "On" means the server holds this browser's subscription, not merely that the browser has
  // one: a row the instance dropped (dead send, rebuilt db.json) left the switch on with nothing
  // ever arriving. syncPushSubscription re-registers on the way; if the server cannot be asked
  // (offline), the browser's side is the best answer available.
  useEffect(() => {
    if (!supported) return
    let gone = false
    syncPushSubscription()
      .then(ok => { if (!gone) setOn(ok) })
      .catch(() => navigator.serviceWorker.ready.then(reg => reg.pushManager.getSubscription()).then(sub => { if (!gone) setOn(!!sub) }).catch(() => {}))
    return () => { gone = true }
  }, [supported])

  const toggle = async v => {
    setBusy(true)
    try {
      if (!v) { await disablePush(); setOn(false); toast(t('Notifications off')) }
      else { await enablePush(); setOn(true); toast(t('Notifications on')) }
    } catch (e) { toast(e.message || t('Could not change notification settings')) }
    setBusy(false)
  }
  const test = async () => {
    try { await sendTestPush(); toast(t('Test sent! Should pop up any second')) }
    catch (e) { toast(e.message || t('Test failed')) }
  }

  if (!supported) return (
    <Section title={t('Notifications')}>
      <Row icon="bellSlash" iconTint="var(--grey)" title={t('Not supported in this browser.')} />
    </Section>
  )

  return <>
    <Section
      title={t('Notifications')}
      footer={on && S.reminder?.on
        ? t("Only sent on days you have a routine planned and haven't logged a workout yet.") +
          (S.reminder?.tz ? ' ' + t('Timezone: {0} (auto-detected, updates if you travel).', S.reminder.tz) : '') +
          nudgeNote(S)
        : null}
    >
      <Row icon="bell" iconTint="var(--red)" title={t('Push notifications')} subtitle={t('Rest-timer alerts, even if openGym is closed.')}>
        <Switch checked={on} disabled={busy} onChange={toggle} />
      </Row>
      {on && (
        <Row icon="calendar" iconTint="var(--orange)" title={t('Workout day reminder')}>
          <Switch checked={!!S.reminder?.on} onChange={() => update(s => { s.reminder = { ...(s.reminder || DEF.reminder), on: !s.reminder?.on, tz: localTZ() } })} />
        </Row>
      )}
      {on && S.reminder?.on && (
        <Row icon="clock" iconTint="var(--purple)" title={t('Reminder time')}>
          <input type="time" className="timef" value={S.reminder?.time || DEF.reminder.time}
            onChange={e => update(s => { s.reminder = { ...(s.reminder || DEF.reminder), time: e.target.value, tz: localTZ() } })} />
        </Row>
      )}
      {on && S.reminder?.on && (
        <Row icon="sun" iconTint="var(--amber)" title={t('Morning recovery check-in')}>
          <Switch checked={S.reminder?.morningCheckIn !== false} onChange={() => update(s => { s.reminder = { ...(s.reminder || DEF.reminder), morningCheckIn: s.reminder?.morningCheckIn === false ? true : false, tz: localTZ() } })} />
        </Row>
      )}
      {on && S.reminder?.on && S.reminder?.morningCheckIn !== false && (
        <Row icon="clock" iconTint="var(--blue)" title={t('Check-in time')}>
          <input type="time" className="timef" value={S.reminder?.morningTime || '07:30'}
            onChange={e => update(s => { s.reminder = { ...(s.reminder || DEF.reminder), morningTime: e.target.value, tz: localTZ() } })} />
        </Row>
      )}
      {on && S.reminder?.on && (
        <NudgeRows S={S} setReminder={patch => update(s => { s.reminder = { ...(s.reminder || DEF.reminder), ...patch, tz: localTZ() } })} />
      )}
    </Section>
    <WaterReminderSection S={S} setReminder={patch => update(s => { s.reminder = { ...(s.reminder || DEF.reminder), ...patch, tz: localTZ() } })} />
    {on && <div style={{ marginTop: -12, marginBottom: 22 }}><Button size="sm" icon="bell" onClick={test}>{t('Send test notification')}</Button></div>}
  </>
}

function WaterReminderSection({ S, setReminder }) {
  const r = S.reminder || {}
  const lang = getLang()
  const isFa = baseLang(lang) === 'fa'
  const isWaterOn = !!r.waterReminder
  const intervalHours = r.waterIntervalHours || 2
  const startTime = r.waterStartTime || '08:00'
  const endTime = r.waterEndTime || '22:00'

  return (
    <Section
      title={isFa ? 'یادآور نوشیدن آب و هیدراتاسیون' : 'Hydration & Water Reminder'}
      footer={
        isWaterOn
          ? (isFa
              ? `ارسال اعلان منظم هر ${toPersianDigits(intervalHours)} ساعت از ${toPersianDigits(startTime)} الی ${toPersianDigits(endTime)} برای تامین آب مورد نیاز عضلات.`
              : `Periodic water alerts every ${intervalHours} hours between ${startTime} and ${endTime}.`)
          : null
      }
    >
      <Row
        icon="drop"
        iconTint="#0284C7"
        title={isFa ? 'یادآور نوشیدن آب در طول روز' : 'Daily Water Reminder'}
        subtitle={isFa ? 'اعلان منظم برای نوشیدن آب و حفظ شادابی' : 'Stay hydrated with smart periodic reminders'}
      >
        <Switch
          checked={isWaterOn}
          onChange={v => setReminder({ waterReminder: v })}
        />
      </Row>

      {isWaterOn && (
        <>
          <SelectRow
            icon="timer"
            iconTint="var(--teal)"
            title={isFa ? 'فاصله زمانی یادآوری' : 'Reminder interval'}
            value={String(intervalHours)}
            onChange={v => setReminder({ waterIntervalHours: Number(v) })}
            options={[
              { value: '1', label: isFa ? 'هر ۱ ساعت' : 'Every 1 hour' },
              { value: '1.5', label: isFa ? 'هر ۱٫۵ ساعت' : 'Every 1.5 hours' },
              { value: '2', label: isFa ? 'هر ۲ ساعت (پیشنهادی)' : 'Every 2 hours (Recommended)' },
              { value: '2.5', label: isFa ? 'هر ۲٫۵ ساعت' : 'Every 2.5 hours' },
              { value: '3', label: isFa ? 'هر ۳ ساعت' : 'Every 3 hours' },
            ]}
          />

          <Row
            icon="clock"
            iconTint="var(--purple)"
            title={isFa ? 'بازه زمانی فعال (شروع و پایان)' : 'Active hours'}
            subtitle={isFa ? 'در ساعات خواب هیچ اعلانی ارسال نخواهد شد' : 'No alerts during quiet sleep hours'}
          >
            <div className="flex items-center gap-1.5" dir="ltr">
              <input
                type="time"
                className="timef"
                value={startTime}
                onChange={e => setReminder({ waterStartTime: e.target.value })}
              />
              <span className="text-[12px] text-[var(--label-3)] font-bold px-1">{isFa ? 'تا' : 'to'}</span>
              <input
                type="time"
                className="timef"
                value={endTime}
                onChange={e => setReminder({ waterEndTime: e.target.value })}
              />
            </div>
          </Row>
        </>
      )}
    </Section>
  )
}

// Equipment profiles ("Home", "Gym", ...) — each an id/name/eq-list; the active one filters
// the Library, exercise picker, and flags routine entries that need something outside it
// (see lib/exercise/equipment.js). Purely local/synced state — no server changes needed.
// What the chosen accent is called: a preset's colour name, or the user's own.
function accentLabel(S) {
  const k = accentKey(S)
  return k === CUSTOM ? t('Your own color') : t(ACCENT_NAMES[k] || 'Green')
}

/**
 * The presets, then one swatch for a colour of the user's own (lib/app/accent.js). With no colour
 * of their own yet it is a rainbow ring, and a tap opens the system colour picker straight away.
 * Once there is one it is filled with it: a tap picks it again (it is kept while a preset is
 * chosen), and a tap on it while it is the accent opens the picker to change it. The picker is
 * the native <input type="color"> laid over the swatch, so the tap that opens it is the user's
 * own, which iOS Safari and the Android WebView both want.
 */
// How long the colour picker has to rest before a colour is saved, when the browser sends no
// `change` at the end (it should, once the picker closes).
const OWN_COLOR_SETTLE_MS = 400

function AccentSwatches({ S, update }) {
  const key = accentKey(S)
  const own = cleanHex(S.accentCustom)
  const onCustom = key === CUSTOM
  const pickPreset = k => { update(s => { s.accent = k }); setRestAccent(k) }
  const pickOwn = hex => {
    const c = cleanHex(hex)
    if (!c || (onCustom && c === own)) return
    update(s => { s.accent = CUSTOM; s.accentCustom = c })
    setRestAccent(c)
  }
  // The picker sends a colour for every step of a drag (React's onChange is the `input` event).
  // Those only repaint the page; the colour is saved, synced and sent to the native countdown
  // once: on the picker's `change`, after it has rested a moment, or when Settings closes.
  const inputRef = useRef(null)
  const pending = useRef(null)
  const timer = useRef(0)
  const pickOwnRef = useRef(pickOwn)
  pickOwnRef.current = pickOwn
  const commit = () => {
    clearTimeout(timer.current)
    const c = pending.current
    pending.current = null
    if (c) pickOwnRef.current(c)
  }
  const preview = hex => {
    const c = cleanHex(hex)
    if (!c) return
    const de = document.documentElement
    applyAccent(de, c, de.dataset.theme)
    pending.current = c
    clearTimeout(timer.current)
    timer.current = setTimeout(commit, OWN_COLOR_SETTLE_MS)
  }
  const hasInput = !(own && !onCustom)
  useEffect(() => {
    const el = inputRef.current
    if (!el) return
    const onChange = () => { pending.current = cleanHex(el.value) || pending.current; commit() }
    el.addEventListener('change', onChange)
    return () => el.removeEventListener('change', onChange)
  }, [hasInput]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => commit, []) // eslint-disable-line react-hooks/exhaustive-deps
  // The input is not controlled (React would put the saved colour back after every drag step);
  // a colour changed elsewhere (sync, another tab) is put in by hand.
  useEffect(() => {
    if (!pending.current && inputRef.current) inputRef.current.value = own || '#30d158'
  }, [own])
  const ownLabel = t('Your own color')
  const grey = own && isGrey(own)
  const notes = own && onCustom ? [
    adjustedIn(own, 'dark') && (grey ? t('Greys show lighter in dark mode, so buttons don’t look switched off.') : t('A touch lighter in dark mode, so you can still read it.')),
    adjustedIn(own, 'light') && (grey ? t('Greys show darker in light mode, so buttons don’t look switched off.') : t('A touch darker in light mode, so you can still read it.')),
  ].filter(Boolean) : []
  return <>
    <div className="swatches" style={{ flexBasis: '100%', paddingInlineStart: 41 }}>
      {Object.entries(ACCENTS).map(([k, c]) => (
        <button key={k} className={'swatch' + (key === k ? ' on' : '')}
          style={{ background: c }} onClick={() => pickPreset(k)} aria-label={t(ACCENT_NAMES[k] || k)} />
      ))}
      {!hasInput
        ? <button className="swatch swatch-own" style={{ background: own }} onClick={() => pickOwn(own)} aria-label={ownLabel} />
        : <span className={'swatch swatch-own' + (own ? ' on' : ' unset')} style={own ? { background: own, color: inkOn(own) } : undefined}>
          {own ? <Icon name="pencil" /> : <Icon name="plus" />}
          <input ref={inputRef} type="color" className="swatch-input" defaultValue={own || '#30d158'}
            onChange={e => preview(e.target.value)}
            aria-label={own ? t('Change your own color') : t('Pick your own color')} />
        </span>}
    </div>
    {notes.map(n => <span key={n} className="lrow-s swatch-note" style={{ flexBasis: '100%', paddingInlineStart: 41 }}>{n}</span>)}
  </>
}

function EquipmentCard({ S, update }) {
  const profiles = S.equipProfiles || []
  const remove = p => confirmSheet({
    title: t('Delete profile?'), message: t('"{0}" and its equipment list will be removed.', p.name),
    confirmText: t('Delete'), danger: true,
    onConfirm: () => update(s => {
      s.equipProfiles = (s.equipProfiles || []).filter(x => x.id !== p.id)
      if (s.activeEquipId === p.id) s.activeEquipId = (s.equipProfiles[0] && s.equipProfiles[0].id) || null
    }),
  })
  // The plates you own, per unit (lib/workout/plates.js) — what the set rows' plate lines load from.
  const plateSummary = ownsPlates(S)
    ? inventoryFor(S).map(p => fmtPlate(p.w) + '×' + p.n).join(' · ') || t('None')
    : t('Standard set. Tap to count the pairs you own.')
  // The dumbbells you own, per unit (lib/exercise/dumbbells.js): what dumbbell lifts step and progress over.
  const bells = dumbbellsOf(S)
  const dumbbellSummary = bells.length
    ? bells.map(fmtPlate).join(' · ')
    : t('Any weight. Tap to list the ones you own.')
  return <Section title={t('Equipment')} footer={t('Filters the exercise library and picker, and flags routine exercises that need something you don’t have in the active profile.')}>
    <Row icon="plate" iconTint="var(--orange)" title={t('Plates')} subtitle={plateSummary} accessory="chevron" onClick={() => plateInventorySheet()} />
    <Row icon="dumbbell" iconTint="var(--teal)" title={t('Dumbbells')} subtitle={dumbbellSummary} accessory="chevron" onClick={() => dumbbellInventorySheet()} />
    <Row icon="kettlebell" iconTint="var(--acc)" title={t('Filter by equipment')}>
      <Switch checked={!!S.equipFilterOn} onChange={v => update(s => {
        s.equipFilterOn = v
        if (v && (!s.equipProfiles || s.equipProfiles.length === 0)) {
          const def = newProfile(t('General equipment'))
          s.equipProfiles = [def]
          s.activeEquipId = def.id
        }
      })} />
    </Row>
    {profiles.length > 0 && <SelectRow icon="house" iconTint="var(--blue)" title={t('Active profile')}
      value={S.activeEquipId || (profiles[0] && profiles[0].id) || ''} onChange={v => update(s => { s.activeEquipId = v })}
      options={profiles.map(p => ({ value: p.id, label: p.name }))} />}
    {profiles.length === 0 && (
      <Row icon="house" iconTint="var(--teal)" title={t('General equipment')}
        subtitle={t('Tap to configure your general equipment')} accessory="chevron"
        onClick={() => {
          const def = newProfile(t('General equipment'))
          update(s => {
            s.equipProfiles = [def]
            s.activeEquipId = def.id
            s.equipFilterOn = true
          })
          equipmentProfileSheet(def)
        }}
      />
    )}
    {profiles.map(p => (
      <Row key={p.id} icon="house" iconTint="var(--teal)" title={p.name}
        subtitle={t('{0} equipment types', p.equipment.length)} accessory="chevron"
        onClick={() => equipmentProfileSheet(p)}>
        <button className="iconbtn" aria-label={t('Delete')} onClick={ev => { ev.stopPropagation(); remove(p) }}><Icon name="trash" /></button>
      </Row>
    ))}
    <Row icon="plus" iconTint="var(--acc)" title={t('Add equipment profile')} accessory="chevron" onClick={() => equipmentProfileSheet(null)} />
  </Section>
}

// The account's id, small and one tap to copy (#219). It is what an admin puts in ADMIN_UIDS,
// and the one thing that names an account beyond doubt when someone asks their admin for help:
// display names are free text and need not be unique. copyText also reaches the clipboard on a
// plain-http LAN address, where the Clipboard API is missing and password sign-in (#118) is the
// usual way in; where no copy works at all the id is still on screen to read out.
/* After "Reset everything": the photos and videos go too. Signed in, the empty state is pushed
   first and, once the server holds it, the server is asked to drop every file that state no
   longer refers to (POST /api/media/sweep) — asked before the push landed, it would still see the
   old state and keep everything, which is the safe side. Then this device keeps only the files a
   stash refers to: another account's changes kept here are not this reset's to delete. */
async function clearMediaAfterReset(signedIn) {
  const st = useStore.getState()
  if (signedIn && typeof st.pushState === 'function') {
    await st.pushState()
    const now = useStore.getState()
    if (now.sync?.status === 'ok' && now.config?.media) await api('/api/media/sweep', { method: 'POST', body: '{}' }).catch(() => {})
  }
  const keep = typeof st.stashedMediaHashes === 'function' ? await st.stashedMediaHashes() : new Set()
  await mediaStore.retainOnly(keep)
}

/* Settings → Data → "Photos & videos": how much of the server's space they take and what is still
   waiting to go up; a tap sends what is waiting now, offers again what the server refused, and
   lets a device that showed a file as missing ask for it again. On a device without a server that
   stores media, it says they are kept here only. */
function MediaRow() {
  const S = useStore(s => s.S)
  const user = useStore(s => s.user)
  const config = useStore(s => s.config)
  const status = useSyncExternalStore(subscribeMediaStatus, getMediaStatus)
  // Signed in, the files go to the server unless it has said it stores none. A config not known
  // yet — a phone started without a network; it is not kept between starts — is not that answer:
  // what is waiting is counted as waiting (and goes up once the server answers), not called
  // local-only as a guest's files are.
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
  return <Row icon="image" iconTint="var(--teal)" title={t('Photos & videos')} subtitle={sub}
    onClick={remote ? () => syncMedia({ force: true, retryRejected: true }) : undefined} />
}

function AccountIdRow({ id }) {
  const toast = useUI(s => s.toast)
  if (!id) return null
  const copy = async () => { if (await copyText(id)) toast(t('Account ID copied')) }
  return <Row icon="personCircle" iconTint="var(--grey)" title={t('Account ID')} subtitle={<span className="acct-id">{id}</span>} onClick={copy} />
}

// Lets the mobile app's "connect to my server" mode (lib/sync/remote.js) authenticate without a
// WebAuthn ceremony of its own — the code is minted here, from an already signed-in session,
// and redeemed by the app for a bearer token. See /api/pair/create in api/server.js.
function PairSheet({ close }) {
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

// The same registration as the sign-in screen's, reached from Settings instead. It asks for
// the invite code on the same terms: an invite-only instance rejects a registration without
// one, so a form that cannot collect it is a form that cannot succeed.
function RegisterInline({ close, setUser, pushState, pullState, toast }) {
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

// Android app: writing finished workouts and weigh-ins to Health Connect (#200), the phone's
// own store for health data, where other apps can read them. A fact about this phone, kept in
// its own file (lib/app/health-sync.js) and not in S, so it never switches on anywhere else. The card
// stays out of the way on a phone without Health Connect, and only points to installing it on
// Android 13 and lower, where it is an app of its own.
function HealthConnectCard({ S, toast, update }) {
  const [st, setSt] = useState(null)
  const [h, setH] = useState(null)
  const [busy, setBusy] = useState(false)
  const [showDetail, setShowDetail] = useState(false)
  useEffect(() => {
    let gone = false
    Promise.all([healthStatus(), loadHealth()]).then(([s, f]) => { if (!gone) { setSt(s); setH(f) } }).catch(() => {})
    const off = onHealthChange(f => { if (!gone) setH(f) })
    return () => { gone = true; off() }
  }, [])
  if (!st || !h || st.status === 'unsupported') return null

  if (st.status !== 'available') return (
    <Section title={t('Health Connect')}>
      <Row icon="heart" iconTint="var(--red)" title={t('Health Connect')}
        subtitle={st.status === 'update'
          ? t('Update Health Connect to share workouts and weigh-ins with other apps.')
          : t('Install Health Connect to share workouts and weigh-ins with other apps.')}
        accessory="chevron" onClick={() => openHealthConnect().catch(() => {})} />
    </Section>
  )

  const turnOn = async () => {
    setBusy(true)
    try {
      const r = await enableHealth(S)
      if (r.health) setH(r.health)
      else setH(await loadHealth())
      if (r.ok) toast(t('Writing to Health Connect'))
      else toast(r.reason === 'denied' ? t('Health Connect permission not granted') : t('Could not write to Health Connect'))
    } catch { toast(t('Could not write to Health Connect')) }
    setBusy(false)
  }
  const turnOff = removeWritten => async () => {
    setBusy(true)
    try { setH(await disableHealth({ removeWritten })) }
    catch { toast(t('Could not remove it from Health Connect')) }
    setBusy(false)
  }
  // Off can mean two things for what is already there, so it asks; closing the sheet keeps it on.
  const askOff = () => menuSheet({
    title: t('Stop writing to Health Connect?'),
    subtitle: t('What openGym already wrote can stay in Health Connect as your data, or be removed from it.'),
    items: [
      { icon: 'check', label: t('Stop, keep what it wrote'), onClick: turnOff(false) },
      { icon: 'trash', label: t('Stop and remove what it wrote'), danger: true, onClick: turnOff(true) },
    ],
  })

  return (
    <>
      <Section title={t('Health Connect')}
        footer={h.on ? t('Workouts and weigh-ins sync with Health Connect. Manage permissions and live biometrics below.') : null}>
        <Row icon="heart" iconTint="var(--red)" title={t('Write to Health Connect')}
          subtitle={t('Finished workouts and weigh-ins, from this phone only.')}>
          <Switch checked={!!h.on} disabled={busy} onChange={v => (v ? turnOn() : askOff())} />
        </Row>
        {h.on && <Row icon="bolt" iconTint="var(--accent)" title={t('Biometrics & live sync')}
          subtitle={t('Sleep, resting heart rate, HRV and manual sync')}
          accessory="chevron" onClick={() => setShowDetail(true)} />}
        {h.on && h.error === 'permission' && <Row icon="warning" iconTint="var(--orange)"
          title={t('Permission withdrawn. Tap to allow again')} accessory="chevron" onClick={turnOn} />}
        {h.on && <Row icon="list" iconTint="var(--blue)" title={t('Open Health Connect')}
          accessory="chevron" onClick={() => openHealthConnect().catch(() => {})} />}
      </Section>
      {showDetail && (
        <HealthConnectModalSheet
          S={S}
          update={update}
          toast={toast}
          close={() => setShowDetail(false)}
        />
      )}
    </>
  )
}
