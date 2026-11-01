import Icon from '@shared/ui/Icon.jsx'
import { PERSIAN_MONTHS, getPersianDate, toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { useEffect, useState } from 'react'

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

/**
 * Solar Hijri (شمسی) Birth Date Picker with year/month/day selectors and Persian age display
 */
export function PersianBirthDatePicker({ value, onChange }) {
  const parts = String(value || '1375/01/01').split('/')
  const initialYear = parseInt(parts[0], 10) || 1375
  const initialMonth = parseInt(parts[1], 10) || 1
  const initialDay = parseInt(parts[2], 10) || 1

  const [year, setYear] = useState(initialYear)
  const [month, setMonth] = useState(initialMonth)
  const [day, setDay] = useState(initialDay)
  const [showPicker, setShowPicker] = useState(false)

  useEffect(() => {
    const p = String(value || '').split('/')
    if (p.length === 3) {
      const y = parseInt(p[0], 10)
      const m = parseInt(p[1], 10)
      const d = parseInt(p[2], 10)
      if (y && m && d) {
        setYear(y)
        setMonth(m)
        setDay(d)
      }
    }
  }, [value])

  const handleAutofillBday = (raw) => {
    if (!raw) return
    try {
      const pd = getPersianDate(raw)
      if (pd?.year && pd?.month && pd?.day) {
        updateDate(pd.year, pd.month, pd.day)
      }
    } catch {}
  }

  const updateDate = (y, m, d) => {
    const formatted = `${y}/${String(m).padStart(2, '0')}/${String(d).padStart(2, '0')}`
    onChange(formatted)
  }

  const handleYearChange = y => {
    setYear(y)
    updateDate(y, month, day)
  }
  const handleMonthChange = m => {
    setMonth(m)
    updateDate(year, m, day)
  }
  const handleDayChange = d => {
    setDay(d)
    updateDate(year, month, d)
  }

  const approxAge = Math.max(10, Math.min(100, 1403 - year))
  const monthName = PERSIAN_MONTHS[month - 1] || 'فروردین'

  return (
    <div className="space-y-1.5 text-start">
      <div className="flex items-center justify-between">
        <label className="text-[11px] font-bold text-[var(--label-3)]">تاریخ تولد (تقویم شمسی)</label>
        <span className="text-[11px] font-black text-[#0284C7] dark:text-sky-400 font-mono">
          سن تقریبی: {toPersianDigits(approxAge)} سال
        </span>
      </div>

      {/* Hidden input allowing browser/OS autofill for birth date */}
      <input
        type="date"
        name="bday"
        autoComplete="bday"
        tabIndex={-1}
        className="sr-only opacity-0 absolute pointer-events-none w-0 h-0"
        onChange={e => handleAutofillBday(e.target.value)}
        aria-hidden="true"
      />

      <div
        role="button"
        tabIndex={0}
        onClick={() => setShowPicker(prev => !prev)}
        className="w-full px-3.5 py-2.5 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/10 flex items-center justify-between cursor-pointer hover:bg-[var(--surface-3)] transition-colors"
      >
        <div className="flex items-center gap-2">
          <Icon name="calendar" style={{ fontSize: 16 }} className="text-[#0284C7]" />
          <span className="text-[14px] font-black font-mono text-[var(--label)]">
            {toPersianDigits(`${day} ${monthName} ${year}`)}
          </span>
        </div>
        <span className="text-[11px] font-bold bg-[#0284C7]/10 text-[#0284C7] dark:text-sky-300 px-2.5 py-1 rounded-xl">
          {showPicker ? 'بستن تقویم' : 'انتخاب تاریخ'}
        </span>
      </div>

      {showPicker && (
        <div className="p-3 rounded-2xl bg-[var(--surface-card)] border border-[#0284C7]/30 shadow-sm grid grid-cols-3 gap-2 text-center animate-fadeIn">
          <div>
            <label className="text-[10px] font-bold text-[var(--label-3)] block mb-1">روز</label>
            <select
              value={day}
              onChange={e => handleDayChange(Number(e.target.value))}
              className="w-full p-2 rounded-xl bg-[var(--surface-2)] text-[12px] font-black text-[var(--label)] border border-black/5 text-center font-mono cursor-pointer"
            >
              {Array.from({ length: 31 }, (_, i) => i + 1).map(d => (
                <option key={d} value={d}>{toPersianDigits(d)}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-[10px] font-bold text-[var(--label-3)] block mb-1">ماه</label>
            <select
              value={month}
              onChange={e => handleMonthChange(Number(e.target.value))}
              className="w-full p-2 rounded-xl bg-[var(--surface-2)] text-[12px] font-black text-[var(--label)] border border-black/5 text-center cursor-pointer"
            >
              {PERSIAN_MONTHS.map((m, idx) => (
                <option key={idx + 1} value={idx + 1}>{m}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-[10px] font-bold text-[var(--label-3)] block mb-1">سال</label>
            <select
              value={year}
              onChange={e => handleYearChange(Number(e.target.value))}
              className="w-full p-2 rounded-xl bg-[var(--surface-2)] text-[12px] font-black text-[var(--label)] border border-black/5 text-center font-mono cursor-pointer"
            >
              {Array.from({ length: 65 }, (_, i) => 1403 - 10 - i).map(y => (
                <option key={y} value={y}>{toPersianDigits(y)}</option>
              ))}
            </select>
          </div>
        </div>
      )}
    </div>
  )
}

