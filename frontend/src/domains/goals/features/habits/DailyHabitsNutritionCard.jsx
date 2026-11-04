import React from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'

export default function DailyHabitsNutritionCard({
  currentWeight = 75,
  workoutDays,
  proteinPerKg,
  waterMl,
  calories,
  sleepHours,
  onWorkoutDaysChange,
  onProteinPerKgChange,
  onWaterMlChange,
  onCaloriesChange,
  onSleepHoursChange,
}) {
  const totalProteinG = Math.round((Number(currentWeight) || 75) * Number(proteinPerKg))
  const waterLiters = Math.round((Number(waterMl) / 1000) * 10) / 10

  return (
    <div className="space-y-3">
      {/* 1. Workout Days per Week */}
      <div className="p-3.5 rounded-2xl bg-[var(--surface-sunken)] border border-black/5 dark:border-white/5 flex items-center justify-between gap-2">
        <div>
          <div className="text-xs font-bold text-[var(--label)]">تمرین در هفته</div>
          <div className="text-[10px] text-[var(--label-3)]">جلسات بدنسازی یا تمرین</div>
        </div>

        <div className="flex items-center gap-1">
          {[2, 3, 4, 5, 6].map(d => (
            <button
              key={d}
              type="button"
              onClick={() => onWorkoutDaysChange(d)}
              className={`w-7 h-7 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                workoutDays === d
                  ? 'bg-amber-500 text-white font-black shadow-xs'
                  : 'bg-[var(--surface)] text-[var(--label-2)] hover:bg-black/5'
              }`}
            >
              {toPersianDigits(d)}
            </button>
          ))}
        </div>
      </div>

      {/* 2. Protein Target per kg */}
      <div className="p-3.5 rounded-2xl bg-[var(--surface-sunken)] border border-black/5 dark:border-white/5 space-y-2">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs font-bold text-[var(--label)]">پروتئین روزانه</div>
            <div className="text-[10px] text-[var(--label-3)]">
              معادل <strong className="text-amber-600 dark:text-amber-400 font-bold">{toPersianDigits(totalProteinG)} گرم</strong> در روز
            </div>
          </div>
          <span className="text-xs font-black text-amber-600 dark:text-amber-400 tabular-nums">
            {proteinPerKg} g/kg
          </span>
        </div>

        {/* Protein Chips */}
        <div className="grid grid-cols-5 gap-1 pt-1">
          {[
            { p: 1.6, label: 'پایه' },
            { p: 1.8, label: 'فیتنس' },
            { p: 2.0, label: 'عضله' },
            { p: 2.2, label: 'کات' },
            { p: 2.4, label: 'الیت' },
          ].map(item => (
            <button
              key={item.p}
              type="button"
              onClick={() => onProteinPerKgChange(item.p)}
              className={`py-1 rounded-lg text-[11px] font-bold transition-all text-center border cursor-pointer ${
                proteinPerKg === item.p
                  ? 'bg-amber-500 text-white border-amber-500 font-black shadow-xs'
                  : 'bg-[var(--surface)] text-[var(--label-2)] border-black/5 dark:border-white/5 hover:bg-black/5'
              }`}
            >
              <div>{item.p}</div>
            </button>
          ))}
        </div>
      </div>

      {/* 3. Daily Water */}
      <div className="p-3.5 rounded-2xl bg-[var(--surface-sunken)] border border-black/5 dark:border-white/5 flex items-center justify-between gap-2">
        <div>
          <div className="text-xs font-bold text-[var(--label)]">آب مصرفی روزانه</div>
          <div className="text-[10px] text-[var(--label-3)]">
            حدود {toPersianDigits(waterLiters)} لیتر
          </div>
        </div>
        <div className="flex items-baseline gap-1">
          <input
            type="number"
            step="100"
            value={waterMl}
            onChange={e => onWaterMlChange(e.target.value)}
            className="w-16 text-xs font-black text-center text-[var(--label)] bg-transparent border-0 focus:outline-none tabular-nums"
          />
          <span className="text-[10px] font-bold text-[var(--label-3)]">ml</span>
        </div>
      </div>

      {/* 4. Daily Calories */}
      <div className="p-3.5 rounded-2xl bg-[var(--surface-sunken)] border border-black/5 dark:border-white/5 flex items-center justify-between gap-2">
        <div>
          <div className="text-xs font-bold text-[var(--label)]">کالری هدف روزانه</div>
          <div className="text-[10px] text-[var(--label-3)]">هدف انرژی رژیم غذایی</div>
        </div>
        <div className="flex items-baseline gap-1">
          <input
            type="number"
            step="50"
            value={calories}
            onChange={e => onCaloriesChange(e.target.value)}
            className="w-16 text-xs font-black text-center text-[var(--label)] bg-transparent border-0 focus:outline-none tabular-nums"
          />
          <span className="text-[10px] font-bold text-[var(--label-3)]">kcal</span>
        </div>
      </div>

      {/* 5. Sleep Hours */}
      <div className="p-3.5 rounded-2xl bg-[var(--surface-sunken)] border border-black/5 dark:border-white/5 flex items-center justify-between gap-2">
        <div>
          <div className="text-xs font-bold text-[var(--label)]">خواب شبانه</div>
          <div className="text-[10px] text-[var(--label-3)]">ریکاوری و استراحت</div>
        </div>
        <div className="flex items-center gap-1">
          {[6, 7, 8, 9].map(h => (
            <button
              key={h}
              type="button"
              onClick={() => onSleepHoursChange(h)}
              className={`w-7 h-7 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                Number(sleepHours) === h
                  ? 'bg-amber-500 text-white font-black shadow-xs'
                  : 'bg-[var(--surface)] text-[var(--label-2)] hover:bg-black/5'
              }`}
            >
              {toPersianDigits(h)}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
