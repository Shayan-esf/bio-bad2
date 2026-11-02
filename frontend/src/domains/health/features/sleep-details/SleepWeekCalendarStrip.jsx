import React, { useMemo } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits, getPersianDate } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { todayISO, isoOf } from '@shared/lib/i18n/format.js'

const WEEKDAYS_FA = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج']
const WEEKDAYS_EN = ['Sa', 'Su', 'Mo', 'Tu', 'We', 'Th', 'Fr']

export default function SleepWeekCalendarStrip({
  selectedIso = todayISO(),
  onSelectIso,
}) {
  const isFa = baseLang(getLang()) === 'fa'

  // Generate 7 rolling days ending today or centered around selectedIso
  const days = useMemo(() => {
    const list = []
    const now = new Date()
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now)
      d.setDate(now.getDate() - i)
      const iso = isoOf(d)
      const jalali = getPersianDate(d)
      // JS day index 0 = Sunday, 6 = Saturday
      // Persian week: Saturday is 0, Friday is 6
      const jsDay = d.getDay()
      const faDayIdx = (jsDay + 1) % 7

      list.push({
        iso,
        dayNum: isFa ? jalali.day : d.getDate(),
        weekdayLabel: isFa ? WEEKDAYS_FA[faDayIdx] : WEEKDAYS_EN[faDayIdx],
        isToday: iso === todayISO(),
        isSelected: iso === selectedIso,
      })
    }
    return list
  }, [isFa, selectedIso])

  return (
    <div className="card p-3.5 mb-4 rounded-3xl bg-white/70 dark:bg-white/[0.03] backdrop-blur-md border border-black/[0.06] dark:border-white/[0.07] shadow-xs select-none">
      <div className="flex items-center justify-between mb-2.5 px-1">
        <div className="flex items-center gap-2">
          <Icon name="calendar" style={{ fontSize: 14, color: '#9333EA' }} />
          <span className="text-[12.5px] font-black text-[var(--label)]">
            {isFa ? 'تقویم خواب هفتگی Health Connect' : 'Weekly Sleep Calendar'}
          </span>
        </div>
        <span className="text-[10.5px] font-bold text-purple-600 dark:text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded-full">
          {isFa ? '۷ روز اخیر' : 'Last 7 Days'}
        </span>
      </div>

      <div className="grid grid-cols-7 gap-1.5">
        {days.map(d => {
          const active = d.isSelected
          return (
            <button
              key={d.iso}
              type="button"
              onClick={() => onSelectIso?.(d.iso)}
              className={`py-2 px-1 rounded-2xl flex flex-col items-center justify-center transition-all cursor-pointer active:scale-95 border ${
                active
                  ? 'bg-purple-600 text-white border-transparent shadow-md shadow-purple-500/20'
                  : 'bg-black/[0.02] dark:bg-white/[0.02] hover:bg-black/[0.05] dark:hover:bg-white/[0.06] text-[var(--label)] border-black/[0.04] dark:border-white/[0.05]'
              }`}
            >
              <span className={`text-[10px] font-bold mb-1 ${active ? 'text-purple-100' : 'text-[var(--label-2)]'}`}>
                {d.weekdayLabel}
              </span>
              <span className="text-[14px] font-black leading-none">
                {toPersianDigits(d.dayNum)}
              </span>

              {/* Status dot */}
              <span
                className={`w-1.5 h-1.5 rounded-full mt-1.5 ${
                  active
                    ? 'bg-white'
                    : d.isToday
                    ? 'bg-purple-500'
                    : 'bg-slate-300 dark:bg-slate-700'
                }`}
              />
            </button>
          )
        })}
      </div>
    </div>
  )
}
