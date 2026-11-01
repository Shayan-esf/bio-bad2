import { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

// Live occupancy panel: the headcount bar, the peak-hours heatmap and the three stat tiles.
export function GymCapacityCard({ capacity, attendance, coachCount, classesCount, sessionCount, peakHours }) {
  const [showHeatmap, setShowHeatmap] = useState(false)
  const freeSeats = Math.max(0, capacity - attendance)
  const full = capacity > 0 && freeSeats === 0
  const usedPct = capacity > 0 ? Math.min(100, Math.round((attendance / capacity) * 100)) : 0

  const stats = [
    { icon: 'personCircle', value: `${toPersianDigits(coachCount)} مربی`, label: 'مربیان مستقر' },
    { icon: 'calendar', value: `${toPersianDigits(classesCount)} کلاس`, label: 'کلاس‌های فعال' },
    { icon: 'clock', value: `${toPersianDigits(sessionCount)} سانس`, label: 'برنامه روزانه' },
  ]

  const rawSlots = peakHours || {}
  const slots = [
    {
      id: 'morning',
      time: '۰۶ - ۱۰',
      label: 'صبحگاهی',
      level: rawSlots.morning || 'low',
      pct: rawSlots.morning === 'peak' ? 85 : rawSlots.morning === 'medium' ? 55 : 28,
    },
    {
      id: 'noon',
      time: '۱۰ - ۱۴',
      label: 'ظهر',
      level: rawSlots.noon || 'low',
      pct: rawSlots.noon === 'peak' ? 85 : rawSlots.noon === 'medium' ? 55 : 34,
    },
    {
      id: 'afternoon',
      time: '۱۴ - ۱۸',
      label: 'عصر',
      level: rawSlots.afternoon || 'medium',
      pct: rawSlots.afternoon === 'peak' ? 90 : rawSlots.afternoon === 'low' ? 35 : 62,
    },
    {
      id: 'evening',
      time: '۱۸ - ۲۱',
      label: 'پیک شب',
      level: rawSlots.evening || 'peak',
      pct: rawSlots.evening === 'low' ? 40 : rawSlots.evening === 'medium' ? 65 : 94,
    },
    {
      id: 'night',
      time: '۲۱ - ۲۴',
      label: 'شبانه',
      level: rawSlots.night || 'medium',
      pct: rawSlots.night === 'peak' ? 85 : rawSlots.night === 'low' ? 30 : 50,
    },
  ]

  const levelPill = {
    low: { label: 'خلوت', color: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/15 border-emerald-500/30', bar: 'bg-emerald-500' },
    medium: { label: 'متوسط', color: 'text-amber-600 dark:text-amber-400 bg-amber-500/15 border-amber-500/30', bar: 'bg-amber-500' },
    peak: { label: 'اوج شلوغی', color: 'text-rose-600 dark:text-rose-400 bg-rose-500/15 border-rose-500/30', bar: 'bg-rose-500' },
  }

  return (
    <section className="relative rounded-3xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs overflow-hidden">
      <span className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-l from-emerald-500/50 via-blue-500/30 to-transparent" />
      <div className="p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[10.5px] font-bold text-[var(--label-3)]">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <span>ظرفیت سالن همین حالا</span>
            </div>
            <div className="mt-1 flex items-baseline gap-1">
              <span className="text-2xl sm:text-3xl font-black text-[var(--label)] tabular-nums">
                {toPersianDigits(attendance)}
              </span>
              <span className="text-[11px] font-bold text-[var(--label-3)]">
                / {toPersianDigits(capacity)} نفر
              </span>
            </div>
          </div>
          <span
            className={`shrink-0 text-[10px] font-black px-3 py-1.5 rounded-full inline-flex items-center gap-1.5 transition-all shadow-xs ${
              full
                ? 'bg-[var(--surface-2)] text-[var(--label-2)] border border-[var(--sep)]'
                : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
            }`}
          >
            <Icon name={full ? 'users' : 'checkCircle'} size={12} />
            {full ? 'ظرفیت تکمیل' : `${toPersianDigits(freeSeats)} جای خالی`}
          </span>
        </div>

        <div
          className="mt-3.5 h-2.5 rounded-full bg-[var(--surface-3)] overflow-hidden p-[1px] border border-[var(--sep)]/50"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={capacity}
          aria-valuenow={Math.min(attendance, capacity)}
          aria-label="درصد پر شدن ظرفیت سالن"
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-teal-400 to-blue-500 transition-all duration-700 shadow-sm"
            style={{ width: `${usedPct}%` }}
          />
        </div>

        <div className="mt-2.5 flex items-center justify-between text-[10.5px] font-bold text-[var(--label-3)] flex-wrap gap-2">
          <span className="inline-flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
            {toPersianDigits(usedPct)}٪ ظرفیت پر شده
          </span>
          <button
            type="button"
            onClick={() => setShowHeatmap(p => !p)}
            className="inline-flex items-center gap-1.5 text-blue-600 dark:text-blue-400 hover:underline cursor-pointer font-black text-[11px]"
          >
            <Icon name="chartLine" size={13} />
            <span>{showHeatmap ? 'بستن نمودار ساعات شلوغی' : 'نمودار ساعات شلوغی و خلوتی (Heatmap)'}</span>
            <Icon name={showHeatmap ? 'chevronUp' : 'chevronDown'} size={11} className="transition-transform" />
          </button>
        </div>

        {/* Peak Hours Interactive Heatmap */}
        {showHeatmap && (
          <div className="mt-3.5 pt-3.5 border-t border-[var(--sep)] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11.5px] font-black text-[var(--label)] flex items-center gap-1.5">
                <Icon name="clock" size={14} className="text-amber-500" />
                <span>ساعات شلوغی و خلوتی سالن (Heatmap):</span>
              </span>
              <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-black">
                بهترین سانس: ۱۰:۰۰ الی ۱۴:۰۰
              </span>
            </div>

            {/* Heatmap Vertical Columns */}
            <div className="p-3 rounded-2xl bg-[var(--surface-2)]/80 border border-[var(--sep)] grid grid-cols-5 gap-2 items-end h-32">
              {slots.map(s => {
                const conf = levelPill[s.level] || levelPill.medium
                return (
                  <div key={s.id} className="flex flex-col items-center gap-1.5 h-full justify-end group">
                    <span className="text-[9px] font-bold text-[var(--label-3)] opacity-80 group-hover:opacity-100 transition-opacity">
                      {toPersianDigits(s.pct)}٪
                    </span>
                    <div className="w-full bg-[var(--surface-3)] rounded-lg overflow-hidden flex items-end h-16 p-0.5">
                      <div
                        className={`w-full rounded-md transition-all duration-500 shadow-xs ${conf.bar}`}
                        style={{ height: `${s.pct}%` }}
                      />
                    </div>
                    <div className="text-center">
                      <div className="text-[10.5px] font-black text-[var(--label)] font-mono leading-none">
                        {s.time}
                      </div>
                      <span className={`inline-block text-[8.5px] font-black px-1.5 py-0.5 rounded-md border mt-1 ${conf.color}`}>
                        {conf.label}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="flex items-center justify-center gap-4 text-[9.5px] font-bold text-[var(--label-3)]">
              <span className="inline-flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>خلوت (مناسب تمرین آزاد)</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                <span>متوسط</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-rose-500" />
                <span>اوج شلوغی سالن</span>
              </span>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-3 border-t border-[var(--sep)] bg-[var(--surface-2)]/40">
        {stats.map((stat, index) => (
          <div
            key={stat.label}
            className={`px-1.5 py-3.5 flex flex-col items-center text-center gap-1 min-w-0 transition-colors hover:bg-[var(--surface-2)]/80 ${index > 0 ? 'border-s border-[var(--sep)]' : ''}`}
          >
            <span className="w-8 h-8 rounded-xl bg-blue-500/12 text-blue-600 dark:text-blue-300 flex items-center justify-center shrink-0 border border-blue-500/15">
              <Icon name={stat.icon} size={15} />
            </span>
            <div className="text-[11.5px] sm:text-[12.5px] font-black text-[var(--label)] leading-none truncate max-w-full mt-0.5">
              {stat.value}
            </div>
            <div className="text-[8.5px] sm:text-[9.5px] text-[var(--label-3)] font-bold leading-tight">
              {stat.label}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
