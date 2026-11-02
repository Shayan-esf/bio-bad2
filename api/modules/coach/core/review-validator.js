/* The review pass: a change-set against the plan it claims to change.
 *
 * One change at a time, each resolved against the plan as it stands — which routine and which
 * exercise it may name, and what that type is allowed to carry. validate.js owns the closed list
 * and every limit and message used here; review-proposal.js takes the set once each part holds
 * alone and checks what they do together.
 */
import { libraryHas, libraryName } from '../../exercises/library.js';
import { glyphStr } from './glyphs.js';
import {
  CHANGE_TYPES, clampStr, INVERTED_RANGE, isInt, isNum, isStr, MAX_EX_PER_ROUTINE, MAX_INC,
  MAX_ROUTINES, MAX_SPEED, MAX_WEIGHT, MODES, ODD_PER_SIDE, offEquipment, OFF_EQUIPMENT, POLICIES, fail,
} from './validate.js';
import { assembleReview } from './review-proposal.js';

const MAX_CHANGES = 25;

// #313: the review prompt now states this rule, and the message names it, the offending id and
// what to do instead — a bare "is already in routine" left a temperature-0 model nothing to
// act on, and it replayed the same answer in its one repair round.
const ALREADY_IN = (where, c, routine) =>
  `${where} (${c.type}) brings in after.id "${(c.after || {}).id}", which is already in routine "${routine.name}" `
  + `(routineId "${routine.id}") — a swap-exercise or add-exercise must bring in an exercise that routine does not have yet. `
  + `Its exercises now are: ${exIdsOf(routine)}. Pick a different library id, or leave this change out`;
const exIdsOf = routine => (routine.ex || []).map(e => `"${e.id}"`).join(', ') || '(none)';

/**
 * Validate a review answer. Returns { ok, nochange } | { ok, proposal } | { ok:false, errors }.
 * `plan` is the payload's cleaned plan — every target must resolve against it, so a change
 * aimed at a routine that no longer exists never reaches the review screen.
 */
