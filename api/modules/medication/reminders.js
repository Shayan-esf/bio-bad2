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
  return (mark === reminder.lastSent || date === reminder.lastSent) ? null : { date, mark, slotTime, expiresAt: timestamp + WINDOW };
}

export function createMedicationTick({ db, saveDb, sendPush }) {
  const inFlight = new Set();
  return async (now = Date.now()) => {
    const subscribed = new Set(db.subs.filter(sub => sub.platform !== 'android' || sub.prefs?.medication).map(sub => sub.userId));
    const clocks = new Map();
    const jobs = [];
    for (const user of db.users) {
      if (!subscribed.has(user.id) || user.banned || user.disabled) continue;
      for (const reminder of reminderList(user)) {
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
    }

    const sent = await Promise.all(jobs.map(async ({ user, reminder, slot }) => {
      try {
        const fa = { title: 'یادآوری دارو', body: 'زمان یکی از یادآوری‌های دارویی شما رسیده است.' };
        const en = { title: 'Medication reminder', body: 'One of your scheduled medication reminders is due.' };
        const stillActive = () => db.users.includes(user) && !user.banned && !user.disabled &&
          reminderList(user).some(row => row.id === reminder.id && row.time === reminder.time &&
            row.tz === reminder.tz && reminderDays(row).join(',') === reminderDays(reminder).join(',') &&
            row.active && row.push);
        const result = await sendPush(user.id, {
          ...(reminder.fa ? fa : en), fa, en, category: 'medication',
          tag: `medication-${reminder.id}-${slot.date}`,
          url: '#/nutrition?section=medications', expiresAt: slot.expiresAt,
        }, undefined, stillActive);
        if (!result.accepted || !db.users.includes(user)) return null;
        const current = reminderList(user).find(row => row.id === reminder.id);
        if (current?.time !== reminder.time || current.tz !== reminder.tz ||
            reminderDays(current).join(',') !== reminderDays(reminder).join(',')) return null;
        current.lastSent = slot.mark || slot.date;
        return current;
      } catch (error) {
        log.error('Medication push could not be sent', error.message);
        return null;
      } finally { inFlight.delete(reminder.id); }
    }));
    if (sent.some(Boolean)) {
      try { saveDb(); }
      catch (error) { log.error('Medication delivery marks could not be saved', error.message); }
    }
  };
}
