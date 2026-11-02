import Icon from '@shared/ui/Icon.jsx'
import { NumberField } from '@shared/ui/controls.jsx'
import { effortPickerSheet } from '@app/sheets.jsx'
import { t } from '@shared/lib/i18n/i18n.js'
import { fmtNum } from '@shared/lib/i18n/format.js'
import { viewOf } from '../../lib/workout-set-ops.js'
import { effortColor } from '../../lib/progression/effort.js'
import { stepEffort } from '../../lib/history/history.js'

/**
 * The four stepper/picker cells of a set row, moved verbatim out of ExerciseBlock. Each takes the
 * arguments it took there plus `ctx`, the bindings it read from the enclosing render (the workout
 * controls, the field writers and the store-reading bumpers).
 */

// Uses the shared stepper markup so a set row picks up the same control styling
// as every other +/- field in the app.
export function cell(s, i, col, cls, ctx) {
  const { wc, bump, onField } = ctx
  return (
    <div className={'stp ' + cls + (wc.steppers ? '' : ' plain')}>
      {wc.steppers && <button aria-label={t('Decrease')} onClick={() => bump(s, i, col, -1)}><Icon name="minus" /></button>}
      <span className="val"><NumberField decimal={col.dec} nullable={col.opt} value={viewOf(col, s[col.f], s) ?? ''}
        onChange={v => onField(i, col.f, col.store ? col.store(v) : v)} /></span>
      {wc.steppers && <button aria-label={t('Increase')} onClick={() => bump(s, i, col, 1)}><Icon name="plus" /></button>}
    </div>
  )
}

// The effort cell is a single button, not a stepper: it shows the rating in the profile's
// scale, tinted by how close to failure it was, and opens the picker on tap — to set a
// rating or change one. rirOf-via-effortColor keeps the colour identical whether the value
// is logged as RIR or RPE. With the +/- buttons switched off (Workout controls) a logged
// rating is just the tinted value, which still opens the picker.
export function effortCell(s, i, col, ctx) {
  const { wc, onField, pickEffort } = ctx
  const v = s[col.f] ?? null
  const rir = col.eff === 'rpe' ? (v == null ? null : 10 - v) : v
  const color = effortColor(rir)
  // Logging an effort concludes the set (issue #64): once you rate how a set felt, it is done —
  // so picking a value also ticks the set and starts the rest timer, sparing the redundant
  // second confirmation. Clearing a rating (null) never un-ticks: ending a set stays a manual
  // undo via the checkmark. Reads `done` live from the store, since a superset re-render can
  // stale the closure's `s`, and only ticks a set that is not already done.
  const open = () => effortPickerSheet(col.eff, v, nv => pickEffort(i, col.f, nv))
  if (v == null) return (
    <button className="effcell is-empty" aria-label={col.hd} onClick={open}>{col.hd}</button>
  )
  const step = dir => onField(i, col.f, stepEffort(col.eff, v, dir))
  return (
    <div className={'stp effcell-stp' + (wc.steppers ? '' : ' plain')}
      style={color ? { color, borderColor: color, background: `color-mix(in srgb, ${color} 20%, var(--surface-2))` } : undefined}>
      {wc.steppers && <button aria-label={t('Decrease')} onClick={() => step(-1)}><Icon name="minus" /></button>}
      <button className="val" aria-label={col.hd} onClick={open}>{fmtNum(v)}</button>
      {wc.steppers && <button aria-label={t('Increase')} onClick={() => step(1)}><Icon name="plus" /></button>}
    </div>
  )
}

// Per-side version of the weight/reps stepper: same markup and stepping rules as the row-level
// `cell`, bound to one side of a unilateral row and routed through setSide so the aggregate
// stays correct. Reads the live side value from the store for the same stale-closure reason
// `bump` does.
export function sideCell(sd, i, side, col, cls, ctx) {
  const { wc, sideBump, setSide } = ctx
  return (
    <div className={'stp ' + cls + (wc.steppers ? '' : ' plain')}>
      {wc.steppers && <button aria-label={t('Decrease')} onClick={() => sideBump(i, side, col, -1)}><Icon name="minus" /></button>}
      <span className="val"><NumberField decimal={col.dec} value={sd[col.f] ?? ''}
        onChange={v => setSide(i, side, col.f, v)} /></span>
      {wc.steppers && <button aria-label={t('Increase')} onClick={() => sideBump(i, side, col, 1)}><Icon name="plus" /></button>}
    </div>
  )
}

export function sideEffortCell(sd, i, side, col, ctx) {
  const { wc, setSide, pickSideEffort } = ctx
  const v = sd[col.f] ?? null
  const rir = col.eff === 'rpe' ? (v == null ? null : 10 - v) : v
  const color = effortColor(rir)
  const open = () => effortPickerSheet(col.eff, v, nv => pickSideEffort(i, side, col.f, nv))
  if (v == null) return <button className="effcell is-empty" aria-label={col.hd} onClick={open}>{col.hd}</button>
  const step = dir => setSide(i, side, col.f, stepEffort(col.eff, v, dir))
  return (
    <div className={'stp effcell-stp' + (wc.steppers ? '' : ' plain')}
      style={color ? { color, borderColor: color, background: `color-mix(in srgb, ${color} 20%, var(--surface-2))` } : undefined}>
      {wc.steppers && <button aria-label={t('Decrease')} onClick={() => step(-1)}><Icon name="minus" /></button>}
      <button className="val" aria-label={col.hd} onClick={open}>{fmtNum(v)}</button>
      {wc.steppers && <button aria-label={t('Increase')} onClick={() => step(1)}><Icon name="plus" /></button>}
    </div>
  )
}
