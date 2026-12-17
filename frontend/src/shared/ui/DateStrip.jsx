import { useState, useMemo, useEffect } from 'react'
import { t, baseLang, getLang } from '../lib/i18n/i18n.js'
import {
  toPersianDigits,
  getPersianDate,
  PERSIAN_WEEKDAYS,
  formatPersianDateShort,
} from '../lib/i18n/persian-date.js'
import {
  todayISO,
  isoOf,
  DAYS,
  SATURDAY,
  weekStartOf,
  effectiveWeekStart,
  weekDayOffset,
  getWeekdayLabels,
  startOfWeek,
  fmtDate,
} from '../lib/i18n/format.js'
import {
  dayNoteOf,
  getDayBiofeedbackTone,
} from '@domains/workout/lib/day-notes.js'
import Icon from './Icon.jsx'
import CardIcon from './CardIcon.jsx'
import CalendarMonthModal from './CalendarMonthModal.jsx'

export const DATE_STRIP_TONES = {
  pink: {
    tone: 'pink',
    cardBorder: 'border-rose-500/20 dark:border-rose-500/30',
    activeBg: 'bg-rose-600',
    activeBorder: 'border-rose-600',
    activeShadow: 'shadow-rose-600/30',
    activeText: 'text-white',
    todayBg: 'bg-rose-500/10',
    todayText: 'text-rose-600 dark:text-rose-400',
    todayBorder: 'border-rose-500/40 ring-1 ring-rose-500/20',
    btnBg: 'bg-rose-600',
    btnGhost: 'bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 border-rose-500/20',
    dot: 'bg-rose-500',
  },
  rose: {
    tone: 'rose',
    cardBorder: 'border-rose-500/20 dark:border-rose-500/30',
    activeBg: 'bg-rose-600',
    activeBorder: 'border-rose-600',
    activeShadow: 'shadow-rose-600/30',
    activeText: 'text-white',
    todayBg: 'bg-rose-500/10',
    todayText: 'text-rose-600 dark:text-rose-400',
    todayBorder: 'border-rose-500/40 ring-1 ring-rose-500/20',
    btnBg: 'bg-rose-600',
    btnGhost: 'bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 border-rose-500/20',
    dot: 'bg-rose-500',
  },
  purple: {
    tone: 'purple',
    activeBg: 'bg-purple-600',
    activeBorder: 'border-purple-600',
    activeShadow: 'shadow-purple-600/30',
    activeText: 'text-white',
    todayBg: 'bg-purple-500/10',
    todayText: 'text-purple-600 dark:text-purple-400',
    todayBorder: 'border-purple-500/40 ring-1 ring-purple-500/20',
    btnBg: 'bg-purple-600',
    btnGhost: 'bg-purple-500/10 hover:bg-purple-500/20 text-purple-600 dark:text-purple-400 border-purple-500/20',
    dot: 'bg-purple-500',
  },
  blue: {
    tone: 'blue',
    activeBg: 'bg-blue-600',
    activeBorder: 'border-blue-600',
    activeShadow: 'shadow-blue-600/30',
    activeText: 'text-white',
    todayBg: 'bg-blue-500/10',
    todayText: 'text-blue-600 dark:text-blue-400',
    todayBorder: 'border-blue-500/40 ring-1 ring-blue-500/20',
    btnBg: 'bg-blue-600',
    btnGhost: 'bg-blue-500/10 hover:bg-blue-500/20 text-blue-600 dark:text-blue-400 border-blue-500/20',
    dot: 'bg-blue-500',
  },
  mint: {
    tone: 'mint',
    activeBg: 'bg-emerald-600',
    activeBorder: 'border-emerald-600',
    activeShadow: 'shadow-emerald-600/30',
    activeText: 'text-white',
    todayBg: 'bg-emerald-500/10',
    todayText: 'text-emerald-600 dark:text-emerald-400',
    todayBorder: 'border-emerald-500/40 ring-1 ring-emerald-500/20',
    btnBg: 'bg-emerald-600',
    btnGhost: 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
    dot: 'bg-emerald-500',
  },
  emerald: {
    tone: 'mint',
    activeBg: 'bg-emerald-600',
    activeBorder: 'border-emerald-600',
    activeShadow: 'shadow-emerald-600/30',
    activeText: 'text-white',
    todayBg: 'bg-emerald-500/10',
    todayText: 'text-emerald-600 dark:text-emerald-400',
    todayBorder: 'border-emerald-500/40 ring-1 ring-emerald-500/20',
    btnBg: 'bg-emerald-600',
    btnGhost: 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
    dot: 'bg-emerald-500',
  },
  amber: {
    tone: 'amber',
    activeBg: 'bg-amber-600',
    activeBorder: 'border-amber-600',
    activeShadow: 'shadow-amber-600/30',
    activeText: 'text-white',
    todayBg: 'bg-amber-500/10',
    todayText: 'text-amber-600 dark:text-amber-400',
    todayBorder: 'border-amber-500/40 ring-1 ring-amber-500/20',
    btnBg: 'bg-amber-600',
    btnGhost: 'bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 border-amber-500/20',
    dot: 'bg-amber-500',
  },
  coffee: {
    tone: 'coffee',
    cardBorder: 'border-[#A77450]/25 dark:border-[#A77450]/35',
    activeBg: 'bg-[#A77450]',
    activeBorder: 'border-[#A77450]',
    activeShadow: 'shadow-[#A77450]/30',
    activeText: 'text-white',
    todayBg: 'bg-[#A77450]/12',
    todayText: 'text-[#8A5A38] dark:text-[#DFB494]',
    todayBorder: 'border-[#A77450]/45 ring-1 ring-[#A77450]/20',
    btnBg: 'bg-[#A77450]',
    btnGhost: 'bg-[#A77450]/12 hover:bg-[#A77450]/20 text-[#8A5A38] dark:text-[#DFB494] border-[#A77450]/25',
    dot: 'bg-[#A77450]',
  },
  peach: {
    tone: 'peach',
    activeBg: 'bg-orange-600',
    activeBorder: 'border-orange-600',
    activeShadow: 'shadow-orange-600/30',
    activeText: 'text-white',
    todayBg: 'bg-orange-500/10',
    todayText: 'text-orange-600 dark:text-orange-400',
    todayBorder: 'border-orange-500/40 ring-1 ring-orange-500/20',
    btnBg: 'bg-orange-600',
    btnGhost: 'bg-orange-500/10 hover:bg-orange-500/20 text-orange-600 dark:text-orange-400 border-orange-500/20',
    dot: 'bg-orange-500',
  },
  cyan: {
    tone: 'cyan',
    activeBg: 'bg-cyan-600',
    activeBorder: 'border-cyan-600',
    activeShadow: 'shadow-cyan-600/30',
    activeText: 'text-white',
    todayBg: 'bg-cyan-500/10',
    todayText: 'text-cyan-600 dark:text-cyan-400',
    todayBorder: 'border-cyan-500/40 ring-1 ring-cyan-500/20',
    btnBg: 'bg-cyan-600',
    btnGhost: 'bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-600 dark:text-cyan-400 border-cyan-500/20',
    dot: 'bg-cyan-500',
  },
}

