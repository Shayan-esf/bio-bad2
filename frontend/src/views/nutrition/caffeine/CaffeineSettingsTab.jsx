import { useState, useMemo } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  DEFAULT_CAFFEINE_SETTINGS,
  calcCaffeineCutoff,
  formatTime24,
} from '@domains/nutrition/lib/caffeine/caffeine.js'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import CaffeineTimePicker24 from '@domains/today/features/caffeine/CaffeineTimePicker24.jsx'

export function CaffeineSettingsTab({ settings = DEFAULT_CAFFEINE_SETTINGS, onSave, isFa }) {
  const [bedtimeStr, setBedtimeStr] = useState(() => {
    const min = settings.bedtime ?? DEFAULT_CAFFEINE_SETTINGS.bedtime
    return `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`
  })

  const [wakeTimeStr, setWakeTimeStr] = useState(() => {
    const min = settings.wakeTime ?? DEFAULT_CAFFEINE_SETTINGS.wakeTime
    return `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`
  })

  const [bufferHours, setBufferHours] = useState(
    settings.bufferHours ?? DEFAULT_CAFFEINE_SETTINGS.bufferHours
  )
  const [halfLifeHours, setHalfLifeHours] = useState(
    settings.halfLifeHours ?? DEFAULT_CAFFEINE_SETTINGS.halfLifeHours
  )
  const [dailyGoal, setDailyGoal] = useState(
    settings.dailyGoal ?? DEFAULT_CAFFEINE_SETTINGS.dailyGoal
  )
  const [preWorkoutTarget, setPreWorkoutTarget] = useState(
    settings.preWorkoutTarget ?? DEFAULT_CAFFEINE_SETTINGS.preWorkoutTarget
  )
  const [cutoffReminder, setCutoffReminder] = useState(Boolean(settings.cutoffReminder))
  const [cutoffReminderLeadMin, setCutoffReminderLeadMin] = useState(
    Number(settings.cutoffReminderLeadMin) || 30
  )

  const liveCutoff = useMemo(() => {
    const [bh, bm] = bedtimeStr.split(':').map(Number)
    const bedMin = (bh || 23) * 60 + (bm || 30)
    return calcCaffeineCutoff(new Date(), {
      bedtime: bedMin,
      wakeTime: 7 * 60,
      bufferHours: Number(bufferHours),
    })
  }, [bedtimeStr, bufferHours])

  const handleSave = () => {
    const [bh, bm] = bedtimeStr.split(':').map(Number)
    const [wh, wm] = wakeTimeStr.split(':').map(Number)

    onSave({
      ...settings,
      bedtime: (bh || 23) * 60 + (bm || 30),
      wakeTime: (wh || 7) * 60 + (wm || 0),
      bufferHours: Number(bufferHours),
      halfLifeHours: Number(halfLifeHours),
      dailyGoal: Math.max(50, Number(dailyGoal) || 200),
      preWorkoutTarget: Math.max(50, Number(preWorkoutTarget) || 200),
      cutoffReminder,
      cutoffReminderLeadMin: Number(cutoffReminderLeadMin) || 30,
    })
  }

  return (
    <div className="flex flex-col gap-4">
      {/* 1. Live Cutoff Preview */}
      <section className="card coffee p-4">
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#A77450]/25 bg-[#A77450]/10 p-3.5">
          <div>
            <div className="text-xs font-extrabold text-[#A77450]">
              {isFa ? 'پایان پنجرهٔ مجاز مصرف امروز:' : 'Today Cutoff Time:'}
            </div>
            <div className="mt-0.5 text-[11px] text-(--label-2)">
              {isFa
                ? `${toPersianDigits(bufferHours)} ساعت پیش از ساعت خواب هدف`
                : `${bufferHours} hours prior to target bedtime`}
            </div>
          </div>
          <div className="text-xl font-black tabular-nums text-[#A77450]">
            {formatTime24(liveCutoff, isFa)}
          </div>
        </div>
      </section>

      {/* 2. Sleep Schedule & Buffer */}
      <section className="card coffee p-4">
        <div className="mb-3 flex items-center gap-2.5">
          <CardIcon name="moon" tone="coffee" size="sm" />
          <div>
            <h3 className="m-0 text-sm font-black text-(--label)">
              {isFa ? 'برنامهٔ خواب و فاصلهٔ ایمن' : 'Sleep Schedule & Cutoff Buffer'}
            </h3>
            <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">
              {isFa ? 'مبنای محاسبهٔ پنجرهٔ مجاز کافئین' : 'Drives your daily cutoff calculation'}
            </p>
          </div>
        </div>

        <div className="mb-4">
          <CaffeineTimePicker24
            value={bedtimeStr}
            onChange={setBedtimeStr}
            label={isFa ? 'ساعت خواب هدف' : 'Target Bedtime'}
          />
          <CaffeineTimePicker24
            value={wakeTimeStr}
            onChange={setWakeTimeStr}
            label={isFa ? 'ساعت بیداری' : 'Wakeup Time'}
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="text-xs font-bold text-(--label)">
              {isFa ? 'فاصلهٔ ایمن پیش از خواب' : 'Cutoff Buffer Before Sleep'}
            </label>
            <span className="text-xs font-black tabular-nums text-[#A77450]">
              {toPersianDigits(bufferHours)} {isFa ? 'ساعت' : 'hours'}
            </span>
          </div>
          <input
            type="range"
            min="6"
            max="12"
            step="1"
            value={bufferHours}
            onChange={e => setBufferHours(Number(e.target.value))}
            className="w-full accent-[#A77450]"
          />
          <p className="m-0 mt-1 text-[10.5px] text-(--label-2)">
            {isFa
              ? 'پیشنهاد بالینی: ۸ تا ۱۰ ساعت پیش از خواب برای حفظ کیفیت خواب عمیق و REM.'
              : 'Clinical guideline: 8–10 hours preserves slow-wave and REM sleep.'}
          </p>
        </div>
      </section>

      {/* 3. Metabolism & Targets */}
      <section className="card coffee p-4">
        <div className="mb-3 flex items-center gap-2.5">
          <CardIcon name="bolt" tone="coffee" size="sm" />
          <div>
            <h3 className="m-0 text-sm font-black text-(--label)">
              {isFa ? 'متابولیسم و سقف مصرف' : 'Metabolism & Daily Limits'}
            </h3>
            <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">
              {isFa ? 'تنظیم نیمه‌عمر تجزیه و سقف روزانه' : 'Half-life profile and daily cap'}
            </p>
          </div>
        </div>

        {/* Half-Life Selector */}
        <div className="mb-4">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-bold text-(--label)">
              {isFa ? 'نیمه‌عمر تجزیهٔ کافئین' : 'Caffeine Half-life'}
            </span>
            <span className="text-xs font-black tabular-nums text-[#A77450]">
              {toPersianDigits(halfLifeHours)} {isFa ? 'ساعت' : 'h'}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[
              { val: 4.5, fa: 'سریع (۴٫۵h)', en: 'Fast (4.5h)' },
              { val: 5.5, fa: 'استاندارد (۵٫۵h)', en: 'Standard (5.5h)' },
              { val: 7.0, fa: 'کند (۷h)', en: 'Slow (7h)' },
            ].map(m => {
              const active = halfLifeHours === m.val
              return (
                <button
                  key={m.val}
                  type="button"
                  onClick={() => setHalfLifeHours(m.val)}
                  className={`min-h-10 cursor-pointer rounded-xl border px-2 text-[11px] transition-colors ${
                    active
                      ? 'border-[#A77450] bg-[#A77450]/12 font-black text-[#A77450]'
                      : 'border-black/5 bg-(--surface-2) font-semibold text-(--label-2) dark:border-white/5'
                  }`}
                >
                  {isFa ? m.fa : m.en}
                </button>
              )
            })}
          </div>
        </div>

        {/* Daily Goal Presets */}
        <div className="mb-4">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-bold text-(--label)">
              {isFa ? 'سقف روزانه کافئین (mg)' : 'Daily Caffeine Cap (mg)'}
            </span>
            <span className="text-xs font-black tabular-nums text-[#A77450]">
              {toPersianDigits(dailyGoal)} mg
            </span>
          </div>
          <div className="mb-2 grid grid-cols-4 gap-1.5">
            {[150, 200, 300, 400].map(val => (
              <button
                key={val}
                type="button"
                onClick={() => setDailyGoal(val)}
                className={`min-h-9 cursor-pointer rounded-xl border text-xs font-extrabold tabular-nums transition-colors ${
                  Number(dailyGoal) === val
                    ? 'border-[#A77450] bg-[#A77450] text-white'
                    : 'border-black/5 bg-(--surface-2) text-(--label) dark:border-white/5'
                }`}
              >
                {toPersianDigits(val)}
              </button>
            ))}
          </div>
          <input
            type="number"
            min={50}
            max={600}
            step={10}
            value={dailyGoal}
            onChange={e => setDailyGoal(Number(e.target.value))}
            className="w-full rounded-xl border border-black/10 bg-(--surface-2) px-3 py-2.5 text-xs font-bold text-(--label) dark:border-white/10"
          />
        </div>

        {/* Pre-Workout Target */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-bold text-(--label)">
              {isFa ? 'دوز استاندارد پمپ قبل تمرین (mg)' : 'Pre-Workout Target Dose (mg)'}
            </span>
            <span className="text-xs font-black tabular-nums text-[#A77450]">
              {toPersianDigits(preWorkoutTarget)} mg
            </span>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {[150, 200, 250].map(val => (
              <button
                key={val}
                type="button"
                onClick={() => setPreWorkoutTarget(val)}
                className={`min-h-9 cursor-pointer rounded-xl border text-xs font-extrabold tabular-nums transition-colors ${
                  Number(preWorkoutTarget) === val
                    ? 'border-[#A77450] bg-[#A77450] text-white'
                    : 'border-black/5 bg-(--surface-2) text-(--label) dark:border-white/5'
                }`}
              >
                {toPersianDigits(val)} mg
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Cutoff Warning Reminder */}
      <section className="card p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h3 className="m-0 text-sm font-black text-(--label)">
              {isFa ? 'یادآور پایان پنجرهٔ کافئین' : 'Cutoff Warning Reminder'}
            </h3>
            <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">
              {isFa ? 'پیش از بسته شدن پنجرهٔ مجاز، اعلان یادآوری دریافت کن' : 'Get a heads-up before your caffeine cutoff closes'}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={cutoffReminder}
            onClick={() => setCutoffReminder(v => !v)}
            className={`relative h-7 w-12 shrink-0 cursor-pointer rounded-full transition-colors ${
              cutoffReminder ? 'bg-[#A77450]' : 'bg-black/15 dark:bg-white/20'
            }`}
            aria-label={isFa ? 'یادآور پایان پنجره کافئین' : 'Cutoff warning reminder'}
          >
            <span
              className={`absolute top-1 size-5 rounded-full bg-white shadow-sm transition-all ${
                cutoffReminder ? 'right-1' : 'right-6'
              }`}
            />
          </button>
        </div>

        {cutoffReminder && (
          <div className="mt-3 grid grid-cols-2 gap-2 border-t border-black/5 pt-3 dark:border-white/10">
            {[30, 60].map(mins => (
              <button
                key={mins}
                type="button"
                onClick={() => setCutoffReminderLeadMin(mins)}
                className={`min-h-9 cursor-pointer rounded-xl border text-xs font-extrabold tabular-nums ${
                  cutoffReminderLeadMin === mins
                    ? 'border-[#A77450] bg-[#A77450] text-white'
                    : 'border-black/5 bg-(--surface-2) text-(--label) dark:border-white/5'
                }`}
              >
                {isFa ? `${toPersianDigits(mins)} دقیقه قبل از کات‌آف` : `${mins} min before cutoff`}
              </button>
            ))}
          </div>
        )}
      </section>

      <button
        type="button"
        onClick={handleSave}
        className="flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#A77450] px-4 text-sm font-black text-white shadow-sm transition-colors hover:bg-[#926242] active:scale-[0.99]"
      >
        <Icon name="check" size={16} />
        <span>{isFa ? 'ذخیرهٔ تنظیمات کافئین' : 'Save Caffeine Settings'}</span>
      </button>
    </div>
  )
}
