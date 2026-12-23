// Push, flush and cross-tab sync helpers extracted from useStore.js.
import { api } from '@shared/api/api.js'
import { t } from '@shared/lib/i18n/i18n.js'
import { registerCustom } from '@domains/exercises/lib/exercises.js'
import { MOBILE } from '@app/lib/mobile.js'
import { sanitizeAccent } from '@app/lib/accent.js'
import { readStoredSync, storedOwed } from './sync-marks.js'
import { sameCopy, readWid, readOwner, readWidOwner, readSaved, joinTabs } from './tab-sync.js'
import { isNetworkError } from './sync-status.js'

export function createSyncHelpers({
  set, get,
  meta, metaOf,
  getForceNext, setForceNext,
  getReplaceRev, setReplaceRev,
  getOfflineChanges, setOfflineChanges,
  getToldTooLarge, setToldTooLarge,
  getSaveTm, getPushTm, clearPushTm,
  getSeenWid, setSeenWid,
  getSeenOwner,
  getHandedOver, setHandedOver,
  readLegacy, clearLegacy, readAdopt,
  dropSync, writeSync, markOwed, confirmed,
  mergeInto, failed, schedulePoll,
  nativePersist, persist, savedIsMine, setSync,
}) {
  const doPush = async (attempt = 0) => {
    const S = get().S
    const { base } = metaOf()
    const force = getForceNext()
    setForceNext(false)
    const asReplace = getReplaceRev()
    setReplaceRev(null)
    const legacy = readLegacy()
    const body = { state: S, stamped: !(legacy && legacy.owner === get().user?.id) }
    if (asReplace != null) { body.baseRev = asReplace.rev; if (asReplace.wid) body.baseWid = asReplace.wid }
    else if (!force && base) { body.baseRev = base.rev; if (base.wid) body.baseWid = base.wid }
    try {
      const r = await api('/api/data', { method: 'PUT', body: JSON.stringify(body) })
      if (r.rev == null) dropSync()
      else writeSync(r.rev, S._ts, r.wid)
      if (legacy) clearLegacy()
      markOwed(false)
      setToldTooLarge(false)
      confirmed(S)
      if (getOfflineChanges()) {
        setOfflineChanges(false)
        import('../ui/useUI.js').then(({ useUI }) => useUI.getState().toast(t('Back online and synced with the server.'))).catch(() => {})
      }
    } catch (e) {
      if (e.status === 409 && e.data && attempt < 2) {
        if (asReplace != null) {
          import('../ui/useUI.js')
            .then(({ useUI }) => useUI.getState().toast(t('Another device synced while you were importing, so its changes were kept next to the backup.')))
            .catch(() => {})
        }
        mergeInto(get().S, e.data.state, e.data.rev || 0)
        return doPush(attempt + 1)
      }
      markOwed(true)
      if (isNetworkError(e)) setOfflineChanges(true)
      failed(e, { pending: true })
      schedulePoll()
      if (e.status === 413 && !getToldTooLarge()) {
        setToldTooLarge(true)
        import('../ui/useUI.js')
          .then(({ useUI }) => useUI.getState().toast(t('Sync failed: the server refused the upload as too large. Your changes have not reached the server.')))
          .catch(() => {})
      }
    }
  }

  const flush = () => {
    if (MOBILE && getSaveTm()) nativePersist(true)
    if (getPushTm()) {
      clearPushTm()
      get().pushState()
    }
  }

  const takeSaved = () => {
    if (!getHandedOver()) return false
    const seenOwner = getSeenOwner()
    if (readOwner() !== seenOwner || readWidOwner() !== (seenOwner || '')) return false
    const theirs = readSaved()
    if (!theirs) return false
    const S = sanitizeAccent(theirs)
    setSeenWid(readWid())
    setHandedOver(false)
    meta.set(S, { base: readStoredSync(), owed: storedOwed() })
    registerCustom(S.customEx)
    set({ S })
    followSignIn()
    return true
  }

  const followSignIn = () => {
    if (get()?.user || getHandedOver()) return false
    const owner = readOwner()
    if (!owner || owner !== getSeenOwner() || readWidOwner() !== owner || readWid() !== getSeenWid()) return false
    let u = null
    try { u = JSON.parse(localStorage.getItem('gym_user')) } catch { return false }
    if (!u || u.id !== owner) return false
    const m = readAdopt()
    if (m && m.uid === owner) return false
    const base = readStoredSync()
    if (!base) return false
    meta.set(get().S, { base, owed: storedOwed() })
    set({ user: u })
    setSync({ held: false })
    return true
  }

  const claimSaved = () => {
    const u = get().user
    if (u && readOwner() === u.id && readWidOwner() !== u.id) persist(get().S, false, false)
  }

  const syncFromSaved = () => {
    if (getHandedOver()) { takeSaved(); return }
    const wid = readWid()
    if (wid === getSeenWid() || !savedIsMine()) return
    const theirs = readSaved()
    if (!theirs) return
    const mine = get().S
    const merged = joinTabs(mine, theirs, false)
    setSeenWid(wid)
    if (sameCopy(merged, mine)) return
    if (sameCopy(merged, theirs)) {
      merged._ts = Math.max(Number(theirs._ts) || 0, Number(mine._ts) || 0)
      meta.set(merged, { base: readStoredSync(), owed: storedOwed() })
      registerCustom(merged.customEx)
      set({ S: merged })
      return
    }
    persist(merged, true)
  }

  return { doPush, flush, takeSaved, followSignIn, claimSaved, syncFromSaved }
}
