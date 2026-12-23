import React, { useRef, useState } from 'react'
import { Section, Switch } from '@shared/ui/controls.jsx'
import SettingsIllustration, { SettingsOptionRow } from '../components/SettingsIllustration.jsx'
import { t, tn, baseLang } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { MOBILE, shareExport, shareExportBlob } from '@app/lib/mobile.js'
import { confirmSheet, menuSheet, importFromApp, importSportsWatchFile, importFromHevy } from '@app/sheets.jsx'
import { useStore, hasData } from '@store/core/useStore.js'
import { mediaStore } from '@domains/media/lib/media-store.js'
import { fetchToStore, syncMedia } from '@domains/media/lib/media-sync.js'
import { limitsFrom } from '@domains/media/lib/media-limits.js'
import { forgetCoach } from '@domains/coaching/lib/coach/coach-api.js'
import { api } from '@shared/api/api.js'
import { BackupFolderRow, autoBackupSubtitle } from '@domains/sync/index.js'
import { HealthConnectCard } from './SettingsAboutLookPages.jsx'
import { MediaRow } from './SettingsAccountPage.jsx'

export async function clearMediaAfterReset(signedIn) {
  const st = useStore.getState()
  if (signedIn && typeof st.pushState === 'function') {
    await st.pushState()
    const now = useStore.getState()
    if (now.sync?.status === 'ok' && now.config?.media) await api('/api/media/sweep', { method: 'POST', body: '{}' }).catch(() => {})
  }
  const keep = typeof st.stashedMediaHashes === 'function' ? await st.stashedMediaHashes() : new Set()
  await mediaStore.retainOnly(keep)
}

