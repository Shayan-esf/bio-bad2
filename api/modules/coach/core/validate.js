/* The gate between a language model's output and someone's training plan.
 *
 * Everything upstream of here is advisory — the prompt asks for a shape, the model usually
 * obliges. This file is where "usually" stops mattering. Nothing reaches a user that has not
 * resolved against the real exercise library, matched the closed list of change types, and
 * stayed inside the two things the Coach is allowed to touch (routines and the week).
 *
 * That closed list is the actual security boundary of the feature. A hostile note in a user's
 * free text can talk the model into saying anything at all; it cannot invent a change type,
 * and a change type that does not exist here does nothing. `parse.js` answers "is there JSON
 * in what the provider said"; this file is the only thing that answers "is it safe to act on".
 *
 * Errors are collected rather than thrown one at a time, because they are fed back to the
 * model verbatim for the one repair round (FR-48) — and a list of six problems produces a
 * better second attempt than the first of them does.
 *
 * The rules themselves live here, on purpose: this file is the door a model answer has to pass, so
 * the closed list, the limits and the messages are one page and every pass that uses them imports
 * from it. The three passes — plan-validator.js, review-validator.js, debrief-validator.js — hold
 * the ordering and nothing else; adding a rule here makes it true in all three at once.
 */
import { libraryHas, equipmentAllows } from '../../exercises/library.js';

// A catalogue exercise the person's equipment does not reach, and that was not in the library
// slice they were offered (which already pins what they train). The prompt says "their
// equipment"; a model that names a leverage machine anyway is told so on the repair round
// instead of the plan arriving with a machine they do not own.
export const offEquipment = (ctx, id) => !!ctx.equipment?.length && libraryHas(id)
  && !(ctx.offered && ctx.offered.has(id)) && !equipmentAllows(ctx.equipment, id);
export const OFF_EQUIPMENT = (where, id) => `${where} "${id}" needs equipment the user does not have — use an exercise from the library provided in the payload`;

// The closed list (FR-23 / C3). Adding a member here is a deliberate act with an apply
// implementation on the client to match; there is no default case anywhere.
export const CHANGE_TYPES = [
  'add-exercise', 'remove-exercise', 'swap-exercise',
  'sets', 'reps', 'repsMin', 'repsMax', 'sec', 'cardio',
  'reorder', 'superset',
  'routine-prog', 'exercise-prog', 'inc',
  'add-routine', 'remove-routine', 'rename-routine',
  'week'
];
export const POLICIES = ['off', 'linear', 'greyskull', 'double', 'triple', 'time'];
export const MODES = ['reps', 'time', 'cardio'];
export const MAX_INC = 50;
// A prescription, not a world record. Anything past this is a model slip or a hostile answer,
// and either way it reaches the plan, the progression engine and a printed line reading "∞ kg".
export const MAX_WEIGHT = 1000;
export const MAX_SPEED = 60;
export const MAX_ROUTINES = 7;
export const MAX_EX_PER_ROUTINE = 20;

export const isStr = v => typeof v === 'string' && v.trim().length > 0;
export const isNum = v => typeof v === 'number' && Number.isFinite(v);
export const isInt = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
export const clampStr = (v, n) => String(v == null ? '' : v).slice(0, n);

/* ---------- the two v1.2.4 flags, enforced rather than merely accepted ----------
   `prompts/common.md` tells the model that unilateral work is prescribed as the total across
   both sides and therefore steps in twos, and that a rep ceiling is what turns "+1 rep
   forever" into "add a set". A prompt that asks is not a guarantee; these are the two rules
   from it that have a single right answer, so they are checked here and the repair round gets
   a chance to fix them. Everything else in that file is coaching judgement and stays advisory. */
export const ODD_PER_SIDE = where =>
  `${where} is a per-side exercise, so reps are the total across both sides and must be an even number`;
export const INVERTED_RANGE = where =>
  `${where} sets a rep ceiling below its own floor — repsMax must be at least repsMin`;

export function fail(errors) { return { ok: false, errors }; }
