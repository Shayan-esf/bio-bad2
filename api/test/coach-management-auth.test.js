import { test } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { coachSolarDeskRoutes } from '../modules/coach/management-solar-desk.js';
import { coachProfileRoutes } from '../modules/coach/management-profile.js';
import { coachChallengeRoutes } from '../modules/coach/management-challenges.js';

function makeRes() {
  return {
    status: 0,
    body: null,
    headers: {},
    writeHead(status, headers = {}) {
      this.status = status;
      this.headers = headers;
    },
    end(payload) {
      this.body = payload ? JSON.parse(payload) : null;
    },
  };
}

function json(res, status, obj) {
  res.status = status;
  res.body = obj;
}

function makeReq(url, { method = 'GET', body = {}, session = null } = {}) {
  return { url, method, _body: body, _session: session };
}

function buildFixture() {
  const db = {
    coaches: [
      { id: 'c1', userId: 'u_coach1', name: 'Coach One', phone: '09120000001' },
      { id: 'c2', userId: 'u_coach2', name: 'Coach Two', phone: '09120000002' },
    ],
    users: [
      { id: 'u_coach1', coachId: 'c1', name: 'Coach One' },
      { id: 'u_coach2', coachId: 'c2', name: 'Coach Two' },
      { id: 'u_admin', admin: true, name: 'Admin' },
    ],
    trainees: [
      { id: 't1', coachId: 'c1', name: 'Trainee 1' },
      { id: 't2', coachId: 'c2', name: 'Trainee 2' },
    ],
    coachRequests: [
      { id: 'r1', coachId: 'c1', userId: 'u1', status: 'pending' },
      { id: 'r2', coachId: 'c2', userId: 'u2', status: 'pending' },
    ],
    coachProfileRequests: [
      { id: 'cpr1', coachId: 'c1', userId: 'u_coach1', status: 'pending' },
      { id: 'cpr2', coachId: 'c2', userId: 'u_coach2', status: 'pending' },
    ],
    challenges: [
      { id: 'ch1', coachId: 'c1', creatorType: 'coach', title: 'C1' },
      { id: 'ch2', coachId: 'c2', creatorType: 'coach', title: 'C2' },
    ],
    thirtyDayChallengeSubmissions: [
      { id: 'sub1', coachId: 'c1', status: 'pending', title: 'Sub 1' },
      { id: 'sub2', coachId: 'c2', status: 'pending', title: 'Sub 2' },
    ],
  };

  const deps = {
    db,
    crypto,
    json,
    text: v => String(v ?? ''),
    readBody: async req => req._body,
    readSession: req => req._session,
    saveDb: () => {},
    readState: () => null,
    loadCheckinStore: () => ({ checkins: [] }),
    normalizeCoachGallery: v => v,
    normalizeCoachCertificates: v => v,
    atomicWrite: () => {},
    path: { join: (...args) => args.join('/') },
    EXERCISE_MEDIA_DIR: '/tmp',
  };

  const routes = {
    ...coachSolarDeskRoutes(deps),
    ...coachProfileRoutes(deps),
    ...coachChallengeRoutes(deps),
  };
  return { db, routes };
}

