import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { PERSIAN_WEEK_DAYS } from '../../lib/coach-schedule-data.js'

export function ScheduleWorkingHoursTab({
  form,
  setForm,
  hoursOptions,
  onPresetSelect,
}) {
  const daily = form.dailySchedule || {}

  const handleDayChange = (dayId, key, value) => {
    setForm(prev => {
      const curDaily = prev.dailySchedule || {}
      const targetDay = curDaily[dayId] || { active: true, start: '07:00', end: '21:00' }
      return {
        ...prev,
        dailySchedule: {
          ...curDaily,
          [dayId]: {
            ...targetDay,
            [key]: value,
          },
        },
      }
    })
  }

  return (
    <div className="space-y-4 text-xs">
      {/* Quick Shift Presets */}
      <div>
        <label className="block text-xs font-bold text-[var(--label)] mb-2">
          الگوهای آماده شیفت کاری:
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {[
            { id: 'all', label: 'تمام وقت (۶-۲۱)', icon: 'sun' },
            { id: 'morning', label: 'شیفت صبح (۶-۱۴)', icon: 'sun' },
            { id: 'evening', label: 'شیفت عصر (۱۵-۲۲)', icon: 'moon' },
            { id: 'split', label: 'دو شیفت (صبح/عصر)', icon: 'clock' },
          ].map(p => {
            const isActive = form.shiftPreset === p.id
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => onPresetSelect(p.id)}
                className={`px-2.5 py-2 rounded-xl font-bold flex flex-col items-center justify-center gap-1 transition-all cursor-pointer border ${
                  isActive
                    ? 'bg-amber-500 text-stone-950 border-amber-600 shadow-xs font-black'
                    : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] border-[var(--sep)]'
                }`}
              >
                <Icon name={p.icon} size={15} />
                <span className="text-[11px]">{p.label}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Global Hours Scope */}
      <div className="p-3 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-2">
        <span className="font-bold text-[var(--label)] flex items-center gap-1.5">
          <Icon name="clock" size={14} className="text-amber-500" />
          <span>محدوده کلی ساعات جدول هفتگی:</span>
        </span>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[10.5px] font-bold text-[var(--label-3)] mb-1">
              شروع فعالیت از:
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
              className="w-full px-2.5 py-1.5 rounded-xl bg-[var(--surface)] border border-[var(--sep)] text-[var(--label)] font-bold focus:outline-none focus:border-amber-500"
            >
              {hoursOptions.map(h => (
                <option key={h} value={h}>
                  {toPersianDigits(h)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[10.5px] font-bold text-[var(--label-3)] mb-1">
              پایان فعالیت تا:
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
              className="w-full px-2.5 py-1.5 rounded-xl bg-[var(--surface)] border border-[var(--sep)] text-[var(--label)] font-bold focus:outline-none focus:border-amber-500"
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

      {/* Day by Day Schedule */}
      <div>
        <label className="block text-xs font-bold text-[var(--label)] mb-2">
          ساعات کاری اختصاصی به تفکیک روزهای هفته:
        </label>
        <div className="space-y-2">
          {PERSIAN_WEEK_DAYS.map(day => {
            const conf = daily[day.id] || { active: true, start: '07:00', end: '21:00' }
            const isActive = conf.active !== false
            return (
              <div
                key={day.id}
                className={`p-2.5 rounded-2xl border transition-all ${
                  isActive
                    ? 'bg-[var(--surface)] border-[var(--sep)] shadow-2xs'
                    : 'bg-[var(--surface-2)]/60 border-[var(--sep)] opacity-65'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-2.5 h-2.5 rounded-full ${
                        isActive ? 'bg-emerald-500' : 'bg-slate-400 dark:bg-stone-600'
                      }`}
                    />
                    <span className="font-black text-sm text-[var(--label)]">{day.name}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-md bg-[var(--surface-2)] text-[var(--label-3)] font-bold">
                      {day.groupLabel}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDayChange(day.id, 'active', !isActive)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition-colors ${
                      isActive
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30'
                        : 'bg-slate-200 dark:bg-stone-800 text-slate-600 dark:text-stone-400'
                    }`}
                  >
                    {isActive ? 'روز کاری فعال' : 'تعطیل / استراحت'}
                  </button>
                </div>

                {isActive && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 border-t border-[var(--sep)]/70 text-[11px]">
                    <div>
                      <span className="text-[10px] text-[var(--label-3)] block mb-0.5">شروع:</span>
                      <select
                        value={conf.start || '07:00'}
                        onChange={e => handleDayChange(day.id, 'start', e.target.value)}
                        className="w-full px-2 py-1 rounded-lg bg-[var(--surface-2)] border border-[var(--sep)] text-[var(--label)] font-bold"
                      >
                        {hoursOptions.map(h => (
                          <option key={h} value={h}>
                            {toPersianDigits(h)}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <span className="text-[10px] text-[var(--label-3)] block mb-0.5">پایان:</span>
                      <select
                        value={conf.end || '21:00'}
                        onChange={e => handleDayChange(day.id, 'end', e.target.value)}
                        className="w-full px-2 py-1 rounded-lg bg-[var(--surface-2)] border border-[var(--sep)] text-[var(--label)] font-bold"
                      >
                        {hoursOptions.map(h => (
                          <option key={h} value={h}>
                            {toPersianDigits(h)}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="col-span-2 flex items-center justify-between p-1.5 rounded-xl bg-[var(--surface-2)]/80 border border-[var(--sep)]">
                      <div className="flex items-center gap-1.5">
                        <Icon name="heart" size={12} className="text-amber-500" />
                        <span className="text-[10.5px] font-bold text-[var(--label-2)]">استراحت ظهر:</span>
                      </div>
                      <div className="flex items-center gap-1 text-[10.5px] font-black text-[var(--label)]">
                        <span>{toPersianDigits(conf.breakStart || '۱۳:۰۰')}</span>
                        <span>تا</span>
                        <span>{toPersianDigits(conf.breakEnd || '۱۵:۰۰')}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Hide empty slots toggle */}
      <div className="p-3 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)]">
        <label className="flex items-center justify-between cursor-pointer">
          <span className="text-xs font-bold text-[var(--label)]">
            مخفی‌سازی اسلات‌های خالی در جدول برنامه هفتگی
          </span>
          <input
            type="checkbox"
            checked={form.hideEmptySlots || false}
            onChange={e => setForm(prev => ({ ...prev, hideEmptySlots: e.target.checked }))}
            className="w-4 h-4 accent-amber-500 cursor-pointer rounded"
          />
        </label>
      </div>
    </div>
  )
}
