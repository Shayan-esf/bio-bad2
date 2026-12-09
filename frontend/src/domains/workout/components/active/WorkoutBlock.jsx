import Icon from '@shared/ui/Icon.jsx'
import { Button } from '@shared/ui/controls.jsx'
import { useId } from 'react'
import WorkoutExerciseMedia from './WorkoutExerciseMedia.jsx'
import ExerciseNotes from '../exercise-block/ExerciseNotes.jsx'
import { setNumberAt } from '../../lib/workout-set-ops.js'
import { exOr, betterWeight } from '../../../exercises/lib/exercises.js'
import { entryDbLoad, bellsIn, ownedWeightsFor, stepOwned } from '../../../exercises/lib/dumbbells.js'
import { t } from '@shared/lib/i18n/i18n.js'
import { isFailureSet } from '../../lib/workout-model.js'
import { lastEntryFor, bestWeightFor, modeOf, isBw, isPerSide, pinnedNoteFor, exNoteFor } from '../../lib/history/history.js'
import { loadKindFor, baseWeightFor, loadSequence } from '../../lib/plates.js'
import { progressionGuidance } from '../../lib/progression/progression-copy.js'
import { sessionHistory } from '../../lib/history/backfill.js'
import { speedUnitOf } from '../../lib/progression/speed.js'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { weightIncrement, stepWeight } from '../../lib/progression/progression.js'
import { workoutControls } from '../../lib/workout-controls.js'
import { buildSetColumns } from '../../lib/workout-set-columns.js'
import { buildSetMutations } from '../../lib/workout-set-mutations.js'
import { openMore as openMoreSheet, openSetMenu as openSetMenuSheet } from '../../lib/workout-block-menus.js'
import { useVisionSetLog } from '../../hooks/useVisionSetLog.js'
import { loadLine as loadLineOf, loadSummaryText } from '../exercise-block/set-load-line.jsx'
import { setSlots } from '../exercise-block/set-slots.jsx'
import { headerBlock, tagsRow, planLine, refLine, guidanceRow, setActionsRow, visionModal } from '../exercise-block/exercise-block-meta.jsx'
import RestTimer from '../RestTimer.jsx'

/**
 * One exercise of the live session. What is left here is the wiring: what the rows mean (mode,
 * columns, the plate sequence), the writers of lib/workout-set-mutations.js and the menus of
 * lib/workout-block-menus.js, all handed to the render helpers of components/exercise-block/ as
 * one `ctx`. Those helpers hold the markup, moved verbatim.
 */
