import { useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { baseLang, getLang, t } from '@shared/lib/i18n/i18n.js'
import { fmtDate, fmtDur, fmtVol, todayISO } from '@shared/lib/i18n/format.js'
import { formatPersianDateLong, toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { workoutDay, workoutDuration, workoutVolume } from '@domains/workout/lib/history/history.js'
import { dayNoteOf, dayNoteLine, canNoteDay } from '@domains/workout/lib/day-notes.js'
import { compactHeroTitle } from '@domains/today/features/workout-hero/lib/hero-title.js'
import { logPastWorkoutSheet, workoutDetailSheet, dayNoteSheet } from '@app/sheets.jsx'
import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'

const volumeOf = (w) => {
  if (Array.isArray(w?.entries)) return Math.max(0, Number(workoutVolume(w)) || 0)
  const volume = Number(w?.vol)
  return Number.isFinite(volume) ? Math.max(0, volume) : 0
}

const setsOf = (w) => {
  if (!Array.isArray(w?.entries)) return 0
  return w.entries.reduce((sum, e) => sum + (Array.isArray(e?.sets) ? e.sets.length : 0), 0)
}

function formatCompactDuration(min, isFa) {
  const num = (v) => (isFa ? toPersianDigits(v) : String(v))
  if (!min || min <= 0) return { value: '–', label: isFa ? 'مدت زمان' : 'Duration' }
  if (min < 60) {
    return { value: num(min), label: isFa ? 'دقیقه' : 'Minutes' }
  }
  const h = Math.floor(min / 60)
  const m = min % 60
  return {
    value: `${num(h)}:${num(String(m).padStart(2, '0'))}`,
    label: isFa ? 'ساعت تمرین' : 'Hours',
  }
}

function ActivityDayIcon({ name, size, className = '' }) {
  return (
    <img
      src={`${import.meta.env.BASE_URL}img/activity-day/${name}.webp`}
      alt=""
      width={size}
      height={size}
      decoding="async"
      className={`block shrink-0 object-contain ${className}`}
    />
  )
}

function DayStatTile({ icon, label, value, tone = 'neutral' }) {
  const toneClasses = {
    mint: 'bg-emerald-500/[0.07] border-emerald-500/15',
    blue: 'bg-sky-500/[0.07] border-sky-500/15',
    amber: 'bg-amber-500/[0.07] border-amber-500/15',
    neutral: 'bg-[var(--surface-2)] border-[var(--sep)]',
  }
  return (
    <div className={`flex flex-col items-center justify-center gap-1 rounded-2xl border px-2 py-2.5 text-center ${toneClasses[tone] || toneClasses.neutral}`}>
      <ActivityDayIcon name={icon} size={28} />
      <div className="truncate text-[13px] font-black leading-tight text-[var(--label)] max-w-full">
        {value}
      </div>
      <div className="text-[10px] font-semibold text-[var(--label-3)] leading-none">
        {label}
      </div>
    </div>
  )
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
    let sets = 0
    for (const w of dayWorkouts) {
      min += Math.max(0, Math.round(workoutDuration(w) / 60000))
      vol += volumeOf(w)
      sets += setsOf(w)
    }
    return { min, vol, sets }
  }, [dayWorkouts])

  const show = Boolean(isOpen && dayKey)
  const isToday = dayKey === todayISO()
  const hasWorkouts = dayWorkouts.length > 0
  const dateTitle = dayKey ? (isFa ? formatPersianDateLong(dayKey) : fmtDate(dayKey, true, true)) : ''
  const canAddNote = dayKey ? (canNoteDay(dayKey) && !hasWorkouts) : false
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

  const headerIcon = hasWorkouts ? 'calendar' : isFrozen ? 'freeze' : note ? 'note' : 'rest'
  const isSingleWorkout = dayWorkouts.length === 1
  const durTile = formatCompactDuration(totals.min, isFa)

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="activity-day-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex flex-col justify-end sm:justify-center items-center bg-black/55 backdrop-blur-md p-0 sm:p-4"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="activity-day-modal-title"
        >
          <motion.div
            key="activity-day-sheet"
            initial={{ y: '100%', opacity: 0.8 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0 }}
            transition={{ type: 'spring', damping: 32, stiffness: 360 }}
            className="w-full sm:max-w-[440px] rounded-t-[28px] sm:rounded-[28px] border border-[var(--sep)] bg-[var(--surface-card)] px-5 pt-2.5 pb-7 shadow-2xl overflow-hidden"
            style={{ paddingBottom: 'max(28px, env(safe-area-inset-bottom))' }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drag Handle */}
            <div className="mx-auto mb-4 h-1.5 w-11 rounded-full bg-[var(--label-3)]/35" aria-hidden="true" />

            {/* Header with Illustrated Icon Badge */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-sky-500/10">
                  <ActivityDayIcon name={headerIcon} size={40} />
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 min-w-0">
                    <h3
                      id="activity-day-modal-title"
                      className="m-0 truncate text-[17px] font-black text-[var(--label)] tracking-tight"
                    >
                      {dateTitle}
                    </h3>
                    {isToday && (
                      <span className="shrink-0 rounded-full bg-[var(--acc-soft)] px-2 py-0.5 text-[10px] font-bold text-[var(--acc)]">
                        {t('Today')}
                      </span>
                    )}
                  </div>
                  <p className="m-0 mt-0.5 text-[11.5px] font-medium text-[var(--label-3)]">
                    {hasWorkouts
                      ? (isFa
                        ? `${num(dayWorkouts.length)} جلسه ثبت‌شده`
                        : `${dayWorkouts.length} logged ${dayWorkouts.length === 1 ? 'session' : 'sessions'}`)
                      : (isFrozen
                        ? t('Streak freeze active')
                        : (note ? (isFa ? 'یادداشت روزانه ثبت شده' : 'Day note saved') : t('Rest day')))}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label={t('Close')}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-[var(--label-2)] transition-all hover:bg-[var(--surface-3)] hover:text-[var(--label)] active:scale-95 cursor-pointer"
              >
                <Icon name="xmark" size={16} />
              </button>
            </div>

            {/* Body */}
            {hasWorkouts ? (
              <div className="mt-4 flex flex-col gap-3.5">
                {/* Summary KPI Tiles */}
                <div className="grid grid-cols-3 gap-2">
                  <DayStatTile
                    icon="duration"
                    tone="blue"
                    label={durTile.label}
                    value={durTile.value}
                  />
                  <DayStatTile
                    icon="volume"
                    tone="amber"
                    label={isFa ? `حجم (${S?.unit || 'kg'})` : `Volume (${S?.unit || 'kg'})`}
                    value={totals.vol > 0 ? num(Math.round(totals.vol).toLocaleString(isFa ? 'fa-IR' : 'en-US')) : '–'}
                  />
                  <DayStatTile
                    icon="sets"
                    tone="mint"
                    label={isFa ? (totals.sets > 0 ? 'مجموع ست‌ها' : 'جلسات') : (totals.sets > 0 ? 'Total sets' : 'Sessions')}
                    value={num(totals.sets > 0 ? totals.sets : dayWorkouts.length)}
                  />
                </div>

                {/* Workout Sessions List */}
                <div className="flex flex-col gap-2 max-h-[42vh] overflow-y-auto pe-0.5">
                  {dayWorkouts.map((w, idx) => {
                    const wMin = Math.max(0, Math.round(workoutDuration(w) / 60000))
                    const wVol = volumeOf(w)
                    const exCount = Array.isArray(w?.entries) ? w.entries.length : 0
                    const { title: shortTitle, prefix } = compactHeroTitle(w.name, isFa)
                    const displayTitle = shortTitle || w.name || t('Freestyle')
                    return (
                      <button
                        key={w.id || w.start || idx}
                        type="button"
                        onClick={() => handleOpenWorkout(w)}
                        className="group flex w-full items-center justify-between gap-3 rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] px-3.5 py-3 text-start transition-all hover:border-emerald-500/35 hover:bg-[var(--surface-3)] active:scale-[0.985] cursor-pointer"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--surface-card)] border border-[var(--sep)] shadow-2xs">
                            <ActivityDayIcon name="session" size={34} />
                          </span>
                          <div className="min-w-0">
                            <div className="truncate text-[13.5px] font-extrabold text-[var(--label)]">
                              {displayTitle}
                            </div>
                            <div className="mt-1 flex items-center gap-2.5 flex-wrap text-[11px] font-medium text-[var(--label-2)]">
                              {prefix && (
                                <span className="inline-flex items-center gap-1">
                                  <Icon name="calendar" size={12} className="text-[var(--label-3)] shrink-0" />
                                  {prefix}
                                </span>
                              )}
                              {exCount > 0 && (
                                <span className="inline-flex items-center gap-1">
                                  <IllustratedIcon name="list" className="h-3.5 w-3.5 opacity-80" />
                                  {isFa ? `${num(exCount)} حرکت` : `${exCount} ex`}
                                </span>
                              )}
                              {!isSingleWorkout && wMin > 0 && (
                                <span className="inline-flex items-center gap-1">
                                  <ActivityDayIcon name="duration" size={15} />
                                  {fmtDur(wMin * 60000)}
                                </span>
                              )}
                              {!isSingleWorkout && wVol > 0 && (
                                <span className="inline-flex items-center gap-1">
                                  <ActivityDayIcon name="volume" size={15} />
                                  {fmtVol(wVol, S?.unit)}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--surface-card)]/70 text-[var(--label-3)] transition-transform group-hover:translate-x-[-2px] rtl:group-hover:translate-x-[-2px] ltr:group-hover:translate-x-[2px]">
                          <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={15} />
                        </span>
                      </button>
                    )
                  })}
                </div>

                {/* Primary Action */}
                <button
                  type="button"
                  onClick={handleLogWorkout}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--acc)] py-3.5 px-5 text-[13.5px] font-extrabold text-white shadow-sm transition-all hover:opacity-95 active:scale-[0.985] border-0 cursor-pointer"
                >
                  <Icon name="plus" size={16} />
                  <span>{t('Log another workout')}</span>
                </button>
              </div>
            ) : (
              <div className="mt-4 flex flex-col gap-3">
                {isFrozen && (
                  <div className="flex items-center gap-2.5 rounded-2xl border border-cyan-500/20 bg-cyan-500/[0.08] px-3.5 py-3 text-xs font-bold text-cyan-700 dark:text-cyan-300">
                    <ActivityDayIcon name="freeze" size={24} />
                    <span>{t('A freeze protected your streak on this day.')}</span>
                  </div>
                )}

                {note ? (
                  <div className="flex items-start gap-2.5 rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] px-3.5 py-3 text-xs font-medium text-[var(--label)] leading-relaxed">
                    <ActivityDayIcon name="note" size={24} className="mt-0.5" />
                    <span className="min-w-0 flex-1">{dayNoteLine(note, t)}</span>
                  </div>
                ) : !isFrozen && (
                  <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-[var(--sep)] bg-[var(--surface-2)]/60 px-4 py-5 text-center">
                    <ActivityDayIcon name="rest" size={38} />
                    <p className="m-0 text-[13px] font-bold text-[var(--label-2)]">
                      {t('Rest day, nothing logged.')}
                    </p>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleLogWorkout}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--acc)] py-3.5 px-5 text-[13.5px] font-extrabold text-white shadow-sm transition-all hover:opacity-95 active:scale-[0.985] border-0 cursor-pointer"
                >
                  <Icon name="plus" size={16} />
                  <span>{t('Log a workout')}</span>
                </button>

                {canAddNote && (
                  <button
                    type="button"
                    onClick={handleDayNote}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] py-2.5 px-4 text-xs font-bold text-[var(--label-2)] transition-all hover:bg-[var(--surface-3)] hover:text-[var(--label)] active:scale-[0.985] cursor-pointer"
                  >
                    <ActivityDayIcon name="note" size={19} />
                    <span>{note ? t('Edit day note') : t('Add day note')}</span>
                  </button>
                )}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
