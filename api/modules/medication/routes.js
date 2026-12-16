import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { log } from '../../kernel/log.js';
import { ALL_DAYS, reminderDays, reminderList, validDays, validTime, validZone } from './reminders.js';
import { medicationIntakeStore } from './intake-store.js';
import { medicationBrands } from './brand-aliases.js';
import { checkRoutineInteractions, createInteractionIndex } from './ddinter.js';
import { extractNutrientTimingTips } from './nutrient-timing.js';

const SEARCH_LIMIT = 12;
const MAX_REMINDERS = 24;
const DOSE_UNITS = new Set(['tablet', 'capsule', 'sachet', 'scoop', 'ml', 'drop', 'puff', 'injection', 'topical', 'unit']);
const NON_COUNTABLE_DOSE_UNITS = new Set(['topical']);

function parseDose(dose) {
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

function parseInventory(inventory) {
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

function parseNutrients(nutrients) {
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
const normalize = value => value.normalize('NFKC').toLowerCase()
  .replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/\p{M}/gu, '')
  .replace(/[\p{P}\p{Z}\s\u200c\u200dـ]+/gu, '');

let catalog;
function medicationCatalog() {
  catalog ||= readFile(new URL('./catalog.json', import.meta.url), 'utf8')
    .then(text => JSON.parse(text).map(names => ({
      names,
      keys: [normalize(names.en), normalize(names.fa)],
      brands: (medicationBrands.get(names.en) || []).map(brand => ({
        brand,
        keys: [normalize(brand.en), normalize(brand.fa)],
      })),
    })))
    .catch(error => {
      catalog = null;
      throw error;
    });
  return catalog;
}

export async function searchMedications(raw) {
  if (raw.length > 80) return [];
  const query = normalize(raw);
  if (query.length < 2) return [];
  const exact = [], prefix = [], partial = [];
  for (const { names, keys, brands } of await medicationCatalog()) {
    const matchedBrand = brands.find(entry => entry.keys.includes(query)) ||
      brands.find(entry => entry.keys.some(key => key.startsWith(query))) ||
      brands.find(entry => entry.keys.some(key => key.includes(query)));
    const matchedKeys = matchedBrand ? [...keys, ...matchedBrand.keys] : keys;
    const bucket = matchedKeys.includes(query) ? exact
      : matchedKeys.some(key => key.startsWith(query)) ? prefix
      : matchedKeys.some(key => key.includes(query)) ? partial : null;
    if (bucket && bucket.length < SEARCH_LIMIT) {
      bucket.push(matchedBrand ? { ...names, brand: matchedBrand.brand } : names);
    }
  }
  return [...exact, ...prefix, ...partial].slice(0, SEARCH_LIMIT);
}

const queryParams = req => new URL(req.url, 'http://localhost').searchParams;
let interactionNames;
async function medicationInteractionNames() {
  if (!interactionNames) {
    const rows = await medicationCatalog();
    interactionNames = new Map(rows.flatMap(({ names, keys, brands }) =>
      [...keys, ...brands.flatMap(brand => brand.keys)].map(key => [key, names.en])));
  }
  return label => (interactionNames.get(normalize(label)) || label)
    .split('+').map(part => part.trim())
    .filter(Boolean).map(part => interactionNames.get(normalize(part)) || part);
}
const validDate = date => {
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const timestamp = Date.parse(date);
  return Number.isFinite(timestamp) && new Date(timestamp).toISOString().slice(0, 10) === date;
};

export function medicationRoutes({ json, readBody, sessionOf, localAdmin, isAdmin, saveDb, db, DATA }) {
  const intakeStore = medicationIntakeStore(DATA);
  const loadInteractions = createInteractionIndex(DATA);
  async function interactionContext() {
    try {
      const index = await loadInteractions();
      return index ? { index, resolveNames: await medicationInteractionNames() } : null;
    } catch (error) {
      log.error('Could not load the DDInter interaction index', error.message);
      return null;
    }
  }

  function interactionAlerts(user, context) {
    if (!context) return [];
    const { index, resolveNames } = context;
    const names = [...new Set(reminderList(user).map(row => row.name))];
    return names.flatMap((name, i) => checkRoutineInteractions(index, resolveNames, name, names.slice(0, i))
      .matches.map(match => ({ ...match, name }))).slice(0, 5);
  }
  function localOwner(req) {
    const user = localAdmin?.(req);
    return user && !user.disabled && !user.banned && isAdmin?.(user) ? user : null;
  }

  function authenticated(handler) {
    return async (req, res) => {
      const session = sessionOf(req);
      if (session?.isGhost) return json(res, 403, { error: 'medication_private' });
      const owner = session?.user ?? localOwner(req);
      if (!owner) return json(res, 401, { error: 'sign_in_required' });
      return handler(req, res, owner, !session);
    };
  }

  function currentOwner(req, owner, wasLocal) {
    const session = sessionOf(req);
    if (session?.isGhost) return null;
    const current = session?.user ?? (wasLocal ? localOwner(req) : null);
    return current === owner && db.users.includes(current) ? current : null;
  }

  function saveReminders(user, reminders) {
    const previous = user.medicationReminders;
    user.medicationReminders = reminders;
    try { saveDb(); }
    catch (error) {
      user.medicationReminders = previous;
      throw error;
    }
  }

  const list = user => reminderList(user).map(row => ({
    id: row.id, name: row.name, time: row.time, tz: row.tz, push: row.push, active: row.active,
    days: reminderDays(row),
    ...(row.kind === 'supplement' ? { kind: 'supplement' } : {}),
    ...(row.dose ? { dose: row.dose } : {}),
    ...(row.inventory ? { inventory: row.inventory } : {}),
    ...(row.nutrients ? { nutrients: row.nutrients } : {}),
  }));

  return {
    'GET /api/medications/search': async (req, res) => {
      try { return json(res, 200, { items: await searchMedications(queryParams(req).get('q') || '') }); }
      catch (error) {
        log.error('Could not read medication catalog', error.message);
        return json(res, 503, { error: 'medication_catalog_unavailable' });
      }
    },

    'GET /api/medications/reminders': authenticated(async (req, res, user, wasLocal) => {
      const date = queryParams(req).get('date');
      if (date === null) {
        const context = await interactionContext();
        if (!currentOwner(req, user, wasLocal)) return json(res, 401, { error: 'sign_in_required' });
        const alerts = interactionAlerts(user, context);
        const nutrientTimingTips = extractNutrientTimingTips(reminderList(user));
        return json(res, 200, {
          items: list(user),
          ...(alerts.length ? { interactionAlerts: alerts } : {}),
          ...(nutrientTimingTips.length ? { nutrientTimingTips } : {}),
        });
      }
      if (!validDate(date)) return json(res, 400, { error: 'invalid_medication_date' });
      return json(res, 200, { items: list(user), taken: intakeStore.load(user.id)[date] || [] });
    }),

    'GET /api/medications/intake': authenticated(async (req, res, user) => {
      const params = queryParams(req);
      const from = params.get('from');
      const to = params.get('to');
      if (!validDate(from) || !validDate(to) || from > to) {
        return json(res, 400, { error: 'invalid_medication_date' });
      }
      const spanDays = Math.round((Date.parse(to) - Date.parse(from)) / 86400000);
      if (spanDays > 90) return json(res, 400, { error: 'invalid_medication_date' });
      const intakes = intakeStore.load(user.id);
      const takenByDate = {};
      for (const [iso, rows] of Object.entries(intakes)) {
        if (iso >= from && iso <= to && Array.isArray(rows) && rows.length) {
          takenByDate[iso] = rows;
        }
      }
      return json(res, 200, { items: list(user), takenByDate });
    }),

    'PUT /api/medications/intake': authenticated(async (req, res, sessionUser, wasLocal) => {
      const { id, date, taken } = await readBody(req, 1024);
      const user = currentOwner(req, sessionUser, wasLocal);
      if (!user) return json(res, 401, { error: 'sign_in_required' });
      if (!validDate(date) || typeof id !== 'string' || typeof taken !== 'boolean') {
        return json(res, 400, { error: 'invalid_medication_intake' });
      }
      const intakes = intakeStore.load(user.id);
      const day = intakes[date] || [];
      const loggedRow = day.find(row => row.id === id);
      const logged = Boolean(loggedRow);
      if (taken === logged) return json(res, 200, { taken: day, items: list(user) });
      const medication = reminderList(user).find(row => row.id === id);
      if (taken && !medication) return json(res, 404, { error: 'medication_reminder_missing' });
      if (taken && day.length >= 100) return json(res, 409, { error: 'medication_intake_limit' });
      const updated = taken ? [...day, { id, name: medication.name, time: medication.time,
        ...(medication.kind === 'supplement' ? { kind: 'supplement' } : {}),
        ...(medication.dose ? { dose: medication.dose } : {}),
        ...(medication.nutrients ? { nutrients: medication.nutrients } : {}),
      }] : day.filter(row => row.id !== id);
      if (updated.length) intakes[date] = updated;
      else delete intakes[date];
      intakeStore.save(user.id, intakes);
      if (medication?.inventory) {
        const doseSource = taken ? medication.dose : (loggedRow?.dose ?? medication.dose);
        const step = Number.isFinite(doseSource?.amount) && doseSource.amount > 0 ? doseSource.amount : 1;
        const nextRemaining = taken
          ? Math.max(0, Math.round((medication.inventory.remaining - step) * 100) / 100)
          : Math.min(medication.inventory.total, Math.round((medication.inventory.remaining + step) * 100) / 100);
        const nextReminders = reminderList(user).map(row => row.id === id
          ? { ...row, inventory: { total: row.inventory.total, remaining: nextRemaining } }
          : row);
        saveReminders(user, nextReminders);
      }
      return json(res, 200, { taken: updated, items: list(user) });
    }),

    'PUT /api/medications/reminders': authenticated(async (req, res, sessionUser, wasLocal) => {
      const { id, name, time, tz, push, active, fa, days, kind, dose, inventory, nutrients } = await readBody(req, 4096);
      const parsedDose = parseDose(dose);
      const parsedInventory = parseInventory(inventory);
      const parsedNutrients = parseNutrients(nutrients);
      if (typeof name !== 'string' || name.trim().length < 2 || name.length > 120 || !/[\p{L}\p{N}]/u.test(name) ||
          (time !== null && !validTime(time)) || (time === null && push) ||
          (days !== undefined && !validDays(days)) ||
          (kind !== undefined && kind !== 'medication' && kind !== 'supplement') ||
          !parsedDose.ok || !parsedInventory.ok || !parsedNutrients.ok ||
          !validZone(tz) || typeof push !== 'boolean' || typeof active !== 'boolean' || typeof fa !== 'boolean') {
        return json(res, 400, { error: 'invalid_medication_reminder' });
      }
      const context = await interactionContext();
      // The session may have been revoked or its user removed while the request body was read.
      const user = currentOwner(req, sessionUser, wasLocal);
      if (!user) return json(res, 401, { error: 'sign_in_required' });
      const reminders = reminderList(user);
      const previous = reminders.find(row => row.id === id);
      if (id !== undefined && !previous) return json(res, 404, { error: 'medication_reminder_missing' });
      // A request from an older client carries no `days`: keep an existing schedule, and make
      // a new reminder daily, exactly as before weekdays existed.
      const scheduleDays = days === undefined ? (previous ? reminderDays(previous) : ALL_DAYS) : [...days].sort((a, b) => a - b);
      const label = name.trim();
      const duplicate = reminders.find(row => row.id !== id && row.time === time && row.tz === tz &&
        normalize(row.name) === normalize(label) &&
        reminderDays(row).join(',') === scheduleDays.join(','));
      if (duplicate) return json(res, 409, { error: 'medication_reminder_duplicate' });
      if (!previous && reminders.length >= MAX_REMINDERS) return json(res, 409, { error: 'medication_reminder_limit' });
      let interactionCoverage;
      if (!previous || normalize(previous.name) !== normalize(label)) {
        if (!context) return json(res, 503, { error: 'medication_interaction_unavailable' });
        const { index, resolveNames } = context;
        const check = checkRoutineInteractions(index, resolveNames, label,
          reminders.filter(row => row.id !== id).map(row => row.name));
        if (check.matches.length) {
          return json(res, 409, { error: 'medication_interaction_detected', interactions: check.matches });
        }
        interactionCoverage = check.coverage;
      }
      const sameSchedule = previous?.time === time && previous.tz === tz &&
        reminderDays(previous).join(',') === scheduleDays.join(',');
      const resolvedDose = parsedDose.value === undefined ? previous?.dose : parsedDose.value;
      const resolvedInventory = parsedInventory.value === undefined ? previous?.inventory : parsedInventory.value;
      const resolvedNutrients = parsedNutrients.value === undefined ? previous?.nutrients : parsedNutrients.value;
      const updated = {
        id: previous?.id || randomUUID(), name: label, time, tz, push, active, fa, days: scheduleDays,
        ...((kind ?? previous?.kind) === 'supplement' ? { kind: 'supplement' } : {}),
        ...(resolvedDose ? { dose: resolvedDose } : {}),
        ...(resolvedInventory ? { inventory: resolvedInventory } : {}),
        ...(resolvedNutrients ? { nutrients: resolvedNutrients } : {}),
        armedAt: sameSchedule && previous.active && previous.push ? previous.armedAt : Date.now(),
        lastSent: sameSchedule ? previous.lastSent : undefined,
      };
      saveReminders(user, [...reminders.filter(row => row !== previous), updated]);
      return json(res, 200, { items: list(user), interactionCoverage, interactionAlerts: interactionAlerts(user, context) });
    }),

    'DELETE /api/medications/reminders': authenticated((req, res, user) => {
      const id = queryParams(req).get('id');
      if (!id) return json(res, 400, { error: 'invalid_medication_reminder' });
      const reminders = reminderList(user);
      const remaining = reminders.filter(row => row.id !== id);
      if (remaining.length !== reminders.length) saveReminders(user, remaining);
      return json(res, 200, { items: list(user) });
    }),
  };
}
