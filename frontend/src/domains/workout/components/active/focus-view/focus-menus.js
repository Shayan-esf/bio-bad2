import { exOr } from '@domains/exercises/lib/exercises.js'
import { exerciseNameFor, t } from '@shared/lib/i18n/i18n.js'
import { isWarmupRow, isFailureSet, toggleFailure } from '@domains/workout/lib/workout-model.js'
import { exerciseDetailSheet, exerciseHistorySheet, exerciseNoteSheet, menuSheet, barWeightSheet } from '@app/sheets.jsx'
import { addBurstTo, addDropTo, toggleWarmup } from './focus-set-helpers.js'

/* The two ⋮ menus of the focus screen. A plain factory rather than a hook: it is built from
   values the screen already has and only ever opened by a press. */
export function createFocusMenus({
  entry, entryIdx, ex, set, mode, S, busy, setIdx,
  onMutateSet, onRemoveSetAt, onProgressionSettings, onNoProg, onPairPrev, onPairNext, onSwap, onRemoveExercise,
  openVision,
}) {
  const openExerciseMenu = () => menuSheet({
    title: exerciseNameFor(exOr(entry.id)),
    items: [
      { icon: 'camera', label: t('مربی هوشمند با دوربین (AI Vision)'), onClick: openVision },
      { icon: 'pencil', label: entry.note ? t('Edit note') : t('Add note'), onClick: () => exerciseNoteSheet(entryIdx) },
      { icon: 'info', label: t('Details'), onClick: () => exerciseDetailSheet(exOr(entry.id)) },
      { icon: 'history', label: t('History'), onClick: () => exerciseHistorySheet(entry.id) },
      { icon: 'chartLine', label: t('Progression settings'), onClick: onProgressionSettings },
      onNoProg && { icon: 'pause', label: t('Don’t count for progression'), sub: t('This exercise, this session only'), on: entry.noProg === true, onClick: () => onNoProg(entry.noProg !== true) },
      mode === 'reps' && { icon: 'plate', label: t('Plate loading'), onClick: () => barWeightSheet(entry.id, { ...(entry.target || {}), id: entry.id }) },
      onPairPrev && { icon: 'link', label: t('Make superset with previous'), onClick: onPairPrev },
      onPairNext && { icon: 'link', label: t('Make superset with next'), onClick: onPairNext },
      { icon: 'shuffle', label: t('Swap exercise'), onClick: onSwap, disabled: busy },
      { icon: 'trash', label: t('Remove exercise'), onClick: onRemoveExercise, danger: true, disabled: busy },
    ],
  })

  const openSetMenu = () => menuSheet({
    title: t('Set {0}', setIdx + 1),
    items: [
      { icon: 'flame', label: isWarmupRow(set) ? t('Mark as work set') : t('Mark as warm-up'), onClick: () => onMutateSet(setIdx, toggleWarmup) },
      { icon: 'arrowDown', label: t('Add drop set'), onClick: () => onMutateSet(setIdx, row => addDropTo(row, entry.target)) },
      { icon: 'bolt', label: t('Add burst'), onClick: () => onMutateSet(setIdx, row => addBurstTo(row, entry.target?.intensifier?.type === 'restpause' ? entry.target.intensifier.restSec : (S.restPauseSec || 15))) },
      !isWarmupRow(set) && mode !== 'cardio' && { icon: 'gauge', label: t('Taken to failure'), sub: t('Nothing left in the tank'), on: isFailureSet(set), onClick: () => onMutateSet(setIdx, toggleFailure) },
      { icon: 'trash', label: t('Delete set'), danger: true, disabled: entry.sets.length <= 1, onClick: () => onRemoveSetAt(setIdx) },
    ],
  })

  return { openExerciseMenu, openSetMenu }
}
