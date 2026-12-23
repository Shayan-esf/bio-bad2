import { create } from 'zustand'
import { registerCustom, healCustomEx } from '@domains/exercises/lib/exercises.js'
import { MOBILE, initReminderSync, onAppBackground } from '@app/lib/mobile.js'
import { initHealthSync } from '@domains/health/platform/health-sync.js'
import { referencedHashes } from '@domains/media/lib/media-refs.js'
import { loadPending } from '@domains/media/lib/media-owed.js'
import { syncFingerprint } from '@domains/sync/lib/sync-changes.js'
import { appBase } from '@shared/api/app-base.js'
import { saveCoachDevice, coachDeviceSettings } from '@domains/coaching/lib/coach/coach-device.js'
import { createPersistence, readStoredSync, storedOwed } from './sync-marks.js'
import { readInitialUser, readInitialBanInfo, persistBanInfo } from './initial-auth.js'
import { sameCopy, readWid, readOwner, readWidOwner, readSaved, joinTabs } from './tab-sync.js'
import { statusOf, sameError, isNetworkError, refused } from './sync-status.js'
import { createStashHelpers } from './store-stash.js'
import { createPresenterActions } from './store-presenter.js'
import { createBackupActions } from './store-backup.js'
import { createBootAction } from './store-boot.js'
import { createSessionActions } from './store-session.js'
import { createAdoptAndStashActions } from './store-adopt-actions.js'
import { createAdoptAndMirrorHelpers } from './store-adopt-runner.js'
import { createCleanupHelpers } from './store-cleanup.js'
import { createSyncHelpers } from './store-sync-helpers.js'
import { createPersistAndPollHelpers } from './store-persist-poll.js'
import {
  createMirrorHelpers,
  createMergeHelpers,
  attachTabStorageListeners,
  createSettleHelper,
} from './store-tab-listeners.js'
import { createSyncEngineActions } from './store-sync-engine.js'
import { createProfileAndConfigActions } from './store-profile-actions.js'
import {
  KEY, WID_KEY, DIRTY_KEY, LEGACY_KEY, SYNCED_AT_KEY, SYNCED_FP_KEY, ADOPT_KEY,
  loadState, hasData,
} from './state.js'

export { DEF, freshState, restartedState, restoredStateFor, hasData } from './state.js'

