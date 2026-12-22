/* Pure input validators for medication dose, inventory, and nutrient fields. */

export const SEARCH_LIMIT = 12;
export const MAX_REMINDERS = 24;
export const DOSE_UNITS = new Set(['tablet', 'capsule', 'sachet', 'scoop', 'ml', 'drop', 'puff', 'injection', 'topical', 'unit']);
export const NON_COUNTABLE_DOSE_UNITS = new Set(['topical']);

export function parseDose(dose) {
  if (dose === undefined) return { ok: true, value: undefined };
  if (dose === null) return { ok: true, value: null };
  if (typeof dose !== 'object' || Array.isArray(dose)) return { ok: false };
  if (typeof dose.unit !== 'string' || !DOSE_UNITS.has(dose.unit)) return { ok: false };
  if (NON_COUNTABLE_DOSE_UNITS.has(dose.unit)) return { ok: true, value: { unit: dose.unit } };
  if (typeof dose.amount !== 'number' || !Number.isFinite(dose.amount) || dose.amount <= 0 || dose.amount > 10000) {
    return { ok: false };
  }
  return { ok: true, value: { unit: dose.unit, amount: Math.round(dose.amount * 100) / 100 } };
}

export function parseInventory(inventory) {
  if (inventory === undefined) return { ok: true, value: undefined };
  if (inventory === null) return { ok: true, value: null };
  if (typeof inventory !== 'object' || Array.isArray(inventory)) return { ok: false };
  const total = Number(inventory.total);
  if (!Number.isFinite(total) || total <= 0 || total > 10000) return { ok: false };
  const rawRemaining = inventory.remaining === undefined || inventory.remaining === null ? total : Number(inventory.remaining);
  if (!Number.isFinite(rawRemaining) || rawRemaining < 0 || rawRemaining > 10000) return { ok: false };
  const cleanTotal = Math.round(total * 100) / 100;
  const cleanRemaining = Math.min(cleanTotal, Math.round(rawRemaining * 100) / 100);
  return { ok: true, value: { total: cleanTotal, remaining: cleanRemaining } };
}

export function parseNutrients(nutrients) {
  if (nutrients === undefined) return { ok: true, value: undefined };
  if (nutrients === null) return { ok: true, value: null };
  if (typeof nutrients !== 'object' || Array.isArray(nutrients)) return { ok: false };
  const proteinPerUnit = nutrients.proteinPerUnit === undefined ? 0 : Number(nutrients.proteinPerUnit);
  const creatinePerUnit = nutrients.creatinePerUnit === undefined ? 0 : Number(nutrients.creatinePerUnit);
  if (!Number.isFinite(proteinPerUnit) || proteinPerUnit < 0 || proteinPerUnit > 500) return { ok: false };
  if (!Number.isFinite(creatinePerUnit) || creatinePerUnit < 0 || creatinePerUnit > 500) return { ok: false };
  const p = Math.round(proteinPerUnit * 10) / 10;
  const c = Math.round(creatinePerUnit * 10) / 10;
  if (p <= 0 && c <= 0) return { ok: true, value: null };
  return {
    ok: true,
    value: {
      ...(p > 0 ? { proteinPerUnit: p } : {}),
      ...(c > 0 ? { creatinePerUnit: c } : {}),
    },
  };
}

export function parseCourse(course) {
  if (course === undefined) return { ok: true, value: undefined };
  if (course === null) return { ok: true, value: null };
  if (typeof course !== 'object' || Array.isArray(course)) return { ok: false };
  const days = Math.round(Number(course.days));
  if (!Number.isFinite(days) || days < 1 || days > 365) return { ok: false };
  if (typeof course.startDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(course.startDate)) return { ok: false };
  if (typeof course.endDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(course.endDate)) return { ok: false };
  if (course.endDate < course.startDate) return { ok: false };
  return { ok: true, value: { days, startDate: course.startDate, endDate: course.endDate } };
}
export function parseTimes(times) {
  if (times === undefined) return { ok: true, value: undefined };
  if (times === null) return { ok: true, value: [] };
  if (!Array.isArray(times) || times.length > 6) return { ok: false };
  const valid = times.every(t => typeof t === 'string' && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(t));
  if (!valid) return { ok: false };
  return { ok: true, value: [...new Set(times)].sort() };
}

export const normalize = value => value.normalize('NFKC').toLowerCase()
  .replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/\p{M}/gu, '')
  .replace(/[\p{P}\p{Z}\s\u200c\u200dـ]+/gu, '');

let catalog;
