import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  PERSIAN_MONTHS,
  toPersianDigits,
  getPersianDate,
  getDaysInJalaliMonth,
  calculateAgeFromJalali,
  parseJalaliDate,
  formatJalaliDateParts,
} from '../../lib/i18n/persian-date.js'
import { vibrate } from '@app/lib/sound.js'

const ITEM_HEIGHT = 44
const VISIBLE_COUNT = 5
const WHEEL_HEIGHT = ITEM_HEIGHT * VISIBLE_COUNT
const PADDING_Y = (WHEEL_HEIGHT - ITEM_HEIGHT) / 2

/**
 * Individual scroll wheel column for touch, mouse, and keyboard interaction
 */
function WheelColumn({
  items,
  selectedIndex,
  onSelect,
  label,
  formatLabel = item => item,
}) {
  const containerRef = useRef(null)
  const isInternalScrollRef = useRef(false)
  const timerRef = useRef(null)

  // Scroll to index without triggering unwanted feedback loops
  const scrollToIndex = useCallback((index, behavior = 'smooth') => {
    const el = containerRef.current
    if (!el) return
    isInternalScrollRef.current = true
    el.scrollTo({
      top: index * ITEM_HEIGHT,
      behavior,
    })
    setTimeout(() => {
      isInternalScrollRef.current = false
    }, 250)
  }, [])

  // Initial and reactive alignment
  useEffect(() => {
    scrollToIndex(selectedIndex, 'instant')
  }, [selectedIndex, scrollToIndex])

  // Handle scroll snap settlement
  const handleScroll = () => {
    if (isInternalScrollRef.current) return
    if (timerRef.current) clearTimeout(timerRef.current)

    timerRef.current = setTimeout(() => {
      const el = containerRef.current
      if (!el) return
      const rawIndex = Math.round(el.scrollTop / ITEM_HEIGHT)
      const clampedIndex = Math.max(0, Math.min(items.length - 1, rawIndex))
      if (clampedIndex !== selectedIndex) {
        vibrate(8)
        onSelect(clampedIndex)
      }
    }, 80)
  }

  // Keyboard navigation
  const handleKeyDown = e => {
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      if (selectedIndex > 0) onSelect(selectedIndex - 1)
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (selectedIndex < items.length - 1) onSelect(selectedIndex + 1)
    }
  }

  return (
    <div
      className="relative flex-1 h-[220px] select-none"
      role="spinbutton"
      tabIndex={0}
      aria-label={label}
      aria-valuenow={items[selectedIndex]}
      aria-valuetext={String(formatLabel(items[selectedIndex]))}
      onKeyDown={handleKeyDown}
    >
      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="w-full h-full overflow-y-auto snap-y snap-mandatory scroll-smooth no-scrollbar"
        style={{
          paddingTop: `${PADDING_Y}px`,
          paddingBottom: `${PADDING_Y}px`,
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
        }}
      >
        {items.map((item, idx) => {
          const isSelected = idx === selectedIndex
          return (
            <div
              key={`${label}-${item}`}
              onClick={() => {
                vibrate(10)
                onSelect(idx)
              }}
              className={`h-[44px] flex items-center justify-center snap-center cursor-pointer transition-colors duration-150 ${
                isSelected
                  ? 'text-[#38bdf8] dark:text-sky-400 font-black text-[17px]'
                  : 'text-slate-400 dark:text-slate-500 font-semibold text-[15px] opacity-70 hover:opacity-100'
              }`}
            >
              {formatLabel(item)}
            </div>
          )
        })}
      </div>
    </div>
  )
}

/**
 * 3-Column Persian Solar Hijri Date Wheel Picker
 * Matches native-style tactile picker: Year | Month | Day with automatic age computation
 */
