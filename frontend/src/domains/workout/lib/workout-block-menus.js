import { menuSheet, exerciseDetailSheet, exerciseNoteSheet, exerciseHistorySheet, barWeightSheet } from '@app/sheets.jsx'
import { fmtDate } from '@shared/lib/i18n/format.js'
import { t, exerciseNameFor, exerciseNameClass } from '@shared/lib/i18n/i18n.js'
import { fmtRest } from './progression/duration.js'
import { isWarmupRow, isFailureSet, isDropSet, isRestPauseSet } from './workout-model.js'
import { canBeWarmup, setLabel, setSpanAt } from './history/history.js'

/**
 * The two menus an exercise block opens: everything that is not a set you are logging right now
 * (openMore), and the set number's own menu (openSetMenu). Both were closures inside
 * ExerciseBlock and are the same item lists here — only the bindings they read arrive as ctx.
 */
export function openMore(ctx) {
  const {
    S, entry, entryIdx, ex, cfg, guidance, last, plateLoading, loadSummary, setVisionModalOpen,
    onSwap, busy, onAddWarmup, onNoProg, onProgressionSettings, onRest, routineUpdate,
    onPairPrev, onPairNext, onMoveUp, onMoveDown, canMoveUp, canMoveDown, onRemoveExercise,
  } = ctx
  // The exercise's own rest, or the default it falls back to (lib/workout/supersetFlow.js restSecFor).
  const ownRest = entry.target?.restSec > 0 ? entry.target.restSec : 0
  const restSub = ownRest ? fmtRest(ownRest) : t('Default ({0})', fmtRest(S.restSec))
  return menuSheet({
    title: exerciseNameFor(ex),
    titleClass: exerciseNameClass(ex),
    sections: [
      { title: t('Today'), items: [
        { icon: 'camera', label: t('مربی هوشمند با دوربین (AI Vision)'), onClick: () => setVisionModalOpen(true) },
        onSwap && { icon: 'swap', label: t('Swap exercise'), onClick: onSwap, disabled: busy },
        { icon: 'sunrise', label: t('Add warm-up set'), onClick: onAddWarmup },
        { icon: 'note', label: entry.note ? t('Edit note') : t('Add note'), sub: entry.note || undefined, onClick: () => exerciseNoteSheet(entryIdx) },
        onNoProg && { icon: 'chartLineSlash', label: t('Don’t count for progression'), sub: t('This exercise, this session only'), on: entry.noProg === true, onClick: () => onNoProg(entry.noProg !== true) },
      ] },
      { title: t('Look it up'), items: [
        { icon: 'history', label: t('History'), sub: last ? t('Last time') + ' ' + fmtDate(last.d) : undefined, onClick: () => exerciseHistorySheet(entry.id) },
        { icon: 'info', label: t('How to do it'), onClick: () => exerciseDetailSheet(ex) },
      ] },
      { title: t('Settings'), items: [
        onProgressionSettings && { icon: 'slider', label: t('Exercise settings'), sub: guidance ? t(guidance.policyLabel) : t('Sets, reps, rest, progression'), onClick: onProgressionSettings },
        onRest && { icon: 'timer', label: t('Rest timer'), sub: restSub, onClick: onRest },
        plateLoading && { icon: 'plate', label: t('Plate loading'), sub: loadSummary, onClick: () => barWeightSheet(entry.id, cfg) },
        routineUpdate && { icon: 'clipboard', label: t('Update routine'), sub: routineUpdate.sub, onClick: routineUpdate.run },
      ] },
      { title: t('Order and supersets'), items: [
        onPairPrev && { icon: 'link', label: t('Make superset with previous'), onClick: onPairPrev },
        onPairNext && { icon: 'link', label: t('Make superset with next'), onClick: onPairNext },
        onMoveUp && { icon: 'chevronUp', label: t('Move up'), onClick: onMoveUp, disabled: busy || !canMoveUp },
        onMoveDown && { icon: 'chevronDown', label: t('Move down'), onClick: onMoveDown, disabled: busy || !canMoveDown },
      ] },
      { items: [
        onRemoveExercise && { icon: 'trash', label: t('Remove exercise'), onClick: onRemoveExercise, danger: true, disabled: busy },
      ] },
    ],
  })
}

// The set number is the set's own menu: drop / burst / remove — three things that used to
// sit as chips and an X on every single row.
export function openSetMenu(s, i, ctx) {
  const {
    entry, mode, perSide, editing, speedUnit, setNumOf, sideTagOf,
    setPhaseAt, toggleFailureAt, addDropRow, addBurstRow, onCopySetAt, onRemoveSetAt,
  } = ctx
  const warm = isWarmupRow(s)
  const sideTag = sideTagOf(s)
  menuSheet({
    title: warm ? t('Warm-up') : sideTag ? t('Set {0} ({1})', setNumOf(s, i), sideTag) : t('Set {0}', setNumOf(s, i)),
    subtitle: setLabel(entry.id, s, entry.target, speedUnit),
    sections: [
      // A warm-up logged as a work set (or the other way round) changes phase here. Reps sets
      // only, the kind a warm-up is added as; one work set always stays, and a per-side
      // exercise's work sets keep their sides, so a warm-up there is not made one again.
      { items: [
        !warm && mode === 'reps' && canBeWarmup(s) && entry.sets.some((x, j) => j !== i && !isWarmupRow(x)) && { icon: 'sunrise', label: t('Make it a warm-up set'), onClick: () => setPhaseAt(i, true) },
        warm && mode === 'reps' && !perSide && { icon: 'dumbbell', label: t('Count it as a working set'), onClick: () => setPhaseAt(i, false) },
        // Taken to failure: a toggle with its check, like the menu's other on/off rows. It counts
        // as RIR 0 wherever effort is read, unless a rating was logged on the set. A timed
        // per-side pair is one set, so both halves get it.
        !warm && mode !== 'cardio' && { icon: 'gauge', label: t('Taken to failure'), sub: t('Nothing left in the tank'), on: isFailureSet(s), onClick: () => toggleFailureAt(i) },
      ] },
      { title: t('Add to this set'), items: [
        !warm && mode === 'reps' && !isRestPauseSet(s) && { icon: 'arrowDown', label: t('Drop set'), sub: t('+ Drop'), onClick: () => addDropRow(i) },
        !warm && mode === 'reps' && !isDropSet(s) && { icon: 'bolt', label: t('Rest-pause burst'), sub: t('+ Burst'), onClick: () => addBurstRow(i) },
      ] },
      { items: [
        onCopySetAt && { icon: 'copy', label: t('Copy this set'), onClick: () => onCopySetAt(i) },
        { icon: 'trash', label: t('Remove this set'), danger: true, disabled: !editing && entry.sets.length <= setSpanAt(entry.sets, i)[1], onClick: () => onRemoveSetAt(i) },
      ] },
    ],
  })
}
