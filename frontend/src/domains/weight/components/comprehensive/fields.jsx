import Icon from '@shared/ui/Icon.jsx'
import { PERSIAN_MONTHS, getPersianDate, toPersianDigits, getDaysInJalaliMonth, calculateAgeFromJalali, parseJalaliDate } from '@shared/lib/i18n/persian-date.js'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

/**
 * Expandable Circadian Time Picker with Presets and Steppers
 */
export function TimePickerField({ label, icon, iconTint, value, onChange, presets, isOpen, onToggle }) {
  const [val, setVal] = useState(value || '07:00')
  useEffect(() => {
    if (value) setVal(value)
  }, [value])

  const [hStr, mStr] = (val || '07:00').split(':')
  const hNum = parseInt(hStr, 10) || 0
  const mNum = parseInt(mStr, 10) || 0

  const adjustHour = delta => {
    const nextH = (hNum + delta + 24) % 24
    const newTime = `${String(nextH).padStart(2, '0')}:${String(mNum).padStart(2, '0')}`
    setVal(newTime)
    onChange(newTime)
  }

  const adjustMinute = delta => {
    const nextM = (mNum + delta + 60) % 60
    const newTime = `${String(hNum).padStart(2, '0')}:${String(nextM).padStart(2, '0')}`
    setVal(newTime)
    onChange(newTime)
  }

  const pickPreset = p => {
    setVal(p)
    onChange(p)
  }

  return (
    <div className="p-3.5 rounded-3xl bg-[var(--surface-2)] border border-black/5 dark:border-white/10 space-y-2 text-start transition-all">
      <div
        role="button"
        tabIndex={0}
        onClick={onToggle}
        className="flex items-center justify-between cursor-pointer select-none"
      >
        <div className="flex items-center gap-2.5">
          <span
            className="w-9 h-9 rounded-2xl flex items-center justify-center shrink-0"
            style={{ background: `${iconTint}20`, color: iconTint }}
          >
            <Icon name={icon} style={{ fontSize: 16 }} />
          </span>
          <div>
            <div className="text-[11px] font-bold text-[var(--label-3)]">{label}</div>
            <div className="text-[18px] font-black font-mono text-[var(--label)] tabular-nums">
              {toPersianDigits(val)}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1 text-[11.5px] font-black text-[#0284C7] dark:text-sky-400 bg-[#0284C7]/10 px-2.5 py-1 rounded-xl">
          <span>{isOpen ? 'بستن' : 'تغییر'}</span>
          <Icon name={isOpen ? 'chevronUp' : 'chevronDown'} style={{ fontSize: 11 }} />
        </div>
      </div>

      {isOpen && (
        <div className="pt-2.5 border-t border-black/5 dark:border-white/10 space-y-3">
          {/* Quick Presets */}
          <div>
            <div className="text-[10px] text-[var(--label-3)] font-bold mb-1.5">میان‌برهای پیشنهادی:</div>
            <div className="flex flex-wrap gap-1.5">
              {presets.map(p => {
                const sel = val === p
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => pickPreset(p)}
                    className={`px-2.5 py-1 rounded-xl text-[11.5px] font-mono font-black cursor-pointer transition-all ${
                      sel
                        ? 'bg-[#0284C7] text-white shadow-xs'
                        : 'bg-[var(--surface-3)] text-[var(--label-2)] hover:bg-[var(--surface-card)]'
                    }`}
                  >
                    {toPersianDigits(p)}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Stepper Controls for Hour & Minute */}
          <div className="grid grid-cols-2 gap-2 text-center">
            <div className="p-2 rounded-2xl bg-[var(--surface-card)] space-y-1">
              <span className="text-[10px] text-[var(--label-3)] font-bold">تنظیم ساعت</span>
              <div className="flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => adjustHour(-1)}
                  className="w-7 h-7 rounded-lg bg-[var(--surface-3)] hover:bg-[var(--surface-2)] font-bold text-xs cursor-pointer flex items-center justify-center"
                >
                  -
                </button>
                <span className="font-mono font-black text-sm tabular-nums">
                  {toPersianDigits(String(hNum).padStart(2, '0'))}
                </span>
                <button
                  type="button"
                  onClick={() => adjustHour(+1)}
                  className="w-7 h-7 rounded-lg bg-[var(--surface-3)] hover:bg-[var(--surface-2)] font-bold text-xs cursor-pointer flex items-center justify-center"
                >
                  +
                </button>
              </div>
            </div>

            <div className="p-2 rounded-2xl bg-[var(--surface-card)] space-y-1">
              <span className="text-[10px] text-[var(--label-3)] font-bold">تنظیم دقیقه</span>
              <div className="flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => adjustMinute(-15)}
                  className="w-7 h-7 rounded-lg bg-[var(--surface-3)] hover:bg-[var(--surface-2)] font-bold text-xs cursor-pointer flex items-center justify-center"
                >
                  -
                </button>
                <span className="font-mono font-black text-sm tabular-nums">
                  {toPersianDigits(String(mNum).padStart(2, '0'))}
                </span>
                <button
                  type="button"
                  onClick={() => adjustMinute(+15)}
                  className="w-7 h-7 rounded-lg bg-[var(--surface-3)] hover:bg-[var(--surface-2)] font-bold text-xs cursor-pointer flex items-center justify-center"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          {/* Direct Input & Close Button */}
          <div className="flex items-center justify-between pt-1">
            <input
              type="time"
              value={val}
              onChange={e => {
                if (e.target.value) {
                  setVal(e.target.value)
                  onChange(e.target.value)
                }
              }}
              className="text-[12px] font-mono px-2.5 py-1 rounded-xl bg-[var(--surface-3)] text-[var(--label)] border border-black/5 dark:border-white/5 cursor-pointer"
            />
            <button
              type="button"
              onClick={onToggle}
              className="px-3.5 py-1 rounded-xl bg-[#0284C7] text-white text-[11px] font-black cursor-pointer shadow-xs"
            >
              ثبت زمان
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function BirthDateOptionPicker({ label, value, options, onChange }) {
  const [open, setOpen] = useState(false)
  const selectedRef = useRef(null)
  const triggerRef = useRef(null)

  useEffect(() => {
    if (!open) return
    selectedRef.current?.focus({ preventScroll: true })
    selectedRef.current?.scrollIntoView?.({ block: 'center' })
    const onKeyDown = event => {
      if (event.key === 'Escape') {
        setOpen(false)
        triggerRef.current?.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open])

  const selected = options.find(option => option.value === value)
  return (
    <div className="min-w-0 text-start">
      <span className="mb-1 block text-center text-[11px] font-bold text-[var(--label-3)]">{label}</span>
      <button ref={triggerRef} type="button" aria-label={`${label} تولد: ${selected?.label || ''}`} aria-haspopup="dialog" aria-expanded={open}
        onClick={() => setOpen(true)}
        className="flex min-h-12 w-full items-center justify-between gap-2 rounded-xl border border-black/10 bg-[var(--surface-2)] px-3 text-[13px] font-black text-[var(--label)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 dark:border-white/10">
        <span className="min-w-0 flex-1 truncate text-center tabular-nums">{selected?.label}</span>
        <Icon name="chevronDown" size={14} className="shrink-0 text-[var(--label-3)]" />
      </button>
      {open && createPortal(
        <div className="fixed inset-0 z-[100000] flex items-end justify-center bg-black/40 p-3 sm:items-center" onClick={() => setOpen(false)}>
          <div role="dialog" aria-modal="true" aria-label={`انتخاب ${label} تولد`} onClick={event => event.stopPropagation()}
            className="w-full max-w-sm overflow-hidden rounded-3xl border border-black/5 bg-[var(--surface)] p-3 shadow-2xl dark:border-white/10" dir="rtl">
            <div className="flex items-center justify-between px-2 pb-2 pt-1">
              <span className="text-sm font-black text-[var(--label)]">انتخاب {label} تولد</span>
              <button type="button" aria-label="بستن" onClick={() => { setOpen(false); triggerRef.current?.focus() }} className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--surface-2)] text-[var(--label-2)]"><Icon name="xmark" size={16} /></button>
            </div>
            <div className="max-h-[min(50dvh,320px)] overflow-y-auto overscroll-contain rounded-2xl bg-[var(--surface-2)] p-1.5">
              {options.map(option => (
                <button key={option.value} ref={option.value === value ? selectedRef : null} type="button"
                  aria-pressed={option.value === value}
                  onClick={() => { onChange(option.value); setOpen(false); triggerRef.current?.focus() }}
                  className={`flex min-h-11 w-full items-center justify-between rounded-xl px-4 text-sm font-bold tabular-nums transition-colors ${option.value === value ? 'bg-sky-500/15 text-sky-700 dark:text-sky-300' : 'text-[var(--label)] hover:bg-black/5 dark:hover:bg-white/10'}`}>
                  <span>{option.label}</span>
                  {option.value === value && <Icon name="check" size={16} />}
                </button>
              ))}
            </div>
          </div>
        </div>, document.body
      )}
    </div>
  )
}

/** Solar Hijri birth date field using native, keyboard-accessible selectors. */
export function PersianBirthDatePicker({ value, onChange }) {
  const today = getPersianDate(new Date())
  const selected = parseJalaliDate(value) || { year: today.year - 25, month: 1, day: 1 }
  const { year, month, day } = selected
  const maxMonth = year === today.year ? today.month : 12
  const maxDay = Math.min(getDaysInJalaliMonth(year, month), year === today.year && month === today.month ? today.day : 31)
  const firstYear = Math.min(today.year - 120, year)
  const lastYear = Math.max(today.year, year)
  const age = calculateAgeFromJalali(year, month, day, today)

  const updateDate = (nextYear, nextMonth, nextDay) => {
    const safeMonth = Math.min(nextMonth, nextYear === today.year ? today.month : 12)
    const days = getDaysInJalaliMonth(nextYear, safeMonth)
    const safeDay = Math.min(nextDay, days, nextYear === today.year && safeMonth === today.month ? today.day : days)
    onChange(`${nextYear}/${String(safeMonth).padStart(2, '0')}/${String(safeDay).padStart(2, '0')}`)
  }

  return (
    <div className="space-y-1.5 text-start">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-bold text-[var(--label-3)]">تاریخ تولد (تقویم شمسی)</span>
        <span className="text-[11px] font-black text-[#0284C7] dark:text-sky-400 tabular-nums">
          سن: {toPersianDigits(age)} سال
        </span>
      </div>
      <input
        type="date" name="bday" autoComplete="bday" tabIndex={-1} aria-hidden="true"
        className="sr-only opacity-0 absolute pointer-events-none w-0 h-0"
        onChange={e => {
          if (!e.target.value) return
          const date = getPersianDate(e.target.value)
          if (date?.year && date?.month && date?.day) updateDate(date.year, date.month, date.day)
        }}
      />
      <div className="grid grid-cols-3 gap-2">
        <BirthDateOptionPicker label="روز" value={day} options={Array.from({ length: maxDay }, (_, i) => ({ value: i + 1, label: toPersianDigits(i + 1) }))} onChange={d => updateDate(year, month, d)} />
        <BirthDateOptionPicker label="ماه" value={month} options={PERSIAN_MONTHS.slice(0, maxMonth).map((name, i) => ({ value: i + 1, label: name }))} onChange={m => updateDate(year, m, day)} />
        <BirthDateOptionPicker label="سال" value={year} options={Array.from({ length: lastYear - firstYear + 1 }, (_, i) => ({ value: lastYear - i, label: toPersianDigits(lastYear - i) }))} onChange={y => updateDate(y, month, day)} />
      </div>
    </div>
  )
}
