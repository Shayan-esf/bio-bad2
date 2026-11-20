/* The solar suite: working settings, the week schedule feed, device blocks, recurring series,
   the business metrics and the package-sale ledger that tops up a trainee's sessions. */

import test from 'node:test';
import assert from 'node:assert/strict';

const { coachManagementRoutes } = await import('../modules/coach/management.js');

function setup({ session = { id: 'u_coach', coachId: 'c1' }, solarEnabled = true, stateByUid = {} } = {}) {
  const db = {
    coaches: [{ id: 'c1', name: 'استاد امینی', userId: 'u_coach', phone: '0912', solarEnabled }],
    trainees: [
      { id: 't1', coachId: 'c1', name: 'سهراب', initials: 'سم', membershipTier: 'private', sessionQuota: { totalPackageSessions: 12, completedSessions: 5, remainingSessions: 7 } },
      { id: 't2', coachId: 'c1', name: 'نگار', initials: 'ن', membershipTier: 'semi_private', sessionQuota: { totalPackageSessions: 10, completedSessions: 2, remainingSessions: 8 } },
    ],
    solarAppointments: []
  };

  const routes = coachManagementRoutes({
    db,
    json: (res, status, body) => { res.status = status; res.body = body; return res; },
    readSession: () => session,
    readBody: req => Promise.resolve(req.body || {}),
    readState: uid => stateByUid[uid] || null,
    atomicWrite: (filePath, data) => { stateByUid[filePath] = JSON.parse(data); },
    stateFile: uid => uid,
    saveDb: () => {},
    text: s => String(s || '').trim(),
    crypto: { randomBytes: () => Buffer.from('abcd1234', 'hex') },
  });

  return { routes, db, stateByUid };
}

const post = (routes, path, body) => {
  const res = {};
  return routes[path]({ body }, res).then(() => res);
};

const get = (routes, url) => {
  const res = {};
  return routes[`GET ${url.split('?')[0]}`]({ url: `http://localhost${url}` }, res).then(() => res);
};

test('POST settings normalizes hours, slot size and closing days', async () => {
  const { routes, db } = setup();
  const res = await post(routes, 'POST /api/coach/solar/settings', {
    coachId: 'c1', openHour: 8, closeHour: 20, slotMinutes: 30, closedWeekdays: [5, 5, 9, 'x'],
  });
  assert.equal(res.status, 200);
  assert.deepEqual(db.solarSettings, { openHour: 8, closeHour: 20, slotMinutes: 30, closedWeekdays: [5] });
});

test('the schedule feed returns a week of day summaries and reflects a booking', async () => {
  const { routes } = setup();
  await post(routes, 'POST /api/coach/solar/book-appointment', {
    coachId: 'c1', traineeId: 't1', date: '2026-12-05', startTime: '10:00', durationMinutes: 20, deviceId: 'device_stand_1',
  });
  const res = await get(routes, '/api/coach/solar/schedule?coachId=c1&from=2026-12-05&to=2026-12-11');
  assert.equal(res.status, 200);
  assert.equal(res.body.days.length, 7);
  assert.equal(res.body.devices.length, 2);
  assert.equal(res.body.settings.openHour, 9);
  const day = res.body.days.find(d => d.date === '2026-12-05');
  assert.equal(day.booked, 1);
  assert.equal(day.total, 1);
  assert.ok(day.occupancyPct > 0);
});

test('a device block clashes with a booking and can be lifted', async () => {
  const { routes } = setup();
  const block = await post(routes, 'POST /api/coach/solar/block', {
    coachId: 'c1', date: '2026-12-05', deviceId: 'device_stand_1', startTime: '14:00', durationMinutes: 60, reason: 'سرویس',
  });
  assert.equal(block.status, 201);
  assert.equal(block.body.block.endTime, '15:00');

  const clash = await post(routes, 'POST /api/coach/solar/book-appointment', {
    coachId: 'c1', traineeId: 't1', date: '2026-12-05', startTime: '14:30', durationMinutes: 12, deviceId: 'device_stand_1',
  });
  assert.equal(clash.status, 409);
  assert.match(clash.body.error, /تعطیلی/);

  const removed = await post(routes, 'POST /api/coach/solar/remove-block', { coachId: 'c1', blockId: block.body.block.id });
  assert.equal(removed.status, 200);
  assert.equal(removed.body.removed, true);

  const ok = await post(routes, 'POST /api/coach/solar/book-appointment', {
    coachId: 'c1', traineeId: 't1', date: '2026-12-05', startTime: '14:30', durationMinutes: 12, deviceId: 'device_stand_1',
  });
  assert.equal(ok.status, 201);
});