export function SettingsDataPage({
  S,
  update,
  user,
  coachLocal,
  android,
  backupDir,
  hasMedia,
  lang,
  nav,
  toast,
}) {
  const fileRef = useRef(null)
  const importRef = useRef(null)
  const sportsWatchFileRef = useRef(null)
  const [isDraggingBackup, setIsDraggingBackup] = useState(false)
  const [isImportingBackup, setIsImportingBackup] = useState(false)
  const [isExportingBackup, setIsExportingBackup] = useState(false)
  const importConflict = useStore(s => s.importConflict)
  const importBackup = useStore(s => s.importBackup)
  const resetAll = useStore(s => s.resetEverything)

  const doExport = async () => {
    setIsExportingBackup(true)
    try {
      const st = useStore.getState()
      let companionData = null
      try {
        const rawComp = localStorage.getItem('biopod_companion_v1')
        if (rawComp) companionData = JSON.parse(rawComp)
      } catch {}
      const exportState = {
        ...st.S,
        ...(companionData ? { companion: companionData } : {}),
      }
      const json = JSON.stringify(exportState, null, 2)
      const name = 'biopod-backup-' + todayISO() + '.json'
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

  const doExportZip = async () => {
    setIsExportingBackup(true)
    toast(lang === 'fa' ? 'در حال آماده‌سازی فایل پشتیبان کامل...' : 'Preparing full backup...')
    try {
      const { exportBackupZip } = await import('@domains/sync/lib/backup-media.js')
      const st = useStore.getState()
      const signedIn = !!(st.user && st.config?.media)
      let companionData = null
      try {
        const rawComp = localStorage.getItem('biopod_companion_v1')
        if (rawComp) companionData = JSON.parse(rawComp)
      } catch {}
      const exportState = {
        ...st.S,
        ...(companionData ? { companion: companionData } : {}),
      }
      let out
      try { out = await exportBackupZip(exportState, { fetchOne: signedIn ? fetchToStore : null }) }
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

  const handleBackupFile = async f => {
    if (!f) return
    setIsImportingBackup(true)
    let read
    try {
      const { readBackupFile } = await import('@domains/sync/lib/backup-media.js')
      read = await readBackupFile(f)
    } catch (e) {
      setIsImportingBackup(false)
      const { backupImportError } = await import('@domains/sync/lib/backup-media.js')
      toast(backupImportError(e)); return
    }
    setIsImportingBackup(false)

    const apply = async mergeWith => {
      setIsImportingBackup(true)
      try {
        if (read.files.length) {
          const { storeBackupMedia } = await import('@domains/sync/lib/backup-media.js')
          await storeBackupMedia(read.files, { limits: limitsFrom(useStore.getState().config) })
        }
        importBackup(read.state, { mergeWith })
        if (read.files.length) syncMedia({ force: true })

        // Synchronize companion store & onboarding data
        try {
          const rawComp = read.state?.companion
          if (rawComp) {
            localStorage.setItem('biopod_companion_v1', typeof rawComp === 'string' ? rawComp : JSON.stringify(rawComp))
          }
          const { syncProfileFields } = await import('@shared/lib/profile/profile-sync.js')
          if (read.state?.profile) {
            syncProfileFields(read.state.profile)
          }
        } catch {}

        toast(lang === 'fa' ? 'پشتیبان بیوپاد با موفقیت درون‌ریزی شد' : t('Backup imported'))
      } finally {
        setIsImportingBackup(false)
      }
    }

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
    const hasProfile = Boolean(read.state?.profile && (
      read.state.profile.fullName ||
      read.state.profile.onboardingDone ||
      read.state.profile.heightCm ||
      read.state.profile.weightKg ||
      read.state.profile.specialty ||
      read.state.profile.goal
    ))

    if (lang === 'fa') {
      const fileSummary = `این فایل پشتیبان شامل ${toPersianDigits(nWorkouts)} جلسه سابقه تمرین، ${toPersianDigits(nRoutines)} برنامه ورزشی${hasProfile ? ' و اطلاعات کامل پرونده و آنبوردینگ' : ''}${nMedia > 0 ? ` (${toPersianDigits(nMedia)} فایل رسانه)` : ''} است.`
      menuSheet({
        title: 'درون‌ریزی فایل پشتیبان',
        subtitle: fileSummary,
        items: [
          {
            icon: 'merge',
            label: 'ادغام با داده‌های فعلی',
            sub: 'ترکیب سوابق تمرین و برنامه‌ها بدون حذف اطلاعات موجود و تکمیل مشخصات پروفایل',
            accent: true,
            onClick: () => apply({ mode: 'merge', local: true }),
          },
          {
            icon: 'trash',
            label: 'جایگزینی کامل همه داده‌ها',
            sub: 'حذف کامل داده‌های فعلی و جایگزینی دقیق با فایل پشتیبان',
            danger: true,
            onClick: () => apply(null),
          },
          {
            icon: 'xmark',
            label: 'انصراف',
            onClick: () => {},
          },
        ],
      })
      return
    }

    const confirmMessage = (nWorkouts || nRoutines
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

  const doImport = async ev => {
    const f = ev.target.files[0]; if (!f) return
    ev.target.value = ''
    await handleBackupFile(f)
  }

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

  return <>
    <Section title={t('Back up')}>
      <SettingsOptionRow
        illustration="backup-export"
        title={t('Export backup (JSON)')}
        subtitle={isExportingBackup ? (lang === 'fa' ? 'در حال آماده‌سازی فایل پشتیبان...' : 'Preparing export...') : (hasMedia ? t('Without photos and videos') : (lang === 'fa' ? 'شامل سوابق تمرین، برنامه‌ها، پرونده و آنبوردینگ' : undefined))}
        accessory="chevron"
        onClick={isExportingBackup ? undefined : doExport}
      />
      {hasMedia && (
        <SettingsOptionRow
          illustration="media-export"
          title={t('Export with photos & videos (.zip)')}
          subtitle={isExportingBackup ? (lang === 'fa' ? 'در حال آماده‌سازی فایل پشتیبان کامل...' : 'Preparing full export...') : (lang === 'fa' ? 'پشتیبان کامل شامل ویدیوها، تصاویر و سوابق تمرین' : undefined)}
          accessory="chevron"
          onClick={isExportingBackup ? undefined : doExportZip}
        />
      )}
      {MOBILE && <SettingsOptionRow illustration="data" title={t('Auto-backup on changes')}
        subtitle={autoBackupSubtitle(android && S.autoBackup ? backupDir : null, 14)}>
        <Switch checked={!!S.autoBackup} onChange={v => update(s => { s.autoBackup = v })} />
      </SettingsOptionRow>}
      {MOBILE && android && S.autoBackup && <BackupFolderRow
        iconNode={<SettingsIllustration name="data" size={34} />}
        defaultFolderIcon={<SettingsIllustration name="sync" size={34} />}
      />}
    </Section>
    {MOBILE && android && <HealthConnectCard S={S} toast={toast} update={update} />}
    <Section title={t('Bring data in')}>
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
          <SettingsIllustration name={isImportingBackup ? 'clock' : 'backup-import'} size={38} />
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

      <SettingsOptionRow illustration="backup-import" title={t('Import backup')} accessory="chevron" onClick={() => fileRef.current.click()} />
      <SettingsOptionRow illustration="clock"
        title={lang === 'fa' ? 'فایل‌های تخصصی ساعت ورزشی (FIT / GPX / TCX)' : t('Sports watch files (FIT / GPX / TCX)')}
        subtitle={lang === 'fa' ? 'ایمپورت از Garmin، Polar، Coros و Suunto (توان، ضربان ثانیه‌ای و مسیر)' : t('Import from Garmin, Polar, Coros & Suunto (power, HR, track)')}
        accessory="chevron" onClick={() => sportsWatchFileRef.current?.click()} />
      <SettingsOptionRow illustration="app-transfer" title={t('Import from another app')}
        subtitle={t('FitNotes, Strong, Hevy, or body weight from Apple Health')}
        accessory="chevron" onClick={() => importRef.current.click()} />
      <SettingsOptionRow illustration="workout" title={lang === 'fa' ? 'انتقال داده از Hevy' : t('Import from Hevy')}
        subtitle={lang === 'fa' ? 'فایل تمرین و اندازه‌گیری یا حساب Hevy Pro' : 'Workout and measurement CSVs or a Hevy Pro account'}
        accessory="chevron" onClick={importFromHevy} />
    </Section>
    {hasMedia && <Section><MediaRow /></Section>}
    <Section>
      <SettingsOptionRow illustration="reset-data" title={t('Reset everything')} danger onClick={resetEverything} />
    </Section>
    <input ref={fileRef} type="file" accept=".json,.zip,application/json,application/zip" style={{ display: 'none' }} onChange={doImport} />
    <input ref={sportsWatchFileRef} type="file" accept=".fit,.gpx,.tcx" style={{ display: 'none' }}
      onChange={ev => { const f = ev.target.files[0]; if (f) importSportsWatchFile(f); ev.target.value = '' }} />
    <input ref={importRef} type="file" accept=".csv,.xml,text/csv,text/xml" style={{ display: 'none' }}
      onChange={ev => { const f = ev.target.files[0]; if (f) importFromApp(f); ev.target.value = '' }} />
  </>
}
