/* Coach dashboard: trainees and subscriptions, challenges a coach runs, and the coach's own profile requests.
   Moved out of server.js unchanged; the dependency bag is assembled by the entry point. */

import {
  SOLAR_PACKAGE_SEED,
  expandSeries,
  hhmm,
  minutesOf,
  normalizeSolarSettings,
  overlaps,
  shiftISO,
  solarBusinessMetrics,
  solarSchedule,
} from './solar-suite.js';
import { normalizeChallengeProgram } from '../../challenge-program.js';

export const SOLAR_DEVICE_LIST = [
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
    lamps: '۴۸ لامپ کلاژنساز',
    uvMax: 7,
    accent: '#EC4899',
  },
];

const SOLAR_DEVICE_NAMES = SOLAR_DEVICE_LIST.reduce((acc, d) => ({ ...acc, [d.id]: d.name }), {});

export function coachManagementRoutes({
  atomicWrite, crypto, db, EXERCISE_MEDIA_DIR, json, loadCheckinStore,
  normalizeCoachCertificates, normalizeCoachGallery, path, readBody,
  readSession, readState, saveDb, text, stateFile, invalidateStateCache
}) {
  // Shared gate for the solar desk: signed in, owns the panel (or is an admin), service enabled.
  const solarAccess = (user, coachId) => {
    const coach = (db.coaches || []).find(c => c.id === coachId);
    if (!coach) return { status: 404, error: 'Coach not found' };
    const isAdmin = user.admin === true;
    const ownsCoach = user.coachId === coach.id || coach.userId === user.id || (user.phone && coach.phone === user.phone);
    if (!isAdmin && !ownsCoach) return { status: 403, error: 'not your coach panel' };
    if (!isAdmin && !coach.solarEnabled) return { status: 403, error: 'solar service not enabled' };
    return { coach };
  };

  const solarSettings = () => normalizeSolarSettings(db.solarSettings);

  const solarText = value => (text ? text(value || '') : String(value || ''));

  // The first clash for a device/date window, against booked slots and maintenance blocks alike.
  const solarClash = ({ coachId, date, deviceId, startMin, endMin }) => {
    for (const apt of db.solarAppointments || []) {
      if (apt.coachId !== coachId || apt.date !== date || apt.deviceId !== deviceId || apt.status === 'cancelled') continue;
      const s = minutesOf(apt.startTime);
      const e = apt.endTime ? minutesOf(apt.endTime) : s + (Number(apt.durationMinutes) || 12);
      if (overlaps(startMin, endMin, s, e)) return `تداخل زمانی با نوبت «${apt.traineeName || 'شاگرد دیگر'}» (${apt.startTime} تا ${apt.endTime}) روی این دستگاه.`;
    }
    for (const blk of db.solarBlocks || []) {
      if (blk.coachId !== coachId || blk.date !== date || blk.deviceId !== deviceId) continue;
      const s = minutesOf(blk.startTime);
      const e = blk.endTime ? minutesOf(blk.endTime) : s + (Number(blk.durationMinutes) || 20);
      if (overlaps(startMin, endMin, s, e)) return `این بازه در تعطیلی/سرویس دستگاه (${blk.startTime} تا ${blk.endTime}) قرار دارد.`;
    }
    return null;
  };

  const makeBookedAppointment = ({ coachId, trainee, deviceId, date, startTime, durationMinutes, spf, uv, note, sessionIndex }) => {
    const dur = Math.max(4, Math.min(30, Number(durationMinutes) || 12));
    return {
      id: 'sol_apt_' + (crypto?.randomBytes ? crypto.randomBytes(4).toString('hex') : Date.now().toString(36)),
      coachId,
      traineeId: trainee?.id || '',
      traineeName: trainee?.name || 'شاگرد',
      traineePhone: trainee?.phone || '',
      date,
      startTime,
      endTime: hhmm(minutesOf(startTime) + dur),
      durationMinutes: dur,
      deviceId,
      deviceName: SOLAR_DEVICE_NAMES[deviceId] || 'دستگاه سولار',
      status: 'booked',
      note: solarText(note || ''),
      spf: Number(spf) || 30,
      uv: Number(uv) || 7,
      sessionIndex,
      createdAt: new Date().toISOString(),
      completedAt: null,
      cancelledAt: null,
      cancelReason: null,
    };
  };

  const lastVisitOf = traineeId => {
    try {
      const visits = readState(traineeId)?.solar?.visits;
      if (!Array.isArray(visits) || !visits.length) return null;
      return [...visits].sort((a, b) => (a.d < b.d ? 1 : -1))[0]?.d || null;
    } catch {
      return null;
    }
  };

  return {
    'GET /api/coach/my-trainees': async (req, res) => {
      const url = new URL(req.url, 'http://localhost');
      const coachId = url.searchParams.get('coachId') || '';
      db.trainees = db.trainees || [];
      const list = coachId ? db.trainees.filter(t => t.coachId === coachId) : db.trainees;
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

    'GET /api/coach/requests': async (req, res) => {
      const url = new URL(req.url, 'http://localhost');
      const coachId = url.searchParams.get('coachId') || '';
      db.coachRequests = db.coachRequests || [];
      let list = db.coachRequests;
      if (coachId) {
        list = list.filter(r => r.coachId === coachId);
      }
      json(res, 200, { requests: list });
    },

    'POST /api/coach/requests/action': async (req, res) => {
      const body = await readBody(req);
      const { requestId, action, note } = body;
      db.coachRequests = db.coachRequests || [];
      const request = db.coachRequests.find(r => r.id === requestId);
      if (!request) return json(res, 404, { error: 'Request not found' });

      if (action === 'approve') {
        const coach = (db.coaches || []).find(c => c.id === request.coachId);

        // Free coaches are capped on trainees; PRO is unlimited. Approving a request is the moment
        // a new athlete lands on the coach's roster, so that is where the cap is enforced. Re-approving
        // someone already on the roster never counts against the cap.
        const sub = coach?.subscription || {};
        const isPro = sub.tier === 'pro' && (!sub.expiresAt || new Date(sub.expiresAt).getTime() > Date.now());
        const cap = Number((db.coachPackageConfig || {}).freeQuota?.trainees ?? 10);
        db.trainees = db.trainees || [];
        const alreadyTrainee = Boolean(request.userId) && db.trainees.some(t => t.id === request.userId && t.coachId === request.coachId);
        const traineeCount = db.trainees.filter(t => t.coachId === request.coachId).length;
        if (!isPro && !alreadyTrainee && traineeCount >= cap) {
          return json(res, 403, {
            ok: false,
            code: 'trainee_cap_reached',
            error: `سقف ${cap} شاگرد رایگان پر شده است؛ برای افزودن شاگردان بیشتر اشتراک PRO را فعال کنید.`,
          });
        }

        const isSolar = request.serviceType === 'solar';
        request.status = 'approved';
        request.reviewedAt = new Date().toISOString();
        request.reviewNote = text(note || (isSolar
          ? 'درخواست پکیج سولار شما تایید شد؛ جلسات از صفحه سولار قابل پیگیری است.'
          : 'درخواست شما توسط مربی تایید گردید و برنامه شما به زودی بارگذاری می‌شود.'));

        // Assign coach to user
        if (coach) coach.activeTrainees = (coach.activeTrainees || 0) + 1;
        if (db.users && request.userId) {
          const targetUser = db.users.find(u => u.id === request.userId);
          if (targetUser) {
            if (isSolar) {
              // Solar is its own relationship; it must not take over the workout coach card.
              targetUser.solarCoachId = request.coachId;
              targetUser.solarCoachName = request.coachName;
              targetUser.solarPackageId = request.packageId;
              targetUser.solarPackageTitle = request.packageTitle || 'پکیج سولار';
              targetUser.solarCoachApprovedAt = new Date().toISOString();
            } else {
              targetUser.dedicatedCoachId = request.coachId;
              targetUser.dedicatedCoachName = request.coachName;
              targetUser.dedicatedCoachStatus = 'active';
              targetUser.dedicatedCoachPackage = request.packageTitle || 'پکیج مربیگری اختصاصی';
              targetUser.dedicatedCoachApprovedAt = new Date().toISOString();
            }
          }
        }

        // Add to trainees list for trainer dashboard
        db.trainees = db.trainees || [];
        const traineeRecord = {
          id: request.userId || 'tr_' + crypto.randomBytes(4).toString('hex'),
          coachId: request.coachId,
          coachName: request.coachName,
          name: request.userName || 'شاگرد جدید',
          initials: (request.userName || 'ش‌ج').slice(0, 2),
          phone: request.userPhone || '',
          goal: request.goal || 'تناسب اندام و هایپرتروفی',
          level: request.fitnessLevel || 'متوسط',
          membershipTier: request.packageId === 'vip_coaching' ? 'private' : 'semi_private',
          planStatus: 'active',
          planExpiryDays: 30,
          currentPlanName: isSolar ? `پکیج سولار ${coach?.name || 'مربی'}` : `دوره اختصاصی ${coach?.name || 'مربی'}`,
          split: isSolar ? '—' : 'Push / Pull / Legs (PPL)',
          daysPerWeek: isSolar ? 0 : (Number(request.daysPerWeek) || 4),
          biometrics: request.biometrics || { weightKg: 75, bodyFatPct: 15, bmi: 23 },
          injuries: request.injuries || '',
          note: request.note || '',
          joinedAt: new Date().toISOString(),
        };
        const existingTraineeIdx = db.trainees.findIndex(t => t.id === traineeRecord.id);
        if (existingTraineeIdx >= 0) {
          db.trainees[existingTraineeIdx] = { ...db.trainees[existingTraineeIdx], ...traineeRecord };
        } else {
          db.trainees.unshift(traineeRecord);
        }
      } else if (action === 'reject') {
        request.status = 'rejected';
        request.reviewedAt = new Date().toISOString();
        request.reviewNote = text(note || 'متاسفانه به علت تکمیل ظرفیت مربی یا عدم تطابق شرایط، امکان پذیرش در این دوره میسر نشد.');
      } else {
        return json(res, 400, { error: 'Invalid action. Must be approve or reject.' });
      }

      saveDb();
      json(res, 200, { ok: true, request });
    },

    'POST /api/coach/profile': async (req, res) => {
      const body = await readBody(req);
      const {
        coachId, name, category, location, maxCapacity, experienceYears, classesCount, tiktok,
        photoUrl, cardPhotoUrl, bio, aboutStructured, specialty, instagram, telegram, whatsapp,
        bale, sessionPrice, monthlyPackagePrice, vipPackagePrice, showInDedicatedSheet,
        onlineTrainees, virtualUsersCount,
        packages, gallery, certificates, honors, caseStudies, careerTimeline, gymClasses
      } = body;
      db.coaches = db.coaches || [];
      const coach = db.coaches.find(c => c.id === coachId);
      if (!coach) return json(res, 404, { error: 'Coach not found' });
      if (name !== undefined) coach.name = text(name);
      if (category !== undefined) coach.category = text(category);
      if (location !== undefined) coach.location = text(location);
      if (maxCapacity !== undefined) coach.maxCapacity = Number(maxCapacity) || 20;
      if (experienceYears !== undefined) coach.experienceYears = Number(experienceYears) || 0;
      if (classesCount !== undefined) coach.classesCount = Number(classesCount) || 0;
      if (onlineTrainees !== undefined) coach.onlineTrainees = Number(onlineTrainees) || 0;
      if (virtualUsersCount !== undefined) coach.virtualUsersCount = Number(virtualUsersCount) || 0;
      if (tiktok !== undefined) coach.tiktok = text(tiktok).trim();
      if (photoUrl !== undefined) coach.photoUrl = text(photoUrl);
      if (cardPhotoUrl !== undefined) coach.cardPhotoUrl = text(cardPhotoUrl);
      if (bio !== undefined) coach.bio = text(bio);
      if (aboutStructured !== undefined) coach.aboutStructured = aboutStructured;
      if (specialty !== undefined) coach.specialty = text(specialty);
      if (instagram !== undefined) coach.instagram = text(instagram).trim();
      if (telegram !== undefined) coach.telegram = text(telegram).trim();
      if (whatsapp !== undefined) coach.whatsapp = text(whatsapp).trim();
      if (bale !== undefined) coach.bale = text(bale).trim();
      if (sessionPrice !== undefined) coach.sessionPrice = Number(sessionPrice) || 0;
      if (monthlyPackagePrice !== undefined) coach.monthlyPackagePrice = Number(monthlyPackagePrice) || 0;
      if (vipPackagePrice !== undefined) coach.vipPackagePrice = Number(vipPackagePrice) || 0;
      if (showInDedicatedSheet !== undefined) coach.showInDedicatedSheet = Boolean(showInDedicatedSheet);
      if (gallery !== undefined) coach.gallery = normalizeCoachGallery(gallery);
      if (certificates !== undefined) coach.certificates = normalizeCoachCertificates(certificates);
      if (Array.isArray(honors)) coach.honors = honors;
      if (Array.isArray(caseStudies)) coach.caseStudies = caseStudies;
      if (Array.isArray(careerTimeline)) coach.careerTimeline = careerTimeline;
      if (Array.isArray(gymClasses)) coach.gymClasses = gymClasses;

      if (Array.isArray(packages)) {
        coach.packages = packages.map((p, idx) => ({
          id: p.id || `pkg_${idx + 1}_${crypto.randomBytes(3).toString('hex')}`,
          name: text(p.name || p.title || 'پکیج مربیگری'),
          title: text(p.name || p.title || 'پکیج مربیگری'),
          description: text(p.description || p.desc || ''),
          desc: text(p.description || p.desc || ''),
          category: p.category || 'workout',
          price: Number(p.price) || 0,
          discount: Number(p.discount) || 0,
          discountActive: Boolean(p.discountActive),
          active: p.active !== false,
          period: p.period || 'ماهانه',
          updatedAt: new Date().toISOString(),
        }));

        // Auto update legacy prices if found
        const sessionPkg = coach.packages.find(p => p.id === 'single_session' || p.category === 'private_session');
        if (sessionPkg && sessionPkg.price) coach.sessionPrice = sessionPkg.price;
        const monthlyPkg = coach.packages.find(p => p.id === 'monthly_plan' || p.category === 'combo');
        if (monthlyPkg && monthlyPkg.price) coach.monthlyPackagePrice = monthlyPkg.price;
        const vipPkg = coach.packages.find(p => p.id === 'vip_coaching' || p.category === 'vip');
        if (vipPkg && vipPkg.price) coach.vipPackagePrice = vipPkg.price;
      }

      coach.updatedAt = new Date().toISOString();
      saveDb();
      json(res, 200, { ok: true, coach });
    },

    'POST /api/coach/profile-request': async (req, res) => {
      const body = await readBody(req);
      const { coachId, changes } = body;
      db.coaches = db.coaches || [];
      let coach = db.coaches.find(c => c.id === coachId || (body.userId && c.userId === body.userId));
      if (!coach) {
        if (!body.userId && !coachId) return json(res, 400, { error: 'شناسه مربی یا کاربر الزامی است' });
        const id = coachId || 'c_' + (body.userId || crypto.randomBytes(4).toString('hex'));
        coach = {
          id,
          userId: body.userId,
          name: text(body.name || (changes && changes.name) || 'مربی جدید'),
          specialty: text((changes && changes.specialty) || 'بدنسازی و فیتنس'),
          status: 'pending',
          showInDedicatedSheet: false,
          hasPendingUpdate: true,
          photoUrl: text((changes && changes.photoUrl) || ''),
          cardPhotoUrl: text((changes && changes.cardPhotoUrl) || ''),
          experienceYears: Number(changes && changes.experienceYears) || 0,
          classesCount: Number(changes && changes.classesCount) || 0,
          onlineTrainees: Number(changes && changes.onlineTrainees) || 0,
          virtualUsersCount: Number(changes && changes.virtualUsersCount) || 0,
          bio: text((changes && changes.bio) || ''),
          phone: text((changes && changes.phone) || ''),
          email: text((changes && changes.email) || ''),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        db.coaches.push(coach);
        if (body.userId && db.users) {
          const u = db.users.find(x => x.id === body.userId);
          if (u) {
            u.coachId = id;
            u.isCoach = true;
            if (u.tier !== 'coach') u.tier = 'coach';
          }
        }
      }

      db.coachProfileRequests = db.coachProfileRequests || [];
      const requestId = 'cpr_' + crypto.randomBytes(4).toString('hex');
      const isApp = Boolean(body.isApplication || (changes && changes.isApplication));
      if (isApp) coach.isApplication = true;
      const requestRecord = {
        id: requestId,
        coachId: coach.id,
        userId: body.userId || coach.userId || undefined,
        isApplication: isApp,
        coachName: text((changes && changes.name) || coach.name),
        coachSpecialty: text((changes && changes.specialty) || coach.specialty),
        coachPhotoUrl: coach.photoUrl || coach.avatarUrl || '',
        submittedAt: new Date().toISOString(),
        status: 'pending',
        changes: {
          name: changes.name !== undefined ? text(changes.name) : coach.name,
          category: changes.category !== undefined ? text(changes.category) : (coach.category || 'crossfit'),
          location: changes.location !== undefined ? text(changes.location) : (coach.location || ''),
          maxCapacity: changes.maxCapacity !== undefined ? Number(changes.maxCapacity) || 20 : (coach.maxCapacity || 20),
          experienceYears: changes.experienceYears !== undefined ? Number(changes.experienceYears) || 0 : coach.experienceYears,
          classesCount: changes.classesCount !== undefined ? Number(changes.classesCount) || 0 : coach.classesCount,
          onlineTrainees: changes.onlineTrainees !== undefined ? Number(changes.onlineTrainees) || 0 : coach.onlineTrainees,
          virtualUsersCount: changes.virtualUsersCount !== undefined ? Number(changes.virtualUsersCount) || 0 : coach.virtualUsersCount,
          photoUrl: changes.photoUrl !== undefined ? text(changes.photoUrl) : (coach.photoUrl || ''),
          cardPhotoUrl: changes.cardPhotoUrl !== undefined ? text(changes.cardPhotoUrl) : (coach.cardPhotoUrl || ''),
          showInDedicatedSheet: changes.showInDedicatedSheet !== undefined ? Boolean(changes.showInDedicatedSheet) : (coach.showInDedicatedSheet !== false),
          bio: changes.bio !== undefined ? text(changes.bio) : (coach.bio || ''),
          aboutStructured: changes.aboutStructured && typeof changes.aboutStructured === 'object' ? changes.aboutStructured : coach.aboutStructured,
          specialty: changes.specialty !== undefined ? text(changes.specialty) : (coach.specialty || ''),
          phone: changes.phone !== undefined ? text(changes.phone) : (coach.phone || ''),
          email: changes.email !== undefined ? text(changes.email) : (coach.email || ''),
          instagram: changes.instagram !== undefined ? text(changes.instagram) : (coach.instagram || ''),
          telegram: changes.telegram !== undefined ? text(changes.telegram) : (coach.telegram || ''),
          whatsapp: changes.whatsapp !== undefined ? text(changes.whatsapp) : (coach.whatsapp || ''),
          bale: changes.bale !== undefined ? text(changes.bale) : (coach.bale || ''),
          tiktok: changes.tiktok !== undefined ? text(changes.tiktok) : (coach.tiktok || ''),
          sessionPrice: changes.sessionPrice !== undefined ? Number(changes.sessionPrice) || 0 : coach.sessionPrice,
          monthlyPackagePrice: changes.monthlyPackagePrice !== undefined ? Number(changes.monthlyPackagePrice) || 0 : coach.monthlyPackagePrice,
          vipPackagePrice: changes.vipPackagePrice !== undefined ? Number(changes.vipPackagePrice) || 0 : coach.vipPackagePrice,
          services: Array.isArray(changes.services) ? changes.services : (coach.services || []),
          packages: Array.isArray(changes.packages) ? changes.packages : (coach.packages || []),
          honors: Array.isArray(changes.honors) ? changes.honors : (coach.honors || []),
          caseStudies: Array.isArray(changes.caseStudies) ? changes.caseStudies : (coach.caseStudies || []),
          careerTimeline: Array.isArray(changes.careerTimeline) ? changes.careerTimeline : (coach.careerTimeline || []),
          gymClasses: Array.isArray(changes.gymClasses) ? changes.gymClasses : (coach.gymClasses || []),
          certificates: Array.isArray(changes.certificates) ? changes.certificates : (coach.certificates || []),
          gallery: Array.isArray(changes.gallery) ? normalizeCoachGallery(changes.gallery) : (coach.gallery || []),
        },
      };

      db.coachProfileRequests.push(requestRecord);
      coach.hasPendingUpdate = true;
      saveDb();
      json(res, 200, { ok: true, request: requestRecord, coach });
    },

    'POST /api/coach/media/upload': async (req, res) => {
      const body = await readBody(req, 25 * 1024 * 1024);
      const dataUri = body.data || body.file;
      if (!dataUri || typeof dataUri !== 'string') {
        return json(res, 400, { error: 'محتوای فایل ارسالی معتبر نیست' });
      }
      const match = /^data:([a-zA-Z0-9/+-]+);base64,(.+)$/.exec(dataUri);
      if (!match) {
        return json(res, 400, { error: 'فرمت Base64 فایل نامعتبر است' });
      }
      const mime = match[1].toLowerCase();
      const buffer = Buffer.from(match[2], 'base64');
      if (buffer.length > 20 * 1024 * 1024) {
        return json(res, 400, { error: 'حجم فایل نباید بیش از ۲۰ مگابایت باشد' });
      }
      const extMap = {
        'video/mp4': 'mp4',
        'video/webm': 'webm',
        'image/webp': 'webp',
        'image/jpeg': 'jpg',
        'image/jpg': 'jpg',
        'image/png': 'png',
        'image/gif': 'gif',
        'application/pdf': 'pdf',
      };
      const ext = extMap[mime];
      if (!ext) {
        return json(res, 400, { error: 'فرمت فایل پشتیبانی نمی‌شود (فقط عکس‌های JPG، PNG، WebP، GIF یا اسناد PDF)' });
      }
      const hash = crypto.createHash('sha256').update(buffer).digest('hex').slice(0, 16);
      const sanitizedName = text(body.name || 'coach_media').trim().replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 30);
      const filename = `${sanitizedName}_${hash}.${ext}`;
      const targetPath = path.join(EXERCISE_MEDIA_DIR, filename);
      atomicWrite(targetPath, buffer);
      json(res, 200, {
        ok: true,
        filename,
        url: `/api/exercise-media/${filename}`,
        size: buffer.length,
        mime,
      });
    },

    'GET /api/coach/profile-request': async (req, res) => {
      const url = new URL(req.url, 'http://localhost');
      const coachId = url.searchParams.get('coachId') || '';
      const userId = url.searchParams.get('userId') || '';
      db.coachProfileRequests = db.coachProfileRequests || [];
      const list = coachId || userId
        ? db.coachProfileRequests.filter(r => (coachId && r.coachId === coachId) || (userId && r.userId === userId))
        : db.coachProfileRequests;
      const latest = list.slice(-1)[0] || null;
      json(res, 200, { request: latest, requests: list });
    },

    'GET /api/coach/subscriptions': async (req, res) => {
      const url = new URL(req.url, 'http://localhost');
      const coachId = url.searchParams.get('coachId') || '';
      db.coachRequests = db.coachRequests || [];

      // Filter requests for this coach
      let list = coachId ? db.coachRequests.filter(r => r.coachId === coachId) : db.coachRequests;

      // Convert requests to unified subscription history items
      let subscriptions = list.map(r => {
        const origPrice = Number(r.price) || 1200000;
        const disc = Number(r.discount) || 0;
        return {
          id: r.id,
          coachId: r.coachId,
          coachName: r.coachName,
          traineeId: r.userId,
          traineeName: r.userName || 'ورزشکار بیوپاد',
          traineePhone: r.userPhone || '—',
          packageId: r.packageId || 'monthly_plan',
          packageName: r.packageTitle || 'پکیج ماهانه برنامه تمرینی و تغذیه',
          originalPrice: origPrice,
          discount: disc,
          finalPrice: Math.max(0, origPrice - disc),
          status: r.status || 'pending',
          startDate: r.createdAt ? r.createdAt.slice(0, 10) : new Date().toISOString().slice(0, 10),
          endDate: r.reviewedAt ? new Date(new Date(r.reviewedAt).getTime() + 30*86400000).toISOString().slice(0, 10) : '—',
          createdAt: r.createdAt || new Date().toISOString(),
          note: r.note || '',
        };
      });

      // If empty, provide seed subscriptions for display demonstration
      if (subscriptions.length === 0 && coachId) {
        const coach = (db.coaches || []).find(c => c.id === coachId);
        const coachName = coach?.name || 'مربی';
        subscriptions = [
          {
            id: 'sub_seed_1',
            coachId,
            coachName,
            traineeId: 'tr_101',
            traineeName: 'امیرحسین رضایی',
            traineePhone: '۰۹۱۲۴۴۵۵۶۶۷',
            packageId: 'monthly_plan',
            packageName: 'پکیج ماهانه برنامه تمرینی و تغذیه',
            originalPrice: 1400000,
            discount: 200000,
            finalPrice: 1200000,
            status: 'active',
            startDate: '۱۴۰۴/۱۱/۰۱',
            endDate: '۱۴۰۴/۱۲/۰۱',
            createdAt: new Date(Date.now() - 5 * 86400000).toISOString(),
            note: 'هدف: کات عضلانی و کاهش چربی',
          },
          {
            id: 'sub_seed_2',
            coachId,
            coachName,
            traineeId: 'tr_102',
            traineeName: 'مریم صادقی',
            traineePhone: '۰۹۳۵۲۲۳۳۴۴۵',
            packageId: 'vip_coaching',
            packageName: 'کوچینگ VIP تمام‌عیار بیوپاد',
            originalPrice: 2800000,
            discount: 0,
            finalPrice: 2800000,
            status: 'active',
            startDate: '۱۴۰۴/۱۰/۱۵',
            endDate: '۱۴۰۴/۱۱/۱۵',
            createdAt: new Date(Date.now() - 20 * 86400000).toISOString(),
            note: 'پایش بیومتریک روزانه و چت مستقیم',
          },
          {
            id: 'sub_seed_3',
            coachId,
            coachName,
            traineeId: 'tr_103',
            traineeName: 'پویا مرادی',
            traineePhone: '۰۹۱۸۱۱۱۲۲۳۳',
            packageId: 'single_session',
            packageName: 'جلسه تمرینی خصوصی (آنلاین/حضوری)',
            originalPrice: 400000,
            discount: 50000,
            finalPrice: 350000,
            status: 'expired',
            startDate: '۱۴۰۴/۰۹/۱۰',
            endDate: '۱۴۰۴/۰۹/۱۱',
            createdAt: new Date(Date.now() - 45 * 86400000).toISOString(),
            note: 'اصلاح فرم اسکوات و ددلیفت',
          },
        ];
      }

      json(res, 200, { subscriptions });
    },

    'GET /api/coach/challenges': async (req, res) => {
      const url = new URL(req.url, 'http://localhost');
      const coachId = url.searchParams.get('coachId') || '';
      db.challenges = db.challenges || [];
      const list = coachId
        ? db.challenges.filter(c => c.coachId === coachId)
        : db.challenges.filter(c => c.creatorType === 'coach');
      json(res, 200, { challenges: list });
    },

    'POST /api/coach/challenges': async (req, res) => {
      const body = await readBody(req);
      const {
        coachId,
        coachName,
        title,
        description,
        category,
        targetValue,
        targetUnit,
        exerciseId,
        exerciseName,
        durationDays,
        traineeIds,
        badgeTitle,
        rewardPoints,
      } = body;

      if (!title) return json(res, 400, { error: 'Challenge title is required' });

      db.challenges = db.challenges || [];
      const id = 'ch_coach_' + crypto.randomBytes(4).toString('hex');
      const coach = (db.coaches || []).find(c => c.id === coachId);

      const newChallenge = {
        id,
        title: text(title),
        description: text(description || ''),
        category: category || 'workout_count',
        creatorType: 'coach',
        coachId: coachId || coach?.id || 'c_1',
        coachName: coachName || coach?.name || 'مربی اختصاصی',
        coachPhoto: coach?.photoUrl || null,
        targetValue: Number(targetValue) || 10,
        targetUnit: text(targetUnit || 'جلسه'),
        exerciseId: exerciseId || null,
        exerciseName: exerciseName ? text(exerciseName) : null,
        startDate: new Date().toISOString(),
        endDate: new Date(Date.now() + (Number(durationDays) || 30) * 86400000).toISOString(),
        durationDays: Number(durationDays) || 30,
        rewardPoints: Number(rewardPoints) || 300,
        badgeTitle: text(badgeTitle || 'ستاره چالش مربی'),
        isPublic: false,
        traineeIds: Array.isArray(traineeIds) && traineeIds.length > 0 ? traineeIds : ['tr_1', 'u_1', 'guest'],
        participants: [],
        createdAt: new Date().toISOString(),
      };

      db.challenges.unshift(newChallenge);
      saveDb();
      json(res, 200, { ok: true, challenge: newChallenge });
    },

    'POST /api/coach/challenges/delete': async (req, res) => {
      const body = await readBody(req);
      const { id } = body;
      db.challenges = db.challenges || [];
      const idx = db.challenges.findIndex(c => c.id === id);
      if (idx >= 0) {
        db.challenges.splice(idx, 1);
        saveDb();
      }
      json(res, 200, { ok: true });
    },

    /* Coach-created 30-day challenge packages. A submission is not part of the public catalog
       until an admin approves it; on approval the admin module copies it into
       db.thirtyDayChallenges as a normal challenge card with a price and the coach attribution. */
    'GET /api/coach/thirty-day-challenges': async (req, res) => {
      const url = new URL(req.url, 'http://localhost');
      const coachId = url.searchParams.get('coachId') || '';
      db.thirtyDayChallengeSubmissions = db.thirtyDayChallengeSubmissions || [];
      const submissions = coachId
        ? db.thirtyDayChallengeSubmissions.filter(s => s.coachId === coachId)
        : db.thirtyDayChallengeSubmissions;
      json(res, 200, { submissions });
    },

    'POST /api/coach/thirty-day-challenges/submit': async (req, res) => {
      const body = await readBody(req);
      const coachId = text(body.coachId || '').trim();
      const userId = text(body.userId || '').trim();
      if (!coachId && !userId) return json(res, 400, { error: 'شناسه مربی الزامی است' });

      const coach = (db.coaches || []).find(c => c.id === coachId || (userId && c.userId === userId));
      if (!coach) return json(res, 404, { error: 'مربی یافت نشد' });

      const title = text(body.title || '').trim();
      if (!title) return json(res, 400, { error: 'عنوان چالش الزامی است' });

      const safeUrl = value => {
        const raw = text(value || '').trim();
        return /^(https?:\/\/|\/)/.test(raw) ? raw.slice(0, 500) : '';
      };
      const cleanList = (arr, max = 12) =>
        Array.isArray(arr) ? arr.map(x => text(x || '').trim()).filter(Boolean).slice(0, max) : [];
      const num = (value, fallback) => {
        const n = Number(value);
        return Number.isFinite(n) && n >= 0 ? n : fallback;
      };

      db.thirtyDayChallengeSubmissions = db.thirtyDayChallengeSubmissions || [];
      const now = new Date().toISOString();
      const existing = body.id
        ? (db.thirtyDayChallengeSubmissions.find(s => s.id === body.id) || null)
        : null;
      if (body.id && !existing) return json(res, 404, { error: 'درخواست یافت نشد' });
      if (existing && existing.coachId !== coach.id) {
        return json(res, 403, { error: 'این درخواست متعلق به مربی دیگری است' });
      }
      if (existing && existing.status === 'approved') {
        return json(res, 409, { error: 'چالش تایید‌شده قابل ویرایش نیست؛ برای تغییر با ادمین هماهنگ کنید' });
      }

      const fields = {
        coachId: coach.id,
        coachName: coach.name || text(body.coachName || 'مربی بیوپاد'),
        coachPhoto: coach.photoUrl || coach.avatarUrl || '',
        title: title.slice(0, 150),
        subtitle: text(body.subtitle || '').trim().slice(0, 300),
        badge: text(body.badge || '').trim().slice(0, 40),
        badgeTone: text(body.badgeTone || 'amber').slice(0, 20),
        category: text(body.category || 'general').slice(0, 30),
        categoryLabel: text(body.categoryLabel || '').trim().slice(0, 60),
        level: text(body.level || '').trim().slice(0, 60),
        durationDays: Math.min(120, Math.max(7, Math.round(num(body.durationDays, 30)))),
        daysPerWeek: Math.min(7, Math.max(1, num(body.daysPerWeek, 4))),
        sessionMinutes: Math.min(180, Math.max(5, num(body.sessionMinutes, 30))),
        participantsCount: Math.min(10000000, Math.max(0, Math.round(num(body.participantsCount, 0)))),
        equipment: text(body.equipment || '').trim().slice(0, 120),
        price: Math.round(num(body.price, 0)),
        image: safeUrl(body.image),
        gif: safeUrl(body.gif),
        videoUrl: safeUrl(body.videoUrl),
        accentColor: /^#[0-9a-fA-F]{6}$/.test(String(body.accentColor || '')) ? body.accentColor : '#f59e0b',
        gradient: text(body.gradient || '').slice(0, 120),
        tags: cleanList(body.tags),
        highlights: cleanList(body.highlights),
        targetAudience: cleanList(body.targetAudience, 8),
        expectedOutcome: text(body.expectedOutcome || '').trim().slice(0, 300),
        coachNote: text(body.coachNote || '').trim().slice(0, 600),
        nutritionNote: text(body.nutritionNote || '').trim().slice(0, 500),
        faqs: Array.isArray(body.faqs)
          ? body.faqs.slice(0, 8).map(f => ({
              q: text(f?.q || '').trim().slice(0, 180),
              a: text(f?.a || '').trim().slice(0, 500),
            })).filter(f => f.q && f.a)
          : (Array.isArray(existing?.faqs) ? existing.faqs : []),
        program: body.program !== undefined
          ? normalizeChallengeProgram(body.program)
          : normalizeChallengeProgram(existing?.program),
        attachments: body.attachments !== undefined
          ? (Array.isArray(body.attachments) ? body.attachments.slice(0, 20).map(a => ({
              id: text(a?.id || '').slice(0, 40) || 'att_' + crypto.randomBytes(4).toString('hex'),
              title: text(a?.title || '').trim().slice(0, 160) || 'فایل ضمیمه',
              url: safeUrl(a?.url),
              description: text(a?.description || '').trim().slice(0, 500),
              type: text(a?.type || 'pdf').slice(0, 30),
              isPreview: !!a?.isPreview,
            })).filter(a => a.url) : [])
          : (Array.isArray(existing?.attachments) ? existing.attachments : []),
      };

      let submission;
      if (existing) {
        Object.assign(existing, fields, {
          status: 'pending',
          adminNote: '',
          submittedAt: now,
          updatedAt: now,
        });
        submission = existing;
      } else {
        submission = {
          id: 'chsub_' + crypto.randomBytes(4).toString('hex'),
          ...fields,
          status: 'pending',
          adminNote: '',
          submittedAt: now,
          updatedAt: now,
        };
        db.thirtyDayChallengeSubmissions.unshift(submission);
      }

      saveDb();
      json(res, 200, { ok: true, submission });
    },

    'POST /api/coach/thirty-day-challenges/withdraw': async (req, res) => {
      const body = await readBody(req);
      db.thirtyDayChallengeSubmissions = db.thirtyDayChallengeSubmissions || [];
      const submission = db.thirtyDayChallengeSubmissions.find(s => s.id === body.id);
      if (!submission) return json(res, 404, { error: 'درخواست یافت نشد' });
      if (submission.status === 'approved') {
        return json(res, 409, { error: 'چالش تایید‌شده را نمی‌توان حذف کرد' });
      }
      if (body.coachId && submission.coachId !== body.coachId) {
        return json(res, 403, { error: 'دسترسی غیرمجاز' });
      }
      db.thirtyDayChallengeSubmissions = db.thirtyDayChallengeSubmissions.filter(s => s.id !== submission.id);
      saveDb();
      json(res, 200, { ok: true });
    },

    'GET /api/coach/package-config': async (req, res) => {
      json(res, 200, { ok: true, config: db.coachPackageConfig || null });
    },

    'GET /api/coach/my-subscription': async (req, res) => {
      const user = readSession(req);
      const url = new URL(req.url, 'http://localhost');
      const coachId = url.searchParams.get('coachId') || user?.coachId || '';
      const coach = (db.coaches || []).find(c =>
        c.id === coachId ||
        (user?.id && c.userId === user.id) ||
        (user?.phone && c.phone === user.phone)
      );
      if (!coach) return json(res, 404, { ok: false, error: 'مربی یافت نشد' });

      const config = db.coachPackageConfig || {};
      const proQuotaCfg = config.proQuota || { workoutPlans: 6, dietPlans: 2, supplementPlans: 2, questionnaires: 10, discountPct: 50 };

      if (!coach.subscription) {
        coach.subscription = {
          tier: 'pay_per_send',
          cycle: 'none',
          status: 'free',
          startDate: coach.joinDate || new Date().toISOString(),
          expiresAt: null,
          quota: {
            workoutPlans: { used: 0, max: proQuotaCfg.workoutPlans || 6 },
            dietPlans: { used: 0, max: proQuotaCfg.dietPlans || 2 },
            supplementPlans: { used: 0, max: proQuotaCfg.supplementPlans || 2 },
            questionnaires: { used: 0, max: proQuotaCfg.questionnaires || 10 },
            resetAt: null,
          },
          invoices: [],
          sendsHistory: [],
        };
      } else {
        coach.subscription.quota = coach.subscription.quota || {
          workoutPlans: { used: 0, max: proQuotaCfg.workoutPlans || 6 },
          dietPlans: { used: 0, max: proQuotaCfg.dietPlans || 2 },
          supplementPlans: { used: 0, max: proQuotaCfg.supplementPlans || 2 },
          questionnaires: { used: 0, max: proQuotaCfg.questionnaires || 10 },
        };
      }

      if (coach.subscription.tier === 'pro' && coach.subscription.expiresAt) {
        if (new Date(coach.subscription.expiresAt).getTime() <= Date.now()) {
          const expiredAt = coach.subscription.expiresAt;
          coach.subscription.tier = 'pay_per_send';
          coach.subscription.status = 'expired';
          coach.subscription.events = [
            {
              id: 'sev_' + crypto.randomBytes(3).toString('hex'),
              type: 'expire',
              at: new Date().toISOString(),
              tier: 'pay_per_send',
              cycle: 'none',
              days: 0,
              amount: 0,
              by: '',
              source: 'system',
              expiresAt: expiredAt,
            },
            ...(coach.subscription.events || []),
          ].slice(0, 60);
          saveDb();
        }
      }

      const traineeCount = (db.trainees || []).filter(t => t.coachId === coach.id).length;
      const freeCap = Number(config?.freeQuota?.trainees ?? 10);
      const isPro = coach.subscription.tier === 'pro';

      json(res, 200, {
        ok: true,
        coachId: coach.id,
        coachName: coach.name,
        subscription: coach.subscription,
        traineeCount,
        traineeLimit: isPro ? null : freeCap,
        config: db.coachPackageConfig || null,
      });
    },

    'POST /api/coach/subscription/upgrade': async (req, res) => {
      const user = readSession(req);
      const body = await readBody(req);
      const coachId = body.coachId || user?.coachId || '';
      const coach = (db.coaches || []).find(c =>
        c.id === coachId ||
        (user?.id && c.userId === user.id) ||
        (user?.phone && c.phone === user.phone)
      );
      if (!coach) return json(res, 404, { ok: false, error: 'مربی یافت نشد' });

      const targetTier = (body.tier || 'pro').toLowerCase();
      const cycle = body.cycle || 'monthly';
      const config = db.coachPackageConfig || {};
      const proQuotaCfg = config.proQuota || { workoutPlans: 6, dietPlans: 2, supplementPlans: 2, questionnaires: 10, discountPct: 50 };
      const pricing = config.pricing || {};

      coach.subscription = coach.subscription || {};
      const now = Date.now();

      if (targetTier === 'pro') {
        const days = cycle === 'halfYear' ? 180 : 30;
        const baseExpiry = (coach.subscription.expiresAt && new Date(coach.subscription.expiresAt).getTime() > now)
          ? new Date(coach.subscription.expiresAt).getTime()
          : now;
        const newExpiry = new Date(baseExpiry + days * 86400000).toISOString();

        const amount = cycle === 'halfYear'
          ? (pricing.proHalfYear?.totalFestival || 799200)
          : (pricing.proMonthly?.festival || 159200);

        // Renewing a live plan stacks the new days on top of the current expiry.
        const hadActivePro = coach.subscription.tier === 'pro' && Boolean(coach.subscription.expiresAt && new Date(coach.subscription.expiresAt).getTime() > now);
        coach.subscription.tier = 'pro';
        coach.subscription.cycle = cycle;
        coach.subscription.periodStartedAt = new Date(baseExpiry).toISOString();
        coach.subscription.status = 'active';
        coach.subscription.expiresAt = newExpiry;
        coach.subscription.updatedAt = new Date().toISOString();

        coach.subscription.quota = {
          workoutPlans: { used: 0, max: proQuotaCfg.workoutPlans || 6 },
          dietPlans: { used: 0, max: proQuotaCfg.dietPlans || 2 },
          supplementPlans: { used: 0, max: proQuotaCfg.supplementPlans || 2 },
          questionnaires: { used: 0, max: proQuotaCfg.questionnaires || 10 },
          resetAt: newExpiry,
        };

        const invoiceId = 'inv_c_' + crypto.randomBytes(3).toString('hex');
        const invoice = {
          id: invoiceId,
          title: `اشتراک PRO مربیان (${cycle === 'halfYear' ? '۶ ماهه یکجا' : '۱ ماهه'} - تخفیف جشنواره ۲۰٪)`,
          amount,
          date: new Date().toISOString().slice(0, 10),
          status: 'paid',
          refId: 'PAY-' + Math.floor(100000 + Math.random() * 900000),
          tier: 'pro',
          cycle,
        };
        coach.subscription.invoices = [invoice, ...(coach.subscription.invoices || [])];
        coach.subscription.events = [
          {
            id: 'sev_' + crypto.randomBytes(3).toString('hex'),
            type: hadActivePro ? 'renew' : 'purchase',
            at: new Date().toISOString(),
            tier: 'pro',
            cycle,
            days,
            amount,
            by: coach.name,
            source: 'coach',
            expiresAt: newExpiry,
            invoiceId,
          },
          ...(coach.subscription.events || []),
        ].slice(0, 60);

        saveDb();
        return json(res, 200, {
          ok: true,
          message: 'اشتراک PRO مربی با موفقیت فعال شد!',
          subscription: coach.subscription,
          invoice,
        });
      } else {
        const previousExpiresAt = coach.subscription.expiresAt || null;
        coach.subscription.tier = 'pay_per_send';
        coach.subscription.cycle = 'none';
        coach.subscription.status = 'free';
        coach.subscription.expiresAt = null;
        coach.subscription.updatedAt = new Date().toISOString();
        coach.subscription.events = [
          {
            id: 'sev_' + crypto.randomBytes(3).toString('hex'),
            type: 'revoke',
            at: new Date().toISOString(),
            tier: 'pay_per_send',
            cycle: 'none',
            days: 0,
            amount: 0,
            by: coach.name,
            source: 'coach',
            expiresAt: null,
            previousExpiresAt,
          },
          ...(coach.subscription.events || []),
        ].slice(0, 60);
        saveDb();
        return json(res, 200, {
          ok: true,
          message: 'پلن مربی به پرداخت به ازای ارسال تغییر یافت.',
          subscription: coach.subscription,
        });
      }
    },

    'POST /api/coach/subscription/request-pro': async (req, res) => {
      const user = readSession(req);
      const body = await readBody(req);
      const coachId = body.coachId || user?.coachId || '';
      const coach = (db.coaches || []).find(c =>
        c.id === coachId ||
        (user?.id && c.userId === user.id) ||
        (user?.phone && c.phone === user.phone)
      );
      if (!coach) return json(res, 404, { ok: false, error: 'مربی یافت نشد' });

      db.coachSubscriptionRequests = db.coachSubscriptionRequests || [];
      const pending = db.coachSubscriptionRequests.find(r => r.coachId === coach.id && r.status === 'pending');
      if (pending) {
        return json(res, 409, { ok: false, error: 'در حال حاضر یک درخواست در انتظار بررسی برای شما ثبت شده است', request: pending });
      }

      const cycle = body.cycle || 'monthly';
      const config = db.coachPackageConfig || {};
      const pricing = config.pricing || {};
      const festivalActive = Boolean(config.festival?.active);
      const defaultAmount = cycle === 'halfYear'
        ? (festivalActive ? (pricing.proHalfYear?.totalFestival || 1200000) : (pricing.proHalfYear?.totalBase || 1450000))
        : (festivalActive ? (pricing.proMonthly?.festival || 232000) : (pricing.proMonthly?.base || 290000));
      const amount = Number(body.amount) || defaultAmount;

      const newReq = {
        id: 'csr_' + crypto.randomBytes(4).toString('hex'),
        coachId: coach.id,
        coachName: coach.name || 'بدون نام',
        coachPhone: coach.phone || '',
        cycle,
        amount,
        receiptImage: body.receiptImage || body.image || '',
        refNumber: String(body.refNumber || '').trim(),
        note: String(body.note || '').trim(),
        status: 'pending',
        createdAt: new Date().toISOString(),
      };

      db.coachSubscriptionRequests.unshift(newReq);
      saveDb();
      return json(res, 200, { ok: true, message: 'درخواست با موفقیت ثبت شد و در صف بررسی ادمین قرار گرفت', request: newReq });
    },

    'GET /api/coach/subscription/my-request': async (req, res) => {
      const user = readSession(req);
      const coachId = user?.coachId || '';
      const coach = (db.coaches || []).find(c =>
        c.id === coachId ||
        (user?.id && c.userId === user.id) ||
        (user?.phone && c.phone === user.phone)
      );
      if (!coach) return json(res, 404, { ok: false, error: 'مربی یافت نشد' });

      db.coachSubscriptionRequests = db.coachSubscriptionRequests || [];
      const myRequests = db.coachSubscriptionRequests.filter(r => r.coachId === coach.id);
      const pending = myRequests.find(r => r.status === 'pending');
      const latest = pending || myRequests[0] || null;

      return json(res, 200, { ok: true, request: latest, hasPending: Boolean(pending) });
    },

    'POST /api/coach/subscription/cancel-request': async (req, res) => {
      const user = readSession(req);
      const body = await readBody(req);
      const coachId = body.coachId || user?.coachId || '';
      const coach = (db.coaches || []).find(c =>
        c.id === coachId ||
        (user?.id && c.userId === user.id) ||
        (user?.phone && c.phone === user.phone)
      );
      if (!coach) return json(res, 404, { ok: false, error: 'مربی یافت نشد' });

      db.coachSubscriptionRequests = db.coachSubscriptionRequests || [];
      const reqItem = db.coachSubscriptionRequests.find(r =>
        (r.id === body.requestId || (!body.requestId && r.status === 'pending')) && r.coachId === coach.id
      );
      if (!reqItem) return json(res, 404, { ok: false, error: 'درخواست یافت نشد' });
      if (reqItem.status !== 'pending') return json(res, 400, { ok: false, error: 'تنها درخواست‌های در انتظار بررسی قابل لغو هستند' });

      reqItem.status = 'cancelled';
      reqItem.cancelledAt = new Date().toISOString();
      saveDb();
      return json(res, 200, { ok: true, message: 'درخواست لغو شد', request: reqItem });
    },

    'POST /api/coach/send-plan/charge': async (req, res) => {
      const user = readSession(req);
      const body = await readBody(req);
      const coachId = body.coachId || user?.coachId || '';
      const coach = (db.coaches || []).find(c =>
        c.id === coachId ||
        (user?.id && c.userId === user.id) ||
        (user?.phone && c.phone === user.phone)
      );
      if (!coach) return json(res, 404, { ok: false, error: 'مربی یافت نشد' });

      const traineeId = body.traineeId;
      const sendType = body.sendType || 'workout';
      const planTitle = body.title || 'برنامه ورزشی اختصاصی';
      const isFreeTemplate = Boolean(body.isFreeItem);

      const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;
      const config = db.coachPackageConfig || {};
      const isWorkoutOrDiet = sendType === 'workout' || sendType === 'diet';
      const pricingRule = isWorkoutOrDiet
        ? (config.pricing?.sendWorkoutDiet || { base: 99000, festival: 79200 })
        : (config.pricing?.sendSupplementQuiz || { base: 49000, festival: 39200 });

      const trainee = (db.trainees || []).find(t => t.id === traineeId);
      const lastSentRecord = trainee?.lastSends?.[sendType];
      const isWithinEditGrace = Boolean(
        lastSentRecord?.sentAt && (Date.now() - new Date(lastSentRecord.sentAt).getTime() <= THIRTY_DAYS_MS)
      );

      coach.subscription = coach.subscription || { tier: 'pay_per_send', quota: {}, invoices: [], sendsHistory: [] };
      const isPro = coach.subscription.tier === 'pro' && (!coach.subscription.expiresAt || new Date(coach.subscription.expiresAt).getTime() > Date.now());

      let chargedPrice = 0;
      let usedQuota = false;
      let chargeReason = 'standard_festival';

      if (isFreeTemplate) {
        chargedPrice = 0;
        chargeReason = 'free_general_item';
      } else if (isWithinEditGrace) {
        chargedPrice = 0;
        chargeReason = 'within_30_days_edit';
      } else {
        let quotaKey = 'workoutPlans';
        if (sendType === 'diet') quotaKey = 'dietPlans';
        else if (sendType === 'supplement') quotaKey = 'supplementPlans';
        else if (sendType === 'questionnaire') quotaKey = 'questionnaires';

        const quotaObj = coach.subscription.quota?.[quotaKey] || { used: 0, max: 0 };
        if (isPro && quotaObj.used < quotaObj.max) {
          quotaObj.used += 1;
          coach.subscription.quota[quotaKey] = quotaObj;
          usedQuota = true;
          const discountPct = config.proQuota?.discountPct || 50;
          chargedPrice = Math.round(pricingRule.festival * (1 - discountPct / 100));
          chargeReason = 'pro_discount_quota';
        } else {
          chargedPrice = pricingRule.festival;
          chargeReason = isPro ? 'pro_quota_exceeded' : 'pay_per_send';
        }
      }

      const sendRecord = {
        id: 'snd_' + crypto.randomBytes(3).toString('hex'),
        traineeId: traineeId || 'unknown',
        traineeName: trainee?.name || body.traineeName || 'شاگرد',
        sendType,
        planTitle,
        chargedPrice,
        chargeReason,
        usedQuota,
        sentAt: new Date().toISOString(),
      };
      coach.subscription.sendsHistory = [sendRecord, ...(coach.subscription.sendsHistory || [])].slice(0, 100);

      if (trainee) {
        trainee.lastSends = trainee.lastSends || {};
        trainee.lastSends[sendType] = {
          sentAt: sendRecord.sentAt,
          planTitle,
          sendRecordId: sendRecord.id,
        };
        trainee.lastPlanSentAt = sendRecord.sentAt;
      }

      saveDb();
      json(res, 200, {
        ok: true,
        chargedPrice,
        chargeReason,
        usedQuota,
        sendRecord,
        quota: coach.subscription.quota,
      });
    },

  };
}
