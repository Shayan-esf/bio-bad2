import { EFFORT, effortOf, repStep } from './history/history.js'
import { isMachineExercise } from '../../exercises/lib/exercises.js'
import { INCLINE_STEP, clampIncline, hasIncline, inclineFits } from './incline.js'
import { speedUnitOf, toSpeed, fromSpeed } from './progression/speed.js'
import { t } from '@shared/lib/i18n/i18n.js'

/**
 * Which three columns a set row gets, and how each one reads and writes. Moved out of
 * ExerciseBlock untouched: the machine/cardio detection, the column objects and their
 * `view`/`store` conversions are the same expressions in the same order — only the
 * dependencies arrive as one argument instead of as closures.
 */
export function buildSetColumns({ S, cfg, ex, entry, mode, cardio, timed, bw, bells, loadStep }) {
  const isMachine = isMachineExercise(ex, cfg) || entry.sets.some(s => s.level != null || (s.min != null && timed))
  const isMachineTimed = timed && isMachine
  const isMachineCardio = cardio && (isMachine || cfg.level != null || entry.sets.some(s => s.level != null)) && !/treadmill|\brun\b|running|\bjog|sprint/i.test(ex?.n || '')

  const levelCol = {
    f: 'level',
    step: 1,
    dec: false,
    hd: t('Level'),
    view: (v, s) => (v != null && v !== '' ? v : (s?.w != null && s.w !== '' ? s.w : undefined)),
    store: v => (v == null || v === '' ? null : Math.max(1, Math.round(Number(v))))
  }

  const minCol = {
    f: 'min',
    step: 1,
    dec: false,
    hd: isMachineTimed ? t('Minutes') : t('Duration (min)'),
    view: (v, s) => (v != null && v !== '' ? v : (s?.sec != null && s.sec !== '' ? Math.round(s.sec / 60) || 1 : undefined)),
    store: v => (v == null || v === '' ? null : Math.max(0, Math.round(Number(v))))
  }

  const loadCol = { f: 'w', step: loadStep, dec: true, hd: bw ? t('Added ({0})', S.unit)
    : bells === 'each' ? t('Each ({0})', S.unit) : bells === 'total' ? t('Both ({0})', S.unit) : t('Weight ({0})', S.unit) }
  // The reps column is the total in every mode, unilateral included — the stepper walks in
  // twos there so the number you land on is one you can actually split evenly.
  const repCol = { f: 'r', step: repStep(cfg), dec: false, hd: t('Reps') }
  const col1 = cardio ? minCol
    : isMachineTimed ? minCol
      : timed ? { f: 'sec', step: 5, dec: false, hd: t('Seconds') }
        : loadCol
  // Speed is stored in km/h and shown in the profile's unit (lib/progression/speed.js): `view` turns the
  // stored number into the one on screen, `store` the one typed or stepped back into km/h.
  const speedUnit = speedUnitOf(S)
  const col2 = isMachineCardio ? levelCol
    : cardio ? { f: 'speed', step: 0.5, dec: true, hd: speedUnit === 'mph' ? t('Speed (mph)') : t('Speed (km/h)'),
        view: v => toSpeed(v, speedUnit), store: v => fromSpeed(v, speedUnit) }
      : isMachineTimed ? levelCol
        : timed ? loadCol : repCol
  // Effort (RIR or RPE, whichever the profile logs) only makes sense for weighted rep sets,
  // not cardio/timed holds, and is opt-in since it adds a third stepper to every row. `opt`
  // because an unlogged effort is not the same as 0 — RIR 0 says the set went to failure.
  const kind = effortOf(S)
  const eff = EFFORT[kind]
  // The effort column carries the scale key (`eff`) and its field name; unlike weight/reps it
  // is not a stepper — it opens a colour-coded picker (see effortCell). `f` is s.rir or s.rpe.
  // Cardio's third column is the treadmill's incline (lib/workout/incline.js), on the exercises that have
  // one and on any whose rows already carry a grade. `opt` again: a cleared field is no incline,
  // and `store` keeps whatever is typed on the half percent between 0 and 40.
  const inclineCol = cardio && (inclineFits(ex) || entry.sets.some(hasIncline))
    ? { f: 'incline', step: INCLINE_STEP, dec: true, opt: true, hd: t('Incline (%)'), store: clampIncline } : null
  const col3 = cardio ? inclineCol : mode === 'reps' && eff ? { f: eff.f, eff: kind, hd: t(eff.hd) } : null

  return { col1, col2, col3 }
}
