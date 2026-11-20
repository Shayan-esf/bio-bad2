/* The solar shelf is a separate public surface from the dedicated-coach sheet. These tests pin
   the three gates: the directory query, the ?solar=1 detail lookup, and the solar request the
   coach later approves. */

import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { coachingRoutes } from '../modules/coaching/routes.js';
import { createCoachPublic } from '../modules/coach/lib/public.js';

const { publicCoach } = createCoachPublic({ text: value => String(value || '') });

function setup(body = {}) {
  const db = {
    coaches: [
      { id: 'c1', name: 'مرکز آفتاب', status: 'verified', showInDedicatedSheet: false, solarEnabled: true, solarPublic: true },
      { id: 'c2', name: 'مرکز ماه', status: 'verified', showInDedicatedSheet: true, solarEnabled: true, solarPublic: false },
      { id: 'c3', name: 'مرکز ابر', status: 'suspended', showInDedicatedSheet: true, solarEnabled: true, solarPublic: true },
      { id: 'c4', name: 'سالن باد', status: 'verified', showInDedicatedSheet: true, solarEnabled: false, solarPublic: true },
    ],
    coachRequests: [
      { id: 'r1', userId: 'u1', coachId: 'c4', coachName: 'سالن باد', serviceType: 'coach', status: 'approved' },
      { id: 'r2', userId: 'u1', coachId: 'c1', coachName: 'مرکز آفتاب', serviceType: 'solar', packageId: 'steady', status: 'pending' },
    ],
    users: [{ id: 'u1', name: 'سارا', phone: '09120000000' }],
  };
  const routes = coachingRoutes({
    crypto,
    db,
    json: (res, status, payload) => { res.status = status; res.body = payload; return res; },
    publicCoach,
    readBody: async () => body,
    saveDb: () => {},
    sessionOf: () => ({ user: { id: 'u1', name: 'سارا', phone: '09120000000' } }),
    text: value => String(value || ''),
  });
  return { db, routes };
}

const get = (routes, url) => {
  const res = {};
  return routes[`GET ${url.split('?')[0]}`]({ url: `http://localhost${url}` }, res).then(() => res);
};

test('the solar directory only lists enabled and admin-published coaches', async () => {
  const { routes } = setup();
  const res = await get(routes, '/api/coaches?solar=1');
  assert.equal(res.status, 200);
  assert.deepEqual(res.body.coaches.map(c => c.id), ['c1']);
  assert.equal(res.body.coaches[0].solarPublic, true);
});

test('the ordinary coach list still uses the dedicated-sheet flag', async () => {
  const { routes } = setup();
  const res = await get(routes, '/api/coaches');
  assert.deepEqual(res.body.coaches.map(c => c.id), ['c2', 'c4']);
});

test('a solar detail lookup ignores the dedicated-sheet flag but honours publication', async () => {
  const { routes } = setup();
  const solar = {};
  await routes['GET /api/coaches/{id}']({ coachId: 'c1', url: 'http://localhost/api/coaches/c1?solar=1' }, solar);
  assert.equal(solar.status, 200);
  assert.equal(solar.body.coach.name, 'مرکز آفتاب');

  const plain = {};
  await routes['GET /api/coaches/{id}']({ coachId: 'c1', url: 'http://localhost/api/coaches/c1' }, plain);
  assert.equal(plain.status, 404);

  const unpublished = {};
  await routes['GET /api/coaches/{id}']({ coachId: 'c2', url: 'http://localhost/api/coaches/c2?solar=1' }, unpublished);
  assert.equal(unpublished.status, 404);
});

test('my-request keeps solar and coaching requests apart', async () => {
  const { routes } = setup();
  const solar = await get(routes, '/api/coaches/my-request?service=solar&userId=u1');
  assert.equal(solar.body.request.id, 'r2');

  const coach = await get(routes, '/api/coaches/my-request?userId=u1');
  assert.equal(coach.body.request.id, 'r1');
});

test('a solar package request is stored with its service type and package', async () => {
  const { db, routes } = setup({
    coachId: 'c1',
    serviceType: 'solar',
    packageId: 'pro',
    packageTitle: 'پکیج ۱۲ جلسه',
    price: 940000,
    userId: 'u1',
    userName: 'سارا',
    userPhone: '09120000000',
  });
  const res = {};
  await routes['POST /api/coaches/request']({ url: 'http://localhost/api/coaches/request', headers: {} }, res);
  assert.equal(res.status, 200);
  assert.equal(res.body.request.serviceType, 'solar');
  assert.equal(res.body.request.packageId, 'pro');
  assert.equal(db.coachRequests.at(-1).serviceType, 'solar');
});
