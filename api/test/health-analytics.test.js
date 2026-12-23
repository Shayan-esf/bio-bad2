import { test } from 'node:test';
import assert from 'node:assert/strict';
import { computeSleepAnalytics } from '../modules/health/sleep-analytics.js';
import { computeCycleAnalytics } from '../modules/health/womens-analytics.js';
import { healthAnalyticsRoutes } from '../modules/health/analytics-routes.js';

function makeRes() {
  return { status: 0, body: null };
}

function json(res, status, obj) {
  res.status = status;
  res.body = obj;
}

test('computeSleepAnalytics calculates debt, consistency, stages, and trend deterministically', () => {
  const result = computeSleepAnalytics([
    { date: '2026-12-22', durationMinutes: 480, stages: { deep: 90, rem: 110, light: 250, awake: 30 } },
    { date: '2026-12-21', durationMinutes: 450, stages: { deep: 80, rem: 100, light: 240, awake: 30 } },
    { date: '2026-12-20', durationMinutes: 390, stages: { deep: 70, rem: 90, light: 210, awake: 20 } },
    { date: '2026-12-19', durationMinutes: 420, stages: { deep: 75, rem: 95, light: 220, awake: 30 } },
  ], { targetHours: 8, days: 30 });

  assert.equal(result.hasData, true);
  assert.equal(result.daysAnalyzed, 4);
  assert.equal(result.avgDurationMinutes, 435);
  assert.equal(result.sleepDebtMinutes, 180);
  assert.equal(result.trend, 'improving');
  assert.ok(result.consistencyScore > 0 && result.consistencyScore <= 100);
  assert.ok(result.qualityScore > 0 && result.qualityScore <= 100);
});

test('computeCycleAnalytics returns phase, predictions, and symptom counts accurately', () => {
  const result = computeCycleAnalytics({
    cycleLength: 28,
    periodLength: 5,
    lastPeriodStart: '2026-12-10',
    logs: [
      { symptoms: ['fatigue', 'cramps'] },
      { symptoms: ['fatigue'] },
    ],
  }, { now: '2026-12-23T00:00:00.000Z' });

  assert.equal(result.hasData, true);
  assert.equal(result.cycleDay, 14);
  assert.equal(result.phase, 'ovulatory');
  assert.equal(result.ovulationDate, '2026-12-23');
  assert.equal(result.nextPeriodDate, '2027-01-07');
  assert.equal(result.daysUntilNextPeriod, 15);
  assert.deepEqual(result.symptomCounts, { fatigue: 2, cramps: 1 });
});

test('health analytics endpoints reject unauthenticated callers with 401', async () => {
  const routes = healthAnalyticsRoutes({ json, readSession: () => null });
  let res = makeRes();
  await routes['GET /api/health-metrics/sleep/analytics']({ url: '/api/health-metrics/sleep/analytics' }, res);
  assert.equal(res.status, 401);

  res = makeRes();
  await routes['GET /api/health-metrics/womens/analytics']({ url: '/api/health-metrics/womens/analytics' }, res);
  assert.equal(res.status, 401);
});
