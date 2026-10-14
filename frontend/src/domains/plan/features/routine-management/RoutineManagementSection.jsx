import { useState } from 'react'
import { uid, trRoutineName, exCount } from '../../../../lib/i18n/format.js'
import { t, baseLang, getLang } from '../../../../lib/i18n/i18n.js'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { useUI } from '../../../../store/useUI.js'
import { workoutControls } from '../../../../lib/workout/workout-controls.js'
import { useListReorder } from '../../../../lib/hooks/use-list-reorder.js'
import { copyRoutine, deleteRoutine, routineSnapshot } from '../../../../lib/workout/routines.js'
import { undoMarks, markUndone } from '../../../../lib/sync/sync-merge.js'
import { useStore } from '../../../../store/useStore.js'
import { glyphOf, DEFAULT_GLYPH } from '../../../../lib/app/glyphs.js'
import { MUSCLE_NAME, muscleGroupsOf, inMuscleOrder } from '../../../../lib/exercise/muscles.js'
import { EXIDX } from '../../../../lib/exercise/exercises.js'
import { weekOrder, weekStartOf, SATURDAY, DAYS } from '../../../../lib/i18n/format.js'
import Icon from '../../../../components/ui/Icon.jsx'
import SwipeRow from '../../../../components/ui/SwipeRow.jsx'
import { Button } from '../../../../components/ui/controls.jsx'

let flashSeq = 0

export function deleteRoutineWithUndo(id) {
  const st = useStore.getState()
  const snap = routineSnapshot(st.S, id)
  if (!snap) return false
  const before = st.S
  st.update(s => { deleteRoutine(s, id) })
  snap.marks = undoMarks(before, useStore.getState().S)
  useUI.getState().toast(t('“{0}” gone.', snap.routine.name), { action: t('Undo'), onAction: () => undoDeleteRoutine(snap) })
  return true
}

export function undoDeleteRoutine(snap) {
  let ok = false
  useStore.getState().update(s => { ok = restoreRoutine(s, snap); if (ok && snap.marks) markUndone(s, snap.marks) })
  if (!ok) useUI.getState().toast(t('It’s already back.'))
  return ok
}

