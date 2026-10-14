// Where the copy in memory stands with the server, and what the saved copy owes it — the
// store's sync bookkeeping against localStorage. `base` is the revision the copy descends from
// (as { rev, ts, wid }); `owed` says it holds a change the server has not seen. Both belong to
// the copy, per tab; the marker and the dirty flag written beside the saved copy are shared by
// every tab of the browser, which is where several of the rules below come from.
import { SYNC_KEY, DIRTY_KEY } from './state.js'

export const readStoredSync = () => { try { return JSON.parse(localStorage.getItem(SYNC_KEY)) || null } catch { return null } }
export const storedOwed = () => { try { return localStorage.getItem(DIRTY_KEY) === '1' } catch { return false } }

export function createPersistence(get) {
  /* Where the copy in memory stands with the server: the revision it descends from (`base`, as
     { rev, ts }) and whether it owes the server a change (`owed`). Both belong to the copy, per
     tab. The marker and the dirty flag in localStorage are shared by every tab of the browser:
     a tab left open used to quote the revision ANOTHER tab had just synced, so the server saw a
     current baseRev, took the stale copy without a 409, and the workout logged in the other tab
     was gone (#283); and a tab that owed nothing read another tab's failed push as its own,
     merged where it should have adopted, and brought back what the other tab had just deleted.
     Every copy this store puts in place records where it stands; storage is only where a copy
     loaded fresh (a new tab, a reload) learns it, which is why persist writes them beside it.
     A copy set on the store directly, not through persist, has nothing recorded yet: it takes
     what storage says the first time it is asked, and keeps that. */
  const meta = new WeakMap()
  const metaOf = (S = get().S) => {
    let m = meta.get(S)
    if (!m) { m = { base: readStoredSync(), owed: storedOwed() }; meta.set(S, m) }
    return m
  }
  // The saved copy is not the one in memory: its last write was refused (storage full). The
  // marker and the dirty flag then must not describe the copy in memory, or a restart loads the
  // older saved copy as one in step with a newer revision, calls it synced, and its next push
  // (a conditional one that matches) deletes from the server everything it received meanwhile.
  // Until a write lands again the marker is left out (a restart merges, its first-sync path) and
  // the copy stays owed.
  let lag = false
  const lagged = () => lag
  const writeRefused = () => { lag = true }
  const saveMarker = base => {
    try {
      if (!base || lag) { localStorage.removeItem(SYNC_KEY); return }
      const v = JSON.stringify(base)
      // Unchanged, it is not written again: other tabs react to this key moving (see below).
      if (localStorage.getItem(SYNC_KEY) !== v) localStorage.setItem(SYNC_KEY, v)
    } catch { /* storage refused — the copy in memory still knows */ }
  }
  const writeLanded = base => { lag = false; saveMarker(base) }
  const saveOwed = owed => { try { if (owed || lag) localStorage.setItem(DIRTY_KEY, '1'); else localStorage.removeItem(DIRTY_KEY) } catch { /* as above */ } }
  // `wid`: the write id of the server's document at that revision (api/server.js PUT /api/data):
  // the same `rev` after the server went back in time names a different document.
  const writeSync = (rev, ts, wid) => {
    const base = { rev, ts: ts || 0, ...(typeof wid === 'string' ? { wid } : {}) }
    meta.set(get().S, { ...metaOf(), base })
    saveMarker(base)
  }
  const dropSync = () => { meta.set(get().S, { ...metaOf(), base: null }); saveMarker(null) }
  const markOwed = owed => { meta.set(get().S, { ...metaOf(), owed }); saveOwed(owed) }
  return { meta, metaOf, saveMarker, saveOwed, writeSync, dropSync, markOwed, lagged, writeLanded, writeRefused }
}