test('a recurring series books each week and skips a clashing date', async () => {
  const { routes, db } = setup();
  await post(routes, 'POST /api/coach/solar/block', {
    coachId: 'c1', date: '2026-12-12', deviceId: 'device_stand_1', startTime: '10:00', durationMinutes: 30,
  });
  const res = await post(routes, 'POST /api/coach/solar/book-series', {
    coachId: 'c1', traineeId: 't1', startDate: '2026-12-05', startTime: '10:00', durationMinutes: 12, deviceId: 'device_stand_1', weeks: 4,
  });
  assert.equal(res.status, 201);
  assert.equal(res.body.requested, 4);
  assert.equal(res.body.created.length, 3);
  assert.equal(res.body.skipped.length, 1);
  assert.equal(res.body.skipped[0].date, '2026-12-12');
  assert.deepEqual(res.body.created.map(a => a.date), ['2026-12-05', '2026-12-19', '2026-12-26']);
  assert.equal(db.solarAppointments.length, 3);
});

test('selling a package records the sale and tops up the trainee quota', async () => {
  const { routes, db } = setup();
  const res = await post(routes, 'POST /api/coach/solar/sell-package', {
    coachId: 'c1', traineeId: 't1', packageId: 'pro', price: 800000, discountPct: 15, method: 'card',
  });
  assert.equal(res.status, 201);
  assert.equal(res.body.sale.packageLabel, 'پکیج ۱۲ جلسه');
  assert.equal(res.body.sale.price, 800000);
  assert.equal(db.solarSales.length, 1);

  const trainee = db.trainees.find(t => t.id === 't1');
  assert.equal(trainee.sessionQuota.totalPackageSessions, 24);
  assert.equal(trainee.sessionQuota.remainingSessions, 19);
});

test('business metrics sum the month revenue, sessions and top spenders', async () => {
  const { routes } = setup();
  await post(routes, 'POST /api/coach/solar/sell-package', {
    coachId: 'c1', traineeId: 't1', packageId: 'pro', price: 800000, date: '2026-12-03',
  });
  const book = await post(routes, 'POST /api/coach/solar/book-appointment', {
    coachId: 'c1', traineeId: 't1', date: '2026-12-04', startTime: '11:00', durationMinutes: 15, deviceId: 'device_stand_1',
  });
  await post(routes, 'POST /api/coach/solar/checkin-appointment', {
    appointmentId: book.body.appointment.id, actualMinutes: 15, skinRating: 4,
  });

  const res = await get(routes, '/api/coach/solar/business?coachId=c1&month=2026-12');
  assert.equal(res.status, 200);
  assert.equal(res.body.metrics.revenue, 800000);
  assert.equal(res.body.metrics.packagesSold, 1);
  assert.equal(res.body.metrics.sessionsCompleted, 1);
  assert.equal(res.body.metrics.topTrainees[0].name, 'سهراب');
  assert.equal(res.body.metrics.byPackage[0].packageId, 'pro');
});

test('the new solar routes refuse a coach whose service is off', async () => {
  const { routes } = setup({ solarEnabled: false, session: { id: 'u_coach', coachId: 'c1' } });
  const schedule = await get(routes, '/api/coach/solar/schedule?coachId=c1');
  assert.equal(schedule.status, 403);
  const business = await get(routes, '/api/coach/solar/business?coachId=c1');
  assert.equal(business.status, 403);
});