export default function RoutineManagementSection({ S, update, nav }) {
  const [edit, setEdit] = useState(false)
  const [flash, setFlash] = useState(null)
  const swipe = workoutControls(S).swipeSets
  const routines = S.routines
  const isFa = baseLang(getLang()) === 'fa'

  const reorder = useListReorder(routines.length, (from, to) => update(s => {
    if (to < 0 || to >= s.routines.length) return
    const [m] = s.routines.splice(from, 1)
    s.routines.splice(to, 0, m)
  }))

  const addRoutine = () => {
    const r = { id: uid(), name: t('New routine'), emoji: DEFAULT_GLYPH, ex: [] }
    update(s => { s.routines.push(r) })
    nav('/plan/r/' + r.id)
  }

  const remove = r => deleteRoutineWithUndo(r.id)

  const duplicate = r => {
    const copy = copyRoutine(r, t('Copy'))
    update(s => {
      const at = s.routines.findIndex(x => x.id === r.id)
      s.routines.splice(at < 0 ? s.routines.length : at + 1, 0, copy)
    })
    setFlash({ id: copy.id, n: ++flashSeq })
    useUI.getState().toast(t('Copied as “{0}”.', copy.name), { action: t('Undo'), onAction: () => {
      update(s => { if (s.routines.some(x => x.id === copy.id)) deleteRoutine(s, copy.id) })
    } })
  }

  const ws = isFa && S?.weekStart !== 0 ? SATURDAY : weekStartOf(S)
  const order = weekOrder(ws)
  const daysOf = id => order.filter(d => [].concat(S.week[d] || []).includes(id)).map(d => t(DAYS[d]))

  const totalExercises = routines.reduce((sum, r) => sum + (r.ex?.length || 0), 0)
  const totalSets = routines.reduce((sum, r) => sum + (r.ex || []).reduce((sAcc, x) => sAcc + (x.sets?.length || 0), 0), 0)

  const squircleColor = r => {
    const n = (r.name || '').toLowerCase()
    if (n.includes('فشاری') || n.includes('push') || n.includes('chest') || n.includes('سینه')) return 'blue'
    if (n.includes('کششی') || n.includes('pull') || n.includes('back') || n.includes('پشت')) return 'peach'
    if (n.includes('پا') || n.includes('leg') || n.includes('squat')) return 'mint'
    return 'purple'
  }

  const routineMuscles = r => {
    const set = new Set()
    for (const item of r.ex || []) {
      const def = EXIDX[item.id]
      if (def) {
        for (const m of muscleGroupsOf(def)) {
          set.add(m)
        }
      }
    }
    return inMuscleOrder([...set]).slice(0, 3)
  }

  return (
    <>
      {routines.length > 0 && (
        <div className="plan-routines-summary">
          <div className="plan-routine-stat">
            <span className="plan-routine-stat-val">{isFa ? toPersianDigits(routines.length) : routines.length}</span>
            <span className="plan-routine-stat-lbl">{isFa ? 'روتین ورزشی' : t('Routines')}</span>
          </div>
          <div className="plan-routine-stat">
            <span className="plan-routine-stat-val">{isFa ? toPersianDigits(totalExercises) : totalExercises}</span>
            <span className="plan-routine-stat-lbl">{isFa ? 'کل حرکات' : t('Exercises')}</span>
          </div>
          <div className="plan-routine-stat">
            <span className="plan-routine-stat-val">{isFa ? toPersianDigits(totalSets) : totalSets}</span>
            <span className="plan-routine-stat-lbl">{isFa ? 'مجموع ست‌ها' : t('Sets')}</span>
          </div>
        </div>
      )}

      <div className="row between plan-sec-h plan-routines-bar">
        {routines.length > 0
          ? <button className="plan-textbtn" aria-pressed={edit} onClick={() => setEdit(e => !e)}>{edit ? t('Done') : t('Edit')}</button>
          : <div />}
        <Button size="sm" variant="primary" icon="plus" onClick={addRoutine}>{t('New routine')}</Button>
      </div>

      <div className="list plan-routines-list">
        {routines.map((r, i) => {
          const days = daysOf(r.id)
          const muscles = routineMuscles(r)
          const color = squircleColor(r)
          const setsCount = (r.ex || []).reduce((acc, x) => acc + (x.sets?.length || 0), 0)
          const row = (
            <div
              key={r.id}
              className={`item plan-routine-card${flash?.id === r.id ? ' flash' : ''}`}
              onClick={() => nav('/plan/r/' + r.id)}
              style={{ cursor: 'pointer' }}
            >
              {edit && (
                <button
                  className="plan-minus"
                  aria-label={t('Delete {0}', r.name)}
                  onClick={e => { e.stopPropagation(); remove(r) }}
                >
                  <Icon name="minus" />
                </button>
              )}
              <span className={`card-icon-squircle ${color}`}>
                <Icon name={glyphOf(r.emoji)} />
              </span>
              <div className="grow" style={{ minWidth: 0 }}>
                <div className="plan-routine-title">{trRoutineName(r.name)}</div>
                <div className="plan-routine-meta">
                  <span>{isFa ? `${toPersianDigits(r.ex?.length || 0)} حرکت` : exCount(r.ex?.length || 0)}</span>
                  <span>·</span>
                  <span>{isFa ? `${toPersianDigits(setsCount)} ست` : `${setsCount} sets`}</span>
                  {days.length > 0 && (
                    <>
                      <span>·</span>
                      <span className="plan-routine-days">{days.join('، ')}</span>
                    </>
                  )}
                </div>
                {muscles.length > 0 && (
                  <div className="plan-routine-tags">
                    {muscles.map(m => (
                      <span key={m} className="plan-muscle-tag">{t(MUSCLE_NAME[m])}</span>
                    ))}
                  </div>
                )}
              </div>
              <div className="plan-routine-acts">
                {edit ? (
                  <button
                    className="plan-handle"
                    aria-label={t('Move {0}', r.name)}
                    {...reorder.handle(i)}
                  >
                    <Icon name="chevronsUpDown" />
                  </button>
                ) : (
                  <Icon name="chevronRight" className="chev" />
                )}
              </div>
            </div>
          )

          return swipe ? (
            <SwipeRow
              key={r.id}
              deleteLabel={t('Delete')}
              onDelete={() => remove(r)}
              actions={[{ label: t('Copy'), onClick: () => duplicate(r), color: 'var(--blue)' }]}
            >
              {row}
            </SwipeRow>
          ) : row
        })}
      </div>
    </>
  )
}
