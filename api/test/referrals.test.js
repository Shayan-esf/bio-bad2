/* Referrals API test: unique code generation, referral registration, token granting, offer redemption, and admin stats. */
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
const ADMIN_ID = 'u_admin_ref';
const REFERRER_ID = 'u_referrer';

function makeCookie(uid) {
  const payload = `${uid}:${Date.now() + 86400000}:0`;
  return 'gymsid=' + payload + '.' + crypto.createHmac('sha256', SECRET).update(payload).digest('base64url');
}

async function startServer(t) {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'referrals-test-'));
  fs.writeFileSync(path.join(dataDir, 'secret'), SECRET, { mode: 0o600 });
  fs.writeFileSync(path.join(dataDir, 'db.json'), JSON.stringify({
    users: [
      { id: ADMIN_ID, name: 'Admin', created: new Date().toISOString(), admin: true },
      { id: REFERRER_ID, name: 'Reffy', created: new Date().toISOString(), referralCode: 'REFTEST1', referralTokens: 0, totalReferredCount: 0 }
    ],
    creds: [], subs: [], invites: [], referrals: []
  }));

  const child = spawn(process.execPath, ['server.js'], {
    cwd: API, stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, PORT: '0', DATA_DIR: dataDir, ORIGIN: 'http://localhost:8080', RP_ID: 'localhost', PASSWORD_LOGIN: '1' }
  });

  const h = { api: '', log: '', dataDir };
  child.stdout.on('data', d => h.log += d);
  child.stderr.on('data', d => h.log += d);
  t.after(() => { child.kill('SIGKILL'); fs.rmSync(dataDir, { recursive: true, force: true }); });

  h.port = await boundPort(child, () => h.log);
  h.api = `http://127.0.0.1:${h.port}`;

  h.request = async (p, { uid, method = 'GET', body = null } = {}) => {
    const headers = { 'Content-Type': 'application/json' };
    if (uid) headers.Cookie = makeCookie(uid);
    const r = await fetch(`${h.api}${p}`, {
      method,
      headers,
      ...(body ? { body: JSON.stringify(body) } : {})
    });
    return { status: r.status, body: await r.json() };
  };

  return h;
}

test('Referral flow: code generation, signup referral, token earning, and redemption', async t => {
  const h = await startServer(t);

  // 1. GET /api/referrals/me for referrer
  const meRes = await h.request('/api/referrals/me', { uid: REFERRER_ID });
  assert.equal(meRes.status, 200);
  assert.equal(meRes.body.referralCode, 'REFTEST1');
  assert.equal(meRes.body.referralTokens, 0);
  assert.ok(Array.isArray(meRes.body.offers));
  assert.ok(meRes.body.offers.length > 0);

  // 2. Register a new user with referral code REFTEST1
  const regRes = await h.request('/api/register/password', {
    method: 'POST',
    body: {
      name: 'NewAthlete',
      password: 'StrongPassword123!',
      referralCode: 'REFTEST1'
    }
  });
  assert.equal(regRes.status, 200);
  const newUserId = regRes.body.user.id;
  assert.ok(newUserId);
  assert.equal(regRes.body.user.referralDiscountAvailable, true);

  // 3. Verify referrer now has 1 token and 1 referral
  const meAfter = await h.request('/api/referrals/me', { uid: REFERRER_ID });
  assert.equal(meAfter.status, 200);
  assert.equal(meAfter.body.referralTokens, 1);
  assert.equal(meAfter.body.totalReferredCount, 1);
  assert.equal(meAfter.body.referrals.length, 1);
  assert.equal(meAfter.body.referrals[0].name, 'NewAthlete');

  // 4. Referrer redeems 1 token for the 7-day Plus offer
  const redeemRes = await h.request('/api/referrals/redeem-offer', {
    uid: REFERRER_ID,
    method: 'POST',
    body: { offerId: 'offer_plus_7d' }
  });
  assert.equal(redeemRes.status, 200);
  assert.equal(redeemRes.body.ok, true);
  assert.equal(redeemRes.body.remainingTokens, 0);
  assert.equal(redeemRes.body.addedDays, 7);

  // 4b. Another user registers without code and applies referral code via POST /api/referrals/apply
  const reg2 = await h.request("/api/register/password", {
    method: "POST",
    body: { name: "AthleteTwo", password: "StrongPassword123!" }
  });
  assert.equal(reg2.status, 200);
  const user2Id = reg2.body.user.id;

  // Invalid code returns 404
  const failApply = await h.request("/api/referrals/apply", {
    uid: user2Id,
    method: "POST",
    body: { referralCode: "NONEXISTENT" }
  });
  assert.equal(failApply.status, 404);

  // Valid apply succeeds
  const okApply = await h.request("/api/referrals/apply", {
    uid: user2Id,
    method: "POST",
    body: { referralCode: "REFTEST1" }
  });
  assert.equal(okApply.status, 200);
  assert.equal(okApply.body.ok, true);
  assert.equal(okApply.body.referralDiscountAvailable, true);

  // Applying again fails
  const dupApply = await h.request("/api/referrals/apply", {
    uid: user2Id,
    method: "POST",
    body: { referralCode: "REFTEST1" }
  });
  assert.equal(dupApply.status, 400);

  // 5. Admin stats and leaderboard
  const adminRes = await h.request('/api/admin/referrals/stats', { uid: ADMIN_ID });
  assert.equal(adminRes.status, 200);
  assert.equal(adminRes.body.totalReferrals, 2);
  assert.ok(adminRes.body.topReferrers.some(r => r.userId === REFERRER_ID && r.invitedCount === 2));
});
