// The Telegram mirror's publisher: the payload it builds, the secret it checks, and the coalescing
// that keeps a workout save from becoming a request per set.
//
// The pure half imports modules/telegram-sync/lib.js directly. The route half spawns the real
// server.js with the mirror switched on and a local sink standing in for the bot's ingest endpoint —
// the same pattern as server-data-rev.test.js, and the only honest way to prove the wiring.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import crypto from 'node:crypto'
import fs from 'node:fs'
import http from 'node:http'
import os from 'node:os'
import path from 'node:path'
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { boundPort } from './helpers.mjs'
import { buildSnapshot, summarizeMembership, gymClasses, daySummary } from '../modules/telegram-sync/lib.js'

/* ================================================================ pure payload ========== */

const ROUTINES = [
  { id: 'r1', name: 'پوش — سینه', emoji: '💪' },
  { id: 'r2', name: 'پا', emoji: '🦵' }
]

const STATE = {
  routines: ROUTINES,
  week: { 6: ['r1'] },               // JS getDay() 6 = Saturday
  dayPlan: { '2026-10-12': 'rest' },
  workouts: [{ d: '2026-10-01' }, { d: '2026-10-05' }, { d: '2026-09-20' }]
}

test("today's routine is the caller's answer, never re-derived here", () => {
  const s = buildSnapshot({
    uid: 'u1', state: STATE, membership: null, gyms: [], iso: '2026-10-10',
    effectiveRoutineId: () => 'r1'
  })
  assert.equal(s.today_routine_name, 'پوش — سینه')
  assert.equal(s.today_routine_emoji, '💪')
  assert.equal(s.today_is_rest, false)
})

test('a rest day is an answer, not missing data', () => {
  const s = buildSnapshot({
    uid: 'u1', state: STATE, membership: null, gyms: [], iso: '2026-10-12',
    effectiveRoutineId: () => null
  })
  assert.equal(s.today_is_rest, true)
  assert.equal(s.today_routine_id, null)
})

test('the week ahead is seven dated entries', () => {
  const s = buildSnapshot({
    uid: 'u1', state: STATE, membership: null, gyms: [], iso: '2026-10-10',
    effectiveRoutineId: () => 'r1'
  })
  assert.deepEqual(s.week_ahead.map(d => d.iso),
    ['2026-10-10', '2026-10-11', '2026-10-12', '2026-10-13', '2026-10-14', '2026-10-15', '2026-10-16'])
})

test('a routine the state no longer holds reads as a rest day', () => {
  const d = daySummary({ routines: [] }, 'gone', '2026-10-10')
  assert.equal(d.rest, true)
  assert.equal(d.name, '')
})

test('a throwing rule does not take the snapshot down with it', () => {
  const s = buildSnapshot({
    uid: 'u1', state: STATE, membership: null, gyms: [], iso: '2026-10-10',
    effectiveRoutineId: () => { throw new Error('bad document') }
  })
  assert.equal(s.today_is_rest, true)
  assert.equal(s.week_ahead.length, 7)
})

test('no state at all still produces a usable snapshot', () => {
  const s = buildSnapshot({
    uid: 'u1', state: null, membership: null, gyms: [], iso: '2026-10-10',
    effectiveRoutineId: () => null
  })
  assert.equal(s.today_is_rest, true)
  assert.deepEqual(s.week_ahead, [])
  assert.equal(s.membership, null)
})

test('a routine name keeps the coach own digits and punctuation', () => {
  const s = daySummary({ routines: [{ id: 'r', name: 'پرس ۳×۸' }] }, 'r', '2026-10-10')
  assert.equal(s.name, 'پرس ۳×۸')
})

/* ================================================================ membership ============ */

const PASS = { totalSessions: 12, startDate: '2026-10-01', endDate: '2026-11-01' }

test('attendance counts only workouts inside the pass', () => {
  const m = summarizeMembership(STATE, PASS, '2026-10-10')
  assert.equal(m.attendedCount, 2)
  assert.equal(m.remainingSessions, 10)
  assert.equal(m.isUnlimited, false)
  assert.equal(m.daysRemaining, 22)
  assert.equal(m.isExpired, false)
  assert.equal(m.isExpiringSoon, false)
})

test('a pass with no sessions left is expired whatever the calendar says', () => {
  const m = summarizeMembership(
    { workouts: [{ d: '2026-10-02' }, { d: '2026-10-03' }] },
    { totalSessions: 2, startDate: '2026-10-01', endDate: '2026-11-01' },
    '2026-10-10'
  )
  assert.equal(m.remainingSessions, 0)
  assert.equal(m.isExpired, true)
})

