/* The creation pass: a whole bundle, checked before any of it is merged into a plan.
 *
 * validate.js owns the closed lists, the limits, the predicates and the wording of every error
 * this file raises; what is decided here is the order the bundle is walked in, and which fields
 * survive into the routine the person is shown.
 */
import { libraryHas } from '../../exercises/library.js';
import { glyphStr } from './glyphs.js';
import {
  clampStr, INVERTED_RANGE, isInt, isNum, isStr, MAX_EX_PER_ROUTINE, MAX_INC, MAX_ROUTINES,
  MAX_SPEED, MAX_WEIGHT, MODES, ODD_PER_SIDE, offEquipment, OFF_EQUIPMENT, POLICIES, fail,
} from './validate.js';

// Ids that are object keys downstream (exIdMap/ridMap in plan-share.js). Assigning to them is
// silently ignored and reading them back yields Object.prototype, which persists into state as
// {} — a scheduled day that is forever rest, or an exercise that is forever "Unknown".
const RESERVED_IDS = ['__proto__', 'constructor', 'prototype'];
const safeId = v => isStr(v) && !RESERVED_IDS.includes(v);

/**
 * Validate a creation bundle into something `mergePlan` can consume unchanged.
 * Returns { ok, bundle } or { ok:false, errors }.
 */
