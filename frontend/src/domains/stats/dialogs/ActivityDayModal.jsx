import { useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { baseLang, getLang, t, tn } from '@shared/lib/i18n/i18n.js'
import { fmtDate, fmtDur, fmtVol, todayISO } from '@shared/lib/i18n/format.js'
import { formatPersianDateLong, toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { workoutDay, workoutDuration, workoutVolume } from '@domains/workout/lib/history/history.js'
import { dayNoteOf, dayNoteLine, canNoteDay } from '@domains/workout/lib/day-notes.js'
import { logPastWorkoutSheet, workoutDetailSheet, dayNoteSheet } from '@app/sheets.jsx'
import Icon from '@shared/ui/Icon.jsx'

const volumeOf = (w) => {
  if (Array.isArray(w?.entries)) return Math.max(0, Number(workoutVolume(w)) || 0)
  const volume = Number(w?.vol)
  return Number.isFinite(volume) ? Math.max(0, volume) : 0
}

export default function ActivityDayModal({
  isOpen,
  dayKey,
  isFrozen = false,
  S,
  workouts = [],
  onClose,
}) {
  const isFa = baseLang(getLang()) === 'fa'

  useEffect(() => {
    if (!isOpen) return
    document.body.classList.add('hide-tabbar')
    return () => {
      document.body.classList.remove('hide-tabbar')
    }
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return
    const onKey = (e) => { if (e.key === 'Escape') onClose?.() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, onClose])

  const dayWorkouts = useMemo(() => {
    if (!dayKey) return []
    return (workouts || []).filter(w => workoutDay(w) === dayKey)
  }, [workouts, dayKey])

  const note = useMemo(() => {
    if (!dayKey || dayWorkouts.length > 0) return null
    return dayNoteOf(S, dayKey)
  }, [S, dayKey, dayWorkouts.length])

  const totals = useMemo(() => {
    let min = 0
    let vol = 0
    for (const w of dayWorkouts) {
      min += Math.max(0, Math.round(workoutDuration(w) / 60000))
      vol += volumeOf(w)
    }
    return { min, vol }
  }, [dayWorkouts])

  if (!isOpen || !dayKey) return null

  const isToday = dayKey === todayISO()
  const dateTitle = isFa ? formatPersianDateLong(dayKey) : fmtDate(dayKey, true, true)
  const canAddNote = canNoteDay(dayKey) && dayWorkouts.length === 0
  const num = (n) => (isFa ? toPersianDigits(n) : n)

  const handleLogWorkout = () => {
    onClose?.()
    logPastWorkoutSheet({ iso: dayKey })
  }

  const handleOpenWorkout = (w) => {
    onClose?.()
    workoutDetailSheet(w)
  }

  const handleDayNote = () => {
    onClose?.()
    dayNoteSheet(dayKey)
  }

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex flex-col justify-end sm:justify-center items-center bg-black/65 backdrop-blur-md"
        onClick={onClose}
        role="dialog"
        aria-modal="true"
        aria-labelledby="activity-day-modal-title"
      >
        <motion.div
          initial={{ y: '100%', opacity: 0.6 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: '100%', opacity: 0 }}
          transition={{ type: 'spring', damping: 30, stiffness: 340 }}
          className="w-full sm:max-w-[440px] rounded-t-[28px] sm:rounded-[28px] border border-[var(--sep)] bg-[var(--surface-card)] px-5 pt-3 pb-7 shadow-2xl"
          style={{ paddingBottom: 'max(28px, env(safe-area-inset-bottom))' }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Drag Handle */}
          <div className="mx-auto mb-5 h-1 w-10 rounded-full bg-[var(--label-3)]/40" aria-hidden="true" />

          {/* Date Title */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <h3
                id="activity-day-modal-title"
                className="m-0 truncate text-[18px] font-extrabold text-[var(--label)]"
              >
                {dateTitle}
              </h3>
              {isToday && (
                <span className="shrink-0 rounded-full bg-[var(--acc-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--acc)]">
                  {t('Today')}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={t('Close')}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--surface-2)] text-[var(--label-2)] transition-colors hover:bg-[var(--surface-3)] hover:text-[var(--label)]"
            >
              <Icon name="x" size={16} />
            </button>
          </div>

          {/* Body */}
          {dayWorkouts.length > 0 ? (
            <div className="mt-3 space-y-3">
              <p className="m-0 text-xs font-medium text-[var(--label-2)]">
                {[
                  isFa ? `${num(dayWorkouts.length)} جلسه تمرین` : tn('{0} workout', '{0} workouts', dayWorkouts.length),
                  totals.min > 0 && fmtDur(totals.min * 60000),
                  totals.vol > 0 && fmtVol(totals.vol, S?.unit),
                ].filter(Boolean).join(' · ')}
              </p>

              <div className="space-y-2 max-h-[42vh] overflow-y-auto">
                {dayWorkouts.map((w, idx) => {
                  const wMin = Math.max(0, Math.round(workoutDuration(w) / 60000))
                  const wVol = volumeOf(w)
                  const exCount = Array.isArray(w?.entries) ? w.entries.length : 0
                  return (
                    <button
                      key={w.id || w.start || idx}
                      type="button"
                      onClick={() => handleOpenWorkout(w)}
                      className="flex w-full items-center justify-between gap-3 rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] px-4 py-3 text-start transition-colors hover:bg-[var(--surface-3)] active:scale-[0.99]"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--acc-soft)] text-[var(--acc)]">
                          <Icon name="dumbbell" size={17} />
                        </span>
                        <div className="min-w-0">
                          <div className="truncate text-sm font-bold text-[var(--label)]">
                            {w.name || (isFa ? 'تمرین آزاد' : t('Freestyle'))}
                          </div>
                          <div className="mt-0.5 text-[11.5px] text-[var(--label-2)]">
                            {[
                              exCount > 0 && (isFa ? `${num(exCount)} حرکت` : `${exCount} exercises`),
                              wMin > 0 && fmtDur(wMin * 60000),
                              wVol > 0 && fmtVol(wVol, S?.unit),
                            ].filter(Boolean).join(' · ')}
                          </div>
                        </div>
                      </div>
                      <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={16} className="shrink-0 text-[var(--label-3)]" />
                    </button>
                  )
                })}
              </div>

              <button
                type="button"
                onClick={handleLogWorkout}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-full border border-[var(--sep)] bg-[var(--surface-2)] py-3.5 px-5 text-sm font-semibold text-[var(--label)] transition-colors hover:bg-[var(--surface-3)] active:scale-[0.99]"
              >
                <Icon name="plus" size={16} />
                <span>{isFa ? 'ثبت تمرین دیگر' : 'Log another workout'}</span>
              </button>
            </div>
          ) : (
            <div className="mt-2">
              {isFrozen && (
                <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-[var(--acc)]">
                  <Icon name="snowflake" size={15} />
                  <span>{isFa ? 'پیوستگی تمرین در این روز با فریز حفظ شده است.' : 'A freeze protected your streak on this day.'}</span>
                </div>
              )}
              {note ? (
                <div className="mt-2 mb-4 flex items-center gap-2.5 rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] px-3.5 py-2.5 text-xs font-medium text-[var(--label)]">
                  <Icon name="memo" size={15} className="shrink-0 text-[var(--indigo)]" />
                  <span>{dayNoteLine(note, t)}</span>
                </div>
              ) : !isFrozen && (
                <p className="mt-1.5 mb-5 text-[13.5px] text-[var(--label-2)]">
                  {isFa ? 'روز استراحت، تمرینی ثبت نشده.' : 'Rest day, nothing logged.'}
                </p>
              )}

              <button
                type="button"
                onClick={handleLogWorkout}
                className="flex w-full items-center justify-center gap-2 rounded-full border border-[var(--sep)] bg-[var(--surface-2)] py-3.5 px-5 text-sm font-semibold text-[var(--label)] transition-colors hover:bg-[var(--surface-3)] active:scale-[0.99]"
              >
                <Icon name="plus" size={16} />
                <span>{isFa ? 'ثبت تمرین' : 'Log a workout'}</span>
              </button>

              {canAddNote && (
                <button
                  type="button"
                  onClick={handleDayNote}
                  className="mt-2.5 flex w-full items-center justify-center gap-1.5 py-2 text-xs font-medium text-[var(--label-2)] transition-colors hover:text-[var(--label)]"
                >
                  <Icon name="memo" size={13} />
                  <span>{note ? (isFa ? 'ویرایش یادداشت روزانه' : 'Edit day note') : (isFa ? 'افزودن یادداشت روزانه' : 'Add day note')}</span>
                </button>
              )}
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
