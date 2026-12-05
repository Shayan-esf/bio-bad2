import { useMemo, useState } from 'react'
import {
  ACTIVITY_LEVELS,
  GOAL_TYPES,
  MACRO_SPLITS,
  calculateMifflinStJeor,
  toFaNum,
} from '@domains/nutrition/features/calories/calorie-data.js'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'
import CalorieSyncCard from './CalorieSyncCard.jsx'

const BONUS_PRESETS = [150, 250, 350, 500]

export default function CalorieSettingsTab({
  profile,
  goals,
  onSaveGoals,
  syncWithRegimen,
  todayRegimenData,
  handleToggleSyncRegimen,
  syncPrefs = {},
  onToggleSyncPref,
  nav,
}) {
  const [goalMode, setGoalMode] = useState(goals?.mode === 'manual' ? 'manual' : 'smart')
  const [sex, setSex] = useState(profile?.sex || 'male')
  const [age, setAge] = useState(profile?.age || 27)
  const [heightCm, setHeightCm] = useState(profile?.heightCm || 178)
  const [weightKg, setWeightKg] = useState(profile?.weightKg || 78)
  const [activityLevel, setActivityLevel] = useState(profile?.activityLevel || 'moderate')
  const [goalType, setGoalType] = useState(goals?.goalType || 'loseSlow')
  const [macroSplit, setMacroSplit] = useState(goals?.macroSplit || 'balanced')

  // Manual override states
  const [manualKcal, setManualKcal] = useState(String(goals?.targetKcal || 2000))
  const [manualProtein, setManualProtein] = useState(String(goals?.proteinGrams || 120))
  const [manualCarbs, setManualCarbs] = useState(String(goals?.carbsGrams || 220))
  const [manualFat, setManualFat] = useState(String(goals?.fatGrams || 65))

  // Training day cycling, fiber & meal reminder
  const [trainingDayCycling, setTrainingDayCycling] = useState(Boolean(goals?.trainingDayCycling))
  const [trainingDayBonusKcal, setTrainingDayBonusKcal] = useState(String(goals?.trainingDayBonusKcal || 250))
  const [fiberGrams, setFiberGrams] = useState(String(goals?.fiberGrams || 25))
  const [mealReminderEnabled, setMealReminderEnabled] = useState(Boolean(goals?.mealReminderEnabled))

  const calc = useMemo(() => {
    return calculateMifflinStJeor({
      sex,
      age: Number(age) || 25,
      heightCm: Number(heightCm) || 175,
      weightKg: Number(weightKg) || 75,
      activityLevel,
      goalType,
      macroSplit,
    })
  }, [sex, age, heightCm, weightKg, activityLevel, goalType, macroSplit])

  const previewKcal = goalMode === 'manual' ? Math.max(800, Math.round(Number(manualKcal) || 2000)) : calc.targetKcal
  const previewProtein = goalMode === 'manual' ? Math.max(30, Math.round(Number(manualProtein) || 120)) : calc.proteinGrams
  const previewCarbs = goalMode === 'manual' ? Math.max(20, Math.round(Number(manualCarbs) || 200)) : calc.carbsGrams
  const previewFat = goalMode === 'manual' ? Math.max(20, Math.round(Number(manualFat) || 60)) : calc.fatGrams

  const totalMacroKcal = Math.max(1, previewProtein * 4 + previewCarbs * 4 + previewFat * 9)
  const previewSplit = {
    proteinPct: Math.round((previewProtein * 4 / totalMacroKcal) * 100),
    carbsPct: Math.round((previewCarbs * 4 / totalMacroKcal) * 100),
    fatPct: Math.round((previewFat * 9 / totalMacroKcal) * 100),
  }

  const handleSave = () => {
    onSaveGoals({
      profile: {
        sex,
        age: Number(age),
        heightCm: Number(heightCm),
        weightKg: Number(weightKg),
        activityLevel,
      },
      goals: {
        mode: goalMode,
        bmr: calc.bmr,
        tdee: calc.tdee,
        targetKcal: previewKcal,
        carbsGrams: previewCarbs,
        proteinGrams: previewProtein,
        fatGrams: previewFat,
        fiberGrams: Math.max(10, Math.round(Number(fiberGrams) || 25)),
        trainingDayCycling,
        trainingDayBonusKcal: Math.max(0, Math.round(Number(trainingDayBonusKcal) || 250)),
        mealReminderEnabled,
        goalType,
        macroSplit,
        goal: calc.goal,
        split: calc.split,
      },
    })
  }

  return (
    <div className="flex flex-col gap-3.5 [&_.card]:mb-0">
      {/* Coach Regimen Sync Card */}
      <CalorieSyncCard
        syncWithRegimen={syncWithRegimen}
        todayRegimenData={todayRegimenData}
        handleToggleSyncRegimen={handleToggleSyncRegimen}
        nav={nav}
      />

      {/* Cross-Module Auto-Sync Preferences */}
      {onToggleSyncPref && (
        <section className="card flex flex-col gap-2.5 p-4 sm:p-5" aria-label="همگام‌سازی با سایر بخش‌ها">
          <header className="flex items-start gap-2.5">
            <CardIcon name="sparkles" tone="emerald" size="sm" />
            <div className="min-w-0">
              <h3 className="m-0 text-sm font-black text-(--label)">همگام‌سازی خودکار با سایر بخش‌ها</h3>
              <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">انتخاب کنید کدام بخش‌ها در کالری، ماکرو و هشدارها لحاظ شوند</p>
            </div>
          </header>

          <div className="space-y-2">
            {[
              { key: 'supplements', label: 'پروتئین و کالری مکمل‌ها (وی، گینر، امگا۳)' },
              { key: 'caffeine', label: 'کالری پنهان نوشیدنی‌های کافئینی (لاته، انرژی‌زا)' },
              { key: 'restrictions', label: 'محدودیت‌های رژیم و آلرژی‌ها (هشدار تعارض)' },
              { key: 'fasting', label: 'وضعیت پنجره فستینگ و هشدار شکستن فست' },
              { key: 'glp1', label: 'قواعد ایمنی GLP-1 و زمان‌بندی داروها' },
              { key: 'hydration', label: 'بازخورد هوشمند آب‌رسانی و مکمل‌های حین تمرین' },
            ].map(item => {
              const checked = syncPrefs[item.key] ?? true
              return (
                <div key={item.key} className="flex items-center justify-between gap-3 rounded-xl bg-(--surface-2) px-3 py-2">
                  <span className="text-xs font-bold text-(--label)">{item.label}</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={checked}
                    aria-label={item.label}
                    onClick={() => onToggleSyncPref(item.key)}
                    className={`relative h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors ${
                      checked ? 'bg-emerald-600' : 'bg-black/15 dark:bg-white/20'
                    }`}
                  >
                    <span className={`absolute top-0.5 size-5 rounded-full bg-white shadow-sm transition-all ${checked ? 'right-0.5' : 'right-5.5'}`} />
                  </button>
                </div>
              )
            })}
          </div>
        </section>
      )}

      {goals?.isCoachLocked && (
        <div className="flex items-center gap-2 rounded-2xl border border-amber-500/30 bg-amber-500/12 p-3 text-xs text-amber-800 dark:text-amber-300">
          <Icon name="shield" size={16} className="shrink-0 text-amber-600" />
          <span className="font-bold">
            توجه: اهداف انرژی شما توسط {goals.coachName || 'مربی رسمی'} تجویز و قفل شده است.
          </span>
        </div>
      )}

      {/* Live Preview Summary */}
      <section className="rounded-2xl bg-gradient-to-bl from-emerald-600 to-teal-700 p-4 text-white shadow-md" aria-live="polite">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="text-[11px] font-bold text-emerald-100">
              {goalMode === 'manual' ? 'کالری هدف روزانه (دستی)' : 'کالری هدف روزانه'}
            </span>
            <div className="mt-1 flex items-baseline gap-1.5">
              <strong className="text-3xl font-black leading-none tabular-nums">
                {toFaNum(previewKcal)}
              </strong>
              <span className="text-xs font-medium text-emerald-100">کیلوکالری</span>
            </div>
          </div>

          <div className="flex flex-col items-end gap-1 text-[11px]">
            <span className="rounded-full bg-white/20 px-2.5 py-0.5 font-black tabular-nums">
              TDEE: {toFaNum(calc.tdee)}
            </span>
            <span className="text-emerald-100 tabular-nums">
              BMR: {toFaNum(calc.bmr)}
            </span>
          </div>
        </div>

        <div className="mt-3 flex h-1.5 overflow-hidden rounded-full bg-white/20" aria-hidden="true">
          <div className="bg-white" style={{ width: `${previewSplit.proteinPct}%` }} />
          <div className="bg-emerald-200" style={{ width: `${previewSplit.carbsPct}%` }} />
          <div className="bg-teal-300" style={{ width: `${previewSplit.fatPct}%` }} />
        </div>

        <div className="mt-3 grid grid-cols-3 gap-2 text-center">
          {[
            { label: 'پروتئین', grams: previewProtein, pct: previewSplit.proteinPct },
            { label: 'کربوهیدرات', grams: previewCarbs, pct: previewSplit.carbsPct },
            { label: 'چربی', grams: previewFat, pct: previewSplit.fatPct },
          ].map(macro => (
            <div key={macro.label} className="rounded-xl bg-white/12 px-2 py-2">
              <div className="text-sm font-black tabular-nums">{toFaNum(macro.grams)} گرم</div>
              <div className="mt-0.5 text-[10px] font-medium text-emerald-100">
                {macro.label} · {toFaNum(macro.pct)}٪
              </div>
            </div>
          ))}
        </div>

        {goalMode === 'smart' && calc.weeklyChangeKg !== 0 && (
          <div className="mt-3 flex items-center justify-center gap-1.5 rounded-xl bg-black/15 px-3 py-1.5 text-[11px] font-bold text-emerald-50">
            <span>تغییر برآوردی وزن:</span>
            <bdi dir="ltr" className="font-black tabular-nums">
              {calc.weeklyChangeKg > 0 ? '+' : ''}{toFaNum(calc.weeklyChangeKg)} kg
            </bdi>
            <span>در هفته</span>
          </div>
        )}
      </section>

      {/* Mode Switch: Smart Calculator vs Manual Direct Input */}
      <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-emerald-500/[0.08] p-1.5" role="group" aria-label="روش تعیین هدف کالری">
        {[
          ['smart', 'محاسبه هوشمند'],
          ['manual', 'تنظیم دستی مستقیم'],
        ].map(([mode, label]) => (
          <button
            key={mode}
            type="button"
            aria-pressed={goalMode === mode}
            onClick={() => setGoalMode(mode)}
            className={`min-h-10 cursor-pointer rounded-xl text-xs font-black transition-all ${
              goalMode === mode
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-(--label-2) hover:bg-emerald-500/10'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {goalMode === 'manual' ? (
        <section className="card flex flex-col gap-3 p-4 sm:p-5" aria-label="تنظیم دستی کالری و ماکرو">
          <header className="flex items-start gap-2.5">
            <CardIcon name="sliders" tone="emerald" size="sm" />
            <div className="min-w-0">
              <h3 className="m-0 text-sm font-black text-(--label)">تنظیم دستی کالری و ماکرو</h3>
              <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">اعداد دقیق برنامه غذایی یا تجویز پزشک/مربی را وارد کنید</p>
            </div>
          </header>

          <label className="block">
            <span className="mb-1 block text-xs font-bold text-(--label-2)">کالری هدف روزانه (کیلوکالری)</span>
            <input
              type="number"
              min={800}
              max={6000}
              step={50}
              inputMode="numeric"
              value={manualKcal}
              onChange={e => setManualKcal(e.target.value)}
              className="min-h-11 w-full rounded-xl border border-(--sep) bg-(--surface-2) px-3 text-center text-base font-black tabular-nums text-(--label) outline-none focus:border-emerald-500"
            />
          </label>

          <div className="grid grid-cols-3 gap-2">
            {[
              { label: 'پروتئین (گرم)', value: manualProtein, onChange: setManualProtein },
              { label: 'کربوهیدرات (گرم)', value: manualCarbs, onChange: setManualCarbs },
              { label: 'چربی (گرم)', value: manualFat, onChange: setManualFat },
            ].map(item => (
              <label key={item.label} className="block">
                <span className="mb-1 block text-[11px] font-bold text-(--label-2)">{item.label}</span>
                <input
                  type="number"
                  min={15}
                  max={600}
                  inputMode="numeric"
                  value={item.value}
                  onChange={e => item.onChange(e.target.value)}
                  className="min-h-11 w-full rounded-xl border border-(--sep) bg-(--surface-2) px-2 text-center text-sm font-black tabular-nums text-(--label) outline-none focus:border-emerald-500"
                />
              </label>
            ))}
          </div>
        </section>
      ) : (
        <>
          {/* 1. Body Profile */}
          <section className="card flex flex-col gap-3 p-4 sm:p-5">
            <header className="flex items-start gap-2.5">
              <CardIcon name="sliders" tone="emerald" size="sm" />
              <div className="min-w-0">
                <h3 className="m-0 text-sm font-black text-(--label)">مشخصات بدنی</h3>
                <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">مبنای محاسبه متابولیسم پایه (BMR)</p>
              </div>
            </header>

            <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-(--surface-2) p-1">
              {[
                ['male', 'مرد'],
                ['female', 'زن'],
              ].map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={sex === value}
                  onClick={() => setSex(value)}
                  className={`min-h-10 cursor-pointer rounded-lg text-xs font-black transition-all ${
                    sex === value
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-(--label-2) hover:text-(--label)'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'cal-set-age', label: 'سن', unit: 'سال', value: age, onChange: setAge, min: 14, max: 90 },
                { id: 'cal-set-height', label: 'قد', unit: 'سانتی‌متر', value: heightCm, onChange: setHeightCm, min: 120, max: 230 },
                { id: 'cal-set-weight', label: 'وزن', unit: 'کیلوگرم', value: weightKg, onChange: setWeightKg, min: 30, max: 250 },
              ].map(field => (
                <label key={field.id} htmlFor={field.id} className="block">
                  <span className="mb-1 block text-[11px] font-bold text-(--label-2)">
                    {field.label} <span className="text-[10px] opacity-75">({field.unit})</span>
                  </span>
                  <input
                    id={field.id}
                    type="number"
                    min={field.min}
                    max={field.max}
                    inputMode="decimal"
                    value={field.value}
                    onChange={e => field.onChange(e.target.value)}
                    className="min-h-11 w-full rounded-xl border border-(--sep) bg-(--surface-2) px-2 text-center text-sm font-black tabular-nums text-(--label) outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                  />
                </label>
              ))}
            </div>
          </section>

          {/* 2. Activity Level */}
          <section className="card flex flex-col gap-3 p-4 sm:p-5">
            <header className="flex items-start gap-2.5">
              <CardIcon name="bolt" tone="emerald" size="sm" />
              <div className="min-w-0">
                <h3 className="m-0 text-sm font-black text-(--label)">سطح فعالیت هفتگی</h3>
                <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">ضریب مصرف انرژی روزانه (TDEE)</p>
              </div>
            </header>

            <div className="space-y-1.5">
              {Object.values(ACTIVITY_LEVELS).map(act => {
                const active = activityLevel === act.id
                return (
                  <button
                    key={act.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setActivityLevel(act.id)}
                    className={`flex min-h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2 text-right text-xs transition-all ${
                      active
                        ? 'border-emerald-500/60 bg-emerald-500/12 font-black text-emerald-700 dark:text-emerald-300'
                        : 'border-(--sep) bg-(--surface-2) font-bold text-(--label-2) hover:text-(--label)'
                    }`}
                  >
                    <span>{act.labelFa}</span>
                    <span className={`shrink-0 rounded-lg px-2 py-0.5 text-[10.5px] font-bold tabular-nums ${
                      active ? 'bg-emerald-600/15 text-emerald-800 dark:text-emerald-200' : 'bg-(--surface-card) text-(--label-2)'
                    }`}>
                      ×{toFaNum(act.multiplier)}
                    </span>
                  </button>
                )
              })}
            </div>
          </section>

          {/* 3. Weight Goal */}
          <section className="card flex flex-col gap-3 p-4 sm:p-5">
            <header className="flex items-start gap-2.5">
              <CardIcon name="target" tone="emerald" size="sm" />
              <div className="min-w-0">
                <h3 className="m-0 text-sm font-black text-(--label)">هدف وزنی</h3>
                <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">میزان کسری یا مازاد کالری روزانه</p>
              </div>
            </header>

            <div className="grid grid-cols-2 gap-2">
              {Object.values(GOAL_TYPES).map(g => {
                const active = goalType === g.id
                return (
                  <button
                    key={g.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setGoalType(g.id)}
                    className={`min-h-14 cursor-pointer rounded-xl border p-2.5 text-center text-xs transition-all ${
                      active
                        ? 'border-emerald-600 bg-emerald-600 font-black text-white shadow-xs'
                        : 'border-(--sep) bg-(--surface-2) font-bold text-(--label-2) hover:text-(--label)'
                    }`}
                  >
                    <div>{g.labelFa}</div>
                    <div className={`mt-1 text-[10.5px] tabular-nums ${active ? 'text-emerald-100' : 'text-(--label-3)'}`}>
                      {g.kcalOffset === 0
                        ? 'تعادل کالری'
                        : `${g.kcalOffset > 0 ? '+' : ''}${toFaNum(g.kcalOffset)} کالری`}
                    </div>
                  </button>
                )
              })}
            </div>
          </section>

          {/* 4. Macro Split */}
          <section className="card flex flex-col gap-3 p-4 sm:p-5">
            <header className="flex items-start gap-2.5">
              <CardIcon name="apple" tone="emerald" size="sm" />
              <div className="min-w-0">
                <h3 className="m-0 text-sm font-black text-(--label)">ترکیب درشت‌مغذی‌ها</h3>
                <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">توزیع درصدی پروتئین، کربوهیدرات و چربی</p>
              </div>
            </header>

            <div className="space-y-1.5">
              {Object.values(MACRO_SPLITS).map(m => {
                const active = macroSplit === m.id
                return (
                  <button
                    key={m.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setMacroSplit(m.id)}
                    className={`flex min-h-12 w-full cursor-pointer flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2 text-right text-xs transition-all ${
                      active
                        ? 'border-emerald-500/60 bg-emerald-500/12 font-black text-emerald-700 dark:text-emerald-300'
                        : 'border-(--sep) bg-(--surface-2) font-bold text-(--label-2) hover:text-(--label)'
                    }`}
                  >
                    <span>{m.labelFa}</span>
                    <span className="flex items-center gap-1 text-[10px] font-bold tabular-nums text-(--label-2)">
                      <span className="rounded-md bg-(--surface-card) px-1.5 py-0.5">پ {toFaNum(m.proteinPct)}٪</span>
                      <span className="rounded-md bg-(--surface-card) px-1.5 py-0.5">ک {toFaNum(m.carbsPct)}٪</span>
                      <span className="rounded-md bg-(--surface-card) px-1.5 py-0.5">چ {toFaNum(m.fatPct)}٪</span>
                    </span>
                  </button>
                )
              })}
            </div>
          </section>
        </>
      )}

      {/* 5. Training vs Rest Day Calorie Cycling */}
      <section className="card flex flex-col gap-3 p-4 sm:p-5" aria-label="چرخه کالری روز تمرین">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-start gap-2.5">
            <CardIcon name="dumbbell" tone="emerald" size="sm" />
            <div className="min-w-0">
              <h3 className="m-0 text-sm font-black text-(--label)">چرخه کالری روز تمرین</h3>
              <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">افزایش خودکار کالری در روزهایی که تمرین ثبت می‌کنید</p>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={trainingDayCycling}
            aria-label="چرخه کالری روز تمرین"
            onClick={() => setTrainingDayCycling(v => !v)}
            className={`relative h-7 w-12 shrink-0 cursor-pointer rounded-full transition-colors ${
              trainingDayCycling ? 'bg-emerald-600' : 'bg-black/15 dark:bg-white/20'
            }`}
          >
            <span className={`absolute top-1 size-5 rounded-full bg-white shadow-sm transition-all ${trainingDayCycling ? 'right-1' : 'right-6'}`} />
          </button>
        </div>

        {trainingDayCycling && (
          <div className="space-y-2 border-t border-(--sep) pt-3">
            <div className="text-xs font-bold text-(--label-2)">مازاد کالری روز تمرین (کیلوکالری)</div>
            <div className="grid grid-cols-4 gap-1.5">
              {BONUS_PRESETS.map(val => (
                <button
                  key={val}
                  type="button"
                  aria-pressed={Number(trainingDayBonusKcal) === val}
                  onClick={() => setTrainingDayBonusKcal(String(val))}
                  className={`min-h-10 cursor-pointer rounded-xl border text-xs font-bold ${
                    Number(trainingDayBonusKcal) === val
                      ? 'border-emerald-600 bg-emerald-600 text-white'
                      : 'border-(--sep) bg-(--surface-2) text-(--label-2)'
                  }`}
                >
                  +{toFaNum(val)}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 6. Fiber Goal & Meal Reminder */}
      <section className="card flex flex-col gap-3 p-4 sm:p-5" aria-label="فیبر و یادآور وعده‌ها">
        <header className="flex items-start gap-2.5">
          <CardIcon name="bell" tone="emerald" size="sm" />
          <div className="min-w-0">
            <h3 className="m-0 text-sm font-black text-(--label)">هدف فیبر و یادآور ثبت وعده</h3>
            <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">همگام با بخش همیار تغذیه و GLP-1</p>
          </div>
        </header>

        <label className="flex items-center justify-between gap-3 rounded-xl bg-(--surface-2) px-3 py-2 text-xs font-bold">
          <span>هدف فیبر روزانه (گرم)</span>
          <input
            type="number"
            min={10}
            max={70}
            value={fiberGrams}
            onChange={e => setFiberGrams(e.target.value)}
            className="min-h-9 w-20 rounded-lg border border-(--sep) bg-(--surface-card) px-2 text-center text-xs font-black tabular-nums text-(--label)"
          />
        </label>

        <div className="flex items-center justify-between gap-3 rounded-xl bg-(--surface-2) px-3 py-2.5">
          <span className="text-xs font-bold text-(--label)">یادآور ثبت وعده‌های جاافتاده</span>
          <button
            type="button"
            role="switch"
            aria-checked={mealReminderEnabled}
            aria-label="یادآور ثبت وعده‌های جاافتاده"
            onClick={() => setMealReminderEnabled(v => !v)}
            className={`relative h-7 w-12 shrink-0 cursor-pointer rounded-full transition-colors ${
              mealReminderEnabled ? 'bg-emerald-600' : 'bg-black/15 dark:bg-white/20'
            }`}
          >
            <span className={`absolute top-1 size-5 rounded-full bg-white shadow-sm transition-all ${mealReminderEnabled ? 'right-1' : 'right-6'}`} />
          </button>
        </div>
      </section>

      {/* Save Goals Button */}
      <button
        type="button"
        onClick={handleSave}
        className="flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-4 text-sm font-black text-white shadow-md shadow-emerald-600/20 transition-all hover:bg-emerald-700 active:scale-[0.98]"
      >
        <Icon name="check" size={18} />
        <span>ذخیره اهداف و محاسبه برنامه</span>
      </button>
    </div>
  )
}
