import Icon from '@shared/ui/Icon.jsx'
import { Fragment } from 'react'
import { Button } from '@shared/ui/controls.jsx'
import VisionCoachModal from '../vision/VisionCoachModal.jsx'
import { exerciseNoteSheet, exerciseHistorySheet } from '@app/sheets.jsx'
import { MUSCLE_NAME } from '../../../exercises/lib/muscles.js'
import { bestSetFor } from '../../../exercises/lib/exercise-history.js'
import { RTL_LETTER } from '../../lib/workout-set-ops.js'
import { isWarmupRow } from '../../lib/workout-model.js'
import { dismissGuidance } from '../../lib/progression/dismiss-guidance.js'
import { isPerSide, setLabel, setsRepsOf, setSpanAt } from '../../lib/history/history.js'
import { isPyramid, pyramidLabel } from '../../lib/progression/pyramid.js'
import { speedUnitOf } from '../../lib/progression/speed.js'
import { fmtNum, fmtDate, fmtDaysAgo, todayISO } from '@shared/lib/i18n/format.js'
import { t, exerciseNameFor, exerciseNameClass } from '@shared/lib/i18n/i18n.js'

/**
 * Everything an exercise block shows around its set rows: the header with its quick buttons, the
 * tags, the plan and reference lines, the progression guidance, the set housekeeping row and the
 * vision coach modal. Moved verbatim out of ExerciseBlock; `ctx` carries the render bindings.
 */

export function headerBlock(ctx) {
  const { ex, entry, entryIdx, compact, dense, setVisionModalOpen, onSwap, busy, openMore } = ctx
  return (
    <div className="row between exhd" style={{ marginBottom: 6 }}>
      <div className="row exhd-title">
        <div style={{ flex: 1, minWidth: 0, fontSize: (compact || dense) ? 17 : 20, fontWeight: 700, letterSpacing: '-.02em', lineHeight: 1.25 }} className={exerciseNameClass(ex)}>{exerciseNameFor(ex)}</div>
      </div>
      {/* These five are tapped between sets, often with a thumb and a shaky finger: exempt from
          starting a card swipe, or a sideways drift swallows the tap and the button looks dead. */}
      <div className="row exhd-actions" data-swipe-ignore>
        <button
          type="button"
          className="iconbtn vision-cam-btn"
          aria-label={t('مربی هوشمند با دوربین')}
          title={t('نمایش عضلات و ضبط تمرین با دوربین')}
          onClick={() => setVisionModalOpen(true)}
        >
          <Icon name="camera" />
        </button>
        {onSwap && (
          <button
            type="button"
            className="iconbtn ex-swap-quick-btn"
            aria-label={t('Swap exercise')}
            title={t('Swap exercise')}
            onClick={onSwap}
            disabled={busy}
          >
            <Icon name="swap" />
          </button>
        )}
        {entry.note && <button className="iconbtn ex-note-btn" aria-label={t('Note')} title={t('Note')} style={{ color: 'var(--acc)' }}
          onClick={() => exerciseNoteSheet(entryIdx)}><Icon name="note" /></button>}
        <button className="iconbtn" aria-label={t('History')} title={t('History')} onClick={() => exerciseHistorySheet(entry.id)}><Icon name="history" /></button>
        <button className="iconbtn ex-more-btn" aria-label={t('More')} title={t('More')} onClick={openMore}><Icon name="more" /></button>
      </div>
    </div>
  )
}

