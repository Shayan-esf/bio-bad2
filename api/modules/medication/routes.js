import { randomUUID } from 'node:crypto';
import { log } from '../../kernel/log.js';
import { ALL_DAYS, reminderDays, reminderList, validDays, validTime, validZone } from './reminders.js';
import { medicationIntakeStore } from './intake-store.js';
import { checkRoutineInteractions, createInteractionIndex } from './ddinter.js';
import { extractNutrientTimingTips } from './nutrient-timing.js';
import { checkDrugAllergyConflict } from './allergy-check.js';
import { buildOfflineMedicationPack } from './offline-pack.js';
import { MAX_REMINDERS, normalize, parseCourse, parseDose, parseInventory, parseNutrients, parseTimes } from './validators.js';
import { medicationCatalog, searchMedications, medicationInteractionNames, validDate } from './catalog.js';
export { searchMedications };

const queryParams = req => new URL(req.url, 'http://localhost').searchParams;

export function medicationRoutes({ json, readBody, sessionOf, localAdmin, isAdmin, saveDb, db, DATA }) {
  const intakeStore = medicationIntakeStore(DATA);
  const loadInteractions = createInteractionIndex(DATA);
  let offlinePackPromise = null;
  async function getOfflinePack() {
    if (offlinePackPromise) return offlinePackPromise;
    offlinePackPromise = (async () => {
      const index = await loadInteractions();
      if (!index) return null;
      const catalogRows = await medicationCatalog().catch(() => []);
      return buildOfflineMedicationPack({
        index,
        catalogRows,
        brandMap: medicationBrands,
        normalizeKey: normalize,
      });
    })().catch(error => {
      offlinePackPromise = null;
      log.error('Could not build offline medication pack', error.message);
      return null;
    });
    return offlinePackPromise;
  }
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
    ...(Array.isArray(row.times) && row.times.length ? { times: row.times } : {}),
    ...(row.kind === 'supplement' ? { kind: 'supplement' } : {}),
    ...(row.dose ? { dose: row.dose } : {}),
    ...(row.inventory ? { inventory: row.inventory } : {}),
    ...(row.nutrients ? { nutrients: row.nutrients } : {}),
    ...(row.course ? { course: row.course } : {}),
  }));

  return {
    'GET /api/medications/search': async (req, res) => {
      try { return json(res, 200, { items: await searchMedications(queryParams(req).get('q') || '') }); }
      catch (error) {
        log.error('Could not read medication catalog', error.message);
        return json(res, 503, { error: 'medication_catalog_unavailable' });
      }
    },

    'GET /api/medications/offline-pack/meta': async (req, res) => {
      const pack = await getOfflinePack();
      if (!pack) {
        return json(res, 200, { ok: true, available: false, complete: false });
      }
      return json(res, 200, { ok: true, ...pack.meta }, {
        'Cache-Control': 'public, max-age=3600',
      });
    },

    'GET /api/medications/offline-pack': async (req, res) => {
      const pack = await getOfflinePack();
      if (!pack) {
        return json(res, 503, { ok: false, error: 'medication_pack_unavailable' });
      }
      if (req.headers['if-none-match'] === pack.etag) {
        res.writeHead(304, {
          ETag: pack.etag,
          'Cache-Control': 'public, max-age=604800',
        });
        res.end();
        return;
      }
      const acceptsGzip = /\bgzip\b/i.test(String(req.headers['accept-encoding'] || ''));
      const body = acceptsGzip ? pack.gzipBuffer : pack.jsonBuffer;
      res.writeHead(200, {
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Length': String(body.length),
        ...(acceptsGzip ? { 'Content-Encoding': 'gzip' } : {}),
        ETag: pack.etag,
        'Cache-Control': 'public, max-age=604800',
        Vary: 'Accept-Encoding',
      });
      res.end(body);
    },

    'POST /api/medications/check-allergy': async (req, res) => {
      const body = await readBody(req, 4096);
      const drugAllergies = Array.isArray(body?.drugAllergies) ? body.drugAllergies : [];
      const drugAllergiesOther = typeof body?.drugAllergiesOther === 'string' ? body.drugAllergiesOther : '';
      const names = Array.isArray(body?.names)
        ? body.names
        : (typeof body?.name === 'string' ? [body.name] : []);
      if (!names.length) {
        return json(res, 400, { ok: false, error: 'medication_name_required' });
      }
      const results = names.slice(0, 20).map(drugName => ({
        name: String(drugName || '').trim(),
        ...checkDrugAllergyConflict(drugName, drugAllergies, drugAllergiesOther),
      }));
      const allConflicts = results.flatMap(r => r.conflicts.map(c => ({ ...c, name: r.name })));
      return json(res, 200, {
        ok: true,
        safe: allConflicts.length === 0,
        conflicts: allConflicts,
        results,
      });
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
      const {
        id, name, time, times, tz, push, active, fa, days, kind, dose, inventory, nutrients, course,
        drugAllergies, drugAllergiesOther, ignoreAllergyWarning,
      } = await readBody(req, 4096);
      const parsedDose = parseDose(dose);
      const parsedInventory = parseInventory(inventory);
      const parsedNutrients = parseNutrients(nutrients);
      const parsedCourse = parseCourse(course);
      const parsedTimes = parseTimes(times);
      const resolvedTimes = parsedTimes.ok
        ? (parsedTimes.value !== undefined ? parsedTimes.value : (time ? [time] : []))
        : [];
      const primaryTime = resolvedTimes[0] ?? (time || null);
      if (typeof name !== 'string' || name.trim().length < 2 || name.length > 120 || !/[\p{L}\p{N}]/u.test(name) ||
          (primaryTime !== null && !validTime(primaryTime)) || (primaryTime === null && push) ||
          (days !== undefined && !validDays(days)) ||
          (kind !== undefined && kind !== 'medication' && kind !== 'supplement') ||
          !parsedDose.ok || !parsedInventory.ok || !parsedNutrients.ok || !parsedCourse.ok || !parsedTimes.ok ||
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
      const duplicate = reminders.find(row => row.id !== id && row.time === primaryTime && row.tz === tz &&
        normalize(row.name) === normalize(label) &&
        reminderDays(row).join(',') === scheduleDays.join(',') &&
        (Array.isArray(row.times) ? row.times.join(',') : (row.time || '')) === resolvedTimes.join(','));
      if (duplicate) return json(res, 409, { error: 'medication_reminder_duplicate' });
      if (!previous && reminders.length >= MAX_REMINDERS) return json(res, 409, { error: 'medication_reminder_limit' });
      let interactionCoverage;
      if (!previous || normalize(previous.name) !== normalize(label)) {
        if (!ignoreAllergyWarning) {
          const allergyList = Array.isArray(drugAllergies)
            ? drugAllergies
            : (Array.isArray(user.profile?.drugAllergies) ? user.profile.drugAllergies : []);
          const allergyOther = typeof drugAllergiesOther === 'string'
            ? drugAllergiesOther
            : (typeof user.profile?.drugAllergiesOther === 'string' ? user.profile.drugAllergiesOther : '');
          const allergyCheck = checkDrugAllergyConflict(label, allergyList, allergyOther);
          if (!allergyCheck.safe) {
            return json(res, 409, {
              error: 'medication_allergy_detected',
              allergyConflicts: allergyCheck.conflicts,
            });
          }
        }
        if (!context) return json(res, 503, { error: 'medication_interaction_unavailable' });
        const { index, resolveNames } = context;
        const check = checkRoutineInteractions(index, resolveNames, label,
          reminders.filter(row => row.id !== id).map(row => row.name));
        if (check.matches.length) {
          return json(res, 409, { error: 'medication_interaction_detected', interactions: check.matches });
        }
        interactionCoverage = check.coverage;
      }
      const sameSchedule = previous?.time === primaryTime && previous.tz === tz &&
        reminderDays(previous).join(',') === scheduleDays.join(',') &&
        (Array.isArray(previous?.times) ? previous.times.join(',') : (previous?.time || '')) === resolvedTimes.join(',');
      const resolvedDose = parsedDose.value === undefined ? previous?.dose : parsedDose.value;
      const resolvedInventory = parsedInventory.value === undefined ? previous?.inventory : parsedInventory.value;
      const resolvedNutrients = parsedNutrients.value === undefined ? previous?.nutrients : parsedNutrients.value;
      const resolvedCourse = parsedCourse.value === undefined ? previous?.course : parsedCourse.value;
      const updated = {
        id: previous?.id || randomUUID(), name: label, time: primaryTime, tz, push, active, fa, days: scheduleDays,
        ...(resolvedTimes.length ? { times: resolvedTimes } : {}),
        ...((kind ?? previous?.kind) === 'supplement' ? { kind: 'supplement' } : {}),
        ...(resolvedDose ? { dose: resolvedDose } : {}),
        ...(resolvedInventory ? { inventory: resolvedInventory } : {}),
        ...(resolvedNutrients ? { nutrients: resolvedNutrients } : {}),
        ...(resolvedCourse ? { course: resolvedCourse } : {}),
        armedAt: sameSchedule && previous.active && previous.push ? previous.armedAt : Date.now(),
        sentSlots: sameSchedule ? previous.sentSlots : undefined,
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

