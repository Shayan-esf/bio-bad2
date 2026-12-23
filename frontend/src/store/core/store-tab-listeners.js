// Mobile mirror, merge/adopt, settle and cross-tab storage listeners extracted from useStore.js.
import { t } from '@shared/lib/i18n/i18n.js'
import { nativeSave, syncReminder, writeJsonFile } from '@app/lib/mobile.js'
import { syncProviderWorkouts } from '@domains/health/platform/health-provider.js'
import { refillIfComplete } from '@domains/workout/lib/rotation.js'
import { liftLegacy } from '@domains/sync/lib/sync-legacy.js'
import { mergeStates, highestStamp } from '@domains/sync/lib/sync-merge.js'
import { settleMedia } from '@domains/media/lib/media-owed.js'
import { readWid, readOwner, carryActive } from './tab-sync.js'
import { SYNC_KEY, WID_KEY, MIRROR_OWNER_FILE, clone, DEF, restartedState } from './state.js'

export function createMirrorHelpers({ get, getSaveTm, setSaveTm, getMirrorQ, setMirrorQ }) {
  const saveMirror = () => {
    const next = getMirrorQ().then(async () => {
      const S = get().S
      let owner = null
      try { owner = localStorage.getItem('gym_owner') } catch { /* unknown */ }
      await nativeSave(S)
      await writeJsonFile(MIRROR_OWNER_FILE, { owner, ts: S._ts || 0 })
    }).catch(() => {})
    setMirrorQ(next)
    return next
  }

  const nativePersist = (now = false) => {
    clearTimeout(getSaveTm())
    setSaveTm(null)
    const write = () => {
      setSaveTm(null)
      syncReminder(get().S)
      syncProviderWorkouts(get().S).catch(() => {})
      return saveMirror()
    }
    if (now) return write()
    setSaveTm(setTimeout(write, 800))
    return null
  }

  return { saveMirror, nativePersist }
}

export function createMergeHelpers({
  get, metaOf, readLegacy, clearLegacy, keepAside, persist, dropSync, writeSync, markOwed,
}) {
  const mergeInto = (local, remote, rev) => {
    const ts = metaOf().base?.ts || 0
    const legacy = readLegacy()
    if (legacy && legacy.owner === get().user?.id) {
      const lifted = liftLegacy(local, remote, legacy.fp, Math.max(Date.now(), highestStamp(local) + 1, highestStamp(remote) + 1))
      if (!lifted.resolved) keepAside(local, t('This device, before the update'))
      local = Object.assign(clone(DEF), lifted.state)
    }
    if (legacy) clearLegacy()
    const merged = Object.assign(clone(DEF), mergeStates(local, remote))
    merged.active = carryActive(local, merged)
    if (refillIfComplete(merged)) merged.edited = { ...(merged.edited || {}), queue: Math.max(Date.now(), highestStamp(merged) + 1) }
    persist(merged, false)
    if (rev == null) dropSync()
    else writeSync(rev, ts, remote?._wid)
  }

  const adopt = (next, rev) => {
    persist(next, false, false)
    writeSync(rev, next._ts, next._wid)
    markOwed(false)
  }

  return { mergeInto, adopt }
}

export function attachTabStorageListeners({
  set, get, meta, metaOf,
  getSeenOwner, setSeenOwner,
  getSeenWid, setSeenWid,
  setHandedOver, clearPushTm,
  takeSaved, followSignIn, checkRev, syncFromSaved,
}) {
  window.addEventListener('storage', e => {
    if (e.key !== 'gym_owner') return
    const owner = readOwner()
    const seenOwner = getSeenOwner()
    if (owner === seenOwner) return
    clearPushTm()
    if (!seenOwner && owner && get().S.active && /^#\/workout(?:[/?]|$)/.test(location.hash || '')) {
      import('../ui/useUI.js')
        .then(({ useUI }) => useUI.getState().toast(t('Signed in from another tab. Your workout came along, keep going here.')))
        .catch(() => {})
    }
    const S = restartedState(get().S)
    meta.set(S, { base: null, owed: false })
    setSeenWid(readWid())
    setSeenOwner(owner)
    setHandedOver(true)
    const user = get().user
    set({ ...(user && user.id !== owner ? { user: null } : {}), S })
    takeSaved()
  })

  window.addEventListener('storage', e => {
    if (e.key !== SYNC_KEY || !e.newValue) return
    if (!get().user && !followSignIn()) return
    const user = get().user
    if (!user || localStorage.getItem('gym_owner') !== user.id) return
    let theirs = null
    try { theirs = JSON.parse(e.newValue) } catch { return }
    if (theirs?.rev == null || (theirs.rev === metaOf().base?.rev && theirs.wid === metaOf().base?.wid)) return
    checkRev(true)
  })

  window.addEventListener('storage', e => {
    if (e.key !== WID_KEY || !e.newValue || e.newValue === getSeenWid()) return
    syncFromSaved()
  })
}

export function createSettleHelper({ get, syncFromSaved, getPulling, getPushing }) {
  return async () => {
    syncFromSaved()
    const pulling = getPulling()
    if (pulling) await pulling
    await get().pushState()
    while (getPushing()) await getPushing()
    await settleMedia(get().S)
  }
}