test('an unlimited pass reports null remaining, not zero', () => {
  const m = summarizeMembership({ workouts: [] }, { totalSessions: 0, endDate: '2026-11-01' }, '2026-10-10')
  assert.equal(m.isUnlimited, true)
  assert.equal(m.remainingSessions, null)
})

test('a pass with no end date is not silently expired', () => {
  const m = summarizeMembership({ workouts: [] }, { totalSessions: 12, startDate: '2026-10-01' }, '2026-10-10')
  assert.equal(m.endDate, null)
  assert.equal(m.daysRemaining, null)
  assert.equal(m.isExpired, false)
})

test('a Jalali end date is reported as absent rather than mis-parsed', () => {
  const m = summarizeMembership({ workouts: [] }, { totalSessions: 12, endDate: '۱۴۰۵/۰۸/۱۰' }, '2026-10-10')
  assert.equal(m.endDate, null)
})

test('no pass at all is null, so the bot says "no membership" rather than zero', () => {
  assert.equal(summarizeMembership({ workouts: [] }, null, '2026-10-10'), null)
  assert.equal(summarizeMembership({ workouts: [] }, undefined, '2026-10-10'), null)
})

test('the gym name, coach and id survive onto the card', () => {
  const m = summarizeMembership({ workouts: [] }, {
    totalSessions: 12, gymName: 'باشگاه اکسیژن پرو', coachName: 'شایان', gymId: 'g1'
  }, '2026-10-10')
  assert.equal(m.gymName, 'باشگاه اکسیژن پرو')
  assert.equal(m.coachName, 'شایان')
  assert.equal(m.gymId, 'g1')
})

test('an expiring pass is flagged', () => {
  const m = summarizeMembership({ workouts: [] }, { totalSessions: 12, endDate: '2026-10-13' }, '2026-10-10')
  assert.equal(m.isExpiringSoon, true)
  assert.equal(m.isExpired, false)
})

/* ================================================================ classes =============== */

const GYMS = [{
  id: 'g1',
  name: 'باشگاه اکسیژن پرو',
  classes: [
    // The seed's own convention: daysIdx 0 = Saturday, with Persian-digit times.
    { id: 'cls_1', title: 'کراس‌فیت', coachName: 'علی امینی', room: 'سالن ۱',
      daysIdx: [0, 2, 4], startTime: '۱۸:۳۰', status: 'active' },
    { id: 'cls_2', title: 'پیلاتس', daysIdx: [1], startTime: '10:00', status: 'active' },
    { id: 'cls_3', title: 'حذف‌شده', daysIdx: [0], startTime: '12:00', status: 'inactive' }
  ]
}, {
  id: 'g2', name: 'باشگاه دیگر',
  classes: [{ id: 'cls_9', title: 'کلاس دیگران', daysIdx: [0], startTime: '09:00', status: 'active' }]
}]

test('class days become real dates from the Persian week the gym stores', () => {
  // 2026-10-10 is a Saturday → daysIdx 0, then Monday (2) and Wednesday (4).
  const rows = gymClasses(GYMS, { gymId: 'g1' }, '2026-10-10', 7)
  const crossfit = rows.find(r => r.title === 'کراس‌فیت')
  assert.deepEqual(crossfit.schedule.map(s => s.iso), ['2026-10-10', '2026-10-12', '2026-10-14'])
})

test('a Persian-digit class time becomes parseable', () => {
  const rows = gymClasses(GYMS, { gymId: 'g1' }, '2026-10-10', 7)
  const crossfit = rows.find(r => r.title === 'کراس‌فیت')
  assert.equal(crossfit.start_hhmm, '18:30')
  assert.equal(crossfit.schedule[0].startIso, '2026-10-10T18:30:00+03:30')
})

test('an inactive class is not published', () => {
  const rows = gymClasses(GYMS, { gymId: 'g1' }, '2026-10-10', 14)
  assert.equal(rows.some(r => r.title === 'حذف‌شده'), false)
})

test('only the athlete own gym is published when the pass names one', () => {
  const rows = gymClasses(GYMS, { gymId: 'g1' }, '2026-10-10', 7)
  assert.equal(rows.every(r => r.gym_id === 'g1'), true)
})

test('with no gymId every gym is published — the bot filters at read time', () => {
  const rows = gymClasses(GYMS, {}, '2026-10-10', 7)
  assert.ok(rows.some(r => r.gym_id === 'g2'))
})

test('a class with no days is skipped rather than published daily', () => {
  const rows = gymClasses([{ id: 'g', classes: [{ id: 'c', title: 'x', daysIdx: [], startTime: '10:00' }] }], {}, '2026-10-10', 7)
  assert.deepEqual(rows, [])
})

