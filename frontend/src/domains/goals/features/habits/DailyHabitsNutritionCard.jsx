import React from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'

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
    <div className="space-y-3.5">
      <div className="text-xs text-[var(--label-2)] leading-relaxed">
        عادات روزانه و مقادیر مصرف درشت‌مغذی‌ها برای دستیابی پایدار به هدف:
      </div>

      {/* 1. Workout Days per Week */}
      <div className="p-3.5 rounded-3xl bg-[var(--surface)] border border-black/5 dark:border-white/5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <CardIcon name="dumbbell" tone="blue" size="sm" />
          <div>
            <div className="text-xs font-black text-[var(--label)]">جلسات تمرین در هفته</div>
            <div className="text-[10.5px] text-[var(--label-3)]">تعداد جلسات با وزنه یا بدنسازی</div>
          </div>
        </div>
        <div className="flex items-center gap-1">
          {[2, 3, 4, 5, 6].map(d => (
            <button
              key={d}
              type="button"
              onClick={() => onWorkoutDaysChange(d)}
              className={`w-8 h-8 rounded-xl text-xs font-black transition-all cursor-pointer ${
                workoutDays === d
                  ? 'bg-amber-500 text-white shadow-xs'
                  : 'bg-[var(--surface-sunken)] text-[var(--label-2)] hover:bg-black/5 dark:hover:bg-white/5'
              }`}
            >
              {toPersianDigits(d)}
            </button>
          ))}
        </div>
      </div>

      {/* 2. Protein Target per kg */}
      <div className="p-3.5 rounded-3xl bg-[var(--surface)] border border-black/5 dark:border-white/5 space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <CardIcon name="flame" tone="emerald" size="sm" />
            <div>
              <div className="text-xs font-black text-[var(--label)]">هدف پروتئین روزانه</div>
              <div className="text-[10.5px] text-[var(--label-3)]">
                معادل <strong className="text-emerald-600 dark:text-emerald-400">{toPersianDigits(totalProteinG)} گرم</strong> در روز
              </div>
            </div>
          </div>
          <span className="text-xs font-black text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-xl border border-emerald-500/20 tabular-nums">
            {proteinPerKg} g/kg
          </span>
        </div>

        {/* Protein Chips */}
        <div className="grid grid-cols-5 gap-1.5 pt-1">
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
              className={`py-1.5 rounded-xl text-[11px] font-bold transition-all text-center border cursor-pointer ${
                proteinPerKg === item.p
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                  : 'bg-[var(--surface-sunken)] text-[var(--label-2)] border-black/5 dark:border-white/5 hover:bg-black/5'
              }`}
            >
              <div>{item.p}</div>
              <div className="text-[9px] opacity-80">{item.label}</div>
            </button>
          ))}
        </div>
      </div>

      {/* 3. Daily Water */}
      <div className="p-3.5 rounded-3xl bg-[var(--surface)] border border-black/5 dark:border-white/5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <CardIcon name="drop" tone="cyan" size="sm" />
          <div>
            <div className="text-xs font-black text-[var(--label)]">هدف مصرف آب روزانه</div>
            <div className="text-[10.5px] text-[var(--label-3)]">
              محاسبه فیزیولوژیک (~{toPersianDigits(waterLiters)} لیتر)
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <input
            type="number"
            step="100"
            value={waterMl}
            onChange={e => onWaterMlChange(e.target.value)}
            className="w-20 text-xs font-black px-2.5 py-1.5 rounded-xl bg-[var(--surface-sunken)] border border-black/10 dark:border-white/10 text-center text-[var(--label)] tabular-nums"
          />
          <span className="text-xs font-bold text-[var(--label-2)]">ml</span>
        </div>
      </div>

      {/* 4. Daily Calories */}
      <div className="p-3.5 rounded-3xl bg-[var(--surface)] border border-black/5 dark:border-white/5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <CardIcon name="calculator" tone="peach" size="sm" />
          <div>
            <div className="text-xs font-black text-[var(--label)]">سقف کالری مصرفی</div>
            <div className="text-[10.5px] text-[var(--label-3)]">انرژی ورودی متناسب با هدف متابولیک</div>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <input
            type="number"
            step="50"
            value={calories}
            onChange={e => onCaloriesChange(e.target.value)}
            className="w-24 text-xs font-black px-2.5 py-1.5 rounded-xl bg-[var(--surface-sunken)] border border-black/10 dark:border-white/10 text-center text-[var(--label)] tabular-nums"
          />
          <span className="text-xs font-bold text-[var(--label-2)]">kcal</span>
        </div>
      </div>

      {/* 5. Sleep Hours */}
      <div className="p-3.5 rounded-3xl bg-[var(--surface)] border border-black/5 dark:border-white/5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <CardIcon name="moon" tone="indigo" size="sm" />
          <div>
            <div className="text-xs font-black text-[var(--label)]">خواب و ریکاوری شبانه</div>
            <div className="text-[10.5px] text-[var(--label-3)]">ترشح هورمون رشد و بازیابی سیستم عصبی CNS</div>
          </div>
        </div>
        <div className="flex items-center gap-1">
          {[6, 7, 8, 9].map(h => (
            <button
              key={h}
              type="button"
              onClick={() => onSleepHoursChange(h)}
              className={`w-8 h-8 rounded-xl text-xs font-black transition-all cursor-pointer ${
                sleepHours === h
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-[var(--surface-sunken)] text-[var(--label-2)] hover:bg-black/5 dark:hover:bg-white/5'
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
