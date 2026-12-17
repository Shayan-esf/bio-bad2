/* Tests for Deterministic Health Status Brief Engine & GET /api/health-metrics/brief */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'gym-health-brief-test-'));
process.env.DATA_DIR = tempDir;

const { healthRoutes } = await import('../modules/health/routes.js');
const { saveHealthBatch, localDateKey } = await import('../modules/health/store.js');
const { buildHealthStatusBrief } = await import('../modules/health/brief.js');

function createHarness({ user = { id: 'u_brief_1', name: 'Athlete' }, state = null } = {}) {
  const routes = healthRoutes({
    json: (res, status, body) => {
      res.status = status;
      res.body = body;
      return res;
    },
    readBody: async req => req.body || {},
    readSession: () => user,
    readState: () => state
  });

  const call = async (routeKey, url = `http://localhost${routeKey.split(' ')[1]}`) => {
    const req = { body: {}, url };
    const res = {};
    await routes[routeKey](req, res);
    return res;
  };

  return { call };
}

test('GET /api/health-metrics/brief: rejects unauthenticated user with 401', async () => {
  const harness = createHarness({ user: null });
  const res = await harness.call('GET /api/health-metrics/brief');
  assert.equal(res.status, 401);
  assert.equal(res.body.ok, false);
});

test('buildHealthStatusBrief: returns no_data when store is empty', () => {
  const res = buildHealthStatusBrief({ store: null, state: null, date: '2026-12-17', period: 'daily' });
  assert.equal(res.ok, true);
  assert.equal(res.stateKey, 'no_data');
  assert.equal(res.tone, 'neutral');
  assert.equal(res.chips.length, 0);
});

test('buildHealthStatusBrief: classifies optimal, recovery_needed, and attention states deterministically', () => {
  const date = '2026-12-17';

  const optimal = buildHealthStatusBrief({
    store: {
      lastSyncAt: Date.now(),
      dailySummaries: {
        [date]: { date, sleepMinutes: 465, sleepScore: 88, steps: 9200, hrvRmssd: 68 }
      }
    },
    date,
    period: 'daily'
  });
  assert.equal(optimal.stateKey, 'optimal');
  assert.equal(optimal.tone, 'good');
  assert.equal(optimal.chips.length, 3);

  const recoveryNeeded = buildHealthStatusBrief({
    store: {
      dailySummaries: {
        [date]: { date, sleepMinutes: 375, sleepScore: 62, hrvRmssd: 42 }
      }
    },
    state: { healthBaselines: { hrv: 60 } },
    date,
    period: 'daily'
  });
  assert.equal(recoveryNeeded.stateKey, 'recovery_needed');
  assert.equal(recoveryNeeded.tone, 'warning');

  const attention = buildHealthStatusBrief({
    store: {
      dailySummaries: {
        [date]: { date, sleepMinutes: 430, oxygenSaturation: 92 }
      }
    },
    date,
    period: 'daily'
  });
  assert.equal(attention.stateKey, 'attention');
  assert.equal(attention.tone, 'alert');
});

test('GET /api/health-metrics/brief: serves weekly average brief from stored summaries', async () => {
  const today = localDateKey(Date.now());
  saveHealthBatch('u_brief_route', {
    dailySummaries: [
      { date: today, sleepMinutes: 450, sleepScore: 85, steps: 10500, restingHeartRate: 56 }
    ]
  });

  const harness = createHarness({ user: { id: 'u_brief_route', name: 'Tester' } });
  const res = await harness.call('GET /api/health-metrics/brief', `http://localhost/api/health-metrics/brief?date=${today}&period=weekly`);
  assert.equal(res.status, 200);
  assert.equal(res.body.ok, true);
  assert.equal(res.body.period, 'weekly');
  assert.equal(res.body.stateKey, 'optimal');
  assert.ok(res.body.chips.some(c => c.id === 'sleep'));
  assert.ok(res.body.chips.some(c => c.id === 'steps'));
});
