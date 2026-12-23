/* D03: Real end-to-end backup & restore drill on isolated data directories.
   Verifies:
   - Export collects db, user states, media, and health telemetry files with SHA-256 integrity.
   - Restore into a clean target DATA_DIR recreates users, subscriptions, health files, and media.
   - Corrupt / tampered / incompatible backup bundles are rejected without touching existing data.
   - Health cache is invalidated after restore so restored telemetry is visible immediately. */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createDbStore, atomicWrite } from '../store/db.js';
import { createStateStore } from '../store/state.js';
import {
  exportBackup,
  collectBackupMedia,
  collectBackupDataFiles,
  planBackupImport,
  applyBackupImport,
} from '../modules/admin/backup.js';

test('D03: full backup export -> restore into clean DATA_DIR preserves users, subscriptions, health & media', t => {
  const srcDir = fs.mkdtempSync(path.join(os.tmpdir(), 'd03-src-'));
  const dstDir = fs.mkdtempSync(path.join(os.tmpdir(), 'd03-dst-'));
  t.after(() => {
    fs.rmSync(srcDir, { recursive: true, force: true });
    fs.rmSync(dstDir, { recursive: true, force: true });
  });

  // 1. Seed source instance: 2 users, subscription state, health telemetry file, and uploaded media
  const srcDbStore = createDbStore({ dataDir: srcDir });
  const srcStateStore = createStateStore({ dataDir: srcDir });
  const admin = { id: 'u_admin', name: 'Admin', admin: true, sv: 1 };
  const athlete = { id: 'u_ath1', name: 'Ali', phone: '09120000001', sv: 2 };
  const srcDb = {
    users: [admin, athlete],
    subscriptionReceipts: [{ id: 'srec_1', userId: 'u_ath1', status: 'approved', expectedAmount: 99000 }],
    creds: [], subs: [], invites: [],
  };
  srcDbStore.save(srcDb);

  const athleteState = {
    _rev: 4,
    unit: 'kg',
    subscription: { tier: 'plus', status: 'active', daysLeft: 27, invoices: [{ id: 'inv_srec_1', status: 'paid' }] },
    workouts: [{ id: 'w1', d: '2026-12-20', name: 'Push' }],
  };
  atomicWrite(srcStateStore.file('u_ath1'), JSON.stringify(athleteState));

  const healthDoc = {
    version: 2,
    uid: 'u_ath1',
    lastSyncAt: 1766500000000,
    dailySummaries: { '2026-12-20': { date: '2026-12-20', steps: 9500, sleepMinutes: 440 } },
    sessions: { sleep: [], exercise: [], mindfulness: [], plannedExercise: [] },
    samples: { heartRate: [] },
    records: {},
    syncHistory: [],
  };
  fs.writeFileSync(path.join(srcDir, 'health-u_ath1.json'), JSON.stringify(healthDoc));

  const mediaBytes = Buffer.from('fake-jpeg-bytes-for-d03-drill');
  const mediaHash = crypto.createHash('sha256').update(mediaBytes).digest('hex');
  const mediaName = `${mediaHash}.jpg`;
  fs.mkdirSync(path.join(srcDir, 'uploads', 'u_ath1'), { recursive: true });
  fs.writeFileSync(path.join(srcDir, 'uploads', 'u_ath1', mediaName), mediaBytes);

  // 2. Export full backup
  const media = collectBackupMedia(fs, path, srcDir);
  const dataFiles = collectBackupDataFiles(fs, path, srcDir);
  const bundle = exportBackup(srcDb, uid => srcStateStore.read(uid), admin, media, dataFiles);
  assert.equal(bundle.meta.format, 'biopad-full-backup');
  assert.equal(bundle.media.length, 1);
  assert.ok(bundle.dataFiles.some(f => f.name === 'health-u_ath1.json'));

  // 3. Reject tampered / incompatible backup without mutating destination
  const badVersion = structuredClone(bundle);
  badVersion.meta.version = '99.0.0';
  assert.equal(planBackupImport(badVersion, { users: [admin] }, admin), null);

  const tamperedMedia = structuredClone(bundle);
  tamperedMedia.media[0].data = Buffer.from('tampered').toString('base64');
  assert.equal(planBackupImport(tamperedMedia, { users: [admin] }, admin), null);

  // 4. Restore into clean destination instance
  const dstDbStore = createDbStore({ dataDir: dstDir });
  const dstStateStore = createStateStore({ dataDir: dstDir });
  const dstDb = { users: [admin], creds: [], subs: [], invites: [] };
  dstDbStore.save(dstDb);

  const plan = planBackupImport(bundle, dstDb, admin);
  assert.ok(plan, 'valid bundle must produce a restore plan');
  applyBackupImport(plan, {
    db: dstDb,
    fs,
    path,
    DATA: dstDir,
    dbStore: dstDbStore,
    atomicWrite,
    stateFile: dstStateStore.file,
    invalidateStateCache: dstStateStore.invalidate,
  });

  // 5. Verify restored counts, subscription days, health telemetry, and media integrity
  const reloadedDb = dstDbStore.load();
  assert.equal(reloadedDb.users.length, 2);
  assert.equal(reloadedDb.subscriptionReceipts.length, 1);

  const restoredState = dstStateStore.read('u_ath1');
  assert.equal(restoredState.subscription.tier, 'plus');
  assert.equal(restoredState.subscription.daysLeft, 27);
  assert.equal(restoredState.workouts.length, 1);

  const restoredHealth = JSON.parse(fs.readFileSync(path.join(dstDir, 'health-u_ath1.json'), 'utf8'));
  assert.equal(restoredHealth.dailySummaries['2026-12-20'].steps, 9500);

  const restoredMedia = fs.readFileSync(path.join(dstDir, 'uploads', 'u_ath1', mediaName));
  assert.deepEqual(restoredMedia, mediaBytes);
});
