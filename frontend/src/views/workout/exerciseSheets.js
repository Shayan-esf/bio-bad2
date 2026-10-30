import { durationSheet } from '@shared/ui/DurationWheel.jsx'
import { REST_MAX, fmtRest } from '@domains/workout/lib/progression/duration.js'
import { exConfigSheet, confirmSheet } from '@app/sheets.jsx'
import { exOr } from '@domains/exercises/lib/exercises.js'
import { builtOutOfProgression, buildPlannedEntry, plannedConfigOf } from '@domains/workout/lib/session-start.js'
import { isWarmupRow } from '@domains/workout/lib/workout-model.js'
import { routineChangesFromEntry, updateRoutineFromEntry } from '@domains/workout/lib/routines.js'
import { sessionHistory } from '@domains/workout/lib/history/backfill.js'
import { t } from '@shared/lib/i18n/i18n.js'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'

// The sheets an exercise opens from its own menu inside the session: the "keep this in the
// routine" offer, its rest, and its progression settings. They read the store at open time and
// fail closed if the workout or the entry moved while the sheet was open.

export function routineUpdateFor(update, A, S, editing, idx) {
  const restWord = v => (Number(v) > 0 ? fmtRest(v) : t('Default ({0})', fmtRest(S.restSec)))
  const entry = A.entries[idx]
  const routine = !editing && entry?.rid ? S.routines.find(r => r.id === entry.rid) : null
  const found = routine ? routineChangesFromEntry(routine, A.entries, idx) : null
  if (!found) return null
  const activeId = A.id
  const entryId = entry.id
  return {
    // A rest reads as the wheel shows it: "3:00", and 0 (no rest of its own) as the default.
    sub: found.changes.map(c => c.key === 'note' ? t('Note')
      : c.key === 'warmupSets' ? t('Warm-up sets') + ' ' + c.from + ' → ' + c.to
      : t('Rest') + ' ' + restWord(c.from) + ' → ' + restWord(c.to)).join(' · '),
    run: () => confirmSheet({
      title: t('Update “{0}”?', routine.name),
      message: t('Copy this exercise’s warm-up sets, and the rest and note from its Exercise settings, into the routine. A note added for today stays with this workout. Your workout history is kept.'),
      confirmText: t('Update routine'),
      onConfirm: () => {
        let applied = null
        update(s => {
          // The sheet can outlive the workout, or the exercise at this index: fail closed.
          const target = s.routines.find(r => r.id === routine.id)
          if (!target || s.active?.id !== activeId || s.active.entries?.[idx]?.id !== entryId) return
          applied = updateRoutineFromEntry(target, s.active.entries, idx)
        })
        if (applied) useUI.getState().toast(t('Routine updated'))
      },
    }),
  }
}

// An exercise's own rest, from its ⋯ menu: the same wheel as the default rest timer, where 0:00
// means "no rest of its own", so the default applies. Like everything edited on the exercise
// from inside the session it is this session's; the menu's Update routine offers to keep it.
export function openExerciseRest(update, idx) {
  const state = useStore.getState().S
  const entry = state.active?.entries?.[idx]
  if (!entry) return
  const activeId = state.active.id
  const entryId = entry.id
  durationSheet({
    title: t('Rest for this exercise'),
    value: entry.target?.restSec > 0 ? entry.target.restSec : 0, max: REST_MAX,
    off: t('Default ({0})', fmtRest(state.restSec)),
    footer: t('Rest after each set of this exercise. 0:00 means your default rest.'),
    onDone: v => update(s => {
      const e = s.active?.id === activeId ? s.active.entries?.[idx] : null
      if (!e || e.id !== entryId) return
      e.target = { ...(e.target || {}), restSec: v }
    }),
  })
}

export function openProgressionSettings(update, idx) {
  const state = useStore.getState().S
  const entry = state.active?.entries?.[idx]
  if (!entry) return
  const activeId = state.active.id
  const entryId = entry.id
  const entryCount = state.active.entries.length
  // A combined session's entries each carry a `rid`; progression settings read from that
  // entry's own routine, not a session-wide one.
  const routine = state.routines.find(r => r.id === entry.rid)
  // The sheet opens at the plan's sets and reps rather than today's prescription (see
  // plannedConfigOf), so saving it unchanged rebuilds the rows the entry already has.
  const opened = plannedConfigOf(entry)
  exConfigSheet(exOr(entryId), opened, cfg => {
    // Store updates clone the state tree. If this exact object is no longer at the captured
    // index, the list changed while the sheet was open; an id check alone cannot distinguish
    // duplicate occurrences of the same exercise, so fail closed before cloning again.
    // Every store write clones the tree (the bar-weight stepper inside this very sheet does
    // one), so object identity is useless here. Same workout, same list length and the same
    // exercise at the captured index is what "nothing shifted" means.
    const current = useStore.getState().S
    if (current.active?.id !== activeId || current.active.entries?.length !== entryCount || current.active.entries?.[idx]?.id !== entryId) return
    update(s => {
      const activeEntry = s.active?.id === activeId ? s.active.entries?.[idx] : null
      // The sheet may outlive its workout or entry. Never apply its result to whatever later
      // happens to occupy the same index.
      if (!activeEntry || activeEntry.id !== entryId) return
      const full = { ...cfg, id: activeEntry.id }
      // The weight the sheet showed is today's. Left as it was, it is not an edit of the plan's:
      // stamped as the plan, a later edit of the reps would restart from today's load as though
      // it had been typed in (nextPrescription), so the plan keeps its own.
      if ((cfg.weight || 0) === (opened.weight || 0) && activeEntry.planned?.weight != null) full.weight = activeEntry.planned.weight
      const activeRoutine = s.routines.find(r => r.id === activeEntry.rid)
      // A config without a set count keeps the rows the session already has.
      if (!(full.sets > 0)) full.sets = activeEntry.sets.filter(x => !isWarmupRow(x)).length || 1
      // The sheet edits sets, reps, weight and warm-ups as well as the rule — so the rows are
      // rebuilt from the new config exactly the way the session start builds them (same reps
      // source, same prescription, same stamped target, and in a workout logged into the past the
      // same history from before its day), and only what you already logged is
      // kept in place (done warm-ups first, then done work sets, then the fresh remainder).
      // Without a prescription only in a routine kept out of progression: an exercise kept out
      // by hand keeps its prescription, so its Undo leaves the numbers it should count at.
      const built = buildPlannedEntry(sessionHistory(s), full, activeRoutine, { noProg: builtOutOfProgression(activeEntry, activeRoutine) })
      const fresh = built.sets
      const doneWarm = activeEntry.sets.filter(x => x.done && isWarmupRow(x))
      const doneWork = activeEntry.sets.filter(x => x.done && !isWarmupRow(x))
      const freshWarm = fresh.filter(isWarmupRow)
      const freshWork = fresh.filter(x => !isWarmupRow(x))
      activeEntry.target = built.target
      activeEntry.plan = built.plan
      activeEntry.planned = built.planned
      if (built.carried) activeEntry.carried = true
      else delete activeEntry.carried
      activeEntry.sets = [...doneWarm, ...freshWarm.slice(doneWarm.length), ...doneWork, ...freshWork.slice(doneWork.length)]
    })
  }, null, routine)
}
