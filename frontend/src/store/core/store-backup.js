// Backup conflict check and import/merge actions extracted from useStore.js.
import { api } from '@shared/api/api.js'
import { sanitizeAccent } from '@app/lib/accent.js'
import { ensureHydratedProfileOnImport } from '@shared/lib/profile/profile-model.js'
import {
  entryKey, highestStamp, keepReset, mergeStates, stampReplace, stampRestore,
} from '@domains/sync/lib/sync-merge.js'
import { clone, DEF } from './state.js'
import { carryActive } from './tab-sync.js'

export function createBackupActions({ set, get, metaOf, owes, persist, writeSync }) {
  let importRead = null

  return {
    async importConflict(backup) {
      if (!get().user) return null
      let res
      try { res = await api('/api/data') } catch { return null }
      const state = res?.state
      importRead = { uid: get().user?.id, state: state || null, rev: res?.rev ?? null }
      if (!state) return null
      const key = w => entryKey('workouts', w)
      const inBackup = new Set((Array.isArray(backup?.workouts) ? backup.workouts : []).filter(Boolean).map(key))
      const server = (Array.isArray(state.workouts) ? state.workouts : []).filter(Boolean)
      const onServer = new Set(server.map(key))
      const workouts = server.filter(w => !inBackup.has(key(w))).length
      const mine = owes() ? (get().S.workouts || []).filter(w => w && !inBackup.has(key(w)) && !onServer.has(key(w))).length : 0
      return workouts + mine ? { workouts: workouts + mine, state, rev: res.rev, local: mine > 0 || owes() } : null
    },

    importBackup(backup, { mergeWith } = {}) {
      const cur = get().S
      const uid = get().user?.id
      const read = mergeWith?.state ? mergeWith : importRead && importRead.uid === uid ? importRead : null
      importRead = null
      const server = read?.state || null
      const now = Math.max(Date.now(), highestStamp(cur) + 1, highestStamp(server) + 1, highestStamp(backup) + 1)
      const isMerge = Boolean(mergeWith && (mergeWith.mode === 'merge' || mergeWith.state || mergeWith.local))
      const next = sanitizeAccent(Object.assign(clone(DEF), backup))
      if (!isMerge) ensureHydratedProfileOnImport(next, get().user)

      const impName = next.profile?.fullName
      if (impName && impName.trim()) {
        try {
          localStorage.setItem('gym_owner_name', impName.trim())
          const curUser = get().user
          if (!curUser || curUser.name === 'Guest' || !curUser.name || curUser.name === 'کاربر') {
            const updatedUser = { id: curUser?.id || ('usr_' + Date.now()), name: impName.trim() }
            set({ user: updatedUser })
            localStorage.setItem('gym_user', JSON.stringify(updatedUser))
          }
        } catch {}
      }

      try {
        const rawComp = backup.companion || next.companion
        if (rawComp) {
          localStorage.setItem('biopod_companion_v1', typeof rawComp === 'string' ? rawComp : JSON.stringify(rawComp))
        }
      } catch {}

      const running = carryActive(cur, next) || next.active || null

      if (!isMerge) {
        stampRestore(next, [cur, server], now)
        stampReplace(next, [cur, server].filter(Boolean), now)
        next._ts = now
        next.active = running
        const at = read?.rev != null ? { rev: read.rev, wid: read.state?._wid } : metaOf().base
        get().replaceState(next, !!uid, { baseRev: at?.rev ?? null, baseWid: at?.wid })
        return
      }
      const others = mergeWith?.state ? (mergeWith.local ? mergeStates(cur, mergeWith.state) : mergeWith.state) : cur
      const merged = keepReset(others, keepReset(cur, Object.assign(clone(DEF), mergeStates(next, others, { prefer: 'a' }))))
      ensureHydratedProfileOnImport(merged, get().user)
      stampRestore(merged, [cur, mergeWith?.state, next].filter(Boolean), now)
      merged._ts = now
      merged.active = carryActive({ unit: next.unit, active: running }, merged)
      if (uid) {
        persist(merged, true)
        if (mergeWith?.rev != null) writeSync(mergeWith.rev, 0, mergeWith.state?._wid)
      } else {
        persist(merged, false)
      }
    },
  }
}
