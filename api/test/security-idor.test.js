/* Security regression tests for IDOR, unauthorized cross-user access, and mass assignment. */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { tempData } from './helpers.mjs';

tempData();

const { checkinRoutes } = await import('../modules/checkin/routes.js');
const { dietRoutes } = await import('../modules/diet/routes.js');
const { visionRoutes } = await import('../modules/vision/routes.js');
const { challengeRoutes } = await import('../modules/challenges/routes.js');

const json = (res, status, body) => { res.status = status; res.body = body; return res; };
const readBody = async req => req.body || {};

test('assistant provider-client ships no hardcoded fallback API keys', () => {
  const src = fs.readFileSync(new URL('../modules/assistant/provider-client.js', import.meta.url), 'utf8');
  assert.doesNotMatch(src, /sk-[a-zA-Z0-9_-]{12,}/);
  assert.doesNotMatch(src, /sk_[a-zA-Z0-9_-]{12,}/);
  assert.doesNotMatch(src, /thk_live_[a-zA-Z0-9_-]{12,}/);
});

test('checkin routes block cross-user read/write and non-coach mutations', async () => {
  const routes = checkinRoutes({
    json,
    readBody,
    readSession: () => ({ id: 'u_alice', name: 'Alice', role: 'user', admin: false }),
  });

  const resRead = {};
  await routes['GET /api/checkins']({ url: 'http://localhost/api/checkins?traineeId=u_bob' }, resRead);
  assert.equal(resRead.status, 403);

  const resPost = {};
  await routes['POST /api/checkins']({ url: 'http://localhost/api/checkins', body: { targetUserId: 'u_bob' } }, resPost);
  assert.equal(resPost.status, 403);

  const resReview = {};
  await routes['POST /api/checkins/review']({
    url: 'http://localhost/api/checkins/review',
    body: { targetUserId: 'u_bob', checkinId: 'chk_1', comment: 'fake' },
  }, resReview);
  assert.equal(resReview.status, 403);

  const resDirective = {};
  await routes['POST /api/checkins/directive']({
    url: 'http://localhost/api/checkins/directive',
    body: { targetUserId: 'u_bob', message: 'fake' },
  }, resDirective);
  assert.equal(resDirective.status, 403);

  const resSolar = {};
  await routes['POST /api/checkins/solar-program']({
    url: 'http://localhost/api/checkins/solar-program',
    body: { targetUserId: 'u_bob', sessionsPerWeek: 3 },
  }, resSolar);
  assert.equal(resSolar.status, 403);
});

test('diet POST blocks writing another user plan unless coach or admin', async () => {
  const routes = dietRoutes({
    json,
    readBody,
    readSession: () => ({ id: 'u_alice', name: 'Alice', role: 'user', admin: false }),
  });

  const res = {};
  await routes['POST /api/diet/plan']({
    url: 'http://localhost/api/diet/plan',
    body: { targetUserId: 'u_bob', plans: [{ id: 'p_evil' }] },
  }, res);
  assert.equal(res.status, 403);
});

test('vision analytics blocks guest and non-coach cross-user reads', async () => {
  const guestRoutes = visionRoutes({ json, readBody, readSession: () => null });
  const resGuest = { setHeader: () => {} };
  await guestRoutes['GET /api/vision/analytics']({
    url: 'http://localhost/api/vision/analytics?userId=u_bob',
  }, resGuest);
  assert.equal(resGuest.status, 401);

  const userRoutes = visionRoutes({
    json,
    readBody,
    readSession: () => ({ id: 'u_alice', role: 'user', admin: false }),
  });
  const resUser = { setHeader: () => {} };
  await userRoutes['GET /api/vision/analytics']({
    url: 'http://localhost/api/vision/analytics?userId=u_bob',
  }, resUser);
  assert.equal(resUser.status, 403);
});

test('challenge mutations require auth and ignore spoofed body.userId', async () => {
  const db = { challenges: [{ id: 'ch_1', targetValue: 10, participants: [] }] };
  let saved = 0;
  const anonRoutes = challengeRoutes({
    db,
    json,
    readBody,
    saveDb: () => { saved++; },
    sessionOf: () => null,
    text: s => String(s || ''),
  });

  for (const key of ['POST /api/challenges/join', 'POST /api/challenges/leave', 'POST /api/challenges/log']) {
    const res = {};
    await anonRoutes[key]({ body: { challengeId: 'ch_1', userId: 'u_victim' } }, res);
    assert.equal(res.status, 401);
  }
  assert.equal(saved, 0);

  const authedRoutes = challengeRoutes({
    db,
    json,
    readBody,
    saveDb: () => { saved++; },
    sessionOf: () => ({ user: { id: 'u_real', name: 'Real' } }),
    text: s => String(s || ''),
  });
  const resJoin = {};
  await authedRoutes['POST /api/challenges/join']({
    body: { challengeId: 'ch_1', userId: 'u_victim' },
  }, resJoin);
  assert.equal(resJoin.status, 200);
  assert.equal(resJoin.body.participant.userId, 'u_real');
});

