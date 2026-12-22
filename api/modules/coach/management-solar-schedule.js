import { SOLAR_PACKAGE_SEED, expandSeries, hhmm, minutesOf, normalizeSolarSettings, shiftISO, solarBusinessMetrics, solarSchedule } from './solar-suite.js';

export function coachSolarScheduleRoutes({
  crypto, db, json, readBody, readSession, readState, saveDb,
  solarAccess, solarClash, solarSettings, solarText, makeBookedAppointment, lastVisitOf, SOLAR_DEVICE_LIST, SOLAR_DEVICE_NAMES,
}) {
  return {
    // GET /api/coach/solar/schedule: a date range (default one week) with per-day summaries, the
    // appointments, the maintenance blocks and the coach's working settings — the week-strip feed.
    'GET /api/coach/solar/schedule': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { ok: false, error: 'not signed in' });
      const url = new URL(req.url, 'http://localhost');
      const coachId = url.searchParams.get('coachId') || '';
      const access = solarAccess(user, coachId);
      if (access.error) return json(res, access.status, { ok: false, error: access.error });
      const from = url.searchParams.get('from') || new Date().toISOString().slice(0, 10);
      const to = url.searchParams.get('to') || shiftISO(from, 6);
      db.solarAppointments = db.solarAppointments || [];
      db.solarBlocks = db.solarBlocks || [];
      const appointments = db.solarAppointments.filter(a => a.coachId === coachId && a.date >= from && a.date <= to);
      const blocks = db.solarBlocks.filter(b => b.coachId === coachId && b.date >= from && b.date <= to);
      const settings = solarSettings();
      const days = solarSchedule({ from, to, appointments, blocks, settings, deviceCount: SOLAR_DEVICE_LIST.length });
      json(res, 200, { ok: true, coachId, from, to, settings, devices: SOLAR_DEVICE_LIST, days, appointments, blocks });
    },

    // POST /api/coach/solar/settings: the coach's opening hours, slot size and weekly closing days.
    'POST /api/coach/solar/settings': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { ok: false, error: 'not signed in' });
      const body = await readBody(req);
      const coachId = body?.coachId || '';
      const access = solarAccess(user, coachId);
      if (access.error) return json(res, access.status, { ok: false, error: access.error });
      db.solarSettings = normalizeSolarSettings({ ...solarSettings(), ...body });
      if (typeof saveDb === 'function') saveDb();
      json(res, 200, { ok: true, settings: db.solarSettings });
    },

    // POST /api/coach/solar/block: reserve a device window for service, cleaning or private use.
    'POST /api/coach/solar/block': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { ok: false, error: 'not signed in' });
      const body = await readBody(req);
      const { coachId, date, deviceId = 'device_stand_1', startTime, durationMinutes = 20, reason } = body || {};
      if (!coachId || !date || !startTime) {
        return json(res, 400, { ok: false, error: 'فیلدهای الزامی: coachId, date, startTime' });
      }
      const access = solarAccess(user, coachId);
      if (access.error) return json(res, access.status, { ok: false, error: access.error });
      const startMin = minutesOf(startTime);
      const dur = Math.max(10, Math.min(240, Number(durationMinutes) || 20));
      const clash = solarClash({ coachId, date, deviceId, startMin, endMin: startMin + dur });
      if (clash) return json(res, 409, { ok: false, error: clash });
      db.solarBlocks = db.solarBlocks || [];
      const block = {
        id: 'sol_blk_' + (crypto?.randomBytes ? crypto.randomBytes(4).toString('hex') : Date.now().toString(36)),
        coachId,
        date,
        deviceId,
        deviceName: SOLAR_DEVICE_NAMES[deviceId] || 'دستگاه سولار',
        startTime,
        endTime: hhmm(startMin + dur),
        durationMinutes: dur,
        reason: solarText(reason || 'سرویس دستگاه'),
        createdAt: new Date().toISOString(),
      };
      db.solarBlocks.push(block);
      if (typeof saveDb === 'function') saveDb();
      json(res, 201, { ok: true, block });
    },

    // POST /api/coach/solar/remove-block: lift a device block.
    'POST /api/coach/solar/remove-block': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { ok: false, error: 'not signed in' });
      const body = await readBody(req);
      const { coachId, blockId } = body || {};
      if (!blockId) return json(res, 400, { ok: false, error: 'blockId required' });
      db.solarBlocks = db.solarBlocks || [];
      const block = db.solarBlocks.find(b => b.id === blockId);
      if (!block) return json(res, 404, { ok: false, error: 'block not found' });
      const access = solarAccess(user, coachId || block.coachId);
      if (access.error) return json(res, access.status, { ok: false, error: access.error });
      db.solarBlocks = db.solarBlocks.filter(b => b.id !== blockId);
      if (typeof saveDb === 'function') saveDb();
      json(res, 200, { ok: true, removed: true });
    },

    // POST /api/coach/solar/book-series: a repeating weekly booking; clashing dates are skipped,
    // reported back, and never abort the whole series.
    'POST /api/coach/solar/book-series': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { ok: false, error: 'not signed in' });
      const body = await readBody(req);
      const {
        coachId, traineeId, startDate, startTime, durationMinutes = 12,
        deviceId = 'device_stand_1', spf = 30, uv = 7, weeks = 2, everyWeeks = 1, note
      } = body || {};
      if (!coachId || !traineeId || !startDate || !startTime) {
        return json(res, 400, { ok: false, error: 'فیلدهای الزامی: coachId, traineeId, startDate, startTime' });
      }
      const access = solarAccess(user, coachId);
      if (access.error) return json(res, access.status, { ok: false, error: access.error });
      const trainee = (db.trainees || []).find(t => t.id === traineeId);
      if (!trainee) return json(res, 404, { ok: false, error: 'شاگرد یافت نشد' });
      db.solarAppointments = db.solarAppointments || [];
      db.solarBlocks = db.solarBlocks || [];
      const dur = Math.max(4, Math.min(30, Number(durationMinutes) || 12));
      const startMin = minutesOf(startTime);
      const dates = expandSeries({ startDate, weeks, everyWeeks });
      const existingCount = db.solarAppointments.filter(a => a.traineeId === traineeId && a.status === 'completed').length;
      const created = [];
      const skipped = [];
      for (const date of dates) {
        const clash = solarClash({ coachId, date, deviceId, startMin, endMin: startMin + dur });
        if (clash) { skipped.push({ date, reason: clash }); continue; }
        const apt = makeBookedAppointment({
          coachId, trainee, deviceId, date, startTime, durationMinutes: dur, spf, uv, note,
          sessionIndex: existingCount + created.length + 1,
        });
        db.solarAppointments.push(apt);
        created.push(apt);
      }
      if (created.length && typeof saveDb === 'function') saveDb();
      json(res, 201, { ok: true, created, skipped, requested: dates.length });
    },

    // GET /api/coach/solar/business: the money and client-health side of the desk for one month.
    'GET /api/coach/solar/business': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { ok: false, error: 'not signed in' });
      const url = new URL(req.url, 'http://localhost');
      const coachId = url.searchParams.get('coachId') || '';
      const month = url.searchParams.get('month') || new Date().toISOString().slice(0, 7);
      const access = solarAccess(user, coachId);
      if (access.error) return json(res, access.status, { ok: false, error: access.error });
      db.solarAppointments = db.solarAppointments || [];
      db.solarSales = db.solarSales || [];
      const trainees = (db.trainees || []).filter(t => t.coachId === coachId).map(t => ({
        id: t.id,
        name: t.name,
        sessionQuota: t.sessionQuota || null,
        lastSolarDate: lastVisitOf(t.id),
      }));
      const metrics = solarBusinessMetrics({
        month,
        appointments: db.solarAppointments.filter(a => a.coachId === coachId),
        sales: db.solarSales.filter(s => s.coachId === coachId),
        trainees,
        settings: solarSettings(),
        deviceCount: SOLAR_DEVICE_LIST.length,
      });
      json(res, 200, { ok: true, coachId, month: metrics.month, metrics });
    },

    // POST /api/coach/solar/sell-package: record a package sale and top up the trainee's sessions.
    'POST /api/coach/solar/sell-package': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { ok: false, error: 'not signed in' });
      const body = await readBody(req);
      const {
        coachId, traineeId, packageId, price, discountPct = 0,
        paid = true, method = 'cash', date = new Date().toISOString().slice(0, 10),
      } = body || {};
      if (!coachId || !traineeId || !packageId) {
        return json(res, 400, { ok: false, error: 'فیلدهای الزامی: coachId, traineeId, packageId' });
      }
      const access = solarAccess(user, coachId);
      if (access.error) return json(res, access.status, { ok: false, error: access.error });
      const seed = SOLAR_PACKAGE_SEED[packageId];
      if (!seed) return json(res, 400, { ok: false, error: 'پکیج نامعتبر است' });
      const trainee = (db.trainees || []).find(t => t.id === traineeId);
      if (!trainee) return json(res, 404, { ok: false, error: 'شاگرد یافت نشد' });
      const pct = Math.max(0, Math.min(90, Number(discountPct) || 0));
      const finalPrice = Math.max(0, Math.round(Number(price) || 0));
      db.solarSales = db.solarSales || [];
      const sale = {
        id: 'sol_sale_' + (crypto?.randomBytes ? crypto.randomBytes(4).toString('hex') : Date.now().toString(36)),
        coachId,
        traineeId,
        traineeName: trainee.name || 'شاگرد',
        traineePhone: trainee.phone || '',
        packageId,
        packageLabel: seed.label,
        sessions: seed.sessions,
        listPrice: seed.priceToman,
        price: finalPrice,
        discountPct: pct,
        paid: paid !== false,
        method: solarText(method || 'cash'),
        date,
        createdAt: new Date().toISOString(),
      };
      db.solarSales.push(sale);

      if (trainee.sessionQuota) {
        trainee.sessionQuota.totalPackageSessions = (trainee.sessionQuota.totalPackageSessions || 0) + seed.sessions;
        trainee.sessionQuota.remainingSessions = (trainee.sessionQuota.remainingSessions || 0) + seed.sessions;
      } else {
        trainee.sessionQuota = { totalPackageSessions: seed.sessions, completedSessions: 0, remainingSessions: seed.sessions };
      }

      if (typeof saveDb === 'function') saveDb();
      json(res, 201, { ok: true, sale });
    },
  };
}
