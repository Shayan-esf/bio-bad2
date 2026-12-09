import SwipeRow from '@shared/ui/SwipeRow.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { Check } from '@shared/ui/controls.jsx'
import SetExtras from './SetExtras.jsx'
import { useUI } from '@store/ui/useUI.js'
import { t } from '@shared/lib/i18n/i18n.js'
import { setUI } from '../../lib/workout-set-ops.js'
import { isWarmupRow } from '../../lib/workout-model.js'
import { setSpanAt } from '../../lib/history/history.js'
import { cell as cellOf, effortCell as effortCellOf, sideCell as sideCellOf, sideEffortCell as sideEffortCellOf } from './set-cells.jsx'

/**
 * The set rows themselves — a straight row, a timed per-side pair, an L/R stack and the swipe
 * wrapper — moved verbatim out of ExerciseBlock. `ctx` carries the bindings they read from the
 * enclosing render; each row wraps the cell helpers of set-cells.jsx around it.
 */

// One side's row: the L or R badge, then the same weight/reps/effort controls as a straight
// row but bound to that side, and the side's own done tick.
export function sideRow(s, i, side, col1, col2, col3, ctx) {
  const { onToggleSide, setNumOf } = ctx
  const sideCell = (sd, j, sdSide, col, cls) => sideCellOf(sd, j, sdSide, col, cls, ctx)
  const sideEffortCell = (sd, j, sdSide, col) => sideEffortCellOf(sd, j, sdSide, col, ctx)
  const sd = (s.sides && s.sides[side]) || { w: 0, r: 0, done: false }
  return <div className={'setrow side' + (sd.done ? ' done' : '') + (col3 ? ' eff3' : '') + (isWarmupRow(s) ? ' warmup' : '')}>
    <span className="sidetag" aria-hidden="true">{side === 'L' ? t('L') : t('R')}</span>
    {sideCell(sd, i, side, col1, 'w')}
    {col2 && sideCell(sd, i, side, col2, 'r')}
    {col3 && sideEffortCell(sd, i, side, col3)}
    <Check checked={sd.done} label={t('Set {0} ({1}) done', setNumOf(s, i), side === 'L' ? t('Left') : t('Right'))} onChange={() => onToggleSide(i, side)} />
  </div>
}

// A plain set row (anything but a reps L/R stack). Its own function since a timed per-side
// hold draws two of them, L then R, inside one swipe so the pair slides as the one set it is.
export function plainRow(s, i, ctx) {
  const { col1, col2, col3, timed, editing, working, optsId, onSetRowRef, openSetMenu, setNumOf, sideTagOf, failMark, failSay, onStartTimed, onToggle } = ctx
  const cell = (row, j, col, cls) => cellOf(row, j, col, cls, ctx)
  const effortCell = (row, j, col) => effortCellOf(row, j, col, ctx)
  const warm = isWarmupRow(s)
  return (
    <div ref={el => onSetRowRef?.(i, el)} className={'setrow' + (s.done ? ' done' : '') + (col3 ? ' eff3' : '') + (timed ? ' timed' : '') + (warm ? ' warmup' : '')}>
      <button type="button" className="n" aria-label={failSay(s, sideTagOf(s) ? t('Set {0} ({1})', setNumOf(s, i), sideTagOf(s)) : t('Set {0}', setNumOf(s, i)))} aria-describedby={optsId} title={t('More')} onClick={() => openSetMenu(s, i)}>{warm ? <Icon name="sunrise" size={13} /> : setNumOf(s, i)}{failMark(s)}</button>
      {/* Both words sit in the pill's one grid cell (::before/::after, hidden), so Left and
          Right are as wide as the longer of the two in every language and the inputs
          after them line up (#322). */}
      {sideTagOf(s) && <span className="tag acc nocap sidepill" data-l={t('Left')} data-r={t('Right')}><span>{sideTagOf(s)}</span></span>}
      {cell(s, i, col1, 'w')}
      {col2 && cell(s, i, col2, 'r')}
      {col3 && (col3.eff ? effortCell(s, i, col3) : cell(s, i, col3, 'r inc'))}
      {/* A timed set is started, not typed: the timer counts the hold down and checks the
          set off itself. The checkbox stays for anyone who timed it on their own watch. */}
      {timed && !editing && <button className="setgo" aria-label={t('Start set')} disabled={s.done || !!working}
        onClick={() => onStartTimed(i)}><Icon name="play" /></button>}
      <Check checked={s.done} label={sideTagOf(s) ? t('Set {0} ({1}) done', setNumOf(s, i), sideTagOf(s)) : t('Set {0} done', setNumOf(s, i))} onChange={() => onToggle(i)} />
    </div>
  )
}