test('horizontal coach IDOR: coach cannot access or mutate unassigned athletes in vision, checkin, or diet', async () => {
  const db = {
    coaches: [
      { id: 'c_1', userId: 'u_coach_1' },
      { id: 'c_2', userId: 'u_coach_2' },
    ],
    trainees: [
      { id: 'u_alice', coachId: 'c_1' },
      { id: 'u_bob', coachId: 'c_2' },
    ],
    coachRequests: [],
  };
  const coach1Session = () => ({ id: 'u_coach_1', name: 'Coach 1', role: 'coach', isCoach: true, coachId: 'c_1', admin: false });

  // 1. Vision analytics: Coach 1 blocked on u_bob (403), allowed on u_alice (200)
  const vRoutes = visionRoutes({ db, json, readBody, readSession: coach1Session });
  const vResBob = { setHeader: () => {} };
  await vRoutes['GET /api/vision/analytics']({ url: 'http://localhost/api/vision/analytics?userId=u_bob' }, vResBob);
  assert.equal(vResBob.status, 403);

  const vResAlice = { setHeader: () => {} };
  await vRoutes['GET /api/vision/analytics']({ url: 'http://localhost/api/vision/analytics?userId=u_alice' }, vResAlice);
  assert.equal(vResAlice.status, 200);

  // 2. Checkin routes: Coach 1 blocked on u_bob across read & coach mutations
  const cRoutes = checkinRoutes({ db, json, readBody, readSession: coach1Session });
  const cGetBob = {};
  await cRoutes['GET /api/checkins']({ url: 'http://localhost/api/checkins?traineeId=u_bob' }, cGetBob);
  assert.equal(cGetBob.status, 403);

  const cRevBob = {};
  await cRoutes['POST /api/checkins/review']({ url: 'http://localhost/api/checkins/review', body: { targetUserId: 'u_bob', checkinId: 'chk_1', comment: 'idor' } }, cRevBob);
  assert.equal(cRevBob.status, 403);

  const cDirBob = {};
  await cRoutes['POST /api/checkins/directive']({ url: 'http://localhost/api/checkins/directive', body: { targetUserId: 'u_bob', message: 'idor' } }, cDirBob);
  assert.equal(cDirBob.status, 403);

  const cSolBob = {};
  await cRoutes['POST /api/checkins/solar-program']({ url: 'http://localhost/api/checkins/solar-program', body: { targetUserId: 'u_bob', sessionsPerWeek: 2 } }, cSolBob);
  assert.equal(cSolBob.status, 403);

  const cGetAlice = {};
  await cRoutes['GET /api/checkins']({ url: 'http://localhost/api/checkins?traineeId=u_alice' }, cGetAlice);
  assert.equal(cGetAlice.status, 200);

  // 3. Diet plan: Coach 1 blocked on u_bob (403), allowed on u_alice (200)
  const dRoutes = dietRoutes({ db, json, readBody, readSession: coach1Session });
  const dBob = {};
  await dRoutes['POST /api/diet/plan']({ url: 'http://localhost/api/diet/plan', body: { targetUserId: 'u_bob', plans: [{ id: 'p_evil' }] } }, dBob);
  assert.equal(dBob.status, 403);
});

test('vision session endpoints require auth, use cryptographic tokens, and block cross-user session hijacking', async () => {
  const anon = visionRoutes({ db: {}, json, readBody, readSession: () => null });
  for (const key of [
    'POST /api/vision/session-log',
    'POST /api/vision/session/start-set',
    'POST /api/vision/session/rep-result',
    'POST /api/vision/session/end-set',
  ]) {
    const res = {};
    await anon[key]({ url: 'http://localhost/api/vision', body: { exerciseId: 'squat', sessionToken: 'vses_fake' } }, res);
    assert.equal(res.status, 401, `${key} must reject unauthenticated callers`);
  }

  let currentUser = { id: 'u_owner', role: 'user', admin: false };
  const routes = visionRoutes({ db: {}, json, readBody, readSession: () => currentUser });

  const startRes = {};
  await routes['POST /api/vision/session/start-set']({ url: 'http://localhost', body: { exerciseId: 'squat' } }, startRes);
  assert.equal(startRes.status, 201);
  const token = startRes.body.sessionToken;
  assert.match(token, /^vses_[a-f0-9]{32}$/);

  // Another user trying to inject a rep or end u_owner's session is blocked with 403
  currentUser = { id: 'u_attacker', role: 'user', admin: false };
  const repRes = {};
  await routes['POST /api/vision/session/rep-result']({ url: 'http://localhost', body: { sessionToken: token, formScore: 10 } }, repRes);
  assert.equal(repRes.status, 403);

  const endRes = {};
  await routes['POST /api/vision/session/end-set']({ url: 'http://localhost', body: { sessionToken: token } }, endRes);
  assert.equal(endRes.status, 403);
});
