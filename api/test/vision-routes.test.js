/* Integration tests for Vision routes, telemetry persistence, and analytics */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'gym-vision-test-'));
process.env.DATA_DIR = tempDir;

const { visionRoutes } = await import('../modules/vision/routes.js');
const { computeSetAnalytics, aggregateWorkoutVisionSummary } = await import('../modules/vision/analytics.js');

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

test('GET /api/vision/rules/:rulesId: returns movement rule with patternSignature', async () => {
  const harness = createHarness();
  const res = await harness.call('GET /api/vision/rules/{rulesId}', {
    url: 'http://localhost/api/vision/rules/squat'
  });
  assert.equal(res.status, 200);
  assert.equal(res.body.ok, true);
  assert.equal(res.body.rule.id, 'squat');
  assert.ok(res.body.rule.patternSignature);
  assert.deepEqual(res.body.rule.patternSignature.primaryJoints, ['knee', 'hip']);
  assert.deepEqual(res.body.rule.patternSignature.forbiddenDominantJoints, ['elbow', 'shoulder']);
});

test('POST /api/vision/session lifecycle: start-set -> rep-result -> end-set -> analytics/set', async () => {
  const harness = createHarness();

  // 1. Start set
  const startRes = await harness.call('POST /api/vision/session/start-set', {
    body: {
      workoutSessionId: 'ws_flow_1',
      setIndex: 1,
      plannedExercise: {
        exerciseId: 'squat',
        nameFa: 'اسکات پا',
        rulesId: 'squat',
        targetReps: 5,
      },
      targetReps: 5,
      weight: 80,
      unit: 'kg',
    }
  });
  assert.equal(startRes.status, 201);
  assert.equal(startRes.body.ok, true);
  assert.ok(startRes.body.sessionToken);
  const token = startRes.body.sessionToken;

  // 2. Record rep 1 (VALID)
  const rep1Res = await harness.call('POST /api/vision/session/rep-result', {
    body: {
      sessionToken: token,
      repIndex: 1,
      status: 'VALID',
      formScore: 95,
      romPct: 100,
      errors: [],
      patternMatchScore: 0.98,
    }
  });
  assert.equal(rep1Res.status, 200);
  assert.equal(rep1Res.body.ok, true);
  assert.equal(rep1Res.body.status, 'VALID');

  // 3. Record rep 2 (PARTIAL)
  const rep2Res = await harness.call('POST /api/vision/session/rep-result', {
    body: {
      sessionToken: token,
      repIndex: 2,
      status: 'PARTIAL',
      formScore: 68,
      romPct: 70,
      errors: ['kneeValgus'],
      patternMatchScore: 0.92,
    }
  });
  assert.equal(rep2Res.status, 200);
  assert.equal(rep2Res.body.ok, true);
  assert.equal(rep2Res.body.status, 'PARTIAL');

  // 4. End set
  const endRes = await harness.call('POST /api/vision/session/end-set', {
    body: {
      sessionToken: token,
      completedReps: 2,
      validReps: 1,
      partialReps: 1,
      formScore: 82,
      averageRomPct: 85,
    }
  });
  assert.equal(endRes.status, 200);
  assert.equal(endRes.body.ok, true);
  assert.equal(endRes.body.validReps, 1);
  assert.equal(endRes.body.partialReps, 1);
  assert.equal(endRes.body.qualityScore, 82);
  const logId = endRes.body.entry.id;

  // 5. Fetch set analytics by log ID
  const analyticsRes = await harness.call('GET /api/vision/analytics/set/{sessionId}', {
    url: `http://localhost/api/vision/analytics/set/${logId}`
  });
  assert.equal(analyticsRes.status, 200);
  assert.equal(analyticsRes.body.ok, true);
  assert.equal(analyticsRes.body.setLog.id, logId);
  assert.equal(analyticsRes.body.setLog.validReps, 1);
  assert.equal(analyticsRes.body.setLog.partialReps, 1);
});
