import { log } from '../../kernel/log.js';

const MINUTE = 60000;
const WINDOW = 10 * MINUTE;
export const reminderList = user => Array.isArray(user.medicationReminders) ? user.medicationReminders : [];
export const validTime = time => typeof time === 'string' && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time);
export const reminderTimes = reminder => {
  if (Array.isArray(reminder?.times) && reminder.times.length > 0) {
    return [...new Set(reminder.times.filter(validTime))].sort();
  }
  return validTime(reminder?.time) ? [reminder.time] : [];
};
// Weekdays use Date#getDay() indices (0 = Sunday … 6 = Saturday). A reminder written before
// this field existed has no `days`, and keeps firing every day.
export const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];
export const validDays = days => Array.isArray(days) && days.length > 0 && days.length <= 7 &&
  days.every(day => Number.isInteger(day) && day >= 0 && day <= 6) && new Set(days).size === days.length;
export const reminderDays = reminder => validDays(reminder?.days) ? reminder.days : ALL_DAYS;

export function validZone(tz) {
  if (typeof tz !== 'string' || tz.length > 64 || !tz) return false;
  try { new Intl.DateTimeFormat('en', { timeZone: tz }); return true; }
  catch { return false; }
}

function wallClock(tz, timestamp) {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  });
  const format = time => {
    const parts = Object.fromEntries(formatter.formatToParts(time).map(part => [part.type, part.value]));
    return Date.parse(`${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}:00Z`);
  };
  return { current: format(timestamp), at: format };
}

function dueSlot(reminder, clock, now, slotTime = reminder.time) {
  const [hours, minutes] = slotTime.split(':').map(Number);
  const day = 86400000;
  const today = Math.floor(clock.current / day) * day;
  let due = today + (hours * 60 + minutes) * MINUTE;
  if (due > clock.current) due -= day;
  const late = clock.current - due;
  const timestamp = Math.floor(now / MINUTE) * MINUTE - late;
  // Verify that this wall-clock minute existed before a daylight-saving jump.
  if (late >= WINDOW || reminder.armedAt >= timestamp + MINUTE || (late && clock.at(timestamp) !== due)) return null;
  const date = new Date(due).toISOString().slice(0, 10);
  if (!reminderDays(reminder).includes(new Date(due).getUTCDay())) return null;
  const mark = Array.isArray(reminder.times) && reminder.times.length > 1 ? `${date}@${slotTime}` : date;
  return (mark === reminder.lastSent || date === reminder.lastSent || reminder.sentSlots?.includes(mark)) ? null : { date, mark, slotTime, expiresAt: timestamp + WINDOW };
}

export function createMedicationTick({
  db,
  saveDb,
  sendPush,
  maxConcurrency = 16,
  maxJobsPerTick = 500,
  clockNow = () => Date.now(),
}) {
  const inFlight = new Set();
  const concurrency = Math.max(1, maxConcurrency);
  const jobCap = Math.max(1, maxJobsPerTick);

  return async (now = clockNow()) => {
    // Build per-tick O(1) lookup maps once instead of O(J*(U+S)) scans during dispatch (P01.3).
    const usersById = new Map();
    const subsByUserId = new Map();
    const subscribed = new Set();

    for (const sub of (db.subs || [])) {
      if (!sub?.userId) continue;
      let list = subsByUserId.get(sub.userId);
      if (!list) { list = []; subsByUserId.set(sub.userId, list); }
      list.push(sub);
      if (sub.platform !== 'android' || sub.prefs?.medication) subscribed.add(sub.userId);
    }

    const clocks = new Map();
    const jobs = [];
    for (const user of (db.users || [])) {
      if (!user?.id) continue;
      usersById.set(user.id, user);
      if (!subscribed.has(user.id) || user.banned || user.disabled) continue;
      for (const reminder of reminderList(user)) {
        if (jobs.length >= jobCap) break;
        if (!reminder.active || !reminder.push || inFlight.has(reminder.id)) continue;
        const slots = reminderTimes(reminder);
        if (!slots.length) continue;
        if (!clocks.has(reminder.tz)) {
          try { clocks.set(reminder.tz, wallClock(reminder.tz, now)); }
          catch { continue; }
        }
        const clock = clocks.get(reminder.tz);
        const slot = slots.map(t => dueSlot(reminder, clock, now, t)).find(Boolean);
        if (!slot) continue;
        inFlight.add(reminder.id);
        jobs.push({ user, reminder, slot });
      }
      if (jobs.length >= jobCap) break;
    }

    if (!jobs.length) return { queued: 0, sent: 0 };

    const lookupCtx = { usersById, subsByUserId };
    const tickStartReal = clockNow();
    let cursor = 0;
    let sentCount = 0;

    // Bounded worker pool prevents flooding memory/event-loop on top-of-the-hour spikes (P01.4).
    const worker = async () => {
      while (cursor < jobs.length) {
        const { user, reminder, slot } = jobs[cursor++];
        try {
          const effectiveNow = now + Math.max(0, clockNow() - tickStartReal);
          if (slot.expiresAt <= effectiveNow) continue;
          const fa = { title: 'یادآوری دارو', body: 'زمان یکی از یادآوری‌های دارویی شما رسیده است.' };
          const en = { title: 'Medication reminder', body: 'One of your scheduled medication reminders is due.' };
          const sameSchedule = row => row?.id === reminder.id && row.tz === reminder.tz &&
            reminderTimes(row).join(',') === reminderTimes(reminder).join(',') &&
            reminderDays(row).join(',') === reminderDays(reminder).join(',') && row.active && row.push;
          const stillActive = () => usersById.get(user.id) === user && db.users.includes(user) &&
            !user.banned && !user.disabled &&
            reminderList(user).some(sameSchedule);
          if (!stillActive()) continue;
          const result = await sendPush(user.id, {
            ...(reminder.fa ? fa : en), fa, en, category: 'medication',
            tag: `medication-${reminder.id}-${slot.date}`,
            url: '#/nutrition?section=medications', expiresAt: slot.expiresAt,
          }, undefined, stillActive, lookupCtx);
          if (!result?.accepted || !db.users.includes(user)) continue;
          const current = reminderList(user).find(row => row.id === reminder.id);
          if (!sameSchedule(current)) continue;
          // Preserve the legacy marker while tracking all six possible slots per local day.
          const accepted = [...(current.sentSlots || []), current.lastSent, slot.mark];
          current.sentSlots = [...new Set(accepted.filter(mark => mark?.startsWith(slot.date)))].slice(-6);
          current.lastSent = slot.mark;
          sentCount++;
        } catch (error) {
          log.error('Medication push could not be sent', error.message);
        } finally {
          inFlight.delete(reminder.id);
        }
      }
    };

    await Promise.all(Array.from({ length: Math.min(concurrency, jobs.length) }, worker));

    if (sentCount > 0) {
      try { saveDb(); }
      catch (error) { log.error('Medication delivery marks could not be saved', error.message); }
    }
    return { queued: jobs.length, sent: sentCount };
  };
}
