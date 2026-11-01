/* The per-user state files (`state-<uid>.json`): the document a client syncs.
 *
 * A file per uid rather than one big store, so a pull is one read and a push is one atomic
 * write. The cache in front of the reads is per instance and bounded both by age and by count;
 * `invalidate` is for the one writer in the tree that cannot rely on mtime+size to notice its
 * own write.
 */
import fs from 'node:fs'
import path from 'node:path'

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
  // state that can be megabytes. A state can be megabytes, so the two bounds below are what keep
  // this a cache rather than a leak on an instance with more than one person on it: an entry
  // nobody has touched for ten minutes is dropped, and the map never holds more than the cap.
  // Map iteration order is insertion order, so re-inserting on every hit makes the first key the
  // least recently hit one — which is the one to evict.
  const CACHE_MAX = 64
  // Ten minutes: far longer than the gap between a client's polls (30 s) or the reminder tick's
  // (10 s), so nobody who is actually using the instance is ever evicted by age; the tests shorten
  // it, as they do REMINDER_TICK_MS.
  const CACHE_TTL_MS = Math.max(50, +(process.env.STATE_CACHE_TTL_MS || 600000) || 600000)
  const cache = new Map() // uid -> { mtimeMs, size, hitAt, S }

  function readCached(uid) {
    let st
    try { st = fs.statSync(file(uid)) } catch { cache.delete(uid); return null }
    const now = Date.now()
    for (const [k, v] of cache) if (now - v.hitAt > CACHE_TTL_MS) cache.delete(k)
    const hit = cache.get(uid)
    cache.delete(uid)                       // re-inserted below, so the map stays in hit order
    if (hit && hit.mtimeMs === st.mtimeMs && hit.size === st.size) {
      hit.hitAt = now
      cache.set(uid, hit)
      return hit.S
    }
    const S = read(uid)
    cache.set(uid, { mtimeMs: st.mtimeMs, size: st.size, hitAt: now, S })
    while (cache.size > CACHE_MAX) cache.delete(cache.keys().next().value)
    return S
  }

  function invalidate(uid) { cache.delete(uid) }

  return { file, read, readStrict, readCached, invalidate }
}
