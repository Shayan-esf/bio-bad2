import { test } from 'node:test'
import assert from 'node:assert/strict'
import { runExpiry, notify, WARN_DAYS } from '../lib/cron/expiry.js'
import { runAnnouncements, toRow, fetchAnnouncements } from '../lib/cron/announcements.js'
import { runRefresh, askAppToPush } from '../lib/cron/refresh.js'
import { fakeStore, fakeTelegram } from './fakes.js'

const ATHLETE = {
  uid: 'u1', phone: '09121234567', name: 'علی', gym_id: 'g1', telegram_chat_id: 100,
  tz: 'Asia/Tehran', opted_in: true,
  reminder_workout: true, reminder_class: true, reminder_expiry: true
}

const membership = over => ({
  gymName: 'باشگاه اکسیژن پرو', planName: '۱۲ جلسه‌ای', totalSessions: 12,
  remainingSessions: 5, isUnlimited: false, endDate: '2026-11-01',
  daysRemaining: 22, isExpired: false, isExpiringSoon: false, ...over
})

const setup = (seed = {}) => ({
  store: fakeStore({ athletes: [ATHLETE], ...seed }),
  telegram: fakeTelegram()
})

/* ---------------------------------------------------------------- expiry -------------- */

test('the three-day warning fires once and only at three days', async () => {
  const { store, telegram } = setup({ snapshots: [{ uid: 'u1', membership: membership({ daysRemaining: WARN_DAYS }) }] })
  const first = await runExpiry({ store, telegram })
  assert.equal(first.warn, 1)
  const second = await runExpiry({ store, telegram })
  assert.equal(second.warn, 0)
  assert.equal(telegram.sent().length, 1)
})

test('no warning at four days', async () => {
  const { store, telegram } = setup({ snapshots: [{ uid: 'u1', membership: membership({ daysRemaining: 4 }) }] })
  assert.equal((await runExpiry({ store, telegram })).warn, 0)
})

test('an expired membership gets the final notice', async () => {
  const { store, telegram } = setup({ snapshots: [{ uid: 'u1', membership: membership({ daysRemaining: 0, isExpired: true }) }] })
  const summary = await runExpiry({ store, telegram })
  assert.equal(summary.final, 1)
  assert.match(telegram.texts()[0], /منقضی/)
})

test('extending the membership produces fresh notices for the new end date', async () => {
  const store = fakeStore({ athletes: [ATHLETE], snapshots: [{ uid: 'u1', membership: membership({ daysRemaining: 3 }) }] })
  const telegram = fakeTelegram()
  await runExpiry({ store, telegram })
  store.state.snapshots[0].membership = membership({ daysRemaining: 3, endDate: '2026-12-01' })
  const second = await runExpiry({ store, telegram })
  assert.equal(second.warn, 1)
  assert.equal(telegram.sent().length, 2)
})

test('two sessions left is its own warning, with its own ledger key', async () => {
  const { store, telegram } = setup({
    snapshots: [{ uid: 'u1', membership: membership({ remainingSessions: 2, daysRemaining: 20 }) }]
  })
  const summary = await runExpiry({ store, telegram })
  assert.equal(summary.lowSessions, 1)
  assert.equal((await runExpiry({ store, telegram })).lowSessions, 0)
})

test('an unlimited membership never gets a session warning', async () => {
  const { store } = setup({
    snapshots: [{ uid: 'u1', membership: membership({ isUnlimited: true, remainingSessions: 0, totalSessions: 0 }) }]
  })
  assert.equal((await runExpiry({ store, telegram: fakeTelegram() })).lowSessions, 0)
})

test('an athlete who turned expiry alerts off is skipped', async () => {
  const { store, telegram } = setup({
    athletes: [{ ...ATHLETE, reminder_expiry: false }],
    snapshots: [{ uid: 'u1', membership: membership({ daysRemaining: 3 }) }]
  })
  assert.equal((await runExpiry({ store, telegram })).warn, 0)
})

test('a snapshot with no membership is skipped, not crashed on', async () => {
  const { store, telegram } = setup({ snapshots: [{ uid: 'u1', membership: null }] })
  const summary = await runExpiry({ store, telegram })
  assert.equal(summary.warn + summary.final + summary.lowSessions, 0)
  assert.equal(summary.failed, 0)
})

test('notify reports each notice it sends', async () => {
  const store = fakeStore({})
  const telegram = fakeTelegram()
  const out = await notify({
    store, telegram,
    athlete: { uid: 'x', telegram_chat_id: 1 },
    membership: membership({ daysRemaining: 3, remainingSessions: 1 })
  })
  assert.deepEqual(out, { warn: 1, final: 0, lowSessions: 1 })
})

/* ---------------------------------------------------------------- announcements ------- */

const APP_ANNOUNCEMENT = {
  id: 'ann_1', title: 'تعطیلی سالن', content: 'شنبه تعطیل است.',
  category: 'update', priority: 'normal', targetAudience: 'all',
  ctaText: 'بیشتر', ctaUrl: 'https://example.test/x', createdAt: '2026-10-01T00:00:00Z'
}

const fakeFetch = (body, { ok = true, status = 200 } = {}) => async () => ({
  ok, status, json: async () => body
})