export default function DateStrip({
  selectedIso: propSelectedIso,
  selectedDate,
  onSelectIso: propOnSelectIso,
  onDateSelect,
  S,
  title,
  tone = 'purple',
  icon = 'calendar',
  className = '',
  renderDayIndicator,
  showBiofeedback = true,
  disableFutureDates = false,
  titleClassName = '',
  hideSubtitle = false,
}) {
  const selectedIso = propSelectedIso || selectedDate
  const onSelectIso = propOnSelectIso || onDateSelect || (() => {})
  const isFa = baseLang(getLang()) === 'fa'
  const today = todayISO()
  const effectiveIso = selectedIso || today

  const theme = DATE_STRIP_TONES[tone] || DATE_STRIP_TONES.purple

  // Full calendar modal state
  const [showCalendarModal, setShowCalendarModal] = useState(false)

  // Anchor date for the 7-day strip
  const [anchorDate, setAnchorDate] = useState(() => {
    return new Date(effectiveIso + 'T12:00:00')
  })

  // Synchronize anchor with selected date
  useEffect(() => {
    if (selectedIso) {
      setAnchorDate(new Date(selectedIso + 'T12:00:00'))
    }
  }, [selectedIso])

  // Week calculation respecting settings weekStart & language
  const weekData = useMemo(() => {
    const ws = isFa && S?.weekStart !== 0 ? SATURDAY : effectiveWeekStart(S, getLang())
    const offset = weekDayOffset(anchorDate.getDay(), ws)
    const weekStart = new Date(anchorDate)
    weekStart.setDate(anchorDate.getDate() - offset)

    const days = []
    for (let i = 0; i < 7; i++) {
      const d = new Date(weekStart)
      d.setDate(weekStart.getDate() + i)
      const iso = isoOf(d)
      const note = dayNoteOf(S, iso)
      const dayTone = showBiofeedback ? getDayBiofeedbackTone(note) : null

      const weekday = getWeekdayLabels(d, getLang())
      let dayNumber = ''
      if (isFa) {
        const p = getPersianDate(d)
        dayNumber = toPersianDigits(p.day)
      } else {
        dayNumber = String(d.getDate())
      }

      days.push({
        date: d,
        iso,
        dayNarrow: weekday.narrow,
        dayShort: weekday.short,
        dayLabel: weekday.full,
        dayFull: weekday.full,
        dayNumber,
        note,
        tone: dayTone,
        isToday: iso === today,
        isSelected: iso === effectiveIso,
        isFuture: iso > today,
      })
    }

    // Week range label
    let rangeLabel = ''
    if (days.length === 7) {
      if (isFa) {
        const startP = getPersianDate(days[0].date)
        const endP = getPersianDate(days[6].date)
        if (startP.month === endP.month) {
          rangeLabel = `${toPersianDigits(startP.day)} تا ${toPersianDigits(endP.day)} ${startP.monthName}`
        } else {
          rangeLabel = `${toPersianDigits(startP.day)} ${startP.monthName} تا ${toPersianDigits(endP.day)} ${endP.monthName}`
        }
      } else {
        rangeLabel = `${fmtDate(days[0].date, { month: 'short', day: 'numeric' })} - ${fmtDate(days[6].date, { month: 'short', day: 'numeric' })}`
      }
    }

    // Check if the current week contains today
    const containsToday = days.some(d => d.isToday)

    return { days, rangeLabel, containsToday }
  }, [anchorDate, isFa, S, effectiveIso, today, showBiofeedback])

  // Shift week backwards/forwards
  const handleShiftWeek = delta => {
    const next = new Date(anchorDate)
    next.setDate(anchorDate.getDate() + delta * 7)
    setAnchorDate(next)
  }

  const handleJumpToToday = () => {
    const now = new Date()
    setAnchorDate(now)
    onSelectIso(today)
  }

  return (
    <>
      <section className={`card ${theme.tone} ${theme.cardBorder || ''} p-4 rounded-2xl ${className}`} data-tone={theme.tone}>
        {/* Top Header Row */}
        <div className="flex items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <CardIcon name={icon} tone={theme.tone} size="md" />
            <div className="min-w-0">
              <h3 className={`${titleClassName || 'text-sm'} font-black text-[var(--label)] m-0 truncate`}>
                {title || (isFa ? 'تقویم و انتخاب روز' : t('Date Navigator'))}
              </h3>
              {!hideSubtitle && (
                <p className="text-xs text-[var(--label-3)] m-0 mt-0.5 truncate font-medium">
                  {weekData.rangeLabel}
                </p>
              )}
            </div>
          </div>

          {/* Quick Actions (Today / Month Calendar Modal) */}
          <div className="flex items-center gap-1.5 shrink-0">
            {!weekData.containsToday && (
              <button
                type="button"
                onClick={handleJumpToToday}
                className={`h-8 px-2.5 rounded-xl ${theme.btnGhost} border text-xs font-bold cursor-pointer transition-all active:scale-95`}
              >
                {isFa ? 'این هفته' : t('This Week')}
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowCalendarModal(true)}
              className={`h-8 px-2.5 rounded-xl ${theme.btnGhost} border text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all active:scale-95`}
              title={isFa ? 'تقویم ماهانه' : t('Monthly Calendar')}
            >
              <Icon name="calendar" style={{ fontSize: 13 }} />
              <span className="hidden sm:inline text-xs font-bold">
                {isFa ? 'تقویم ماهانه' : t('Calendar')}
              </span>
            </button>
          </div>
        </div>

        {/* 7-Day Week Strip Row with Prev / Next Steppers */}
        <div className="flex items-center gap-1 sm:gap-2">
          {/* Previous Week */}
          <button
            type="button"
            onClick={() => handleShiftWeek(-1)}
            className="w-7 h-14 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label)] flex items-center justify-center cursor-pointer transition-all active:scale-95 border border-black/5 dark:border-white/5 shrink-0"
            title={isFa ? 'هفته قبل' : t('Previous Week')}
          >
            <Icon name={isFa ? 'chevronRight' : 'chevronLeft'} style={{ fontSize: 12 }} />
          </button>

          {/* 7 Days Grid */}
          <div className="grid grid-cols-7 gap-1 sm:gap-1.5 flex-1 min-w-0">
            {weekData.days.map(day => {
              const isSelected = day.isSelected
              const toneObj = day.tone

              return (
                <button
                  key={day.iso}
                  type="button"
                  disabled={disableFutureDates && day.isFuture}
                  aria-pressed={isSelected}
                  onClick={() => !day.isFuture || !disableFutureDates ? onSelectIso(day.iso) : undefined}
                  className={`relative flex flex-col items-center justify-between p-1 sm:p-2 rounded-xl transition-all ${disableFutureDates && day.isFuture ? 'cursor-not-allowed opacity-45' : 'cursor-pointer active:scale-95'} select-none border ${
                    isSelected
                      ? `${theme.activeBg} ${theme.activeText} ${theme.activeBorder} ${theme.activeShadow} shadow-sm font-black`
                      : day.isToday
                      ? `bg-[var(--surface-2)] ${theme.todayBorder} ${theme.todayText} font-bold`
                      : toneObj
                      ? `${toneObj.bg} ${toneObj.border} hover:bg-[var(--surface-2)] text-[var(--label)]`
                      : 'bg-[var(--surface-2)]/60 hover:bg-[var(--surface-2)] text-[var(--label)] border-black/5 dark:border-white/5'
                  }`}
                  style={{ minHeight: '3.75rem' }}
                  title={day.dayFull}
                >
                  {/* Day Label (e.g. ش / شنبه) */}
                  <span
                    className={`truncate max-w-full leading-tight ${
                      isSelected
                        ? 'text-white'
                        : day.isToday
                        ? theme.todayText
                        : 'text-[var(--label-2)]'
                    }`}
                  >
                    <span className="sm:hidden text-[11px] font-black">{day.dayNarrow}</span>
                    <span className="hidden sm:inline text-[10px] sm:text-[11px] font-bold">{day.dayLabel}</span>
                  </span>

                  {/* Day Number (e.g. ۱۸ / ۱۹) */}
                  <span
                    className={`text-xs sm:text-sm font-black tabular-nums my-0.5 ${
                      isSelected
                        ? 'text-white'
                        : day.isToday
                        ? theme.todayText
                        : 'text-[var(--label)]'
                    }`}
                  >
                    {day.dayNumber}
                  </span>

                  {/* Indicator / Status dot */}
                  <div className="h-1.5 flex items-center justify-center">
                    {renderDayIndicator ? (
                      renderDayIndicator(day)
                    ) : toneObj ? (
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          isSelected ? 'bg-white' : toneObj.dot
                        }`}
                        style={{
                          boxShadow: isSelected ? 'none' : `0 0 6px ${toneObj.color}`,
                        }}
                      />
                    ) : day.isToday ? (
                      <span className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-white' : theme.dot}`} />
                    ) : (
                      <span className="w-1.5 h-1.5" />
                    )}
                  </div>
                </button>
              )
            })}
          </div>

          {/* Next Week */}
          <button
            type="button"
            onClick={() => handleShiftWeek(1)}
            className="w-7 h-14 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label)] flex items-center justify-center cursor-pointer transition-all active:scale-95 border border-black/5 dark:border-white/5 shrink-0"
            title={isFa ? 'هفته بعد' : t('Next Week')}
          >
            <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} style={{ fontSize: 12 }} />
          </button>
        </div>
      </section>

      {/* Full Monthly Calendar Modal */}
      <CalendarMonthModal
        isOpen={showCalendarModal}
        onClose={() => setShowCalendarModal(false)}
        selectedIso={effectiveIso}
        onSelectIso={onSelectIso}
        S={S}
        showBiofeedback={showBiofeedback}
        tone={theme.tone}
        icon={icon}
        title={title}
      />
    </>
  )
}