export const useStore = create((set, get) => {
  let pushTm = null
  let saveTm = null
  let toldTooLarge = false
  let toldNoRoom = false
  let pushing = null
  let pushAgain = false
  let pulling = null
  let configFetch = null
  let pushPending = false
  let forceNext = false
  let replaceRev = null
  let lastCheck = 0
  let pollTm = null
  let retryAttempt = 0
  let offlineChanges = false
  let backupTm = null
  let adoptHold = false
  let adopting = null
  let rejoined = false
  let pairedBase = null
  let fpOf = null
  let keeping = null
  let mirrorQ = Promise.resolve()
  let seenWid = (() => { try { return localStorage.getItem(WID_KEY) } catch { return null } })()
  let seenOwner = (() => { try { return localStorage.getItem('gym_owner') } catch { return null } })()
  let handedOver = false
  const staleUid = 'device-tab-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)

  try {
    if (!seenWid && seenOwner && localStorage.getItem(DIRTY_KEY) === '1' && localStorage.getItem(KEY) && !localStorage.getItem(LEGACY_KEY)) {
      let fp = null
      try { fp = JSON.parse(localStorage.getItem(SYNCED_FP_KEY)) } catch { /* none */ }
      localStorage.setItem(LEGACY_KEY, JSON.stringify({ fp, owner: seenOwner }))
    }
  } catch { /* storage refused */ }

  const readLegacy = () => { try { return JSON.parse(localStorage.getItem(LEGACY_KEY)) || null } catch { return null } }
  const clearLegacy = () => { try { localStorage.removeItem(LEGACY_KEY) } catch { /* retry later */ } }
  const readAdopt = () => { try { return JSON.parse(localStorage.getItem(ADOPT_KEY)) || null } catch { return null } }
  const writeAdopt = v => { try { if (v) localStorage.setItem(ADOPT_KEY, JSON.stringify(v)); else localStorage.removeItem(ADOPT_KEY) } catch { /* in-memory hold still stands */ } }
  const adoptOwed = () => { const m = readAdopt(); const u = get()?.user; return m && u && m.uid === u.id ? m : null }
  const setHold = on => { adoptHold = on; if (get()?.sync) setSync({ held: on }) }
  const releaseAdopt = () => { setHold(false); writeAdopt(null) }

  const { meta, metaOf, saveMarker, saveOwed, writeSync, dropSync, markOwed, lagged, writeLanded, writeRefused } = createPersistence(get)
  const localChanged = (S = get().S) => { const { base } = metaOf(S); return !!base && (S._ts || 0) > (base.ts || 0) }
  const owesOwn = () => metaOf().owed || pushPending || pushTm !== null || !!pushing || localChanged()
  const owes = () => owesOwn() || (adoptHold && hasData(get().S))

  const setSync = patch => {
    const cur = get().sync
    const next = { ...cur, ...patch }
    next.status = statusOf(next, get().user)
    if (Object.keys(next).some(k => (k === 'lastError' ? !sameError(next[k], cur[k]) : next[k] !== cur[k]))) set({ sync: next })
  }
  const reached = (extra = {}) => { retryAttempt = 0; setSync({ offline: false, auth: false, lastError: null, ...extra }) }
  const failed = (e, extra = {}) => {
    const lastError = { status: e?.status ?? 0, code: e?.code || (e?.status === 401 ? 'auth' : isNetworkError(e) ? 'network' : 'http') }
    if (refused(e)) setSync({ auth: true, offline: false, lastError, ...extra })
    else if (isNetworkError(e)) setSync({ offline: true, lastError, ...extra })
    else setSync({ offline: false, lastError, ...extra })
  }
  const confirmed = S => {
    const at = Date.now()
    try {
      localStorage.setItem(SYNCED_AT_KEY, String(at))
      if (fpOf !== S) { localStorage.setItem(SYNCED_FP_KEY, JSON.stringify(syncFingerprint(S))); fpOf = S }
    } catch { /* storage refused */ }
    reached({ pending: false, lastSynced: at })
  }

  const serverBase = () => {
    if (MOBILE) return pairedBase
    try { return location.origin && location.origin !== 'null' ? location.origin + appBase().replace(/\/$/, '') : null } catch { return null }
  }

  initReminderSync(() => get().S)
  initHealthSync(() => get().S)

  const { nativePersist } = createMirrorHelpers({
    get,
    getSaveTm: () => saveTm,
    setSaveTm: v => { saveTm = v },
    getMirrorQ: () => mirrorQ,
    setMirrorQ: v => { mirrorQ = v },
  })

  const savedIsMine = () => {
    if (readOwner() !== seenOwner) return false
    const tag = readWidOwner()
    return tag === null || tag === (seenOwner || '')
  }
  const joinSaved = (S, prev) => {
    if (readWid() === seenWid || !savedIsMine()) return null
    const theirs = readSaved()
    if (!theirs) return null
    const touched = JSON.stringify(prev?.active ?? null) !== JSON.stringify(S?.active ?? null)
    const merged = joinTabs(S, theirs, touched)
    return sameCopy(merged, S) ? null : merged
  }

  const { persist, finishBoot, checkRev, schedulePoll, startPollListeners } = createPersistAndPollHelpers({
    set, get,
    meta, metaOf,
    getHandedOver: () => handedOver,
    takeSaved: () => takeSaved(),
    keepAside: (...args) => keepAside(...args),
    staleUid,
    getPushTm: () => pushTm,
    setPushTm: v => { pushTm = v },
    clearPushTm: () => { clearTimeout(pushTm); pushTm = null },
    getPushPending: () => pushPending,
    setPushPending: v => { pushPending = v },
    getToldNoRoom: () => toldNoRoom,
    setToldNoRoom: v => { toldNoRoom = v },
    getSeenOwner: () => seenOwner,
    setSeenOwner: v => { seenOwner = v },
    setSeenWid: v => { seenWid = v },
    getLastCheck: () => lastCheck,
    setLastCheck: v => { lastCheck = v },
    getPollTm: () => pollTm,
    setPollTm: v => { pollTm = v },
    getRetryAttempt: () => retryAttempt,
    setRetryAttempt: v => { retryAttempt = v },
    getAdoptHold: () => adoptHold,
    getAdopting: () => adopting,
    getPulling: () => pulling,
    adoptOwed, joinSaved, saveMarker, lagged, writeLanded, writeRefused,
    saveOwed, nativePersist, owes, confirmed, failed,
  })
  startPollListeners()

  const { mergeInto, adopt } = createMergeHelpers({
    get, metaOf, readLegacy, clearLegacy,
    keepAside: (...args) => keepAside(...args),
    persist, dropSync, writeSync, markOwed,
  })

  const { doPush, flush, takeSaved, followSignIn, claimSaved, syncFromSaved } = createSyncHelpers({
    set, get, meta, metaOf,
    getForceNext: () => forceNext, setForceNext: v => { forceNext = v },
    getReplaceRev: () => replaceRev, setReplaceRev: v => { replaceRev = v },
    getOfflineChanges: () => offlineChanges, setOfflineChanges: v => { offlineChanges = v },
    getToldTooLarge: () => toldTooLarge, setToldTooLarge: v => { toldTooLarge = v },
    getSaveTm: () => saveTm, getPushTm: () => pushTm,
    clearPushTm: () => { clearTimeout(pushTm); pushTm = null },
    getSeenWid: () => seenWid, setSeenWid: v => { seenWid = v },
    getSeenOwner: () => seenOwner,
    getHandedOver: () => handedOver, setHandedOver: v => { handedOver = v },
    readLegacy, clearLegacy, readAdopt,
    dropSync, writeSync, markOwed, confirmed,
    mergeInto, failed, schedulePoll,
    nativePersist, persist, savedIsMine, setSync,
  })

  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush() })
  window.addEventListener('pagehide', flush)
  onAppBackground(flush)

  attachTabStorageListeners({
    set, get, meta, metaOf,
    getSeenOwner: () => seenOwner, setSeenOwner: v => { seenOwner = v },
    getSeenWid: () => seenWid, setSeenWid: v => { seenWid = v },
    setHandedOver: v => { handedOver = v },
    clearPushTm: () => { clearTimeout(pushTm); pushTm = null },
    takeSaved, followSignIn, checkRev, syncFromSaved,
  })

  const settle = createSettleHelper({ get, syncFromSaved, getPulling: () => pulling, getPushing: () => pushing })
  const { readStashes, writeStashes, keepAside, keepDeviceCopy } = createStashHelpers({ set, get, serverBase })
  const { forgetSync, clearLocalSession, keepForPrevious, owedResult, stashOwed, stashActive, stopTimers, applyStash } = createCleanupHelpers({
    set, get, meta, serverBase, readStashes, writeStashes, syncFromSaved, owesOwn,
    getAdoptHold: () => adoptHold,
    setOfflineChanges: v => { offlineChanges = v },
    setFpOf: v => { fpOf = v },
    setSeenOwner: v => { seenOwner = v },
    setHandedOver: v => { handedOver = v },
    setKeeping: v => { keeping = v },
    releaseAdopt, persist, setSync, nativePersist, markOwed,
  })
  const { runAdopt, restoreFromMirror } = createAdoptAndMirrorHelpers({
    get,
    getPulling: () => pulling, getRejoined: () => rejoined,
    setForceNext: v => { forceNext = v }, setSeenOwner: v => { seenOwner = v },
    adoptOwed, failed, releaseAdopt, reached, adopt, dropSync, persist,
    markOwed, confirmed, keepDeviceCopy, applyStash, writeSync,
    metaOf, localChanged, mergeInto,
  })

  const S0 = loadState()
  S0.customEx = healCustomEx(S0.customEx)
  registerCustom(S0.customEx)
  if (referencedHashes(S0).size) loadPending()
  meta.set(S0, { base: readStoredSync(), owed: storedOwed() })
  const user0 = readInitialUser()
  adoptHold = !!user0 && readAdopt()?.uid === user0.id
  const sync0 = {
    offline: false, pending: storedOwed(), auth: false, lastError: null,
    lastSynced: (() => { try { return +localStorage.getItem(SYNCED_AT_KEY) || 0 } catch { return 0 } })(),
    server: serverBase(), held: adoptHold,
  }
  sync0.status = statusOf(sync0, user0)

  return {
    S: S0,
    user: user0,
    banInfo: readInitialBanInfo(),
    setBanInfo(info) { persistBanInfo(info); set({ banInfo: info || null }) },
    clearBanInfo() { persistBanInfo(null); set({ banInfo: null }) },
    isGhost: false, ghostAdmin: null, ghostReason: null,
    setGhostMode(data) {
      set({ isGhost: !!data?.isGhost, ghostAdmin: data?.ghostAdmin || null, ghostReason: data?.ghostReason || null })
    },
    ready: false,
    sync: sync0,
    needsMobileOnboarding: false,
    linkCode: null,
    coachLocal: null,
    async setCoachLocal(patch) {
      set({ coachLocal: coachDeviceSettings(await saveCoachDevice(patch)) })
    },
    ...createPresenterActions({ set, get }),
    togglePresenterMode() {
      if (get().presenterMode) get().exitPresenterMode()
      else get().enterPresenterMode()
    },
    ...createProfileAndConfigActions({
      set, get,
      getBackupTm: () => backupTm, setBackupTm: v => { backupTm = v },
      getConfigFetch: () => configFetch, setConfigFetch: v => { configFetch = v },
      setReplaceRev: v => { replaceRev = v }, setForceNext: v => { forceNext = v },
      getRejoined: () => rejoined, setRejoined: v => { rejoined = v },
      getAdoptHold: () => adoptHold, setAdoptHold: v => { adoptHold = v },
      clearPushTm: () => { clearTimeout(pushTm); pushTm = null },
      readAdopt, writeAdopt, syncFromSaved, keepForPrevious, forgetSync,
      setSeenOwner: v => { seenOwner = v }, setHandedOver: v => { handedOver = v },
      persist, nativePersist, setSync,
    }),
    ...createBackupActions({ set, get, metaOf, owes, persist, writeSync }),
    ...createSyncEngineActions({
      get,
      getAdoptHold: () => adoptHold,
      getPushTm: () => pushTm, clearPushTm: () => { clearTimeout(pushTm); pushTm = null },
      getPushing: () => pushing, setPushing: v => { pushing = v },
      getPushAgain: () => pushAgain, setPushAgain: v => { pushAgain = v },
      getPulling: () => pulling, setPulling: v => { pulling = v },
      getPushPending: () => pushPending, setPushPending: v => { pushPending = v },
      setLastCheck: v => { lastCheck = v },
      doPush, reached, metaOf, dropSync, persist, confirmed,
      mergeInto, adopt, writeSync, localChanged, failed, setSync, owes,
    }),
    ...createAdoptAndStashActions({
      set, get, readStashes,
      getAdoptHold: () => adoptHold, setHold,
      getAdopting: () => adopting, setAdopting: v => { adopting = v },
      runAdopt, claimSaved, releaseAdopt, adoptOwed, nativePersist,
    }),
    ...createSessionActions({
      set, get,
      getKeeping: () => keeping, clearKeeping: () => { keeping = null },
      setPairedBase: v => { pairedBase = v },
      settle, owedResult, stopTimers, stashOwed, stashActive,
      clearLocalSession, setSync, nativePersist, markOwed, persist,
    }),
    ...createBootAction({
      set, get,
      setPairedBase: v => { pairedBase = v },
      getAdoptHold: () => adoptHold,
      setSync, restoreFromMirror, finishBoot, applyStash,
      failed, markOwed, owes, adoptOwed, persist, nativePersist,
    }),
  }
})
