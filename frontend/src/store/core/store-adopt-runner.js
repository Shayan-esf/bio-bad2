// Profile adoption flow and mobile mirror restore extracted from useStore.js.
import { api } from '@shared/api/api.js'
import { nativeLoad, readJsonFile } from '@app/lib/mobile.js'
import { mergeStates, localExtras } from '@domains/sync/lib/sync-merge.js'
import { sanitizeAccent } from '@app/lib/accent.js'
import { splitByPre } from './adopt-helpers.js'
import { carryActive, readOwner } from './tab-sync.js'
import { clone, DEF, hasData, MIRROR_OWNER_FILE } from './state.js'

export function createAdoptAndMirrorHelpers({
  get,
  getPulling, getRejoined, setForceNext, setSeenOwner,
  adoptOwed, failed, releaseAdopt, reached, adopt, dropSync, persist,
  markOwed, confirmed, keepDeviceCopy, applyStash, writeSync,
  metaOf, localChanged, mergeInto,
}) {
  const runAdopt = async (ask, { alwaysAsk = false } = {}) => {
    const pulling = getPulling()
    if (pulling) await pulling
    const owedMark = adoptOwed()
    const sameAccount = owedMark ? !!owedMark.rejoined : getRejoined()
    if (owedMark?.alwaysAsk) alwaysAsk = true
    let res
    try { res = await api('/api/data') }
    catch (e) {
      failed(e)
      if (!owedMark || e?.status === 401) releaseAdopt()
      throw e
    }
    let { state, rev } = res
    reached()
    let asked = false
    const askAbout = async extras => {
      if (!(extras.workouts || extras.bodyweight || extras.customEx || extras.routines || extras.setup) || typeof ask !== 'function') return false
      asked = true
      return !!(await ask(extras))
    }
    const reread = async () => {
      if (!asked) return
      try { const r = await api('/api/data'); if (r && r.state) ({ state, rev } = r) } catch { /* the first read */ }
    }
    const takeServer = () => {
      const copy = sanitizeAccent(Object.assign(clone(DEF), state))
      copy.active = carryActive(get().S, copy)
      if (rev != null) adopt(copy, rev)
      else { dropSync(); persist(copy, false, false); markOwed(false) }
      confirmed(get().S)
    }
    const S0 = get().S
    if (!state) {
      const push = hasData(S0) && (!alwaysAsk || sameAccount || await askAbout(localExtras(S0, null)))
      releaseAdopt()
      if (hasData(get().S) && !push) {
        if (asked) await keepDeviceCopy()
        takeServer()
        await applyStash()
        return { adopted: true, added: false }
      }
      markOwed(false)
      if (push) { if (rev != null) writeSync(rev, 0); setForceNext(true); await get().pushState() }
      else { if (rev != null) writeSync(rev, 0); confirmed(get().S) }
      await applyStash()
      return { adopted: false, added: false }
    }
    if (sameAccount) {
      releaseAdopt()
      const S = get().S
      const { base, owed } = metaOf()
      if (!hasData(S) || (!owed && base && !localChanged(S))) {
        takeServer()
        await applyStash()
        return { adopted: true, added: false, merged: false }
      }
      mergeInto(S, state, rev)
      await get().pushState()
      await applyStash()
      return { adopted: true, added: false, merged: true }
    }
    const pre = owedMark?.pre
    const keep = await askAbout(localExtras(pre ? splitByPre(S0, pre).before : S0, state))
    await reread()
    releaseAdopt()
    if (keep) {
      const S = get().S
      const merged = Object.assign(clone(DEF), mergeStates(state, S, { prefer: 'a' }))
      merged.active = carryActive(S, merged)
      for (const f of ['week', 'dayPlan']) {
        const mine = S[f] && typeof S[f] === 'object' ? S[f] : {}
        merged[f] = { ...mine, ...(merged[f] || {}) }
      }
      persist(merged, false)
      if (rev != null) writeSync(rev, 0, state?._wid)
      else dropSync()
      await get().pushState()
      await applyStash()
      return { adopted: true, added: true }
    }
    const later = pre ? splitByPre(get().S, pre).later : null
    if (asked) await keepDeviceCopy()
    takeServer()
    if (later) {
      const S = get().S
      const merged = Object.assign(clone(DEF), mergeStates(S, later, { prefer: 'a' }))
      merged.active = S.active || null
      persist(merged, false)
      if (rev != null) writeSync(rev, 0, state?._wid)
      else dropSync()
      await get().pushState()
    }
    await applyStash()
    return { adopted: true, added: false }
  }

  const restoreFromMirror = async remote => {
    const saved = await nativeLoad()
    if (!saved || (saved._ts || 0) <= (get().S._ts || 0)) return
    const of = await readJsonFile(MIRROR_OWNER_FILE)
    const who = remote?.user?.id || null
    let owner = null
    try { owner = localStorage.getItem('gym_owner') } catch { /* evicted along with the copy */ }
    if (!who || of?.owner !== who || (owner && owner !== who) || of.ts !== (saved._ts || 0)) return
    try { if (!owner) localStorage.setItem('gym_owner', who) } catch { /* setUser writes it again */ }
    setSeenOwner(readOwner())
    persist(sanitizeAccent(Object.assign(clone(DEF), saved)), false, false)
    dropSync()
    markOwed(true)
  }

  return { runAdopt, restoreFromMirror }
}
