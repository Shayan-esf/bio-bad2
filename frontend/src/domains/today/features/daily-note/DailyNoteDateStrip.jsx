import { useState, useMemo, useEffect } from 'react'
import { t, baseLang, getLang } from '../../../../lib/i18n/i18n.js'
import {
  toPersianDigits,
  getPersianDate,
  PERSIAN_WEEKDAYS,
  formatPersianDateShort,
} from '../../../../lib/i18n/persian-date.js'
import {
  todayISO,
  isoOf,
  DAYS,
  SATURDAY,
  weekStartOf,
  startOfWeek,
  fmtDate,
} from '../../../../lib/i18n/format.js'
import {
  dayNoteOf,
  getDayBiofeedbackTone,
} from '../../../../lib/workout/day-notes.js'
import Icon from '../../../../components/ui/Icon.jsx'
import CardIcon from '../../../../components/ui/CardIcon.jsx'
import DailyNoteCalendarModal from './DailyNoteCalendarModal.jsx'

export default function DailyNoteDateStrip({ S, selectedIso, onSelectIso }) {
  const isFa = baseLang(getLang()) === 'fa'
  const today = todayISO()
  const ws = isFa ? SATURDAY : weekStartOf(S)

  // Track currently active week anchor date
  const [weekAnchorIso, setWeekAnchorIso] = useState(selectedIso || today)
  const [isCalendarOpen, setIsCalendarOpen] = useState(false)

  // Sync week view if selected date is outside current week view
  useEffect(() => {
    if (selectedIso) {
      setWeekAnchorIso(selectedIso)
    }
  }, [selectedIso])

  // Compute 7 days of the selected week (Saturday to Friday in Persian)
  const weekDays = useMemo(() => {
    const list = []
    const start = startOfWeek(weekAnchorIso, ws)

    for (let i = 0; i < 7; i++) {
      const d = new Date(start)
      d.setDate(start.getDate() + i)
      const iso = isoOf(d)
      const note = dayNoteOf(S, iso)
      const tone = getDayBiofeedbackTone(note)
      const isToday = iso === today
      const isSelected = iso === selectedIso
      const isFuture = iso > today

      // Day name label
      let dayName = ''
      if (isFa) {
        dayName = PERSIAN_WEEKDAYS[d.getDay()] || ''
      } else {
        dayName = t(DAYS[d.getDay()])
      }

      // Day number
      const dayNum = isFa ? getPersianDate(d).day : d.getDate()

      list.push({
        iso,
        date: d,
        dayName,
        dayNum,
        isToday,
        isSelected,
        isFuture,
        note,
        tone,
      })
    }
    return list
  }, [weekAnchorIso, selectedIso, S, ws, isFa, today])

  // Week range summary label
  const weekRangeLabel = useMemo(() => {
    if (weekDays.length === 0) return ''
    const first = weekDays[0]
    const last = weekDays[6]
    if (isFa) {
      return `${formatPersianDateShort(first.date)} تا ${formatPersianDateShort(last.date)}`
    }
    return `${fmtDate(first.iso, false)} – ${fmtDate(last.iso, false)}`
  }, [weekDays, isFa])

  // Check if viewing current week
  const isCurrentWeek = useMemo(() => {
    const currentWeekStartIso = isoOf(startOfWeek(today, ws))
    const viewingWeekStartIso = isoOf(startOfWeek(weekAnchorIso, ws))
    return currentWeekStartIso === viewingWeekStartIso
  }, [today, weekAnchorIso, ws])

  // Navigate between weeks (< goes to previous week, > goes to next week)
  const handlePrevWeek = () => {
    const d = new Date(weekAnchorIso + 'T12:00:00')
    d.setDate(d.getDate() - 7)
    setWeekAnchorIso(isoOf(d))
  }

  const handleNextWeek = () => {
    const d = new Date(weekAnchorIso + 'T12:00:00')
    d.setDate(d.getDate() + 7)
    setWeekAnchorIso(isoOf(d))
  }

  const handleJumpCurrentWeek = () => {
    setWeekAnchorIso(today)
    onSelectIso(today)
  }

  return (
    <section className="card p-4 rounded-2xl bg-[var(--surface)] border border-black/5 dark:border-white/5 shadow-xs flex flex-col gap-3.5 transition-all mb-4">
      {/* 1. Header with BioPad CardIcon & Navigation Controls */}
      <div className="flex items-center justify-between gap-2.5 flex-wrap">
        <div className="flex items-center gap-2.5 min-w-0">
          <CardIcon name="calendar" tone="purple" size="md" />
          <div className="min-w-0">
            <h3 className="text-sm font-black text-[var(--label)] m-0 truncate">
              {isFa ? 'تقویم و انتخاب روز' : t('Date Navigator')}
            </h3>
            <p className="text-xs text-[var(--label-3)] m-0 mt-0.5 truncate font-medium">
              {weekRangeLabel}
            </p>
          </div>
        </div>

        {/* Navigation Toolbar: [<] [This Week] [>] and [Month Calendar] */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Week switcher group */}
          <div className="flex items-center gap-1 bg-[var(--surface-2)] p-1 rounded-xl border border-black/5 dark:border-white/5">
            <button
              type="button"
              onClick={handlePrevWeek}
              className="w-7 h-7 rounded-lg bg-[var(--surface)] hover:bg-[var(--surface-3)] text-[var(--label-2)] hover:text-[var(--label)] border border-black/5 dark:border-white/5 flex items-center justify-center cursor-pointer active:scale-95 transition-all"
              title={isFa ? 'هفته قبل' : 'Previous Week'}
            >
              <Icon name="chevronLeft" style={{ fontSize: 13 }} />
            </button>

            {!isCurrentWeek ? (
              <button
                type="button"
                onClick={handleJumpCurrentWeek}
                className="px-2 py-0.5 rounded-lg text-[10.5px] font-black bg-purple-600 text-white cursor-pointer active:scale-95 transition-all shadow-2xs"
              >
                {isFa ? 'امروز' : 'Today'}
              </button>
            ) : (
              <span className="text-[11px] font-bold text-[var(--label-3)] px-1.5 select-none">
                {isFa ? 'این هفته' : 'This Week'}
              </span>
            )}

            <button
              type="button"
              onClick={handleNextWeek}
              className="w-7 h-7 rounded-lg bg-[var(--surface)] hover:bg-[var(--surface-3)] text-[var(--label-2)] hover:text-[var(--label)] border border-black/5 dark:border-white/5 flex items-center justify-center cursor-pointer active:scale-95 transition-all"
              title={isFa ? 'هفته بعد' : 'Next Week'}
            >
              <Icon name="chevronRight" style={{ fontSize: 13 }} />
            </button>
          </div>

          {/* Month Calendar Trigger Button */}
          <button
            type="button"
            onClick={() => setIsCalendarOpen(true)}
            className="h-9 px-3 rounded-xl bg-purple-500/10 hover:bg-purple-500/20 text-purple-600 dark:text-purple-400 border border-purple-500/20 flex items-center gap-1.5 cursor-pointer active:scale-95 transition-all select-none font-bold text-xs shadow-2xs"
            title={isFa ? 'مشاهده و انتخاب از تقویم ماهانه' : 'Open Month Calendar'}
          >
            <Icon name="calendar" style={{ fontSize: 13 }} />
            <span>{isFa ? 'تقویم ماهانه' : 'Calendar'}</span>
          </button>
        </div>
      </div>

      {/* 2. Full 7-Day Current Week Grid */}
      <div className="grid grid-cols-7 gap-1.5 pt-1">
        {weekDays.map(item => {
          const isSelected = item.isSelected
          const tone = item.tone

          return (
            <button
              key={item.iso}
              type="button"
              onClick={() => onSelectIso(item.iso)}
              className={`relative flex flex-col items-center justify-between py-2 px-1 rounded-xl border transition-all cursor-pointer select-none active:scale-95 min-h-[66px] ${
                isSelected
                  ? 'bg-purple-600 text-white border-purple-600 shadow-sm shadow-purple-600/30'
                  : item.isToday
                  ? 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/40 ring-1 ring-purple-500/20 font-black'
                  : tone
                  ? `${tone.bg} ${tone.border} hover:bg-[var(--surface-2)]`
                  : 'bg-[var(--surface-2)]/50 text-[var(--label)] border-black/5 dark:border-white/5 hover:bg-[var(--surface-2)]'
              }`}
            >
              {/* Day Name */}
              <span
                className={`text-[10px] font-bold truncate max-w-full ${
                  isSelected
                    ? 'text-white/90'
                    : item.isToday
                    ? 'text-purple-600 dark:text-purple-400 font-black'
                    : 'text-[var(--label-2)]'
                }`}
              >
                {item.isToday ? (isFa ? 'امروز' : 'Today') : item.dayName}
              </span>

              {/* Day Number */}
              <span
                className={`text-xs font-black tabular-nums my-0.5 ${
                  isSelected
                    ? 'text-white'
                    : item.isToday
                    ? 'text-purple-600 dark:text-purple-400'
                    : 'text-[var(--label)]'
                }`}
              >
                {isFa ? toPersianDigits(item.dayNum) : item.dayNum}
              </span>

              {/* Biofeedback Tone Dot Indicator with Glow */}
              <div className="h-2 flex items-center justify-center">
                {tone ? (
                  <span
                    className={`w-1.5 h-1.5 rounded-full transition-all ${
                      isSelected ? 'bg-white' : tone.dot
                    }`}
                    style={{
                      boxShadow: isSelected ? 'none' : `0 0 6px ${tone.color}`,
                    }}
                    title={isFa ? tone.label : tone.enLabel}
                  />
                ) : (
                  <span className="w-1.5 h-1.5" />
                )}
              </div>
            </button>
          )
        })}
      </div>

      {/* 3. Dedicated Calendar Sheet / Modal */}
      <DailyNoteCalendarModal
        isOpen={isCalendarOpen}
        onClose={() => setIsCalendarOpen(false)}
        selectedIso={selectedIso}
        onSelectIso={onSelectIso}
        S={S}
      />
    </section>
  )
}
