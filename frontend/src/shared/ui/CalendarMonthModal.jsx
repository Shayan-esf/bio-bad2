import { useState, useMemo, useEffect } from 'react'
import { t, baseLang, getLang } from '../lib/i18n/i18n.js'
import {
  toPersianDigits,
  getPersianDate,
  PERSIAN_WEEKDAYS,
  formatPersianDateLong,
} from '../lib/i18n/persian-date.js'
import {
  todayISO,
  isoOf,
  DAYS,
  MONTHS_LONG,
  SATURDAY,
  effectiveWeekStart,
  weekDayOffset,
  getWeekdayLabels,
} from '../lib/i18n/format.js'
import {
  dayNoteOf,
  getDayBiofeedbackTone,
} from '@domains/workout/lib/day-notes.js'
import Icon from './Icon.jsx'
import CardIcon from './CardIcon.jsx'

export default function CalendarMonthModal({
  isOpen,
  onClose,
  selectedIso,
  onSelectIso,
  S,
  tone = 'purple',
  icon = 'calendar',
  title = '',
  showBiofeedback = true,
  disableFuture = false,
  forcePersian = false,
  dateOnly = false,
  minIso,
  maxIso,
}) {
  const isFa = forcePersian || baseLang(getLang()) === 'fa'
  const today = todayISO()
  const outsideBounds = iso => (minIso && iso < minIso) || (maxIso && iso > maxIso) || (disableFuture && iso > today)

  // Track the reference date for the visible month
  const [viewDate, setViewDate] = useState(() => {
    const base = selectedIso || today
    return new Date(base + 'T12:00:00')
  })

  // Synchronize when opened or selectedIso changes
  useEffect(() => {
    if (isOpen && selectedIso) {
      setViewDate(new Date(selectedIso + 'T12:00:00'))
    }
  }, [isOpen, selectedIso])

  // Persian vs Gregorian month calculations
  const monthData = useMemo(() => {
    const ws = isFa && S?.weekStart !== 0 ? SATURDAY : effectiveWeekStart(S, getLang())

    if (isFa) {
      const p = getPersianDate(viewDate)
      const d1 = new Date(viewDate)
      d1.setDate(d1.getDate() - (p.day - 1))

      let daysCount = 30
      if (p.month <= 6) {
        daysCount = 31
      } else if (p.month >= 7 && p.month <= 11) {
        daysCount = 30
      } else {
        // Esfand (month 12): check if leap
        const testD = new Date(d1)
        testD.setDate(testD.getDate() + 29)
        daysCount = getPersianDate(testD).month === 12 ? 30 : 29
      }

      // Start offset based on effective week start
      const startOffset = weekDayOffset(d1.getDay(), ws)

      const days = []
      for (let i = 0; i < daysCount; i++) {
        const d = new Date(d1)
        d.setDate(d1.getDate() + i)
        const iso = isoOf(d)
        const note = dayNoteOf(S, iso)
        const dayTone = showBiofeedback ? getDayBiofeedbackTone(note) : null
        days.push({
          date: d,
          iso,
          dayNum: i + 1,
          note,
          tone: dayTone,
          isToday: iso === today,
          isSelected: iso === selectedIso,
          isFuture: iso > today,
        })
      }

      const weekdays = []
      const fullWeekdays = []
      for (let i = 0; i < 7; i++) {
        const dayIdx = (ws + i) % 7
        const labels = getWeekdayLabels(dayIdx, 'fa')
        weekdays.push(labels.narrow)
        fullWeekdays.push(labels.full)
      }

      return {
        title: `${p.monthName} ${toPersianDigits(p.year)}`,
        d1,
        startOffset,
        days,
        weekdays,
        fullWeekdays,
      }
    }

    // Gregorian calculation
    const y = viewDate.getFullYear()
    const m = viewDate.getMonth()
    const d1 = new Date(y, m, 1, 12, 0, 0)
    const daysCount = new Date(y, m + 1, 0).getDate()
    const startOffset = weekDayOffset(d1.getDay(), ws)

    const days = []
    for (let i = 1; i <= daysCount; i++) {
      const d = new Date(y, m, i, 12, 0, 0)
      const iso = isoOf(d)
      const note = dayNoteOf(S, iso)
      const dayTone = showBiofeedback ? getDayBiofeedbackTone(note) : null
      days.push({
        date: d,
        iso,
        dayNum: i,
        note,
        tone: dayTone,
        isToday: iso === today,
        isSelected: iso === selectedIso,
        isFuture: iso > today,
      })
    }

    const weekdays = []
    const fullWeekdays = []
    for (let i = 0; i < 7; i++) {
      const dayIdx = (ws + i) % 7
      const labels = getWeekdayLabels(dayIdx, getLang())
      weekdays.push(labels.narrow)
      fullWeekdays.push(labels.full)
    }

    return {
      title: `${t(MONTHS_LONG[m])} ${y}`,
      d1,
      startOffset,
      days,
      weekdays,
      fullWeekdays,
    }
  }, [viewDate, isFa, S, selectedIso, today, showBiofeedback])

  // Navigation handlers (< for previous month, > for next month)
  const handlePrevMonth = () => {
    if (isFa) {
      const prev = new Date(monthData.d1)
      prev.setDate(prev.getDate() - 15)
      setViewDate(prev)
    } else {
      const prev = new Date(viewDate)
      prev.setMonth(prev.getMonth() - 1)
      setViewDate(prev)
    }
  }

  const handleNextMonth = () => {
    if (isFa) {
      const next = new Date(monthData.d1)
      next.setDate(next.getDate() + 35)
      setViewDate(next)
    } else {
      const next = new Date(viewDate)
      next.setMonth(next.getMonth() + 1)
      setViewDate(next)
    }
  }

  const handleJumpToday = () => {
    if (outsideBounds(today)) return
    const now = new Date()
    setViewDate(now)
    onSelectIso(today)
    onClose()
  }

  const handleSelectDay = day => {
    if (outsideBounds(day.iso)) return
    onSelectIso(day.iso)
    onClose()
  }

  if (!isOpen) return null

  // Currently focused day info in calendar if selected
  const activeDay = monthData.days.find(d => d.isSelected)

  // Tone styling config
  const toneBgClass = tone === 'blue'
    ? 'bg-blue-600'
    : tone === 'amber'
    ? 'bg-amber-600'
    : tone === 'mint' || tone === 'emerald'
    ? 'bg-emerald-600'
    : tone === 'peach'
    ? 'bg-orange-600'
    : tone === 'cyan'
    ? 'bg-cyan-600'
    : tone === 'rose' || tone === 'pink'
    ? 'bg-rose-600'
    : 'bg-purple-600'

  const toneTextClass = tone === 'blue'
    ? 'text-blue-600 dark:text-blue-400'
    : tone === 'amber'
    ? 'text-amber-600 dark:text-amber-400'
    : tone === 'mint' || tone === 'emerald'
    ? 'text-emerald-600 dark:text-emerald-400'
    : tone === 'peach'
    ? 'text-orange-600 dark:text-orange-400'
    : tone === 'cyan'
    ? 'text-cyan-600 dark:text-cyan-400'
    : tone === 'rose' || tone === 'pink'
    ? 'text-rose-600 dark:text-rose-400'
    : 'text-purple-600 dark:text-purple-400'

  return (
    <div dir={isFa ? 'rtl' : 'ltr'} className={`fixed inset-0 ${dateOnly ? 'z-[10010]' : 'z-50'} flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200`}>
      {/* Backdrop tap to close */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* BioPad Modal Card */}
      <div role="dialog" aria-modal="true" aria-label={title || undefined} className="relative z-10 flex max-h-[88dvh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl border border-black/10 bg-[var(--surface)] text-[var(--label)] shadow-2xl dark:border-white/10 sm:max-h-[90vh] sm:rounded-3xl">
        {/* Mobile Sheet Handle */}
        <div className="flex justify-center pt-2 pb-1 bg-[var(--surface-2)]/60 sm:hidden" aria-hidden="true">
          <span className="h-1 w-10 rounded-full bg-[var(--label-3)]/40" />
        </div>

        {/* Header with CardIcon */}
        <div className="px-3.5 py-3 sm:p-4 border-b border-black/5 dark:border-white/5 flex items-center justify-between gap-2.5 bg-[var(--surface-2)]/60">
          <div className="flex items-center gap-2.5 min-w-0">
            <CardIcon name={icon} tone={tone} size="md" />
            <div className="min-w-0">
              <h3 className="text-sm font-black text-[var(--label)] m-0 truncate">
                {title || (isFa ? 'تقویم ماهانه و سوابق' : t('Monthly Calendar & Logs'))}
              </h3>
              {!dateOnly && <p className="text-xs text-[var(--label-3)] m-0 mt-0.5 truncate font-medium">
                {isFa ? 'انتخاب و مشاهده سوابق روزانه' : t('Select date & inspect logs')}
              </p>}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={isFa ? 'بستن' : 'Close'}
            className="min-h-10 min-w-10 shrink-0 rounded-full bg-[var(--surface-3)] hover:bg-[var(--surface)] text-[var(--label-2)] hover:text-[var(--label)] flex items-center justify-center cursor-pointer transition-colors"
          >
            <Icon name="xmark" style={{ fontSize: 14 }} />
          </button>
        </div>

        {/* Month Navigation Row */}
        <div className="px-3 sm:px-4 py-2.5 sm:py-3 flex items-center justify-between gap-2 border-b border-black/5 dark:border-white/5 bg-[var(--surface)]">
          <button
            type="button"
            onClick={handlePrevMonth}
            className="min-h-9 px-2 sm:px-2.5 shrink-0 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label)] border border-black/5 dark:border-white/5 flex items-center gap-1 cursor-pointer text-xs font-bold transition-all active:scale-95"
            title={isFa ? 'ماه قبل' : 'Previous Month'}
          >
            <Icon name={isFa ? 'chevronRight' : 'chevronLeft'} style={{ fontSize: 12 }} />
            <span className="text-[11px] font-bold">{isFa ? 'ماه قبل' : 'Prev'}</span>
          </button>

          <div className="flex min-w-0 items-center justify-center gap-1.5 sm:gap-2">
            <span className="truncate text-xs sm:text-sm font-black text-[var(--label)] tracking-tight">
              {monthData.title}
            </span>
            <button
              type="button"
              onClick={handleJumpToday}
              disabled={outsideBounds(today)}
              className={`shrink-0 px-2 py-1 rounded-lg text-[10px] font-black ${toneBgClass} text-white cursor-pointer active:scale-95 transition-all shadow-2xs`}
            >
              {isFa ? 'امروز' : 'Today'}
            </button>
          </div>

          <button
            type="button"
            onClick={handleNextMonth}
            className="min-h-9 px-2 sm:px-2.5 shrink-0 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label)] border border-black/5 dark:border-white/5 flex items-center gap-1 cursor-pointer text-xs font-bold transition-all active:scale-95"
            title={isFa ? 'ماه بعد' : 'Next Month'}
          >
            <span className="text-[11px] font-bold">{isFa ? 'ماه بعد' : 'Next'}</span>
            <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} style={{ fontSize: 12 }} />
          </button>
        </div>

        {/* Calendar Body: Weekdays Header + Month Grid */}
        <div className="p-3 sm:p-4 pb-[max(1rem,env(safe-area-inset-bottom))] overflow-y-auto overscroll-contain flex-1">
          {/* Weekday columns */}
          <div className="grid grid-cols-7 gap-1 sm:gap-1.5 mb-1.5 sm:mb-2 text-center">
            {monthData.weekdays.map((wd, idx) => (
              <span
                key={idx}
                className="text-[11px] font-bold text-[var(--label-3)] select-none py-1"
                title={monthData.fullWeekdays?.[idx] || wd}
              >
                {wd}
              </span>
            ))}
          </div>

          {/* Month day tiles */}
          <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
            {/* Start offset spacer tiles */}
            {Array.from({ length: monthData.startOffset }).map((_, idx) => (
              <div key={`offset-${idx}`} className="h-10 opacity-0 pointer-events-none" />
            ))}

            {/* Actual Month Days */}
            {monthData.days.map(day => {
              const isSelected = day.isSelected
              const toneObj = day.tone

              return (
                <button
                  key={day.iso}
                  type="button"
                  disabled={outsideBounds(day.iso)}
                  onClick={() => handleSelectDay(day)}
                  className={`relative h-11 rounded-xl flex flex-col items-center justify-between p-1 border transition-all select-none ${
                    disableFuture && day.isFuture
                      ? 'opacity-25 cursor-not-allowed border-black/5 dark:border-white/5'
                      : 'cursor-pointer active:scale-95'
                  } ${
                    isSelected
                      ? `${toneBgClass} text-white border-transparent shadow-sm`
                      : day.isToday
                      ? `bg-[var(--surface-2)] ${toneTextClass} border-current font-black`
                      : toneObj
                      ? `${toneObj.bg} ${toneObj.border} hover:bg-[var(--surface-2)]`
                      : 'bg-[var(--surface-2)]/40 hover:bg-[var(--surface-2)] text-[var(--label)] border-black/5 dark:border-white/5'
                  }`}
                >
                  <span
                    className={`text-xs font-black tabular-nums ${
                      isSelected
                        ? 'text-white'
                        : day.isToday
                        ? toneTextClass
                        : 'text-[var(--label)]'
                    }`}
                  >
                    {isFa ? toPersianDigits(day.dayNum) : day.dayNum}
                  </span>

                  {/* Indicator Dot */}
                  <div className="h-1.5 flex items-center justify-center">
                    {toneObj ? (
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          isSelected ? 'bg-white' : toneObj.dot
                        }`}
                        style={{
                          boxShadow: isSelected ? 'none' : `0 0 5px ${toneObj.color}`,
                        }}
                      />
                    ) : day.isToday ? (
                      <span className={`w-1 h-1 rounded-full ${isSelected ? 'bg-white' : 'bg-current'}`} />
                    ) : (
                      <span className="w-1.5 h-1.5" />
                    )}
                  </div>
                </button>
              )
            })}
          </div>

          {/* Selected Day Info Card at Bottom of Calendar */}
          {activeDay && (
            <div className="mt-4 p-3 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="text-[11px] font-bold text-[var(--label-3)] block">
                  {isFa ? 'روز انتخاب‌شده:' : 'Selected date:'}
                </span>
                <span className="text-xs font-black text-[var(--label)] mt-0.5 block truncate">
                  {isFa ? formatPersianDateLong(activeDay.date) : activeDay.iso}
                </span>
              </div>

              <button
                type="button"
                onClick={onClose}
                className={`px-3.5 py-1.5 rounded-xl ${toneBgClass} text-white text-xs font-black cursor-pointer shadow-2xs active:scale-95 transition-all`}
              >
                {isFa ? 'تأیید' : 'Confirm'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
