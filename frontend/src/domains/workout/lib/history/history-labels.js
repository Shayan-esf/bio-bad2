// Pure formatting, effort-scale, mode, and label helpers for workout history.
import { fmtNum } from '@shared/lib/i18n/format.js'
import { fmtSpeed } from '../progression/speed.js'
import { hasIncline } from '../incline.js'
import { isCardio, isBodyweightEq, isMachineExercise } from '../../../exercises/lib/exercises.js'
import { isFailureSet, isSideSet, dropsOf, clustersOf } from '../workout-model.js'
import { backoffStepOf, backoffWeights } from '../progression/backoff.js'
import { dbLoadOf, bellsIn } from '../../../exercises/lib/dumbbells.js'
import { isPerSide } from './history-rows.js'
import { t } from '@shared/lib/i18n/i18n-core.js'
import { isPyramid, pyramidLabel } from '../progression/pyramid.js'

export function modeOf(cfg) {
  const m = cfg && cfg.mode
  if (m === 'reps' || m === 'time' || m === 'cardio') return m
  return isCardio(cfg && cfg.id) ? 'cardio' : 'reps'
}
export const isTimed = cfg => modeOf(cfg) === 'time'

export const isBw = cfg => (cfg && cfg.bodyweight != null ? !!cfg.bodyweight : isBodyweightEq(cfg && cfg.id))
export const sideReps = reps => (reps || 0) / 2
export const repStep = cfg => (isPerSide(cfg) ? 2 : 1)
export const setsFromRows = (cfg, rows) => {
  const n = Math.max(0, Number(rows) || 0)
  return modeOf(cfg) === 'time' && isPerSide(cfg) ? Math.ceil(n / 2) : n
}

export function fmtSec(sec) {
  const n = Math.max(0, Math.round(Number(sec) || 0))
  return Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0')
}

export const EFFORT = {
  rir: { f: 'rir', hd: 'RIR', step: 0.5, min: 0, max: 10 },
  rpe: { f: 'rpe', hd: 'RPE', step: 0.5, min: 6, max: 10 }
}

export function stepEffort(kind, cur, dir) {
  const e = EFFORT[kind]
  if (!e) return cur ?? null
  if (cur == null) return dir < 0 ? null : e.min
  const n = Math.round((cur + dir * e.step) * 100) / 100
  if (dir < 0 && n < e.min) return null
  return dir > 0 ? Math.min(e.max, n) : Math.max(e.min, n)
}

export const capEffort = (kind, v) =>
  (v == null || !EFFORT[kind] ? v : Math.min(EFFORT[kind].max, v))

export const effortOf = S => {
  const e = S && S.effort
  return e === 'none' || EFFORT[e] ? e : (S && S.showRir ? 'rir' : 'none')
}

const effortTail = s => {
  const k = s.rir != null ? 'rir' : s.rpe != null ? 'rpe' : null
  return k ? ` (${EFFORT[k].hd} ${fmtNum(s[k])})` : ''
}

const EXPLICIT_MODES = new Set(['reps', 'time', 'cardio'])

export function setLabel(id, s, cfg, speedUnit) {
  const c = cfg ? { ...cfg, id: cfg.id ?? id } : { id }
  let mode = modeOf(c)
  if (!cfg && !(s.r > 0)) { if (s.min > 0 || s.speed > 0) mode = 'cardio'; else if (s.sec > 0) mode = 'time' }
  if (!EXPLICIT_MODES.has(cfg?.mode) && mode !== 'reps' && s.r > 0 && !(s.min > 0 || s.speed > 0 || s.sec > 0)) mode = 'reps'
  if (mode === 'cardio') {
    if (s.level != null) return `${s.min || 0} min · ${t('Level')} ${s.level}` + (hasIncline(s) ? ' · ' + t('{0}% incline', fmtNum(Number(s.incline))) : '')
    return `${s.min || 0} min @ ${fmtSpeed(s.speed || 0, speedUnit)}` + (hasIncline(s) ? ' · ' + t('{0}% incline', fmtNum(Number(s.incline))) : '')
  }
  const fail = isFailureSet(s) ? ' ' + t('F') : ''
  if (mode === 'time') {
    const isMach = isMachineExercise(c?.id, c) || s.level != null || s.min != null
    if (isMach) {
      const min = s.min ?? (s.sec ? Math.round(s.sec / 60) : 0)
      const lvl = s.level ?? (s.w || 1)
      return `${min} ${t('min')} · ${t('Level')} ${lvl}` + fail
    }
    return fmtSec(s.sec) + (s.w > 0 ? ` · ${fmtNum(s.w)}` : '') + fail
  }
  const bw = isBw(c)
  const meaning = !bw && bellsIn(c) === 2 ? dbLoadOf(c.dbLoad) : null
  const load = (w, reps) => (bw ? (w > 0 ? `+${fmtNum(w)} × ` : '') + reps
    : meaning === 'each' ? `${t('{0} each', fmtNum(w || 0))} × ${reps}`
      : meaning === 'total' ? `${t('{0} total', fmtNum(w || 0))} × ${reps}`
        : `${fmtNum(w || 0)}×${reps}`)
  const planned = c.intensifier?.type === 'restpause'
  const repsOf = side => {
    const reps = side.r || 0
    const bursts = clustersOf(side).map(b => Number(b?.r) || 0).filter(r => r > 0)
    const sum = bursts.reduce((a, b) => a + b, 0)
    if (!bursts.length || sum > reps || (planned && sum !== reps)) return reps
    return (reps > sum ? [reps - sum, ...bursts] : bursts).join('+')
  }
  const oneSide = side => {
    const drops = dropsOf(side).filter(d => (Number(d?.r) || 0) > 0)
    return load(side.w, repsOf(side)) + drops.map(d => ' ↘ ' + load(Number(d.w) || 0, Number(d.r))).join('')
  }
  if (isSideSet(s)) {
    const partial = s.sides.L.done !== s.sides.R.done
    return ['L', 'R'].map(key => {
      const side = s.sides[key]
      return `${t(key)} ${partial && !side.done ? '–' : oneSide(side) + effortTail(side)}`
    }).join(' · ') + fail
  }
  return oneSide(s) + fail + effortTail(s)
}

