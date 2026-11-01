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
const ADMIN = 'u_adm_gym';
const cookie = 'gymsid=' + (() => {
  const payload = `${ADMIN}:${Date.now() + 86400000}:0`;
  return payload + '.' + crypto.createHmac('sha256', SECRET).update(payload).digest('base64url');
})();
const asAdmin = { Cookie: cookie, 'Content-Type': 'application/json' };

async function startServer(t) {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'gym-portal-test-'));
  fs.writeFileSync(path.join(dataDir, 'secret'), SECRET, { mode: 0o600 });
  fs.writeFileSync(path.join(dataDir, 'db.json'), JSON.stringify({
    users: [{ id: ADMIN, name: 'شایان (ادمین)', created: new Date().toISOString(), admin: true }],
    creds: [], subs: [], invites: []
  }));
  const child = spawn(process.execPath, ['server.js'], {
    cwd: API, stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, PORT: '0', DATA_DIR: dataDir, ORIGIN: 'http://localhost:8080', RP_ID: 'localhost' }
  });
  const h = { api: '', log: '', dataDir };
  child.stdout.on('data', d => h.log += d);
  child.stderr.on('data', d => h.log += d);
  t.after(() => { child.kill('SIGKILL'); fs.rmSync(dataDir, { recursive: true, force: true }); });
  h.port = await boundPort(child, () => h.log);
  h.api = `http://127.0.0.1:${h.port}`;
  h.get = async p => { const r = await fetch(`${h.api}${p}`, { headers: asAdmin }); return { status: r.status, body: await r.json() }; };
  h.post = async (p, body) => {
    const r = await fetch(`${h.api}${p}`, { method: 'POST', headers: asAdmin, body: JSON.stringify(body) });
    return { status: r.status, body: await r.json() };
  };
  return h;
}

test('gym manager draft submission requires admin approval to publish', async t => {
  const h = await startServer(t);

  // 1. First create an initial active gym via admin
  const createRes = await h.post('/api/admin/gyms/save', {
    name: 'مجموعه ورزشی اکسیر تست',
    city: 'تهران',
    hallCapacity: 60,
    membershipFeeMonthly: 1500000,
    status: 'active'
  });
  assert.equal(createRes.status, 200);
  const gymId = createRes.body.gym.id;

  // 2. Gym manager fetches profile
  const profileRes = await h.get(`/api/gym/my-profile?gymId=${gymId}`);
  assert.equal(profileRes.status, 200);
  assert.equal(profileRes.body.gym.name, 'مجموعه ورزشی اکسیر تست');

  // 3. Gym manager submits draft changes (e.g. increase capacity, new fee, new name)
  const draftRes = await h.post('/api/gym/profile/draft', {
    gymId,
    name: 'مجموعه ورزشی اکسیر نوین (پیشنهادی)',
    hallCapacity: 95,
    membershipFeeMonthly: 2500000,
    notes: 'تجهیز سالن جدید و بازسازی رختکن'
  });
  assert.equal(draftRes.status, 200);
  assert.equal(draftRes.body.gym.approvalStatus, 'pending_review');

  // Verify live profile has NOT changed yet!
  const liveCheck = await h.get(`/api/gym/my-profile?gymId=${gymId}`);
  assert.equal(liveCheck.body.gym.name, 'مجموعه ورزشی اکسیر تست');
  assert.equal(liveCheck.body.gym.hallCapacity, 60);
  assert.equal(liveCheck.body.gym.approvalStatus, 'pending_review');
  assert.equal(liveCheck.body.gym.pendingDraft.changes.hallCapacity, 95);

  // 4. Admin checks pending edits list
  const pendingListRes = await h.get('/api/admin/gyms/pending-edits');
  assert.equal(pendingListRes.status, 200);
  assert.ok(pendingListRes.body.pendingCount >= 1);
  const targetPending = pendingListRes.body.gyms.find(g => g.id === gymId);
  assert.ok(targetPending);
  assert.equal(targetPending.pendingDraft.changes.name, 'مجموعه ورزشی اکسیر نوین (پیشنهادی)');

  // 5. Admin approves draft
  const approveRes = await h.post('/api/admin/gyms/approve-draft', { id: gymId });
  assert.equal(approveRes.status, 200);
  assert.equal(approveRes.body.gym.approvalStatus, 'approved');
  assert.equal(approveRes.body.gym.pendingDraft, null);

  // Verify live profile is now updated!
  const finalCheck = await h.get(`/api/gym/my-profile?gymId=${gymId}`);
  assert.equal(finalCheck.body.gym.name, 'مجموعه ورزشی اکسیر نوین (پیشنهادی)');
  assert.equal(finalCheck.body.gym.hallCapacity, 95);
  assert.equal(finalCheck.body.gym.membershipFeeMonthly, 2500000);
  assert.equal(finalCheck.body.gym.approvalStatus, 'approved');

  // 6. Test coaches and supplement sales endpoints for this gym
  const coachesRes = await h.get(`/api/gym/coaches-trainees?gymId=${gymId}`);
  assert.equal(coachesRes.status, 200);
  assert.ok(Array.isArray(coachesRes.body.coaches));

  const salesRes = await h.get(`/api/gym/supplement-sales?gymId=${gymId}`);
  assert.equal(salesRes.status, 200);
  assert.ok(salesRes.body.sales.totalSalesAmount > 0);
  assert.ok(salesRes.body.sales.gymCommission > 0);
});