test('a new announcement is mirrored and broadcast once', async () => {
  const { store, telegram } = setup()
  const first = await runAnnouncements({
    store, telegram, appUrl: 'https://app.test/', fetchImpl: fakeFetch({ announcements: [APP_ANNOUNCEMENT] })
  })
  assert.equal(first.stored, 1)
  assert.equal(first.sent, 1)
  assert.match(telegram.texts()[0], /تعطیلی سالن/)

  const second = await runAnnouncements({
    store, telegram, appUrl: 'https://app.test/', fetchImpl: fakeFetch({ announcements: [APP_ANNOUNCEMENT] })
  })
  assert.equal(second.sent, 0)
  assert.equal(telegram.sent().length, 1)
})

test('an announcement already broadcast is not sent again by a re-poll', async () => {
  const { store, telegram } = setup()
  await runAnnouncements({ store, telegram, appUrl: 'https://app.test/', fetchImpl: fakeFetch({ announcements: [APP_ANNOUNCEMENT] }) })
  store.state.announcements[0].broadcast_at = new Date().toISOString()
  const again = await runAnnouncements({ store, telegram, appUrl: 'https://app.test/', fetchImpl: fakeFetch({ announcements: [APP_ANNOUNCEMENT] }) })
  assert.equal(again.broadcasts, 0)
})

test('an app that is down does not stop the pending queue going out', async () => {
  const { store, telegram } = setup({
    announcements: [{
      source_id: 'ann_9', title: 'از قبل آینه‌شده', body: 'متن', target_audience: 'all',
      published_at: '2026-10-01', broadcast_at: null
    }]
  })
  const summary = await runAnnouncements({
    store, telegram, appUrl: 'https://app.test/',
    fetchImpl: async () => { throw new Error('ECONNREFUSED') }
  })
  assert.equal(summary.fetched, 0)
  assert.equal(summary.sent, 1)
})

test('a non-200 from the app yields no rows, not a throw', async () => {
  const rows = await fetchAnnouncements('https://app.test/', fakeFetch({}, { ok: false, status: 502 }))
  assert.deepEqual(rows, [])
})

test('a malformed app response yields no rows', async () => {
  assert.deepEqual(await fetchAnnouncements('https://app.test/', fakeFetch({ announcements: 'nope' })), [])
  assert.deepEqual(await fetchAnnouncements('https://app.test/', fakeFetch(null)), [])
  assert.deepEqual(await fetchAnnouncements('not a url', fakeFetch(null)), [])
})

test('toRow maps the app shape onto the mirror columns', () => {
  const row = toRow(APP_ANNOUNCEMENT)
  assert.equal(row.source_id, 'ann_1')
  assert.equal(row.body, 'شنبه تعطیل است.')
  assert.equal(row.cta_url, 'https://example.test/x')
  assert.equal(row.target_audience, 'all')
})

test('an over-long body is truncated rather than rejected', () => {
  const row = toRow({ id: 'x', title: 't', content: 'a'.repeat(9999) })
  assert.ok(row.body.length <= 4000)
})

test('an opted-out athlete gets no broadcast', async () => {
  const { store, telegram } = setup({ athletes: [{ ...ATHLETE, opted_in: false }] })
  const summary = await runAnnouncements({
    store, telegram, appUrl: 'https://app.test/', fetchImpl: fakeFetch({ announcements: [APP_ANNOUNCEMENT] })
  })
  assert.equal(summary.sent, 0)
})

/* ---------------------------------------------------------------- refresh ------------ */

test('refresh does nothing when the app publisher is not configured', async () => {
  const { store } = setup({ snapshots: [] })
  const summary = await runRefresh({ store, appSyncUrl: '', appSyncSecret: '' })
  assert.equal(summary.skipped, 'app publisher not configured')
  assert.equal(summary.pushed, 0)
})

test('refresh pushes the uids whose snapshots are stale', async () => {
  const old = new Date(Date.now() - 48 * 3600000).toISOString()
  const { store } = setup({ snapshots: [{ uid: 'u1', updated_at: old }] })
  const calls = []
  const fetchImpl = async (url, init) => {
    calls.push({ url, body: JSON.parse(init.body) })
    return { ok: true, status: 200, json: async () => ({ ok: true, pushed: 1 }) }
  }
  const summary = await runRefresh({
    store, appSyncUrl: 'https://app.test/', appSyncSecret: 's', fetchImpl
  })
  assert.equal(summary.pushed, 1)
  assert.deepEqual(calls[0].body.uids, ['u1'])
  assert.match(calls[0].url, /\/api\/telegram-sync\/bulk$/)
})

test('refresh skips athletes whose snapshot is fresh', async () => {
  const { store } = setup({ snapshots: [{ uid: 'u1', updated_at: new Date().toISOString() }] })
  const summary = await runRefresh({
    store, appSyncUrl: 'https://app.test/', appSyncSecret: 's',
    fetchImpl: async () => { throw new Error('should not be called') }
  })
  assert.equal(summary.pushed, 0)
})

test('an unreachable app is reported as zero pushed, never thrown', async () => {
  const old = new Date(Date.now() - 48 * 3600000).toISOString()
  const { store } = setup({ snapshots: [{ uid: 'u1', updated_at: old }] })
  const summary = await runRefresh({
    store, appSyncUrl: 'https://app.test/', appSyncSecret: 's',
    fetchImpl: async () => { throw new Error('ECONNREFUSED') }
  })
  assert.equal(summary.pushed, 0)
})

test('askAppToPush sends the shared secret header', async () => {
  let seen = null
  await askAppToPush({
    appSyncUrl: 'https://app.test/', appSyncSecret: 'sekret', uids: ['u1'],
    fetchImpl: async (_url, init) => { seen = init; return { ok: true, json: async () => ({ pushed: 1 }) } }
  })
  assert.equal(seen.headers['x-sync-secret'], 'sekret')
})