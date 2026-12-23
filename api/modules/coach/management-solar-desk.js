import { hhmm, minutesOf, overlaps, shiftISO } from './solar-suite.js';
import { ownedCoachIds, requireCoachAccess } from './management-auth.js';

export function coachSolarDeskRoutes({
  crypto, db, json, loadCheckinStore, readBody, readSession, readState, saveDb, text,
  solarAccess, solarClash, solarSettings, solarText, makeBookedAppointment, SOLAR_DEVICE_LIST, SOLAR_DEVICE_NAMES,
}) {
  return {
    'GET /api/coach/my-trainees': async (req, res) => {
      const url = new URL(req.url, 'http://localhost');
      const coachId = url.searchParams.get('coachId') || '';
      const auth = requireCoachAccess(req, res, { db, json, readSession }, coachId);
      if (!auth) return;
      db.trainees = db.trainees || [];
      let list;
      if (coachId) {
        list = db.trainees.filter(t => t.coachId === coachId);
      } else if (auth.isAdmin) {
        list = db.trainees;
      } else {
        const owned = ownedCoachIds(db, auth.user);
        list = db.trainees.filter(t => owned.has(t.coachId));
      }
      const enrichedList = list.map(t => {
        try {
          const doc = loadCheckinStore(t.id);
          const pendingCheckins = (doc?.checkins || []).filter(c => c.status === 'pending_review');
          const latestCheckin = doc?.checkins?.[0] || null;
          let temptations = t.temptations || null;
          try {
            const traineeState = readState(t.userId || t.id);
            if (traineeState?.temptations) temptations = traineeState.temptations;
          } catch {}
          return {
            ...t,
            temptations,
            hasPendingCheckin: pendingCheckins.length > 0,
            pendingCheckinCount: pendingCheckins.length,
            latestCheckin: latestCheckin ? {
              id: latestCheckin.id,
              weekNumber: latestCheckin.weekNumber,
              submittedAt: latestCheckin.submittedAt,
              status: latestCheckin.status,
              fastingWeightKg: latestCheckin.fastingWeightKg,
              jointPainCount: (latestCheckin.jointPain || []).length,
            } : null,
          };
        } catch {
          return t;
        }
      });
      json(res, 200, { trainees: enrichedList });
    },

    // The solar desk: each trainee's synced solar log plus the programme the coach assigned.
    // Gated by the admin-enabled solar service so a coach without it cannot read the desk.
    'GET /api/coach/solar-overview': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { ok: false, error: 'not signed in' });
      const url = new URL(req.url, 'http://localhost');
      const coachId = url.searchParams.get('coachId') || '';
      const coach = (db.coaches || []).find(c => c.id === coachId);
      if (!coach) return json(res, 404, { ok: false, error: 'Coach not found' });
      const isAdmin = user.admin === true;
      const ownsCoach = user.coachId === coach.id || coach.userId === user.id || (user.phone && coach.phone === user.phone);
      if (!isAdmin && !ownsCoach) return json(res, 403, { ok: false, error: 'not your coach panel' });
      if (!isAdmin && !coach.solarEnabled) return json(res, 403, { ok: false, error: 'solar service not enabled' });
      const trainees = (db.trainees || []).filter(t => t.coachId === coachId);
      const list = trainees.map(t => {
        let solar = null;
        try { solar = readState(t.id)?.solar || null; } catch { solar = null; }
        let program = null;
        try { program = loadCheckinStore(t.id)?.solarProgram || null; } catch { program = null; }
        return {
          id: t.id,
          name: t.name,
          initials: t.initials,
          membershipTier: t.membershipTier,
          solar,
          program,
        };
      });
      json(res, 200, { ok: true, coachId, solarEnabled: Boolean(coach.solarEnabled), trainees: list });
    },

    // GET /api/coach/solar/timesheet: returns scheduled solar appointments and devices for a date
    'GET /api/coach/solar/timesheet': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { ok: false, error: 'not signed in' });
      const url = new URL(req.url, 'http://localhost');
      const coachId = url.searchParams.get('coachId') || '';
      const date = url.searchParams.get('date') || new Date().toISOString().slice(0, 10);
      const deviceId = url.searchParams.get('deviceId') || '';
      const coach = (db.coaches || []).find(c => c.id === coachId);
      if (!coach) return json(res, 404, { ok: false, error: 'Coach not found' });
      const isAdmin = user.admin === true;
      const ownsCoach = user.coachId === coach.id || coach.userId === user.id || (user.phone && coach.phone === user.phone);
      if (!isAdmin && !ownsCoach) return json(res, 403, { ok: false, error: 'not your coach panel' });
      if (!isAdmin && !coach.solarEnabled) return json(res, 403, { ok: false, error: 'solar service not enabled' });

      db.solarAppointments = db.solarAppointments || [];
      let list = db.solarAppointments.filter(apt => apt.coachId === coachId);
      if (date) {
        list = list.filter(apt => apt.date === date);
      }
      if (deviceId) {
        list = list.filter(apt => apt.deviceId === deviceId);
      }
      list.sort((a, b) => (a.startTime > b.startTime ? 1 : -1));
      json(res, 200, {
        ok: true,
        coachId,
        date,
        devices: [
          {
            id: 'device_stand_1',
            name: 'دستگاه ایستاده ۱ (Smart Turbo)',
            shortName: 'ایستاده ۱',
            type: 'stand',
            lamps: '۵۲ لامپ توربو',
            uvMax: 9,
            accent: '#F59E0B',
          },
          {
            id: 'device_lie_2',
            name: 'دستگاه خوابیده ۲ (Collagen Relax)',
            shortName: 'خوابیده ۲',
            type: 'lie',
            lamps: '۴۸ لامپ کلاژن‌ساز',
            uvMax: 7,
            accent: '#EC4899',
          },
        ],
        appointments: list
      });
    },

    // POST /api/coach/solar/book-appointment: book a slot on a solarium device
    'POST /api/coach/solar/book-appointment': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { ok: false, error: 'not signed in' });
      const body = await readBody(req);
      const { coachId, traineeId, date, startTime, durationMinutes = 12, deviceId = 'device_stand_1', note, spf = 30, uv = 7 } = body || {};
      if (!coachId || !traineeId || !date || !startTime) {
        return json(res, 400, { ok: false, error: 'فیلدهای الزامی: coachId, traineeId, date, startTime' });
      }
      const coach = (db.coaches || []).find(c => c.id === coachId);
      if (!coach) return json(res, 404, { ok: false, error: 'Coach not found' });
      const isAdmin = user.admin === true;
      const ownsCoach = user.coachId === coach.id || coach.userId === user.id || (user.phone && coach.phone === user.phone);
      if (!isAdmin && !ownsCoach) return json(res, 403, { ok: false, error: 'not your coach panel' });
      if (!isAdmin && !coach.solarEnabled) return json(res, 403, { ok: false, error: 'solar service not enabled' });

      const dur = Math.max(4, Math.min(30, Number(durationMinutes) || 12));
      const [startHour, startMin] = startTime.split(':').map(Number);
      const totalStartMinutes = (startHour || 0) * 60 + (startMin || 0);
      const totalEndMinutes = totalStartMinutes + dur;
      const endHour = String(Math.floor(totalEndMinutes / 60) % 24).padStart(2, '0');
      const endMin = String(totalEndMinutes % 60).padStart(2, '0');
      const endTime = `${endHour}:${endMin}`;

      db.solarAppointments = db.solarAppointments || [];
      db.solarBlocks = db.solarBlocks || [];
      const blocked = db.solarBlocks.find(b =>
        b.coachId === coachId && b.date === date && b.deviceId === deviceId &&
        overlaps(totalStartMinutes, totalEndMinutes, minutesOf(b.startTime), b.endTime ? minutesOf(b.endTime) : minutesOf(b.startTime) + (Number(b.durationMinutes) || 20))
      );
      if (blocked) {
        return json(res, 409, { ok: false, error: `این بازه در تعطیلی/سرویس دستگاه (${blocked.startTime} تا ${blocked.endTime}) قرار دارد.` });
      }
      const conflict = db.solarAppointments.find(apt => {
        if (apt.date !== date || apt.deviceId !== deviceId || apt.status === 'cancelled') return false;
        const [h1, m1] = apt.startTime.split(':').map(Number);
        const [h2, m2] = (apt.endTime || '').split(':').map(Number);
        const existingStart = (h1 || 0) * 60 + (m1 || 0);
        const existingEnd = apt.endTime ? ((h2 || 0) * 60 + (m2 || 0)) : existingStart + (apt.durationMinutes || 12);
        return Math.max(totalStartMinutes, existingStart) < Math.min(totalEndMinutes, existingEnd);
      });
      if (conflict) {
        return json(res, 409, {
          ok: false,
          error: `تداخل زمانی با نوبت «${conflict.traineeName || 'شاگرد دیگر'}» (${conflict.startTime} تا ${conflict.endTime}) روی این دستگاه.`
        });
      }

      const trainee = (db.trainees || []).find(t => t.id === traineeId);
      const deviceNames = {
        device_stand_1: 'دستگاه ایستاده ۱ (Smart Turbo)',
        device_lie_2: 'دستگاه خوابیده ۲ (Collagen Relax)',
      };
      const deviceName = deviceNames[deviceId] || 'دستگاه سولار';

      const pastAppointments = db.solarAppointments.filter(a => a.traineeId === traineeId && a.status === 'completed');
      const sessionIndex = pastAppointments.length + 1;

      let intervalWarning = null;
      const lastApt = db.solarAppointments
        .filter(a => a.traineeId === traineeId && a.status !== 'cancelled' && a.date <= date)
        .sort((a, b) => (a.date < b.date ? 1 : -1))[0];
      if (lastApt && lastApt.date) {
        const diffDays = Math.round(Math.abs(new Date(date) - new Date(lastApt.date)) / (1000 * 60 * 60 * 24));
        if (diffDays < 2) {
          intervalWarning = `فاصله این جلسه با جلسه قبلی (${lastApt.date}) کمتر از ۴۸ ساعت است. استراحت کافی پوست رعایت شود.`;
        }
      }

      const apt = {
        id: 'sol_apt_' + (crypto?.randomBytes ? crypto.randomBytes(4).toString('hex') : Date.now().toString(36)),
        coachId,
        traineeId,
        traineeName: trainee?.name || 'شاگرد',
        traineePhone: trainee?.phone || '',
        date,
        startTime,
        endTime,
        durationMinutes: dur,
        deviceId,
        deviceName,
        status: 'booked',
        note: text ? text(note || '') : (note || ''),
        spf: Number(spf) || 30,
        uv: Number(uv) || 7,
        sessionIndex,
        createdAt: new Date().toISOString(),
        completedAt: null,
        cancelledAt: null,
        cancelReason: null,
      };

      db.solarAppointments.push(apt);
      if (typeof saveDb === 'function') saveDb();
      json(res, 201, { ok: true, appointment: apt, intervalWarning });
    },

    // POST /api/coach/solar/cancel-appointment: cancel an existing appointment
    'POST /api/coach/solar/cancel-appointment': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { ok: false, error: 'not signed in' });
      const body = await readBody(req);
      const { appointmentId, reason } = body || {};
      if (!appointmentId) return json(res, 400, { ok: false, error: 'appointmentId required' });

      db.solarAppointments = db.solarAppointments || [];
      const apt = db.solarAppointments.find(a => a.id === appointmentId);
      if (!apt) return json(res, 404, { ok: false, error: 'نوبت یافت نشد' });

      apt.status = 'cancelled';
      apt.cancelledAt = new Date().toISOString();
      apt.cancelReason = text ? text(reason || 'لغو توسط مربی') : (reason || 'لغو توسط مربی');
      if (typeof saveDb === 'function') saveDb();
      json(res, 200, { ok: true, appointment: apt });
    },

    // POST /api/coach/solar/checkin-appointment: complete appointment & punch session into trainee state
    'POST /api/coach/solar/checkin-appointment': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { ok: false, error: 'not signed in' });
      const body = await readBody(req);
      const { appointmentId, actualMinutes, skinRating = 3 } = body || {};
      if (!appointmentId) return json(res, 400, { ok: false, error: 'appointmentId required' });

      db.solarAppointments = db.solarAppointments || [];
      const apt = db.solarAppointments.find(a => a.id === appointmentId);
      if (!apt) return json(res, 404, { ok: false, error: 'نوبت یافت نشد' });

      apt.status = 'completed';
      apt.completedAt = new Date().toISOString();
      if (actualMinutes) apt.durationMinutes = Number(actualMinutes);
      apt.skinRating = Number(skinRating) || 3;

      if (typeof readState === 'function' && typeof atomicWrite === 'function' && typeof stateFile === 'function') {
        try {
          const uState = readState(apt.traineeId) || {};
          uState.solar = uState.solar || { packageId: 'steady', visits: [] };
          uState.solar.visits = Array.isArray(uState.solar.visits) ? uState.solar.visits : [];
          uState.solar.visits.push({
            id: 'v_' + (crypto?.randomBytes ? crypto.randomBytes(3).toString('hex') : Date.now().toString(36)),
            d: apt.date,
            time: apt.startTime,
            minutes: apt.durationMinutes,
            uv: apt.uv,
            spf: apt.spf,
            skin: apt.skinRating,
            area: 'body',
            note: `نوبت انجام‌شده در شیت تایم (${apt.deviceName})`
          });
          atomicWrite(stateFile(apt.traineeId), JSON.stringify(uState));
          if (typeof invalidateStateCache === 'function') invalidateStateCache(apt.traineeId);
        } catch {
          // Proceed if file write fails in test mock
        }
      }

      const trainee = (db.trainees || []).find(t => t.id === apt.traineeId);
      if (trainee && trainee.sessionQuota) {
        trainee.sessionQuota.completedSessions = (trainee.sessionQuota.completedSessions || 0) + 1;
        trainee.sessionQuota.remainingSessions = Math.max(0, (trainee.sessionQuota.remainingSessions || 1) - 1);
      }

      if (typeof saveDb === 'function') saveDb();
      json(res, 200, { ok: true, appointment: apt });
    },

    // POST /api/coach/solar/direct-punch: direct walk-in session registration
    'POST /api/coach/solar/direct-punch': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { ok: false, error: 'not signed in' });
      const body = await readBody(req);
      const { coachId, traineeId, date = new Date().toISOString().slice(0, 10), minutes = 12, uv = 7, spf = 30, skin = 3, deviceId = 'device_stand_1', note = '' } = body || {};
      if (!coachId || !traineeId) {
        return json(res, 400, { ok: false, error: 'coachId and traineeId required' });
      }

      const trainee = (db.trainees || []).find(t => t.id === traineeId);
      const deviceNames = {
        device_stand_1: 'دستگاه ایستاده ۱ (Smart Turbo)',
        device_lie_2: 'دستگاه خوابیده ۲ (Collagen Relax)',
      };
      const deviceName = deviceNames[deviceId] || 'دستگاه ایستاده ۱';

      const apt = {
        id: 'sol_apt_' + (crypto?.randomBytes ? crypto.randomBytes(4).toString('hex') : Date.now().toString(36)),
        coachId,
        traineeId,
        traineeName: trainee?.name || 'شاگرد',
        traineePhone: trainee?.phone || '',
        date,
        startTime: new Date().toTimeString().slice(0, 5),
        endTime: '',
        durationMinutes: Number(minutes) || 12,
        deviceId,
        deviceName,
        status: 'completed',
        note: text ? text(note || 'ثبت مستقیم جلسه') : (note || 'ثبت مستقیم جلسه'),
        spf: Number(spf) || 30,
        uv: Number(uv) || 7,
        skinRating: Number(skin) || 3,
        createdAt: new Date().toISOString(),
        completedAt: new Date().toISOString(),
      };

      db.solarAppointments = db.solarAppointments || [];
      db.solarAppointments.push(apt);

      if (typeof readState === 'function' && typeof atomicWrite === 'function' && typeof stateFile === 'function') {
        try {
          const uState = readState(traineeId) || {};
          uState.solar = uState.solar || { packageId: 'steady', visits: [] };
          uState.solar.visits = Array.isArray(uState.solar.visits) ? uState.solar.visits : [];
          uState.solar.visits.push({
            id: 'v_' + (crypto?.randomBytes ? crypto.randomBytes(3).toString('hex') : Date.now().toString(36)),
            d: date,
            minutes: Number(minutes) || 12,
            uv: Number(uv) || 7,
            spf: Number(spf) || 30,
            skin: Number(skin) || 3,
            area: 'body',
            note: note || 'ثبت مستقیم جلسه توسط مربی'
          });
          atomicWrite(stateFile(traineeId), JSON.stringify(uState));
          if (typeof invalidateStateCache === 'function') invalidateStateCache(traineeId);
        } catch {
          // Proceed
        }
      }

      if (trainee && trainee.sessionQuota) {
        trainee.sessionQuota.completedSessions = (trainee.sessionQuota.completedSessions || 0) + 1;
        trainee.sessionQuota.remainingSessions = Math.max(0, (trainee.sessionQuota.remainingSessions || 1) - 1);
      }

      if (typeof saveDb === 'function') saveDb();
      json(res, 201, { ok: true, appointment: apt });
    },
  };
}
