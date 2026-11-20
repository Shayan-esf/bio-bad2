/* Test subscription bank receipt submission by user and review by admin. */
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
const ADMIN_ID = 'u_adm_receipts';
const USER_ID = 'u_athlete_1';

function makeCookie(uid) {
  const payload = `${uid}:${Date.now() + 86400000}:0`;
  return 'gymsid=' + payload + '.' + crypto.createHmac('sha256', SECRET).update(payload).digest('base64url');
}

const asAdmin = { Cookie: makeCookie(ADMIN_ID), 'Content-Type': 'application/json' };
const asUser = { Cookie: makeCookie(USER_ID), 'Content-Type': 'application/json' };

async function startServer(t) {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'receipts-'));
  fs.writeFileSync(path.join(dataDir, 'secret'), SECRET, { mode: 0o600 });
  fs.writeFileSync(path.join(dataDir, 'db.json'), JSON.stringify({
    users: [
      { id: ADMIN_ID, name: 'Admin User', phone: '09121111111', created: new Date().toISOString(), admin: true },
      { id: USER_ID, name: 'Trainee User', phone: '09122222222', created: new Date().toISOString(), admin: false }
    ],
    creds: [], subs: [], invites: []
  }));
  fs.writeFileSync(path.join(dataDir, `state-${USER_ID}.json`), JSON.stringify({
    subscription: { tier: 'basic', status: 'free', daysLeft: 0, invoices: [] }
  }));

  const child = spawn(process.execPath, ['server.js'], {
    cwd: API, stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, PORT: '0', DATA_DIR: dataDir, ORIGIN: 'http://localhost:8080', RP_ID: 'localhost' }
  });
  const h = { api: '', log: '' };
  child.stdout.on('data', d => h.log += d);
  child.stderr.on('data', d => h.log += d);
  t.after(() => { child.kill('SIGKILL'); fs.rmSync(dataDir, { recursive: true, force: true }); });
  h.port = await boundPort(child, () => h.log);
  h.api = `http://127.0.0.1:${h.port}`;

  h.postUser = async (p, body) => {
    const r = await fetch(`${h.api}${p}`, { method: 'POST', headers: asUser, body: JSON.stringify(body) });
    return { status: r.status, body: await r.json() };
  };
  h.getUser = async p => {
    const r = await fetch(`${h.api}${p}`, { headers: asUser });
    return { status: r.status, body: await r.json() };
  };
  h.postAdmin = async (p, body) => {
    const r = await fetch(`${h.api}${p}`, { method: 'POST', headers: asAdmin, body: JSON.stringify(body) });
    return { status: r.status, body: await r.json() };
  };
  h.getAdmin = async p => {
    const r = await fetch(`${h.api}${p}`, { headers: asAdmin });
    return { status: r.status, body: await r.json() };
  };
  return h;
}

test('subscription bank receipt workflow: user submit -> admin approve activates subscription', async t => {
  const h = await startServer(t);

  // 1. User submits receipt
  const submitRes = await h.postUser('/api/subscription/receipt-request', {
    tier: 'plus',
    cycle: 'monthly',
    amount: 99000,
    refNumber: 'TRK-987654321',
    senderCardLast4: '4321',
    note: 'واریز از همراه کارت',
    receiptImage: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  });
  assert.equal(submitRes.status, 200);
  assert.equal(submitRes.body.ok, true);
  assert.equal(submitRes.body.request.status, 'pending');
  assert.equal(submitRes.body.request.refNumber, 'TRK-987654321');

  // 2. User gets their own receipts
  const myRes = await h.getUser('/api/subscription/receipt-request/my');
  assert.equal(myRes.status, 200);
  assert.equal(myRes.body.requests.length, 1);
  assert.equal(myRes.body.requests[0].refNumber, 'TRK-987654321');

  // 3. Admin lists receipts
  const adminList = await h.getAdmin('/api/admin/subscription-receipts');
  assert.equal(adminList.status, 200);
  assert.equal(adminList.body.receipts.length, 1);
  const receiptId = adminList.body.receipts[0].id;

  // 4. Admin approves receipt
  const reviewRes = await h.postAdmin('/api/admin/subscription-receipts/review', {
    receiptId,
    action: 'approve',
  });
  assert.equal(reviewRes.status, 200);
  assert.equal(reviewRes.body.ok, true);
  assert.equal(reviewRes.body.status, 'approved');

  // 5. Check receipts list reflects approved status
  const adminListAfter = await h.getAdmin('/api/admin/subscription-receipts');
  assert.equal(adminListAfter.body.receipts[0].status, 'approved');

  // 6. The approval is what activates the athlete's plan: the profile document the client
  //    syncs must already carry the plan, the days and the paid invoice.
  const dataRes = await h.getUser('/api/data');
  assert.equal(dataRes.status, 200);
  const sub = dataRes.body.state.subscription;
  assert.equal(sub.tier, 'plus');
  assert.equal(sub.status, 'active');
  assert.equal(sub.periodDays, 30);
  assert.ok(
    (sub.invoices || []).some(i => i.refId === 'TRK-987654321' && i.status === 'paid'),
    'the approved receipt is recorded as a paid invoice'
  );
});
