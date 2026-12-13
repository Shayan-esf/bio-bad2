import { useState, useRef, useMemo } from 'react'
import { calculateTargetStreak } from '@domains/today/features/streak/streak-calc.js'
import { computePlannedSessionsPerWeek } from '@domains/today/features/week-strip/lib/routine-substitution.js'

import { dayRow } from './day-row.jsx'


import { renderNextUp, renderLoopRows, renderRotationButtons, renderLoopHint, renderFixedDays } from './rotation-view.jsx'


import { weekOrder, weekStartOf, SATURDAY, trRoutineName, fmtDate, todayISO } from '@shared/lib/i18n/format.js'

import { t, baseLang, getLang } from '@shared/lib/i18n/i18n.js'

import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

import { menuSheet, confirmSheet } from '@app/sheets.jsx'

import { CardHeader } from '@shared/ui'
import { FirstPlanButton } from '@domains/today/index.js'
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

export default function WeeklyScheduleSection({ S, update, nav, mode, onManageRoutines }) {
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


  const frozenDaySet = useMemo(() => {
    const todayIso = todayISO()
    const plannedPerWeek = computePlannedSessionsPerWeek(S)
    const { frozenDays } = calculateTargetStreak({
      S,
      today: new Date(todayIso + 'T12:00:00'),
      plannedPerWeek,
    })
    return new Set(frozenDays || [])
  }, [S])

  const dayRowScope = { S, checkCardio, checkWarmup, expandedDays, frozenDaySet, handlePointerDown, handlePointerMove, handlePointerUp, isFa, isLongPressRef, nav, routineMuscles, squircleColor, toggleDay }
  const rotScope = { S, addToSeq, adopt, checkCardio, checkWarmup, dayRow, dayRowScope, editing, expandedRotation, external, extraRoutines, handlePointerDown, handlePointerMove, handlePointerUp, isFa, isLongPressRef, liveQ, loopReorder, nav, nextRoutine, plannedDays, qv, recovery, routineMuscles, routinesById, seq, squircleColor, swipe, takeOut, toggleRotation, update }
  return (
    <div className="flex flex-col gap-3">
      <div className="plan-mode flex flex-col gap-2 rounded-2xl border border-[var(--sep)] bg-[var(--surface)] p-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="m-0 text-xs font-extrabold text-[var(--label-1)]">
            {isFa ? 'نحوه زمان‌بندی برنامه' : t('How you train')}
          </h3>
          <span className="text-[11px] text-[var(--label-3)]">
            {mode === 'rotation'
              ? (isFa ? 'بدون وابستگی به روز هفته' : 'Flexible days')
              : (isFa ? 'تکرار هفتگی ثابت' : 'Weekly repeat')}
          </span>
        </div>

        <div
          className="seg w-full gap-1 !rounded-xl"
          role="group"
          aria-label={isFa ? 'نحوه زمان‌بندی برنامه' : t('How you train')}
        >
          {[
            { value: 'week', icon: 'calendar', label: isFa ? 'روزهای ثابت هفته' : 'Fixed Week' },
            { value: 'rotation', icon: 'repeat', label: isFa ? 'چرخه پیوسته' : 'Rotation' },
          ].map(option => {
            const selected = option.value === (mode === 'rotation' ? 'rotation' : 'week')
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={selected}
                onClick={() => setScheduleMode(option.value)}
                className={`!min-h-9 cursor-pointer rounded-lg !px-2 !text-xs leading-snug focus-visible:outline-2 focus-visible:outline-offset-2 ${
                  selected ? 'on !bg-[var(--surface)] !font-bold shadow-xs' : ''
                }`}
              >
                <span className="shrink-0" aria-hidden="true">
                  <Icon name={option.icon} size={13} />
                </span>
                <span>{option.label}</span>
              </button>
            )
          })}
        </div>

        <p aria-live="polite" className="m-0 px-0.5 text-[11px] leading-relaxed text-[var(--label-2)]">
          {mode === 'rotation'
            ? (isFa
                ? 'تمرین‌ها به ترتیب پیش می‌روند و با غیبت در یک روز، نوبت بعدی حفظ می‌شود.'
                : t('Routines in a loop. Whatever is next stays next until you train it, whatever the day.'))
            : (isFa
                ? 'هر روتین در روز مشخصی از هفته تکرار می‌شود.'
                : t('The same routines on the same weekdays, every week.'))}
        </p>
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
      ) : !(S.routines || []).length ? (
        <div className="flex flex-col items-center gap-3 rounded-3xl border border-[var(--sep)] bg-[var(--surface)] p-6 text-center">
          <div className="w-14 h-14 rounded-2xl bg-[var(--surface-2)] text-[var(--label-1)] flex items-center justify-center" aria-hidden="true"><Icon name="dumbbell" size={24} /></div>
          <h4 className="m-0 text-base font-extrabold text-[var(--label-1)]">{isFa ? 'هنوز برنامه‌ای برای هفته نداری' : 'Your week is ready to plan'}</h4>
          <p className="m-0 max-w-xs text-xs leading-relaxed text-[var(--label-2)]">{isFa ? 'برنامه‌ات را بساز تا زمان‌بندی تمرین‌هایت را اینجا ببینی.' : 'Create a plan to see your training schedule here.'}</p>
          <div className="flex w-full max-w-sm flex-col gap-2">
            <FirstPlanButton className="min-h-12 w-full rounded-xl bg-black px-4 font-bold text-white dark:bg-white dark:text-black" />
            {onManageRoutines && <button type="button" onClick={onManageRoutines} className="min-h-12 w-full rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-4 text-sm font-bold text-[var(--label-1)]">{isFa ? 'ساخت دستی روتین' : 'Create a routine manually'}</button>}
          </div>
        </div>
      ) : (
        /* FIXED WEEKDAY MODE VIEW */
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs font-bold text-[var(--label-2)] px-1">
            <h4 className="sec text-xs font-extrabold text-[var(--label-1)] m-0">{isFa ? 'برنامه روزهای هفته' : 'This week'}</h4>
          </div>

          <div className="flex flex-col gap-2.5">
            {order.map(d => dayRow(d, dayRoutines(d), dayRowScope))}
          </div>

          <div className="rounded-2xl border border-[var(--sep)] bg-[var(--surface)] p-3 flex flex-col gap-2.5 select-none">
            <CardHeader
              title={isFa ? 'راهنمای رنگ‌ها' : t('Color guide')}
              subtitle={isFa ? 'وضعیت روزهای هفته' : t('Day status colors')}
              icon="palette"
              tone="blue"
              size="sm"
              showOpen={false}
              className="!mb-0"
            />

            <div className="flex items-center gap-x-3 gap-y-1.5 flex-wrap pt-2 border-t border-[var(--sep)] text-[10.5px] text-[var(--label-2)] font-semibold">
              {[
                { dot: 'bg-emerald-500', label: isFa ? 'انجام‌شده' : t('Completed') },
                { dot: 'bg-cyan-500', label: isFa ? 'خارج از برنامه' : t('Bonus') },
                { dot: 'bg-purple-500', label: isFa ? 'جایگزین' : t('Substituted') },
                { dot: 'bg-rose-500', label: isFa ? 'انجام‌نشده' : t('Missed') },
                { dot: 'bg-amber-500', label: isFa ? 'امروز' : t('Today') },
                { dot: 'bg-blue-500', label: isFa ? 'برنامه آینده' : t('Upcoming') },
              ].map(item => (
                <span key={item.label} className="inline-flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full ${item.dot}`} />
                  <span>{item.label}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
