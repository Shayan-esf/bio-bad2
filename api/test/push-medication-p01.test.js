/* Tests for P01: O(1) push lookup index, bounded send-slot waiter cap,
   and bounded-concurrency/expiry-aware medication reminder tick. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildPushLookupIndex, createSendSlotPool } from '../modules/push/dispatch-index.js';
import { createMedicationTick } from '../modules/medication/reminders.js';

test('P01: buildPushLookupIndex indexes users and subscriptions in O(U+S)', () => {
  const db = {
    users: [{ id: 'u1' }, { id: 'u2' }],
    subs: [
      { userId: 'u1', endpoint: 'https://a' },
      { userId: 'u1', endpoint: 'https://b' },
      { userId: 'u2', endpoint: 'https://c' },
    ],
  };
  const { usersById, subsByUserId } = buildPushLookupIndex(db);
  assert.equal(usersById.get('u1'), db.users[0]);
  assert.equal(subsByUserId.get('u1').length, 2);
  assert.equal(subsByUserId.get('u2').length, 1);
});

test('P01: createSendSlotPool enforces maxSlots and drops excess beyond maxWaiters', async () => {
  const pool = createSendSlotPool({ maxSlots: 2, maxWaiters: 1 });
  assert.equal(await pool.acquire(), true);
  assert.equal(await pool.acquire(), true);

  // 3rd caller queues (within maxWaiters=1)
  const queued = pool.acquire();
  assert.equal(pool.stats().waiting, 1);

  // 4th caller exceeds maxWaiters -> immediately returns false instead of growing unboundedly
  assert.equal(await pool.acquire(), false);

  pool.release();
  assert.equal(await queued, true);
  pool.release();
  pool.release();
  assert.equal(pool.stats().inUse, 0);
});

test('P01: createMedicationTick bounds concurrency, caps per-tick jobs, passes lookupCtx, and drops expired jobs', async () => {
  const now = Date.parse('2026-12-23T08:02:00.000Z');
  const users = Array.from({ length: 12 }, (_, i) => ({
    id: `u${i}`,
    medicationReminders: [{
      id: `rem_${i}`,
      active: true,
      push: true,
      time: '08:00',
      tz: 'UTC',
      armedAt: now - 3600000,
    }],
  }));
  const subs = users.map(u => ({ userId: u.id, platform: 'web', endpoint: `https://push.example/${u.id}` }));
  const db = { users, subs };

  let active = 0;
  let peak = 0;
  let sawLookupCtx = 0;
  let saves = 0;

  const tick = createMedicationTick({
    db,
    saveDb: () => { saves++; },
    maxConcurrency: 3,
    maxJobsPerTick: 8,
    clockNow: () => now,
    sendPush: async (uid, payload, _dev, stillActive, lookupCtx) => {
      active++;
      peak = Math.max(peak, active);
      if (lookupCtx?.usersById?.get(uid) && lookupCtx?.subsByUserId?.get(uid)) sawLookupCtx++;
      assert.equal(stillActive(), true);
      await new Promise(r => setTimeout(r, 10));
      active--;
      return { eligible: 1, accepted: 1 };
    },
  });

  const res = await tick(now);
  assert.equal(res.queued, 8);
  assert.equal(res.sent, 8);
  assert.ok(peak <= 3, `expected peak concurrency <= 3, got ${peak}`);
  assert.equal(sawLookupCtx, 8);
  assert.equal(saves, 1);

  // Second tick immediately after picks up the remaining 4 users without re-sending the first 8.
  const res2 = await tick(now);
  assert.equal(res2.queued, 4);
  assert.equal(res2.sent, 4);
  assert.equal(saves, 2);
});

test('P01: createMedicationTick skips jobs that expire while waiting in worker queue', async () => {
  const now = Date.parse('2026-12-23T08:05:00.000Z');
  let fakeClock = now;
  const db = {
    users: [
      { id: 'u_first', medicationReminders: [{ id: 'r_first', active: true, push: true, time: '08:00', tz: 'UTC', armedAt: now - 3600000 }] },
      { id: 'u_exp', medicationReminders: [{ id: 'r_exp', active: true, push: true, time: '08:00', tz: 'UTC', armedAt: now - 3600000 }] },
    ],
    subs: [
      { userId: 'u_first', platform: 'web', endpoint: 'https://push.example/first' },
      { userId: 'u_exp', platform: 'web', endpoint: 'https://push.example/exp' },
    ],
  };

  const sentIds = [];
  const tick = createMedicationTick({
    db,
    saveDb: () => {},
    maxConcurrency: 1,
    clockNow: () => fakeClock,
    sendPush: async (uid) => {
      sentIds.push(uid);
      // Simulate slow first send causing the second queued job to expire past the 10-minute window
      fakeClock += 20 * 60000;
      return { eligible: 1, accepted: 1 };
    },
  });

  const res = await tick(now);
  assert.deepEqual(sentIds, ['u_first']);
  assert.equal(res.sent, 1);
});
