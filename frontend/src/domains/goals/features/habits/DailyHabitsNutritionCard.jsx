import React, { useState } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'

export default function DailyHabitsNutritionCard({
  currentWeight = 75,
  workoutDays,
  proteinPerKg,
  waterMl,
  calories,
  sleepHours,
  targetBedTime = '23:30',
  targetWakeTime = '07:30',
  maxCaffeineMg = 300,
  caffeineCutoffHoursBeforeSleep = 8,
  customHabits = [],
  onCustomHabitsChange,
  activityGoals = {},
  onActivityGoalsChange,
  onWorkoutDaysChange,
  onProteinPerKgChange,
  onWaterMlChange,
  onCaloriesChange,
  onSleepHoursChange,
  onTargetBedTimeChange,
  onTargetWakeTimeChange,
  onMaxCaffeineMgChange,
  onCaffeineCutoffChange,
}) {
  const [newHabit, setNewHabit] = useState('')
  const totalProteinG = Math.round((Number(currentWeight) || 75) * Number(proteinPerKg))
  const waterLiters = Math.round((Number(waterMl) / 1000) * 10) / 10
  const addHabit = event => {
    event.preventDefault()
    const labelFa = newHabit.trim()
    if (!labelFa || customHabits.some(item => item.labelFa?.trim() === labelFa)) return
    onCustomHabitsChange?.([...customHabits, { id: `custom_${Date.now()}`, labelFa, icon: 'sparkles', color: '#3B82F6' }])
    setNewHabit('')
  }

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
                  ? 'bg-blue-500 text-white font-black shadow-xs'
                  : 'bg-[var(--surface)] text-[var(--label-2)] hover:bg-black/5'
              }`}
            >
              {toPersianDigits(d)}
            </button>
          ))}
        </div>
      </div>

      <details className="rounded-2xl border border-blue-500/15 bg-blue-500/[0.04] p-3.5">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-xs font-black text-[var(--label)] marker:hidden">
          <span className="flex items-center gap-2"><Icon name="steps" size={17} className="text-blue-600 dark:text-blue-400" />هدف‌های حرکت روزانه</span>
          <Icon name="chevronDown" size={15} className="text-[var(--label-3)]" />
        </summary>
        <p className="my-2 text-[10px] leading-relaxed text-[var(--label-3)]">هدف‌های گام، مسافت و تحرک با صفحهٔ پایش فعالیت همگام می‌شوند.</p>
        <div className="grid grid-cols-2 gap-2">
          {[
            { key: 'steps', label: 'گام', unit: 'گام', min: 1000, max: 50000, step: 500 },
            { key: 'activeMinutes', label: 'زمان فعال', unit: 'دقیقه', min: 5, max: 300, step: 5 },
            { key: 'distance', label: 'مسافت', unit: 'کیلومتر', min: 0.5, max: 50, step: 0.5 },
            { key: 'calories', label: 'کالری فعالیت', unit: 'کیلوکالری', min: 50, max: 3000, step: 25 },
          ].map(item => <label key={item.key} className="rounded-xl bg-[var(--surface)] p-2.5">
            <span className="mb-1 block text-[10px] font-bold text-[var(--label-2)]">{item.label}</span>
            <span className="flex items-center gap-1">
              <input type="number" min={item.min} max={item.max} step={item.step} value={activityGoals[item.key] ?? ''} onChange={event => onActivityGoalsChange?.({ ...activityGoals, [item.key]: event.target.value })} className="w-full min-w-0 rounded-lg bg-[var(--surface-sunken)] px-2 py-1.5 text-center text-xs font-black text-[var(--label)] outline-none focus-visible:ring-2 focus-visible:ring-blue-500" />
              <span className="shrink-0 text-[9px] text-[var(--label-3)]">{item.unit}</span>
            </span>
          </label>)}
        </div>
      </details>

      {/* 2. Protein Target per kg */}
      <div className="p-3.5 rounded-2xl bg-[var(--surface-sunken)] border border-black/5 dark:border-white/5 space-y-2">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs font-bold text-[var(--label)]">پروتئین روزانه</div>
            <div className="text-[10px] text-[var(--label-3)]">
              معادل <strong className="text-blue-600 dark:text-blue-400 font-bold">{toPersianDigits(totalProteinG)} گرم</strong> در روز
            </div>
          </div>
          <span className="text-xs font-black text-blue-600 dark:text-blue-400 tabular-nums">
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
                  ? 'bg-blue-500 text-white border-blue-500 font-black shadow-xs'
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
                  ? 'bg-blue-500 text-white font-black shadow-xs'
                  : 'bg-[var(--surface)] text-[var(--label-2)] hover:bg-black/5'
              }`}
            >
              {toPersianDigits(h)}
            </button>
          ))}
        </div>
      </div>
      <section className="space-y-3 rounded-2xl border border-blue-500/15 bg-blue-500/[0.04] p-3.5" aria-labelledby="goal-recovery-title">
        <div className="flex items-center gap-2">
          <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-blue-500/10 text-blue-700 dark:text-blue-300"><Icon name="moon" size={16} /></span>
          <div className="min-w-0">
            <h4 id="goal-recovery-title" className="m-0 text-xs font-black text-[var(--label)]">{'\u0647\u062f\u0641 \u062e\u0648\u0627\u0628 \u0648 \u0645\u062f\u06cc\u0631\u06cc\u062a \u06a9\u0627\u0641\u0626\u06cc\u0646'}</h4>
            <p className="m-0 mt-0.5 text-[10px] leading-relaxed text-[var(--label-3)]">{'\u0633\u0627\u0639\u062a \u062e\u0648\u0627\u0628 \u0648 \u0633\u0642\u0641 \u0645\u0635\u0631\u0641 \u06a9\u0627\u0641\u0626\u06cc\u0646 \u0631\u0627 \u0628\u0631\u0627\u06cc \u0631\u06cc\u06a9\u0627\u0648\u0631\u06cc \u0645\u0646\u0627\u0633\u0628 \u0647\u062f\u0641\u200c\u06af\u0630\u0627\u0631\u06cc \u06a9\u0646.'}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <label className="min-w-0 rounded-xl bg-[var(--surface)] p-2.5">
            <span className="mb-1 block text-[10px] font-bold text-[var(--label-2)]">{'\u0633\u0627\u0639\u062a \u062e\u0648\u0627\u0628'}</span>
            <input type="time" value={targetBedTime} onChange={e => onTargetBedTimeChange(e.target.value)} aria-label={'\u0633\u0627\u0639\u062a \u062e\u0648\u0627\u0628'} className="w-full min-w-0 rounded-lg bg-[var(--surface-sunken)] px-2 py-2 text-sm font-bold text-[var(--label)] outline-none focus-visible:ring-2 focus-visible:ring-blue-500" />
          </label>
          <label className="min-w-0 rounded-xl bg-[var(--surface)] p-2.5">
            <span className="mb-1 block text-[10px] font-bold text-[var(--label-2)]">{'\u0633\u0627\u0639\u062a \u0628\u06cc\u062f\u0627\u0631\u06cc'}</span>
            <input type="time" value={targetWakeTime} onChange={e => onTargetWakeTimeChange(e.target.value)} aria-label={'\u0633\u0627\u0639\u062a \u0628\u06cc\u062f\u0627\u0631\u06cc'} className="w-full min-w-0 rounded-lg bg-[var(--surface-sunken)] px-2 py-2 text-sm font-bold text-[var(--label)] outline-none focus-visible:ring-2 focus-visible:ring-blue-500" />
          </label>
        </div>
        <div className="grid grid-cols-[1fr_auto] items-center gap-2 rounded-xl bg-[var(--surface)] p-2.5">
          <label htmlFor="goal-max-caffeine" className="min-w-0">
            <span className="block text-[10px] font-bold text-[var(--label-2)]">{'\u0633\u0642\u0641 \u06a9\u0627\u0641\u0626\u06cc\u0646 \u0631\u0648\u0632\u0627\u0646\u0647'}</span>
            <span className="mt-0.5 block text-[9px] text-[var(--label-3)]">{'\u0645\u06cc\u0644\u06cc\u200c\u06af\u0631\u0645 \u062f\u0631 \u0631\u0648\u0632'}</span>
          </label>
          <div className="flex items-center gap-1"><input id="goal-max-caffeine" type="number" min="0" max="800" step="25" value={maxCaffeineMg} onChange={e => onMaxCaffeineMgChange(e.target.value)} className="w-16 rounded-lg bg-[var(--surface-sunken)] px-2 py-2 text-center text-sm font-black tabular-nums text-[var(--label)] outline-none focus-visible:ring-2 focus-visible:ring-blue-500" /><span className="text-[10px] font-bold text-[var(--label-3)]">mg</span></div>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-bold text-[var(--label-2)]">{'\u0641\u0627\u0635\u0644\u0647 \u06a9\u0627\u0641\u0626\u06cc\u0646 \u062a\u0627 \u062e\u0648\u0627\u0628'}</span>
          <div className="flex items-center gap-1" role="group" aria-label={'\u0641\u0627\u0635\u0644\u0647 \u06a9\u0627\u0641\u0626\u06cc\u0646 \u062a\u0627 \u062e\u0648\u0627\u0628'}>
            {[4, 6, 8, 10].map(hours => <button key={hours} type="button" aria-pressed={Number(caffeineCutoffHoursBeforeSleep) === hours} onClick={() => onCaffeineCutoffChange(hours)} className={`min-h-8 rounded-lg px-2 text-[10px] font-bold transition-colors ${Number(caffeineCutoffHoursBeforeSleep) === hours ? 'bg-blue-600 text-white' : 'bg-[var(--surface)] text-[var(--label-2)] hover:bg-blue-500/10'}`}>{toPersianDigits(hours)}h</button>)}
          </div>
        </div>
      </section>
      <section className="space-y-3 rounded-2xl border border-blue-500/15 bg-blue-500/[0.04] p-3.5" aria-labelledby="goal-custom-habits-title">
        <div className="flex items-center gap-2">
          <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-blue-500/10 text-blue-700 dark:text-blue-300"><Icon name="sparkles" size={16} /></span>
          <div>
            <h4 id="goal-custom-habits-title" className="m-0 text-xs font-black text-[var(--label)]">عادت‌های شخصی</h4>
            <p className="m-0 mt-0.5 text-[10px] text-[var(--label-3)]">کارهایی که می‌خواهی هر روز پیگیری کنی.</p>
          </div>
        </div>
        {customHabits.length > 0 && <ul className="m-0 space-y-1.5 p-0 list-none">
          {customHabits.map((habit, index) => <li key={habit.id || `${habit.labelFa || habit.label}-${index}`} className="flex min-h-10 items-center justify-between gap-2 rounded-xl bg-[var(--surface)] px-3 text-xs font-bold text-[var(--label)]">
            <span className="min-w-0 truncate">{habit.labelFa || habit.label}</span>
            <button type="button" onClick={() => onCustomHabitsChange?.(customHabits.filter((_, entryIndex) => entryIndex !== index))} aria-label={`حذف ${habit.labelFa || habit.label}`} className="grid size-8 shrink-0 place-items-center rounded-lg text-[var(--label-3)] hover:bg-red-500/10 hover:text-red-600"><Icon name="trash" size={14} /></button>
          </li>)}
        </ul>}
        <form onSubmit={addHabit} className="flex gap-2">
          <input value={newHabit} onChange={event => setNewHabit(event.target.value)} maxLength={60} placeholder="مثلاً پیاده‌روی کوتاه" aria-label="نام عادت جدید" className="min-h-10 min-w-0 flex-1 rounded-xl border border-blue-500/15 bg-[var(--surface)] px-3 text-xs text-[var(--label)] outline-none focus-visible:ring-2 focus-visible:ring-blue-500" />
          <button type="submit" disabled={!newHabit.trim()} className="min-h-10 shrink-0 rounded-xl bg-blue-600 px-3 text-xs font-bold text-white disabled:opacity-40">افزودن</button>
        </form>
      </section>
    </div>
  )
}