// A unilateral set: the number sits beside a two-row L/R stack, each side logged and
// ticked on its own (issue #60). Warm-ups split the same way as the work sets they
// ramp toward, so a warm-up side set shows L/R too (#388).
export function sideStack(s, i, phaseNum, ctx) {
  const { col1, col2, col3, failSay, failMark, openSetMenu, optsId, onSetRowRef,
    loadStep, stepLoad, setDropField, setClusterField, removeDrop, removeCluster } = ctx
  const warm = isWarmupRow(s)
  return (
    <div ref={el => onSetRowRef?.(i, el)} className={'setrow-side' + (s.done ? ' done' : '') + (warm ? ' warmup' : '')}>
      <button type="button" className="n" aria-label={failSay(s, t('Set {0}', phaseNum))} aria-describedby={optsId} title={t('More')} onClick={() => openSetMenu(s, i)}>{warm ? <Icon name="sunrise" size={13} /> : phaseNum}{failMark(s)}</button>
      <div className="side-rows">
        {sideRow(s, i, 'L', col1, col2, col3, ctx)}
        <SetExtras row={s} i={i} side="L" loadStep={loadStep} stepLoad={stepLoad} onDropField={setDropField} onClusterField={setClusterField} onRemoveDrop={removeDrop} onRemoveCluster={removeCluster} />
        {sideRow(s, i, 'R', col1, col2, col3, ctx)}
        <SetExtras row={s} i={i} side="R" loadStep={loadStep} stepLoad={stepLoad} onDropField={setDropField} onClusterField={setClusterField} onRemoveDrop={removeDrop} onRemoveCluster={removeCluster} />
      </div>
    </div>
  )
}

// Swipe on sets (v1.3.11, Settings → Workout): a set row swiped toward the start of the line is
// removed with an Undo, toward the end copied below itself. Off, the row is the plain row it
// was, and the Cards swipe works from it again. The row closes whenever its exercise's rows
// change, the row is ticked, or a rest or hold starts: rows are keyed by index, so an open row
// could otherwise end up showing another set.
export function swipeRow(s, i, row, ctx) {
  const { swipeOn, entry, editing, onRemoveSetAt, onCopySetAt, restEnds, working, S, setFlash, swipeHint } = ctx
  if (!swipeOn) return row
  // A timed per-side pair comes here once, at its L row, and stands for both rows.
  const [from, count] = setSpanAt(entry.sets, i)
  const mine = j => j != null && j >= from && j < from + count
  const dismissHint = () => { if (useUI.getState().swipeHint) setUI({ swipeHint: null }) }
  return <SwipeRow canDelete={editing || entry.sets.length > count}
    onDelete={() => onRemoveSetAt(i)} onCopy={() => onCopySetAt(i)}
    onBlocked={() => useUI.getState().toast(t('Keep at least one set, champ'))}
    onStart={dismissHint}
    closeKey={[entry.sets.length, s.done ? 1 : 0, count === 2 && entry.sets[from + 1]?.done ? 1 : 0, s.sides?.L?.done ? 1 : 0, s.sides?.R?.done ? 1 : 0, restEnds || 0, working?.endsAt || 0, S.active.cur].join('|')}
    flash={setFlash && mine(setFlash.i) ? setFlash.id : 0}
    peek={swipeHint && mine(swipeHint.i) ? swipeHint.id : 0}>
    {row}
  </SwipeRow>
}
