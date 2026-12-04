import Icon from '@shared/ui/Icon.jsx'
import { Button } from '@shared/ui/controls.jsx'
import { fmtRest } from '../../lib/progression/duration.js'
import { canMoveActiveWorkoutUnit } from '../../lib/active-workout-order.js'
import { completedVolumeOf } from '../../lib/workout-model.js'
import { fmtNum, fmtVol } from '@shared/lib/i18n/format.js'
import { t } from '@shared/lib/i18n/i18n.js'
import { sessionMediaSheet, sessionNoteSheet } from '@app/sheets.jsx'
import { useUI } from '@store/ui/useUI.js'
import { entryProgress } from '@domains/exercises/lib/exercise-chips.js'
import WorkoutSessionTime from './WorkoutSessionTime.jsx'

export default function ActiveWorkoutControls({
  A, S, editing, listMode, cur, wc, timer, work,
  addExercise, stopRest, startRest, addRest, moveCurrentUnit, swapExercise, onRemoveExercise, onFinish, onPause, completedAt,
}) {
  const exDone = A.entries.filter(entry => entryProgress(entry) === 'done').length
  const allDone = A.entries.length > 0 && exDone === A.entries.length
  const activeVolume = (A.entries || []).reduce((acc, e) => acc + (e.sets || []).reduce((sAcc, s) => sAcc + completedVolumeOf(s), 0), 0)
  const mediaCount = (A.media || []).length
  const curEntry = A.entries[cur]
  const ownRest = curEntry?.target?.restSec > 0 ? curEntry.target.restSec : 0
  const quickRestSec = ownRest || S.restSec || 90

  const onQuickRest = () => {
    if (A.backfill || editing) return
    if (timer) {
      addRest(30)
      useUI.getState().toast(t('Added {0} to rest', '30s'))
    } else {
      startRest(quickRestSec, cur)
      useUI.getState().toast(t('{0} rest', fmtRest(quickRestSec)))
    }
  }
  return (
  <div className="workout-ctrl-card">
    {!A.backfill && !editing && <WorkoutSessionTime start={A.start} pausedAt={A.pausedAt}
      completedAt={completedAt} onPause={onPause} timingSet={!!work} />}
    {!!A.entries.length && <div className="workout-actions-grid">
      <button type="button" className="btn-workout-action add" onClick={addExercise}>
        <Icon name="plus" />
        <span>{t('Add exercise')}</span>
      </button>
      {!A.backfill && !editing && completedAt == null && <div className={'btn-workout-action-wrap rest' + (timer ? ' is-timer-active' : '')}>
        <button type="button" className={'btn-workout-action rest' + (timer ? ' is-active' : '')}
          onClick={onQuickRest} aria-label={timer ? t('Add 30s to rest') : undefined}>
          {timer && <span className="w-rest-pulse-dot" aria-hidden="true" />}
          <Icon name="timer" />
          {timer
            ? <span className="w-rest-text">{fmtRest(timer.left)} <bdi className="w-rest-inc">+{fmtRest(30)}</bdi></span>
            : <span>{t('Quick rest')} <bdi>({fmtRest(quickRestSec)})</bdi></span>}
        </button>
        {timer && <button type="button" className="btn-workout-action-stop" onClick={stopRest}
          title={t('Stop')} aria-label={t('Stop')}><Icon name="close" /></button>}
      </div>}
    </div>}

    <details className="workout-session-details">
      <summary><Icon name="list" /><span>{t('Session details')}</span><Icon name="chevronDown" /></summary>
      <div className="workout-session-details-body">
        <div className="workout-live-stats-strip">
          <div className="w-stat-pill" title={t('Volume')}>
            <Icon name="dumbbell" className="w-stat-icn" />
            <span className="w-stat-lbl">{t('Volume')}</span>
            <span className="w-stat-val">{fmtVol(Math.round(activeVolume), S.unit || 'kg')}</span>
          </div>
          <div className="w-stat-sep" />
          <div className="w-stat-pill" title={t('Exercises')}>
            <Icon name="checkCircle" className="w-stat-icn" />
            <span className="w-stat-lbl">{t('Exercises')}</span>
            <span className="w-stat-val">{fmtNum(exDone)}/{fmtNum(A.entries.length)}</span>
          </div>
        </div>

        {wc.exerciseButtons && listMode && A.entries.length > 0 && (
          <div className="muted small" style={{ marginBottom: 4, textAlign: 'center' }}>
            {t('Move, swap and remove below act on the exercise marked {0}.', t('Current'))}
          </div>
        )}

        <div className="workout-actions-grid">
          <button
            type="button"
            className={'btn-workout-action note' + (A.note ? ' has-note' : '')}
            onClick={sessionNoteSheet}
          >
            <Icon name="note" />
            <span>{A.note ? t('Edit session note') : t('Add session note')}</span>
          </button>

          <button
            type="button"
            className={'btn-workout-action media' + (mediaCount > 0 ? ' has-media' : '')}
            onClick={sessionMediaSheet}
            title={t('Photos & videos')}
          >
            <Icon name="camera" />
            <span>{t('Photos & videos')}</span>
            {mediaCount > 0 && (
              <span className="w-action-badge">{fmtNum(mediaCount)}</span>
            )}
          </button>
        </div>

        {wc.exerciseButtons && A.entries.length > 0 && (
          <div className="workout-manage-actions">
            <div className="row" style={{ gap: 8 }}>
              <Button size="sm" icon="chevronUp" aria-label={t('Move up')}
                disabled={!!work || !canMoveActiveWorkoutUnit(A, cur, -1)} onClick={() => moveCurrentUnit(-1)}>{t('Move up')}</Button>
              <Button size="sm" trailingIcon="chevronDown" aria-label={t('Move down')}
                disabled={!!work || !canMoveActiveWorkoutUnit(A, cur, 1)} onClick={() => moveCurrentUnit(1)}>{t('Move down')}</Button>
            </div>
            <div style={{ height: 6 }} />
            <div className="row" style={{ gap: 8 }}>
              <Button size="sm" icon="swap" aria-label={t('Swap exercise')} disabled={!!work}
                onClick={() => swapExercise(cur)}>{t('Swap exercise')}</Button>
              <Button size="sm" icon="minus" style={{ color: 'var(--red)' }} disabled={!!work} onClick={onRemoveExercise}>{t('Remove exercise')}</Button>
            </div>
          </div>
        )}
      </div>
    </details>

    <button
      type="button"
      className={'btn-workout-finish' + (editing ? ' is-editor' : allDone ? ' all-done' : ' early')}
      onClick={onFinish}
    >
      {editing ? (
        <span className="finish-title">{t('Save changes')}</span>
      ) : allDone ? (
        <div className="finish-content">
          <Icon name="checkCircle" className="finish-icn" />
          <span className="finish-title">{t('Finish workout')}</span>
        </div>
      ) : (
        <div className="finish-content">
          <div className="finish-leading">
            <Icon name="check" className="finish-icn" />
            <span className="finish-title">{t('Finish workout early')}</span>
          </div>
          <span className="finish-progress-capsule">
            {fmtNum(exDone)} {t('of')} {fmtNum(A.entries.length)} {t('exercises')}
          </span>
        </div>
      )}
    </button>

  </div>
  )
}
