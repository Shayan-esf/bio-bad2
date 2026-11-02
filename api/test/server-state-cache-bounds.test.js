/* The stat cache behind GET /api/data/rev (and the reminder tick, and the two push routes) holds
   a whole parsed state per user — megabytes each on a long-used profile — so it is bounded twice:
   by the bytes of the files its entries came from (STATE_CACHE_MAX_BYTES) and by a count ceiling
   (STATE_CACHE_MAX), and an entry nobody has polled for STATE_CACHE_TTL_MS is dropped. A cap
   counted only in entries was the wrong unit: an instance with more profiles than the cap
   re-parsed every state on every tick, which is about half a second of the ten-second tick spent
   on the main thread at 500 profiles.

   None of that is visible in a response on its own, so all three bounds are read here through the
   probe server-state-read-cost.test.js established: an out-of-band rewrite with a pinned mtime and
   an identical size is invisible to the cache key, so a cached read answers with the old revision
   and a read that had to go to disk answers with the new one. Nothing in this tree writes a state
   file that way — which is what makes it a probe rather than a bug. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { boundPort } from './helpers.mjs';

const API = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SECRET = crypto.randomBytes(32).toString('hex');
const PROBE = 'u_cache_probe';

// The byte budget is clamped to a 1 MB floor by the store, so a weight that crosses it in a few
// reads is the smallest thing this test can drive: 32 KB each, and 33 of them go past the floor.
const PAD = 32 * 1024;
const BIG = Array.from({ length: 40 }, (_, i) => `u_cache_big_${i}`);
// One entry each, against a count ceiling of 4.
const SMALL = Array.from({ length: 64 }, (_, i) => `u_cache_${i}`);

const mint = uid => {
  const payload = `${uid}:${Date.now() + 86400000}:0`;
  return payload + '.' + crypto.createHmac('sha256', SECRET).update(payload).digest('base64url');
};
const headers = uid => ({ Cookie: `gymsid=${mint(uid)}` });

async function startServer(t, env = {}, states = [], fillPad = 0) {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'gym-cachebound-'));
  fs.writeFileSync(path.join(dataDir, 'secret'), SECRET, { mode: 0o600 });
  const users = [PROBE, ...states].map(id => ({ id, name: id, created: new Date().toISOString() }));
  fs.writeFileSync(path.join(dataDir, 'db.json'), JSON.stringify({ users, creds: [], subs: [], invites: [] }));
  // Every filler needs a file of its own: a uid with no state file is never cached at all.
  for (const uid of states) writePinned(dataDir, uid, 1, fillPad);
  const child = spawn(process.execPath, ['server.js'], {
    cwd: API, stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, PORT: '0', DATA_DIR: dataDir, ORIGIN: 'http://localhost:8080', RP_ID: 'localhost', ...env }
  });
  t.after(() => { child.kill('SIGKILL'); fs.rmSync(dataDir, { recursive: true, force: true }); });
  let log = '';
  child.stdout.on('data', d => { log += d; });
  child.stderr.on('data', d => { log += d; });
  const port = await boundPort(child, () => log);
  return { api: `http://127.0.0.1:${port}`, dataDir };
}

// utimesSync round-trips this value exactly, and the document is the same length at every
// revision below, so (mtimeMs, size) cannot tell two of these apart. `pad` sets the weight the
// byte budget counts.
const PINNED = new Date(1700000000000);
const writePinned = (dir, uid, rev, pad = 0) => {
  const file = path.join(dir, `state-${uid}.json`);
  fs.writeFileSync(file, JSON.stringify({ _rev: rev, lang: 'en', workouts: [], routines: [], pad: 'x'.repeat(pad) }));
  fs.utimesSync(file, PINNED, PINNED);
};

test('the cache never holds more than the byte budget, and the least recently polled goes first', async t => {
  const h = await startServer(t, { STATE_CACHE_MAX_BYTES: '1048576' }, BIG, PAD);
  const rev = async uid => (await fetch(`${h.api}/api/data/rev`, { headers: headers(uid) }).then(r => r.json())).rev;

  writePinned(h.dataDir, PROBE, 7, PAD);
  assert.equal(await rev(PROBE), 7, 'the first poll reads the file');
  writePinned(h.dataDir, PROBE, 8, PAD);
  assert.equal(await rev(PROBE), 7, 'and the second is served from the cache, as it should be');

  // Each of these is the budget's own weight, so the map passes 1 MB while the probe's entry is
  // the oldest one in it — that is the one trim takes.
  for (const uid of BIG) await rev(uid);

  assert.equal(await rev(PROBE), 8, 'the probe was evicted, so its file was read again');
});

test('the count ceiling bounds the map on its own, whatever the byte budget allows', async t => {
  const h = await startServer(t, { STATE_CACHE_MAX: '4' }, SMALL);
  const rev = async uid => (await fetch(`${h.api}/api/data/rev`, { headers: headers(uid) }).then(r => r.json())).rev;

  writePinned(h.dataDir, PROBE, 7);
  assert.equal(await rev(PROBE), 7);
  writePinned(h.dataDir, PROBE, 8);
  assert.equal(await rev(PROBE), 7, 'one of four entries — the budget is nowhere near full');

  for (const uid of SMALL.slice(0, 5)) await rev(uid);

  assert.equal(await rev(PROBE), 8, 'past four entries the oldest is dropped, size notwithstanding');
});

test('an entry nobody has polled for longer than the TTL is dropped', async t => {
  const h = await startServer(t, { STATE_CACHE_TTL_MS: '150' });
  const rev = async uid => (await fetch(`${h.api}/api/data/rev`, { headers: headers(uid) }).then(r => r.json())).rev;

  writePinned(h.dataDir, PROBE, 7);
  assert.equal(await rev(PROBE), 7);
  writePinned(h.dataDir, PROBE, 8);
  assert.equal(await rev(PROBE), 7, 'still inside the TTL — the cached copy answers');

  await new Promise(r => setTimeout(r, 400));
  assert.equal(await rev(PROBE), 8, 'past it, the entry is gone and the file is read again');
});
