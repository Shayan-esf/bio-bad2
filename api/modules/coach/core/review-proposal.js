/* The review proposal: what a set of changes means once they are all approved together.
 *
 * review-validator.js has already checked every change alone against the plan. The things that
 * are only wrong in company live here — two changes that bring in the same exercise, a reorder
 * next to a restructure, a routine removed and also edited, a plan that would end up over the
 * limits in validate.js. Everything in this function returns the verdict for the whole answer,
 * which is why it is a tail rather than a pass of its own.
 */
import { clampStr, isInt, isStr, MAX_EX_PER_ROUTINE, MAX_ROUTINES, fail } from './validate.js';

/**
 * @param {Array} changes the validated changes, in the order the model sent them
 * @param {Array} dropped the duplicate-exercise errors already pushed, kept so the verdict can
 *   tell a self-contained refusal from one the rest of the set depends on
 * @param {Array} droppedRefs what each dropped change touched, so a dependency can be named
 * @param {Map} routines the plan by routine id
 * @param {object} data the raw answer, for the fields outside the change list
 * @param {Array} errors the caller's list; reset once the per-change pass is accepted
 */
export function assembleReview(changes, dropped, droppedRefs, routines, data, errors) {
  const namesOf = ch => {
    const a = ch.after && typeof ch.after === 'object' && !Array.isArray(ch.after) ? ch.after : {};
    return [ch.target.exId, a.id, a.with].filter(isStr);
  };
  droppedRefs.forEach(d => {
    const dep = changes.find(ch => ch.target.routineId === d.rid && namesOf(ch).some(id => d.ids.includes(id)));
    if (dep) {
      const id = namesOf(dep).find(x => d.ids.includes(x));
      errors.push(`${d.where} cannot just be left out: change "${dep.id}" (${dep.type}) in the same routine also names exercise "${id}", `
        + `and without ${d.where} it would do something other than what was meant — propose these changes again as one set that holds together`);
    }
  });
  if (errors.length > dropped.length) return fail(errors);
  if (dropped.length && !changes.length) return fail(errors);
  errors.length = 0;
  // Everything above validates one change against the ORIGINAL plan. These are the things that
  // are only wrong in company — each one validates alone, and together they are incoherent or
  // destructive. The user approves a screen, not a change, so the screen has to be coherent.
  const SCALAR = ['sets', 'reps', 'repsMin', 'repsMax', 'sec', 'inc', 'routine-prog', 'exercise-prog', 'rename-routine', 'week'];
  const sameValue = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
  const byRoutine = new Map();
  const weekdays = new Set();
  const removedRoutines = new Set();
  const addsPerRoutine = new Map();
  let addedRoutines = 0;

  // A change whose `after` already equals the plan is dropped rather than refused: one
  // redundant entry should not cost the whole review, and as padding around something
  // destructive it is exactly what should not reach the screen. If they all go, the answer was
  // "no change" and is reported as such below.
  const kept = changes.filter(ch => !(SCALAR.includes(ch.type) && sameValue(ch.before, ch.after)));

  // Checked per change above against the plan as it stands; two changes that each bring the
  // same exercise into one routine pass that alone and duplicate it together.
  const incoming = new Map();
  kept.forEach(ch => {
    const rid = ch.target.routineId;
    if (['add-exercise', 'swap-exercise'].includes(ch.type)) {
      const key = rid + '\u0000' + ch.after.id;
      if (incoming.has(key)) {
        errors.push(`changes "${incoming.get(key)}" and "${ch.id}" both bring exercise "${ch.after.id}" into routine "${routines.get(rid)?.name || rid}" — an exercise can appear in a routine only once, so keep one of them`);
      } else incoming.set(key, ch.id);
    }
    if (rid) {
      if (!byRoutine.has(rid)) byRoutine.set(rid, []);
      byRoutine.get(rid).push(ch.type);
    }
    if (ch.type === 'remove-routine') removedRoutines.add(rid);
    if (ch.type === 'add-routine') addedRoutines++;
    if (ch.type === 'add-exercise') addsPerRoutine.set(rid, (addsPerRoutine.get(rid) || 0) + 1);
    if (ch.type === 'week') {
      const d = ch.target.weekday;
      if (weekdays.has(d)) errors.push(`two changes both reschedule weekday ${d} — only one can win`);
      weekdays.add(d);
    }
  });

  byRoutine.forEach((types, rid) => {
    // A reorder is a permutation of the list as it stands. Applied after something that added,
    // removed or replaced an exercise it no longer describes that list, and the client throws
    // mid-apply — which discards the whole approved set and blames the app.
    if (types.includes('reorder') && types.some(t => ['add-exercise', 'remove-exercise', 'swap-exercise'].includes(t))) {
      errors.push(`routine "${routines.get(rid)?.name || rid}" is both reordered and restructured in one review — propose the reorder next time, against the list it will actually have`);
    }
    if (removedRoutines.has(rid) && types.some(t => t !== 'remove-routine')) {
      errors.push(`routine "${routines.get(rid)?.name || rid}" is removed and also changed in the same review`);
    }
  });

  // The bundle path bounds these; the change path did not, so 25 changes could walk past both.
  addsPerRoutine.forEach((n, rid) => {
    const have = (routines.get(rid)?.ex || []).length;
    if (have + n > MAX_EX_PER_ROUTINE) errors.push(`routine "${routines.get(rid)?.name || rid}" would end up with ${have + n} exercises, more than the ${MAX_EX_PER_ROUTINE} allowed`);
  });
  if (routines.size + addedRoutines - removedRoutines.size > MAX_ROUTINES) {
    errors.push(`the plan would end up with more than the ${MAX_ROUTINES} routines allowed`);
  }

  if (errors.length) return fail([...errors, ...dropped]);

  // Everything that was proposed turned out to duplicate an exercise or restate the plan. With
  // a duplicate among them this is not an honest "no change" — the summary still describes the
  // swap — so it goes back for repair rather than out as a reading.
  if (!kept.length && dropped.length) return fail(dropped);
  if (!kept.length) {
    // An empty change list and "no changes" are the same outcome; treat it as the latter
    // rather than showing someone an empty proposal screen (FR-25).
    return { ok: true, nochange: true, reading: clampStr(data.summary || data.reading || '', 1200) };
  }
  return {
    ok: true,
    proposal: {
      summary: clampStr(data.summary || '', 1200),
      evidence: {
        // Clamped because this is stored verbatim in the synced coach log, and trim() cannot
        // shrink a single oversized entry — one answer could push a profile permanently over
        // the state-sync limit.
        from: isStr(data.evidence?.from) ? clampStr(data.evidence.from, 40) : null,
        to: isStr(data.evidence?.to) ? clampStr(data.evidence.to, 40) : null,
        sessions: isInt(data.evidence?.sessions, 0, 10000) ? data.evidence.sessions : null
      },
      changes: kept,
      notes: (Array.isArray(data.notes) ? data.notes : []).filter(isStr).slice(0, 6).map(n => clampStr(n, 600))
    }
  };
}