test('class ids are namespaced by gym, so two gyms cannot collide', () => {
  const rows = gymClasses(GYMS, {}, '2026-10-10', 7)
  assert.ok(rows.every(r => r.id.startsWith(r.gym_id + ':')))
})

/* ================================================================ the routes =========== */

const API = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const SECRET = crypto.randomBytes(32).toString('hex')
const SYNC_SECRET = 'sync-secret-for-tests'

const session = (uid, sv = 0) => {
  const payload = `${uid}:${Date.now() + 86400000}:${sv}`
  return payload + '.' + crypto.createHmac('sha256', SECRET).update(payload).digest('base64url')
}
const headers = uid => ({ Cookie: `gymsid=${session(uid)}`, 'Content-Type': 'application/json' })

/** A local server standing in for the bot's ingest endpoint; records every body it is given. */
async function sink(t) {
  const received = []
  const server = http.createServer((req, res) => {
    const chunks = []
    req.on('data', c => chunks.push(c))
    req.on('end', () => {
      received.push({
        secret: req.headers['x-sync-secret'],
        body: JSON.parse(Buffer.concat(chunks).toString('utf8'))
      })
      res.writeHead(200, { 'content-type': 'application/json' })
      res.end('{"ok":true}')
    })
  })
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  t.after(() => server.close())
  return { received, url: `http://127.0.0.1:${server.address().port}/api/ingest` }
}

async function startServer(t, { env = {}, users = [], syncUrl = '' } = {}) {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'gym-tg-'))
  fs.writeFileSync(path.join(dataDir, 'secret'), SECRET, { mode: 0o600 })
  fs.writeFileSync(path.join(dataDir, 'db.json'), JSON.stringify({
    users, creds: [], subs: [], invites: []
  }))
  const child = spawn(process.execPath, ['server.js'], {
    cwd: API, stdio: ['ignore', 'pipe', 'pipe'],
    env: {
      ...process.env,
      PORT: '0',
      DATA_DIR: dataDir,
      ORIGIN: 'http://localhost:8080',
      RP_ID: 'localhost',
      TELEGRAM_SYNC_SECRET: SYNC_SECRET,
      TELEGRAM_SYNC_URL: syncUrl,
      // The real windows are a minute and five; the tests cannot wait them out.
      TELEGRAM_SYNC_DEBOUNCE_MS: '20',
      TELEGRAM_SYNC_MIN_GAP_MS: '20',
      ...env
    }
  })
  const h = { api: '', log: '', dataDir }
  child.stdout.on('data', d => h.log += d)
  child.stderr.on('data', d => h.log += d)
  t.after(() => { child.kill('SIGKILL'); fs.rmSync(dataDir, { recursive: true, force: true }) })
  const port = await boundPort(child, () => h.log)
  h.api = `http://127.0.0.1:${port}`
  h.get = async (p, hdrs = {}) => {
    const r = await fetch(`${h.api}${p}`, { headers: hdrs })
    return { status: r.status, body: await r.json() }
  }
  h.post = async (p, body, hdrs = {}) => {
    const r = await fetch(`${h.api}${p}`, { method: 'POST', headers: { 'Content-Type': 'application/json', ...hdrs }, body: JSON.stringify(body) })
    let parsed = null
    try { parsed = await r.json() } catch { parsed = null }
    return { status: r.status, body: parsed }
  }
  h.put = async (p, body, hdrs = {}) => {
    const r = await fetch(`${h.api}${p}`, { method: 'PUT', headers: { 'Content-Type': 'application/json', ...hdrs }, body: JSON.stringify(body) })
    return { status: r.status, body: await r.json() }
  }
  return h
}

const SYNC = { 'X-Sync-Secret': SYNC_SECRET }

test('the health route is closed when no secret is configured', async t => {
  const h = await startServer(t, { env: { TELEGRAM_SYNC_SECRET: '' } })
  const r = await h.get('/api/telegram-sync/health', SYNC)
  assert.equal(r.status, 401)
})

test('a wrong secret is refused and the right one accepted', async t => {
  const h = await startServer(t)
  assert.equal((await h.get('/api/telegram-sync/health', { 'X-Sync-Secret': 'nope' })).status, 401)
  const ok = await h.get('/api/telegram-sync/health', SYNC)
  assert.equal(ok.status, 200)
  assert.equal(ok.body.ok, true)
  assert.equal(typeof ok.body.publishable, 'number')
})

test('a session cookie is not a substitute for the shared secret', async t => {
  const users = [{ id: 'u_1', name: 'One', phone: '09121234567' }]
  const h = await startServer(t, { users })
  const r = await h.get('/api/telegram-sync/health', headers('u_1'))
  assert.equal(r.status, 401)
})

