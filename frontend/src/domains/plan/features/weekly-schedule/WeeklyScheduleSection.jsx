import { useState } from 'react'
import { DAYS, weekOrder, weekStartOf, SATURDAY, trRoutineName, fmtDate } from '../../../../lib/i18n/format.js'
import { t, baseLang, getLang } from '../../../../lib/i18n/i18n.js'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { dayAssignSheet, menuSheet, confirmSheet } from '../../../../sheets.jsx'
import Icon from '../../../../components/ui/Icon.jsx'
import SwipeRow from '../../../../components/ui/SwipeRow.jsx'
import { glyphOf } from '../../../../lib/app/glyphs.js'
import { workoutControls } from '../../../../lib/workout/workout-controls.js'
import { useListReorder, moved } from '../../../../lib/hooks/use-list-reorder.js'
import { queueOf, queueView } from '../../../../lib/sync/queue.js'
import { undoMarks, markUndone } from '../../../../lib/sync/sync-merge.js'
import { useStore } from '../../../../store/core/useStore.js'
import { useUI } from '../../../../store/ui/useUI.js'
import { MUSCLE_NAME, muscleGroupsOf, inMuscleOrder } from '../../../../lib/exercise/muscles.js'
import { EXIDX } from '../../../../lib/exercise/exercises.js'
import {
  scheduleModeOf, queueRecovery, rotationIds, saveRotation, startNewPass, startPass, stopPass,
  chooseRotation, chooseFixedWeek,
} from '../../../../lib/workout/rotation.js'
import { tappable } from '../../../../lib/hooks/use-sheet-keyboard.js'

export function takeOutOfLoop(id, setSeq, seq, label) {
  const at = seq.indexOf(id)
  if (at < 0) return false
  const before = useStore.getState().S
  const snap = structuredClone({ rotation: before.rotation ?? null, queue: before.queue ?? null, dayPlan: before.dayPlan ?? {} })
  setSeq(seq.filter(x => x !== id))
  const after = useStore.getState().S
  const mark = loopMark(after)
  const marks = undoMarks(before, after)
  const name = before.routines.find(r => r.id === id)?.name ?? id
  useUI.getState().toast(t('“{0}” is out of the loop.', name), { action: t('Undo'), onAction: () => undoTakeOut({ id, at, label, snap, mark, marks }) })
  return true
}

const loopMark = S => JSON.stringify([S.rotation ?? null, S.queue ?? null, S.scheduleMode ?? null])

export function undoTakeOut({ id, at, label, snap, mark, marks }) {
  if (!useStore.getState().S.routines.some(r => r.id === id)) {
    useUI.getState().toast(t('Too late, that one’s gone'))
    return false
  }
  useStore.getState().update(s => {
    if (loopMark(s) === mark) {
      s.rotation = snap.rotation
      s.queue = snap.queue
      const pins = Object.entries(snap.dayPlan).filter(([iso]) => s.dayPlan?.[iso] == null)
      if (pins.length) s.dayPlan = { ...(s.dayPlan || {}), ...Object.fromEntries(pins) }
      if (marks) markUndone(s, marks)
      return
    }
    const q = queueOf(s)
    const ours = scheduleModeOf(s) === 'rotation' && (!s.queue || (!!q && !!s.rotation && q.rotationId === s.rotation.id))
    if (!ours) {
      const seq = Array.isArray(s.rotation?.sequence) ? s.rotation.sequence : null
      if (seq && !seq.includes(id)) {
        const next = seq.slice()
        next.splice(Math.min(at, next.length), 0, id)
        s.rotation = { ...s.rotation, sequence: next }
      }
      return
    }
    const ids = q?.ids ?? rotationIds(s)
    if (ids.includes(id)) return
    const next = ids.slice()
    next.splice(Math.min(at, next.length), 0, id)
    saveRotation(s, next, s.queue?.label || s.rotation?.label || label)
  })
  return true
}

