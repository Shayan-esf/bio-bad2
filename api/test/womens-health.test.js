/* End-to-end tests for Women's Health & Cycle Telemetry Routes and Store */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'gym-womens-test-'));
process.env.DATA_DIR = tempDir;

const { healthRoutes } = await import('../modules/health/routes.js');

function createHarness({ user = { id: 'u_womens_test', name: 'Sara' } } = {}) {
  let currentUser = user;
  const routes = healthRoutes({
    json: (res, status, body) => {
      res.status = status;
      res.body = body;
      return res;
    },
    readBody: async req => req.body || {},
    readSession: () => currentUser
  });

  const call = async (routeKey, { body = {}, url = `http://localhost${routeKey.split(' ')[1]}` } = {}) => {
    const req = { body, url };
    const res = {};
    await routes[routeKey](req, res);
    return res;
  };

  return { call, setUser: u => { currentUser = u; } };
}

test('womens health routes require authentication', async () => {
  const { call } = createHarness({ user: null });
  const res = await call('GET /api/health-metrics/womens');
  assert.equal(res.status, 401);
  assert.equal(res.body.ok, false);
});

test('GET /api/health-metrics/womens returns aligned default doc', async () => {
  const { call } = createHarness();
  const res = await call('GET /api/health-metrics/womens');
  assert.equal(res.status, 200);
  assert.equal(res.body.ok, true);
  assert.equal(res.body.data.cycle.cycleLength, 28);
  assert.equal(res.body.data.modulesConfig.cycle_protocol, true);
  assert.equal(res.body.data.modulesConfig.pregnancy_brief, true);
  assert.deepEqual(res.body.data.logs, []);
  assert.deepEqual(res.body.data.companions, []);
  assert.deepEqual(res.body.data.friends, []);
});

test('POST /api/health-metrics/womens patches cycle, todayLog, relief, prep, and clamps invalid ranges', async () => {
  const { call } = createHarness();
  const res = await call('POST /api/health-metrics/womens', {
    body: {
      cycle: { mode: 'conceive', cycleLength: 99, periodLength: 1, day: 50 },
      todayLog: { flow: 'light', load: 'hard', relief: ['warm_compress'], prep: { painkiller: true, iron: true }, pmsIntensity: 3 },
      protection: { method: 'pill' },
      conception: { attemptDays: [12, 14] }
    }
  });
  assert.equal(res.status, 200);
  assert.equal(res.body.data.cycle.mode, 'conceive');
  assert.equal(res.body.data.cycle.cycleLength, 45);
  assert.equal(res.body.data.cycle.periodLength, 2);
  assert.equal(res.body.data.cycle.day, 45);
  assert.equal(res.body.data.todayLog.flow, 'light');
  assert.equal(res.body.data.todayLog.load, 'hard');
  assert.deepEqual(res.body.data.todayLog.relief, ['warm_compress']);
  assert.deepEqual(res.body.data.todayLog.prep, { painkiller: true, iron: true });
  assert.equal(res.body.data.todayLog.pmsIntensity, 3);
  assert.equal(res.body.data.protection.method, 'pill');
  assert.deepEqual(res.body.data.conception.attemptDays, [12, 14]);
});

test('POST and DELETE /api/health-metrics/womens/log preserves note & notes and deletes cleanly', async () => {
  const { call } = createHarness();
  const saveRes = await call('POST /api/health-metrics/womens/log', {
    body: {
      id: 'log_day_9',
      day: 9,
      date: '۱۸ مرداد',
      answers: { physical: ['cramps'], mood: ['calm'] },
      note: 'امروز انرژی خوبی داشتم'
    }
  });
  assert.equal(saveRes.status, 200);
  const saved = saveRes.body.data.logs.find(l => l.id === 'log_day_9');
  assert.ok(saved);
  assert.equal(saved.note, 'امروز انرژی خوبی داشتم');
  assert.equal(saved.notes, 'امروز انرژی خوبی داشتم');

  const delRes = await call('DELETE /api/health-metrics/womens/log', {
    url: 'http://localhost/api/health-metrics/womens/log?id=log_day_9'
  });
  assert.equal(delRes.status, 200);
  assert.equal(delRes.body.data.logs.find(l => l.id === 'log_day_9'), undefined);
});

test('POST /api/health-metrics/womens/companions supports newCompanion and full companions array replacement', async () => {
  const { call } = createHarness();
  await call('POST /api/health-metrics/womens/companions', {
    body: {
      newCompanion: { id: 'comp_a', name: 'سارا', relation: 'دوست', scopes: ['phase', 'prediction'] }
    }
  });
  const inviteRes = await call('POST /api/health-metrics/womens/companions', {
    body: {
      newCompanion: { id: 'comp_new', name: 'نیلوفر', relation: 'دوست', scopes: ['phase', 'prediction'] }
    }
  });
  assert.equal(inviteRes.status, 200);
  const invited = inviteRes.body.data.companions.find(c => c.id === 'comp_new');
  assert.ok(invited);
  assert.equal(invited.pending, true);
  assert.equal(invited.status, 'pending');

  // Toggle scope and remove via companions array (as frontend sends)
  const filtered = inviteRes.body.data.companions
    .filter(c => c.id !== 'comp_new')
    .map(c => (c.id === 'comp_a' ? { ...c, scopes: ['phase'] } : c));
  const updateRes = await call('POST /api/health-metrics/womens/companions', {
    body: { companions: filtered }
  });
  assert.equal(updateRes.status, 200);
  assert.equal(updateRes.body.data.companions.find(c => c.id === 'comp_new'), undefined);
  assert.deepEqual(updateRes.body.data.companions.find(c => c.id === 'comp_a').scopes, ['phase']);
});

test('start-period, nudge, and reset endpoints persist properly', async () => {
  const { call } = createHarness();
  const startRes = await call('POST /api/health-metrics/womens/start-period');
  assert.equal(startRes.status, 200);
  assert.equal(startRes.body.data.cycle.day, 1);
  assert.equal(startRes.body.data.todayLog.flow, 'medium');

  const nudgeRes = await call('POST /api/health-metrics/womens/nudge', {
    body: { to: 'سارا', message: 'امروز کمی استراحت نیاز دارم' }
  });
  assert.equal(nudgeRes.status, 200);
  assert.equal(nudgeRes.body.data.nudges.at(-1).to, 'سارا');

  const resetRes = await call('POST /api/health-metrics/womens/reset');
  assert.equal(resetRes.status, 200);
  assert.equal(resetRes.body.data.cycle.day, 2);
  assert.equal(resetRes.body.data.nudges.length, 0);
});

test.after(() => {
  fs.rmSync(tempDir, { recursive: true, force: true });
});
