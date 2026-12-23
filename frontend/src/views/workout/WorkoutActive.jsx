import Icon from '@shared/ui/Icon.jsx'
import { Button } from '@shared/ui/controls.jsx'
import LightSessionBanner from '@domains/workout/components/LightSessionBanner.jsx'
import { sessionNoProg } from '@domains/workout/lib/session-noprog.js'
import WorkoutChips from '@domains/workout/components/WorkoutChips.jsx'
import WorkoutScrollAnchor from '@domains/workout/components/WorkoutScrollAnchor.jsx'
import { afterScrollRestore, scrollRestorePending } from '@app/components/Modals.jsx'
import { blockPropsFor } from '@domains/workout/lib/workout-block-props.js'
import { completedWorkoutAt } from '@domains/workout/lib/finish-workout.js'
import { t } from '@shared/lib/i18n/i18n.js'
import ActiveWorkoutControls from '@domains/workout/components/active/ActiveWorkoutControls.jsx'
import ActiveWorkoutHud from '@domains/workout/components/active/ActiveWorkoutHud.jsx'
import WorkoutCards from '@domains/workout/components/active/WorkoutCards.jsx'
import WorkoutList from '@domains/workout/components/active/WorkoutList.jsx'
import { PauseOverlay } from '@domains/workout/index.js'
import { useAddExercise } from '@domains/workout/hooks/useAddExercise.js'
import { useRowRefs } from '@domains/workout/hooks/useRowRefs.js'
import { useSwipeHint } from '@domains/workout/hooks/useSwipeHint.js'
import { useWorkoutHold } from '@domains/workout/hooks/useWorkoutHold.js'
import { useWorkoutKeys } from '@domains/workout/hooks/useWorkoutKeys.js'
import { useWorkoutPresence } from '@domains/workout/hooks/useWorkoutPresence.js'
import { useWorkoutView } from '@domains/workout/hooks/useWorkoutView.js'
import { useWorkoutScroll } from '@domains/workout/hooks/useWorkoutScroll.js'
import { useWorkoutSetOps } from '@domains/workout/hooks/useWorkoutSetOps.js'
import { useWorkoutToggle } from '@domains/workout/hooks/useWorkoutToggle.js'
import { useWorkoutMenus } from '@domains/workout/hooks/useWorkoutMenus.js'
import { useWorkoutSession } from '@domains/workout/hooks/useWorkoutSession.js'

import { useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import './ActiveWorkout.css'

import { VisionAlbum } from '@domains/workout/components/vision/components/VisionClips.jsx'
import { resolveAthleteProfile } from '@domains/workout/components/vision/lib/muscle-overlay.js'

export function ActiveWorkout() {
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const liveRest = useUI(s => s.startRest)
  const addRest = useUI(s => s.addRest)
  const stopRest = useUI(s => s.stopRest)
  const stopWork = useUI(s => s.stopWork)
  const work = useUI(s => s.work)
  const timer = useUI(s => s.timer)
  const A = S.active
  const editing = !!A.editingWorkoutId
  const completedAt = completedWorkoutAt(A)
  // A past workout has no rest to time — the sets were done days ago. The work timer for
  // timed sets stays, since counting a hold is how its duration gets entered.
  const startRest = (A.backfill || editing) ? () => {} : liveRest

  // Which layout and which unit, and the marker actions that go with them.
  const { units, cur, unit, unitIdx, isSuperset, workoutView, listMode, focusMode, dense,
    ssTitle, ssSub, collapseOn, opened, finished, collapsed, setUnitOpen, wc,
    selectFocusEntry, advanceFocusUnit, navigateUnit, focusUnit, LAYOUT_LABEL, openLayoutMenu,
  } = useWorkoutView({ S, A, update })

  // Superset flow: center the actionable row when completing a set moves to the partner or
  // back to the first exercise of the next round. Entry-bound maps keep repeated exercise IDs
  // distinct, while each rendered set index identifies the existing row within that entry.
  const { focusPointerEpoch, exRefs, setRefs, bindExRef, bindSetRef, progressHighWater } = useRowRefs(A)
  useSwipeHint({ S, A, update, wc, cur, listMode })
  const { lastCur, listRef, hdrRef, revealCur, scrollToUnit, pickChip } = useWorkoutScroll({
    A, cur, isSuperset, listMode, workoutView, collapsed, setUnitOpen, update, exRefs, setRefs,
    afterScrollRestore, scrollRestorePending,
  })

  const { mutEntry, setField, modeAt, addSet, removeSet, addWarmup, removeWarmup, removeSetAt, pairAt, unpairAt,
    onPairPrev, onPairNext, moveUnitAt, moveCurrentUnit, setNoProg, routineKeepsOut,
    noProgSwitchable, toggleSessionNoProg, swapExercise,
  } = useWorkoutSetOps({ A, S, update, editing, focusMode, cur, isSuperset, focusPointerEpoch, lastCur, progressHighWater })

  const { toggle } = useWorkoutToggle({ S, editing, modeAt, update, progressHighWater, collapseOn, startRest, stopRest, revealCur })
  const { addExercise } = useAddExercise({ A, S, update, focusMode, focusPointerEpoch })
  const { startTimed } = useWorkoutHold({ A, S, editing, mutEntry, toggle })

  const { openViewMenu, discardWorkout, confirmRemoveExercise, removeExerciseSheet } = useWorkoutMenus({
    A, S, update, nav, editing, workoutView, LAYOUT_LABEL, openLayoutMenu, addExercise,
    noProgSwitchable, toggleSessionNoProg, unit, cur, focusPointerEpoch, progressHighWater, stopRest, stopWork,
  })

  useWorkoutKeys({ listMode, listRef, scrollToUnit, navigateUnit, startTimed, toggle, modeAt, focusUnit })
  useWorkoutPresence(editing)
  const { finishNow, exitScreen, handlePause, handleResume } = useWorkoutSession({ update, editing, nav, discardWorkout })

  // One prop object per entry so the card and list layouts share the exact same wiring.
  const ctx = {
    editing, A, S, work, update, toggle, startTimed, routineKeepsOut, confirmRemoveExercise,
    setField, mutEntry, addSet, removeSet, addWarmup, removeWarmup, removeSetAt, moveUnitAt, swapExercise, setNoProg,
  }
  const blockProps = idx => blockPropsFor(idx, ctx)
  const chipRow = A.entries.length > 0 && (wc.exerciseChips || !listMode)
    ? <WorkoutChips entries={A.entries} cur={cur} onPick={pickChip} showChips={wc.exerciseChips}
      listMode={listMode} navigateUnit={navigateUnit} sessionId={A.id} onMove={moveUnitAt}
      onToggleLight={noProgSwitchable ? toggleSessionNoProg : undefined} />
    : null

  const athleteProfile = resolveAthleteProfile(S)

  return <WorkoutScrollAnchor enabled={collapseOn} collapsed={[...collapsed].join(',')}>
    <VisionAlbum key={A.id} body={athleteProfile.body} profile={athleteProfile}>
    <div inert={A.pausedAt ? true : undefined}>
      <ActiveWorkoutHud A={A} editing={editing} cur={cur} listMode={listMode}
        chipRow={chipRow} hdrRef={hdrRef} onExit={exitScreen} onOpenMenu={openViewMenu}
        onPickEntry={index => {
          const unit = units.find(group => group.includes(index))
          if (unit) pickChip({ unit, key: unit.join('-'), entry: index })
        }} />
      {sessionNoProg(A) && <LightSessionBanner onTurnOff={noProgSwitchable ? toggleSessionNoProg : undefined} />}
      {editing ? <p className="workout-mode-note muted small">{t('Editing a saved workout. Date and duration stay unchanged.')}</p>
        : A.backfill && <p className="workout-mode-note muted small">{t('Logging a past workout, so no rest timers.')}</p>}

      {A.entries.length ? (listMode
        ? <WorkoutList A={A} units={units} cur={cur} collapsed={collapsed} opened={opened}
          collapseOn={collapseOn} finished={finished} setUnitOpen={setUnitOpen} focusUnit={focusUnit}
          unpairAt={unpairAt} bindExRef={bindExRef} bindSetRef={bindSetRef} blockProps={blockProps}
          dense={dense} pairAt={pairAt} listRef={listRef} ssTitle={ssTitle} ssSub={ssSub} />
        : <WorkoutCards A={A} unit={unit} unitIdx={unitIdx} units={units} isSuperset={isSuperset} cur={cur}
          focusMode={focusMode} timer={timer} work={work} navigateUnit={navigateUnit}
          ssTitle={ssTitle} ssSub={ssSub} unpairAt={unpairAt} bindExRef={bindExRef} bindSetRef={bindSetRef}
          blockProps={blockProps} pairAt={pairAt} onPairPrev={onPairPrev} onPairNext={onPairNext}
          focusPointerEpoch={focusPointerEpoch.current} selectFocusEntry={selectFocusEntry}
          advanceFocusUnit={advanceFocusUnit} />)
        : <div className="empty workout-empty">
          <div className="ico"><Icon name="dumbbell" /></div>
          <p>{t('Freestyle workout. Add your first exercise and off you go.')}</p>
          <Button type="button" variant="primary" icon="plus" onClick={addExercise}>{t('Add exercise')}</Button>
        </div>}

      <ActiveWorkoutControls A={A} S={S} editing={editing} listMode={listMode}
        cur={cur} wc={wc} timer={timer} work={work}
        addExercise={addExercise} stopRest={stopRest} startRest={startRest} addRest={addRest}
        moveCurrentUnit={moveCurrentUnit} swapExercise={swapExercise} onRemoveExercise={removeExerciseSheet}
        onFinish={finishNow} onPause={handlePause} completedAt={completedAt} />
      <div className="workout-end-spacer" />
    </div>
    {A.pausedAt && (
      <PauseOverlay
        pausedAt={A.pausedAt}
        onResume={handleResume}
        onFinish={finishNow}
      />
    )}
    </VisionAlbum>
  </WorkoutScrollAnchor>
}