export function defaultConfig(id, mode) {
  const m = mode || modeOf({ id })
  if (m === 'cardio') return { sets: 1, min: 20, speed: 8 }
  const bw = isBodyweightEq(id) ? { bodyweight: true } : {}
  if (m === 'time') return { sets: 3, sec: 45, weight: 0, mode: 'time', ...bw }
  return { sets: 3, reps: 10, weight: 0, mode: 'reps', ...bw }
}

const hasRange = cfg => cfg.repsMin > 0 && cfg.repsMin < cfg.reps
const repsOf = (cfg, fmt = v => String(v)) => (hasRange(cfg) ? `${fmt(cfg.repsMin)}–${fmt(cfg.reps)}` : fmt(cfg.reps))

/** "2 × 10", "3 × 8–12", "2 × 0:45": what a plan asks for per set, without its load. */
export function setsRepsOf(cfg) {
  const mode = modeOf(cfg)
  const n = cfg.sets || 1
  if (mode === 'cardio') return `${n} × ${cfg.min || 20} min`
  if (mode === 'time') {
    if (isMachineExercise(cfg.id, cfg) || cfg.min != null) {
      return `${n} × ${cfg.min || (cfg.sec ? Math.round(cfg.sec / 60) : 10)} min`
    }
    return `${n} × ${fmtSec(cfg.sec || 45)}`
  }
  if (isPyramid(cfg)) return pyramidLabel(cfg.pyramid)
  const sets = cfg.setsMax > n ? `${n}–${cfg.setsMax}` : n
  return `${sets} × ${repsOf(cfg)}`
}

export function exLine(cfg, unit, speedUnit) {
  const mode = modeOf(cfg)
  const n = cfg.sets || 1
  const backoff = mode === 'reps' && cfg.weight > 0 ? backoffStepOf(cfg, unit) : 0
  const load = !cfg.weight ? ''
    : backoff ? ' · ' + (isBw(cfg) ? '+' : '') + backoffWeights(cfg.weight, n, backoff).map(fmtNum).join(' → ') + ' ' + unit
      : ' · ' + (isBw(cfg) ? '+' : '') + fmtNum(cfg.weight) + ' ' + unit
  if (mode === 'cardio') return `${n} × ${cfg.min || 20} min @ ${fmtSpeed(cfg.speed || 8, speedUnit)}`
  if (mode === 'time') {
    if (isMachineExercise(cfg.id, cfg)) {
      const min = cfg.min || (cfg.sec ? Math.round(cfg.sec / 60) : 10)
      const lvl = cfg.level ?? (cfg.weight || 1)
      return `${n} × ${min} min · ${t('Level')} ${lvl}${isPerSide(cfg) ? ' · ' + t('per side') : ''}`
    }
    return `${setsRepsOf(cfg)}${load}${isPerSide(cfg) ? ' · ' + t('per side') : ''}`
  }
  const split = isPerSide(cfg) ? ' · ' + t('{0}/side', repsOf(cfg, v => fmtNum(sideReps(v)))) : ''
  return `${setsRepsOf(cfg)}${load}${split}`
}
