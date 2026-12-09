import { EXIDX } from '@domains/exercises/lib/exercises.js'
import { workoutVolume, setLabel } from '@domains/workout/lib/history/history.js'
import { fmtVol } from '@shared/lib/i18n/format.js'
import { exerciseNameClass, t } from '@shared/lib/i18n/i18n.js'
import { Thumb } from '@domains/media/index.js'
import Icon from '@shared/ui/Icon.jsx'
import { glyphOf } from '@app/lib/glyphs.js'
import { speedUnitOf } from '@domains/workout/lib/progression/speed.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { isWarmupRow, hasCompletedWork } from '@domains/workout/lib/workout-model.js'
import { tappable } from '@shared/hooks/use-sheet-keyboard.js'
import { exerciseHistorySheet } from '@domains/exercises/sheets/index.js'

export function WorkoutEntryRows({ w, st, isFa, nameOf, units }) {
  // Tapping an exercise opens its history (Discord 'Improvement ideas'): from one session to the
  // curve it sits on, which is the question a past workout raises most often.
  const entryRow = (e, i) => {
    const ex = EXIDX[e.id]
    const completedSets = e.sets.filter(hasCompletedWork)
    return <div key={i} className="row wd-ex" {...tappable(() => exerciseHistorySheet(e.id))}>
      {ex && <div className="wd-ex-thumb-wrap"><Thumb ex={ex} /></div>}
      <div className="grow" style={{ minWidth: 0 }}>
        <div className={`tt ${exerciseNameClass(ex)}`} style={{ fontWeight: 700, fontSize: 14 }}>
          {nameOf(e)}
          {w.prs && w.prs.includes(e.id) && (
            <span className="pr wd-pr-badge-mini">
              <Icon name="trophy" style={{ fontSize: 10 }} />
              PR
            </span>
          )}
          {e.replaced && (
            <span className="finish-tag-badge replaced" style={{ marginInlineStart: 6, fontSize: 10 }}>
              <Icon name="swap" style={{ fontSize: 9 }} />
              {isFa ? 'حرکت جایگزین' : t('Replaced')}
            </span>
          )}
          {e.added && (
            <span className="finish-tag-badge added" style={{ marginInlineStart: 6, fontSize: 10 }}>
              <Icon name="plus" style={{ fontSize: 9 }} />
              {isFa ? 'حرکت اضافه' : t('Added')}
            </span>
          )}
        </div>
        <div className="ss">
          {completedSets.length ? completedSets.map((s, idx) => {
            const raw = setLabel(e.id, s, e.target, speedUnitOf(st))
            const label = isFa ? toPersianDigits(raw) : raw
            return (
              <span key={idx} className="wd-set-pill-wrap">
                {idx > 0 && <span className="wd-set-pill-sep"> · </span>}
                <span className="wd-set-pill">{label}</span>
              </span>
            )
          }) : t('no sets')}
        </div>
        {e.note && (
          <div className="small dim wd-ex-note" style={{ marginTop: 4 }}>
            {e.notePin && <Icon name="pin" style={{ fontSize: 11, marginInlineEnd: 4, verticalAlign: '-1px', color: 'var(--yellow)' }} />}
            {e.note}
          </div>
        )}
      </div>
      <div className="wd-ex-chev-circle">
        <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} className="chev" />
      </div>
    </div>
  }
  // Exercises done as a superset stay together under a "Superset" label and one bar, the way the
  // routine editor shows them (Discord: "supersets aren't shown at all"). Adjacent entries with
  // the same tag, as in the workout itself; a workout finished before the tag was kept has none.
  return <>{units.map(unit => {
    if (unit.length < 2) return entryRow(w.entries[unit[0]], unit[0])
    return <div key={'ss' + unit[0]} className="wd-ss">
      <div className="ss-label"><Icon name="link" />{t('Superset')}</div>
      {unit.map(i => entryRow(w.entries[i], i))}
    </div>
  })}</>
}

/* A combined session renders one block per routine, with its own set count and volume bar;
   a legacy single-routine workout renders the rows flat (grouped/grouped come from
   useWorkoutDetailModel, which reads sessionSections the same way "Copy as text" does). */
export function WorkoutExerciseGroups({ w, st, isFa, nameOf, grouped, groups }) {
  return <>{grouped ? groups.map(g => {
    const r = g.rid ? st.routines.find(x => x.id === g.rid) : null
    const items = g.items.map(i => w.entries[i])
    const setN = items.reduce((n, e) => n + e.sets.filter(s => s.done && !isWarmupRow(s)).length, 0)
    const vol = workoutVolume({ entries: items })
    return <div key={g.rid || '__none'} style={{ marginBottom: 12 }}>
      <div className="row between" style={{ margin: '2px 0 8px', paddingBottom: 6, borderBottom: '1px solid var(--sep)' }}>
        <div className="row" style={{ gap: 7, fontWeight: 600 }}>
          {r && <Icon name={glyphOf(r.emoji)} />}{r ? r.name : t('Freestyle')}
        </div>
        <div className="small dim">{t('{0} sets', setN)} · {fmtVol(vol, st.unit)}</div>
      </div>
      <WorkoutEntryRows w={w} st={st} isFa={isFa} nameOf={nameOf} units={g.units} />
    </div>
  }) : <WorkoutEntryRows w={w} st={st} isFa={isFa} nameOf={nameOf} units={groups[0]?.units || []} />}</>
}
