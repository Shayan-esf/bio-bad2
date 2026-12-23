import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createMedicationTick } from '../modules/medication/reminders.js';

for (const gap of [1, 5, 9, 10, 30]) {
  test('each accepted slot survives overlapping windows and restart, gap ' + gap, async () => {
    const reminder = { id: 'r', time: '08:00', times: ['08:00', '08:' + String(gap).padStart(2, '0')],
      active: true, push: true, tz: 'UTC' };
    let db = { users: [{ id: 'u', medicationReminders: [reminder] }], subs: [{ userId: 'u', platform: 'web' }] };
    let attempts = 0;
    const boot = () => createMedicationTick({ db, saveDb() {}, sendPush: async () => ({ accepted: ++attempts !== 1 }) });
    const time = Date.parse('2026-12-23T08:00:00Z');
    const tick = boot();
    assert.equal((await tick(time)).sent, 0);
    assert.equal((await tick(time + 10000)).sent, 1);
    const second = time + gap * 60000;
    assert.equal((await tick(second)).sent, 1);
    db = structuredClone(db);
    const restarted = boot();
    for (let i = 1; i <= 60; i++) assert.equal((await restarted(second + i * 10000)).sent, 0);
    assert.equal(attempts, 3);
    assert.equal((await restarted(time + 86400000)).sent, 1);
  });
}
