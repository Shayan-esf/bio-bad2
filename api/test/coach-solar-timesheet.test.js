import test from 'node:test';
import assert from 'node:assert/strict';

const { coachManagementRoutes } = await import('../modules/coach/management.js');

function setup({ session = { id: 'u_coach', coachId: 'c1' }, solarEnabled = true } = {}) {
  const db = {
    coaches: [{ id: 'c1', name: 'استاد امینی', userId: 'u_coach', phone: '0912', solarEnabled }],
    trainees: [
      { id: 't1', coachId: 'c1', name: 'سهراب', initials: 'سم', membershipTier: 'private', sessionQuota: { totalPackageSessions: 12, completedSessions: 0, remainingSessions: 12 } },
      { id: 't2', coachId: 'c1', name: 'نگار', initials: 'ن', membershipTier: 'semi_private', sessionQuota: { totalPackageSessions: 10, completedSessions: 2, remainingSessions: 8 } },
    ],
    solarAppointments: []
  };

  const stateByUid = {};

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

test('GET /api/coach/solar/timesheet returns devices and empty appointments list initially', async () => {
  const { routes } = setup();
  const res = {};
  await routes['GET /api/coach/solar/timesheet'](
    { url: 'http://localhost/api/coach/solar/timesheet?coachId=c1&date=2026-11-20' },
    res
  );
  assert.equal(res.status, 200);
  assert.equal(res.body.ok, true);
  assert.equal(res.body.devices.length, 2);
  assert.deepEqual(res.body.appointments, []);
});

test('POST /api/coach/solar/book-appointment books a slot successfully', async () => {
  const { routes, db } = setup();
  const res = {};
  await routes['POST /api/coach/solar/book-appointment'](
    {
      body: {
        coachId: 'c1',
        traineeId: 't1',
        date: '2026-11-20',
        startTime: '14:00',
        durationMinutes: 15,
        deviceId: 'device_stand_1',
        note: 'پوست حساس - لوسیون SPF 30',
        spf: 30,
        uv: 7
      }
    },
    res
  );
  assert.equal(res.status, 201);
  assert.equal(res.body.ok, true);
  assert.equal(res.body.appointment.traineeName, 'سهراب');
  assert.equal(res.body.appointment.startTime, '14:00');
  assert.equal(res.body.appointment.endTime, '14:15');
  assert.equal(res.body.appointment.status, 'booked');
  assert.equal(db.solarAppointments.length, 1);
});

test('POST /api/coach/solar/book-appointment detects time conflict on the same device', async () => {
  const { routes } = setup();
  // Book 14:00 - 14:15
  await routes['POST /api/coach/solar/book-appointment']({
    body: { coachId: 'c1', traineeId: 't1', date: '2026-11-20', startTime: '14:00', durationMinutes: 15, deviceId: 'device_stand_1' }
  }, {});

  // Try to book overlapping slot 14:10 - 14:25 on same device
  const conflictRes = {};
  await routes['POST /api/coach/solar/book-appointment']({
    body: { coachId: 'c1', traineeId: 't2', date: '2026-11-20', startTime: '14:10', durationMinutes: 15, deviceId: 'device_stand_1' }
  }, conflictRes);

  assert.equal(conflictRes.status, 409);
  assert.equal(conflictRes.body.ok, false);
  assert.match(conflictRes.body.error, /تداخل زمانی/);

  // But should allow on a different device (device_lie_2)
  const okRes = {};
  await routes['POST /api/coach/solar/book-appointment']({
    body: { coachId: 'c1', traineeId: 't2', date: '2026-11-20', startTime: '14:10', durationMinutes: 15, deviceId: 'device_lie_2' }
  }, okRes);
  assert.equal(okRes.status, 201);
});

test('POST /api/coach/solar/checkin-appointment marks completed and punches quota', async () => {
  const { routes, db } = setup();
  const bookRes = {};
  await routes['POST /api/coach/solar/book-appointment']({
    body: { coachId: 'c1', traineeId: 't1', date: '2026-11-20', startTime: '10:00', durationMinutes: 12, deviceId: 'device_stand_1' }
  }, bookRes);

  const aptId = bookRes.body.appointment.id;
  const checkinRes = {};
  await routes['POST /api/coach/solar/checkin-appointment']({
    body: { appointmentId: aptId, actualMinutes: 12, skinRating: 4 }
  }, checkinRes);

  assert.equal(checkinRes.status, 200);
  assert.equal(checkinRes.body.ok, true);
  assert.equal(checkinRes.body.appointment.status, 'completed');
  assert.equal(checkinRes.body.appointment.skinRating, 4);

  // Trainee quota punched
  const trainee = db.trainees.find(t => t.id === 't1');
  assert.equal(trainee.sessionQuota.completedSessions, 1);
  assert.equal(trainee.sessionQuota.remainingSessions, 11);
});

test('POST /api/coach/solar/cancel-appointment cancels appointment', async () => {
  const { routes } = setup();
  const bookRes = {};
  await routes['POST /api/coach/solar/book-appointment']({
    body: { coachId: 'c1', traineeId: 't1', date: '2026-11-20', startTime: '16:00', durationMinutes: 10, deviceId: 'device_stand_1' }
  }, bookRes);

  const aptId = bookRes.body.appointment.id;
  const cancelRes = {};
  await routes['POST /api/coach/solar/cancel-appointment']({
    body: { appointmentId: aptId, reason: 'درخواست شاگرد به دلیل کسالت' }
  }, cancelRes);

  assert.equal(cancelRes.status, 200);
  assert.equal(cancelRes.body.ok, true);
  assert.equal(cancelRes.body.appointment.status, 'cancelled');
  assert.equal(cancelRes.body.appointment.cancelReason, 'درخواست شاگرد به دلیل کسالت');
});
