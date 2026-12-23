/* D02: Two-device sync conflict, baseWid mismatch after restore, and cross-account isolation tests. */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { syncRoutes } from '../modules/sync/routes.js';
import { createStateStore, forClient, UNREADABLE } from '../store/state.js';
import { atomicWrite } from '../store/db.js';
import { createSyncHelpers } from '../modules/sync/lib.js';
import { stampPut } from '../sync-stamps.js';

function makeHarness(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'd02-sync-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const stateStore = createStateStore({ dataDir: dir });
  const syncHelpers = createSyncHelpers({ saveDb: () => {} });

  const routes = syncRoutes({
    UNREADABLE,
    WID_KEEP: syncHelpers.WID_KEEP,
    atomicWrite,
    crypto,
    forClient,
    invalidateStateCache: stateStore.invalidate,
    json: (res, status, body) => { res.status = status; res.body = body; },
    lastSyncOf: syncHelpers.lastSyncOf,
    notePull: syncHelpers.notePull,
    readBody: async req => req._body,
    readSession: req => req._session,
    readState: stateStore.read,
    readStateStrict: stateStore.readStrict,
    records: syncHelpers.records,
    stampPut,
    stateFile: stateStore.file,
  });

  async function call(route, { session, body = {}, url = '/api/data' } = {}) {
    const res = { status: 0, body: null };
    await routes[route]({ url, _session: session, _body: body }, res);
    return res;
  }

  return { call, stateStore };
}

test('D02: two-device concurrent edits trigger 409 conflict with latest server state, then merge cleanly', async t => {
  const { call } = makeHarness(t);
  const u1 = { id: 'u_d02_1', name: 'Athlete' };

  // Initial seed (rev 1)
  const init = await call('PUT /api/data', {
    session: u1,
    body: { state: { unit: 'kg', workouts: [{ id: 'w0', d: '2026-12-19', name: 'Base' }] } },
  });
  assert.equal(init.status, 200);
  const rev1 = init.body.rev;
  const wid1 = init.body.wid;

  // Device A pushes edit based on (rev1, wid1) -> succeeds (rev 2)
  const devA = await call('PUT /api/data', {
    session: u1,
    body: {
      baseRev: rev1,
      baseWid: wid1,
      state: {
        unit: 'kg',
        workouts: [
          { id: 'w0', d: '2026-12-19', name: 'Base' },
          { id: 'wA', d: '2026-12-20', name: 'Device A Workout' },
        ],
      },
    },
  });
  assert.equal(devA.status, 200);
  assert.equal(devA.body.rev, rev1 + 1);

  // Device B pushes stale edit based on (rev1, wid1) -> 409 Conflict carrying Device A's latest state
  const devBConflict = await call('PUT /api/data', {
    session: u1,
    body: {
      baseRev: rev1,
      baseWid: wid1,
      state: {
        unit: 'kg',
        workouts: [
          { id: 'w0', d: '2026-12-19', name: 'Base' },
          { id: 'wB', d: '2026-12-21', name: 'Device B Workout' },
        ],
      },
    },
  });
  assert.equal(devBConflict.status, 409);
  assert.equal(devBConflict.body.error, 'conflict');
  assert.equal(devBConflict.body.rev, devA.body.rev);
  assert.ok(devBConflict.body.state.workouts.some(w => w.id === 'wA'));

  // Device B merges and retries with latest (rev, wid) -> succeeds with BOTH workouts preserved
  const merged = await call('PUT /api/data', {
    session: u1,
    body: {
      baseRev: devBConflict.body.rev,
      baseWid: devBConflict.body.state._wid,
      state: {
        unit: 'kg',
        workouts: [
          ...devBConflict.body.state.workouts,
          { id: 'wB', d: '2026-12-21', name: 'Device B Workout' },
        ],
      },
    },
  });
  assert.equal(merged.status, 200);
  const fetched = await call('GET /api/data', { session: u1 });
  const ids = fetched.body.state.workouts.map(w => w.id).sort();
  assert.deepEqual(ids, ['w0', 'wA', 'wB']);
});

test('D02: same _rev with different baseWid (e.g. post-restore divergence) is rejected with 409', async t => {
  const { call } = makeHarness(t);
  const u1 = { id: 'u_d02_wid', name: 'Athlete' };

  const init = await call('PUT /api/data', {
    session: u1,
    body: { state: { unit: 'kg', workouts: [] } },
  });
  assert.equal(init.status, 200);

  const wrongWid = await call('PUT /api/data', {
    session: u1,
    body: {
      baseRev: init.body.rev,
      baseWid: 'deadbeef00000000',
      state: { unit: 'lb', workouts: [] },
    },
  });
  assert.equal(wrongWid.status, 409);
});

test('D02: account switch / cross-account isolation never leaks or overwrites another user state', async t => {
  const { call } = makeHarness(t);
  const uA = { id: 'u_iso_A', name: 'Alice' };
  const uB = { id: 'u_iso_B', name: 'Bob' };

  await call('PUT /api/data', { session: uA, body: { state: { unit: 'kg', workouts: [{ id: 'w_alice', d: '2026-12-20', name: 'Alice' }] } } });
  await call('PUT /api/data', { session: uB, body: { state: { unit: 'lb', workouts: [{ id: 'w_bob', d: '2026-12-20', name: 'Bob' }] } } });

  const gotA = await call('GET /api/data', { session: uA });
  const gotB = await call('GET /api/data', { session: uB });
  assert.deepEqual(gotA.body.state.workouts.map(w => w.id), ['w_alice']);
  assert.deepEqual(gotB.body.state.workouts.map(w => w.id), ['w_bob']);
});