export default function WeeklyScheduleSection({ S, update, nav, mode }) {
  const [editLoop, setEditLoop] = useState(false)
  const isFa = baseLang(getLang()) === 'fa'
  const ws = isFa && S?.weekStart !== 0 ? SATURDAY : weekStartOf(S)
  const order = weekOrder(ws)

  const swipe = workoutControls(S).swipeSets
  const routinesById = Object.fromEntries((S.routines || []).map(r => [r.id, r]))
  const qv = queueView(S)
  const liveQ = queueOf(S)
  const recovery = queueRecovery(S)
  const external = !!qv && (!liveQ || qv.rotationId !== liveQ.rotationId)
  const seq = external ? qv.items.map(it => it.routineId) : rotationIds(S)
  const seqLabel = S.rotation?.label || ''
  const editing = editLoop && !external

  const setSeq = ids => update(s => {
    if (ids.length) saveRotation(s, ids, seqLabel)
    else {
      stopPass(s)
      if (s.rotation) s.rotation = { ...s.rotation, sequence: [] }
      s.scheduleMode = 'rotation'
    }
  })

  const loopReorder = useListReorder(seq.length, (from, to) => setSeq(moved(seq, from, to)))
  const takeOut = id => takeOutOfLoop(id, setSeq, seq, seqLabel)

  const addToSeq = () => menuSheet({
    title: isFa ? 'افزودن روتین به چرخه' : t('Add to the rotation'),
    items: S.routines.filter(r => !seq.includes(r.id)).map(r => ({
      icon: glyphOf(r.emoji),
      label: trRoutineName(r.name),
      onClick: () => setSeq([...seq, r.id]),
    })),
  })

  const ownSeq = S.rotation?.sequence || []
  const replacesOwn = ownSeq.length > 0 && (ownSeq.length !== seq.length || ownSeq.some((id, i) => id !== seq[i]))
  const adopt = () => confirmSheet({
    title: t('Use this rotation?'),
    msg: replacesOwn
      ? t('This replaces the rotation already saved on this device with this one.')
      : t('This saves this rotation on this device so it repeats automatically.'),
    confirmLabel: t('Use this rotation'),
    onConfirm: () => update(s => saveRotation(s, seq, qv?.label || ''))
  })

  const dayRoutines = d => [].concat(S.week?.[d] || []).map(id => routinesById[id]).filter(Boolean)
  const extraRoutines = d => dayRoutines(d).filter(r => !seq.includes(r.id))
  const plannedDays = weekOrder(ws).filter(d => extraRoutines(d).length)
  const doneCount = qv ? qv.items.filter(i => i.state === 'done').length : 0

  const stateBadge = item => {
    if (!item) return null
    if (item.state === 'next') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/15 text-amber-500 border border-amber-500/20">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
          <span>{isFa ? 'نوبت بعدی تمرین' : t('Up next')}</span>
        </span>
      )
    }
    if (item.state === 'done') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-500 border border-emerald-500/20">
          <Icon name="check" style={{ fontSize: 11 }} />
          <span>{isFa ? 'تکمیل‌شده' : t('Done')}</span>
        </span>
      )
    }
    if (item.state === 'pinned') {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-[var(--surface-3)] text-[var(--label-2)]">
          {fmtDate(item.on, true)}
        </span>
      )
    }
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-[var(--surface-3)] text-[var(--label-3)]">
        {isFa ? 'در انتظار' : t('Later')}
      </span>
    )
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

  const squircleColor = r => {
    const n = (r?.name || '').toLowerCase()
    if (n.includes('فشاری') || n.includes('push') || n.includes('chest') || n.includes('سینه')) return 'blue'
    if (n.includes('کششی') || n.includes('pull') || n.includes('back') || n.includes('پشت')) return 'peach'
    if (n.includes('پا') || n.includes('leg') || n.includes('squat')) return 'mint'
    return 'purple'
  }

  const dayRow = (d, rs) => {
    const hasWorkout = rs && rs.length > 0
    const primaryRoutine = hasWorkout ? rs[0] : null
    const color = primaryRoutine ? squircleColor(primaryRoutine) : 'slate'

    // Combine all muscles from all routines assigned to this day
    const allMuscles = new Set()
    if (hasWorkout) {
      for (const r of rs) {
        for (const m of routineMuscles(r)) {
          allMuscles.add(m)
        }
      }
    }
    const dayMuscles = [...allMuscles].slice(0, 4)

    return (
      <div
        key={d}
        className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center gap-3 ${
          hasWorkout
            ? 'bg-[var(--surface)] hover:bg-[var(--surface-2)] border-[var(--sep)] shadow-xs'
            : 'bg-[var(--surface-2)]/60 hover:bg-[var(--surface-2)] border-dashed border-[var(--sep)] opacity-85'
        }`}
        {...tappable(() => dayAssignSheet(d))}
      >
        <span
          className={`card-icon-squircle mini ${color} flex-none`}
          style={!hasWorkout ? { background: 'rgba(148, 163, 184, 0.15)', color: 'var(--label-3)' } : {}}
        >
          <Icon name={hasWorkout ? glyphOf(primaryRoutine?.emoji) : 'moon'} />
        </span>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-[var(--label-1)] text-sm">
              {t(DAYS[d])}
            </span>
            {hasWorkout ? (
              <span className="text-[11px] font-bold text-blue-500 bg-blue-500/10 px-2 py-0.5 rounded-full flex-none">
                {rs.map(r => trRoutineName(r.name)).join(' + ')}
              </span>
            ) : (
              <span className="text-[11px] font-medium text-[var(--label-3)] bg-[var(--surface-3)] px-2 py-0.5 rounded-full flex-none">
                {isFa ? 'روز استراحت و ریکاوری' : t('Rest day')}
              </span>
            )}
          </div>

          {hasWorkout && dayMuscles.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2">
              {dayMuscles.map(m => (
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

        <div className="flex items-center flex-none text-[var(--label-3)]">
          <Icon name="chevronRight" style={{ fontSize: 15 }} />
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3.5">
      {/* Schedule Mode Selector Card */}
      <div className="p-4 rounded-3xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs">
        <div className="flex items-center justify-between gap-2 flex-wrap mb-2.5">
          <div className="flex items-center gap-2.5">
            <span className="card-icon-squircle mint flex-none">
              <Icon name={mode === 'rotation' ? 'repeat' : 'calendar'} />
            </span>
            <div>
              <h3 className="font-bold text-[var(--label-1)] text-sm m-0">
                {isFa ? 'حالت برنامه‌ریزی و زمان‌بندی' : t('How you train')}
              </h3>
              <div className="text-[11px] font-medium text-[var(--label-3)] mt-0.5">
                {mode === 'rotation'
                  ? (isFa ? 'الگوی چرخشی پیوسته (Rotation)' : t('Continuous rotation'))
                  : (isFa ? 'برنامه هفتگی روزهای ثابت' : t('Fixed weekdays'))}
              </div>
            </div>
          </div>

          <button
            type="button"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-blue-500 bg-blue-500/10 hover:bg-blue-500/20 transition-colors border-0 cursor-pointer"
            onClick={() => {
              menuSheet({
                title: isFa ? 'انتخاب روش زمان‌بندی تمرین' : t('Schedule mode'),
                items: [
                  { label: isFa ? 'برنامه هفتگی ثابت (روزهای تقویم)' : t('Fixed weekdays'), onClick: () => update(chooseFixedWeek) },
                  { label: isFa ? 'الگوی چرخشی مستمر (انعطاف‌پذیر)' : t('Continuous rotation'), onClick: () => update(chooseRotation) },
                ]
              })
            }}
          >
            <Icon name="repeat" style={{ fontSize: 13 }} />
            <span>{isFa ? 'تغییر حالت برنامه' : t('Change mode')}</span>
          </button>
        </div>

        <p className="text-xs text-[var(--label-2)] leading-relaxed m-0 pt-1 border-t border-[var(--sep)]">
          {mode === 'rotation'
            ? (isFa
                ? 'روتین‌ها در یک چرخه پیوسته اجرا می‌شوند. نوبت تمرین بعدی تا زمان انجام آن آماده می‌ماند و حتی با غیبت یا تغییر برنامه نمی‌سوزد.'
                : t('Routines in a loop. Whatever is next stays next until you train it, whatever the day.'))
            : (isFa
                ? 'روتین‌های مشخص در روزهای ثابت هفته (از شنبه تا جمعه) تکرار می‌شوند.'
                : t('The same routines on the same weekdays, every week.'))}
        </p>
      </div>

      {/* Rotation Recovery Notice */}
      {recovery && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-center flex flex-col items-center gap-2">
          <span className="text-xs font-semibold text-amber-500">
            {t('This rotation couldn’t be read. Another device may have written it.')}
          </span>
          <button
            type="button"
            className="px-3 py-1.5 rounded-xl text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 transition-colors border-0 cursor-pointer"
            onClick={() => update(s => { s.queue = null; s.scheduleMode = 'week' })}
          >
            {t('Discard it')}
          </button>
        </div>
      )}

      {/* ROTATION MODE VIEW */}
      {mode === 'rotation' ? (
        <div className="flex flex-col gap-3">
          {/* Loop Header & Actions */}
          <div className="flex items-center justify-between pt-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-extrabold text-[var(--label-1)]">
                {isFa ? 'صف چرخشی روتین‌ها' : t('The loop')}
              </span>
              {external && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/15 text-purple-500">
                  {t('Externally managed')}
                </span>
              )}
            </div>

            {!external && (
              <div className="flex items-center gap-2">
                {seq.length > 0 && (
                  <button
                    type="button"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-[var(--label-2)] bg-[var(--surface-2)] hover:bg-[var(--surface-3)] transition-colors border border-[var(--sep)] cursor-pointer"
                    aria-pressed={editLoop}
                    onClick={() => setEditLoop(e => !e)}
                  >
                    <Icon name={editLoop ? 'check' : 'chevronsUpDown'} style={{ fontSize: 13 }} />
                    <span>{editLoop ? (isFa ? 'اتمام' : t('Done')) : (isFa ? 'ویرایش ترتیب' : t('Edit'))}</span>
                  </button>
                )}

                <button
                  type="button"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 transition-all cursor-pointer border-0 disabled:opacity-50"
                  disabled={S.routines.every(r => seq.includes(r.id))}
                  onClick={addToSeq}
                >
                  <Icon name="plus" style={{ fontSize: 13 }} />
                  <span>{isFa ? 'افزودن روتین' : t('Add')}</span>
                </button>
              </div>
            )}
          </div>

          {/* Loop Progress Banner */}
          {seq.length > 0 && qv && (
            <div className="p-3.5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs">
              <div className="flex items-center justify-between text-xs font-bold text-[var(--label-1)] mb-2">
                <span>{isFa ? 'پیشرفت این دور چرخه' : t('Cycle progress')}</span>
                <span className="text-blue-500">
                  {qv.waiting
                    ? (isFa ? `دور بعدی آغاز می‌شود در ${fmtDate(qv.startsOn, true)}` : t('Next round starts {0}.', fmtDate(qv.startsOn, true)))
                    : (isFa ? `${toPersianDigits(doneCount)} از ${toPersianDigits(qv.items.length)} جلسه انجام شده` : t('{0} of {1} done this round.', doneCount, qv.items.length))}
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-[var(--surface-3)] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-blue-600 to-indigo-500 transition-all duration-300"
                  style={{ width: `${qv.items.length > 0 ? Math.round((doneCount / qv.items.length) * 100) : 0}%` }}
                />
              </div>
            </div>
          )}

          {/* Loop Rows List */}
          {seq.length > 0 ? (
            <div className="flex flex-col gap-2.5" ref={loopReorder.listRef}>
              {seq.map((id, i) => {
                const r = routinesById[id]
                const item = qv?.items[i]
                const isNext = item?.state === 'next'
                const isDone = item?.state === 'done'
                const color = squircleColor(r)
                const muscles = r ? routineMuscles(r) : []

                const reorderProps = { 'data-reorder-row': '', style: loopReorder.rowStyle(i) }
                const row = (
                  <div
                    {...(swipe ? {} : { key: id, ...reorderProps })}
                    className={`p-3.5 rounded-2xl border transition-all flex items-center gap-3 ${
                      isNext
                        ? 'bg-[var(--surface)] border-amber-500/40 shadow-sm ring-1 ring-amber-500/20'
                        : isDone
                        ? 'bg-[var(--surface)]/70 border-[var(--sep)] opacity-80'
                        : 'bg-[var(--surface)] border-[var(--sep)]'
                    }`}
                  >
                    {editing && (
                      <button
                        type="button"
                        className="w-7 h-7 rounded-full bg-rose-500/15 hover:bg-rose-500/25 text-rose-500 flex items-center justify-center flex-none transition-colors border-0 cursor-pointer"
                        aria-label={t('Remove {0}', r?.name ?? id)}
                        onClick={() => takeOut(id)}
                      >
                        <Icon name="minus" style={{ fontSize: 14 }} />
                      </button>
                    )}

                    {/* Step Number or Done Icon */}
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-none ${
                        isDone
                          ? 'bg-emerald-500/20 text-emerald-500'
                          : isNext
                          ? 'bg-amber-500 text-slate-950 font-black'
                          : 'bg-[var(--surface-3)] text-[var(--label-2)]'
                      }`}
                    >
                      {isDone ? <Icon name="check" style={{ fontSize: 13 }} /> : (isFa ? toPersianDigits(i + 1) : i + 1)}
                    </div>

                    <span className={`card-icon-squircle mini ${color} flex-none`}>
                      <Icon name={glyphOf(r?.emoji)} />
                    </span>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-[var(--label-1)] text-sm truncate">
                          {r ? trRoutineName(r.name) : id}
                        </span>
                        {stateBadge(item)}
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

                    <div className="flex items-center flex-none text-[var(--label-3)]">
                      {editing && seq.length > 1 ? (
                        <button
                          type="button"
                          className="p-1.5 text-[var(--label-3)] hover:text-[var(--label-1)] cursor-grab active:cursor-grabbing border-0 bg-transparent"
                          aria-label={t('Move {0}', r?.name ?? id)}
                          {...loopReorder.handle(i)}
                        >
                          <Icon name="chevronsUpDown" style={{ fontSize: 18 }} />
                        </button>
                      ) : null}
                    </div>
                  </div>
                )

                return swipe ? (
                  <SwipeRow
                    key={id}
                    {...reorderProps}
                    deleteLabel={isFa ? 'حذف از چرخه' : t('Remove')}
                    deleteIcon="minus"
                    onDelete={() => takeOut(id)}
                  >
                    {row}
                  </SwipeRow>
                ) : row
              })}
            </div>
          ) : (
            /* Empty Rotation Explainer Card */
            <div className="p-6 rounded-3xl bg-[var(--surface)] border border-[var(--sep)] text-center flex flex-col items-center gap-3">
              <div className="w-14 h-14 rounded-2xl bg-blue-500/10 text-blue-500 flex items-center justify-center text-2xl">
                <Icon name="repeat" />
              </div>
              <div className="text-base font-extrabold text-[var(--label-1)]">
                {isFa ? 'الگوی چرخشی (Rotation) چیست؟' : t('What is a workout rotation?')}
              </div>
              <div className="text-xs text-[var(--label-2)] max-w-sm leading-relaxed">
                {isFa
                  ? 'روشی منعطف برای اجرای پیوسته روتین‌ها بدون وابستگی به روزهای ثابت تقویم. هر زمان تمرین کنید، نوبت بعدی روی صفحه اصلی آماده است و هیچ جلسه‌ای نمی‌سوزد.'
                  : t('A flexible way to train without fixed weekdays. Routines follow a continuous order: miss a day, and your next routine simply waits for your next workout.')}
              </div>

              <div className="w-full max-w-sm flex flex-col gap-2 p-3 rounded-2xl bg-[var(--surface-2)] text-xs text-[var(--label-1)] text-right mt-1">
                <div className="flex items-center gap-2">
                  <span className="text-blue-500 flex-none"><Icon name="play" style={{ fontSize: 14 }} /></span>
                  <span>{isFa ? 'پیشروی خودکار صف با هر جلسه ثبت‌شده' : t('Automatic queue progression with every logged session')}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-emerald-500 flex-none"><Icon name="repeat" style={{ fontSize: 14 }} /></span>
                  <span>{isFa ? 'تکرار مداوم چرخه پس از اتمام تمام روتین‌ها' : t('Loop automatically restarts from the beginning once done')}</span>
                </div>
              </div>

              <button
                type="button"
                className="mt-2 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 transition-all cursor-pointer border-0 shadow-sm"
                disabled={S.routines.every(r => seq.includes(r.id))}
                onClick={addToSeq}
              >
                <Icon name="plus" />
                <span>{isFa ? 'افزودن روتین و شروع چرخه' : t('Add routine to the rotation')}</span>
              </button>
            </div>
          )}

          {/* Rotation Control Buttons */}
          <div className="flex items-center gap-2 flex-wrap pt-1">
            {external && (
              <button
                type="button"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-blue-500 bg-blue-500/10 hover:bg-blue-500/20 transition-colors border-0 cursor-pointer"
                onClick={adopt}
              >
                {t('Use this rotation')}
              </button>
            )}

            {!!liveQ && !external && (
              <button
                type="button"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-[var(--label-2)] bg-[var(--surface-2)] hover:bg-[var(--surface-3)] transition-colors border border-[var(--sep)] cursor-pointer"
                onClick={() => update(s => startNewPass(s))}
              >
                <Icon name="reset" style={{ fontSize: 13 }} />
                <span>{isFa ? 'شروع مجدد چرخه از ابتدا' : t('Start the loop over')}</span>
              </button>
            )}

            {!liveQ && !recovery && seq.length > 0 && (
              <button
                type="button"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition-colors border-0 cursor-pointer"
                onClick={() => update(s => startPass(s))}
              >
                <Icon name="play" style={{ fontSize: 13 }} />
                <span>{isFa ? 'فعال‌سازی و شروع چرخه' : t('Start the loop')}</span>
              </button>
            )}
          </div>

          {/* Additional Fixed Days if any */}
          {plannedDays.length > 0 && (
            <div className="flex flex-col gap-2 pt-2 border-t border-[var(--sep)]">
              <span className="text-xs font-extrabold text-[var(--label-1)]">
                {isFa ? 'همچنین در روزهای مشخص هفتگی' : t('Also on fixed days')}
              </span>
              <div className="flex flex-col gap-2">
                {plannedDays.map(d => dayRow(d, extraRoutines(d)))}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* FIXED WEEKDAY MODE VIEW */
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between text-xs font-bold text-[var(--label-2)] px-1">
            <span>{isFa ? 'برنامه روزهای هفته' : t('This week')}</span>
            <span className="text-[11px] font-normal text-[var(--label-3)]">
              {isFa ? 'برای اختصاص یا تغییر روتین، روی هر روز ضربه بزنید' : t('Tap any day to customize')}
            </span>
          </div>

          <div className="flex flex-col gap-2">
            {order.map(d => dayRow(d, dayRoutines(d)))}
          </div>
        </div>
      )}

      {/* Weekly Muscle Volume Link Spec Card */}
      {S.routines.length > 0 && (
        <div
          className="p-4 rounded-3xl bg-[var(--surface)] hover:bg-[var(--surface-2)] border border-[var(--sep)] shadow-xs transition-all cursor-pointer flex items-center justify-between gap-3 mt-2"
          {...tappable(() => nav('/stats?focus=weekly-volume'))}
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="card-icon-squircle blue flex-none">
              <Icon name="chart" />
            </span>
            <div className="min-w-0">
              <div className="text-sm font-bold text-[var(--label-1)] truncate">
                {isFa ? 'حجم عضلانی هفتگی' : t('Weekly muscle volume')}
              </div>
              <div className="text-xs text-[var(--label-3)] mt-0.5 truncate">
                {isFa ? 'مشاهده توزیع ست‌ها و تعادل عضلانی در صفحه آمار' : t('Now in Stats, next to Muscle balance')}
              </div>
            </div>
          </div>

          <button
            className="card-circle-open-btn flex-none"
            aria-label={t('Weekly muscle volume')}
            type="button"
          >
            <span className="sr-only">{t('Weekly muscle volume')}</span>
            <Icon name="chevronRight" style={{ fontSize: 16 }} />
          </button>
        </div>
      )}
    </div>
  )
}