export function validateReview(data, plan, ctx = {}) {
  if (!data || typeof data !== 'object') return fail(['the answer was not an object']);
  if (data.nochange) {
    return { ok: true, nochange: true, reading: clampStr(data.reading || data.summary || '', 1200) };
  }
  const errors = [];
  const routines = new Map((plan?.routines || []).map(r => [r.id, r]));
  // payload.librarySlice offers the model the user's own exercises alongside the catalogue, so
  // rejecting them here made every proposal naming one fail — and burn the single repair round.
  const known = new Set(ctx.customIds || []);
  const knownEx = id => libraryHas(id) || known.has(id);
  const changes = [];
  const seenIds = new Set();
  const list = Array.isArray(data.changes) ? data.changes : null;
  if (!list) return fail(['changes must be an array (or set "nochange": true with a "reading")']);

  // A swap-exercise or add-exercise that brings in an exercise the routine already has (#313)
  // is the one refusal that is dropped rather than fatal when the rest of the answer is sound:
  // like a change that restates the plan, it is self-contained — nothing else in the set can
  // depend on an exercise that never arrives — and costing a whole review over it, when the
  // lifter can simply not be shown it, helps nobody. When it is the only thing proposed, or
  // something else is also wrong, it is reported with the rest so the repair round fixes both.
  // Self-contained is checked, not assumed: another change in the same routine that names the
  // exercise it swapped out or brought in was written with it in mind — "swap 0001 for 0007"
  // next to "remove 0007" means something else once the swap is gone — so then it is fatal.
  const dropped = [];
  const droppedRefs = [];
  const dropDuplicate = (msg, where, c) => {
    errors.push(msg); dropped.push(msg);
    const t = c.target || {};
    droppedRefs.push({ where, rid: t.routineId, ids: [t.exId, (c.after || {}).id].filter(isStr) });
  };

  list.slice(0, MAX_CHANGES).forEach((c, i) => {
    const where = `changes[${i}]`;
    if (!c || typeof c !== 'object') { errors.push(`${where} is not an object`); return; }
    if (!CHANGE_TYPES.includes(c.type)) {
      errors.push(`${where}.type "${c.type}" is not allowed — use one of: ${CHANGE_TYPES.join(', ')}`);
      return;
    }
    if (!isStr(c.why)) { errors.push(`${where}.why is required — every change must cite the evidence behind it`); return; }
    const target = c.target || {};
    const routine = target.routineId ? routines.get(target.routineId) : null;

    // Targets: everything but add-routine and week must name a routine that exists; anything
    // touching an exercise must name one that is actually in it.
    if (!['add-routine', 'week'].includes(c.type)) {
      if (!routine) { errors.push(`${where}.target.routineId "${target.routineId}" is not one of the routines in the plan`); return; }
    }
    const needsEx = ['remove-exercise', 'swap-exercise', 'sets', 'reps', 'repsMin', 'repsMax', 'sec', 'cardio', 'exercise-prog', 'inc', 'superset'];
    let planned = null;
    if (needsEx.includes(c.type)) {
      if (!target.exId) { errors.push(`${where}.target.exId is required for type "${c.type}"`); return; }
      planned = (routine.ex || []).find(e => e.id === target.exId) || null;
      if (!planned) {
        errors.push(`${where}.target.exId "${target.exId}" is not in routine "${routine.name}" (routineId "${routine.id}") — `
          + `a change's target.exId must be one of that routine's own exercises: ${exIdsOf(routine)}`); return;
      }
    }

    // Two changes under one id share a checkbox on the review screen: ticking one applies
    // both, and React renders the list on duplicate keys.
    let cid = isStr(c.id) ? clampStr(c.id, 40) : 'c' + i;
    if (seenIds.has(cid)) cid = `${cid}-${i}`;
    seenIds.add(cid);

    const out = {
      id: cid,
      type: c.type,
      target: {
        // Same reason as `evidence` below: this is copied into the synced log. For add-routine
        // and week nothing above ever looks at routineId, so it is otherwise unbounded.
        ...(isStr(target.routineId) ? { routineId: clampStr(target.routineId, 40) } : {}),
        ...(isStr(target.exId) ? { exId: clampStr(target.exId, 40) } : {}),
        ...(isInt(target.weekday, 0, 6) ? { weekday: target.weekday } : {})
      },
      why: clampStr(c.why, 600),
      // The screen had no way to say WHICH routine: "Remove a routine" was the entire card, and
      // approving one is irreversible from that screen. The name is right here; send it.
      ...(routine ? { routineName: clampStr(routine.name || '', 40) } : {}),
      before: currentOf(c.type, routine, planned, plan, target),
      after: c.after ?? null
    };

    // Per-type checks on `after`. `before` is not checked because it is not taken: it is read
    // off the plan above, which is the only copy either side should trust.
    switch (c.type) {
      case 'add-exercise': {
        // The bundle path forbids the same exercise twice in one routine; so must this. A
        // duplicate makes every later reorder unsatisfiable, makes each targeted change resolve
        // to whichever copy comes first, and makes one "drop it" delete both.
        if ((routine.ex || []).some(e => e.id === (c.after || {}).id)) {
          dropDuplicate(ALREADY_IN(where, c, routine), where, c); return;
        }
        const a = c.after || {};
        if (!isStr(a.id) || !knownEx(a.id)) { errors.push(`${where}.after.id must be an exercise id from the library`); return; }
        if (offEquipment(ctx, a.id)) { errors.push(OFF_EQUIPMENT(`${where}.after.id`, a.id)); return; }
        const perSide = !!a.side;
        if (perSide && isInt(a.reps, 1, 100) && a.reps % 2) { errors.push(ODD_PER_SIDE(`${where}.after.reps`)); return; }
        if (isInt(a.repsMax, 1, 100) && isInt(a.repsMin, 1, 100) && a.repsMax < a.repsMin) { errors.push(INVERTED_RANGE(`${where}.after`)); return; }
        out.after = {
          id: a.id, name: libraryName(a.id),
          sets: isInt(a.sets, 1, 10) ? a.sets : 3,
          ...(MODES.includes(a.mode) ? { mode: a.mode } : { mode: 'reps' }),
          ...(isInt(a.reps, 1, 100) ? { reps: a.reps } : {}),
          ...(isInt(a.sec, 5, 3600) ? { sec: a.sec } : {}),
          ...(isNum(a.weight) && a.weight > 0 && a.weight <= MAX_WEIGHT ? { weight: a.weight } : {}),
          ...(POLICIES.includes(a.prog) ? { prog: a.prog } : {}),
          ...(isInt(a.repsMin, 1, 100) ? { repsMin: a.repsMin } : {}),
          ...(isInt(a.repsMax, 1, 100) ? { repsMax: a.repsMax } : {}),
          ...(isInt(a.setsMax, 1, 10) ? { setsMax: a.setsMax } : {}),
          ...(a.bodyweight != null ? { bodyweight: !!a.bodyweight } : {}),
          ...(perSide ? { side: true } : {}),
          ...(isInt(a.position, 0, MAX_EX_PER_ROUTINE) ? { position: a.position } : {})
        };
        break;
      }
      case 'swap-exercise': {
        // Same rule, minus the exercise being swapped out — replacing A with B when B is
        // already there is a duplicate, not a swap.
        if ((routine.ex || []).some(e => e.id === (c.after || {}).id && e.id !== target.exId)) {
          dropDuplicate(ALREADY_IN(where, c, routine), where, c); return;
        }
        const a = c.after || {};
        if (!isStr(a.id) || !knownEx(a.id)) { errors.push(`${where}.after.id must be an exercise id from the library`); return; }
        if (offEquipment(ctx, a.id)) { errors.push(OFF_EQUIPMENT(`${where}.after.id`, a.id)); return; }
        if (a.id === target.exId) { errors.push(`${where} swaps an exercise for itself`); return; }
        out.after = {
          id: a.id, name: libraryName(a.id),
          ...(isInt(a.sets, 1, 10) ? { sets: a.sets } : {}),
          ...(isInt(a.reps, 1, 100) ? { reps: a.reps } : {}),
          ...(isNum(a.weight) && a.weight > 0 && a.weight <= MAX_WEIGHT ? { weight: a.weight } : {})
        };
        break;
      }
      case 'remove-exercise':
      case 'remove-routine':
        out.after = null;
        break;
      case 'sets': if (!isInt(c.after, 1, 10)) { errors.push(`${where}.after must be a whole number of sets (1-10)`); return; } break;
      case 'reps':
        if (!isInt(c.after, 1, 100)) { errors.push(`${where}.after must be a whole number of reps (1-100)`); return; }
        // The plan is what says whether this exercise is unilateral, so the rule is checked
        // against the plan rather than against whatever the change claims about itself.
        if (planned?.side && c.after % 2) { errors.push(ODD_PER_SIDE(`${where}.after`)); return; }
        break;
      case 'repsMin':
        if (!isInt(c.after, 1, 100)) { errors.push(`${where}.after must be a whole number (1-100)`); return; }
        if (planned?.repsMax != null && c.after > planned.repsMax) { errors.push(INVERTED_RANGE(where)); return; }
        break;
      case 'repsMax':
        if (!isInt(c.after, 1, 100)) { errors.push(`${where}.after must be a whole number (1-100)`); return; }
        if (planned?.repsMin != null && c.after < planned.repsMin) { errors.push(INVERTED_RANGE(where)); return; }
        break;
      case 'sec': if (!isInt(c.after, 5, 3600) ) { errors.push(`${where}.after must be seconds (5-3600)`); return; } break;
      case 'cardio': {
        const a = c.after || {};
        if (!isInt(a.min, 1, 180) && !isNum(a.speed)) { errors.push(`${where}.after must carry min and/or speed`); return; }
        out.after = { ...(isInt(a.min, 1, 180) ? { min: a.min } : {}), ...(isNum(a.speed) && a.speed > 0 && a.speed <= MAX_SPEED ? { speed: a.speed } : {}) };
        break;
      }
      case 'inc': if (!isNum(c.after) || c.after <= 0 || c.after > MAX_INC) { errors.push(`${where}.after must be a positive increment no larger than ${MAX_INC}`); return; } break;
      case 'routine-prog':
      case 'exercise-prog':
        if (!POLICIES.includes(c.after)) { errors.push(`${where}.after must be one of ${POLICIES.join(', ')}`); return; }
        break;
      case 'reorder': {
        const order = Array.isArray(c.after) ? c.after : null;
        if (!order) { errors.push(`${where}.after must be an array of exercise ids in the new order`); return; }
        const have = (routine.ex || []).map(e => e.id);
        // Same ids, each exactly once. Length plus membership is not enough: a list that names
        // one exercise twice and omits another satisfies both, and a reorder is the one change
        // type with nothing to show in the diff column — so it deletes an exercise on apply
        // with no way for the person approving it to see that it would.
        if (order.length !== have.length || new Set(order).size !== order.length || order.some(id => !have.includes(id))) {
          errors.push(`${where}.after must list exactly the ${have.length} exercise ids already in "${routine.name}", each once, reordered`); return;
        }
        out.after = order;
        break;
      }
      case 'superset': {
        const a = c.after || {};
        if (a.link && !isStr(a.with)) { errors.push(`${where}.after.with is required when linking a superset`); return; }
        // Supersetting something with itself resolves to a real exercise and passes the
        // membership check below; the apply path then moves the anchor out from under itself.
        if (a.link && a.with === target.exId) { errors.push(`${where} supersets an exercise with itself`); return; }
        if (a.link && !(routine.ex || []).some(e => e.id === a.with)) { errors.push(`${where}.after.with "${a.with}" is not in routine "${routine.name}"`); return; }
        out.after = { link: !!a.link, ...(a.link ? { with: a.with } : {}) };
        break;
      }
      case 'add-routine': {
        const a = c.after || {};
        if (!isStr(a.name)) { errors.push(`${where}.after.name is required`); return; }
        // FR-16 again, and for the same reason it applies to a created plan: an id that
        // resolves to nothing invalidates the proposal. Filtering it out instead would build
        // the routine the model asked for minus the exercises it could not have, and hand that
        // to someone as if it were what they were shown.
        const listed = Array.isArray(a.ex) ? a.ex : [];
        const bad = listed.find(e => !e || !isStr(e.id) || !knownEx(e.id));
        if (bad) { errors.push(`${where}.after.ex "${bad.id}" is not in the exercise library — use an id from the library provided in the payload`); return; }
        const offEq = listed.find(e => offEquipment(ctx, e.id));
        if (offEq) { errors.push(OFF_EQUIPMENT(`${where}.after.ex`, offEq.id)); return; }
        const ex = listed.slice(0, MAX_EX_PER_ROUTINE);
        if (!ex.length) { errors.push(`${where}.after.ex must list at least one exercise from the library`); return; }
        const odd = ex.find(e => e.side && isInt(e.reps, 1, 100) && e.reps % 2);
        if (odd) { errors.push(ODD_PER_SIDE(`${where}.after.ex "${odd.id}"`)); return; }
        out.after = {
          name: clampStr(a.name, 40), emoji: glyphStr(a.emoji),
          ...(POLICIES.includes(a.prog) ? { prog: a.prog } : {}),
          ex: ex.map(e => ({
            id: e.id, name: libraryName(e.id),
            sets: isInt(e.sets, 1, 10) ? e.sets : 3,
            mode: MODES.includes(e.mode) ? e.mode : 'reps',
            ...(isInt(e.reps, 1, 100) ? { reps: e.reps } : {}),
            ...(isInt(e.sec, 5, 3600) ? { sec: e.sec } : {}),
            ...(isInt(e.repsMin, 1, 100) ? { repsMin: e.repsMin } : {}),
            ...(isInt(e.repsMax, 1, 100) ? { repsMax: e.repsMax } : {}),
            ...(isInt(e.setsMax, 1, 10) ? { setsMax: e.setsMax } : {}),
            ...(POLICIES.includes(e.prog) ? { prog: e.prog } : {}),
            ...(isNum(e.inc) && e.inc > 0 && e.inc <= MAX_INC ? { inc: e.inc } : {}),
            ...(e.bodyweight != null ? { bodyweight: !!e.bodyweight } : {}),
            ...(e.side ? { side: true } : {})
          }))
        };
        break;
      }
      case 'rename-routine':
        if (!isStr(c.after)) { errors.push(`${where}.after must be the new routine name`); return; }
        out.after = clampStr(c.after, 40);
        break;
      case 'week': {
        if (!isInt(target.weekday, 0, 6)) { errors.push(`${where}.target.weekday must be 0-6`); return; }
        // null/'rest' clears the day; anything else has to be a routine that exists.
        if (c.after != null && c.after !== 'rest' && !routines.has(c.after)) {
          errors.push(`${where}.after must be a routine id from the plan, "rest", or null`); return;
        }
        out.after = c.after ?? null;
        break;
      }
    }
    changes.push(out);
  });
  // The set is sound one change at a time; whether it is sound in company is the next file.
  return assembleReview(changes, dropped, droppedRefs, routines, data, errors);
}

