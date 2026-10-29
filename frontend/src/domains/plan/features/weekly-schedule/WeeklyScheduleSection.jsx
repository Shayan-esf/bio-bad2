import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  DAYN, weekOrder, weekStartOf, SATURDAY, trRoutineName, fmtDate, exCount
} from '../../../../lib/i18n/format.js'
import { t, tn, baseLang, getLang } from '../../../../lib/i18n/i18n.js'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { dayAssignSheet, menuSheet, confirmSheet, startFlow } from '../../../../sheets.jsx'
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
import RoutinePreviewDrawer from '../../components/RoutinePreviewDrawer.jsx'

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

  const dayRow = (d, rs) => {
    const hasWorkout = rs && rs.length > 0
    const primaryRoutine = hasWorkout ? rs[0] : null
    const isCardio = checkCardio(primaryRoutine)
    const isWarmup = checkWarmup(primaryRoutine)
    const color = isCardio ? 'mint' : isWarmup ? 'peach' : (primaryRoutine ? squircleColor(primaryRoutine) : 'slate')

    const glowStyle = hasWorkout
      ? (isCardio
          ? 'var(--glow-activity, #dcfce7)'
          : isWarmup
          ? 'var(--glow-energy, #ffedd5)'
          : {
              blue: 'var(--glow-stress, #e0f2fe)',
              peach: 'var(--glow-energy, #ffedd5)',
              mint: 'var(--glow-activity, #dcfce7)',
              purple: 'var(--glow-sleep, #f3e8ff)',
            }[color] || 'var(--glow-sleep, #f3e8ff)')
      : 'var(--glow-sleep, #f3e8ff)'

    const cardBorderClass = hasWorkout
      ? (isCardio
          ? 'border-emerald-500/35 dark:border-emerald-400/30 ring-1 ring-emerald-500/15 shadow-[0_4px_20px_-4px_rgba(16,185,129,0.08)]'
          : isWarmup
          ? 'border-amber-500/35 dark:border-amber-400/30 ring-1 ring-amber-500/15 shadow-[0_4px_20px_-4px_rgba(245,158,11,0.08)]'
          : 'border-[var(--sep)] shadow-2xs hover:border-[var(--sep-op)]')
      : 'border-[var(--sep)] border-dashed opacity-85 hover:opacity-100 hover:border-blue-500/30'

    // Formatted sub-text according to single vs multiple routines for tests & clarity
    let subText = ''
    if (hasWorkout) {
      if (rs.length === 1) {
        const exLen = primaryRoutine?.ex?.length || 0
        subText = exLen > 0 ? exCount(exLen) : (isFa ? 'هنوز حرکتی اضافه نشده' : t('No exercises yet'))
      } else {
        subText = tn('{0} routine', '{0} routines', rs.length)
      }
    } else {
      subText = t('Rest day') + ' · ' + t('Tap to plan something')
    }

    const muscles = primaryRoutine ? routineMuscles(primaryRoutine) : []

    return (
      <div
        key={d}
        data-day={d}
        className={`plan-day relative overflow-hidden py-3 px-3.5 rounded-2xl sm:rounded-3xl bg-[var(--surface)] border transition-all cursor-pointer flex flex-col gap-2 ${cardBorderClass}`}
        aria-label={DAYN[d]}
        role="button"
        tabIndex={0}
        onTouchStart={e => handlePointerDown(d, toggleDay, e)}
        onTouchMove={handlePointerMove}
        onTouchEnd={handlePointerUp}
        onTouchCancel={handlePointerUp}
        onMouseDown={e => handlePointerDown(d, toggleDay, e)}
        onMouseMove={handlePointerMove}
        onMouseUp={handlePointerUp}
        onMouseLeave={handlePointerUp}
        onContextMenu={e => {
          if (isLongPressRef.current) e.preventDefault()
        }}
        onClick={e => {
          if (isLongPressRef.current) {
            isLongPressRef.current = false
            return
          }
          dayAssignSheet(d)
        }}
        onKeyDown={e => {
          if (e.target !== e.currentTarget) return
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            dayAssignSheet(d)
          }
        }}
      >
        {/* Corner Ambient Glow */}
        <div
          className="pointer-events-none absolute -top-10 -right-10 w-36 h-36 rounded-full blur-2xl opacity-35 dark:opacity-20 transition-opacity"
          style={{ background: glowStyle }}
        />

        {/* Atmospheric Material Gradient Texture */}
        {hasWorkout && isCardio && (
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-emerald-500/[0.04] via-teal-500/[0.02] to-transparent" />
        )}
        {hasWorkout && isWarmup && (
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-amber-500/[0.04] via-orange-500/[0.02] to-transparent" />
        )}
        {!hasWorkout && (
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-slate-500/[0.025] via-slate-500/[0.015] to-transparent" />
        )}

        <div className="relative flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <span
              className={`card-icon-squircle mini ${hasWorkout ? color : 'slate'} flex-none`}
              style={!hasWorkout ? { background: 'rgba(148, 163, 184, 0.12)', color: 'var(--label-2)', width: 34, height: 34, borderRadius: 11 } : { width: 34, height: 34, borderRadius: 11 }}
            >
              <Icon
                name={hasWorkout ? (isCardio ? 'figureRun' : isWarmup ? 'flame' : glyphOf(primaryRoutine?.emoji)) : 'batteryCharging'}
                style={{ fontSize: 14 }}
              />
            </span>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 flex-nowrap overflow-hidden">
                <span className="font-black text-[var(--label-1)] text-[12.5px] shrink-0">
                  {t(DAYN[d])}
                </span>

                {hasWorkout && (
                  <span className="tt text-[11px] font-black text-blue-600 dark:text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded-lg truncate border border-blue-500/20">
                    {rs.map(r => trRoutineName(r.name)).join(' + ')}
                  </span>
                )}

                {!hasWorkout && (
                  <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 bg-slate-500/10 px-2 py-0.5 rounded-lg border border-slate-500/20 shrink-0">
                    {isFa ? 'استراحت' : t('Rest day')}
                  </span>
                )}
              </div>

              <div className="ss text-[11px] font-medium text-[var(--label-2)] mt-0.5 truncate flex items-center gap-1.5">
                {isFa
                  ? (hasWorkout
                      ? (rs.length === 1
                          ? ((primaryRoutine?.ex?.length || 0) > 0
                              ? `${toPersianDigits(primaryRoutine.ex.length)} حرکت برنامه‌ریزی‌شده`
                              : 'هنوز حرکتی اضافه نشده')
                          : `${toPersianDigits(rs.length)} روتین ورزشی`)
                      : 'روز استراحت · برای افزودن تمرین ضربه بزنید')
                  : subText}
                {hasWorkout && isCardio && (
                  <>
                    <span className="opacity-40">•</span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-semibold text-[10.5px]">هوازی</span>
                  </>
                )}
                {hasWorkout && isWarmup && (
                  <>
                    <span className="opacity-40">•</span>
                    <span className="text-amber-600 dark:text-amber-400 font-semibold text-[10.5px]">گرم کردن</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center flex-none text-[var(--label-3)]">
            <span
              className={`w-6.5 h-6.5 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                expandedDays[d]
                  ? 'bg-blue-500/20 text-blue-600 dark:text-blue-400 rotate-90'
                  : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:bg-[var(--surface-3)]'
              }`}
              onClick={e => {
                e.stopPropagation()
                toggleDay(d)
              }}
              title={isFa ? 'نمایش/بستن جزئیات حرکات' : 'Toggle exercise preview'}
            >
              <Icon name="chevronRight" style={{ fontSize: 12 }} />
            </span>
          </div>
        </div>

        {/* Bottom Muscle Tags: Only show when not empty and in desktop or when relevant */}
        {hasWorkout && muscles.length > 0 && !isCardio && !isWarmup && (
          <div className="hidden sm:flex items-center gap-1.5 flex-wrap pt-1 border-t border-[var(--sep)]">
            {muscles.map(m => (
              <span
                key={m}
                className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-[var(--surface-2)] text-[var(--label-2)] border border-[var(--sep)]"
              >
                {t(m)}
              </span>
            ))}
          </div>
        )}

        {/* Expanded Exercise Details / Drawer */}
        <AnimatePresence>
          {expandedDays[d] && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.22, ease: [0.32, 0.72, 0, 1] }}
              className="overflow-hidden"
              onClick={e => e.stopPropagation()}
            >
              {hasWorkout ? (
                <div className="flex flex-col gap-3 pt-2">
                  {rs.map(r => (
                    <div key={r.id} className="flex flex-col gap-1.5">
                      {rs.length > 1 && (
                        <div className="flex items-center gap-2 pt-1 text-xs font-black text-blue-600 dark:text-blue-400">
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                          <span>{trRoutineName(r.name)}</span>
                        </div>
                      )}
                      <RoutinePreviewDrawer routine={r} nav={nav} />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-3 mt-1 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] text-center text-xs text-[var(--label-2)]">
                  {isFa ? 'این روز به عنوان استراحت و ریکاوری ثبت شده است.' : t('Rest day. No routines planned.')}
                  <span
                    className="mt-2 text-xs font-bold text-blue-600 block mx-auto underline cursor-pointer"
                    onClick={() => dayAssignSheet(d)}
                  >
                    {isFa ? '+ برنامه‌ریزی تمرین برای این روز' : t('+ Plan a routine')}
                  </span>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    )
  }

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
            onClick={() => update(chooseFixedWeek)}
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
            onClick={() => update(chooseRotation)}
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
          {nextRoutine && !external && (
            <div className="relative overflow-hidden p-4 rounded-3xl bg-[var(--surface)] border border-amber-500/40 ring-1 ring-amber-500/20 shadow-[0_4px_24px_-4px_rgba(245,158,11,0.12)] flex items-center justify-between gap-3">
              <div
                className="pointer-events-none absolute -top-10 -right-10 w-44 h-44 rounded-full blur-2xl opacity-40 dark:opacity-25"
                style={{ background: 'var(--glow-energy, #ffedd5)' }}
              />

              <div className="flex items-center gap-3 min-w-0 relative">
                <span className="card-icon-squircle peach flex-none" style={{ width: 42, height: 42, borderRadius: 14 }}>
                  <Icon name={glyphOf(nextRoutine.emoji)} style={{ fontSize: 17 }} />
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping flex-none" />
                    <span className="font-black text-sm text-[var(--label-1)] truncate">
                      {trRoutineName(nextRoutine.name)}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/25 flex-none">
                      {isFa ? 'نوبت بعدی' : 'Next Up'}
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-[var(--label-2)] mt-0.5 truncate">
                    {isFa
                      ? ((nextRoutine.ex?.length || 0) > 0
                          ? `${toPersianDigits(nextRoutine.ex.length)} حرکت برنامه‌ریزی‌شده`
                          : 'هنوز حرکتی اضافه نشده')
                      : ((nextRoutine.ex?.length || 0) > 0 ? exCount(nextRoutine.ex.length) : t('No exercises yet'))}
                  </div>
                </div>
              </div>

              <button
                type="button"
                className="relative inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-black text-white bg-blue-600 hover:bg-blue-700 active:scale-95 transition-all shadow-xs cursor-pointer border-0 flex-none"
                onClick={() => startFlow([nextRoutine.id])}
              >
                <Icon name="play" style={{ fontSize: 12 }} />
                <span>{isFa ? 'شروع تمرین' : t('Start')}</span>
              </button>
            </div>
          )}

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
          {seq.length > 0 ? (
            <div className="flex flex-col gap-2.5" ref={loopReorder.listRef}>
              {seq.map((id, i) => {
                const r = routinesById[id]
                const item = qv?.items[i]
                const isNext = item?.state === 'next'
                const isDone = item?.state === 'done'
                const isCardio = checkCardio(r)
                const isWarmup = checkWarmup(r)
                const color = isCardio ? 'mint' : isWarmup ? 'peach' : squircleColor(r)
                const muscles = r ? routineMuscles(r) : []

                const glowStyle = isNext
                  ? 'var(--glow-energy, #ffedd5)'
                  : isDone
                  ? 'var(--glow-activity, #dcfce7)'
                  : isCardio
                  ? 'var(--glow-activity, #dcfce7)'
                  : isWarmup
                  ? 'var(--glow-energy, #ffedd5)'
                  : {
                      blue: 'var(--glow-stress, #e0f2fe)',
                      peach: 'var(--glow-energy, #ffedd5)',
                      mint: 'var(--glow-activity, #dcfce7)',
                      purple: 'var(--glow-sleep, #f3e8ff)',
                    }[color] || 'var(--glow-sleep, #f3e8ff)'

                const cardBorderClass = isNext
                  ? 'border-amber-500/40 dark:border-amber-400/35 ring-1 ring-amber-500/20 shadow-[0_4px_24px_-4px_rgba(245,158,11,0.12)]'
                  : isDone
                  ? 'border-emerald-500/30 dark:border-emerald-400/25 ring-1 ring-emerald-500/15'
                  : 'border-[var(--sep)] shadow-2xs hover:border-[var(--sep-op)]'

                const reorderProps = { 'data-reorder-row': '', style: loopReorder.rowStyle(i) }
                const row = (
                  <div
                    {...(swipe ? {} : { key: id, ...reorderProps })}
                    className={`rotation-row relative overflow-hidden py-3 px-3.5 rounded-3xl bg-[var(--surface)] border transition-all flex flex-col gap-2 ${cardBorderClass} ${!editing ? 'cursor-pointer' : ''}`}
                    onTouchStart={e => !editing && handlePointerDown(id, toggleRotation, e)}
                    onTouchMove={handlePointerMove}
                    onTouchEnd={handlePointerUp}
                    onTouchCancel={handlePointerUp}
                    onMouseDown={e => !editing && handlePointerDown(id, toggleRotation, e)}
                    onMouseMove={handlePointerMove}
                    onMouseUp={handlePointerUp}
                    onMouseLeave={handlePointerUp}
                    onContextMenu={e => {
                      if (isLongPressRef.current) e.preventDefault()
                    }}
                    onClick={e => {
                      if (isLongPressRef.current) {
                        isLongPressRef.current = false
                        return
                      }
                      if (!editing) toggleRotation(id)
                    }}
                  >
                    {/* Corner Ambient Glow */}
                    <div
                      className="pointer-events-none absolute -top-10 -right-10 w-32 h-32 rounded-full blur-xl opacity-35 dark:opacity-20 transition-opacity"
                      style={{ background: glowStyle }}
                    />

                    {/* Gradient Accents */}
                    {isNext && (
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-amber-500/[0.04] via-orange-500/[0.02] to-transparent" />
                    )}
                    {isDone && (
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-emerald-500/[0.04] via-teal-500/[0.02] to-transparent" />
                    )}
                    {!isNext && !isDone && isCardio && (
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-emerald-500/[0.03] via-teal-500/[0.015] to-transparent" />
                    )}
                    {!isNext && !isDone && isWarmup && (
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-amber-500/[0.03] via-orange-500/[0.015] to-transparent" />
                    )}

                    <div className="relative flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        {editing && (
                          <button
                            type="button"
                            className="plan-minus w-6.5 h-6.5 rounded-full bg-rose-500/15 hover:bg-rose-500/25 text-rose-500 flex items-center justify-center flex-none transition-colors border-0 cursor-pointer"
                            aria-label={t('Remove {0}', r?.name ?? id)}
                            onClick={() => takeOut(id)}
                          >
                            <Icon name="minus" style={{ fontSize: 13 }} />
                          </button>
                        )}

                        {/* Step Number with .plan-order and .next for test contract */}
                        <div
                          className={`plan-order ${isNext ? 'next' : ''} w-6 h-6 rounded-full flex items-center justify-center text-[10.5px] font-black flex-none shadow-2xs ${
                            isDone
                              ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                              : isNext
                              ? 'bg-amber-500 text-slate-950 ring-2 ring-amber-500/30'
                              : 'bg-[var(--surface-3)] text-[var(--label-2)] border border-[var(--sep)]'
                          }`}
                        >
                          {isDone ? <Icon name="check" style={{ fontSize: 11 }} /> : (isFa ? toPersianDigits(i + 1) : i + 1)}
                        </div>

                        <span
                          className={`card-icon-squircle mini ${color} flex-none`}
                          style={{ width: 34, height: 34, borderRadius: 11 }}
                        >
                          <Icon
                            name={isCardio ? 'figureRun' : isWarmup ? 'flame' : glyphOf(r?.emoji)}
                            style={{ fontSize: 14 }}
                          />
                        </span>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="tt font-black text-[var(--label-1)] text-xs truncate">
                              {r ? trRoutineName(r.name) : id}
                            </span>

                            {isCardio && (
                              <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[9.5px] font-black bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25 flex-none">
                                <Icon name="figureRun" style={{ fontSize: 9 }} />
                                <span>{isFa ? 'هوازی' : 'Cardio'}</span>
                              </span>
                            )}

                            {isWarmup && (
                              <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[9.5px] font-black bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/25 flex-none">
                                <Icon name="flame" style={{ fontSize: 9 }} />
                                <span>{isFa ? 'گرم کردن' : 'Warm-up'}</span>
                              </span>
                            )}
                          </div>

                          {/* State text with .ss for test contract */}
                          <div className="ss text-[11px] font-semibold text-[var(--label-2)] mt-0.5 truncate">
                            {isFa
                              ? (item?.state === 'next'
                                  ? 'نوبت بعدی تمرین'
                                  : item?.state === 'done'
                                  ? 'انجام شده در این دور'
                                  : 'در نوبت‌های بعدی')
                              : (item?.state === 'next'
                                  ? 'Up next'
                                  : item?.state === 'done'
                                  ? 'Done'
                                  : 'Later')}
                          </div>
                        </div>
                      </div>

                      {/* Right side: Status Badge, Preview toggle & Drag handle */}
                      <div className="flex items-center gap-2 flex-none">
                        {isNext && !editing && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/25 flex-none">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping flex-none" />
                            <span>{isFa ? 'نوبت بعدی' : 'Next Up'}</span>
                          </span>
                        )}

                        {!editing && (
                          <span
                            className={`w-6.5 h-6.5 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                              expandedRotation[id]
                                ? 'bg-blue-500/20 text-blue-600 dark:text-blue-400 rotate-90'
                                : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:bg-[var(--surface-3)]'
                            }`}
                            onClick={e => {
                              e.stopPropagation()
                              toggleRotation(id)
                            }}
                            title={isFa ? 'نمایش/بستن جزئیات حرکات' : 'Toggle preview'}
                          >
                            <Icon name="chevronRight" style={{ fontSize: 12 }} />
                          </span>
                        )}

                        {editing && seq.length > 1 ? (
                          <button
                            type="button"
                            className="p-1.5 text-[var(--label-2)] hover:text-[var(--label-1)] cursor-grab active:cursor-grabbing border-0 bg-transparent flex-none"
                            aria-label={t('Move {0}', r?.name ?? id)}
                            data-reorder-handle
                            {...loopReorder.handle(i)}
                          >
                            <Icon name="chevronsUpDown" style={{ fontSize: 16 }} />
                          </button>
                        ) : null}
                      </div>
                    </div>

                    {/* Bottom row: Muscle tags and exercise count */}
                    {r && (muscles.length > 0 || (r.ex || []).length > 0) && (
                      <div className="relative flex items-center justify-between gap-2 pt-1 border-t border-[var(--sep)]">
                        <div className="flex items-center gap-1 flex-wrap">
                          {muscles.slice(0, 3).map(m => (
                            <span
                              key={m}
                              className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-[var(--surface-2)] text-[var(--label-2)] border border-[var(--sep)]"
                            >
                              {t(MUSCLE_NAME[m])}
                            </span>
                          ))}
                        </div>
                        <span className="text-[10.5px] font-semibold text-[var(--label-2)] flex-none">
                          {isFa ? `${toPersianDigits(r.ex?.length || 0)} حرکت` : exCount(r.ex?.length || 0)}
                        </span>
                      </div>
                    )}

                    {/* Expanded Routine Exercises Drawer */}
                    <AnimatePresence>
                      {expandedRotation[id] && r && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.22, ease: [0.32, 0.72, 0, 1] }}
                          className="overflow-hidden"
                          onClick={e => e.stopPropagation()}
                        >
                          <RoutinePreviewDrawer routine={r} nav={nav} />
                        </motion.div>
                      )}
                    </AnimatePresence>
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
            /* Luxury Ever Health Spotlight Card for Empty Rotation */
            <div className="relative overflow-hidden p-6 rounded-3xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs flex flex-col items-center text-center gap-3">
              <div
                className="pointer-events-none absolute -top-10 -right-10 w-40 h-40 rounded-full blur-2xl opacity-40 dark:opacity-20"
                style={{ background: 'var(--glow-stress, #e0f2fe)' }}
              />

              <div className="flex items-center gap-2 relative">
                <span className="card-icon-squircle blue flex-none" style={{ width: 36, height: 36, borderRadius: 12 }}>
                  <Icon name="repeat" style={{ fontSize: 17 }} />
                </span>
                <div className="text-xs font-bold text-[var(--label-2)]">
                  {t('No rotation yet.')}
                </div>
              </div>

              <div className="text-sm font-black text-[var(--label-1)] relative">
                {isFa ? 'الگوی چرخشی (Rotation) چیست؟' : 'What is a workout rotation?'}
              </div>

              <div className="text-xs text-[var(--label-2)] max-w-sm leading-relaxed relative">
                {isFa
                  ? 'روشی منعطف برای اجرای پیوسته روتین‌ها بدون وابستگی به تقویم؛ نوبت تمرین بعدی با تغییر روز از بین نمی‌رود.'
                  : t('A flexible way to train without fixed weekdays. Routines follow a continuous order: miss a day, and your next routine simply waits for your next workout.')}
              </div>

              <button
                type="button"
                className="mt-1 relative inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-[var(--on-primary)] bg-[var(--primary-action)] hover:opacity-90 active:scale-95 transition-all shadow-xs cursor-pointer border-0"
                aria-label="Add routine to the rotation"
                onClick={addToSeq}
              >
                <Icon name="plus" style={{ fontSize: 13 }} />
                <span>{isFa ? 'افزودن اولین روتین به چرخه' : 'Add to the rotation'}</span>
              </button>
            </div>
          )}

          {/* Rotation Control Buttons */}
          <div className="flex items-center gap-2 flex-wrap pt-0.5">
            {external && (
              <button
                type="button"
                className="inline-flex min-h-8 items-center gap-1.5 px-3 rounded-xl text-xs font-bold text-blue-600 bg-blue-500/10 hover:bg-blue-500/20 transition-colors border-0 cursor-pointer"
                onClick={adopt}
              >
                {t('Use this rotation')}
              </button>
            )}

            {!!liveQ && !external && (
              <button
                type="button"
                className="inline-flex min-h-8 items-center gap-1.5 px-3 rounded-xl text-xs font-bold text-[var(--label-2)] bg-[var(--surface-2)] hover:bg-[var(--surface-3)] transition-colors border border-[var(--sep)] cursor-pointer"
                onClick={() => update(s => startNewPass(s))}
              >
                <Icon name="reset" style={{ fontSize: 12 }} />
                <span>{isFa ? 'شروع مجدد چرخه از ابتدا' : t('Start the loop over')}</span>
              </button>
            )}

            {!liveQ && !recovery && seq.length > 0 && (
              <button
                type="button"
                className="inline-flex min-h-8 items-center gap-1.5 px-3.5 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition-colors border-0 cursor-pointer shadow-2xs"
                onClick={() => update(s => startPass(s))}
              >
                <Icon name="play" style={{ fontSize: 12 }} />
                <span>{isFa ? 'فعال‌سازی و شروع چرخه' : t('Start the loop')}</span>
              </button>
            )}
          </div>

          {/* Hint / Footer for test contract and user guidance (.sect-f) */}
          {seq.length > 0 && (
            <div className="sect-f text-xs text-[var(--label-2)] px-1 leading-relaxed">
              {qv?.waiting && `${t('Next round starts {0}.', fmtDate(qv.startsOn, true))} `}
              {t('Trained out of order? Just pick another routine on Home.')}
            </div>
          )}

          {/* Additional Fixed Days if any */}
          {plannedDays.length > 0 && (
            <div className="flex flex-col gap-2 pt-2 border-t border-[var(--sep)]">
              <h4 className="sec text-xs font-extrabold text-[var(--label-1)] m-0">{isFa ? 'همچنین در روزهای مشخص هفتگی' : 'Also on fixed days'}</h4>
              <div className="flex flex-col gap-2">
                {plannedDays.map(d => dayRow(d, extraRoutines(d)))}
              </div>
            </div>
          )}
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
            {order.map(d => dayRow(d, dayRoutines(d)))}
          </div>
        </div>
      )}
    </div>
  )
}
