/* Tests for Health Timeline Builder & GET /api/health-metrics/timeline */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'gym-health-timeline-test-'));
process.env.DATA_DIR = tempDir;

const { healthRoutes } = await import('../modules/health/routes.js');
const { saveHealthBatch, localDateKey } = await import('../modules/health/store.js');
const { buildHealthTimeline } = await import('../modules/health/timeline.js');

function createHarness({ user = { id: 'u_timeline_1', name: 'Athlete' }, state = null } = {}) {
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

test('GET /api/health-metrics/timeline: rejects unauthenticated user with 401', async () => {
  const harness = createHarness({ user: null });
  const res = await harness.call('GET /api/health-metrics/timeline');
  assert.equal(res.status, 401);
  assert.equal(res.body.ok, false);
});

test('buildHealthTimeline: combines sleep, workout, HR peak, SpO2, meals, and filters future events', () => {
  const today = '2026-12-17';
  const base = new Date(`${today}T00:00:00`).getTime();
  const now = base + 15 * 3600 * 1000; // 15:00

  const store = {
    lastSyncAt: base + 14 * 3600 * 1000,
    dailySummaries: {
      [today]: { date: today, steps: 8200, distanceMeters: 5900 }
    },
    sessions: {
      sleep: [
        {
          id: 'slp-1',
          end: base + 7 * 3600 * 1000 + 30 * 60000,
          durationMinutes: 465,
          deepMinutes: 110,
          sleepEfficiency: 92
        }
      ],
      exercise: []
    },
    samples: {
      heartRate: [
        { t: base + 10 * 3600 * 1000, bpm: 78 },
        { t: base + 11 * 3600 * 1000, bpm: 146 },
        { t: base + 20 * 3600 * 1000, bpm: 160 } // future event (20:00 > 15:00)
      ]
    },
    records: {
      oxygen_saturation: [{ time: base + 6 * 3600 * 1000, percentage: 98 }]
    }
  };

  const state = {
    sessions: [
      { id: 'w-1', routineName: 'بالاتنه', endedAt: base + 11 * 3600 * 1000 + 45 * 60000, durationMinutes: 45, kcal: 320 }
    ],
    calorieLogs: {
      [today]: [
        { id: 'm-1', nameFa: 'ناهار مرغ و برنج', at: base + 13 * 3600 * 1000, kcal: 620, protein: 48 }
      ]
    }
  };

  const result = buildHealthTimeline({ store, state, date: today, now, limit: 20 });
  assert.equal(result.ok, true);
  assert.equal(result.date, today);
  assert.equal(result.events.length, 6); // walk(14:00), meal(13:00), workout(11:45), hr-peak(11:00), sleep(07:30), oxygen(06:00)
  assert.equal(result.events[0].kind, 'walk');
  assert.ok(result.events.every(e => e.at <= now));
  assert.ok(result.events.some(e => e.kind === 'workout' && e.titleFa.includes('بالاتنه')));
  assert.ok(result.events.some(e => e.kind === 'calories' && e.factsFa.some(f => f.includes('۶۲۰'))));
});

test('GET /api/health-metrics/timeline: serves stored health and state events over route handler', async () => {
  const now = Date.now();
  const today = localDateKey(now);
  saveHealthBatch('u_timeline_route', {
    dailySummaries: [{ date: today, steps: 6400 }],
    sleepSessions: [{ id: 's_route_1', start: now - 8 * 3600 * 1000, end: now - 3600 * 1000, durationMinutes: 420 }]
  });

  const harness = createHarness({
    user: { id: 'u_timeline_route', name: 'Tester' },
    state: {
      sessions: [{ id: 'sess_1', routineName: 'پا', endedAt: now - 1800 * 1000, durationMinutes: 50, kcal: 410 }]
    }
  });

  const res = await harness.call('GET /api/health-metrics/timeline', `http://localhost/api/health-metrics/timeline?date=${today}`);
  assert.equal(res.status, 200);
  assert.equal(res.body.ok, true);
  assert.ok(res.body.events.length >= 2);
  assert.ok(res.body.events.some(e => e.kind === 'workout'));
  assert.ok(res.body.events.some(e => e.kind === 'sleep'));
});