/**
 * What the plan says right now for whatever a change is about — the `before` the client checks
 * for staleness. Read off the plan rather than copied from the answer, because the model's idea
 * of the current value is the one field on a change that nothing else constrains: an object of
 * any size passes through into the proposal and then into the synced Coach log, and a merely
 * mistyped one ("3 sets" where the plan holds 3) makes markStale() disable a change that was
 * perfectly good. The plan is already in scope here, and it is not a matter of opinion.
 *
 * Mirrors `currentValue` in frontend/src/lib/coach/coach.js — structural changes have no single
 * scalar to compare and get null, which that function reads as "nothing to check".
 */
function currentOf(type, routine, planned, plan, target) {
  switch (type) {
    case 'sets': return planned?.sets ?? null;
    case 'reps': return planned?.reps ?? null;
    case 'repsMin': return planned?.repsMin ?? null;
    case 'repsMax': return planned?.repsMax ?? null;
    case 'sec': return planned?.sec ?? null;
    case 'inc': return planned?.inc ?? null;
    case 'exercise-prog': return planned?.prog ?? null;
    case 'routine-prog': return routine?.prog ?? null;
    case 'rename-routine': return routine?.name ?? null;
    case 'week': return plan?.week?.[target?.weekday] ?? null;
    default: return null;
  }
}
