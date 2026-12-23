// Kept-changes (stash) and profile-adoption actions extracted from useStore.js.
import { MOBILE } from '@app/lib/mobile.js'
import { referencedHashes } from '@domains/media/lib/media-refs.js'
import { stashKey } from './store-stash.js'

export function createAdoptAndStashActions({
  set, get,
  readStashes,
  getAdoptHold, setHold, getAdopting, setAdopting,
  runAdopt, claimSaved, releaseAdopt, adoptOwed, nativePersist,
}) {
  return {
    keptRev: 0,
    async keptChanges() {
      const all = await readStashes()
      return Object.values(all).map(({ server, uid, name, at }) => ({ server: server || null, uid, name, at }))
    },
    async keptState(server, uid) {
      const all = await readStashes()
      return all[stashKey(server, uid)]?.state || null
    },
    async stashedMediaHashes() {
      const all = await readStashes()
      return new Set(Object.values(all).flatMap(e => [...referencedHashes(e?.state)]))
    },
    adoptProfile(ask, opts = {}) {
      const active = getAdopting()
      if (active) return active
      setHold(true)
      const promise = runAdopt(ask, opts)
        .then(r => { claimSaved(); return r })
        .catch(e => { if (!adoptOwed()) releaseAdopt(); throw e })
        .finally(() => { setAdopting(null) })
      setAdopting(promise)
      return promise
    },
    async resumeAdoption(ask) {
      const m = adoptOwed()
      if (!m) { if (getAdoptHold() && !getAdopting()) releaseAdopt(); return null }
      const active = getAdopting()
      if (active) return active
      try {
        if (typeof ask !== 'function') ask = (await import('@app/sheets.jsx')).askAddDeviceData
        const r = await get().adoptProfile(ask, { alwaysAsk: !!m.alwaysAsk })
        if (MOBILE) { await nativePersist(true); if (get().needsMobileOnboarding) set({ needsMobileOnboarding: false }) }
        return r
      } catch (e) {
        if (e?.status === 401) {
          releaseAdopt()
          get().setUser(null)
        }
        return null
      }
    },
  }
}
