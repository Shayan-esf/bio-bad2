import { useState, useMemo, useEffect } from 'react'
import { t, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import {
  toPersianDigits,
  getPersianDate,
  PERSIAN_WEEKDAYS,
  formatPersianDateLong,
} from '@shared/lib/i18n/persian-date.js'
import {
  todayISO,
  isoOf,
  DAYS,
  MONTHS_LONG,
  fmtDate,
  effectiveWeekStart,
  weekDayOffset,
  getWeekdayLabels,
} from '@shared/lib/i18n/format.js'
import {
  dayNoteOf,
  getDayBiofeedbackTone,
} from '../../../workout/lib/day-notes.js'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'

export default function DailyNoteCalendarModal({
  isOpen,
  onClose,
  selectedIso,
  onSelectIso,
  S,
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const today = todayISO()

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
    const ws = effectiveWeekStart(S, getLang())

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
        const tone = getDayBiofeedbackTone(note)
        days.push({
          date: d,
          iso,
          dayNum: i + 1,
          note,
          tone,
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
      const tone = getDayBiofeedbackTone(note)
      days.push({
        date: d,
        iso,
        dayNum: i,
        note,
        tone,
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
  }, [viewDate, isFa, S, selectedIso, today])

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
    const now = new Date()
    setViewDate(now)
    onSelectIso(today)
    onClose()
  }

  const handleSelectDay = day => {
    if (day.isFuture) return
    onSelectIso(day.iso)
    onClose()
  }

  if (!isOpen) return null

  // Currently focused day info in calendar if selected
  const activeDay = monthData.days.find(d => d.isSelected)

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      {/* Backdrop tap to close */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* BioPad Modal Card */}
      <div className="relative w-full max-w-md bg-[var(--surface)] text-[var(--label)] border border-black/10 dark:border-white/10 rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden z-10 flex flex-col max-h-[90vh]">
        {/* Header with CardIcon */}
        <div className="p-4 border-b border-black/5 dark:border-white/5 flex items-center justify-between gap-3 bg-[var(--surface-2)]/60">
          <div className="flex items-center gap-2.5 min-w-0">
            <CardIcon name="calendar" tone="blue" size="md" />
            <div className="min-w-0">
              <h3 className="text-sm font-black text-[var(--label)] m-0 truncate">
                {isFa ? 'تقویم ماهانه و سوابق' : t('Monthly Calendar & Logs')}
              </h3>
              <p className="text-xs text-[var(--label-3)] m-0 mt-0.5 truncate font-medium">
                {isFa ? 'پایش بصری حس‌وحال و یادداشت‌های تمرینی' : t('Track mood, recovery and notes')}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-[var(--surface)] hover:bg-[var(--surface-3)] text-[var(--label-2)] hover:text-[var(--label)] border border-black/5 dark:border-white/5 flex items-center justify-center cursor-pointer active:scale-95 transition-all shrink-0"
            title={isFa ? 'بستن' : 'Close'}
          >
            <Icon name="xmark" style={{ fontSize: 14 }} />
          </button>
        </div>

        {/* Month Selector Bar */}
        <div className="px-4 py-2.5 border-b border-black/5 dark:border-white/5 flex items-center justify-between gap-2 bg-[var(--surface-2)]/30">
          <button
            type="button"
            onClick={handlePrevMonth}
            className="w-8 h-8 rounded-xl bg-[var(--surface)] hover:bg-[var(--surface-3)] border border-black/5 dark:border-white/5 flex items-center justify-center text-[var(--label-2)] hover:text-[var(--label)] cursor-pointer active:scale-95 transition-all shrink-0"
            title={isFa ? 'ماه قبل' : 'Previous Month'}
          >
            <Icon name={isFa ? 'chevronRight' : 'chevronLeft'} style={{ fontSize: 14 }} />
          </button>

          <span className="text-sm font-black text-[var(--label)] select-none">
            {monthData.title}
          </span>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleJumpToday}
              className="px-2.5 py-1 rounded-xl text-xs font-black bg-blue-500/10 hover:bg-blue-500/20 text-blue-700 dark:text-blue-300 border border-blue-500/20 cursor-pointer active:scale-95 transition-all"
            >
              {isFa ? 'امروز' : 'Today'}
            </button>

            <button
              type="button"
              onClick={handleNextMonth}
              className="w-8 h-8 rounded-xl bg-[var(--surface)] hover:bg-[var(--surface-3)] border border-black/5 dark:border-white/5 flex items-center justify-center text-[var(--label-2)] hover:text-[var(--label)] cursor-pointer active:scale-95 transition-all shrink-0"
              title={isFa ? 'ماه بعد' : 'Next Month'}
            >
              <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} style={{ fontSize: 14 }} />
            </button>
          </div>
        </div>

        {/* Calendar Body */}
        <div className="p-4 flex flex-col gap-3 overflow-y-auto">
          {/* Weekday headers */}
          <div className="grid grid-cols-7 gap-1 text-center">
            {monthData.weekdays.map((w, idx) => (
              <span
                key={idx}
                className="text-[11px] font-black text-[var(--label-3)] py-1 select-none"
                title={monthData.fullWeekdays[idx]}
              >
                {w}
              </span>
            ))}
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-1.5">
            {/* Blank offset placeholders */}
            {Array.from({ length: monthData.startOffset }).map((_, idx) => (
              <div key={`blank-${idx}`} className="h-10 sm:h-11 rounded-xl" />
            ))}

            {/* Month Day Cells */}
            {monthData.days.map(day => {
              const tone = day.tone

              return (
                <button
                  key={day.iso}
                  type="button"
                  disabled={day.isFuture}
                  onClick={() => handleSelectDay(day)}
                  className={`relative h-10 sm:h-11 rounded-xl border flex flex-col items-center justify-center transition-all select-none ${day.isFuture ? 'cursor-not-allowed opacity-40' : 'cursor-pointer active:scale-95'} ${
                    day.isSelected
                      ? 'bg-blue-600 text-white border-blue-600 shadow-sm shadow-blue-600/30 font-black'
                      : day.isToday
                      ? 'bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/40 ring-1 ring-blue-500/30 font-black'
                      : tone
                      ? `${tone.bg} ${tone.border} hover:bg-[var(--surface-2)]`
                      : 'bg-[var(--surface-2)]/60 hover:bg-[var(--surface-2)] text-[var(--label)] border-black/5 dark:border-white/5'
                  }`}
                >
                  <span
                    className={`text-xs tabular-nums ${
                      day.isSelected
                        ? 'font-black text-white'
                        : day.isToday
                        ? 'font-black text-blue-700 dark:text-blue-300'
                        : 'font-bold'
                    }`}
                  >
                    {isFa ? toPersianDigits(day.dayNum) : day.dayNum}
                  </span>

                  {/* Biofeedback Tone Dot Indicator with Glow */}
                  {tone && (
                    <span
                      className={`w-1.5 h-1.5 rounded-full mt-0.5 shrink-0 transition-all ${
                        day.isSelected ? 'bg-white' : tone.dot
                      }`}
                      style={{
                        boxShadow: day.isSelected ? 'none' : `0 0 6px ${tone.color}`,
                      }}
                    />
                  )}
                </button>
              )
            })}
          </div>

          {/* Active Date Biofeedback Quick Banner */}
          {activeDay && (
            <div className="p-3 rounded-2xl bg-[var(--surface-2)]/80 border border-black/5 dark:border-white/5 flex items-center justify-between gap-2.5">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-xs font-black text-[var(--label)] shrink-0">
                  {isFa ? formatPersianDateLong(activeDay.date) : fmtDate(activeDay.iso, true)}
                </span>
                {activeDay.tone && (
                  <span
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10.5px] font-black shrink-0"
                    style={{
                      background: `${activeDay.tone.color}20`,
                      color: activeDay.tone.color,
                    }}
                  >
                    <Icon name={activeDay.tone.icon} style={{ fontSize: 10 }} />
                    <span>{isFa ? activeDay.tone.label : activeDay.tone.enLabel}</span>
                  </span>
                )}
              </div>
              {activeDay.note?.text && (
                <span className="text-xs text-[var(--label-2)] truncate max-w-[160px] font-medium">
                  {activeDay.note.text}
                </span>
              )}
            </div>
          )}

          {/* Biofeedback Color Legend in BioPad Style */}
          <div className="pt-2 border-t border-black/5 dark:border-white/5 flex flex-col gap-2">
            <span className="text-[11px] font-black text-[var(--label-3)]">
              {isFa ? 'راهنمای رنگ‌بندی حس‌وحال روزها:' : 'Biofeedback Color Legend:'}
            </span>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              <div className="flex items-center gap-1.5 text-[11px] text-[var(--label-2)] font-semibold p-1 rounded-lg bg-[var(--surface-2)]/40 border border-black/5 dark:border-white/5">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-700 shrink-0" style={{ boxShadow: '0 0 6px #1d4ed8' }} />
                <span className="truncate">{isFa ? 'عالی و پرانرژی (۵)' : 'Peak (5)'}</span>
              </div>

              <div className="flex items-center gap-1.5 text-[11px] text-[var(--label-2)] font-semibold p-1 rounded-lg bg-[var(--surface-2)]/40 border border-black/5 dark:border-white/5">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-600 shrink-0" style={{ boxShadow: '0 0 6px #2563eb' }} />
                <span className="truncate">{isFa ? 'باانرژی (۴)' : 'High (4)'}</span>
              </div>

              <div className="flex items-center gap-1.5 text-[11px] text-[var(--label-2)] font-semibold p-1 rounded-lg bg-[var(--surface-2)]/40 border border-black/5 dark:border-white/5">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-500 shrink-0" style={{ boxShadow: '0 0 6px #3b82f6' }} />
                <span className="truncate">{isFa ? 'معمولی و متعادل (۳)' : 'Moderate (3)'}</span>
              </div>

              <div className="flex items-center gap-1.5 text-[11px] text-[var(--label-2)] font-semibold p-1 rounded-lg bg-[var(--surface-2)]/40 border border-black/5 dark:border-white/5">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-500 shrink-0" style={{ boxShadow: '0 0 6px #3b82f6' }} />
                <span className="truncate">{isFa ? 'خسته (۲)' : 'Tired (2)'}</span>
              </div>

              <div className="flex items-center gap-1.5 text-[11px] text-[var(--label-2)] font-semibold p-1 rounded-lg bg-[var(--surface-2)]/40 border border-black/5 dark:border-white/5">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-400 shrink-0" style={{ boxShadow: '0 0 6px #60a5fa' }} />
                <span className="truncate">{isFa ? 'فرسوده / آسیب (۱)' : 'Drained / Hurt (1)'}</span>
              </div>

              <div className="flex items-center gap-1.5 text-[11px] text-[var(--label-2)] font-semibold p-1 rounded-lg bg-[var(--surface-2)]/40 border border-black/5 dark:border-white/5">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-300 shrink-0" style={{ boxShadow: '0 0 6px #93c5fd' }} />
                <span className="truncate">{isFa ? 'استراحت / یادداشت' : 'Rest / Note'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