// compact view drops everything from here to the sets card — it is all still on the ⋯ menu
// (note, details, history, bar weight, progression) or is display-only (tags, "last time").
export function tagsRow(ctx) {
  const { entry, ex, cfg, cardio, best, S } = ctx
  return (
    <div className="row ex-tags" style={{ gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {entry.replaced && <span className="tag warn ex-swapped-tag"><Icon name="swap" />{t('Replaced exercise')}</span>}
      {entry.added && <span className="tag info ex-added-tag"><Icon name="plus" />{t('Added exercise')}</span>}
      {cardio && <span className="tag acc"><Icon name="figureRun" />{t('Cardio')}</span>}
      {/* A unilateral exercise is logged per side directly (the L/R rows below for reps, a
          "Left"/"Right" tag on each doubled row for a timed hold), so the old "{n} per side"
          chip — which halved the combined total for display — is gone: the split is no longer
          derived, it is what you enter. The tag only flags that this is per-side. */}
      {!cardio && isPerSide(cfg) && <span className="tag acc nocap"><Icon name="sides" />{t('Per side')}</span>}
      {(ex.tg || ex.bp) && <span className="tag ex-tg-tag">{t(MUSCLE_NAME[ex.tg] || ex.tg || ex.bp)}</span>}
      {ex.eq && <span className="tag ex-eq-tag">{t(ex.eq)}</span>}
      {best > 0 && <span className="tag nocap ex-best-tag">{t('Best:')} {fmtNum(best)} {S.unit}</span>}
    </div>
  )
}

// The plan this exercise was built from (issue #275), on one quiet line in every view — the
// routine's "2 × 10" is the thing the rows are measured against. When today's rows open
// somewhere else, the same line says so: progression moved the sets or reps (a bodyweight
// climb, a deload, an added set), or they carry last session's reps ("Your last session").
// An entry built before plans were stamped, and a freestyle one, has no plan to show.
export function planLine(ctx) {
  const { entry, planned, mode, timed } = ctx
  if (!planned) return null
  const today = entry.target || {}
  // A pyramid reads as its targets, as on the routine row: "12 · 8 · 6 · Max · 12", never the
  // set count times the first target (#367). Its rows are the plan; nothing moves them.
  if (isPyramid(today)) return <div className="small dim planline" style={{ marginBottom: 4 }}>{t('Plan: {0}', pyramidLabel(today.pyramid))}</div>
  const todaySets = today.sets || planned.sets || 1
  const inPlan = timed
    ? today.sec == null || today.sec === planned.sec
    : today.reps == null || (planned.repsMin > 0 ? today.reps >= planned.repsMin && today.reps <= planned.reps : today.reps === planned.reps)
  const note = todaySets !== (planned.sets || 1) || !inPlan
    ? t('today {0}', setsRepsOf({ mode, sets: todaySets, reps: today.reps, sec: today.sec }))
    : entry.carried ? t('reps from your last session') : null
  return <div className="small dim planline" style={{ marginBottom: 4 }}>
    {t('Plan: {0}', setsRepsOf({ ...planned, mode }))}{note ? ' · ' + note : ''}
  </div>
}

// What the rows are held against (#173): the last time in this routine (#216), or the best set
// of the exercise ever logged — after a bad day, "last time" puts the bad day on the screen as
// the number to beat. Tapping the line switches between the two, and the choice is the
// profile's (S.logRef), so every exercise and the next session follow it.
// An exercise logged before only in another mode (reps then, a hold today) has a last time but
// no best set to hold today's rows against. The line stays and says so: gone, it took the
// switch back to "Last time" with it, reachable then only from Settings or another card.
// How long ago reads at a glance (#363): "3 days ago", counted from the session's own day, so a
// workout logged into the past is not told its last time was "today". The date itself stays
// in the hover title and in what a screen reader hears.
export function refLine(ctx) {
  const { S, H, entry, mode, meaning, last, update } = ctx
  const refBest = S.logRef === 'best'
  const ref = refBest ? bestSetFor(H, entry.id, mode, meaning) : last
  const refLabel = refBest ? t('Best set') : t('Last time')
  const refAgo = ref ? fmtDaysAgo(ref.d, S.active.d || todayISO()) : ''
  const refSets = ref ? (refBest ? [ref.set] : ref.sets).map(s => setLabel(entry.id, s, ref.target, speedUnitOf(S))) : []
  const refText = ref ? `${refLabel} (${refAgo}, ${fmtDate(ref.d, true, true)}): ` + refSets.join(', ') : refBest && last ? t('Best set: nothing logged this way yet') : null
  const refAction = refBest ? t('Show last time instead') : t('Show your best set instead')
  // The button's text is the reference, which says nothing about what a tap does; its name
  // carries both, the reference first as it reads on screen, then the switch.
  return refText ? <button type="button" className="refline small dim"
    title={refAction} aria-label={`${refText}. ${refAction}`}
    onClick={() => update(s => { s.logRef = refBest ? 'last' : 'best' })}>
    {/* Each set on its own left-to-right island. In Arabic the first one followed the label's
        direction and read 8×60, while those after a Latin "RIR" read 60×8. A set that carries
        words of a right-to-left script keeps its own direction, still isolated (RTL_LETTER). */}
    <span>{ref ? <>{refLabel} (<time dateTime={ref.d} title={fmtDate(ref.d, true, true)}>{refAgo}</time>): {refSets.map((l, i) => <Fragment key={i}>{i ? ', ' : ''}<bdi dir={RTL_LETTER.test(l) ? 'auto' : 'ltr'}>{l}</bdi></Fragment>)}</> : refText}</span>
    <Icon name="history" />
  </button> : null
}

export function guidanceRow(ctx) {
  const { guidance, plan, entry, entryIdx, onProgressionSettings, update } = ctx
  return guidance && onProgressionSettings && !entry.hideGuide && <div className="row progline-row">
    <button type="button" className={'progline' + (plan.kind === 'deload' ? ' warn' : '')}
      aria-label={`${t(guidance.policyLabel)}. ${t(...guidance.why)}. ${t('Open exercise settings')}`} onClick={onProgressionSettings}>
      <span className="progline-copy"><strong>{t(guidance.policyLabel)}</strong><span>{t(...guidance.why)}</span></span>
    </button>
    {/* Quiet for this session only: the line stays on the exercise's own settings sheet, and a
        new session brings it back — the flag sits on the live entry, which finishing drops. */}
    <button type="button" className="iconbtn progline-x" aria-label={t('Dismiss')} title={t('Dismiss')} data-swipe-ignore
      onClick={() => update(s => { dismissGuidance(s, s.active.entries[entryIdx]) })}><Icon name="xmark" /></button>
  </div>
}

// Adding, taking away and warming up a set are housekeeping, not the session's action — the
// tick on a row is that. So they are the same quiet xs ghost as a superset's Unpair, and
// they take the width their words need rather than the width of the card.
export function setActionsRow(ctx) {
  const { entry, wc, onAddSet, onAddWarmup, onRemoveWarmup, onRemoveSet } = ctx
  const hasWarmup = entry.sets.some(isWarmupRow)
  return <>
    <div style={{ height: 8 }} />
    {wc.setShortcuts ? <div className="row ex-set-actions" style={{ flexWrap: 'wrap', gap: 4 }}>
      <Button size="xs" variant="ghost" onClick={onAddSet}>{t('Add set')}</Button>
      <Button size="xs" variant="ghost" icon="sunrise" onClick={onAddWarmup}>{t('Add warm-up set')}</Button>
      <Button size="xs" variant="ghost" icon="minus" disabled={entry.sets.length <= setSpanAt(entry.sets, entry.sets.length - 1)[1]} onClick={onRemoveSet}>{t('Remove set')}</Button>
    </div> : <div className="ex-set-actions ex-set-actions-split">
      <Button size="xs" variant="ghost" onClick={onAddSet}>{t('Add set')}</Button>
      {(onAddWarmup || onRemoveWarmup) && (
        <Button
          size="xs"
          variant="ghost"
          onClick={hasWarmup ? onRemoveWarmup : onAddWarmup}
        >
          {hasWarmup ? t('Remove warm-up') : t('Warm-up')}
        </Button>
      )}
    </div>}
  </>
}

export function visionModal(ctx) {
  const { visionModalOpen, visionRule, ex, entry, activeSetIdx, handleVisionSetComplete, setVisionModalOpen, visionRestSec, visionSingleSet } = ctx
  if (!visionModalOpen) return null
  return (
    <VisionCoachModal
      exercise={ex}
      rule={visionRule}
      exerciseName={exerciseNameFor(ex)}
        referenceClip={ex?.gif}
      sets={entry.sets}
      defaultTarget={entry.target?.reps ?? entry.target?.r}
      singleSet={visionSingleSet}
      currentSetIdx={activeSetIdx}
      restSec={visionRestSec}
      onCompleteSet={handleVisionSetComplete}
      onClose={() => setVisionModalOpen(false)}
    />
  )
}
