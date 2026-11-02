import { useState, useRef } from 'react'

import { dayRow } from './day-row.jsx'

import { renderNextUp, renderLoopRows, renderRotationButtons, renderLoopHint, renderFixedDays } from './rotation-view.jsx'


import { weekOrder, weekStartOf, SATURDAY, trRoutineName, fmtDate, todayISO } from '@shared/lib/i18n/format.js'

import { t, baseLang, getLang } from '@shared/lib/i18n/i18n.js'

import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

import { menuSheet, confirmSheet } from '@app/sheets.jsx'

import Icon from '@shared/ui/Icon.jsx'


import { glyphOf } from '@app/lib/glyphs.js'

import { workoutControls } from '../../../workout/lib/workout-controls.js'

import { useListReorder, moved } from '@shared/hooks/use-list-reorder.js'

import { queueOf, queueView } from '../../../sync/lib/queue.js'

import { undoMarks, markUndone } from '../../../sync/lib/sync-merge.js'

import { useStore } from '@store/core/useStore.js'

import { useUI } from '@store/ui/useUI.js'

import { muscleGroupsOf, inMuscleOrder } from '../../../exercises/lib/muscles.js'

import { EXIDX } from '../../../exercises/lib/exercises.js'

import { scheduleModeOf, queueRecovery, rotationIds, saveRotation, stopPass, chooseRotation, chooseFixedWeek } from '../../../workout/lib/rotation.js'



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
  const [expandedDays, setExpandedDays] = useState({})
  const [expandedRotation, setExpandedRotation] = useState({})

  const toggleDay = d => setExpandedDays(prev => ({ ...prev, [d]: !prev[d] }))
  const toggleRotation = id => setExpandedRotation(prev => ({ ...prev, [id]: !prev[id] }))

  const longPressTimerRef = useRef(null)
  const isLongPressRef = useRef(false)
  const startPosRef = useRef({ x: 0, y: 0 })

  const handlePointerDown = (idOrDay, callback, e) => {
    isLongPressRef.current = false
    const clientX = e.touches ? e.touches[0].clientX : e.clientX
    const clientY = e.touches ? e.touches[0].clientY : e.clientY
    startPosRef.current = { x: clientX, y: clientY }

    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current)
    }

    longPressTimerRef.current = setTimeout(() => {
      isLongPressRef.current = true
      try {
        if (typeof navigator !== 'undefined' && navigator.vibrate) {
          navigator.vibrate(40)
        }
      } catch {}
      callback(idOrDay)
    }, 450)
  }

  const handlePointerMove = e => {
    if (!longPressTimerRef.current) return
    const clientX = e.touches ? e.touches[0].clientX : e.clientX
    const clientY = e.touches ? e.touches[0].clientY : e.clientY
    const dx = Math.abs(clientX - startPosRef.current.x)
    const dy = Math.abs(clientY - startPosRef.current.y)
    if (dx > 10 || dy > 10) {
      clearTimeout(longPressTimerRef.current)
      longPressTimerRef.current = null
    }
  }

  const handlePointerUp = () => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current)
      longPressTimerRef.current = null
    }
  }

  const isFa = baseLang(getLang()) === 'fa'
  const ws = isFa && S?.weekStart !== 0 ? SATURDAY : weekStartOf(S)
  const order = weekOrder(ws)

  const swipe = workoutControls(S).swipeSets
  const routinesById = Object.fromEntries((S.routines || []).map(r => [r.id, r]))
  const qv = queueView(S, todayISO())
  const liveQ = queueOf(S)
  const recovery = queueRecovery(S)
  const external = !!liveQ && (!S.rotation || liveQ.rotationId !== S.rotation.id)
  const seq = external ? qv.items.map(it => it.id) : rotationIds(S)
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
    message: replacesOwn
      ? t('This replaces the rotation already saved on this device with this one.')
      : t('This saves this rotation on this device so it repeats automatically.'),
    confirmText: t('Use this rotation'),
    // No name of its own: the planner's label would be repeated on every pass this app writes (QA 2026-10-06).
    onConfirm: () => update(s => saveRotation(s, seq, ''))
  })

  // The same guarded switch Settings has: a running loop stops only once the user says so.
  const setScheduleMode = v => {
    if (v === mode) return
    if (v !== 'week') { update(chooseRotation); return }
    if (!liveQ) { update(chooseFixedWeek); return }
    confirmSheet({
      title: t('Back to a fixed week?'),
      message: t('The loop stops. Your weekdays stay as they are, and the loop is saved for later.'),
      confirmText: t('Use Fixed Week'),
      onConfirm: () => update(chooseFixedWeek),
    })
  }

  const dayRoutines = d => [].concat(S.week?.[d] || []).map(id => routinesById[id]).filter(Boolean)
  const extraRoutines = d => dayRoutines(d).filter(r => !seq.includes(r.id))
  const plannedDays = weekOrder(ws).filter(d => extraRoutines(d).length)
  const doneCount = qv ? qv.items.filter(i => i.state === 'done').length : 0

  // Find next up item for highlight card in rotation mode
  const nextItemIndex = qv?.items.findIndex(it => it.state === 'next')
  const nextRoutine = nextItemIndex != null && nextItemIndex >= 0 ? routinesById[qv.items[nextItemIndex]?.routineId] : null

  const routineMuscles = r => {
    const set = new Set()
    for (const item of r?.ex || []) {
      const def = EXIDX[item.id]
      if (def) {
        for (const m of muscleGroupsOf(def)) {
          set.add(m)
        }
      }
    }
    return inMuscleOrder([...set]).slice(0, 3)
  }

  const checkCardio = r => {
    if (!r) return false
    if (r.type === 'cardio' || r.category === 'cardio') return true
    const ex = r.ex || []
    if (ex.length > 0) {
      const cardioCount = ex.filter(x => EXIDX[x.id]?.cat === 'cardio' || EXIDX[x.id]?.bp === 'cardio').length
      return cardioCount === ex.length || (cardioCount >= ex.length * 0.75 && ex.length - cardioCount === 0)
    }
    const n = (r.name || '').trim().toLowerCase()
    return /^(هوازی|cardio|دویدن|running|تردمیل|treadmill|دوچرخه|cycling|hiit|طناب)$/i.test(n)
  }

  const checkWarmup = r => {
    if (!r) return false
    if (checkCardio(r)) return false
    if (r.type === 'warmup' || r.category === 'warmup') return true
    const ex = r.ex || []
    if (ex.length > 0) {
      const warmupCount = ex.filter(x => ['mobility', 'stretching', 'yoga', 'rehab', 'warmup'].includes(EXIDX[x.id]?.cat)).length
      return warmupCount === ex.length
    }
    const n = (r.name || '').trim().toLowerCase()
    return /^(گرم کردن|warmup|warm-up|موبیلیتی|mobility|کشش|stretching)$/i.test(n)
  }

  const squircleColor = r => {
    const n = (r?.name || '').toLowerCase()
    if (n.includes('فشاری') || n.includes('push') || n.includes('chest') || n.includes('سینه')) return 'blue'
    if (n.includes('کششی') || n.includes('pull') || n.includes('back') || n.includes('پشت')) return 'peach'
    if (n.includes('پا') || n.includes('leg') || n.includes('squat')) return 'mint'
    return 'purple'
  }


  const dayRowScope = { S, checkCardio, checkWarmup, expandedDays, handlePointerDown, handlePointerMove, handlePointerUp, isFa, isLongPressRef, nav, routineMuscles, squircleColor, toggleDay }
  const rotScope = { S, addToSeq, adopt, checkCardio, checkWarmup, dayRow, dayRowScope, editing, expandedRotation, external, extraRoutines, handlePointerDown, handlePointerMove, handlePointerUp, isFa, isLongPressRef, liveQ, loopReorder, nav, nextRoutine, plannedDays, qv, recovery, routineMuscles, routinesById, seq, squircleColor, swipe, takeOut, toggleRotation, update }
  return (
    <div className="flex flex-col gap-3">
      {/* Modern, Perfectly Balanced Mode Switcher (.plan-mode, .seg, .on for test contracts) */}
      <div className="plan-mode p-3.5 rounded-3xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2 px-0.5">
          <div className="flex items-center gap-2 min-w-0">
            <span className="card-icon-squircle mint flex-none" style={{ width: 28, height: 28, borderRadius: 9 }}>
              <Icon name={mode === 'rotation' ? 'repeat' : 'calendar'} style={{ fontSize: 13 }} />
            </span>
            <span className="font-black text-[var(--label-1)] text-xs truncate">
              {isFa ? 'نحوه زمان‌بندی برنامه' : t('How you train')}
            </span>
          </div>

          <span className="text-[11px] font-bold text-blue-600 dark:text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded-full border border-blue-500/20 flex-none">
            {mode === 'rotation' ? (isFa ? 'چرخه پیوسته' : 'Rotation') : (isFa ? 'روزهای هفته' : 'Fixed Week')}
          </span>
        </div>

        {/* Full-width 2-column Segmented Control with .seg and .on */}
        <div className="seg grid grid-cols-2 p-1 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] gap-1 w-full">
          <button
            type="button"
            className={`py-2 px-3 text-xs font-bold rounded-xl transition-all border-0 cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap ${
              mode !== 'rotation'
                ? 'on bg-[var(--surface)] text-[var(--label-1)] shadow-sm font-black'
                : 'text-[var(--label-2)] hover:text-[var(--label-1)] bg-transparent'
            }`}
            onClick={() => setScheduleMode('week')}
          >
            <Icon name="calendar" style={{ fontSize: 12 }} />
            <span>{isFa ? 'روزهای ثابت هفته' : 'Fixed Week'}</span>
          </button>
          <button
            type="button"
            className={`py-2 px-3 text-xs font-bold rounded-xl transition-all border-0 cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap ${
              mode === 'rotation'
                ? 'on bg-[var(--surface)] text-[var(--label-1)] shadow-sm font-black'
                : 'text-[var(--label-2)] hover:text-[var(--label-1)] bg-transparent'
            }`}
            onClick={() => setScheduleMode('rotation')}
          >
            <Icon name="repeat" style={{ fontSize: 12 }} />
            <span>{isFa ? 'الگوی چرخشی مستمر' : 'Rotation'}</span>
          </button>
        </div>

        <div className="flex items-center gap-2 p-2 rounded-xl bg-[var(--surface-2)]/50 text-[11px] text-[var(--label-2)] leading-relaxed">
          <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0" />
          <span>
            {mode === 'rotation'
              ? (isFa
                  ? 'روتین‌ها در یک چرخه پیوسته اجرا می‌شوند؛ با غیبت یا تغییر روز، نوبت تمرین بعدی نمی‌سوزد.'
                  : t('Routines in a loop. Whatever is next stays next until you train it, whatever the day.'))
              : (isFa
                  ? 'روتین‌های مشخص در روزهای ثابت هفته (از شنبه تا جمعه) تکرار می‌شوند.'
                  : t('The same routines on the same weekdays, every week.'))}
          </span>
        </div>
      </div>

      {/* Rotation Recovery Notice */}
      {recovery && (
        <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-center flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[var(--status-medium-text)] text-start">
            {t('This rotation couldn’t be read. Another device may have written it.')}
          </span>
          <button
            type="button"
            className="px-3 py-1 rounded-xl text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 transition-colors border-0 cursor-pointer flex-none"
            onClick={() => update(s => { s.queue = null; s.scheduleMode = 'week' })}
          >
            {t('Discard it')}
          </button>
        </div>
      )}

      {/* ROTATION MODE VIEW */}
      {mode === 'rotation' ? (
        <div className="rotation flex flex-col gap-3">
          {/* Next Up Spotlight Compact Card */}
          {nextRoutine && !external && renderNextUp(rotScope)}

          {/* Loop Header & Actions - with .plan-sec-h and .plan-sec-acts */}
          <div className="plan-sec-h flex items-center justify-between gap-2 flex-wrap pt-0.5">
            <div className="flex items-center gap-2">
              <h4 className="sec text-xs font-extrabold text-[var(--label-1)] m-0">{isFa ? 'صف چرخشی روتین‌ها' : 'The loop'}</h4>
              {external && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/15 text-purple-500">
                  {t('Externally managed')}
                </span>
              )}
            </div>

            {!external && (
              <div className="plan-sec-acts flex items-center gap-1.5">
                {seq.length > 0 && (
                  <>
                    <button
                      type="button"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-bold text-[var(--label-2)] bg-[var(--surface)] hover:bg-[var(--surface-2)] transition-colors border border-[var(--sep)] cursor-pointer shadow-2xs"
                      aria-pressed={editLoop}
                      aria-label={editLoop ? (isFa ? 'اتمام' : 'Done') : (isFa ? 'ویرایش' : 'Edit')}
                      onClick={() => setEditLoop(e => !e)}
                    >
                      <Icon name={editLoop ? 'check' : 'chevronsUpDown'} style={{ fontSize: 12 }} />
                      <span>{editLoop ? (isFa ? 'اتمام' : t('Done')) : (isFa ? 'ویرایش' : t('Edit'))}</span>
                    </button>

                    <button
                      type="button"
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-xl text-xs font-bold text-[var(--on-primary)] bg-[var(--primary-action)] hover:opacity-90 active:scale-95 transition-all cursor-pointer border-0 disabled:opacity-50 shadow-2xs"
                      aria-label="Add routine to the rotation"
                      disabled={S.routines.every(r => seq.includes(r.id))}
                      onClick={addToSeq}
                    >
                      <Icon name="plus" style={{ fontSize: 12 }} />
                      <span>{isFa ? 'افزودن روتین' : 'Add'}</span>
                    </button>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Edit Reorder & Remove Instructions for Test Contract */}
          {editing && (
            <div className="p-3 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-xs font-semibold text-blue-600 dark:text-blue-400 flex items-center gap-2">
              <Icon name="chevronsUpDown" style={{ fontSize: 14 }} />
              <span>{isFa ? 'برای تغییر ترتیب بکشید. برای حذف روی علامت منفی ضربه بزنید.' : t('Drag to reorder. Tap the minus to take one out.')}</span>
            </div>
          )}

          {/* Compact Loop Progress */}
          {seq.length > 0 && qv && (
            <div className="py-2.5 px-3.5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-2xs">
              <div className="flex items-center justify-between text-[11px] font-bold text-[var(--label-1)] mb-1.5">
                <span>{isFa ? 'پیشرفت این دور چرخه' : t('Cycle progress')}</span>
                <span className="text-blue-500 font-extrabold">
                  {qv.waiting
                    ? (isFa ? `دور بعدی آغاز می‌شود در ${fmtDate(qv.startsOn, true)}` : t('Next round starts {0}.', fmtDate(qv.startsOn, true)))
                    : (isFa ? `${toPersianDigits(doneCount)} از ${toPersianDigits(qv.items.length)} جلسه انجام شده` : t('{0} of {1} done this round.', doneCount, qv.items.length))}
                </span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-[var(--surface-3)] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-blue-600 to-indigo-500 transition-all duration-300"
                  style={{ width: `${qv.items.length > 0 ? Math.round((doneCount / qv.items.length) * 100) : 0}%` }}
                />
              </div>
            </div>
          )}

          {/* Loop Rows List with .rotation-row, .plan-order, .tt, and .ss */}
          {renderLoopRows(rotScope)}

          {/* Rotation Control Buttons */}
          {renderRotationButtons(rotScope)}

          {/* Hint / Footer for test contract and user guidance (.sect-f) */}
          {seq.length > 0 && renderLoopHint(rotScope)}

          {/* Additional Fixed Days if any */}
          {plannedDays.length > 0 && renderFixedDays(rotScope)}
        </div>
      ) : (
        /* FIXED WEEKDAY MODE VIEW */
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs font-bold text-[var(--label-2)] px-1">
            <h4 className="sec text-xs font-extrabold text-[var(--label-1)] m-0">{isFa ? 'برنامه روزهای هفته' : 'This week'}</h4>
            <span className="text-[10.5px] font-normal text-[var(--label-3)]">
              {isFa ? 'ضربه برای تغییر · نگه داشتن برای جزئیات حرکات' : t('Tap to customize · Hold for exercises')}
            </span>
          </div>

          <div className="flex flex-col gap-2">
            {order.map(d => dayRow(d, dayRoutines(d), dayRowScope))}
          </div>
        </div>
      )}
    </div>
  )
}
