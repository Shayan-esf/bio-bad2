import { useStore } from '@store/core/useStore.js'
import { exOr } from '@domains/exercises/lib/exercises.js'
import { exerciseNameFor, t } from '@shared/lib/i18n/i18n.js'
import { fmtNum } from '@shared/lib/i18n/format.js'
import { EFFORT, effortOf, modeOf } from '@domains/workout/lib/history/history.js'
import { lastEntryFor, pinnedNoteFor } from '@domains/workout/lib/history/history.js'
import { effortColor, rirOf } from '@domains/workout/lib/progression/effort.js'
import { progressionGuidance } from '@domains/workout/lib/progression/progression-copy.js'
import { clustersOf, dropsOf, isSideSet } from '@domains/workout/lib/workout-model.js'
import { weightIncrement, stepWeight } from '@domains/workout/lib/progression/progression.js'
import { speedUnitOf } from '@domains/workout/lib/progression/speed.js'
import { effortPickerSheet } from '@app/sheets.jsx'
import { ownedWeightsFor, stepOwned } from '@domains/exercises/lib/dumbbells.js'
import Icon from '@shared/ui/Icon.jsx'
import { Button } from '@shared/ui/controls.jsx'
import VisionCoachModal from '../vision/VisionCoachModal.jsx'
import './FocusView.css'
import { FocusCardHeader, FocusContext } from './focus-view/FocusCardHead.jsx'
import { FocusSupersetBar } from './focus-view/FocusSupersetBar.jsx'
import { PlateBadge, PlanBadge, Prescription } from './focus-view/FocusBadges.jsx'
import { FocusSideSet } from './focus-view/FocusSideSet.jsx'
import { FocusSetControls } from './focus-view/FocusSetControls.jsx'
import { FocusSetExtras } from './focus-view/FocusSetExtras.jsx'
import { FocusPager } from './focus-view/FocusPager.jsx'
import { useFocusPointers } from './focus-view/useFocusPointers.js'
import { useVisionSetLog } from '../../hooks/useVisionSetLog.js'
import { createFocusMenus } from './focus-view/focus-menus.js'
import WorkoutExerciseMedia from './WorkoutExerciseMedia.jsx'
import RestTimer from '../RestTimer.jsx'

