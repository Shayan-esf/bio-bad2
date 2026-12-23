/* The per-user state files (`state-<uid>.json`): the document a client syncs.
 *
 * A file per uid rather than one big store, so a pull is one read and a push is one atomic
 * write. The cache in front of the reads is per instance and bounded by weight, count and age;
 * `invalidate` is for the one writer in the tree that cannot rely on mtime+size to notice its
 * own write.
 */
import fs from 'node:fs'
import path from 'node:path'
import { envNumber } from '../kernel/config.js'

// GET and PUT /api/data tell a profile with no state yet from one whose file cannot be read: the
// second answers 503 instead of an empty profile, which a device would adopt, or a write would
// replace, losing what a restore could still bring back.
export const UNREADABLE = Symbol('unreadable')

// A stored document as a client gets it: without the server's own notes `_unstamped` and `_prior`.
export function forClient(S) {
  if (!S || typeof S !== 'object' || !('_unstamped' in S || '_prior' in S)) return S
  const { _unstamped, _prior, ...rest } = S
  return rest
}

export function createStateStore({ dataDir }) {
  const file = uid => path.join(dataDir, 'state-' + uid.replace(/[^a-zA-Z0-9_-]/g, '') + '.json')

  function read(uid) {
    try { return JSON.parse(fs.readFileSync(file(uid), 'utf8')) } catch { return null }
  }

  function readStrict(uid) {
    let raw
    try { raw = fs.readFileSync(file(uid), 'utf8') }
    catch (e) { return e.code === 'ENOENT' ? null : UNREADABLE }
    try { return JSON.parse(raw) } catch { return UNREADABLE }
  }

  // The reminder tick and a few routes read every subscribed user's state file; most of those
  // files do not change between reads, and a stat is far cheaper than a read and a parse of a
  // state that can be megabytes. So the map is bounded, twice: the entries it holds never weigh
  // more than the byte budget, and never more than the count ceiling (which exists so a few
  // thousand empty files cannot make the map itself the thing that grows). An entry nobody has
  // hit for ten minutes is dropped — lazily, the next time that uid is touched, because a sweep
  // of the whole map on every read is O(profiles²) and cost more than the parses it avoided.
  //
  // Bytes, not entries, because the sweep is what has to fit. A cap counted in entries has to be
  // bigger than the number of profiles on the instance to help the sweep at all, and an instance
  // with more profiles than the cap re-reads and re-parses every state file on every tick: 500
  // profiles × 36 KB measured about a second of the 10 s tick spent inside JSON.parse on the main
  // thread, which stalls every request behind it. Weighted by the file's own size, the same sweep
  // is 500 stats. A parse costs more than the text it came from, so the budget is deliberately
  // modest, and both numbers are the operator's to raise.
  const CACHE_MAX_BYTES = Math.max(1 << 20, envNumber('STATE_CACHE_MAX_BYTES', 32 * 1024 * 1024) || 32 * 1024 * 1024)
  const CACHE_MAX = Math.max(1, envNumber('STATE_CACHE_MAX', 4096) || 4096)
  // Ten minutes: far longer than the gap between a client's polls (30 s) or the reminder tick's
  // (10 s), so nobody who is actually using the instance is ever evicted by age; the tests shorten
  // it, as they do REMINDER_TICK_MS.
  const CACHE_TTL_MS = Math.max(50, envNumber('STATE_CACHE_TTL_MS', 600000) || 600000)
  const cache = new Map() // uid -> { mtimeMs, size, hitAt, S }
  let heldBytes = 0

  // Map iteration order is insertion order, so re-inserting on every hit makes the first key the
  // least recently hit one — which is the one to evict.
  function drop(uid) {
    const entry = cache.get(uid)
    if (!entry) return
    cache.delete(uid)
    heldBytes -= entry.size
  }

  function put(uid, entry) {
    drop(uid)
    cache.set(uid, entry)
    heldBytes += entry.size
  }

  function trim() {
    while (cache.size > CACHE_MAX || heldBytes > CACHE_MAX_BYTES) {
      const oldest = cache.keys().next().value
      if (oldest === undefined) break
      drop(oldest)
    }
  }

  function readCached(uid) {
    let st
    try { st = fs.statSync(file(uid)) } catch { drop(uid); return null }
    const now = Date.now()
    const hit = cache.get(uid)
    if (hit && now - hit.hitAt > CACHE_TTL_MS) drop(uid)
    else if (hit && hit.mtimeMs === st.mtimeMs && hit.size === st.size) {
      hit.hitAt = now
      put(uid, hit)                         // re-inserted, so the map stays in hit order
      return hit.S
    }
    const S = read(uid)
    put(uid, { mtimeMs: st.mtimeMs, size: st.size, hitAt: now, S })
    trim()
    return S
  }

  function listIds() {
    try {
      return fs.readdirSync(dataDir)
        .filter(f => /^state-[a-zA-Z0-9_-]+\.json$/.test(f))
        .map(f => f.slice(6, -5))
    } catch {
      return []
    }
  }

  function invalidate(uid) { drop(uid) }

  return { file, read, readStrict, readCached, listIds, invalidate }
}
