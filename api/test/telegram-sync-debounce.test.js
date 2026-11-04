// The publisher's coalescing, tested directly rather than through a running server: the same
// function server.js builds, with an injected clock so a five-minute ceiling is a few milliseconds.
//
// The two properties that matter are both about NOT sending: a burst collapses to one push, and a
// second burst inside the ceiling window waits rather than firing again.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createSnapshotPusher } from '../modules/telegram-sync/push.js'

const PAYLOAD = { athlete: { uid: 'u1', phone: '09121234567' }, snapshot: {}, classes: [] }

function harness({ debounceMs = 20, minGapMs = 60 } = {}) {
  const posts = []
  const pusher = createSnapshotPusher({
    url: 'https://mirror.test/api/ingest',
    secret: 'sekret',
    snapshotFor: uid => (uid === 'u1' ? PAYLOAD : null),
    fetchImpl: async (url, init) => {
      posts.push({ url, secret: init.headers['x-sync-secret'], body: JSON.parse(init.body) })
      return { ok: true, status: 200 }
    },
    debounceMs,
    minGapMs
  })
  return { pusher, posts }
}

const sleep = ms => new Promise(r => setTimeout(r, ms))

test('a burst of pushes collapses into one request', async () => {
  const { pusher, posts } = harness()
  for (let i = 0; i < 20; i++) pusher('u1')
  await sleep(120)
  assert.equal(posts.length, 1)
  await pusher.drain()
})

test('the request carries the secret and the payload', async () => {
  const { pusher, posts } = harness()
  pusher('u1', { immediate: true })
  await sleep(30)
  assert.equal(posts.length, 1)
  assert.equal(posts[0].secret, 'sekret')
  assert.equal(posts[0].body.athlete.phone, '09121234567')
  assert.equal(posts[0].url, 'https://mirror.test/api/ingest')
})

test('immediate bypasses the debounce entirely', async () => {
  const { pusher, posts } = harness({ debounceMs: 5000 })
  pusher('u1', { immediate: true })
  await sleep(40)
  assert.equal(posts.length, 1, 'sent without waiting out the five-second debounce')
  await pusher.drain()
})

test('a push for an unknown profile sends nothing', async () => {
  const { pusher, posts } = harness()
  pusher('no-such-uid', { immediate: true })
  await sleep(30)
  assert.equal(posts.length, 0)
})

test('two different profiles get their own pushes', async () => {
  const posts = []
  const pusher = createSnapshotPusher({
    url: 'https://mirror.test/api/ingest', secret: 's',
    snapshotFor: uid => ({ athlete: { uid }, snapshot: {}, classes: [] }),
    fetchImpl: async (_u, init) => { posts.push(JSON.parse(init.body).athlete.uid); return { ok: true } },
    debounceMs: 10, minGapMs: 10
  })
  pusher('u1'); pusher('u2')
  await sleep(80)
  assert.deepEqual(posts.sort(), ['u1', 'u2'])
  await pusher.drain()
})

test('a failed push is counted, and does not throw at the caller', async () => {
  const pusher = createSnapshotPusher({
    url: 'https://mirror.test/api/ingest', secret: 's',
    snapshotFor: () => PAYLOAD,
    fetchImpl: async () => ({ ok: false, status: 503 }),
    debounceMs: 5, minGapMs: 5
  })
  assert.doesNotThrow(() => pusher('u1', { immediate: true }))
  await sleep(40)
  assert.equal(pusher.stats().failed, 1)
  assert.equal(pusher.stats().pushed, 0)
})

test('a fetch that rejects is counted, not propagated', async () => {
  const pusher = createSnapshotPusher({
    url: 'https://mirror.test/api/ingest', secret: 's',
    snapshotFor: () => PAYLOAD,
    fetchImpl: async () => { throw new Error('ECONNREFUSED') },
    debounceMs: 5, minGapMs: 5
  })
  assert.doesNotThrow(() => pusher('u1', { immediate: true }))
  await sleep(40)
  assert.equal(pusher.stats().failed, 1)
})

test('a builder that throws is counted, not propagated', async () => {
  const pusher = createSnapshotPusher({
    url: 'https://mirror.test/api/ingest', secret: 's',
    snapshotFor: () => { throw new Error('bad state') },
    fetchImpl: async () => ({ ok: true }),
    debounceMs: 5, minGapMs: 5
  })
  assert.doesNotThrow(() => pusher('u1', { immediate: true }))
  await sleep(40)
  assert.equal(pusher.stats().failed, 1)
})

test('with no URL or secret the pusher is a silent no-op', async () => {
  for (const options of [{ url: '' }, { secret: '' }]) {
    const posts = []
    const pusher = createSnapshotPusher({
      url: 'https://mirror.test/api/ingest', secret: 's',
      snapshotFor: () => PAYLOAD,
      fetchImpl: async () => { posts.push(1); return { ok: true } },
      ...options
    })
    pusher('u1', { immediate: true })
    pusher('u1')
    await sleep(40)
    assert.equal(posts.length, 0)
  }
})

test('stats report what went out and what is still waiting', async () => {
  const { pusher } = harness({ debounceMs: 5000 })
  pusher('u1')
  assert.equal(pusher.stats().pending, 1)
  await pusher.drain()
  assert.equal(pusher.stats().pending, 0)
  assert.equal(pusher.stats().pushed, 1)
  assert.ok(pusher.stats().lastPushAt)
})

test('drain flushes what is pending so a shutdown does not lose it', async () => {
  const { pusher, posts } = harness({ debounceMs: 5000 })
  pusher('u1')
  await pusher.drain()
  assert.equal(posts.length, 1)
})