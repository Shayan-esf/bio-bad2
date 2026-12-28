/* Regression tests for the launch security hardening pass:
   1. PUT /api/data cannot forge or overwrite server-owned subscription entitlements.
   2. Coach & gym ownership never matches unverified user.phone or user.email.
   3. /api/calorie/* AI & write endpoints require authentication, cap payload size, and prevent overwrite poisoning.
   4. /api/referrals/* never authenticates loopback callers without a session and caps per-IP rewards.
   5. POST /api/subscription/receipt-request caps receiptImage size and pending receipts per user.
   6. POST /api/login/password/mobile is included in THROTTLED.
   7. Zero bare requireAdmin(req, res) calls remain across api/modules/.
   8. assertSafeOutboundUrl blocks non-HTTPS, credentials, and private/metadata IPs.
   9. GET /api/health does not disclose user count. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { syncRoutes } from '../modules/sync/routes.js';
import { canCoachManageAthlete, ownedCoachIdsFor } from '../kernel/access.js';
import { isCoachOwner } from '../modules/coach/management-auth.js';
import { createGymHelpers } from '../modules/gym/lib.js';
import { calorieRoutes } from '../modules/calories/routes.js';
import { referralRoutes } from '../modules/referrals/routes.js';
import { billingRoutes } from '../modules/billing/routes.js';
import { createSignInThrottle } from '../modules/auth/lib/throttle.js';
import { assertSafeOutboundUrl, isPrivateIp } from '../kernel/ssrf.js';
import { systemRoutes } from '../modules/system/routes.js';
import { announcementMatches } from '../modules/push/policy.js';
import { createGates } from '../kernel/gates.js';

const API_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

function makeRes() {
  return { status: 0, body: null, headers: {}, writeHead(s, h = {}) { this.status = s; this.headers = h; }, end(p) { this.body = p ? JSON.parse(p) : null; } };
}
function json(res, status, obj, headers = {}) {
  res.status = status;
  res.body = obj;
  res.headers = headers;
}

test('PUT /api/data preserves server-owned subscription and drops forged subscription', async () => {
  let written = null;
  let curDoc = { workouts: [], routines: [], _rev: 1 };
  const routes = syncRoutes({
    MEDIA: null, MEDIA_ON: false, UNREADABLE: Symbol('u'), WID_KEEP: 8,
    atomicWrite: (_file, text) => { written = JSON.parse(text); },
    crypto, forClient: s => s, invalidateStateCache: () => {}, json, notePull: () => {},
    readBody: async req => req.body,
    readSession: () => ({ id: 'u_free' }),
    readStateCached: () => curDoc,
    readStateStrict: () => curDoc,
    records: xs => xs,
    stampPut: () => {},
    stateFile: () => '/tmp/ignored.json',
    text: v => String(v ?? ''),
    telegramSync: null,
    publicUser: u => u,
  });

  // Case A: user has no subscription, tries to forge premium
  const res1 = makeRes();
  await routes['PUT /api/data']({ body: { state: { workouts: [], subscription: { tier: 'premium', daysLeft: 9999 } } } }, res1);
  assert.equal(res1.status, 200);
  assert.equal(written.subscription, undefined);

  // Case B: user has basic subscription (5 days), tries to escalate to premium (9999 days)
  curDoc = { workouts: [], routines: [], _rev: 2, subscription: { tier: 'basic', daysLeft: 5, invoices: [{ id: 'inv_1' }] } };
  const res2 = makeRes();
  await routes['PUT /api/data']({ body: { state: { workouts: [], subscription: { tier: 'premium', daysLeft: 9999, invoices: [] } } } }, res2);
  assert.equal(res2.status, 200);
  assert.deepEqual(written.subscription, { tier: 'basic', daysLeft: 5, invoices: [{ id: 'inv_1' }] });
});

test('coach and gym ownership ignore unverified phone and email matching', () => {
  const db = {
    coaches: [{ id: 'c1', userId: null, phone: '09121112233' }],
    trainees: [{ id: 't1', userId: 'u_trainee', coachId: 'c1' }],
    gyms: [{ id: 'g1', name: 'Test Gym', managerUserId: null, managerPhone: '09129998877', managerEmail: 'owner@gym.test' }],
  };
  const attacker = { id: 'u_attacker', role: 'coach', isCoach: true, phone: '09121112233', email: 'owner@gym.test' };

  assert.equal(isCoachOwner(attacker, db.coaches[0]), false);
  assert.equal(ownedCoachIdsFor(db, attacker).has('c1'), false);
  assert.equal(canCoachManageAthlete(db, attacker, 'u_trainee'), false);
  assert.equal(announcementMatches(db, 'coaches', attacker, {}), false);

  const gymHelpers = createGymHelpers({
    db,
    isAdmin: () => false,
    json,
    readSession: () => ({ id: 'u_attacker', phone: '09129998877', email: 'owner@gym.test' }),
    localAdmin: () => null,
    record: x => x,
  });
  const res = makeRes();
  assert.equal(gymHelpers.resolveGymForManager({}, res), null);
  assert.equal(res.status, 403);

  // Legitimate verified managerUserId succeeds
  db.gyms[0].managerUserId = 'u_real_mgr';
  const okHelpers = createGymHelpers({
    db,
    isAdmin: () => false,
    json,
    readSession: () => ({ id: 'u_real_mgr', phone: '' }),
    localAdmin: () => null,
    record: x => x,
  });
  const okRes = makeRes();
  assert.equal(okHelpers.resolveGymForManager({}, okRes)?.gym?.id, 'g1');
});

test('calorie AI and write endpoints reject unauthenticated callers with 401 and reject oversized images', async () => {
  const unauthRoutes = calorieRoutes({ json, readBody: async req => req.body || {}, readSession: () => null });
  for (const key of ['POST /api/calorie/scan', 'POST /api/calorie/scan-label', 'POST /api/calorie/suggest', 'POST /api/calorie/barcode']) {
    const res = makeRes();
    await unauthRoutes[key]({ body: {} }, res);
    assert.equal(res.status, 401, `${key} must require authentication`);
  }

  const authRoutes = calorieRoutes({ json, readBody: async req => req.body || {}, readSession: () => ({ id: 'u1' }) });
  const bigRes = makeRes();
  await authRoutes['POST /api/calorie/scan']({ body: { imageBase64: 'x'.repeat(4 * 1024 * 1024 + 1) } }, bigRes);
  assert.equal(bigRes.status, 413);

  const badBarcodeRes = makeRes();
  await authRoutes['POST /api/calorie/barcode']({ body: { barcode: '123', nameFa: 'test' } }, badBarcodeRes);
  assert.equal(badBarcodeRes.status, 400);
});

test('referral routes reject unauthenticated loopback requests and cap per-IP rewards at 2/day', async () => {
  const db = {
    users: [
      { id: 'u_admin', name: 'Admin', admin: true, referralCode: 'REFADM', referralTokens: 0 },
      { id: 'u_ref', name: 'Ref', referralCode: 'REFONE', referralTokens: 0, totalReferredCount: 0 },
      { id: 'u_a1', name: 'A1' },
      { id: 'u_a2', name: 'A2' },
      { id: 'u_a3', name: 'A3' },
    ],
    referrals: [],
    referralOffers: [{ id: 'o1', titleFa: 'Test', active: true, tokensCost: 1 }],
  };
  let activeSession = null;
  const routes = referralRoutes({
    db, saveDb: () => {}, json,
    readBody: async req => req.body || {},
    readSession: () => activeSession,
    requireAdmin: () => null,
    audit: () => {},
    limitAddress: () => '203.0.113.10',
    stateFile: () => '/tmp/ignored.json',
    readStateStrict: () => null,
    atomicWrite: () => {},
    UNREADABLE: Symbol('u'),
  });

  // Loopback without session MUST return 401 (never fall back to admin)
  const unauthRes = makeRes();
  await routes['GET /api/referrals/me']({ socket: { remoteAddress: '127.0.0.1' } }, unauthRes);
  assert.equal(unauthRes.status, 401);

  // First 2 referrals from same IP grant tokens; 3rd does NOT grant token
  for (const uid of ['u_a1', 'u_a2', 'u_a3']) {
    activeSession = db.users.find(u => u.id === uid);
    const res = makeRes();
    await routes['POST /api/referrals/apply']({ body: { referralCode: 'REFONE' }, socket: { remoteAddress: '203.0.113.10' } }, res);
    assert.equal(res.status, 200);
  }
  const referrer = db.users.find(u => u.id === 'u_ref');
  assert.equal(referrer.referralTokens, 2);
  assert.equal(db.referrals[2].rewardGranted, false);
  assert.equal(db.referrals[2].status, 'rate_limited');
});

test('billing receipt-request enforces receiptImage size cap and max 3 pending receipts', async () => {
  const db = {
    subscriptions: { version: 'v1', tiers: { plus: { monthlyPrice: 100000, halfYearPrice: 500000 } } },
    coupons: [],
    subscriptionReceipts: [],
  };
  const routes = billingRoutes({
    crypto, db, json,
    readBody: async req => req.body || {},
    readSession: () => ({ id: 'u1', name: 'User', phone: '09120000001' }),
    readStateStrict: () => null,
    saveDb: () => {},
    stateFile: () => '/tmp/ignored.json',
    atomicWrite: () => {},
    audit: () => {},
    text: v => String(v ?? ''),
    UNREADABLE: Symbol('u'),
  });

  const tooBig = makeRes();
  await routes['POST /api/subscription/receipt-request']({
    body: { refNumber: '123456', amount: 100000, tier: 'plus', cycle: 'monthly', receiptImage: 'a'.repeat(512 * 1024 + 1) },
  }, tooBig);
  assert.equal(tooBig.status, 413);

  for (let i = 1; i <= 3; i++) {
    const ok = makeRes();
    await routes['POST /api/subscription/receipt-request']({
      body: { refNumber: `REF00${i}`, amount: 100000, tier: 'plus', cycle: 'monthly', receiptImage: 'ok' },
    }, ok);
    assert.equal(ok.status, 200);
  }
  const fourth = makeRes();
  await routes['POST /api/subscription/receipt-request']({
    body: { refNumber: 'REF004', amount: 100000, tier: 'plus', cycle: 'monthly', receiptImage: 'ok' },
  }, fourth);
  assert.equal(fourth.status, 429);
});

test('POST /api/login/password/mobile is included in THROTTLED', () => {
  const { THROTTLED } = createSignInThrottle({
    PASSWORD_LOGIN: true, db: { users: [] }, TRUST_PROXY: false, json, hasPassword: () => false,
    audit: () => {},
  });
  assert.equal(THROTTLED['POST /api/login/password/mobile'], 'password');
});

test('gates enforce rate budgets on calorie AI, barcode, receipt, and referral routes', () => {
  const { beforeRoute } = createGates({
    ADDR_FAILS: { retryAfter: () => 0 },
    AUTH_BURST: { take: () => 0 },
    ORIGIN: 'http://localhost:8080',
    THROTTLED: {},
    antiCrawl: null, audit: () => {}, csrfOk: () => true, json,
    limitAddress: () => '198.51.100.5',
    sessionOf: () => null,
    tooMany: (res, wait) => json(res, 429, { retryAfter: wait }),
    userFromToken: () => null,
  });
  for (let i = 0; i < 5; i++) {
    assert.equal(beforeRoute({ method: 'POST' }, makeRes(), 'POST /api/subscription/receipt-request'), false);
  }
  const blocked = makeRes();
  assert.equal(beforeRoute({ method: 'POST' }, blocked, 'POST /api/subscription/receipt-request'), true);
  assert.equal(blocked.status, 429);
});

test('assertSafeOutboundUrl blocks non-HTTPS, credentials, and private/metadata IPs', async () => {
  assert.equal(isPrivateIp('127.0.0.1', { check: () => false }), true);
  assert.equal(isPrivateIp('169.254.169.254', { check: () => false }), true);
  assert.equal(isPrivateIp('10.0.0.5', { check: () => false }), true);
  assert.equal(isPrivateIp('::ffff:127.0.0.1', { check: () => false }), true);
  assert.equal(isPrivateIp('8.8.8.8', { check: () => false }), false);

  await assert.rejects(() => assertSafeOutboundUrl('http://api.openai.com/v1'), { code: 'SSRF_PROTOCOL' });
  await assert.rejects(() => assertSafeOutboundUrl('https://user:pass@api.openai.com/v1'), { code: 'SSRF_CREDENTIALS' });
  await assert.rejects(() => assertSafeOutboundUrl('https://169.254.169.254/latest/meta-data/'), { code: 'SSRF_PRIVATE_IP' });
  await assert.rejects(() => assertSafeOutboundUrl('https://127.0.0.1:8080/internal'), { code: 'SSRF_PRIVATE_IP' });
  await assert.rejects(
    () => assertSafeOutboundUrl('https://rebind.example.test/v1', { lookup: async () => [{ address: '10.1.2.3', family: 4 }] }),
    { code: 'SSRF_PRIVATE_IP' },
  );
  const safe = await assertSafeOutboundUrl('https://api.example.test/v1', { lookup: async () => [{ address: '93.184.216.34', family: 4 }] });
  assert.equal(safe, 'https://api.example.test/v1');
});

test('zero bare requireAdmin(req, res) calls remain in api/modules/', () => {
  const bare = [];
  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name.endsWith('.js')) {
        const lines = fs.readFileSync(full, 'utf8').split(/\r?\n/);
        lines.forEach((line, i) => {
          if (line.includes('requireAdmin(req, res)')) bare.push(`${path.relative(API_DIR, full)}:${i + 1}`);
        });
      }
    }
  }
  walk(path.join(API_DIR, 'modules'));
  assert.deepEqual(bare, []);
});

test('GET /api/health does not expose user count', async () => {
  const routes = systemRoutes({
    ALLOW_GUEST: true, DEFAULT_LANG: 'fa', INVITE_ONLY: false, MEDIA_LIMITS: {}, MEDIA_ON: false,
    PASSWORD_LOGIN: false, antiCrawl: null, coachConfig: () => null, dataWritable: () => true,
    db: { users: [{ id: 'u1' }, { id: 'u2' }] }, json, mediaConfig: {}, presence: new Map(),
    readBody: async () => ({}), readSession: () => null, requireAdmin: () => null, text: v => String(v ?? ''),
  });
  const res = makeRes();
  await routes['GET /api/health']({}, res);
  assert.equal(res.status, 200);
  assert.equal(res.body.ok, true);
  assert.equal(res.body.writable, true);
  assert.equal('users' in res.body, false);
});
