/* The outbound half of the Telegram mirror: POST an athlete's snapshot to the bot's ingest
 * endpoint, with the coalescing that keeps a workout save from becoming a request per set.
 *
 * One function is built in server.js and handed to every module through the routeDeps bag
 * (api/ARCHITECTURE.md: a feature never imports a sibling feature). modules/sync, modules/membership
 * and modules/gym therefore call `pushTelegramSnapshot(uid)` as a plain function — the same way the
 * assistant reads health data through `readHealthStore` instead of importing modules/health.
 *
 * The destination is the bot, not Supabase. The Supabase service-role key stays in the bot's own
 * environment; the app holds only a shared secret, so a compromised app instance cannot read or
 * rewrite every athlete's row.
 *
 * Nothing here writes to disk and nothing reads the environment: the URL and secret arrive from
 * server.js, which is the only place that reads them. A module under modules/ may not import `fs`
 * (test/architecture.test.js), and this file does not need to.
 *
 * Failure policy: every path swallows. A mirror that is down, a timeout, a 500 — none of them may
 * turn a successful workout save into an error for the athlete. What went wrong is logged; the
 * snapshot on the other side simply stays one write behind until the next push.
 */

import { log } from '../../kernel/log.js'
import { effectiveRoutineId } from '../../queue.js'
import { normalizePhone } from '../../password.js'
import { buildSnapshot, athleteRow, traineeRow } from './lib.js'

// A workout save fires PUT /api/data, which fires this. That route runs on every set, every
// settings toggle, every weigh-in — so the push is coalesced, twice over:
//
//   DEBOUNCE_MS  a trailing timer per uid: a burst of saves becomes one push a minute after the
//                last one. An athlete asking the bot mid-session does not need per-set freshness.
//   MIN_GAP_MS   a hard ceiling per uid: whatever the debounce says, one push per five minutes at
//                most. Without it a client saving every 30 s would push every 80 s, forever.
export const DEBOUNCE_MS = 60000
export const MIN_GAP_MS = 300000
// A single push must not hold a request open; the caller never awaits it anyway.
const TIMEOUT_MS = 8000

/**
 * @param {object} options
 * @param {string} options.url         the bot's ingest URL
 * @param {string} options.secret      the shared secret the ingest endpoint expects
 * @param {(uid: string) => object|null} options.snapshotFor  builds the payload for one athlete
 * @param {typeof fetch} [options.fetchImpl]
 * @param {() => number} [options.now]  injectable clock, so the debounce test is fast
 * @param {number} [options.debounceMs] the tests shorten it, as they do REMINDER_TICK_MS
 * @param {number} [options.minGapMs]
 */
export function createSnapshotPusher({
  url, secret, snapshotFor, fetchImpl = globalThis.fetch, now = Date.now,
  debounceMs = DEBOUNCE_MS, minGapMs = MIN_GAP_MS
}) {
  const timers = new Map()  // uid -> { handle, dueAt }
  const lastAt = new Map()  // uid -> ms of the last push attempt
  const stats = { pushed: 0, failed: 0, lastPushAt: null }

  /**
   * Schedule a push for `uid`. Never throws and never returns a promise the caller must handle.
   * `immediate: true` bypasses the debounce — used when a profile is created or linked, where an
   * athlete is waiting for an answer right now.
   */
  function push(uid, { immediate = false } = {}) {
    if (!url || !secret || !uid) return
    if (immediate) return void flush(uid)

    const since = now() - (lastAt.get(uid) || 0)
    if (since >= minGapMs) {
      arm(uid, debounceMs)
      return
    }
    // Inside the ceiling window: come back when it expires.
    arm(uid, Math.max(debounceMs, minGapMs - since))
  }

  function arm(uid, delay) {
    const existing = timers.get(uid)
    // A pending push only ever moves later, never earlier: a chatty client cannot shorten its own
    // ceiling by saving more often.
    if (existing && existing.dueAt >= now() + delay) return
    if (existing) clearTimeout(existing.handle)
    const handle = setTimeout(() => { timers.delete(uid); void flush(uid) }, delay)
    // A pending push must not keep a shutting-down server alive.
    if (typeof handle.unref === 'function') handle.unref()
    timers.set(uid, { handle, dueAt: now() + delay })
  }

  async function flush(uid) {
    lastAt.set(uid, now())
    try {
      const payload = snapshotFor(uid)
      if (!payload) return
      const ok = await post(payload)
      if (ok) {
        stats.pushed++
        stats.lastPushAt = new Date().toISOString()
      } else {
        stats.failed++
      }
    } catch (error) {
      stats.failed++
      log.error('telegram-sync: push failed', uid, error?.message || String(error))
    }
  }

  async function post(payload) {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
    try {
      const res = await fetchImpl(url, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-sync-secret': secret },
        body: JSON.stringify(payload),
        signal: controller.signal
      })
      if (!res.ok) {
        log.error('telegram-sync: mirror answered', res.status)
        return false
      }
      return true
    } finally {
      clearTimeout(timer)
    }
  }

  /** Flush everything pending now. The tests use it; so would a graceful shutdown. */
  async function drain() {
    const uids = [...timers.keys()]
    for (const entry of timers.values()) clearTimeout(entry.handle)
    timers.clear()
    for (const uid of uids) await flush(uid)
  }

  return Object.assign(push, {
    immediate: uid => push(uid, { immediate: true }),
    drain,
    stats: () => ({ ...stats, pending: timers.size })
  })
}

