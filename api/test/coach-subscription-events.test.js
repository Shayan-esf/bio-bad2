/* Coach subscription history: every admin grant, stacked renewal, revoke and expiry has to leave
 * an event on the subscription record, because the admin dossier reads its timeline from there.
 * These call the route factories directly, the way coach-free-trainee-cap.test.js does. */

import test from 'node:test';
import assert from 'node:assert/strict';

const { adminCoachesRoutes } = await import('../modules/admin/coaches.js');
const { coachManagementRoutes } = await import('../modules/coach/management.js');

const DAY = 86400000;

function adminSetup({ subscription } = {}) {
  const db = { coaches: [{ id: 'c1', name: 'سارا احمدی', subscription }] };
  const routes = adminCoachesRoutes({
    db,
    json: (res, status, body) => { res.status = status; res.body = body; return res; },
    readBody: req => Promise.resolve(req.body || {}),
    requireAdmin: () => ({ name: 'مدیر کل' }),
    saveDb: () => {},
    audit: () => {},
    crypto: { randomBytes: () => Buffer.from('abcd1234', 'hex') },
    normalizeCoachCertificates: v => v,
    normalizeCoachGallery: v => v,
    sessions: {},
    text: s => String(s || '').trim(),
  });
  return { routes, db, coach: db.coaches[0] };
}

function coachSetup({ subscription, admin = false } = {}) {
  const db = { coaches: [{ id: 'c1', name: 'سارا احمدی', subscription }] };
  const routes = coachManagementRoutes({
    db,
    json: (res, status, body) => { res.status = status; res.body = body; return res; },
    readSession: () => ({ id: 'u_coach', coachId: 'c1', admin }),
    readBody: req => Promise.resolve(req.body || {}),
    readState: () => null,
    atomicWrite: () => {},
    stateFile: id => id,
    saveDb: () => {},
    text: s => String(s || '').trim(),
    crypto: { randomBytes: () => Buffer.from('abcd1234', 'hex') },
  });
  return { routes, db, coach: db.coaches[0] };
}

const call = (routes, path, req = {}) => {
  const res = {};
  return routes[path]({ body: req.body || {}, url: req.url || path }, res).then(() => res);
};

test('an admin grant records its days, actor and new expiry', async () => {
  const { routes, coach } = adminSetup();
  const res = await call(routes, 'POST /api/admin/coach/subscription', {
    body: { coachId: 'c1', tier: 'pro', durationDays: 30, cycle: 'monthly' },
  });

  assert.equal(res.status, 200);
  const sub = coach.subscription;
  assert.equal(sub.tier, 'pro');
  assert.equal(sub.events.length, 1);
  const event = sub.events[0];
  assert.equal(event.type, 'grant');
  assert.equal(event.days, 30);
  assert.equal(event.by, 'مدیر کل');
  assert.equal(event.source, 'admin');
  assert.equal(event.expiresAt, sub.expiresAt);
});

test('a second grant while PRO is running stacks the days and logs a renewal', async () => {
  const runningExpiry = new Date(Date.now() + 10 * DAY).toISOString();
  const { routes, coach } = adminSetup({
    subscription: { tier: 'pro', status: 'active', cycle: 'monthly', expiresAt: runningExpiry, events: [] },
  });

  await call(routes, 'POST /api/admin/coach/subscription', {
    body: { coachId: 'c1', tier: 'pro', durationDays: 30, cycle: 'monthly' },
  });

  const sub = coach.subscription;
  assert.equal(sub.events[0].type, 'renew');
  assert.equal(new Date(sub.expiresAt) - new Date(runningExpiry), 30 * DAY, 'new days start at the old expiry');
  assert.equal(sub.periodStartedAt, runningExpiry, 'the paid period starts where the previous one ended');
});

