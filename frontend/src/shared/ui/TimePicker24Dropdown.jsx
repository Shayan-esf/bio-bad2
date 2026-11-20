import React, { useState, useRef, useEffect, useMemo } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

/**
 * Modern 24-hour Time Picker with Dropdown Popover
 * @param {string} value - Time in "HH:mm" 24h format (e.g. "14:30")
 * @param {function} onChange - Returns updated "HH:mm" string
 * @param {string} label - Optional field label
 * @param {number} minuteStep - Step for minutes (default 5)
 */
export default function TimePicker24Dropdown({
  value = '12:00',
  onChange,
  label = '',
  minuteStep = 5,
  disabled = false,
  className = '',
}) {
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef(null)

  // Parse hours and minutes
  const [selectedHour, selectedMinute] = useMemo(() => {
    const parts = (value || '12:00').split(':').map(Number)
    const h = Number.isFinite(parts[0]) ? Math.max(0, Math.min(23, parts[0])) : 12
    const m = Number.isFinite(parts[1]) ? Math.max(0, Math.min(59, parts[1])) : 0
    return [h, m]
  }, [value])

  // Close dropdown on outside click
  useEffect(() => {
    if (!isOpen) return
    const handleClickOutside = e => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false)
      }
    }
    const handleKeyDown = e => {
      if (e.key === 'Escape') setIsOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  const formatStr = (h, m) => {
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
  }

  const handleSelectHour = h => {
    onChange?.(formatStr(h, selectedMinute))
  }

  const handleSelectMinute = m => {
    onChange?.(formatStr(selectedHour, m))
  }

  // Generate 24 hours (00 to 23)
  const hoursList = useMemo(() => Array.from({ length: 24 }, (_, i) => i), [])

  // Generate minutes based on step (00, 05, 10, ... or 00, 15, 30, 45)
  const minutesList = useMemo(() => {
    const list = []
    for (let i = 0; i < 60; i += minuteStep) {
      list.push(i)
    }
    return list
  }, [minuteStep])

  // Period tag in Persian
  const periodLabel = useMemo(() => {
    if (selectedHour >= 5 && selectedHour < 12) return 'صبح'
    if (selectedHour >= 12 && selectedHour < 16) return 'ظهر'
    if (selectedHour >= 16 && selectedHour < 20) return 'عصر'
    return 'شب'
  }, [selectedHour])

  const formattedDisplay = formatStr(selectedHour, selectedMinute)

  return (
    <div className={`relative ${className}`} ref={containerRef} dir="rtl">
      {label && (
        <label className="block text-[11px] font-bold text-[var(--label-2)] mb-1">
          {label}
        </label>
      )}

      {/* Trigger Button */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen(prev => !prev)}
        className={`w-full px-3 py-2 rounded-xl border text-xs font-bold transition-all flex items-center justify-between gap-2 cursor-pointer select-none ${
          disabled ? 'opacity-50 cursor-not-allowed' : ''
        } ${
          isOpen
            ? 'bg-[var(--surface)] border-amber-500 ring-2 ring-amber-500/20 text-[var(--label)] shadow-xs'
            : 'bg-[var(--surface)] hover:bg-[var(--surface-2)] border-[var(--sep)] text-[var(--label)]'
        }`}
      >
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <Icon name="clock" size={13} />
          </span>
          <span className="text-sm font-black tracking-wider tabular-nums font-mono">
            {toPersianDigits(formattedDisplay)}
          </span>
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--surface-2)] text-[var(--label-3)] font-bold">
            {periodLabel}
          </span>
        </div>

        <Icon
          name="chevronDown"
          size={14}
          className={`text-[var(--label-3)] transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-amber-500' : ''
          }`}
        />
      </button>

      {/* Popover Dropdown */}
      {isOpen && (
        <div
          className="absolute z-50 mt-1.5 w-64 p-3 rounded-2xl bg-white dark:bg-[#15161a] border border-slate-200 dark:border-stone-800 shadow-2xl animate-fadeIn text-slate-800 dark:text-stone-100"
          style={{ right: 0 }}
        >
          {/* Header Display */}
          <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-slate-200 dark:border-stone-800">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-slate-500 dark:text-stone-400">ساعت انتخابی:</span>
              <span className="text-base font-black text-amber-600 dark:text-amber-400 tabular-nums">
                {toPersianDigits(formattedDisplay)}
              </span>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300">
              {periodLabel}
            </span>
          </div>

          {/* Quick Preset Buttons */}
          <div className="grid grid-cols-4 gap-1 mb-2.5">
            {['08:00', '10:00', '14:00', '18:00'].map(preset => {
              const [ph, pm] = preset.split(':').map(Number)
              const isActive = selectedHour === ph && selectedMinute === pm
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => onChange?.(preset)}
                  className={`py-1 rounded-lg text-[10.5px] font-bold tabular-nums transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-amber-500 text-stone-950 font-black'
                      : 'bg-slate-100 dark:bg-stone-900 hover:bg-slate-200 dark:hover:bg-stone-800 text-slate-700 dark:text-stone-300'
                  }`}
                >
                  {toPersianDigits(preset)}
                </button>
              )
            })}
          </div>

          {/* Dual Scrollable Columns: Hours and Minutes */}
          <div className="grid grid-cols-2 gap-2">
            {/* Hours Column */}
            <div>
              <div className="text-[10px] font-bold text-slate-500 dark:text-stone-400 mb-1 text-center">
                ساعت (۲۴h)
              </div>
              <div className="max-h-40 overflow-y-auto space-y-1 p-1 rounded-xl bg-slate-50 dark:bg-stone-900/60 border border-slate-200/80 dark:border-stone-800/80 scrollbar-thin">
                {hoursList.map(h => {
                  const isSelected = selectedHour === h
                  return (
                    <button
                      key={h}
                      type="button"
                      onClick={() => handleSelectHour(h)}
                      className={`w-full py-1 rounded-lg text-xs font-bold tabular-nums transition-all flex items-center justify-center cursor-pointer ${
                        isSelected
                          ? 'bg-amber-500 text-stone-950 font-black shadow-xs scale-98'
                          : 'hover:bg-slate-200/70 dark:hover:bg-stone-800 text-slate-700 dark:text-stone-300'
                      }`}
                    >
                      {toPersianDigits(String(h).padStart(2, '0'))}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Minutes Column */}
            <div>
              <div className="text-[10px] font-bold text-slate-500 dark:text-stone-400 mb-1 text-center">
                دقیقه
              </div>
              <div className="max-h-40 overflow-y-auto space-y-1 p-1 rounded-xl bg-slate-50 dark:bg-stone-900/60 border border-slate-200/80 dark:border-stone-800/80 scrollbar-thin">
                {minutesList.map(m => {
                  const isSelected = selectedMinute === m
                  return (
                    <button
                      key={m}
                      type="button"
                      onClick={() => handleSelectMinute(m)}
                      className={`w-full py-1 rounded-lg text-xs font-bold tabular-nums transition-all flex items-center justify-center cursor-pointer ${
                        isSelected
                          ? 'bg-amber-500 text-stone-950 font-black shadow-xs scale-98'
                          : 'hover:bg-slate-200/70 dark:hover:bg-stone-800 text-slate-700 dark:text-stone-300'
                      }`}
                    >
                      {toPersianDigits(String(m).padStart(2, '0'))}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Confirm Button */}
          <div className="mt-2.5 pt-2 border-t border-slate-200 dark:border-stone-800 flex justify-end">
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="w-full py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-black text-xs transition-colors cursor-pointer shadow-xs"
            >
              تایید زمان
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
