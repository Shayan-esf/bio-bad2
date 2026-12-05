import { useState } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  HYDRATION_ACTIVITY_RATIOS,
  hydrationSmartTargets,
} from '@domains/nutrition/lib/hydration/hydration-model.js'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import { TextField } from '@shared/ui/controls.jsx'

export function HydrationSettingsTab({ S, update, toast, isFa }) {
  const initialMode = S?.hydrationGoalMode || (S?.hydrationGoal ? 'manual' : 'smart')
  const [mode, setMode] = useState(initialMode)

  const bwList = S?.bodyweight || []
  const lastBw = bwList.length > 0 ? bwList[bwList.length - 1]?.w : 75
  const [customWeight, setCustomWeight] = useState(String(S?.hydrationCustomWeight || lastBw || 75))
  const [ratio, setRatio] = useState(Number(S?.hydrationRatio) || 35)
  const [workoutAdd, setWorkoutAdd] = useState(S?.hydrationWorkoutAdd !== false)
  const [creatineAdd, setCreatineAdd] = useState(
    S?.hydrationCreatineAdd !== undefined
      ? !!S?.hydrationCreatineAdd
      : Number(S?.nutrition?.targets?.creatineTarget) > 0
  )
  const [hotWeather, setHotWeather] = useState(!!S?.hydrationHotWeather)

  const currentManual = S?.hydrationGoal || 3000
  const [manualVal, setManualVal] = useState(String(currentManual))
  const [defaultCupMl, setDefaultCupMl] = useState(Number(S?.hydrationDefaultCupMl) || 250)
  const [reminderEnabled, setReminderEnabled] = useState(Boolean(S?.hydrationReminder?.enabled))
  const [reminderInterval, setReminderInterval] = useState(Number(S?.hydrationReminder?.intervalHours) || 2)

  const { currentWeightNum, computedBaseTarget, computedWorkoutTarget } = hydrationSmartTargets({
    weight: customWeight,
    ratio,
    creatineAdd,
    hotWeather,
    workoutAdd,
  })

  const handleSave = () => {
    update(draft => {
      draft.hydrationGoalMode = mode
      draft.hydrationDefaultCupMl = Number(defaultCupMl) || 250
      draft.hydrationReminder = {
        enabled: reminderEnabled,
        intervalHours: Number(reminderInterval) || 2,
        startHour: 8,
        endHour: 21,
      }
      if (mode === 'smart') {
        draft.hydrationCustomWeight = Number(customWeight) || null
        draft.hydrationRatio = ratio
        draft.hydrationWorkoutAdd = workoutAdd
        draft.hydrationCreatineAdd = creatineAdd
        draft.hydrationHotWeather = hotWeather
        draft.hydrationGoal = computedBaseTarget
      } else {
        const num = Number(manualVal)
        if (num >= 1000) {
          draft.hydrationGoal = num
        }
      }
    })
    toast?.(isFa ? 'تنظیمات هدف مصرف آب ذخیره شد ✦' : 'Hydration target settings saved ✦')
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Mode Card */}
      <section className="card blue p-4" data-tone="blue">
        <div className="mb-3 flex items-center gap-2.5">
          <CardIcon name="slider" tone="blue" size="sm" />
          <div>
            <h3 className="m-0 text-sm font-black text-(--label)">
              {isFa ? 'روش محاسبهٔ هدف روزانه' : 'Daily Target Method'}
            </h3>
            <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">
              {isFa
                ? 'محاسبهٔ هوشمند بر اساس وزن و تمرین یا عدد ثابت دستی'
                : 'Physiological smart formula or fixed manual target'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-(--surface-2) p-1">
          <button
            type="button"
            onClick={() => setMode('smart')}
            className={`flex min-h-10 cursor-pointer items-center justify-center gap-1.5 rounded-lg text-xs font-extrabold transition-colors ${
              mode === 'smart'
                ? 'bg-sky-600 text-white shadow-sm'
                : 'text-(--label-2) hover:text-(--label)'
            }`}
          >
            <Icon name="sparkles" size={14} />
            <span>{isFa ? 'محاسبهٔ هوشمند' : 'Smart Formula'}</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('manual')}
            className={`flex min-h-10 cursor-pointer items-center justify-center gap-1.5 rounded-lg text-xs font-extrabold transition-colors ${
              mode === 'manual'
                ? 'bg-sky-600 text-white shadow-sm'
                : 'text-(--label-2) hover:text-(--label)'
            }`}
          >
            <Icon name="slider" size={14} />
            <span>{isFa ? 'مقدار دستی' : 'Manual Fixed'}</span>
          </button>
        </div>
      </section>

      {mode === 'smart' ? (
        <>
          {/* Bodyweight & Ratio */}
          <section className="card blue p-4" data-tone="blue">
            <div className="mb-3 flex items-center justify-between gap-2">
              <label className="text-xs font-black text-(--label)">
                {isFa ? 'وزن بدن برای محاسبه (کیلوگرم)' : 'Bodyweight for Formula (kg)'}
              </label>
              {lastBw && (
                <button
                  type="button"
                  onClick={() => setCustomWeight(String(lastBw))}
                  className="cursor-pointer border-0 bg-transparent p-0 text-[11px] font-bold text-sky-600 underline dark:text-sky-400"
                >
                  {isFa ? `همگام‌سازی: ${toPersianDigits(lastBw)} kg` : `Sync: ${lastBw} kg`}
                </button>
              )}
            </div>

            <div className="mb-4 flex items-center gap-2">
              <TextField
                type="number"
                value={customWeight}
                onChange={e => setCustomWeight(e.target.value)}
                placeholder="75"
                style={{ flex: 1 }}
              />
              <span className="text-xs font-bold text-(--label-2)">kg</span>
            </div>

            <div className="mb-2 text-xs font-black text-(--label)">
              {isFa ? 'ضریب مصرف بر اساس سطح تعریق و فعالیت' : 'Activity & Sweat Ratio'}
            </div>
            <div className="flex flex-col gap-2">
              {HYDRATION_ACTIVITY_RATIOS.map(item => {
                const selected = ratio === item.ratio
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setRatio(item.ratio)}
                    className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border p-3 text-start transition-colors ${
                      selected
                        ? 'border-sky-500/50 bg-sky-500/10'
                        : 'border-black/5 bg-(--surface-2) hover:border-sky-500/30 dark:border-white/5'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold text-(--label)">
                        {isFa ? item.labelFa : item.labelEn}
                      </div>
                      <div className="mt-0.5 text-[11px] text-(--label-2)">
                        {isFa ? item.descFa : item.labelEn}
                      </div>
                    </div>
                    {selected && (
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sky-600 text-white">
                        <Icon name="check" size={12} />
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </section>

          {/* Smart Modifiers */}
          <section className="card blue p-4" data-tone="blue">
            <div className="mb-3 flex items-center gap-2.5">
              <CardIcon name="bolt" tone="blue" size="sm" />
              <div>
                <h3 className="m-0 text-sm font-black text-(--label)">
                  {isFa ? 'تعدیل‌کننده‌های هوشمند' : 'Smart Modifiers'}
                </h3>
                <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">
                  {isFa ? 'افزودن خودکار بانس آب در شرایط خاص' : 'Automatic hydration bonuses'}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              {[
                {
                  checked: workoutAdd,
                  toggle: () => setWorkoutAdd(p => !p),
                  titleFa: '+۵۰۰ میلی‌لیتر در روزهای تمرین',
                  titleEn: '+500ml on Workout Days',
                  descFa: 'جبران خودکار مایعات از دست رفته در جلسات تمرینی ثبت‌شده',
                  descEn: 'Auto bonus on days with logged workouts',
                },
                {
                  checked: creatineAdd,
                  toggle: () => setCreatineAdd(p => !p),
                  titleFa: '+۴۰۰ میلی‌لیتر بابت مصرف کراتین',
                  titleEn: '+400ml for Creatine Use',
                  descFa: 'پشتیبانی از آبرسانی داخل سلولی هنگام مصرف کراتین',
                  descEn: 'Supports intracellular hydration with creatine',
                },
                {
                  checked: hotWeather,
                  toggle: () => setHotWeather(p => !p),
                  titleFa: '+۳۵۰ میلی‌لیتر در هوای گرم / تعریق بالا',
                  titleEn: '+350ml Hot Weather / Heavy Sweat',
                  descFa: 'جبران دفع تبخیری بیشتر در فصول گرم یا محیط خشک',
                  descEn: 'Compensates for warm climate sweat loss',
                },
              ].map((mod, idx) => (
                <div
                  key={idx}
                  onClick={mod.toggle}
                  className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-black/5 bg-(--surface-2) p-3 dark:border-white/5"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold text-(--label)">
                      {isFa ? mod.titleFa : mod.titleEn}
                    </div>
                    <div className="mt-0.5 text-[11px] text-(--label-2)">
                      {isFa ? mod.descFa : mod.descEn}
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={mod.checked}
                    onClick={e => {
                      e.stopPropagation()
                      mod.toggle()
                    }}
                    className={`relative h-7 w-12 shrink-0 cursor-pointer rounded-full transition-colors ${
                      mod.checked ? 'bg-sky-600' : 'bg-black/15 dark:bg-white/20'
                    }`}
                  >
                    <span
                      className={`absolute top-1 size-5 rounded-full bg-white shadow-sm transition-all ${
                        mod.checked ? 'right-1' : 'right-6'
                      }`}
                    />
                  </button>
                </div>
              ))}
            </div>

            {/* Live Formula Preview */}
            <div className="mt-4 rounded-2xl border border-sky-500/25 bg-sky-500/[0.08] p-3.5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-[11px] font-bold text-(--label-2)">
                    {isFa ? 'هدف محاسبه‌شده:' : 'Calculated Target:'}
                  </div>
                  <div className="mt-1 text-base font-black tabular-nums text-(--label)">
                    {toPersianDigits(computedBaseTarget)} ml
                    {workoutAdd && (
                      <span className="ms-1.5 text-xs font-bold text-sky-700 dark:text-sky-300">
                        ({toPersianDigits(computedWorkoutTarget)} ml {isFa ? 'روز تمرین' : 'workout'})
                      </span>
                    )}
                  </div>
                </div>
                <span className="rounded-full bg-sky-600 px-2.5 py-1 text-[10.5px] font-black text-white">
                  {isFa ? 'هوشمند ✦' : 'Smart ✦'}
                </span>
              </div>
              <div className="mt-2 border-t border-sky-500/15 pt-2 text-[10.5px] text-(--label-2)">
                {isFa
                  ? `فرمول: ${toPersianDigits(currentWeightNum)}kg × ${toPersianDigits(ratio)}ml${creatineAdd ? ' + ۴۰۰ml (کراتین)' : ''}${hotWeather ? ' + ۳۵۰ml (گرما)' : ''}${workoutAdd ? ' (+۵۰۰ml روز تمرین)' : ''}`
                  : `Formula: ${currentWeightNum}kg × ${ratio}ml${creatineAdd ? ' + 400ml' : ''}${hotWeather ? ' + 350ml' : ''}${workoutAdd ? ' (+500ml workout)' : ''}`}
              </div>
            </div>
          </section>
        </>
      ) : (
        <section className="card blue p-4" data-tone="blue">
          <div className="mb-3 text-xs font-black text-(--label)">
            {isFa ? 'انتخاب سریع یا ورود هدف ثابت (میلی‌لیتر)' : 'Quick Presets or Custom Target (ml)'}
          </div>
          <div className="mb-3 grid grid-cols-5 gap-1.5">
            {[2000, 2500, 3000, 3500, 4000].map(target => (
              <button
                key={target}
                type="button"
                onClick={() => setManualVal(String(target))}
                className={`min-h-10 cursor-pointer rounded-xl border text-xs font-extrabold tabular-nums transition-colors ${
                  manualVal === String(target)
                    ? 'border-sky-600 bg-sky-600 text-white'
                    : 'border-black/5 bg-(--surface-2) text-(--label) dark:border-white/5'
                }`}
              >
                {toPersianDigits(target)}
              </button>
            ))}
          </div>
          <TextField
            type="number"
            value={manualVal}
            onChange={e => setManualVal(e.target.value)}
            placeholder={isFa ? 'حجم به میلی‌لیتر (مثلاً ۳۰۰۰)' : 'Target in ml'}
          />
        </section>
      )}

      {/* Personal Cup Size & Smart Reminder */}
      <section className="card blue p-4" data-tone="blue">
        <div className="mb-3 flex items-center gap-2.5">
          <CardIcon name="cup" tone="blue" size="sm" />
          <div>
            <h3 className="m-0 text-sm font-black text-(--label)">
              {isFa ? 'لیوان شخصی و یادآور هوشمند' : 'Custom Cup & Smart Reminder'}
            </h3>
            <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">
              {isFa ? 'شخصی‌سازی دکمهٔ ثبت سریع و ریتم اعلان‌ها' : 'Customize your 1-tap glass size and reminders'}
            </p>
          </div>
        </div>

        <div className="mb-4">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-bold text-(--label)">
              {isFa ? 'اندازهٔ لیوان پیش‌فرض تو' : 'Default Glass Size'}
            </span>
            <span className="font-black tabular-nums text-sky-600 dark:text-sky-400">
              {toPersianDigits(defaultCupMl)} ml
            </span>
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {[200, 250, 300, 350].map(sz => (
              <button
                key={sz}
                type="button"
                onClick={() => setDefaultCupMl(sz)}
                className={`min-h-9 cursor-pointer rounded-xl border text-xs font-extrabold tabular-nums transition-colors ${
                  defaultCupMl === sz
                    ? 'border-sky-600 bg-sky-600 text-white'
                    : 'border-black/5 bg-(--surface-2) text-(--label) dark:border-white/5'
                }`}
              >
                {toPersianDigits(sz)} ml
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-black/5 bg-(--surface-2) p-3 dark:border-white/5">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-xs font-extrabold text-(--label)">
                {isFa ? 'یادآور منظم نوشیدن آب' : 'Periodic Hydration Reminder'}
              </div>
              <div className="mt-0.5 text-[11px] text-(--label-2)">
                {isFa ? 'یادآوری در بازهٔ ۸ صبح تا ۹ شب (اپ اندروید)' : 'Reminders between 08:00 and 21:00'}
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={reminderEnabled}
              onClick={() => setReminderEnabled(v => !v)}
              className={`relative h-7 w-12 shrink-0 cursor-pointer rounded-full transition-colors ${
                reminderEnabled ? 'bg-sky-600' : 'bg-black/15 dark:bg-white/20'
              }`}
              aria-label={isFa ? 'یادآور منظم نوشیدن آب' : 'Hydration reminder'}
            >
              <span
                className={`absolute top-1 size-5 rounded-full bg-white shadow-sm transition-all ${
                  reminderEnabled ? 'right-1' : 'right-6'
                }`}
              />
            </button>
          </div>

          {reminderEnabled && (
            <div className="mt-3 border-t border-black/5 pt-3 dark:border-white/10">
              <div className="mb-1.5 text-[11px] font-bold text-(--label-2)">
                {isFa ? 'فاصلهٔ بین یادآورها:' : 'Reminder interval:'}
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {[1, 1.5, 2, 3].map(h => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => setReminderInterval(h)}
                    className={`min-h-8 cursor-pointer rounded-lg border text-[11px] font-bold tabular-nums ${
                      reminderInterval === h
                        ? 'border-sky-600 bg-sky-600 text-white'
                        : 'border-black/5 bg-(--surface) text-(--label) dark:border-white/10'
                    }`}
                  >
                    {isFa ? `هر ${toPersianDigits(h)} س` : `${h}h`}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <button
        type="button"
        onClick={handleSave}
        className="flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-sky-600 px-4 text-sm font-black text-white shadow-sm transition-colors hover:bg-sky-700 active:scale-[0.99]"
      >
        <Icon name="check" size={16} />
        <span>{isFa ? 'ذخیرهٔ تنظیمات هیدراتاسیون' : 'Save Hydration Settings'}</span>
      </button>
    </div>
  )
}