const PROTECTED_CASES = [
  ['GET /api/coach/my-trainees', '/api/coach/my-trainees?coachId=c1', {}],
  ['GET /api/coach/requests', '/api/coach/requests?coachId=c1', {}],
  ['POST /api/coach/requests/action', '/api/coach/requests/action', { requestId: 'r1', action: 'reject' }],
  ['POST /api/coach/profile', '/api/coach/profile', { coachId: 'c1', name: 'Hacked' }],
  ['POST /api/coach/profile-request', '/api/coach/profile-request', { coachId: 'c1', changes: { name: 'Hacked' } }],
  ['POST /api/coach/media/upload', '/api/coach/media/upload', { data: '' }],
  ['GET /api/coach/profile-request', '/api/coach/profile-request?coachId=c1', {}],
  ['GET /api/coach/subscriptions', '/api/coach/subscriptions?coachId=c1', {}],
  ['GET /api/coach/challenges', '/api/coach/challenges?coachId=c1', {}],
  ['POST /api/coach/challenges', '/api/coach/challenges', { coachId: 'c1', title: 'Spoof' }],
  ['POST /api/coach/challenges/delete', '/api/coach/challenges/delete', { id: 'ch1' }],
  ['GET /api/coach/thirty-day-challenges', '/api/coach/thirty-day-challenges?coachId=c1', {}],
  ['POST /api/coach/thirty-day-challenges/submit', '/api/coach/thirty-day-challenges/submit', { coachId: 'c1', title: 'Spoof' }],
  ['POST /api/coach/thirty-day-challenges/withdraw', '/api/coach/thirty-day-challenges/withdraw', { id: 'sub1' }],
];

test('all 14 coach management routes reject unauthenticated callers with 401', async () => {
  const { routes } = buildFixture();
  for (const [key, url, body] of PROTECTED_CASES) {
    const res = makeRes();
    await routes[key](makeReq(url, { body, session: null }), res);
    assert.equal(res.status, 401, `${key} should return 401 without session`);
  }
});

test('coach routes reject cross-coach access (IDOR) with 403', async () => {
  const { routes } = buildFixture();
  const coach2 = { id: 'u_coach2', coachId: 'c2', phone: '09120000002' };
  for (const [key, url, body] of PROTECTED_CASES) {
    if (key === 'POST /api/coach/media/upload') continue;
    const res = makeRes();
    await routes[key](makeReq(url, { body, session: coach2 }), res);
    assert.equal(res.status, 403, `${key} should return 403 for different coach`);
  }
});

test('list endpoints without coachId scope non-admins to their own coach data', async () => {
  const { routes } = buildFixture();
  const coach1 = { id: 'u_coach1', coachId: 'c1', phone: '09120000001' };

  const traineesRes = makeRes();
  await routes['GET /api/coach/my-trainees'](makeReq('/api/coach/my-trainees', { session: coach1 }), traineesRes);
  assert.equal(traineesRes.status, 200);
  assert.deepEqual(traineesRes.body.trainees.map(t => t.id), ['t1']);

  const reqsRes = makeRes();
  await routes['GET /api/coach/requests'](makeReq('/api/coach/requests', { session: coach1 }), reqsRes);
  assert.equal(reqsRes.status, 200);
  assert.deepEqual(reqsRes.body.requests.map(r => r.id), ['r1']);

  const subsRes = makeRes();
  await routes['GET /api/coach/subscriptions'](makeReq('/api/coach/subscriptions', { session: coach1 }), subsRes);
  assert.equal(subsRes.status, 200);
  assert.deepEqual(subsRes.body.subscriptions.map(s => s.id), ['r1']);

  const chRes = makeRes();
  await routes['GET /api/coach/challenges'](makeReq('/api/coach/challenges', { session: coach1 }), chRes);
  assert.equal(chRes.status, 200);
  assert.deepEqual(chRes.body.challenges.map(c => c.id), ['ch1']);

  const thirtyRes = makeRes();
  await routes['GET /api/coach/thirty-day-challenges'](makeReq('/api/coach/thirty-day-challenges', { session: coach1 }), thirtyRes);
  assert.equal(thirtyRes.status, 200);
  assert.deepEqual(thirtyRes.body.submissions.map(s => s.id), ['sub1']);
});

test('admin can access coach routes across coaches', async () => {
  const { routes } = buildFixture();
  const admin = { id: 'u_admin', admin: true };
  const res = makeRes();
  await routes['GET /api/coach/my-trainees'](makeReq('/api/coach/my-trainees', { session: admin }), res);
  assert.equal(res.status, 200);
  assert.equal(res.body.trainees.length, 2);
});
