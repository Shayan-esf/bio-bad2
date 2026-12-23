// pushState, pullState, syncNow and unsyncedChanges actions extracted from useStore.js.
import { api } from '@shared/api/api.js'
import { pendingRefCount } from '@domains/media/lib/media-owed.js'
import { countChanges } from '@domains/sync/lib/sync-changes.js'
import { sanitizeAccent } from '@app/lib/accent.js'
import { carryActive } from './tab-sync.js'
import { readFingerprint } from './sync-status.js'
import { clone, DEF, hasData, restoredStateFor } from './state.js'

export function createSyncEngineActions({
  get,
  getAdoptHold,
  getPushTm, clearPushTm,
  getPushing, setPushing,
  getPushAgain, setPushAgain,
  getPulling, setPulling,
  getPushPending, setPushPending,
  setLastCheck,
  doPush, reached, metaOf, dropSync, persist, confirmed,
  mergeInto, adopt, writeSync, localChanged, failed, setSync, owes,
}) {
  return {
    async pushState() {
      if (!get().user || get().isGhost || get().presenterMode) return
      clearPushTm()
      if (getAdoptHold()) return
      const active = getPushing()
      if (active) { setPushAgain(true); return active.then(() => getPushing()) }
      const promise = doPush().finally(() => {
        setPushing(null)
        if (getPushAgain()) { setPushAgain(false); get().pushState() }
      })
      setPushing(promise)
      return promise
    },

    async pullState() {
      if (getAdoptHold() || get().presenterMode) return
      const active = getPulling()
      if (active) return active
      const promise = (async () => {
        try {
          if (getPushTm()) { clearPushTm(); await get().pushState() }
          else if (getPushing()) await getPushing()
          const res = await api('/api/data')
          setLastCheck(Date.now())
          reached()
          const { state, rev } = res
          const S = get().S
          const { base, owed } = metaOf()
          const dirty = owed || getPushPending()
          if (rev == null) {
            dropSync()
            const restored = restoredStateFor(S, state, dirty)
            if (restored) { persist(restored, false, false); confirmed(get().S) }
            else if (hasData(S)) await get().pushState()
            return
          }
          if (!base) {
            if (dirty && state) { mergeInto(S, state, rev); setPushPending(false); await get().pushState(); return }
            const restored = restoredStateFor(S, state, false)
            if (restored) { adopt(restored, rev); confirmed(get().S) }
            else if (hasData(S)) { writeSync(rev, 0, state?._wid); await get().pushState() }
            else { writeSync(rev, state?._ts || 0, state?._wid); confirmed(get().S) }
            return
          }
          const wid = state?._wid
          const serverMoved = rev !== base.rev || (!!base.wid && !!wid && wid !== base.wid)
          const descends = !base.wid || !wid || wid === base.wid || (Array.isArray(state?._wids) && state._wids.includes(base.wid))
          const changed = dirty || localChanged(S)
          if (!serverMoved) { if (changed) await get().pushState(); else confirmed(S); return }
          if (!state) { writeSync(rev, 0); if (hasData(S)) await get().pushState(); return }
          if (!descends) { mergeInto(S, state, rev); setPushPending(false); await get().pushState(); return }
          if (!changed) { const next = sanitizeAccent(Object.assign(clone(DEF), state)); next.active = carryActive(S, next); adopt(next, rev); confirmed(get().S); return }
          mergeInto(S, state, rev)
          setPushPending(false)
          await get().pushState()
        } catch (e) {
          if (e?.status === 403 && (e?.data?.code === 'account_disabled' || e?.data?.banned)) {
            get().setBanInfo({
              isBanned: true,
              reason: e.data.reason || '',
              banDate: e.data.banDate,
              bannedBy: e.data.bannedBy,
              userName: e.data.user?.name || get().user?.name || 'کاربر'
            })
          }
          failed(e)
        } finally {
          setPulling(null)
        }
      })()
      setPulling(promise)
      return promise
    },

    async syncNow() {
      if (!get().user) { setSync({}); return get().sync }
      if (getAdoptHold()) { await get().resumeAdoption(); if (getAdoptHold()) return get().sync }
      const active = getPulling()
      if (active) await active
      await get().pullState()
      return get().sync
    },

    unsyncedChanges() {
      if (!get().user) return { owed: false, count: 0 }
      const media = pendingRefCount(get().S)
      const withMedia = media ? { media } : {}
      if (!owes()) return { owed: media > 0, count: 0, ...withMedia }
      const count = countChanges(get().S, readFingerprint())
      return { owed: count !== 0 || media > 0, count, ...withMedia }
    },
  }
}