test('revoking PRO keeps the end date in the event and clears the live expiry', async () => {
  const expiry = new Date(Date.now() + 12 * DAY).toISOString();
  const { routes, coach } = adminSetup({
    subscription: { tier: 'pro', status: 'active', cycle: 'monthly', expiresAt: expiry, events: [] },
  });

  await call(routes, 'POST /api/admin/coach/subscription', {
    body: { coachId: 'c1', tier: 'pay_per_send' },
  });

  const sub = coach.subscription;
  assert.equal(sub.tier, 'pay_per_send');
  assert.equal(sub.expiresAt, null);
  assert.equal(sub.events[0].type, 'revoke');
  assert.equal(sub.events[0].previousExpiresAt, expiry);
});

test('an admin grant with addInvoice ties the invoice to the event', async () => {
  const { routes, coach } = adminSetup();
  await call(routes, 'POST /api/admin/coach/subscription', {
    body: { coachId: 'c1', tier: 'pro', durationDays: 30, addInvoice: true },
  });

  const sub = coach.subscription;
  assert.equal(sub.invoices.length, 1);
  assert.equal(sub.events[0].invoiceId, sub.invoices[0].id);
});

test('a coach purchase logs the paid amount against the invoice', async () => {
  const { routes, coach } = coachSetup({
    admin: true,
    subscription: { tier: 'pay_per_send', status: 'free', invoices: [], events: [] },
  });

  const res = await call(routes, 'POST /api/coach/subscription/upgrade', {
    body: { coachId: 'c1', tier: 'pro', cycle: 'monthly' },
  });

  assert.equal(res.status, 200);
  const sub = coach.subscription;
  assert.equal(sub.events[0].type, 'purchase');
  assert.equal(sub.events[0].source, 'coach');
  assert.equal(sub.events[0].days, 30);
  assert.equal(sub.events[0].amount, sub.invoices[0].amount);
  assert.equal(sub.events[0].invoiceId, sub.invoices[0].id);
});

test('a coach renewal of a live plan is logged as a renewal', async () => {
  const runningExpiry = new Date(Date.now() + 5 * DAY).toISOString();
  const { routes, coach } = coachSetup({
    admin: true,
    subscription: { tier: 'pro', status: 'active', cycle: 'monthly', expiresAt: runningExpiry, invoices: [], events: [] },
  });

  await call(routes, 'POST /api/coach/subscription/upgrade', {
    body: { coachId: 'c1', tier: 'pro', cycle: 'monthly' },
  });

  assert.equal(coach.subscription.events[0].type, 'renew');
});

test('a coach revoke records the end date it removed', async () => {
  const expiry = new Date(Date.now() + 12 * DAY).toISOString();
  const { routes, coach } = coachSetup({
    subscription: { tier: 'pro', status: 'active', cycle: 'monthly', expiresAt: expiry, invoices: [], events: [] },
  });

  await call(routes, 'POST /api/coach/subscription/upgrade', {
    body: { coachId: 'c1', tier: 'pay_per_send' },
  });

  const sub = coach.subscription;
  assert.equal(sub.events[0].type, 'revoke');
  assert.equal(sub.events[0].previousExpiresAt, expiry);
  assert.equal(sub.expiresAt, null);
});

test('reading an expired PRO logs the expiry once and keeps its end date', async () => {
  const expiredAt = new Date(Date.now() - 2 * DAY).toISOString();
  const { routes, coach } = coachSetup({
    subscription: {
      tier: 'pro',
      status: 'active',
      cycle: 'monthly',
      expiresAt: expiredAt,
      events: [{ id: 'sev_old', type: 'grant', at: new Date(Date.now() - 32 * DAY).toISOString(), days: 30 }],
    },
  });

  await call(routes, 'GET /api/coach/my-subscription', { url: '/api/coach/my-subscription?coachId=c1' });

  const sub = coach.subscription;
  assert.equal(sub.tier, 'pay_per_send');
  assert.equal(sub.status, 'expired');
  assert.equal(sub.events[0].type, 'expire');
  assert.equal(sub.events[0].expiresAt, expiredAt);
  assert.equal(sub.events[1].id, 'sev_old');
});
