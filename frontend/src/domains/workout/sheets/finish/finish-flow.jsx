import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { EXIDX, betterWeight, beatsWeight, isCustomEx } from '@domains/exercises/lib/exercises.js'
import { bestWeightFor, bestWeightForEntry, workoutVolume, setsDoneActive, setUnitsTotal } from '@domains/workout/lib/history/history.js'
import { beep } from '@app/lib/sound.js'
import { t, exerciseNameFor, exerciseNameClass, getLang, baseLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import { Button } from '@shared/ui/controls.jsx'
import { exerciseMuscleSnapshot } from '@domains/exercises/lib/muscles.js'
import { is1RMRecord } from '@domains/workout/lib/progression/onerm.js'
import { entryDbLoad } from '@domains/exercises/lib/dumbbells.js'
import { buildCompletedWorkout, completedWorkoutAt, sessionEnd, workoutWorkComplete } from '@domains/workout/lib/finish-workout.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { refillAfter } from '@domains/workout/lib/rotation.js'
import { isWarmupRow } from '@domains/workout/lib/workout-model.js'
import { backfillEnd, completeBackfill } from '@domains/workout/lib/history/backfill.js'
import { rebuildPrHistory } from '@domains/workout/lib/workout-date.js'
import { stampWorkout } from '@domains/sync/lib/sync-merge.js'
import { saveWorkoutEdits } from '@domains/workout/sheets/index.js'
import { membershipOf, calculateMembershipStats } from '@domains/membership/index.js'
import { FinishSummary } from './FinishSummary.jsx'

const S = () => useStore.getState().S
const update = (...a) => useStore.getState().update(...a)
const ui = () => useUI.getState()
const snd = () => S().sound

export function finishWorkout() {
  if (S().active?.editingWorkoutId) { saveWorkoutEdits(); return }
  finishWorkoutSheet()
}

export function finishWorkoutSheet() {
  if (S().active?.editingWorkoutId) { saveWorkoutEdits(); return }
  const A = S().active
  if (!A) return
  const done = setsDoneActive(A)
  const total = setUnitsTotal(A.entries)

  if (!done) {
    ui().openSheet(close => (
      <div className="finish-retention-sheet" style={{ padding: '8px 4px 12px' }}>
        <div style={{ textAlign: 'center', marginBottom: 16 }}>
          <div style={{ width: 52, height: 52, borderRadius: 16, background: 'rgba(239, 68, 68, 0.12)', color: '#ef4444', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
            <Icon name="clock" style={{ fontSize: 26 }} />
          </div>
          <h3 style={{ fontSize: 17, fontWeight: 800, margin: '0 0 6px', color: 'var(--label)' }}>
            {baseLang(getLang()) === 'fa' ? 'هنوز ستی ثبت نشده!' : t('Nothing logged yet')}
          </h3>
          <p style={{ fontSize: 13, color: 'var(--label-2)', margin: 0, lineHeight: 1.5 }}>
            {baseLang(getLang()) === 'fa'
              ? 'هیچ ستی علامت نخورده است. مایلید به تمرین ادامه دهید یا جلسه لغو شود؟'
              : t('You haven’t checked off any sets. Finish the workout anyway?')}
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <Button
            size="lg"
            variant="primary"
            style={{ width: '100%', justifyContent: 'center', fontWeight: 700 }}
            onClick={close}
          >
            {baseLang(getLang()) === 'fa' ? 'ادامه تمرین' : t('Continue workout')}
          </Button>

          <Button
            size="md"
            variant="ghost"
            style={{ width: '100%', justifyContent: 'center', color: 'var(--red)' }}
            onClick={() => { close(); doFinishWorkout() }}
          >
            {baseLang(getLang()) === 'fa' ? 'پایان بدون ذخیره' : t('Finish anyway')}
          </Button>
        </div>
      </div>
    ))
    return
  }

  // If there are unchecked sets, show retention sheet
  if (done < total && !workoutWorkComplete(A)) {
    const isFa = baseLang(getLang()) === 'fa'
    const incompleteEntries = []
    ;(A.entries || []).forEach((e, idx) => {
      const sets = e.sets || []
      const pendingSets = sets.filter(s => !s.done)
      if (pendingSets.length > 0) {
        incompleteEntries.push({
          id: e.id,
          entryIdx: idx,
          pendingCount: pendingSets.length,
          totalCount: sets.length,
        })
      }
    })

    const previewList = incompleteEntries.slice(0, 3)
    const extraCount = incompleteEntries.length - previewList.length

    ui().openSheet(close => (
      <div className="finish-retention-sheet" style={{ padding: '4px 4px 12px' }}>
        <div style={{ textAlign: 'center', marginBottom: 16 }}>
          <div style={{
            width: 54, height: 54, borderRadius: 18,
            background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.2), rgba(239, 68, 68, 0.15))',
            color: '#f59e0b', display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 12px', border: '1px solid rgba(245, 158, 11, 0.3)',
          }}>
            <Icon name="dumbbell" style={{ fontSize: 26 }} />
          </div>
          <h3 style={{ fontSize: 18, fontWeight: 800, margin: '0 0 6px', color: 'var(--label)' }}>
            {isFa ? 'هنوز تمرینت تموم نشده!' : t('Workout Incomplete')}
          </h3>
          <p style={{ fontSize: 13, color: 'var(--label-2)', margin: 0, lineHeight: 1.5 }}>
            {isFa
              ? `فقط ${toPersianDigits(incompleteEntries.length)} حرکت (${toPersianDigits(total - done)} ست) دیگه تا پایان تمرین مونده:`
              : `${incompleteEntries.length} exercises (${total - done} sets) remaining:`}
          </p>
        </div>

        {/* First 3 remaining exercises preview */}
        <div style={{
          background: 'var(--surface-2, rgba(255, 255, 255, 0.04))',
          borderRadius: 16, border: '1px solid var(--sep, rgba(255, 255, 255, 0.08))',
          padding: '10px 14px', marginBottom: 14,
        }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {previewList.map((item, i) => {
              const ex = EXIDX[item.id]
              const name = ex ? exerciseNameFor(ex) : item.id
              return (
                <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                    <span style={{
                      width: 22, height: 22, borderRadius: 7, background: 'var(--surface-3, rgba(255, 255, 255, 0.08))',
                      fontSize: 11, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: 'var(--label-2)', flexShrink: 0,
                    }}>
                      {isFa ? toPersianDigits(i + 1) : i + 1}
                    </span>
                    <span className={'tt ' + exerciseNameClass(ex)} style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--label)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {name}
                    </span>
                  </div>
                  <span style={{
                    fontSize: 11, fontWeight: 600, padding: '3px 8px', borderRadius: 20,
                    background: 'rgba(245, 158, 11, 0.12)', color: '#f59e0b', border: '1px solid rgba(245, 158, 11, 0.25)',
                    flexShrink: 0,
                  }}>
                    {isFa ? `${toPersianDigits(item.pendingCount)} ست مانده` : `${item.pendingCount} sets left`}
                  </span>
                </div>
              )
            })}
          </div>

          {extraCount > 0 && (
            <div style={{ marginTop: 10, paddingTop: 8, borderTop: '1px solid var(--sep, rgba(255, 255, 255, 0.06))', fontSize: 11.5, color: 'var(--label-3)', textAlign: 'center' }}>
              {isFa ? `+ ${toPersianDigits(extraCount)} حرکت دیگر در این برنامه` : `+ ${extraCount} more exercises in this workout`}
            </div>
          )}
        </div>

        <div style={{
          display: 'flex', alignItems: 'flex-start', gap: 10,
          padding: '12px 14px', borderRadius: 14,
          background: 'var(--surface-2)', color: 'var(--label)', marginBottom: 16,
        }}>
          <Icon name="sparkles" style={{ width: 18, height: 18, flexShrink: 0, color: 'var(--blue)', marginTop: 2 }} />
          <div style={{ textAlign: 'start', minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 700, lineHeight: 1.6 }}>
              {isFa ? 'پیشرفتت ارزشمنده' : 'Your progress matters'}
            </div>
            <div style={{ color: 'var(--label-2)', fontSize: 12, lineHeight: 1.7, marginTop: 2 }}>
              {isFa
                ? 'می‌تونی ادامه بدی یا همین‌جا تمرین رو تموم کنی و پیشرفتت رو ذخیره کنی.'
                : 'Keep going, or finish now and save the progress you’ve made.'}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <Button
            size="lg"
            variant="primary"
            style={{ width: '100%', justifyContent: 'center', fontWeight: 800, padding: '12px' }}
            onClick={close}
          >
            {isFa ? 'ادامه تمرین و تکمیل هدف' : t('Continue workout')}
          </Button>

          <Button
            size="md"
            variant="secondary"
            style={{ width: '100%', justifyContent: 'center', fontWeight: 600 }}
            onClick={() => { close(); doFinishWorkout() }}
          >
            {isFa ? 'پایان زودهنگام و ذخیره پیشرفت' : t('Finish early & save progress')}
          </Button>

        </div>
      </div>
    ))
    return
  }

  doFinishWorkout()
}

export function doFinishWorkout() {
  const st = S()
  const A = st.active
  if (!A) return
  const past = !!A.backfill
  const prs = []
  const e1prs = []
  // A workout logged into the past is held against the history before it, the way an edit of a
  // saved one is (rebuildPrHistory, below): it gains a badge it leads with, and a later session
  // it outdoes loses its own. It used to report none at all while the editor's Save awarded them
  // (QA 1.3.9). The confirmed weights are left alone either way.
  if (!past) A.entries.forEach(e => {
    const loads = e.sets.filter(s => s.done && !isWarmupRow(s)).map(s => s.w).filter(w => w > 0)
    const mx = loads.length ? loads.reduce((a, b) => betterWeight(e.id, a, b)) : 0
    // Held against history read the way this session logged a dumbbell weight (lib/exercise/dumbbells.js).
    if (beatsWeight(e.id, mx, bestWeightFor(st, e.id, entryDbLoad(e)))) prs.push(e.id)
    // A heavier estimate without a heavier top set is its own kind of progress —
    // same weight for more reps. Reported separately so it can't be read as a load PR.
    const rec = is1RMRecord(st, e.id, e)
    if (rec && !prs.includes(e.id)) e1prs.push({ id: e.id, ...rec })
  })
  const w = buildCompletedWorkout(A, {
    end: past ? backfillEnd(A) : completedWorkoutAt(A) ?? sessionEnd(A, A.pausedAt ?? Date.now()),
    prs,
    snapshotFor: e => isCustomEx(EXIDX[e.id]) ? exerciseMuscleSnapshot(EXIDX[e.id]) : null,
  })
  w.vol = workoutVolume(w)
  let shown = w
  update(s => {
    if (past) {
      // Its start and end are in the past; the stamp says when it was logged, which is what a
      // merge after a reset elsewhere asks of it (lib/sync/sync-merge.js sinceReset).
      stampWorkout(w)
      const replaced = A.backfill.replaceId ? s.workouts.find(x => x.id === A.backfill.replaceId) : null
      const touched = [...new Set([...(replaced?.entries || []), ...w.entries].map(e => e?.id).filter(id => id != null))]
      s.workouts = rebuildPrHistory(completeBackfill(s.workouts, A, w), touched, w)
      shown = s.workouts.find(x => x === w || (w.id != null && x.id === w.id)) || w
      prs.push(...[...(shown.prs || [])])
    } else {
      w.entries.forEach(e => {
        const mx = bestWeightForEntry(e)
        const validSets = (e.sets || []).filter(set => !isWarmupRow(set) && Number(set.w) > 0)
        const lastW = validSets.at(-1)?.w || mx
        if (!s.exWeights) s.exWeights = {}
        if (lastW > 0) {
          s.exWeights[e.id] = { w: Number(lastW), d: w.d }
        } else if (mx > 0 && beatsWeight(e.id, mx, (s.exWeights[e.id] || {}).w || 0)) {
          s.exWeights[e.id] = { w: mx, d: w.d }
        }
      })
      s.workouts.push(w)
      // Saving a challenge session confirms the day, even when some planned sets were skipped.
      // An empty session (the “finish without saving” path) must not advance the challenge.
      if (A.challenge && w.entries.length > 0) {
        const run = (s.challengeRuns || []).find(item => item.runId === A.challenge.runId)
        if (run && !run.completedDays.includes(A.challenge.day)) {
          run.completedDays.push(A.challenge.day)
          run.lastCompletedDate = w.d
          if (run.completedDays.length >= run.durationDays) run.completedAt = Date.now()
        }
      }
    }
    s.active = null
    // A rotation pass this app manages starts its next pass the moment the last session lands
    // (lib/workout/rotation.js). A planner's queue is left alone: it completes and waits for its writer.
    if (!A.challenge) refillAfter(s, w)
  }, 'now')
  useStore.getState().autoBackupNow()

  // Auto-deduct & notify if athlete holds an active gym membership with limited sessions
  try {
    const currentS = useStore.getState().S
    const mem = membershipOf(currentS, false) || (currentS?.gymMembership ? membershipOf(currentS) : null)
    if (mem && Number(mem.totalSessions) > 0) {
      const memStats = calculateMembershipStats(currentS, mem, w.d || todayISO(), false)
      if (memStats && !memStats.isUnlimited) {
        const isFa = baseLang(getLang()) === 'fa'
        const rem = memStats.remainingSessions
        setTimeout(() => {
          ui().toast(
            isFa
              ? `۱ جلسه از اشتراک باشگاه کسر شد (${toPersianDigits(rem)} جلسه باقی‌مانده)`
              : `1 gym session used (${rem} sessions remaining)`
          )
        }, 600)
      }
    }
  } catch (err) {
    console.warn('[finish-flow] membership session check failed:', err)
  }

  useUI.getState().stopRest()
  // A hold still counting (a plank left unchecked, then Finish early) goes with the workout, as
  // on Discard: its bar is app-wide and would chime over the summary, and its callback writes
  // into s.active, which is gone. What it held is not logged, like any set left unchecked.
  useUI.getState().stopWork()
  beep(snd(), 880, 0.15); beep(snd(), 1100, 0.15, 0.18); beep(snd(), 1320, 0.3, 0.36)
  ui().openSheet(close => <FinishSummary w={shown} prs={prs} e1prs={e1prs} close={close} />, { kind: 'center', cls: 'workout-finish-center', locked: true })
}
