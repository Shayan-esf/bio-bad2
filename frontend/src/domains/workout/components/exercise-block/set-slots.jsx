import { Fragment } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import SetExtras from './SetExtras.jsx'
import { t, tn } from '@shared/lib/i18n/i18n.js'
import { fmtNum } from '@shared/lib/i18n/format.js'
import { setUI } from '../../lib/workout-set-ops.js'
import { isWarmupRow, isSideSet, isRestPauseSet, isDropSet } from '../../lib/workout-model.js'
import { setSpanAt } from '../../lib/history/history.js'
import { maxRecordAt } from '../../lib/progression/pyramid.js'
import { plainRow as plainRowOf, sideStack as sideStackOf, swipeRow as swipeRowOf } from './set-rows.jsx'

/**
 * Every set slot of one exercise: the phase headers, the row (or L/R stack), its swipe wrapper,
 * the swipe hint, the plate line and the drop/burst extras. Moved verbatim out of the
 * ExerciseBlock return; `ctx` carries the bindings the closure read from the enclosing render.
 */
export function setSlots(ctx) {
  const { entry, perSide, mode, col1, col2, col3, H, S, swipeHint, swipeOn, loadLine, loadStep, stepLoad,
    setDropField, setClusterField, removeDrop, removeCluster, wc, addDropRow, addBurstRow, nextSetIdx } = ctx
  const plainRow = (s, i) => plainRowOf(s, i, ctx)
  const sideStack = (s, i, phaseNum) => sideStackOf(s, i, phaseNum, ctx)
  const swipeRow = (s, i, row) => swipeRowOf(s, i, row, ctx)
  return entry.sets.map((s, i) => {
    const warm = isWarmupRow(s)
    const warmBefore = i > 0 && isWarmupRow(entry.sets[i - 1])
    const isFirstWarmup = warm && !warmBefore
    // Numbering restarts per phase: with two warm-ups the first work set reads 1, not 3.
    const phaseNum = entry.sets.slice(0, i + 1).filter(x => isWarmupRow(x) === warm).length
    // A timed per-side hold is an L row and an R row that delete and copy as one set, so they
    // also swipe as one: the L row's turn draws both, the R row's draws neither.
    const [spanStart, spanCount] = setSpanAt(entry.sets, i)
    const pairHead = spanCount === 2 && spanStart === i
    const pairTail = spanCount === 2 && spanStart !== i
    return <Fragment key={i}>
      {isFirstWarmup && <div className="setph setph-warmup">{t('Warm-up')}</div>}
      {!warm && warmBefore && <div className="setsep" />}
      {/* A pyramid's Max set: the reps are what you managed, not a number to hit. */}
      {/* With the record to beat at this set's weight or heavier, from before this session. */}
      {!warm && s.max && <div className="setph">{t('Max: as many reps as you can')}{(() => {
        const rec = maxRecordAt(H.workouts, entry.id, s.w)
        if (!rec) return null
        return ' · ' + (rec.w > 0 ? tn('Record: {0} rep at {1}', 'Record: {0} reps at {1}', rec.r, fmtNum(rec.w) + ' ' + S.unit) : tn('Record: {0} rep', 'Record: {0} reps', rec.r))
      })()}</div>}
      <div className="setslot" data-warmup={warm || undefined} data-next-set={!pairTail && (i === nextSetIdx || (pairHead && i + 1 === nextSetIdx)) || undefined}>
        {!pairTail && swipeRow(s, i, perSide && isSideSet(s) ? sideStack(s, i, phaseNum)
          : pairHead ? <>{plainRow(s, i)}{plainRow(entry.sets[i + 1], i + 1)}</> : plainRow(s, i))}
        {swipeHint && swipeHint.i === i && swipeOn && <div className="swhint">
          <button type="button" onClick={() => setUI({ swipeHint: null })}>
            <Icon name="swap" /><span>{t('Psst: swipe a set. Left deletes, right copies.')}</span><Icon name="xmark" />
          </button>
        </div>}
        {loadLine(String(i))}
        {/* Drop-sets and rest-pause bursts extend this same row — no long rest, no new set.
            A planned exercise arrives with these already filled in (applyIntensifierPlan);
            every value here is just as editable as the main row's own weight/reps. */}
        {!warm && mode === 'reps' && <>
          <SetExtras row={s} i={i} loadStep={loadStep} stepLoad={stepLoad} onDropField={setDropField} onClusterField={setClusterField} onRemoveDrop={removeDrop} onRemoveCluster={removeCluster} onLoadLine={loadLine} />
          {wc.setShortcuts && <div className="setextra">
            {!isRestPauseSet(s) && <button className="chip add" onClick={() => addDropRow(i)}><Icon name="arrowDown" />{t('+ Drop')}</button>}
            {!isDropSet(s) && <button className="chip add" onClick={() => addBurstRow(i)}><Icon name="bolt" />{t('+ Burst')}</button>}
          </div>}
        </>}
      </div>
    </Fragment>
  })
}
