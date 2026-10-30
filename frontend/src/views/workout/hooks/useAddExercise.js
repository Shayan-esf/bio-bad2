import { useUI } from '@store/ui/useUI.js'
import { exerciseNameText } from '@shared/lib/i18n/format.js'
import { t } from '@shared/lib/i18n/i18n.js'
import { exConfigSheet, exercisePicker } from '@app/sheets.jsx'
import { applyIntensifierPlan, buildSets, defaultConfig, freestyleConfig, modeOf, supersetUnits } from '@domains/workout/lib/history/history.js'
import { builtOutOfProgression, buildPlannedEntry } from '@domains/workout/lib/session-start.js'
import { dbLoadFor, historyAs, ownedWeightsFor, withMeaning } from '@domains/exercises/lib/dumbbells.js'
import { defaultIncrement, weightIncrement } from '@domains/workout/lib/progression/progression.js'
import { dropGrid } from '@domains/workout/lib/plates.js'
import { insertionIndexAfterCurrentUnit } from '@domains/workout/lib/supersetFlow.js'
import { joinSessionNoProg } from '@domains/workout/lib/session-noprog.js'
import { sessionHistory } from '@domains/workout/lib/history/backfill.js'

// Adds an exercise after the current unit: the button under the session and the header menu's
// Add. A freehand add inherits the current unit's routine (and its noProg), a planned one is
// built by its routine and a freestyle one reproduces what you did last time.
export function useAddExercise({ A, S, update, focusMode, focusPointerEpoch }) {
  const addExercise = () => exercisePicker((ex, quick) => {
    // A freehand add inherits the current unit's routine (its `rid`) so it lands in that
    // routine's block in a combined session and gets a real prescription; a routine-less
    // freestyle session has no `rid` to inherit. It inherits the block's `noProg` too: an
    // exercise added to a rehab or deload routine's block is kept out of progression like the
    // rest of it, the way a swap or an edit there is — it takes the routine's own numbers and
    // never becomes the baseline the regular sessions progress from. An exercise kept out by
    // hand (its ⋯ menu) is that exercise's own choice for today and is not passed on; a session
    // kept out as a whole (the header ⋮) takes the new one with it (joinSessionNoProg).
    const curEntry = A.entries[A.cur]
    const curRid = curEntry?.rid
    const routine = curRid ? S.routines.find(r => r.id === curRid) : null
    const freestyle = !routine
    const noProg = !freestyle && builtOutOfProgression(curEntry, routine)
    // Freestyle has no routine prescription to apply: show the last target in the config
    // sheet and carry its completed rows forward. A planned session uses its configured
    // target when progression is off, while progression-enabled sessions keep their path.
    const seed = freestyle ? freestyleConfig(sessionHistory(S), { id: ex.id, ...defaultConfig(ex.id) }) : null
    const commit = cfg => {
      if (focusMode) focusPointerEpoch.current++
      update(s => {
        const full = { ...cfg, id: ex.id }
        // A planned session builds the exercise the way its routine would (prescription, reps
        // source, target); freestyle reproduces what you did last time.
        // Read from before the session's day when it is logged into the past (sessionHistory).
        const past = sessionHistory(s)
        // Freestyle stamps the meaning of a dumbbell weight and reads last time in it, the way
        // buildPlannedEntry does for a planned exercise (lib/exercise/dumbbells.js).
        const built = freestyle
          ? { target: withMeaning(s, cfg, ex.id), plan: null, sets: applyIntensifierPlan(buildSets(historyAs(past, ex.id, dbLoadFor(s, full)), full, {
            step: modeOf(full) === 'reps' ? (ownedWeightsFor(s, full) || weightIncrement(full, s.unit)) : defaultIncrement(ex.id, s.unit), preferLast: true,
          }), full, dropGrid(s, full)) }
          : buildPlannedEntry(past, full, routine, { noProg })
        const insertAt = insertionIndexAfterCurrentUnit(supersetUnits(s.active.entries), s.active.cur, s.active.entries.length)
        s.active.entries.splice(insertAt, 0, joinSessionNoProg(s.active, { id: ex.id, added: true, ...built, ...(curRid ? { rid: curRid } : {}), ...(noProg ? { noProg: true } : {}) }))
        s.active.cur = insertAt
        useUI.getState().shiftRestOwner(insertAt, 1)
      })
    }
    // The "+" on a picker row reads as "add this now" — routed through the same detail
    // sheet before, so it added nothing until you'd scrolled past it and found the real
    // button. Quick-add commits with the same default (or, freestyle, last-session) config
    // the sheet would have opened with; tapping the row still opens that sheet for anyone
    // who wants to set sets/reps first.
    if (quick) { commit(seed || defaultConfig(ex.id)); useUI.getState().toast(t('“{0}” added to {1}', exerciseNameText(ex), routine ? routine.name : t('Freestyle'))) }
    // The confirm names what it changes: this workout, never the routine behind it.
    else exConfigSheet(ex, null, commit, null, routine, seed, null, t('Add to this workout'))
  })
  return { addExercise }
}