export default function PersianDatePickerWheel({
  initialDate,
  initialAge = 25,
  today = null,
  minYear = 1320,
  maxYear = null,
  onConfirm,
  onCancel,
  confirmLabel = 'تایید',
}) {
  const currentJalali = useMemo(() => today || getPersianDate(new Date()), [today])
  const effectiveMaxYear = maxYear || currentJalali.year

  // Parse initial state
  const initialParts = useMemo(() => {
    if (initialDate) {
      const parsed = parseJalaliDate(initialDate)
      if (parsed) return parsed
    }
    // Fallback: deduce from age
    const fallbackYear = Math.max(minYear, effectiveMaxYear - (initialAge || 25))
    return { year: fallbackYear, month: 1, day: 1 }
  }, [initialDate, initialAge, minYear, effectiveMaxYear])

  const [year, setYear] = useState(initialParts.year)
  const [month, setMonth] = useState(initialParts.month)
  const [day, setDay] = useState(initialParts.day)

  // Clamp day if month has fewer days
  useEffect(() => {
    const maxDays = getDaysInJalaliMonth(year, month)
    if (day > maxDays) {
      setDay(maxDays)
    }
  }, [year, month, day])

  // Lists of options
  const years = useMemo(() => {
    const list = []
    for (let y = minYear; y <= effectiveMaxYear; y += 1) {
      list.push(y)
    }
    return list
  }, [minYear, effectiveMaxYear])

  const months = useMemo(() => {
    return Array.from({ length: 12 }, (_, i) => i + 1)
  }, [])

  const daysInCurrentMonth = useMemo(() => {
    const count = getDaysInJalaliMonth(year, month)
    return Array.from({ length: count }, (_, i) => i + 1)
  }, [year, month])

  // Calculated age
  const calculatedAge = useMemo(() => {
    return calculateAgeFromJalali(year, month, day, currentJalali)
  }, [year, month, day, currentJalali])

  const formattedDate = useMemo(() => {
    return formatJalaliDateParts(year, month, day)
  }, [year, month, day])

  const handleConfirm = e => {
    if (e) e.preventDefault()
    vibrate(12)
    if (typeof onConfirm === 'function') {
      onConfirm({
        birthDate: formattedDate,
        age: calculatedAge,
        year,
        month,
        day,
      })
    }
  }

  const yearIndex = Math.max(0, years.indexOf(year))
  const monthIndex = Math.max(0, months.indexOf(month))
  const dayIndex = Math.max(0, daysInCurrentMonth.indexOf(day))

  return (
    <div className="w-full flex flex-col items-center select-none" dir="rtl">
      {/* Age Summary Pill */}
      <div className="mb-4 px-4 py-2 rounded-2xl bg-sky-500/10 border border-sky-500/20 text-center">
        <div className="text-[14px] font-black text-[var(--label)]">
          سن محاسبه‌شده:{' '}
          <span className="text-[#0284C7] dark:text-sky-400 font-black text-[16px] tabular-nums">
            {toPersianDigits(calculatedAge)}
          </span>{' '}
          <span className="text-[13px] font-bold text-[var(--label-2)]">سال</span>
        </div>
        <div className="text-[11.5px] font-bold text-[var(--label-3)] mt-0.5 tabular-nums">
          {toPersianDigits(day)} {PERSIAN_MONTHS[month - 1]} {toPersianDigits(year)}
        </div>
      </div>

      {/* 3-Column Wheel Container */}
      <div className="relative w-full max-w-[340px] rounded-3xl bg-[var(--surface-2)] dark:bg-[#18181b] border border-black/5 dark:border-white/10 p-2 shadow-inner overflow-hidden">
        {/* Central Selection Highlight Bar */}
        <div className="absolute left-2.5 right-2.5 top-1/2 -translate-y-1/2 h-[44px] rounded-2xl bg-black/5 dark:bg-white/10 pointer-events-none border border-black/5 dark:border-white/10 shadow-sm" />

        {/* Top and Bottom Fade Gradients */}
        <div className="absolute top-0 left-0 right-0 h-14 bg-gradient-to-b from-[var(--surface-2)] dark:from-[#18181b] to-transparent pointer-events-none z-10" />
        <div className="absolute bottom-0 left-0 right-0 h-14 bg-gradient-to-t from-[var(--surface-2)] dark:from-[#18181b] to-transparent pointer-events-none z-10" />

        {/* 3 Wheel Columns: Year (Left) | Month (Center) | Day (Right) */}
        <div className="flex items-center justify-between" dir="ltr">
          {/* 1. Year Column */}
          <WheelColumn
            items={years}
            selectedIndex={yearIndex}
            onSelect={idx => setYear(years[idx])}
            label="سال تولد"
            formatLabel={y => toPersianDigits(y)}
          />

          {/* 2. Month Column */}
          <WheelColumn
            items={months}
            selectedIndex={monthIndex}
            onSelect={idx => setMonth(months[idx])}
            label="ماه تولد"
            formatLabel={m => PERSIAN_MONTHS[m - 1] || ''}
          />

          {/* 3. Day Column */}
          <WheelColumn
            items={daysInCurrentMonth}
            selectedIndex={dayIndex}
            onSelect={idx => setDay(daysInCurrentMonth[idx])}
            label="روز تولد"
            formatLabel={d => toPersianDigits(d)}
          />
        </div>
      </div>

      {/* Actions */}
      <div className="w-full max-w-[340px] mt-6 flex flex-col gap-2">
        <button
          type="submit"
          onClick={handleConfirm}
          className="confirm-btn w-full py-3.5 rounded-2xl bg-[#0284C7] hover:bg-[#0369a1] active:scale-[0.98] text-white font-black text-[15px] shadow-sm transition-all cursor-pointer flex items-center justify-center"
        >
          {confirmLabel}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="w-full py-2.5 rounded-2xl text-[13.5px] font-bold text-[var(--label-3)] hover:text-[var(--label)] transition-colors cursor-pointer"
          >
            انصراف
          </button>
        )}
      </div>
    </div>
  )
}
