import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { adminOperationsRoutes } from '../modules/admin/operations.js';
import { planBackupImport } from '../modules/admin/backup.js';
import { atomicWrite, createDbStore } from '../store/db.js';
import { createStateStore } from '../store/state.js';

test('admin backup import previews, restores and rolls back on a failed db save', async t => {
  const DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'biopad-import-'));
  t.after(() => fs.rmSync(DATA, { recursive: true, force: true }));
  const dbStore = createDbStore({ dataDir: DATA });
  const state = createStateStore({ dataDir: DATA });
  const admin = { id: 'admin', name: 'Current admin' };
  const db = { users: [admin, { id: 'existing', name: 'Existing user' }], articles: [{ id: 'current' }] };
  dbStore.save(db);
  atomicWrite(state.file('existing'), JSON.stringify({ _rev: 8, workouts: [] }));
  state.readCached('existing');
  const auditEvents = [];
  let allowed = true;
  const routes = adminOperationsRoutes({
    DATA, db, dbStore, fs, path, atomicWrite, stateFile: state.file,
    invalidateStateCache: state.invalidate, readState: state.read,
    requireAdmin(_req, res, section, action) {
      assert.equal(section, 'backup');
      if (action === 'manage_admins' && !allowed) { res.status = 403; return null; }
      return admin;
    },
    json(res, status, body) { Object.assign(res, { status, body }); },
    readBody: async req => req.body,
    audit: (_req, event) => auditEvents.push(event),
  });
  const exportResponse = {
    writeHead(status) { this.status = status; },
    end(body) { this.body = JSON.parse(body); },
  };
  await routes['GET /api/admin/backup/export']({}, exportResponse);
  const bundle = exportResponse.body;
  bundle.db.users = [{ id: 'admin', name: 'Old admin' }, { id: 'existing', name: 'Existing user' }, { id: 'new', name: 'New user' }];
  bundle.db.articles = [{ id: 'restored' }];
  bundle.userStates.existing = { _rev: 2, workouts: [{ name: 'Restored workout' }] };
  bundle.userStates.new = { workouts: [] };
  const importBackup = async (mode, body = bundle) => {
    const res = {};
    await routes['POST /api/admin/backup/import']({ url: `/api/admin/backup/import?mode=${mode}`, body }, res);
    return res;
  };

  allowed = false;
  assert.equal((await importBackup('restore')).status, 403);
  allowed = true;
  assert.equal((await importBackup('restore', { ...bundle, userStates: { stranger: {} } })).status, 400);
  const preview = await importBackup('preview');
  assert.equal(preview.status, 200);
  assert.equal(preview.body.states, 2);
  assert.equal(db.articles[0].id, 'current');
  assert.equal(state.read('new'), null);

  const save = dbStore.save;
  dbStore.save = () => { throw new Error('test disk failure'); };
  await assert.rejects(importBackup('restore'), /test disk failure/);
  assert.deepEqual(state.read('existing'), { _rev: 8, workouts: [] });
  assert.equal(state.read('new'), null);
  assert.equal(db.articles[0].id, 'current');
  dbStore.save = save;

  assert.equal((await importBackup('restore')).status, 200);
  assert.equal(dbStore.load().articles[0].id, 'restored');
  assert.equal(db.users.find(user => user.id === 'admin'), admin);
  assert.deepEqual(state.readCached('existing').workouts, [{ name: 'Restored workout' }]);
  assert.equal(state.read('existing')._rev, 9);
  assert.ok(fs.readdirSync(DATA).some(file => file.startsWith('pre-import-')));
  assert.deepEqual(auditEvents, ['admin.backup.export', 'admin.backup.import']);
});

test('full-system importer still accepts the previous 1.0.0 JSON export shape', () => {
  const admin = { id: 'admin', name: 'Current admin' };
  const bundle = {
    meta: { instance: 'BioPad Core', version: '1.0.0' },
    db: { users: [admin, { id: 'member', name: 'Member' }], articles: [], coaches: [] },
    userStates: { admin: { workouts: [], routines: [] }, member: { workouts: [{ id: 'old-workout' }], routines: [] } },
  };
  const plan = planBackupImport(bundle, { users: [admin] }, admin);
  assert.ok(plan);
  assert.equal(plan.summary.users, 2);
  assert.equal(plan.summary.states, 2);
  assert.deepEqual(plan.states.find(([uid]) => uid === 'member')[1].workouts, [{ id: 'old-workout' }]);
});
