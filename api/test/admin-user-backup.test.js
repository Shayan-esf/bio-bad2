import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { atomicWrite } from '../store/db.js';
import { applyUserBackupImport, exportUserBackup, planUserBackupImport } from '../modules/admin/user-backup.js';

test('per-user backup round-trips profile data without replacing account access', t => {
  const DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'biopad-user-backup-'));
  t.after(() => fs.rmSync(DATA, { recursive: true, force: true }));
  const stateFile = uid => path.join(DATA, `state-${uid}.json`);
  const source = { id: 'source', name: 'Source', pw: { h: 'keep-source' } };
  const target = { id: 'target', name: 'Target', admin: true, adminRole: 'super_admin', pw: { h: 'keep-target' } };
  const other = { id: 'other', name: 'Other' };
  const db = {
    users: [source, target, other],
    creds: [{ userId: 'target', id: 'target-passkey' }],
    coaches: [{ userId: 'source', id: 'coach-source' }, { userId: 'target', id: 'coach-old' }, { userId: 'other', id: 'coach-other' }],
    shopOrders: [{ userId: 'source', id: 'order-source' }, { userId: 'target', id: 'order-old' }, { userId: 'other', id: 'order-other' }],
  };
  fs.mkdirSync(path.join(DATA, 'coach'), { recursive: true });
  fs.mkdirSync(path.join(DATA, 'uploads', 'source'), { recursive: true });
  fs.mkdirSync(path.join(DATA, 'uploads', 'target'), { recursive: true });
  atomicWrite(stateFile('source'), JSON.stringify({ _rev: 4, workouts: [{ id: 'workout-source' }], routines: [] }));
  atomicWrite(stateFile('target'), JSON.stringify({ _rev: 9, workouts: [{ id: 'old-target' }], routines: [] }));
  atomicWrite(path.join(DATA, 'diet-source.json'), JSON.stringify({ uid: 'source', plans: [{ id: 'diet-1' }] }));
  atomicWrite(path.join(DATA, 'coach', 'source.json'), JSON.stringify({ current: { id: 'job-1' }, history: [] }));
  const bytes = Buffer.from('fake image bytes');
  const image = `${crypto.createHash('sha256').update(bytes).digest('hex')}.jpg`;
  atomicWrite(path.join(DATA, 'uploads', 'source', image), bytes);

  const bundle = exportUserBackup({ db, readState: uid => JSON.parse(fs.readFileSync(stateFile(uid), 'utf8')), fs, path, DATA }, 'source');
  assert.equal(bundle.meta.format, 'biopad-user-data');
  assert.equal(bundle.documents.length, 2);
  assert.equal(bundle.media.length, 1);
  assert.equal(Object.hasOwn(bundle, 'credentials'), false);

  const plan = planUserBackupImport(bundle, 'target', null, db);
  assert.equal(plan.summary.workouts, 1);
  assert.equal(plan.summary.media, 1);
  assert.equal(plan.summary.collections, 0);
  let saves = 0;
  applyUserBackupImport(plan, {
    db, fs, path, DATA, stateFile, atomicWrite,
    saveDb() { saves++; }, invalidateStateCache() {},
  });

  const restored = JSON.parse(fs.readFileSync(stateFile('target'), 'utf8'));
  assert.deepEqual(restored.workouts, [{ id: 'workout-source' }]);
  assert.equal(restored._rev, 10);
  assert.equal(JSON.parse(fs.readFileSync(path.join(DATA, 'diet-target.json'), 'utf8')).uid, 'target');
  assert.equal(fs.readFileSync(path.join(DATA, 'uploads', 'target', image)).toString(), bytes.toString());
  assert.deepEqual(db.coaches.map(row => row.id), ['coach-source', 'coach-old', 'coach-other']);
  assert.deepEqual(db.shopOrders.map(row => row.id), ['order-source', 'order-old', 'order-other']);
  assert.equal(db.creds[0].id, 'target-passkey');
  assert.equal(db.users.find(row => row.id === 'target').adminRole, 'super_admin');
  assert.equal(db.users.find(row => row.id === 'target').pw.h, 'keep-target');
  assert.equal(saves, 1);
});

test('per-user importer can select a profile from a legacy full backup', () => {
  const legacy = {
    meta: { instance: 'BioPad Core', version: '1.0.0' },
    db: { users: [{ id: 'old-id', name: 'Old profile' }], coaches: [] },
    userStates: { 'old-id': { workouts: [{ id: 'legacy-workout' }], routines: [] } },
  };
  const db = { users: [{ id: 'new-id', name: 'Current profile' }] };
  const choice = planUserBackupImport(legacy, 'new-id', null, db);
  assert.equal(choice.needsSource, true);
  assert.deepEqual(choice.sourceUsers, [{ id: 'old-id', name: 'Old profile' }]);
  const plan = planUserBackupImport(legacy, 'new-id', 'old-id', db);
  assert.equal(plan.state.workouts[0].id, 'legacy-workout');
  assert.equal(plan.state.uid, undefined);
});
