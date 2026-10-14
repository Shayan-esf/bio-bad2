import { useState } from 'react'
import { uid, trRoutineName, exCount } from '../../../../lib/i18n/format.js'
import { t, baseLang, getLang } from '../../../../lib/i18n/i18n.js'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { useUI } from '../../../../store/ui/useUI.js'
import { workoutControls } from '../../../../lib/workout/workout-controls.js'
import { useListReorder } from '../../../../lib/hooks/use-list-reorder.js'
import { copyRoutine, deleteRoutine, routineSnapshot, restoreRoutine } from '../../../../lib/workout/routines.js'
import { undoMarks, markUndone } from '../../../../lib/sync/sync-merge.js'
import { useStore } from '../../../../store/core/useStore.js'
import { glyphOf, DEFAULT_GLYPH } from '../../../../lib/app/glyphs.js'
import { MUSCLE_NAME, muscleGroupsOf, inMuscleOrder } from '../../../../lib/exercise/muscles.js'
import { EXIDX } from '../../../../lib/exercise/exercises.js'
import { weekOrder, weekStartOf, SATURDAY, DAYS } from '../../../../lib/i18n/format.js'
import { starterPlanSheet } from '../../../../sheets.jsx'
import Icon from '../../../../components/ui/Icon.jsx'
import SwipeRow from '../../../../components/ui/SwipeRow.jsx'

let flashSeq = 0