export function validatePlan(data, ctx = {}) {
  const errors = [];
  if (!data || typeof data !== 'object') return fail(['the answer was not an object']);
  if (data.nochange) return fail(['a plan was requested but the answer said "no change"']);
  if (!Array.isArray(data.routines) || !data.routines.length) {
    // A review-style change list where a plan was asked for (#471): say what the task wants,
    // so the repair round sends the plan rather than the same list again.
    errors.push(Array.isArray(data.changes)
      ? 'this task needs the complete plan (week and every routine with its ex), not a list of changes — start from refine.previous when revising, apply what was asked, and send the whole plan'
      : 'routines must be a non-empty array');
  }

  // A custom id that shadows a library id is the one case where the screen and the plan
  // disagree: the approval card resolves the id against the catalogue and shows that exercise,
  // while mergePlan remaps it to the model's invention. Whatever was approved is not applied.
  (Array.isArray(data.customEx) ? data.customEx : []).forEach((c, i) => {
    if (c && isStr(c.id) && libraryHas(c.id)) errors.push(`customEx[${i}].id "${c.id}" is already a library exercise id — give your own exercises their own ids`);
  });
  const customEx = (Array.isArray(data.customEx) ? data.customEx : [])
    .filter(c => c && safeId(c.id) && !libraryHas(c.id) && isStr(c.n))
    .slice(0, 20)
    .map(c => ({ id: clampStr(c.id, 40), n: clampStr(c.n, 60), bp: clampStr(c.bp || 'waist', 30), ...(c.desc ? { desc: clampStr(c.desc, 400) } : {}) }));
  // Ids the plan may name: invented in this same answer, or already the user's own.
  const proposedIds = new Set([...customEx.map(c => c.id), ...(ctx.customIds || [])]);

  const routines = [];
  (Array.isArray(data.routines) ? data.routines : []).slice(0, MAX_ROUTINES).forEach((r, ri) => {
    if (!r || typeof r !== 'object') { errors.push(`routines[${ri}] is not an object`); return; }
    if (!isStr(r.name)) errors.push(`routines[${ri}].name is required`);
    if (r.prog != null && !POLICIES.includes(r.prog)) errors.push(`routines[${ri}].prog "${r.prog}" is not one of ${POLICIES.join(', ')}`);
    const ex = [];
    (Array.isArray(r.ex) ? r.ex : []).slice(0, MAX_EX_PER_ROUTINE).forEach((e, ei) => {
      const where = `routines[${ri}].ex[${ei}]`;
      if (!e || !isStr(e.id)) { errors.push(`${where}.id is required`); return; }
      // FR-16: an id that resolves to nothing invalidates the proposal rather than being
      // dropped into a plan that renders blank the first time it is trained.
      if (!libraryHas(e.id) && !proposedIds.has(e.id)) {
        errors.push(`${where}.id "${e.id}" is not in the exercise library and is not one of your own customEx entries — use an id from the library provided in the payload`);
        return;
      }
      if (offEquipment(ctx, e.id)) { errors.push(OFF_EQUIPMENT(`${where}.id`, e.id)); return; }
      const clean = { id: e.id, sets: isInt(e.sets, 1, 10) ? e.sets : 3 };
      const mode = MODES.includes(e.mode) ? e.mode : 'reps';
      const perSide = !!e.side;
      if (mode === 'cardio') {
        clean.min = isInt(e.min, 1, 180) ? e.min : 20;
        clean.speed = isNum(e.speed) && e.speed > 0 && e.speed <= MAX_SPEED ? e.speed : 8;
      } else if (mode === 'time') {
        clean.mode = 'time';
        clean.sec = isInt(e.sec, 5, 3600) ? e.sec : 45;
        if (isNum(e.weight) && e.weight > 0 && e.weight <= MAX_WEIGHT) clean.weight = e.weight;
      } else {
        clean.mode = 'reps';
        clean.reps = isInt(e.reps, 1, 100) ? e.reps : 10;
        if (perSide && clean.reps % 2) { errors.push(ODD_PER_SIDE(`${where}.reps`)); return; }
        if (isNum(e.weight) && e.weight > 0 && e.weight <= MAX_WEIGHT) clean.weight = e.weight;
      }
      if (e.prog != null) {
        if (!POLICIES.includes(e.prog)) errors.push(`${where}.prog "${e.prog}" is not one of ${POLICIES.join(', ')}`);
        else clean.prog = e.prog;
      }
      if (isNum(e.inc) && e.inc > 0 && e.inc <= MAX_INC) clean.inc = e.inc;
      if (isInt(e.repsMin, 1, 100)) clean.repsMin = e.repsMin;
      // The ceiling that makes bodyweight progression terminate (upstream #33): reaching it
      // adds a set and restarts the reps. Without it the Coach can neither see nor prescribe
      // how a push-up is meant to get harder.
      if (isInt(e.repsMax, 1, 100)) clean.repsMax = e.repsMax;
      // Triple progression's set ceiling (frontend/src/lib/progression/progression.js tripleSetsOf).
      if (isInt(e.setsMax, 1, 10)) clean.setsMax = e.setsMax;
      if (clean.repsMax != null && clean.repsMin != null && clean.repsMax < clean.repsMin) {
        errors.push(INVERTED_RANGE(where)); return;
      }
      // Written out only when the plan disagrees with the catalogue, matching plan-share.js —
      // an absent flag means "whatever the exercise says", which is what every plan written
      // before these existed relies on.
      if (e.bodyweight != null) clean.bodyweight = !!e.bodyweight;
      if (perSide) clean.side = true;
      if (isStr(e.sg)) clean.sg = clampStr(e.sg, 20);
      if (isStr(e.why)) clean.why = clampStr(e.why, 400);
      // The same exercise twice in one routine has no honest reading: `reorder` can never be
      // satisfied again (it demands each id once), and every targeted change resolves to
      // whichever copy comes first.
      if (ex.some(x => x.id === clean.id)) {
        errors.push(`${where}.id "${e.id}" appears twice in "${r.name || ri}" — list each exercise once`);
        return;
      }
      ex.push(clean);
    });
    if (!ex.length) errors.push(`routines[${ri}] has no valid exercises`);
    // Two routines answering to one id make the week ambiguous: `known` is a Set, so the day
    // validates while pointing at either of them.
    const rid = safeId(r.id) ? clampStr(r.id, 40) : 'r' + ri;
    if (routines.some(x => x.id === rid)) {
      errors.push(`routines[${ri}].id "${rid}" is already used by another routine in this plan`);
      return;
    }
    routines.push({
      id: rid,
      name: clampStr(r.name || 'Routine', 40),
      emoji: glyphStr(r.emoji),
      ...(POLICIES.includes(r.prog) ? { prog: r.prog } : {}),
      ...(isStr(r.why) ? { why: clampStr(r.why, 400) } : {}),
      ex
    });
  });

  // The week may only point at routines this bundle actually defines.
  const known = new Set(routines.map(r => r.id));
  const week = {};
  Object.entries(data.week || {}).forEach(([d, rid]) => {
    const day = +d;
    if (!isInt(day, 0, 6)) { errors.push(`week key "${d}" is not a weekday number 0-6`); return; }
    if (!known.has(rid)) { errors.push(`week[${d}] points at "${rid}", which is not one of the routines in this plan`); return; }
    week[day] = rid;
  });

  // FR-20: never start someone above what they have actually lifted.
  const caps = new Map((ctx.workingWeights || []).map(w => [w.id, w.best]));
  routines.forEach(r => r.ex.forEach(e => {
    if (e.weight == null) return;
    const cap = caps.get(e.id);
    // No cap for THIS exercise means they have never lifted it, whether or not they have
    // lifted anything else. Either way the number is invented, and create.md already tells the
    // model to omit it: drop it and let the first session set the baseline, like the app does.
    if (cap == null) delete e.weight;
    else if (e.weight > cap) e.weight = cap;
  }));

  // FR-17: honour the number of training days the user asked for.
  const want = ctx.daysPerWeek;
  // An absent week used to slip through: the plan then schedules nothing at all, which is not
  // the number of days anyone asked for either.
  if (isInt(want, 1, 7) && Object.keys(week).length !== want) {
    errors.push(`the week schedules ${Object.keys(week).length} days but ${want} were asked for`);
  }

  if (errors.length) return fail(errors);
  return {
    ok: true,
    bundle: {
      opengym_plan: 1,
      name: clampStr(data.name || 'Coach plan', 40),
      summary: clampStr(data.summary || '', 1200),
      basedOn: clampStr(data.basedOn || '', 400),
      week, routines, customEx
    }
  };
}