export function ExerciseBlock({ entryIdx, compact, dense, editing, highlightSet, showRestTimer, onToggle, onToggleSide, onField, onAddSet, onRemoveSet, onAddWarmup, onRemoveWarmup, onRemoveSetAt, onCopySetAt, onStartTimed, onPairPrev, onPairNext, onSetRowRef, onProgressionSettings, onRest, onNoProg, routineUpdate, onSwap, onMoveUp, onMoveDown, canMoveUp, canMoveDown, onRemoveExercise, busy }) {
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const working = useUI(s => s.work)
  const restEnds = useUI(s => s.timer?.endsAt)
  const swipeHint = useUI(s => (s.swipeHint?.idx === entryIdx ? s.swipeHint : null))
  const setFlash = useUI(s => (s.setFlash?.idx === entryIdx ? s.setFlash : null))
  const optsId = useId()
  const entry = S.active.entries[entryIdx]
  const ex = exOr(entry.id)
  const { visionModalOpen, setVisionModalOpen, visionRule, activeSetIdx, handleVisionSetComplete } =
    useVisionSetLog({ entry, entryIdx, ex, singleSet: compact, onField, onToggle, onToggleSide })
  const mode = modeOf({ ...(entry.target || {}), id: entry.id })
  const cardio = mode === 'cardio'
  const timed = mode === 'time'
  // The history the rows were built from: before the session's day when it is logged into the
  // past (sessionHistory), so "last time", the best set and the Best chip are not from later on.
  const H = sessionHistory(S)
  // The routine's own last session of this exercise (or any, for a routine that has none), the
  // same one the rows and the progression line were built from (#216).
  const last = lastEntryFor(H, entry.id, entry.rid)
  const standingNote = exNoteFor(S, entry.id)
  // Only worth surfacing while there is still work left: once the exercise is finished, a note
  // telling you what to do in it is behind you, and the block is already long.
  const pinnedNote = entry.sets.some(s => !s.done) ? pinnedNoteFor(S, entry.id) : null
  // The number is the heaviest logged set, or the working weight you kept.
  // On an assistance machine the best is the least help, and a 0 on either side means "nothing
  // logged" rather than a record (issue #232).
  // Read in the meaning this session logs a dumbbell weight in (lib/exercise/dumbbells.js), so a past
  // "40 total" is not a record a "22 each" set has to beat.
  const meaning = entryDbLoad(entry)
  const bestHist = bestWeightFor(H, entry.id, meaning)
  const bestKept = (H.exWeights[entry.id] || {}).w || 0
  const best = cardio ? 0
    : bestHist > 0 && bestKept > 0 ? betterWeight(entry.id, bestHist, bestKept) : Math.max(bestHist, bestKept)
  // What the progression policy decided for this session, and why (issue #17). Computed when
  // the session was built so the reason matches the numbers already in the rows.
  const plan = entry.plan
  const guidance = progressionGuidance(plan)
  // The plan this exercise was built from (issue #275), on one quiet line in every view — the
  // routine's "2 × 10" is the thing the rows are measured against. An entry built before plans
  // were stamped, and a freestyle one, has no plan to show.
  const planned = entry.planned && mode !== 'cardio' ? entry.planned : null
  // Zero added weight must stay editable: a bodyweight set can become weighted
  // later, or return to zero without losing its load control (issue #460).
  const cfg = { ...(entry.target || {}), id: entry.id }
  const bw = !cardio && isBw(cfg)
  // A unilateral exercise logs each side on its own (issue #60): work rows render as an L and an
  // R sub-row, each with its own weight/reps/effort and done tick. Warm-ups stay single.
  const perSide = mode === 'reps' && isPerSide(cfg)
  const loadStep = mode === 'reps' ? weightIncrement(cfg, S.unit) : 2.5
  // With the dumbbells you own listed (issue #376), + and − walk from bell to bell — 9, 11, 13 —
  // instead of along the increment's grid; an off-list weight goes to the nearest bell that way.
  const owned = mode === 'reps' ? ownedWeightsFor(S, cfg) : null
  const stepLoad = (v, step, dir) => (owned ? stepOwned(owned, v, dir) : stepWeight(v, step, dir))
  // The weight column says what a dumbbell weight means when the exercise has said (#474): one
  // bell or both together. A one-arm exercise holds one bell, so its plain heading is already true.
  const bells = !bw && bellsIn(cfg) === 2 ? meaning : 'as'
  const { col1, col2, col3 } = buildSetColumns({ S, cfg, ex, entry, mode, cardio, timed, bw, bells, loadStep })
  const speedUnit = speedUnitOf(S)
  // Which of the optional control groups this profile wants on screen (Settings → During a
  // workout → Workout controls). The lean default keeps the sets and one "more" button; each
  // switch brings one of the old always-visible button rows back.
  const wc = workoutControls(S)
  // Drops/bursts mutate the row in place — same card, not a new set with its own long rest.
  // A planned exercise (see the exercise's "Intensifier" config) arrives with these already
  // filled in by applyIntensifierPlan; these only add/edit/remove entries live from here on.
  const { setPhaseAt, toggleFailureAt, addDropRow, addBurstRow, setSide, removeDrop, removeCluster,
    setDropField, setClusterField, bump, sideBump, pickEffort, pickSideEffort } = buildSetMutations({ S, entry, entryIdx, mode, update, onField, onToggle, onToggleSide, stepLoad })
  // Plate loading, per set row (lib/workout/plates.js): which plates make THIS row's weight, from the
  // plates you own. 'pairs' splits what is beyond the bar per side, 'single' is one stack (a
  // belt, a sled), 'none' shows nothing. Only reps mode has a weight to load, and a saved workout
  // being corrected (#203) has nothing left to load, so its rows stay bare.
  const plateLoading = mode === 'reps' && !editing
  const loadKind = plateLoading ? loadKindFor(S, cfg) : 'none'
  const base = baseWeightFor(S, entry.id)
  // The rows and their drop-set sub-rows form one sequence in the order the bar sees them, keyed
  // `i` for a set and `i:dN` for its N-th drop; a rest-pause burst keeps the set's weight, so it
  // is not in the sequence.
  const loadSeq = loadSequence({ S, kind: loadKind, base, sets: entry.sets, perSide })
  const loadSummary = loadSummaryText({ ex, loadKind, base, S })
  // The set number is the set's own menu: drop / burst / remove — three things that used to
  // sit as chips and an X on every single row.
  // A timed per-side exercise plans in L/R pairs, so the two halves of a pair read as one set
  // number — "Set 1 — Left" then "Set 1 — Right" — rather than counting every row.
  const setNumOf = (s, i) => setNumberAt(entry.sets, i)
  const sideTagOf = s => s.side === 'L' ? t('Left') : s.side === 'R' ? t('Right') : null
  // A set taken to failure wears a small "F" on its number, the button every row's menu opens
  // from. The button's own label speaks for it, so a screen reader hears it with the set number.
  const failMark = s => isFailureSet(s) ? <span className="failmark" aria-hidden="true">{t('F')}</span> : null
  const failSay = (s, label) => isFailureSet(s) ? label + ', ' + t('Taken to failure') : label
  // Swipe on sets (v1.3.11, Settings → Workout): a set row swiped toward the start of the line is
  // removed with an Undo, toward the end copied below itself. Off, the row is the plain row it was.
  const swipeOn = !!(wc.swipeSets && onCopySetAt && onRemoveSetAt)
  const loadLine = key => loadLineOf(key, ctx)
  // Everything about this exercise that is not a set you are logging right now lives behind one
  // button, and every set's own menu sits on its number (both in lib/workout-block-menus.js).
  const openMore = () => openMoreSheet(ctx)
  const openSetMenu = (s, i) => openSetMenuSheet(s, i, ctx)
  const isCurrent = highlightSet ?? entryIdx === (S.active.cur ?? 0)
  const ctx = { S, update, entry, entryIdx, ex, cfg, mode, cardio, timed, dense, compact, editing, busy,
    H, last, meaning, best, plan, guidance, planned, speedUnit, wc,
    col1, col2, col3, loadStep, stepLoad, perSide, plateLoading, loadSummary, loadSeq, loadLine,
    setPhaseAt, toggleFailureAt, addDropRow, addBurstRow, setSide, removeDrop, removeCluster, setDropField, setClusterField,
    bump, sideBump, pickEffort, pickSideEffort, setNumOf, sideTagOf, failMark, failSay, swipeOn, swipeHint, setFlash, working, restEnds, optsId,
    visionModalOpen, setVisionModalOpen, visionRule, activeSetIdx, handleVisionSetComplete,
    visionSingleSet: compact, visionRestSec: entry.target?.restSec ?? S.restSec, openMore, openSetMenu,
    nextSetIdx: !editing && isCurrent ? entry.sets.findIndex(s => !s.done) : -1,
    onToggle, onToggleSide, onField, onAddSet, onRemoveSet, onAddWarmup, onRemoveWarmup, onRemoveSetAt, onCopySetAt, onStartTimed, onPairPrev, onPairNext, onSetRowRef,
    onProgressionSettings, onRest, onNoProg, routineUpdate, onSwap, onMoveUp, onMoveDown, canMoveUp, canMoveDown, onRemoveExercise }
  return <>
    <WorkoutExerciseMedia key={entry.id} ex={ex} size={S.gifSize} compact={compact || dense} />
    {headerBlock(ctx)}
    {/* Kept out of progression: by hand for this session (the ⋯ menu, with its undo right here),
        or by a deload or rehab routine, which owns that choice and offers no undo. On in every
        view, compact included: it changes what the next session is built from. */}
    {entry.noProg === true && <div className="noprog">
      <Icon name="chartLineSlash" /><span>{t('Not counted for progression')}</span>
      {onNoProg && <button type="button" className="chip" onClick={() => onNoProg(false)}>{t('Undo')}</button>}
    </div>}
    {/* compact view keeps the plan line: it is what the rows are measured against */}
    {dense && planLine(ctx)}
    {wc.pairButtons && !compact && !dense && (onPairPrev || onPairNext) && <div className="row" style={{ gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {onPairPrev && <Button size="xs" variant="tinted" icon="link" title={t('Make superset with previous')} onClick={onPairPrev}>{t('Make superset with previous')}</Button>}
      {onPairNext && <Button size="xs" variant="tinted" icon="link" title={t('Make superset with next')} onClick={onPairNext}>{t('Make superset with next')}</Button>}
    </div>}
    {/* compact view drops everything from here to the sets card — it is all still on the ⋯ menu
        (note, details, history, bar weight, progression) or is display-only (tags, "last time"). */}
    {!dense && <>
    {/* Collapsible Notes: single preview row when multiple notes exist, expandable on tap */}
    <ExerciseNotes cfgNote={cfg.note} standingNote={standingNote} pinnedNote={pinnedNote} entryNote={entry.note} />
    {planLine(ctx)}
    {refLine(ctx)}
    </>}
    {showRestTimer && <RestTimer inline />}
    <div className="card workout-set-card">
      {/* the header carries the same eff3/timed sizing as the rows, or the labels drift off their
          columns; over L/R rows it also has to skip the side badge that sits in front of the weight cell */}
      <div className={'sethead' + (col3 ? ' eff3' : '') + (timed ? ' timed' : '') + (perSide ? ' per-side' : '') + (wc.steppers ? '' : ' plain')}><span className="n-sp" /><span className="w-sp">{col1.hd}</span>{col2 && <span className="r-sp">{col2.hd}</span>}{col3 && <span className={col3.eff ? 'eff-sp' : 'r-sp'}>{col3.hd}</span>}{timed && <span className="ck-sp" />}<span className="ck-sp" /></div>
      <span id={optsId} className="vh">{t('Options: copy, remove')}</span>
      {setSlots(ctx)}
      {setActionsRow(ctx)}
    </div>
    {!dense && <div className="workout-exercise-context">
      {tagsRow(ctx)}
      {guidanceRow(ctx)}
    </div>}
    {visionModal(ctx)}
  </>
}
