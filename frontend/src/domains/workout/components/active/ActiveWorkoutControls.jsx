import Elapsed from '@shared/ui/Elapsed.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { Button } from '@shared/ui/controls.jsx'
import { fmtRest } from '../../lib/progression/duration.js'
import { canMoveActiveWorkoutUnit } from '../../lib/active-workout-order.js'
import { completedVolumeOf } from '../../lib/workout-model.js'
import { fmtNum, fmtVol } from '@shared/lib/i18n/format.js'
import { t } from '@shared/lib/i18n/i18n.js'
import { sessionMediaSheet, sessionNoteSheet } from '@app/sheets.jsx'
import { useUI } from '@store/ui/useUI.js'

// The session's control card under the exercise: Prev/Next, set progress, the live stats strip,
// the quick actions (add, rest, note, media), the order/swap/remove actions and Finish.
export default function ActiveWorkoutControls({
  A, S, editing, listMode, units, unitIdx, cur, done, total, wc, timer, work, navigateUnit,
  addExercise, stopRest, startRest, addRest, moveCurrentUnit, swapExercise, onRemoveExercise, onFinish,
  onPause,
}) {
  const exDone = A.entries.filter(e => e.sets.length && e.sets.every(s => s.done)).length
  const allDone = A.entries.length > 0 && exDone === A.entries.length
  const setPct = total > 0 ? Math.min(100, Math.round((done / total) * 100)) : 0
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
    {!listMode && units.length > 1 && (
      <div className="workout-stepper-row">
        <button
          type="button"
          className="workout-step-btn prev"
          disabled={unitIdx <= 0}
          onClick={() => navigateUnit(-1)}
          aria-label={t('Prev')}
        >
          <Icon name={document.documentElement?.dir === 'rtl' ? 'chevronRight' : 'chevronLeft'} />
          <span>{t('Prev')}</span>
        </button>

        <div className="workout-step-counter">
          <span className="workout-step-idx">{fmtNum(unitIdx + 1)}</span>
          <span className="workout-step-sep">{t('of')}</span>
          <span className="workout-step-total">{fmtNum(units.length)}</span>
          <span className="workout-step-lbl">{t('exercises')}</span>
        </div>

        <button
          type="button"
          className="workout-step-btn next"
          disabled={unitIdx < 0 || unitIdx >= units.length - 1}
          onClick={() => navigateUnit(1)}
          aria-label={t('Next')}
        >
          <span>{t('Next')}</span>
          <Icon name={document.documentElement?.dir === 'rtl' ? 'chevronLeft' : 'chevronRight'} />
        </button>
      </div>
    )}

    {/* Feature 1: Compact Set Progress Bar */}
    <div className="workout-ctrl-set-progress">
      <div className="workout-ctrl-set-info">
        <span className="w-set-prog-lbl">{t('Sets progress')}</span>
        <span className="w-set-prog-val">
          {fmtNum(done)} {t('of')} {fmtNum(total)} {t('sets')} ({fmtNum(setPct)}%)
        </span>
      </div>
      <div className="workout-ctrl-set-track">
        <div className="workout-ctrl-set-fill" style={{ width: `${setPct}%` }} />
      </div>
    </div>

    {/* Feature 2: Minimal Live Stats Strip */}
    <div className="workout-live-stats-strip">
      <div className="w-stat-pill" title={t('Volume')}>
        <Icon name="dumbbell" className="w-stat-icn" />
        <span className="w-stat-lbl">{t('Volume')}</span>
        <span className="w-stat-val">{fmtVol(Math.round(activeVolume), S.unit || 'kg')}</span>
      </div>
      <div className="w-stat-sep" />
      <div className="w-stat-pill" title={t('Duration')}>
        <Icon name="timer" className="w-stat-icn" />
        <span className="w-stat-lbl">{t('Duration')}</span>
        <span className="w-stat-val"><Elapsed start={A.start} /></span>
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

    {/* Features 3 & 4: Quick Actions Grid (Add Exercise, Quick Rest, Session Note, Media) */}
    <div className="workout-actions-grid">
      <button
        type="button"
        className="btn-workout-action add"
        onClick={addExercise}
      >
        <Icon name="plus" />
        <span>{t('Add exercise')}</span>
      </button>

      <div className={'btn-workout-action-wrap rest' + (timer ? ' is-timer-active' : '')}>
        <button
          type="button"
          className={'btn-workout-action rest' + (timer ? ' is-active' : '')}
          onClick={onQuickRest}
          disabled={!!(A.backfill || editing)}
          title={timer ? t('Add 30s to rest') : t('Quick rest')}
        >
          {timer ? (
            <>
              <span className="w-rest-pulse-dot" />
              <Icon name="timer" />
              <span className="w-rest-text">{fmtRest(timer.left)} <span className="w-rest-inc">(+30s)</span></span>
            </>
          ) : (
            <>
              <Icon name="timer" />
              <span>{t('Quick rest')} ({fmtRest(quickRestSec)})</span>
            </>
          )}
        </button>
        {timer && (
          <button
            type="button"
            className="btn-workout-action-stop"
            onClick={e => { e.stopPropagation(); stopRest() }}
            title={t('Stop')}
            aria-label={t('Stop')}
          >
            <Icon name="close" />
          </button>
        )}
      </div>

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

    {/* Finish Workout CTA */}
    <button
      type="button"
      className={'btn-workout-finish' + (allDone ? ' all-done' : ' early')}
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

    {!editing && onPause && (
      <div style={{ marginTop: 10, display: 'flex', justifyContent: 'center' }}>
        <button
          type="button"
          onClick={onPause}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '7px 16px',
            fontSize: 12,
            fontWeight: 600,
            borderRadius: 12,
            background: 'var(--surface-2, rgba(255, 255, 255, 0.05))',
            color: 'var(--label-2, #94a3b8)',
            border: '1px solid var(--sep, rgba(255, 255, 255, 0.1))',
            cursor: 'pointer',
            transition: 'all 0.15s ease',
          }}
          title={t('Pause workout')}
          aria-label={t('Pause workout')}
        >
          <Icon name="pause" style={{ fontSize: 13 }} />
          <span>{t('Pause workout')}</span>
        </button>
      </div>
    )}
  </div>
  )
}
