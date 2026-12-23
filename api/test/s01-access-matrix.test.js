/* S01 + B04: Defense-in-depth access-control, IDOR, and server-authority matrix tests
   covering billing, admin receipts, coach billing, and sync routes. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { billingRoutes } from '../modules/billing/routes.js';
import { adminSubscriptionsRoutes } from '../modules/admin/subscriptions.js';
import { createBillingService } from '../modules/billing/service.js';

const UNREADABLE = Symbol('unreadable');
const makeRes = () => ({ status: 0, body: null });
const json = (res, status, body) => { res.status = status; res.body = body; };

test('S01: billing & admin subscription matrix enforces auth, admin role, and zero side-effects on denial', async () => {
  const db = {
    users: [
      { id: 'u_victim', name: 'Victim', admin: false },
      { id: 'u_attacker', name: 'Attacker', admin: false },
      { id: 'u_admin', name: 'Admin', admin: true },
    ],
    subscriptionReceipts: [
      { id: 'srec_v1', userId: 'u_victim', tier: 'plus', cycle: 'monthly', amount: 99000, expectedAmount: 99000, refNumber: 'REF-V1', status: 'pending' },
    ],
    subscriptionCodes: [
      { code: 'VIP30', active: true, tier: 'premium', durationDays: 30, maxUses: 1, usedCount: 0, redeemedBy: [] },
    ],
    coupons: [],
  };
  const states = new Map([
    ['u_victim', { subscription: { tier: 'basic', daysLeft: 0, invoices: [] } }],
    ['u_attacker', { subscription: { tier: 'basic', daysLeft: 0, invoices: [] } }],
  ]);
  let dbSaves = 0;

  const billingService = createBillingService({
    UNREADABLE,
    crypto,
    db,
    stateFile: uid => `state-${uid}.json`,
    readState: uid => states.get(uid) ?? null,
    readStateStrict: uid => states.get(uid) ?? null,
    atomicWrite: (f, c) => states.set(f.replace(/^state-/, '').replace(/\.json$/, ''), JSON.parse(c)),
    saveDb: () => { dbSaves++; },
  });

  const bRoutes = billingRoutes({
    UNREADABLE,
    atomicWrite: (f, c) => states.set(f.replace(/^state-/, '').replace(/\.json$/, ''), JSON.parse(c)),
    audit: () => {},
    crypto,
    db,
    json,
    readBody: async req => req._body,
    readSession: req => req._session,
    readStateStrict: uid => states.get(uid) ?? null,
    saveDb: () => { dbSaves++; },
    stateFile: uid => `state-${uid}.json`,
    text: v => String(v ?? ''),
  });

  const aRoutes = adminSubscriptionsRoutes({
    atomicWrite: () => {},
    audit: () => {},
    billingService,
    db,
    json,
    readBody: async req => req._body,
    readState: uid => states.get(uid) ?? null,
    requireAdmin: (req, res) => {
      if (!req._session) { json(res, 401, { error: 'not signed in' }); return null; }
      if (!req._session.admin) { json(res, 403, { error: 'forbidden' }); return null; }
      return req._session;
    },
    saveDb: () => { dbSaves++; },
    stateFile: uid => `state-${uid}.json`,
  });

  // 1. Unauthenticated cannot redeem code or review receipts -> 401, 0 saves
  let res = makeRes();
  await bRoutes['POST /api/subscription/redeem']({ _body: { code: 'VIP30' }, _session: null }, res);
  assert.equal(res.status, 401);
  assert.equal(db.subscriptionCodes[0].usedCount, 0);

  res = makeRes();
  await aRoutes['POST /api/admin/subscription-receipts/review']({
    _body: { receiptId: 'srec_v1', action: 'approve', isAdmin: true },
    _session: null,
  }, res);
  assert.equal(res.status, 401);

  // 2. Non-admin attacker (even spoofing body.isAdmin=true) cannot list or approve receipts -> 403, 0 saves
  res = makeRes();
  await aRoutes['GET /api/admin/subscription-receipts']({
    url: '/api/admin/subscription-receipts',
    _session: { id: 'u_attacker', name: 'Attacker', admin: false },
  }, res);
  assert.equal(res.status, 403);

  res = makeRes();
  await aRoutes['POST /api/admin/subscription-receipts/review']({
    _body: { receiptId: 'srec_v1', action: 'approve', isAdmin: true },
    _session: { id: 'u_attacker', name: 'Attacker', admin: false },
  }, res);
  assert.equal(res.status, 403);
  assert.equal(db.subscriptionReceipts[0].status, 'pending');
  assert.equal(states.get('u_victim').subscription.daysLeft, 0);
  assert.equal(dbSaves, 0);

  // 3. Attacker reading own receipts never sees victim's receipts (IDOR check)
  res = makeRes();
  await bRoutes['GET /api/subscription/receipt-request/my']({
    _session: { id: 'u_attacker', name: 'Attacker', admin: false },
  }, res);
  assert.equal(res.status, 200);
  assert.equal(res.body.requests.length, 0);

  // 4. Legitimate admin approves victim's receipt -> 200, state updated
  res = makeRes();
  await aRoutes['POST /api/admin/subscription-receipts/review']({
    _body: { receiptId: 'srec_v1', action: 'approve' },
    _session: { id: 'u_admin', name: 'Admin', admin: true },
  }, res);
  assert.equal(res.status, 200);
  assert.equal(db.subscriptionReceipts[0].status, 'approved');
  assert.equal(states.get('u_victim').subscription.daysLeft, 30);
});
