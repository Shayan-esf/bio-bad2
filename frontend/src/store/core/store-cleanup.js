// Local session cleanup, stash persistence and timer-stop helpers extracted from useStore.js.
import { MOBILE } from '@app/lib/mobile.js'
import { mergeStates } from '@domains/sync/lib/sync-merge.js'
import { pendingRefCount } from '@domains/media/lib/media-owed.js'
import { referencedHashes } from '@domains/media/lib/media-refs.js'
import { mediaStore, mediaStoreInUse } from '@domains/media/lib/media-store.js'
import { stashKey } from './store-stash.js'
import { carryActive } from './tab-sync.js'
import {
  KEY, SYNC_KEY, DIRTY_KEY, SYNCED_AT_KEY, SYNCED_FP_KEY, STASH_KEY,
  clone, DEF, freshState, hasData,
} from './state.js'

export function createCleanupHelpers({
  set, get,
  meta, serverBase, readStashes, writeStashes,
  syncFromSaved, owesOwn, getAdoptHold,
  setOfflineChanges, setFpOf, setSeenOwner, setHandedOver, setKeeping,
  releaseAdopt, persist, setSync, nativePersist, markOwed,
}) {
  const forgetSync = () => {
    meta.set(get().S, { base: null, owed: false })
    setOfflineChanges(false)
    try { for (const k of [SYNC_KEY, DIRTY_KEY, SYNCED_AT_KEY, SYNCED_FP_KEY]) localStorage.removeItem(k) } catch { /* nothing to keep */ }
    setFpOf(null)
  }

  const clearLocalSession = () => {
    const hadMedia = referencedHashes(get().S).size > 0
    get().setUser(null)
    localStorage.removeItem('gym_guest')
    forgetSync()
    releaseAdopt()
    localStorage.removeItem(KEY)
    localStorage.removeItem('gym_owner_name')
    localStorage.removeItem('gym_owner')
    setSeenOwner(null)
    setHandedOver(false)
    persist(freshState(), false)
    setSync({ offline: false, auth: false, lastError: null, pending: false, lastSynced: 0 })
    const wiped = MOBILE ? nativePersist(true) : null
    if (hadMedia || mediaStoreInUse()) {
      const since = Date.now()
      Promise.resolve(wiped).then(() => readStashes())
        .then(all => mediaStore.retainOnly(new Set(Object.values(all).flatMap(e => [...referencedHashes(e?.state)])), { keepPutAfter: since }))
        .catch(() => {})
    }
    return wiped
  }

  const keepForPrevious = uid => {
    syncFromSaved()
    const S = get().S
    if (!hasData(S) && !S.active && !pendingRefCount(S)) return
    const live = get().user?.id === uid
    if (live && !(owesOwn() && hasData(S)) && !pendingRefCount(S) && !S.active) return
    const server = serverBase()
    const key = stashKey(server, uid)
    let all = {}
    try { all = JSON.parse(localStorage.getItem(STASH_KEY)) || {} } catch { /* none */ }
    const prev = all[key]?.state
    const state = prev ? mergeStates(S, prev) : clone(S)
    state.active = carryActive(S, state) || carryActive(prev, state) || null
    let name = get().user?.id === uid ? get().user.name || '' : ''
    if (!name) { try { name = localStorage.getItem('gym_owner_name') || '' } catch { /* the id then */ } }
    const entry = { server: server || null, uid, name, at: Date.now(), state }
    all[key] = entry
    const v = JSON.stringify(all)
    try { localStorage.setItem(STASH_KEY, v) }
    catch {
      try { localStorage.removeItem(KEY); localStorage.setItem(STASH_KEY, v) } catch { /* still full */ }
    }
    set({ keptRev: get().keptRev + 1 })
    if (MOBILE) setKeeping(readStashes().then(f => writeStashes({ ...f, [key]: entry })).catch(() => {}))
  }

  const owedResult = (left, extra = {}) => ({ owed: true, count: left.count, ...(left.media ? { media: left.media } : {}), ...extra })

  const stashOwed = async () => {
    const user = get().user
    if (!user) return true
    const all = await readStashes()
    const server = serverBase()
    const key = stashKey(server, user.id)
    const prev = all[key]?.state
    const state = prev ? mergeStates(get().S, prev) : clone(get().S)
    state.active = carryActive(get().S, state) || carryActive(prev, state) || null
    const adopt = getAdoptHold() || !!all[key]?.adopt
    all[key] = { server: server || null, uid: user.id, name: user.name || '', at: Date.now(), state, ...(adopt ? { adopt: true } : {}) }
    return writeStashes(all)
  }

  const stashActive = async () => {
    const user = get().user
    const a = get().S.active
    if (!user || !a) return true
    const all = await readStashes()
    const server = serverBase()
    const key = stashKey(server, user.id)
    const prev = all[key]?.state
    const state = prev ? clone(prev) : Object.assign(clone(DEF), { _ts: 0, unit: get().S.unit || 'kg' })
    state.active = clone(carryActive(get().S, state))
    all[key] = { server: server || null, uid: user.id, name: user.name || '', at: Date.now(), state }
    return writeStashes(all)
  }

  const stopTimers = async () => {
    try {
      const ui = (await import('../ui/useUI.js')).useUI.getState()
      ui.abandonWork?.()
      ui.stopRest?.()
    } catch { /* no timers to stop */ }
  }

  const applyStash = async () => {
    const user = get().user
    if (!user) return
    const all = await readStashes()
    const exact = stashKey(serverBase(), user.id)
    const keys = Object.keys(all).filter(k => k === exact || (all[k]?.uid === user.id && !all[k]?.server))
    if (!keys.length) return
    const S = get().S
    let merged = S
    for (const k of keys) merged = all[k].adopt ? mergeStates(merged, all[k].state, { prefer: 'a' }) : mergeStates(merged, all[k].state)
    merged = Object.assign(clone(DEF), merged)
    merged.active = S.active || keys.map(k => carryActive(all[k].state, merged)).find(Boolean) || null
    persist(merged, false)
    markOwed(true)
    if (MOBILE) await nativePersist(true)
    await get().pushState()
    for (const k of keys) delete all[k]
    await writeStashes(all)
  }

  return { forgetSync, clearLocalSession, keepForPrevious, owedResult, stashOwed, stashActive, stopTimers, applyStash }
}
