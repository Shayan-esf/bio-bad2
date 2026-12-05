import { useMemo, useState } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  calcDrinkBedtimeImpact,
  formatTime24,
  SLEEP_THRESHOLD_MG,
} from '@domains/nutrition/lib/caffeine/caffeine.js'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'

const WORKOUT_SLOTS = [
  { labelFa: 'صبح ۹:۰۰', labelEn: '9:00 AM', hour: 9, min: 0 },
  { labelFa: 'ظهر ۱۴:۰۰', labelEn: '2:00 PM', hour: 14, min: 0 },
  { labelFa: 'عصر ۱۷:۳۰', labelEn: '5:30 PM', hour: 17, min: 30 },
  { labelFa: 'شب ۲۰:۰۰', labelEn: '8:00 PM', hour: 20, min: 0 },
]

export default function CaffeinePreWorkoutCard({
  entries = [],
  settings,
  dayDate,
  isFa = true,
  onSaveEntry,
}) {
  const [slotIdx, setSlotIdx] = useState(2) // default 17:30 afternoon workout
  const num = n => (isFa ? toPersianDigits(String(n)) : String(n))
  const doseMg = Number(settings?.preWorkoutTarget || 200)

  const plan = useMemo(() => {
    const slot = WORKOUT_SLOTS[slotIdx] || WORKOUT_SLOTS[2]
    const workoutDate = new Date(dayDate)
    workoutDate.setHours(slot.hour, slot.min, 0, 0)
    const takeAt = new Date(workoutDate.getTime() - 45 * 60 * 1000)
    const impact = calcDrinkBedtimeImpact(doseMg, takeAt, dayDate, settings, entries)
    return {
      workoutDate,
      takeAt,
      takeAtStr: formatTime24(takeAt, isFa),
      workoutStr: formatTime24(workoutDate, isFa),
      impact,
    }
  }, [slotIdx, dayDate, doseMg, settings, entries, isFa])

  const isSafe = plan.impact.totalAtBed <= SLEEP_THRESHOLD_MG

  const handleLogPreWorkout = () => {
    onSaveEntry({
      drinkId: 'pre_workout',
      name: isFa ? 'پمپ / مکمل قبل تمرین' : 'Pre-Workout Booster',
      kind: 'pre_workout',
      serving: isFa ? 'یک اسکوپ' : '1 scoop',
      mgPerServing: doseMg,
      servings: 1,
      mg: doseMg,
      at: new Date().toISOString(),
      note: isFa ? `تمرین ساعت ${plan.workoutStr}` : `Workout ${plan.workoutStr}`,
    })
  }

  return (
    <section className="card mb-4 p-4" aria-label={isFa ? 'زمان‌بندی پمپ قبل تمرین' : 'Pre-workout optimizer'}>
      <header className="mb-3 flex items-center gap-2.5">
        <CardIcon name="dumbbell" tone="amber" size="md" />
        <div className="min-w-0 flex-1">
          <h3 className="m-0 text-sm font-black text-(--label)">
            {isFa ? 'برنامه‌ریز پمپ قبل تمرین' : 'Pre-Workout Timing Optimizer'}
          </h3>
          <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">
            {isFa
              ? `اوج اثر ۴۵ دقیقه پس از مصرف · دوز هدف: ${num(doseMg)} mg`
              : `Peak plasma at 45 min · Target dose: ${doseMg}mg`}
          </p>
        </div>
      </header>

      {/* Workout Time Selector */}
      <div className="mb-3">
        <div className="mb-1.5 text-[11px] font-bold text-(--label-2)">
          {isFa ? 'ساعت تمرین امروزت کی است؟' : 'When is your workout?'}
        </div>
        <div className="grid grid-cols-4 gap-1.5">
          {WORKOUT_SLOTS.map((slot, idx) => {
            const active = idx === slotIdx
            return (
              <button
                key={slot.hour}
                type="button"
                onClick={() => setSlotIdx(idx)}
                className={`min-h-10 cursor-pointer rounded-xl border px-1.5 text-[11px] font-bold transition-colors ${
                  active
                    ? 'border-amber-500/60 bg-amber-500/15 text-amber-700 dark:text-amber-300'
                    : 'border-black/5 bg-(--surface-2) text-(--label-2) hover:border-amber-500/30 dark:border-white/5'
                }`}
              >
                {isFa ? slot.labelFa : slot.labelEn}
              </button>
            )
          })}
        </div>
      </div>

      {/* Recommendation Box */}
      <div
        className={`mb-3 rounded-xl border p-3 ${
          isSafe
            ? 'border-emerald-500/20 bg-emerald-500/[0.07]'
            : 'border-amber-500/25 bg-amber-500/[0.08]'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <span
            className={`text-xs font-black ${
              isSafe ? 'text-emerald-700 dark:text-emerald-300' : 'text-amber-700 dark:text-amber-300'
            }`}
          >
            {isSafe
              ? (isFa ? `✓ بهترین زمان مصرف: ساعت ${plan.takeAtStr}` : `Best intake: ${plan.takeAtStr}`)
              : (isFa ? `⚠️ مصرف در ${plan.takeAtStr} خواب را مختل می‌کند` : `⚠️ Taking at ${plan.takeAtStr} affects sleep`)}
          </span>
          <span className="shrink-0 rounded-lg bg-black/5 px-2 py-0.5 text-[10.5px] font-extrabold tabular-nums text-(--label) dark:bg-white/10">
            {isFa ? `خواب: ~${num(plan.impact.totalAtBed)} mg` : `Bed: ~${plan.impact.totalAtBed}mg`}
          </span>
        </div>
        <p className="m-0 mt-1.5 text-[11px] leading-relaxed text-(--label-2)">
          {isSafe
            ? (isFa
                ? `با مصرف ${num(doseMg)} میلی‌گرم در ساعت ${plan.takeAtStr}، موقع شروع تمرین در اوج تمرکز هستی و تا زمان خواب به زیر ۵۰ میلی‌گرم می‌رسد.`
                : `Taking ${doseMg}mg at ${plan.takeAtStr} peaks right at workout start while clearing below 50mg by bedtime.`)
            : (isFa
                ? `چون تمرین دیرهنگام است، دوز کامل ${num(doseMg)} mg باعث باقی‌ماندن ${num(plan.impact.totalAtBed)} mg هنگام خواب می‌شود. نصف اسکوپ یا پمپ بدون محرک (Stim-Free) بهتر است.`
                : `Late workout with full ${doseMg}mg leaves ${plan.impact.totalAtBed}mg at bedtime. Consider half-scoop or stim-free pre-workout.`)}
        </p>
      </div>

      <button
        type="button"
        onClick={handleLogPreWorkout}
        className="flex min-h-11 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-amber-500/35 bg-amber-500/12 px-4 py-2 text-xs font-black text-amber-700 transition-colors hover:bg-amber-500/20 dark:text-amber-300"
      >
        <Icon name="plus" size={15} />
        <span>{isFa ? `ثبت پمپ تمرین (+${num(doseMg)} mg)` : `Log Pre-Workout (+${doseMg}mg)`}</span>
      </button>
    </section>
  )
}
