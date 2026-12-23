import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { tempData } from './helpers.mjs';

const DATA = tempData();
const { adminUsersRoutes } = await import('../modules/admin/users.js');
const { collectBackupDataFiles } = await import('../modules/admin/backup.js');
const { healthFileFor, loadHealthStore, purgeHealthStore } = await import('../modules/health/store.js');
const { saveWomensStore, removeWomensStore } = await import('../modules/health/womens-store.js');

test('profile removal clears only that account and excludes orphan health documents from new exports', async () => {
  const db = { users: [{ id: 'target' }, { id: 'other' }] };
  const noop = () => {};
  const routes = adminUsersRoutes({
    db, DATA, fs, purgeHealthStore, removeWomensStore, readBody: async () => ({ id: 'target' }),
    isAdmin: () => false, requireAdmin: () => ({ id: 'admin' }),
    dropDeviceLinks: noop, presence: new Map(), stateFile: uid => path.join(DATA, 'state-' + uid + '.json'),
    medicationIntakeStore: () => ({ remove: noop }), coachConfig: { clearProfileAuth: noop },
    MEDIA: { removeUser: noop }, audit: noop, saveDb: noop,
    json: (res, status, body) => Object.assign(res, { status, body }),
  });
  for (const uid of ['other', 'target', 'orphan']) {
    fs.writeFileSync(healthFileFor(uid), JSON.stringify({ updatedAt: 777 }));
    saveWomensStore(uid, {});
    assert.equal(loadHealthStore(uid).updatedAt, 777);
  }
  const response = {};
  await routes['POST /api/admin/user/delete']({}, response);
  assert.equal(response.status, 200);
  assert.equal(fs.existsSync(healthFileFor('target')), false);
  assert.equal(fs.existsSync(path.join(DATA, 'womens-target.json')), false);
  assert.notEqual(loadHealthStore('target')?.updatedAt, 777);
  assert.equal(loadHealthStore('other').updatedAt, 777);
  assert.equal(fs.existsSync(healthFileFor('orphan')), true);
  const exported = collectBackupDataFiles(fs, path, DATA, new Set(db.users.map(u => u.id)));
  assert.deepEqual(exported.map(f => f.name).sort(), ['health-other.json', 'womens-other.json']);
});

test('a missing document cannot be returned from a warm health cache', () => {
  const file = healthFileFor('gone');
  fs.writeFileSync(file, JSON.stringify({ updatedAt: 999 }));
  assert.equal(loadHealthStore('gone').updatedAt, 999);
  fs.unlinkSync(file);
  assert.notEqual(loadHealthStore('gone')?.updatedAt, 999);
});
