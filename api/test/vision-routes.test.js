/* Integration tests for Vision routes, telemetry persistence, and analytics */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'gym-vision-test-'));
process.env.DATA_DIR = tempDir;

const { visionRoutes } = await import('../vision/routes.js');
const { computeSetAnalytics, aggregateWorkoutVisionSummary } = await import('../vision/analytics.js');

function createHarness({ user = { id: 'u_vision_user', name: 'Athlete', admin: false } } = {}) {
  let currentUser = user;
  const helpers = {
    json: (res, status, body) => {
      res.status = status;
      res.body = body;
      return res;
    },
    readBody: async req => req.body || {},
    readSession: () => currentUser,
    requireAdmin: () => (currentUser?.admin ? currentUser : null),
  };
  const routes = visionRoutes(helpers);

  const call = async (routeKey, { body = {}, url = `http://localhost${routeKey.split(' ')[1]}` } = {}) => {
    const req = { body, url };
    const res = { setHeader: () => {} };
    await routes[routeKey](req, res);
    return res;
  };

  return {
    routes,
    call,
    setUser: u => { currentUser = u; }
  };
}

test('GET /api/vision/rules: returns biomechanical movement rules catalog', async () => {
  const harness = createHarness();
  const res = await harness.call('GET /api/vision/rules');
  assert.equal(res.status, 200);
  assert.equal(res.body.ok, true);
  assert.ok(res.body.rules.squat);
  assert.ok(res.body.rules.bench_press);
});

test('GET /api/vision/rules/query: returns specific rule by query params', async () => {
  const harness = createHarness();
  const res = await harness.call('GET /api/vision/rules/query', {
    url: 'http://localhost/api/vision/rules/query?id=0043&name=barbell+squat'
  });
  assert.equal(res.status, 200);
  assert.equal(res.body.ok, true);
  assert.equal(res.body.rule.id, 'squat');
});

test('POST /api/vision/rules: rejects non-admin users with 403', async () => {
  const harness = createHarness({ user: { id: 'u_regular', admin: false } });
  const res = await harness.call('POST /api/vision/rules', { body: { rules: {} } });
  assert.equal(res.status, 403);
  assert.equal(res.body.ok, false);
});

test('POST /api/vision/session-log: computes analytics and persists set telemetry', async () => {
  const harness = createHarness();
  const sampleReps = [
    { repNumber: 1, romPct: 100, minAngle: 82, maxAngle: 165, eccentricSec: 2.0, concentricSec: 1.0, faults: [], isFullRom: true },
    { repNumber: 2, romPct: 100, minAngle: 80, maxAngle: 164, eccentricSec: 2.1, concentricSec: 1.1, faults: [], isFullRom: true },
    { repNumber: 3, romPct: 75, minAngle: 110, maxAngle: 165, eccentricSec: 1.8, concentricSec: 1.2, faults: ['knee_valgus'], isFullRom: false },
  ];

  const res = await harness.call('POST /api/vision/session-log', {
    body: {
      workoutId: 'w_test_100',
      exerciseId: 'squat',
      exerciseName: 'اسکات پا',
      setIndex: 0,
      targetReps: 3,
      reps: sampleReps,
    }
  });

  assert.equal(res.status, 201);
  assert.equal(res.body.ok, true);
  assert.ok(res.body.entry.id);
  assert.equal(res.body.entry.completedReps, 3);
  assert.ok(res.body.entry.formScore > 0 && res.body.entry.formScore <= 100);
  assert.equal(res.body.entry.faultCount, 1);
});

test('GET /api/vision/analytics: retrieves aggregates and Persian feedback', async () => {
  const harness = createHarness();
  const res = await harness.call('GET /api/vision/analytics', {
    url: 'http://localhost/api/vision/analytics?workoutId=w_test_100'
  });

  assert.equal(res.status, 200);
  assert.equal(res.body.ok, true);
  assert.equal(res.body.workoutId, 'w_test_100');
  assert.equal(res.body.totalEntries, 1);
  assert.ok(res.body.summary.totalRepsTracked >= 3);
  assert.ok(typeof res.body.coachingFeedback === 'string');
  assert.ok(res.body.coachingFeedback.length > 10);
});

test('POST /api/vision/ai-feedback: generates coaching synthesis from logs', async () => {
  const harness = createHarness();
  const res = await harness.call('POST /api/vision/ai-feedback', {
    body: {
      logs: [
        {
          completedReps: 5,
          formScore: 92,
          averageRomPct: 96,
          faultsDetected: [{ faultId: 'elbow_flaring', count: 1 }],
          fatigueDetected: false,
        }
      ]
    }
  });

  assert.equal(res.status, 200);
  assert.equal(res.body.ok, true);
  assert.ok(res.body.feedback.includes('تکنیک'));
});
