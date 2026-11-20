import React, { useState, useEffect } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  ALL_STANDARD_TIME_SLOTS,
  ALL_DAY_GROUPS,
  DEFAULT_SCHEDULE_SETTINGS,
} from '../lib/coach-schedule-data.js'

export function CoachScheduleSettingsModal({
  isOpen,
  onClose,
  settings = DEFAULT_SCHEDULE_SETTINGS,
  onSaveSettings,
  isFa = true,
}) {
  const [form, setForm] = useState(settings)

  useEffect(() => {
    if (isOpen) {
      setForm(settings || DEFAULT_SCHEDULE_SETTINGS)
    }
  }, [isOpen, settings])

  if (!isOpen) return null

  const handlePresetSelect = preset => {
    if (preset === 'morning') {
      setForm(prev => ({
        ...prev,
        shiftPreset: 'morning',
        startHour: '06:00',
        endHour: '14:00',
      }))
    } else if (preset === 'evening') {
      setForm(prev => ({
        ...prev,
        shiftPreset: 'evening',
        startHour: '15:00',
        endHour: '22:00',
      }))
    } else if (preset === 'all') {
      setForm(prev => ({
        ...prev,
        shiftPreset: 'all',
        startHour: '06:00',
        endHour: '21:00',
      }))
    } else {
      setForm(prev => ({ ...prev, shiftPreset: 'custom' }))
    }
  }

  const toggleDayGroup = dayId => {
    setForm(prev => {
      const current = prev.activeDayGroupIds || ['even', 'odd', 'thu']
      if (current.includes(dayId)) {
        if (current.length === 1) return prev // Keep at least one day
        return { ...prev, activeDayGroupIds: current.filter(id => id !== dayId) }
      } else {
        return { ...prev, activeDayGroupIds: [...current, dayId] }
      }
    })
  }

  const handleReset = () => {
    setForm(DEFAULT_SCHEDULE_SETTINGS)
  }

  const handleSubmit = e => {
    e.preventDefault()
    onSaveSettings(form)
    onClose()
  }

  const hoursOptions = [
    '06:00',
    '07:00',
    '08:00',
    '09:00',
    '10:00',
    '11:00',
    '12:00',
    '13:00',
    '14:00',
    '15:00',
    '16:00',
    '17:00',
    '18:00',
    '19:00',
    '20:00',
    '21:00',
    '22:00',
  ]

  return (
    <div
      className="fixed inset-0 z-[125] flex items-center justify-center p-3 sm:p-4 bg-stone-950/70 dark:bg-black/80 backdrop-blur-md animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-3xl bg-white dark:bg-[#121316] border border-slate-200 dark:border-stone-800 text-slate-800 dark:text-stone-100 p-5 sm:p-6 shadow-2xl relative overflow-hidden"
        onClick={e => e.stopPropagation()}
        dir="rtl"
      >
        {/* Subtle decorative glow */}
        <div className="absolute top-0 end-0 -me-12 -mt-12 w-40 h-40 rounded-full bg-amber-500/10 dark:bg-amber-500/15 blur-2xl pointer-events-none" />

        {/* Header */}
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-200/90 dark:border-stone-800">
          <div className="flex items-center gap-2.5">
            <span className="w-10 h-10 rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <Icon name="clock" size={20} />
            </span>
            <div>
              <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white m-0">
                {isFa ? 'تنظیم ساعات کاری و برنامه' : 'Schedule Settings'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-stone-400 font-medium m-0 mt-0.5">
                {isFa ? 'شخصی‌سازی شیفت‌ها، ساعات فعالیت و روزهای کاری' : 'Customize shifts and days'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-stone-800/80 dark:hover:bg-stone-700 text-slate-500 dark:text-stone-400 hover:text-slate-800 dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            aria-label="بستن"
          >
            <Icon name="xmark" size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Quick Presets */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-stone-300 mb-2">
              شیفت کاری سریع:
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { id: 'all', label: 'تمام وقت (۶-۲۱)', icon: 'sun' },
                { id: 'morning', label: 'شیفت صبح (۶-۱۴)', icon: 'sun' },
                { id: 'evening', label: 'شیفت عصر (۱۵-۲۲)', icon: 'moon' },
                { id: 'custom', label: 'سفارشی', icon: 'clock' },
              ].map(preset => {
                const isActive = form.shiftPreset === preset.id
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handlePresetSelect(preset.id)}
                    className={`px-2.5 py-2 rounded-xl text-xs font-bold flex flex-col items-center justify-center gap-1 transition-all cursor-pointer border ${
                      isActive
                        ? 'bg-amber-500 text-stone-950 border-amber-600 shadow-xs font-black'
                        : 'bg-slate-50 hover:bg-slate-100 dark:bg-stone-900/60 dark:hover:bg-stone-800 text-slate-600 dark:text-stone-300 border-slate-200 dark:border-stone-800'
                    }`}
                  >
                    <Icon name={preset.icon} size={15} />
                    <span className="text-[11px]">{preset.label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Time range selection */}
          <div className="p-3 rounded-2xl bg-slate-50 dark:bg-stone-900/40 border border-slate-200/80 dark:border-stone-800/80 space-y-3">
            <span className="text-xs font-bold text-slate-700 dark:text-stone-300 flex items-center gap-1.5">
              <Icon name="clock" size={13} className="text-amber-500" />
              <span>محدوده نمایش ساعات کاری در جدول:</span>
            </span>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 dark:text-stone-400 mb-1">
                  شروع فعالیت از ساعت:
                </label>
                <select
                  value={form.startHour || '06:00'}
                  onChange={e =>
                    setForm(prev => ({
                      ...prev,
                      startHour: e.target.value,
                      shiftPreset: 'custom',
                    }))
                  }
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-stone-900 border border-slate-200 dark:border-stone-700 text-slate-800 dark:text-stone-100 text-xs font-bold focus:outline-none focus:border-amber-500"
                >
                  {hoursOptions.map(h => (
                    <option key={h} value={h}>
                      {toPersianDigits(h)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 dark:text-stone-400 mb-1">
                  پایان فعالیت تا ساعت:
                </label>
                <select
                  value={form.endHour || '21:00'}
                  onChange={e =>
                    setForm(prev => ({
                      ...prev,
                      endHour: e.target.value,
                      shiftPreset: 'custom',
                    }))
                  }
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-stone-900 border border-slate-200 dark:border-stone-700 text-slate-800 dark:text-stone-100 text-xs font-bold focus:outline-none focus:border-amber-500"
                >
                  {hoursOptions.map(h => (
                    <option key={h} value={h}>
                      {toPersianDigits(h)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Active Days */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-stone-300 mb-2">
              روزهای کاری فعال در جدول برنامه:
            </label>
            <div className="grid grid-cols-2 gap-2">
              {ALL_DAY_GROUPS.map(dg => {
                const isChecked = (form.activeDayGroupIds || ['even', 'odd', 'thu']).includes(dg.id)
                return (
                  <button
                    key={dg.id}
                    type="button"
                    onClick={() => toggleDayGroup(dg.id)}
                    className={`p-2.5 rounded-xl text-xs font-bold flex items-center justify-between border transition-all cursor-pointer ${
                      isChecked
                        ? 'bg-amber-500/10 dark:bg-amber-500/15 border-amber-500/40 text-amber-700 dark:text-amber-300'
                        : 'bg-slate-50 hover:bg-slate-100 dark:bg-stone-900/50 dark:hover:bg-stone-800 border-slate-200 dark:border-stone-800 text-slate-500 dark:text-stone-400'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className={`w-2 h-2 rounded-full ${dg.dotClass || 'bg-amber-400'}`} />
                      <span className="truncate">{dg.shortLabel}</span>
                    </div>
                    <span
                      className={`w-4 h-4 rounded-md flex items-center justify-center text-[10px] ${
                        isChecked
                          ? 'bg-amber-500 text-stone-950 font-black'
                          : 'border border-slate-300 dark:border-stone-700'
                      }`}
                    >
                      {isChecked && '✓'}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Display toggles */}
          <div className="p-3 rounded-2xl bg-slate-50 dark:bg-stone-900/40 border border-slate-200/80 dark:border-stone-800/80">
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-xs font-bold text-slate-700 dark:text-stone-300">
                فقط نمایش سانس‌های دارای کلاس (مخفی‌سازی اسلات‌های خالی)
              </span>
              <input
                type="checkbox"
                checked={form.hideEmptySlots || false}
                onChange={e => setForm(prev => ({ ...prev, hideEmptySlots: e.target.checked }))}
                className="w-4 h-4 accent-amber-500 cursor-pointer rounded"
              />
            </label>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-200 dark:border-stone-800">
            <button
              type="button"
              onClick={handleReset}
              className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-500 hover:text-slate-700 dark:text-stone-400 dark:hover:text-stone-200 hover:bg-slate-100 dark:hover:bg-stone-800 transition-colors cursor-pointer"
            >
              بازنشانی پیش‌فرض
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-stone-300 hover:bg-slate-100 dark:hover:bg-stone-800 transition-colors cursor-pointer"
              >
                انصراف
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl text-xs font-black bg-amber-500 hover:bg-amber-400 text-stone-950 shadow-md transition-all cursor-pointer"
              >
                ذخیره تنظیمات
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