test('bulk queues only uids this instance actually has', async t => {
  const users = [{ id: 'u_1', name: 'One', phone: '09121234567' }]
  const h = await startServer(t, { users })
  const r = await h.post('/api/telegram-sync/bulk', { uids: ['no-such-uid', '', 42, null, 'u_1'] }, SYNC)
  assert.equal(r.status, 200)
  assert.equal(r.body.pushed, 1)
  assert.equal(r.body.skipped, 0)
})

test('bulk refuses a body that is not an object', async t => {
  const h = await startServer(t)
  const r = await h.post('/api/telegram-sync/bulk', [1, 2, 3], SYNC)
  assert.equal(r.status, 400)
})

test('the health route reports counts, never the roster', async t => {
  const users = [
    { id: 'u_1', name: 'One', phone: '09121234567' },
    { id: 'u_2', name: 'Two' },
    { id: 'u_3', name: 'Three', phone: '09120000000' }
  ]
  const h = await startServer(t, { users })
  const r = await h.get('/api/telegram-sync/health', SYNC)
  assert.equal(r.body.publishable, 2)
  assert.equal('uids' in r.body, false)
  assert.equal('users' in r.body, false)
})

test('a saved workout reaches the mirror, signed and carrying the phone', async t => {
  const users = [{ id: 'u_1', name: 'One', phone: '09121234567' }]
  const s = await sink(t)
  const h = await startServer(t, { users, syncUrl: s.url })

  const put = await h.put('/api/data', {
    state: { _ts: 100, routines: [{ id: 'r1', name: 'پوش', emoji: '💪' }], week: { 6: ['r1'] }, workouts: [] }
  }, headers('u_1'))
  assert.equal(put.status, 200)

  await waitFor(() => s.received.length > 0, 'the mirror was called')
  const call = s.received[0]
  assert.equal(call.secret, SYNC_SECRET)
  assert.equal(call.body.athlete.uid, 'u_1')
  assert.equal(call.body.athlete.phone, '09121234567')
  assert.equal(typeof call.body.snapshot.today_is_rest, 'boolean')
  assert.ok(Array.isArray(call.body.snapshot.week_ahead))
})

test('a burst of saves becomes one push, not one per save', async t => {
  const users = [{ id: 'u_1', name: 'One', phone: '09121234567' }]
  const s = await sink(t)
  const h = await startServer(t, { users, syncUrl: s.url })

  for (let i = 0; i < 12; i++) {
    await h.put('/api/data', { state: { _ts: i, routines: [], workouts: [] } }, headers('u_1'))
  }
  await waitFor(() => s.received.length > 0, 'the mirror was called')
  await new Promise(r => setTimeout(r, 200))
  assert.equal(s.received.length, 1, 'twelve saves collapsed into one push')
})

test('a profile with no phone is never published', async t => {
  const users = [{ id: 'u_nophone', name: 'NoPhone' }]
  const s = await sink(t)
  const h = await startServer(t, { users, syncUrl: s.url })

  await h.put('/api/data', { state: { _ts: 1, routines: [], workouts: [] } }, headers('u_nophone'))
  await new Promise(r => setTimeout(r, 200))
  assert.equal(s.received.length, 0)
})

test('a membership save is pushed immediately, without waiting out the debounce', async t => {
  const users = [{ id: 'u_1', name: 'One', phone: '09121234567' }]
  const s = await sink(t)
  const h = await startServer(t, {
    users, syncUrl: s.url,
    env: { TELEGRAM_SYNC_DEBOUNCE_MS: '60000', TELEGRAM_SYNC_MIN_GAP_MS: '1' }
  })

  const r = await h.post('/api/membership', {
    membership: { totalSessions: 12, gymName: 'باشگاه', startDate: '2026-10-01', endDate: '2026-11-01' }
  }, headers('u_1'))
  assert.equal(r.status, 200)
  await waitFor(() => s.received.length > 0, 'an immediate push')
  assert.equal(s.received[0].body.snapshot.membership.totalSessions, 12)
})

test('a mirror that is down does not fail the save', async t => {
  const users = [{ id: 'u_1', name: 'One', phone: '09121234567' }]
  const h = await startServer(t, { users, syncUrl: 'http://127.0.0.1:9/api/ingest' })
  const r = await h.put('/api/data', { state: { _ts: 1, routines: [], workouts: [] } }, headers('u_1'))
  assert.equal(r.status, 200)
  assert.equal(await h.get('/api/health').then(x => x.status), 200)
})

/** Polls a predicate with a deadline, so a slow child process cannot make the suite flaky. */
async function waitFor(predicate, what, timeoutMs = 5000) {
  const until = Date.now() + timeoutMs
  while (Date.now() < until) {
    if (predicate()) return
    await new Promise(r => setTimeout(r, 25))
  }
  throw new Error(`timed out waiting for ${what}`)
}