/**
 * The payload builder handed to `createSnapshotPusher`. Reads the athlete's own documents and
 * returns the body the mirror expects, or null when there is nothing worth sending — no such
 * profile, or a state file that will not parse, in which case publishing an empty plan over a good
 * one would be a lie rather than a refresh.
 *
 * `effectiveRoutineId` comes from api/queue.js at the top of this file, not from the caller: it is a
 * root-level library with fixed name (api/ARCHITECTURE.md), reached directly by modules/push/engine.js
 * the same way. Everything else arrives in the bag, because it is another feature's store.
 *
 * @param {object} deps  db, readState, readMembership, and an optional clock override
 */
export function createSnapshotBuilder({ db, readState, readMembership, todayIn = defaultToday }) {
  return function snapshotFor(uid) {
    const user = (db.users || []).find(u => u?.id === uid)
    // The mirror keys every row on the phone, so a profile without one has nothing to publish.
    if (!user || !user.phone) return null
    const state = readState(uid)
    // A state file that will not parse comes back as a Symbol (store/state.js UNREADABLE). Skip it:
    // an empty snapshot over a good one would tell the athlete their plan is gone.
    if (state !== null && typeof state !== 'object') return null

    const iso = todayIn(user, state)
    const membership = readMembership(uid)?.membership || null
    const gyms = db.gyms || []
    const coach = resolveCoach(db, user)
    const snapshot = buildSnapshot({ uid, state, membership, gyms, iso, effectiveRoutineId, coach })
    const gym = gyms.find(g => g?.id === membership?.gymId)
    return {
      athlete: athleteRow({ uid, user, membership, gymName: gym?.name, coach }),
      snapshot,
      classes: snapshot.classes
    }
  }
}

/**
 * The coach a profile belongs to. Three spellings exist in the app and all three are honoured, in
 * the order that is most specific: the trainee's own `coachId` (set when a coach request is
 * approved, admin/coaches.js#177), the coach record's `userId` back-link, and finally a phone match
 * — which is how a coach who registered without the admin ever linking them is still found.
 */
export function resolveCoach(db, user) {
  const coaches = db.coaches || []
  if (!coaches.length) return null
  if (user?.coachId) {
    const byUser = coaches.find(c => c?.id === user.coachId)
    if (byUser) return byUser
  }
  const byBacklink = coaches.find(c => c?.userId && c.userId === user?.id)
  if (byBacklink) return byBacklink
  if (user?.phone) {
    const byPhone = coaches.find(c => c?.phone && normalizePhone(c.phone) === user.phone)
    if (byPhone) return byPhone
  }
  return null
}

/**
 * The trainees of one coach, for the coach surface. This is the same read the admin's trainees tab
 * does (modules/admin/coaches.js), narrowed to one coach and reduced to what a Telegram message can
 * carry.
 *
 * @param {{ db: object, readState: Function, readMembership: Function, todayIn?: Function }} deps
 * @param {object} coach  the `db.coaches[]` record
 * @param {string} iso    today, on the coach's clock
 */
export function traineesOf({ db, readState, readMembership, todayIn = defaultToday }, coach, iso) {
  if (!coach) return []
  const rows = []
  for (const user of db.users || []) {
    if (!user?.id) continue
    // A coach is not their own trainee, and an admin's account is not one either.
    if (user.id === coach.userId) continue
    const theirs = user.coachId === coach.id ||
      (user.phone && normalizePhone(user.phone) === normalizePhone(coach.phone || ''))
    if (!theirs) continue
    let state = null
    try { state = readState(user.id) } catch { state = null }
    if (state && typeof state === 'symbol') state = null
    const membership = readMembership(user.id)?.membership || null
    const plan = (db.trainees || []).find(t => t.id === user.id)?.currentPlanName || null
    rows.push(traineeRow({
      user, state, membership,
      iso: iso || todayIn(user, state),
      coachId: coach.id,
      planName: plan
    }))
  }
  return rows
}

/**
 * The athlete's own calendar day. There is no per-user timezone on the server — the client's
 * reminder carries one (`S.reminder.tz`) and that is the closest thing to "where this person is",
 * so a day boundary follows it exactly as the push engine already does.
 */
function defaultToday(_user, state) {
  const tz = state?.reminder?.tz
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: typeof tz === 'string' && tz ? tz : 'UTC',
      year: 'numeric', month: '2-digit', day: '2-digit'
    }).formatToParts(new Date())
    const get = t => parts.find(p => p.type === t)?.value || ''
    return `${get('year')}-${get('month')}-${get('day')}`
  } catch {
    return new Date().toISOString().slice(0, 10)
  }
}

export { defaultToday }

/**
 * A class save changes what every athlete of that gym sees, so it is not one uid's update. This
 * walks the profiles whose membership names the gym and pushes each. Rare enough (an admin editing
 * a class) to read every membership; the alternative — a per-gym fan-out list — would need its own
 * store to keep in step with the same memberships.
 *
 * Built in server.js alongside the pusher and handed to modules/gym through the bag.
 */
export function createGymFanout({ db, readMembership, push }) {
  return function pushGym(gymId, { immediate = true } = {}) {
    if (!gymId) return 0
    let n = 0
    for (const user of db.users || []) {
      if (!user?.id || !user.phone) continue
      let membership = null
      try { membership = readMembership(user.id)?.membership || null } catch { continue }
      if (membership?.gymId !== gymId) continue
      try { push(user.id, { immediate }); n++ } catch { /* logged inside the pusher */ }
    }
    return n
  }
}