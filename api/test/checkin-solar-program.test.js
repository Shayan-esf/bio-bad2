/* The coach writes the solar package and prices from the coach panel; the trainee's page reads
   them from the same check-in document. What matters here is that the document keeps only a
   known package id and positive integer prices, and that a partial save never wipes what the
   coach set before. */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'gym-checkin-test-'));
process.env.DATA_DIR = tempDir;

const { saveSolarProgram, loadCheckinStore } = await import('../modules/checkin/store.js');
const { checkinRoutes } = await import('../modules/checkin/routes.js');

test('the coach package and prices are stored with the programme', () => {
  const result = saveSolarProgram('u_solar_1', {
    sessionsPerWeek: 2,
    minutesPerSession: 12,
    uvMax: 7,
    lotionSpf: 30,
    packageId: 'pro',
    prices: { starter: 450000, steady: 720000 },
    coachName: 'استاد امینی'
  });

  assert.equal(result.ok, true);
  assert.equal(result.solarProgram.packageId, 'pro');
  assert.deepEqual(result.solarProgram.prices, { starter: 450000, steady: 720000 });

  const stored = loadCheckinStore('u_solar_1').solarProgram;
  assert.equal(stored.coachName, 'استاد امینی');
  assert.equal(stored.packageId, 'pro');
  assert.equal(stored.prices.steady, 720000);
});

test('an unknown package and bad prices never reach the document', () => {
  const result = saveSolarProgram('u_solar_2', {
    packageId: 'platinum',
    prices: { starter: -5, steady: 'abc', pro: 300000, extra: 99000 }
  });

  assert.equal(result.solarProgram.packageId, '');
  assert.deepEqual(result.solarProgram.prices, { pro: 300000 });
});

test('a save without package fields keeps the previous coach assignment', () => {
  saveSolarProgram('u_solar_3', { packageId: 'starter', prices: { starter: 400000 } });
  const result = saveSolarProgram('u_solar_3', { sessionsPerWeek: 1, minutesPerSession: 8 });

  assert.equal(result.solarProgram.sessionsPerWeek, 1);
  assert.equal(result.solarProgram.packageId, 'starter');
  assert.deepEqual(result.solarProgram.prices, { starter: 400000 });
});

test('the solar-programme route forwards the package prices and stamps the coach', async () => {
  const routes = checkinRoutes({
    db: {
      coaches: [{ id: 'coach_1', userId: 'coach_1' }],
      trainees: [{ id: 'u_solar_4', coachId: 'coach_1' }],
    },
    json: (res, status, body) => {
      res.status = status;
      res.body = body;
      return res;
    },
    readBody: async req => req.body || {},
    readSession: () => ({ id: 'coach_1', name: 'مربی رسمی', role: 'coach' })
  });

  const res = {};
  await routes['POST /api/checkins/solar-program'](
    {
      url: 'http://localhost/api/checkins/solar-program',
      body: {
        targetUserId: 'u_solar_4',
        packageId: 'steady',
        prices: { steady: 640000 },
        sessionsPerWeek: 2,
        minutesPerSession: 10,
        uvMax: 5,
        lotionSpf: 30
      }
    },
    res
  );

  assert.equal(res.status, 200);
  assert.equal(res.body.solarProgram.coachName, 'مربی رسمی');
  assert.equal(res.body.solarProgram.packageId, 'steady');
  assert.equal(res.body.solarProgram.prices.steady, 640000);
  assert.equal(res.body.solarProgram.sessionsPerWeek, 2);
});
