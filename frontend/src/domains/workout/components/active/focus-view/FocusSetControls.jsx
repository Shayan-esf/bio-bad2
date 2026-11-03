import { isMachineExercise } from '@domains/exercises/lib/exercises.js'
import { clampIncline, hasIncline, inclineFits, INCLINE_MAX, INCLINE_STEP } from '@domains/workout/lib/incline.js'
import { t } from '@shared/lib/i18n/i18n.js'
import { toSpeed, fromSpeed } from '@domains/workout/lib/progression/speed.js'
import { Button, Stepper } from '@shared/ui/controls.jsx'

export function FocusSetControls({ mode, set, entry, setIdx, ex, S, speedUnit, readOnly, busy, loadStep, stepLoad, onField, onStartTimed, onProgress }) {
  return <>{mode === 'cardio' ? <>
    <Stepper label={t('Duration (min)')} ariaLabel="duration" value={set.min || 0} step={1} decimal={false} disabled={readOnly}
      onChange={value => onField(setIdx, 'min', value)} />
    {isMachineExercise(ex, entry.target) && !/treadmill|\brun\b|running|\bjog|sprint/i.test(ex?.n || '') ? (
      <Stepper label={t('Level')} ariaLabel="level" value={set.level ?? set.w ?? 1} step={1} decimal={false} disabled={readOnly}
        onChange={value => { onField(setIdx, 'level', value); onField(setIdx, 'w', value) }} />
    ) : (
      <Stepper label={speedUnit === 'mph' ? t('Speed (mph)') : t('Speed (km/h)')} ariaLabel="speed" value={toSpeed(set.speed || 0, speedUnit)} step={0.5} disabled={readOnly}
        onChange={value => onField(setIdx, 'speed', fromSpeed(value, speedUnit))} />
    )}
    {/* The treadmill's grade, where the exercise has one (lib/workout/incline.js). */}
    {(inclineFits(ex) || entry.sets.some(hasIncline)) && <Stepper label={t('Incline (%)')} ariaLabel="incline" value={set.incline || 0} step={INCLINE_STEP} max={INCLINE_MAX} disabled={readOnly}
      onChange={value => onField(setIdx, 'incline', clampIncline(value))} />}
  </> : mode === 'time' && (isMachineExercise(ex, entry.target) || set.level != null || set.min != null) ? <>
    <Stepper label={t('Duration (min)')} ariaLabel="duration" value={set.min ?? (set.sec ? Math.round(set.sec / 60) : 1)} step={1} decimal={false} disabled={readOnly}
      onChange={value => { onField(setIdx, 'min', value); onField(setIdx, 'sec', value * 60) }} />
    <Stepper label={t('Level')} ariaLabel="level" value={set.level ?? set.w ?? 1} step={1} decimal={false} disabled={readOnly}
      onChange={value => { onField(setIdx, 'level', value); onField(setIdx, 'w', value) }} />
    <div className="focus-timed">
      <strong>{t('{0} min hold', set.min ?? (set.sec ? Math.round(set.sec / 60) : 1))}</strong>
      <Button icon="play" aria-label={t('Start set')} disabled={readOnly || busy}
        onClick={() => onStartTimed(setIdx, onProgress)}>{t('Start')}</Button>
    </div>
  </> : <>
    <Stepper label={t('Load ({0})', S.unit)} ariaLabel="load" value={set.w || 0} step={loadStep} onStep={stepLoad} disabled={readOnly}
      onChange={value => onField(setIdx, 'w', value)} />
    {mode === 'time' ? <div className="focus-timed">
      <strong>{t('{0}s hold', set.sec || entry.target?.sec || 45)}</strong>
      <Button icon="play" aria-label={t('Start set')} disabled={readOnly || busy}
        onClick={() => onStartTimed(setIdx, onProgress)}>{t('Start')}</Button>
    </div> : <Stepper label={t('Reps')} ariaLabel="reps" value={set.r || 0} step={1} decimal={false} disabled={readOnly}
      onChange={value => onField(setIdx, 'r', value)} />}
  </>}</>
}
