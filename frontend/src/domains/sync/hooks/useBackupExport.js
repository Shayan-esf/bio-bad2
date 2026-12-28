import { useState } from 'react'
import { todayISO } from '@shared/lib/i18n/format.js'
import { t, tn } from '@shared/lib/i18n/i18n.js'
import { MOBILE, shareExport, shareExportBlob } from '@app/lib/mobile.js'
import { fetchToStore } from '@domains/media/index.js'
import { useStore } from '@store/core/useStore.js'

function snapshot(S) {
  try {
    const companion = JSON.parse(localStorage.getItem('biopod_companion_v1'))
    if (companion) return { ...S, companion }
  } catch { /* Optional companion storage may be unavailable. */ }
  return S
}

async function deliver(payload, name) {
  if (MOBILE) {
    try {
      if (typeof payload === 'string') await shareExport(payload, name)
      else await shareExportBlob(payload, name)
      return true
    } catch { return false } // Native share sheet dismissed.
  }
  const blob = typeof payload === 'string' ? new Blob([payload], { type: 'application/json' }) : payload
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 60000)
  return true
}

/** Export the latest local state from Settings or the pending-changes dialog. */
export function useBackupExport(lang, toast) {
  const [isExportingBackup, setExporting] = useState(false)
  const run = async withMedia => {
    setExporting(true)
    try {
      const { S, user, config } = useStore.getState()
      const state = snapshot(S)
      const name = 'biopod-backup-' + todayISO() + (withMedia ? '.zip' : '.json')
      let payload
      let missing = 0
      if (withMedia) {
        toast(lang === 'fa' ? 'در حال آماده‌سازی فایل پشتیبان کامل...' : 'Preparing full backup...')
        const { exportBackupZip } = await import('../lib/backup-media.js')
        const fetchOne = user && config?.media ? fetchToStore : null
        const archive = await exportBackupZip(state, { fetchOne })
        payload = archive.blob
        missing = archive.missing
        if (missing) toast(tn('{0} file could not be included', '{0} files could not be included', missing))
      } else {
        payload = JSON.stringify(state, null, 2)
      }
      if (!await deliver(payload, name) || missing) return
      const success = withMedia ? 'فایل پشتیبان کامل بیوپاد صادر شد' : 'فایل پشتیبان بیوپاد صادر شد'
      toast(lang === 'fa' ? success + (MOBILE ? '' : ' (' + name + ')') : t('Backup exported'))
    } catch {
      toast(t('Something went wrong'))
    } finally {
      setExporting(false)
    }
  }
  return { isExportingBackup, doExport: () => run(false), doExportZip: () => run(true) }
}
