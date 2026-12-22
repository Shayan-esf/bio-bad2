/* Coach dashboard: trainees, solar desk, profile requests, challenges, and billing — thin assembler. */
import { hhmm, minutesOf, normalizeSolarSettings, overlaps } from './solar-suite.js';
import { coachSolarDeskRoutes } from './management-solar-desk.js';
import { coachSolarScheduleRoutes } from './management-solar-schedule.js';
import { coachProfileRoutes } from './management-profile.js';
import { coachChallengeRoutes } from './management-challenges.js';
import { coachBillingRoutes } from './management-billing.js';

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

  const ctx = {
    atomicWrite, crypto, db, EXERCISE_MEDIA_DIR, json, loadCheckinStore,
    normalizeCoachCertificates, normalizeCoachGallery, path, readBody,
    readSession, readState, saveDb, text, stateFile, invalidateStateCache,
    solarAccess, solarClash, solarSettings, solarText, makeBookedAppointment, lastVisitOf,
    SOLAR_DEVICE_LIST, SOLAR_DEVICE_NAMES,
  };
  return {
    ...coachSolarDeskRoutes(ctx),
    ...coachSolarScheduleRoutes(ctx),
    ...coachProfileRoutes(ctx),
    ...coachChallengeRoutes(ctx),
    ...coachBillingRoutes(ctx),
  };
}
