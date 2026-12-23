// Profile mutation, history edit, unit, reset, guest, config and setUser actions extracted from useStore.js.
import { api } from '@shared/api/api.js'
import { rememberDefaultLang } from '@shared/lib/i18n/default-lang.js'
import { MOBILE, writeAutoBackup } from '@app/lib/mobile.js'
import { stampChange, highestStamp, keepReset, resetIdsOf, mergeResetIds } from '@domains/sync/lib/sync-merge.js'
import { convertStateUnit } from '@domains/workout/lib/progression/units.js'
import { saveWorkoutEdit, deleteEditedWorkout } from '@domains/workout/lib/session-edit.js'
import { preOf } from './adopt-helpers.js'
import {
  KEY, AUTO_BACKUP_SOON_MS, logoutOwed, gainedWorkoutMedia,
  clone, restartedState, sanitizeWorkouts,
} from './state.js'

export function createProfileAndConfigActions({
  set, get,
  getBackupTm, setBackupTm,
  getConfigFetch, setConfigFetch,
  setReplaceRev, setForceNext,
  getRejoined, setRejoined,
  getAdoptHold, setAdoptHold,
  clearPushTm, readAdopt, writeAdopt,
  syncFromSaved, keepForPrevious, forgetSync,
  setSeenOwner, setHandedOver,
  persist, nativePersist, setSync,
}) {
  return {
    update(mut, push = true) {
      const prev = get().S
      const S = clone(prev)
      mut(S)
      sanitizeWorkouts(S.workouts)
      S._ts = stampChange(prev, S, Date.now())
      persist(S, push)
      if (MOBILE && S.autoBackup && gainedWorkoutMedia(prev, S)) {
        clearTimeout(getBackupTm())
        setBackupTm(setTimeout(() => { setBackupTm(null); get().autoBackupNow() }, AUTO_BACKUP_SOON_MS))
      }
    },

    saveHistoryEdit() {
      let saved = null
      get().update(S => { saved = saveWorkoutEdit(S) })
      return saved
    },
    discardHistoryEdit() { get().update(S => { S.active = null }) },
    deleteHistoryEdit() {
      let removed = false
      get().update(S => { removed = deleteEditedWorkout(S) })
      return removed
    },

    setUnit(to, { convert = true } = {}) {
      const S0 = get().S
      if ((S0.unit || 'kg') === to) return null
      const S = clone(convert ? convertStateUnit(S0, to) : { ...S0, unit: to })
      S.unitSet = { at: Math.max(Date.now(), highestStamp(S0) + 1), convert }
      persist(S, true)
      return convert && get().ready ? get().pushState() : null
    },

    resetEverything() {
      const cur = get().S
      const S = restartedState(cur)
      S.resetAt = Math.max(Date.now(), highestStamp(cur) + 1)
      S.resetIds = mergeResetIds(cur.resetIds, resetIdsOf(cur))
      get().replaceState(S, !!get().user)
      if (!get().user) return Promise.resolve()
      return api('/api/data').then(res => {
        const now = get().S
        if (!res?.state || now.resetAt !== S.resetAt) return
        const ids = mergeResetIds(now.resetIds, mergeResetIds(res.state.resetIds, resetIdsOf(res.state)))
        if (JSON.stringify(ids) === JSON.stringify(now.resetIds)) return
        persist(Object.assign(clone(now), { resetIds: ids }), true)
      }).catch(() => {})
    },

    replaceState(S, push = false, { baseRev = null, baseWid } = {}) {
      if (push) { if (baseRev != null) setReplaceRev({ rev: baseRev, wid: baseWid }); else setForceNext(true) }
      persist(keepReset(get().S, clone(S)), push)
    },

    autoBackupNow() {
      const S = get().S
      if (MOBILE && S.autoBackup) writeAutoBackup(S)
    },

    isGuest: () => localStorage.getItem('gym_guest') === '1',
    setGuest(v) {
      if (v) localStorage.setItem('gym_guest', '1'); else localStorage.removeItem('gym_guest')
      set({})
      if (v) setSync({ auth: false, offline: false, lastError: null })
    },

    config: null,
    async loadConfig() {
      if (get().config) return get().config
      return get().refreshConfig()
    },
    async refreshConfig() {
      const active = getConfigFetch()
      if (active) return active
      const promise = (async () => {
        try { const c = await api('/api/config'); rememberDefaultLang(c); set({ config: c }); return c }
        catch { return null }
        finally { setConfigFetch(null) }
      })()
      setConfigFetch(promise)
      return promise
    },

    setUser(u, { adopt } = {}) {
      if (u) {
        const owner = localStorage.getItem('gym_owner')
        const rejoined = owner === u.id
        setRejoined(rejoined)
        const other = !!owner && owner !== u.id
        if (adopt) {
          setAdoptHold(true)
          clearPushTm()
        } else {
          const m = readAdopt()
          if (m && m.uid !== u.id) writeAdopt(null)
          setAdoptHold(!!m && m.uid === u.id)
        }
        syncFromSaved()
        if (other) {
          keepForPrevious(owner)
          forgetSync()
          localStorage.removeItem(KEY)
          localStorage.setItem('gym_owner_name', u.name || '')
          localStorage.setItem('gym_owner', u.id)
          setSeenOwner(u.id)
          persist(restartedState(get().S), false)
          setSync({ pending: false, lastSynced: 0, lastError: null })
        }
        if (adopt) writeAdopt({ uid: u.id, rejoined: getRejoined(), alwaysAsk: !!adopt.alwaysAsk, pre: preOf(get().S) })
        localStorage.setItem('gym_owner_name', u.name || '')
        localStorage.setItem('gym_owner', u.id)
        setSeenOwner(u.id)
        setHandedOver(false)
        localStorage.setItem('gym_user', JSON.stringify(u)); localStorage.removeItem('gym_guest')
        logoutOwed(false)
        if (!adopt && !other && owner !== u.id) persist(get().S, false, false)
        if (other && MOBILE) nativePersist(true)
        if (get().config && !('coach' in get().config)) get().refreshConfig()
      } else {
        setRejoined(false)
        setAdoptHold(false)
        localStorage.removeItem('gym_user')
      }
      set({ user: u })
      setSync({ held: getAdoptHold() })
    },
  }
}