export default function FocusView({
  entryIdx, unit, onToggle, onToggleSide, onField, onMutateSet, onStartTimed,
  onAddWarmup, onRemoveSetAt, onProgressionSettings, onSwap, onRemoveExercise,
  onNoProg, busy, onSelectEntry, onAdvanceUnit, onPairPrev, onPairNext, onUnpair, pointerEpoch,
}) {
  const S = useStore(state => state.S)
  const speedUnit = speedUnitOf(S)
  const entry = S.active.entries[entryIdx]
  const ex = exOr(entry.id)
  const last = lastEntryFor(S, entry.id)
  const pinnedNote = pinnedNoteFor(S, entry.id)
  const guidance = progressionGuidance(entry.plan)
  const { setIdx, firstOpenSet, selectSet, selectSequence, clearPointer, sequence, sequenceIdx } =
    useFocusPointers({ entry, entryIdx, unit, entries: S.active.entries, pointerEpoch, onSelectEntry })
  const set = entry.sets[setIdx]
  const locked = !set.done && setIdx > firstOpenSet
  const readOnly = set.done || locked
  const mode = modeOf({ ...(entry.target || {}), id: entry.id })
  const effort = effortOf(S)
  const effortField = EFFORT[effort]?.f
  const effortValue = effortField ? set[effortField] ?? null : null
  const effortTint = effortValue == null ? null : effortColor(rirOf({ [effortField]: effortValue }))
  const loadStep = weightIncrement({ ...(entry.target || {}), id: entry.id }, S.unit)
  // Bell to bell over the dumbbells you own, when the profile lists them (issue #376).
  const owned = mode === 'reps' ? ownedWeightsFor(S, { ...(entry.target || {}), id: entry.id }) : null
  const stepLoad = owned ? (v, _step, dir) => stepOwned(owned, v, dir) : stepWeight
  const drops = dropsOf(set).length ? dropsOf(set) : Array.isArray(set.drops) ? set.drops : []
  const bursts = clustersOf(set).length ? clustersOf(set) : Array.isArray(set.clusters) ? set.clusters : []

  const onProgress = ({ unitDone }) => {
    const active = useStore.getState().S.active
    if (!active) return
    if (unitDone) {
      onAdvanceUnit()
      const nextEntryIdx = useStore.getState().S.active?.cur
      if (nextEntryIdx !== entryIdx) clearPointer(nextEntryIdx)
    }
    else if (unit.length === 1) selectSet(setIdx + 1)
    else clearPointer(active.cur)
  }

  const complete = () => {
    if (!isSideSet(set)) return onToggle(setIdx, onProgress)
    const sides = set.done ? ['L', 'R'] : ['L', 'R'].filter(side => !set.sides[side].done)
    sides.forEach((side, index) => onToggleSide(setIdx, side, index === sides.length - 1 ? onProgress : undefined))
  }

  const { visionModalOpen, visionRule, activeSetIdx, handleVisionSetComplete, setVisionModalOpen } =
    useVisionSetLog({ entry, entryIdx, ex, singleSet: unit.length > 1, onField, onToggle, onToggleSide })
  const openVision = () => {
    clearPointer(entryIdx)
    setVisionModalOpen(true)
  }
  const closeVision = () => setVisionModalOpen(false)

  const openEffort = () => effortPickerSheet(effort, effortValue, value => onField(setIdx, effortField, value))
  const { openExerciseMenu, openSetMenu } = createFocusMenus({
    entry, entryIdx, ex, set, mode, S, busy, setIdx,
    onMutateSet, onRemoveSetAt, onProgressionSettings, onNoProg, onPairPrev, onPairNext, onSwap, onRemoveExercise,
    openVision,
  })

  return <div className="focus-view" data-testid="focus-view">
    <div className="focus-card">
      {unit.length > 1 && <FocusSupersetBar S={S} unit={unit} entryIdx={entryIdx} setIdx={setIdx} sequence={sequence} sequenceIdx={sequenceIdx} selectSequence={selectSequence} onUnpair={onUnpair} />}
      <FocusCardHeader ex={ex} set={set} openExerciseMenu={openExerciseMenu} openVision={openVision} />
      <WorkoutExerciseMedia key={entry.id} ex={ex} size={S.gifSize} compact />

      <FocusContext mode={mode} ex={ex} set={set} entry={entry} last={last} pinnedNote={pinnedNote} guidance={guidance} onProgressionSettings={onProgressionSettings} />
      <Prescription entry={entry} setIdx={setIdx} unit={S.unit} fallbackRest={S.restSec}>
        <PlanBadge entry={entry} mode={mode} />
        <PlateBadge S={S} entry={entry} set={set} />
        {entry.noProg === true && <span className="focus-badge warning"><Icon name="pause" />{t('Not counted for progression')}{onNoProg && <button type="button" className="focus-badge-action" onClick={() => onNoProg(false)}>{t('Undo')}</button>}</span>}
      </Prescription>
      {locked && <p className="focus-lock-note" role="status">{t('Complete set {0} to edit this one.', firstOpenSet + 1)}</p>}

      <RestTimer inline />
      <div data-testid="focus-set" className={(set.done ? 'complete ' : '') + (locked ? 'locked' : '')}>
        {isSideSet(set) ? <div className="focus-sides"><FocusSideSet side="L" set={set} setIdx={setIdx} S={S} loadStep={loadStep} stepLoad={stepLoad} readOnly={readOnly} onMutateSet={onMutateSet} onToggleSide={onToggleSide} onProgress={onProgress} /><FocusSideSet side="R" set={set} setIdx={setIdx} S={S} loadStep={loadStep} stepLoad={stepLoad} readOnly={readOnly} onMutateSet={onMutateSet} onToggleSide={onToggleSide} onProgress={onProgress} /></div> : <>
          <FocusSetControls mode={mode} set={set} entry={entry} setIdx={setIdx} ex={ex} S={S} readOnly={readOnly} busy={busy} loadStep={loadStep} stepLoad={stepLoad} speedUnit={speedUnit} onField={onField} onStartTimed={onStartTimed} onProgress={onProgress} />
        </>}
        <FocusSetExtras drops={drops} bursts={bursts} setIdx={setIdx} loadStep={loadStep} stepLoad={stepLoad} readOnly={readOnly} onMutateSet={onMutateSet} />
        {mode === 'reps' && effortField && <button className={'effcell focus-effort' + (effortValue == null ? ' is-empty' : '')}
          style={effortTint ? { color: effortTint, borderColor: effortTint, background: `color-mix(in srgb, ${effortTint} 20%, var(--surface-2))` } : undefined}
          aria-label={t(EFFORT[effort].hd)} disabled={readOnly} onClick={openEffort}>{effortValue == null ? t(EFFORT[effort].hd) : fmtNum(effortValue)}</button>}
      </div>
      <Button variant="primary" icon="check" aria-label={t('Complete set')} onClick={complete}>{set.done ? t('Completed') : t('Complete')}</Button>
      <div className="focus-secondary">
        <button className="focus-skip" aria-label={t('Skip set')} disabled={setIdx >= entry.sets.length - 1} onClick={() => selectSet(setIdx + 1)}>
          <Icon name="play" />{t('Skip')}
        </button>
        <button className="iconbtn" aria-label={t('Set menu')} onClick={openSetMenu}><Icon name="more" /></button>
      </div>
    </div>

    <FocusPager entry={entry} setIdx={setIdx} selectSet={selectSet} />

    {visionModalOpen && (
      <VisionCoachModal
        exercise={ex}
        rule={visionRule}
        exerciseName={exerciseNameFor(ex)}
        referenceClip={ex?.gif}
        sets={entry.sets}
        defaultTarget={entry.target?.reps ?? entry.target?.r}
        singleSet={unit.length > 1}
        currentSetIdx={activeSetIdx}
        restSec={entry.target?.restSec ?? S.restSec ?? 90}
        onCompleteSet={handleVisionSetComplete}
        onClose={closeVision}
      />
    )}
  </div>
}