export const countItemSets = item => {
  if (!item) return 0
  if (Array.isArray(item.sets)) return item.sets.length
  if (typeof item.sets === 'number') return item.sets
  if (typeof item.s === 'number') return item.s
  const parsed = parseInt(item.sets, 10)
  return isNaN(parsed) ? 1 : parsed
}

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
  const routines = S.routines || []
  const isFa = baseLang(getLang()) === 'fa'

  const reorder = useListReorder(routines.length, (from, to) => update(s => {
    if (to < 0 || to >= s.routines.length) return
    const [m] = s.routines.splice(from, 1)
    s.routines.splice(to, 0, m)
  }))

  const addRoutine = () => {
    const r = { id: uid(), name: isFa ? 'روتین جدید' : t('New routine'), emoji: DEFAULT_GLYPH, ex: [] }
    update(s => { s.routines.push(r) })
    nav('/plan/r/' + r.id)
  }

  const remove = r => deleteRoutineWithUndo(r.id)

  const duplicate = r => {
    const copy = copyRoutine(r, isFa ? 'کپی' : t('Copy'))
    update(s => {
      const at = s.routines.findIndex(x => x.id === r.id)
      s.routines.splice(at < 0 ? s.routines.length : at + 1, 0, copy)
    })
    setFlash({ id: copy.id, n: ++flashSeq })
    useUI.getState().toast(t('Copied as “{0}”.', copy.name), {
      action: t('Undo'),
      onAction: () => {
        update(s => { if (s.routines.some(x => x.id === copy.id)) deleteRoutine(s, copy.id) })
      }
    })
  }

  const ws = isFa && S?.weekStart !== 0 ? SATURDAY : weekStartOf(S)
  const order = weekOrder(ws)
  const daysOf = id => order.filter(d => [].concat(S.week?.[d] || []).includes(id)).map(d => t(DAYS[d]))

  const routineSetsCount = r => (r.ex || []).reduce((acc, x) => acc + countItemSets(x), 0)
  const totalExercises = routines.reduce((sum, r) => sum + (r.ex?.length || 0), 0)
  const totalSets = routines.reduce((sum, r) => sum + routineSetsCount(r), 0)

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
    return inMuscleOrder([...set]).slice(0, 4)
  }

  return (
    <div className="flex flex-col gap-3.5">
      {/* Hero Summary Metric Cards */}
      {routines.length > 0 && (
        <div className="grid grid-cols-3 gap-2.5">
          <div className="flex flex-col items-center justify-center p-3.5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs">
            <span className="text-xl font-extrabold text-[var(--label-1)]">
              {isFa ? toPersianDigits(routines.length) : routines.length}
            </span>
            <span className="text-[11px] font-semibold text-[var(--label-2)] mt-0.5">
              {isFa ? 'روتین ورزشی' : t('Routines')}
            </span>
          </div>

          <div className="flex flex-col items-center justify-center p-3.5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs">
            <span className="text-xl font-extrabold text-[var(--label-1)]">
              {isFa ? toPersianDigits(totalExercises) : totalExercises}
            </span>
            <span className="text-[11px] font-semibold text-[var(--label-2)] mt-0.5">
              {isFa ? 'حرکت تمرینی' : t('Exercises')}
            </span>
          </div>

          <div className="flex flex-col items-center justify-center p-3.5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs">
            <span className="text-xl font-extrabold text-emerald-500">
              {isFa ? toPersianDigits(totalSets) : totalSets}
            </span>
            <span className="text-[11px] font-semibold text-[var(--label-2)] mt-0.5">
              {isFa ? 'مجموع ست‌ها' : t('Sets')}
            </span>
          </div>
        </div>
      )}

      {/* Control Action Bar */}
      <div className="flex items-center justify-between pt-1">
        <div>
          {routines.length > 0 ? (
            <button
              type="button"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-[var(--label-2)] bg-[var(--surface-2)] hover:bg-[var(--surface-3)] transition-colors border border-[var(--sep)] cursor-pointer"
              aria-pressed={edit}
              onClick={() => setEdit(e => !e)}
            >
              <Icon name={edit ? 'check' : 'chevronsUpDown'} style={{ fontSize: 13 }} />
              <span>{edit ? (isFa ? 'اتمام ویرایش' : t('Done')) : (isFa ? 'ویرایش ترتیب' : t('Edit'))}</span>
            </button>
          ) : <div />}
        </div>

        <button
          type="button"
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 active:scale-95 transition-all shadow-sm cursor-pointer border-0"
          onClick={addRoutine}
        >
          <Icon name="plus" style={{ fontSize: 14 }} />
          <span>{isFa ? 'روتین جدید' : t('New routine')}</span>
        </button>
      </div>

      {/* Empty State */}
      {routines.length === 0 && (
        <div className="flex flex-col items-center justify-center p-8 rounded-3xl bg-[var(--surface)] border border-[var(--sep)] text-center gap-3">
          <div className="w-14 h-14 rounded-2xl bg-blue-500/10 text-blue-500 flex items-center justify-center text-2xl">
            <Icon name="clipboard" />
          </div>
          <div className="text-base font-bold text-[var(--label-1)]">
            {isFa ? 'هنوز روتینی ایجاد نشده است' : t('No routines yet.')}
          </div>
          <div className="text-xs text-[var(--label-2)] max-w-xs leading-relaxed">
            {isFa
              ? 'یک روتین جدید بسازید یا برنامه پیش‌فرض استاندارد را برای شروع بارگذاری کنید.'
              : t('Make one, or grab the starter plan to get going.')}
          </div>
          <button
            type="button"
            className="mt-2 inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 transition-all cursor-pointer border-0"
            onClick={starterPlanSheet}
          >
            <Icon name="clipboard" />
            <span>{isFa ? 'بارگذاری برنامه پیشنهادی' : t('Load starter plan')}</span>
          </button>
        </div>
      )}

      {/* Routine Cards List */}
      <div className="flex flex-col gap-2.5">
        {routines.map((r, i) => {
          const days = daysOf(r.id)
          const muscles = routineMuscles(r)
          const color = squircleColor(r)
          const setsCount = routineSetsCount(r)
          const exCountNum = r.ex?.length || 0

          const row = (
            <div
              key={r.id}
              className={`p-3.5 rounded-2xl bg-[var(--surface)] hover:bg-[var(--surface-2)] border border-[var(--sep)] transition-all cursor-pointer flex items-center gap-3 ${flash?.id === r.id ? 'animate-pulse' : ''}`}
              onClick={() => nav('/plan/r/' + r.id)}
            >
              {edit && (
                <button
                  type="button"
                  className="w-7 h-7 rounded-full bg-rose-500/15 hover:bg-rose-500/25 text-rose-500 flex items-center justify-center flex-none transition-colors border-0 cursor-pointer"
                  aria-label={t('Delete {0}', r.name)}
                  onClick={e => {
                    e.stopPropagation()
                    remove(r)
                  }}
                >
                  <Icon name="minus" style={{ fontSize: 14 }} />
                </button>
              )}

              <span className={`card-icon-squircle ${color} flex-none`}>
                <Icon name={glyphOf(r.emoji)} />
              </span>

              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-bold text-[var(--label-1)] text-sm truncate">
                      {trRoutineName(r.name)}
                    </span>
                    {days.length > 0 && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10.5px] font-semibold bg-blue-500/10 text-blue-600 dark:text-blue-400 flex-none">
                        <Icon name="calendar" style={{ fontSize: 10 }} />
                        <span>{days.join('، ')}</span>
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 flex-none text-[11px] font-semibold text-[var(--label-2)]">
                    {exCountNum > 0 ? (
                      <>
                        <span className="px-2 py-0.5 rounded-md bg-[var(--surface-2)]">
                          {isFa ? `${toPersianDigits(exCountNum)} حرکت` : exCount(exCountNum)}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-[var(--surface-2)] text-emerald-500">
                          {isFa ? `${toPersianDigits(setsCount)} ست` : `${setsCount} sets`}
                        </span>
                      </>
                    ) : (
                      <span className="px-2 py-0.5 rounded-md bg-amber-500/10 text-[var(--status-medium-text)] text-[10.5px] font-bold">
                        {isFa ? '+ افزودن حرکات' : t('+ Add exercises')}
                      </span>
                    )}
                  </div>
                </div>

                {muscles.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {muscles.map(m => (
                      <span
                        key={m}
                        className="inline-flex items-center px-2 py-0.5 rounded-full text-[10.5px] font-semibold bg-[var(--surface-2)] text-[var(--label-2)] border border-[var(--sep)]"
                      >
                        {t(MUSCLE_NAME[m])}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center flex-none text-[var(--label-2)]">
                {edit ? (
                  <button
                    type="button"
                    className="p-1.5 text-[var(--label-3)] hover:text-[var(--label-1)] cursor-grab active:cursor-grabbing border-0 bg-transparent"
                    aria-label={t('Move {0}', r.name)}
                    {...reorder.handle(i)}
                  >
                    <Icon name="chevronsUpDown" style={{ fontSize: 18 }} />
                  </button>
                ) : (
                  <div className="w-7 h-7 rounded-full bg-[var(--surface-2)] flex items-center justify-center text-[var(--label-2)]">
                    <Icon name="chevronRight" style={{ fontSize: 14 }} />
                  </div>
                )}
              </div>
            </div>
          )

          return swipe ? (
            <SwipeRow
              key={r.id}
              deleteLabel={isFa ? 'حذف' : t('Delete')}
              onDelete={() => remove(r)}
              actions={[{ label: isFa ? 'کپی' : t('Copy'), onClick: () => duplicate(r), color: 'var(--blue)' }]}
            >
              {row}
            </SwipeRow>
          ) : row
        })}
      </div>
    </div>
  )
}
