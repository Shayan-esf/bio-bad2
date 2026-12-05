import { useEffect, useId, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion } from 'framer-motion'
import {
  ACTIVITY_LEVELS,
  GOAL_TYPES,
  MACRO_SPLITS,
  calculateMifflinStJeor,
  toFaNum,
} from '@domains/nutrition/features/calories/calorie-data.js'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'

export default function GoalsSheet({
  initialProfile,
  initialGoals,
  onClose,
  onSave,
}) {
  const titleId = useId()
  const [sex, setSex] = useState(initialProfile?.sex || 'male')
  const [age, setAge] = useState(initialProfile?.age || 27)
  const [heightCm, setHeightCm] = useState(initialProfile?.heightCm || 178)
  const [weightKg, setWeightKg] = useState(initialProfile?.weightKg || 78)
  const [activityLevel, setActivityLevel] = useState(
    initialProfile?.activityLevel || 'moderate'
  )
  const [goalType, setGoalType] = useState(
    initialGoals?.goalType || 'loseSlow'
  )
  const [macroSplit, setMacroSplit] = useState(
    initialGoals?.macroSplit || 'balanced'
  )

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [])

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

  const activeSplit = MACRO_SPLITS[macroSplit] || MACRO_SPLITS.balanced

  const handleSave = () => {
    onSave({
      profile: {
        sex,
        age: Number(age),
        heightCm: Number(heightCm),
        weightKg: Number(weightKg),
        activityLevel,
      },
      goals: {
        bmr: calc.bmr,
        tdee: calc.tdee,
        targetKcal: calc.targetKcal,
        carbsGrams: calc.carbsGrams,
        proteinGrams: calc.proteinGrams,
        fatGrams: calc.fatGrams,
        goalType,
        macroSplit,
        goal: calc.goal,
        split: calc.split,
      },
    })
    onClose()
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[1000] flex items-end justify-center bg-black/60 backdrop-blur-xs select-none sm:items-center sm:p-4"
      dir="rtl"
      onClick={event => {
        if (event.target === event.currentTarget) onClose?.()
      }}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onKeyDown={event => {
          if (event.key === 'Escape') onClose?.()
        }}
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 40 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        className="flex max-h-[94dvh] w-full flex-col overflow-hidden rounded-t-3xl bg-(--surface-1) text-(--label) shadow-2xl sm:max-h-[min(90dvh,800px)] sm:max-w-lg sm:rounded-3xl sm:border sm:border-(--sep)"
      >
        {/* Mobile Handle */}
        <div className="flex shrink-0 justify-center pt-2.5 sm:hidden" aria-hidden="true">
          <span className="h-1 w-10 rounded-full bg-black/15 dark:bg-white/20" />
        </div>

        {/* Header */}
        <header className="flex shrink-0 items-center justify-between gap-3 border-b border-(--sep) px-4 py-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-2.5">
            <CardIcon name="sliders" tone="emerald" size="md" />
            <div className="min-w-0">
              <h2 id={titleId} className="m-0 truncate text-base font-black leading-tight text-(--label)">
                اهداف کالری و ماکرو
              </h2>
              <p className="m-0 mt-0.5 truncate text-[11px] font-medium text-(--label-2)">
                محاسبه BMR، TDEE و سهم درشت‌مغذی‌ها
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="بستن"
            className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-(--surface-2) text-(--label-2) transition-colors hover:text-(--label)"
          >
            <Icon name="xmark" size={16} />
          </button>
        </header>

        {/* Scrollable Form Content */}
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4 sm:px-5">
          {/* Coach Locked Alert Banner */}
          {initialGoals?.isCoachLocked && (
            <div className="flex items-center gap-2 rounded-2xl border border-amber-500/30 bg-amber-500/12 p-3 text-xs text-amber-800 dark:text-amber-300">
              <Icon name="shield" size={16} className="shrink-0 text-amber-600" />
              <span className="font-bold">
                توجه: اهداف انرژی شما توسط {initialGoals.coachName || 'مربی رسمی'} تجویز و قفل شده است.
              </span>
            </div>
          )}

          {/* Live Results Summary Card */}
          <section className="rounded-2xl bg-gradient-to-bl from-emerald-600 to-teal-700 p-4 text-white shadow-md" aria-live="polite">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[11px] font-bold text-emerald-100">کالری هدف روزانه</span>
                <div className="mt-1 flex items-baseline gap-1.5">
                  <strong className="text-3xl font-black leading-none tabular-nums">
                    {toFaNum(calc.targetKcal)}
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

            {/* Visual Macro Proportion Bar */}
            <div className="mt-3 flex h-1.5 overflow-hidden rounded-full bg-white/20" aria-hidden="true">
              <div className="bg-white" style={{ width: `${activeSplit.proteinPct}%` }} />
              <div className="bg-emerald-200" style={{ width: `${activeSplit.carbsPct}%` }} />
              <div className="bg-teal-300" style={{ width: `${activeSplit.fatPct}%` }} />
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2 text-center">
              {[
                { label: 'پروتئین', grams: calc.proteinGrams, pct: activeSplit.proteinPct },
                { label: 'کربوهیدرات', grams: calc.carbsGrams, pct: activeSplit.carbsPct },
                { label: 'چربی', grams: calc.fatGrams, pct: activeSplit.fatPct },
              ].map(macro => (
                <div key={macro.label} className="rounded-xl bg-white/12 px-2 py-2">
                  <div className="text-sm font-black tabular-nums">{toFaNum(macro.grams)} گرم</div>
                  <div className="mt-0.5 text-[10px] font-medium text-emerald-100">
                    {macro.label} · {toFaNum(macro.pct)}٪
                  </div>
                </div>
              ))}
            </div>

            {calc.weeklyChangeKg !== 0 && (
              <div className="mt-3 flex items-center justify-center gap-1.5 rounded-xl bg-black/15 px-3 py-1.5 text-[11px] font-bold text-emerald-50">
                <span>تغییر برآوردی وزن:</span>
                <bdi dir="ltr" className="font-black tabular-nums">
                  {calc.weeklyChangeKg > 0 ? '+' : ''}{toFaNum(calc.weeklyChangeKg)} kg
                </bdi>
                <span>در هفته</span>
              </div>
            )}
          </section>

          {/* 1. Biological Profile */}
          <section className="space-y-3 rounded-2xl border border-(--sep) bg-(--surface-2)/50 p-3.5">
            <div>
              <h3 className="m-0 text-xs font-black text-(--label)">مشخصات بدنی</h3>
              <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">مبنای محاسبه متابولیسم پایه</p>
            </div>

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
                { id: 'goals-age', label: 'سن', unit: 'سال', value: age, onChange: setAge, min: 14, max: 90 },
                { id: 'goals-height', label: 'قد', unit: 'سانتی‌متر', value: heightCm, onChange: setHeightCm, min: 120, max: 230 },
                { id: 'goals-weight', label: 'وزن', unit: 'کیلوگرم', value: weightKg, onChange: setWeightKg, min: 30, max: 250 },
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
                    className="min-h-11 w-full rounded-xl border border-(--sep) bg-(--surface-card) px-2 text-center text-sm font-black tabular-nums text-(--label) outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                  />
                </label>
              ))}
            </div>
          </section>

          {/* 2. Activity Level */}
          <section className="space-y-2.5 rounded-2xl border border-(--sep) bg-(--surface-2)/50 p-3.5">
            <div>
              <h3 className="m-0 text-xs font-black text-(--label)">سطح فعالیت هفتگی</h3>
              <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">ضریب مصرف انرژی روزانه (TDEE)</p>
            </div>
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
                        : 'border-(--sep) bg-(--surface-card) font-bold text-(--label-2) hover:text-(--label)'
                    }`}
                  >
                    <span>{act.labelFa}</span>
                    <span className={`shrink-0 rounded-lg px-2 py-0.5 text-[10.5px] font-bold tabular-nums ${
                      active ? 'bg-emerald-600/15 text-emerald-800 dark:text-emerald-200' : 'bg-(--surface-2) text-(--label-2)'
                    }`}>
                      ×{toFaNum(act.multiplier)}
                    </span>
                  </button>
                )
              })}
            </div>
          </section>

          {/* 3. Goal Type */}
          <section className="space-y-2.5 rounded-2xl border border-(--sep) bg-(--surface-2)/50 p-3.5">
            <div>
              <h3 className="m-0 text-xs font-black text-(--label)">هدف وزنی</h3>
              <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">میزان کسری یا مازاد کالری روزانه</p>
            </div>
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
                        : 'border-(--sep) bg-(--surface-card) font-bold text-(--label-2) hover:text-(--label)'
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
          <section className="space-y-2.5 rounded-2xl border border-(--sep) bg-(--surface-2)/50 p-3.5">
            <div>
              <h3 className="m-0 text-xs font-black text-(--label)">ترکیب درشت‌مغذی‌ها</h3>
              <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">توزیع درصدی پروتئین، کربوهیدرات و چربی</p>
            </div>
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
                        : 'border-(--sep) bg-(--surface-card) font-bold text-(--label-2) hover:text-(--label)'
                    }`}
                  >
                    <span>{m.labelFa}</span>
                    <span className="flex items-center gap-1 text-[10px] font-bold tabular-nums text-(--label-2)">
                      <span className="rounded-md bg-(--surface-2) px-1.5 py-0.5">پ {toFaNum(m.proteinPct)}٪</span>
                      <span className="rounded-md bg-(--surface-2) px-1.5 py-0.5">ک {toFaNum(m.carbsPct)}٪</span>
                      <span className="rounded-md bg-(--surface-2) px-1.5 py-0.5">چ {toFaNum(m.fatPct)}٪</span>
                    </span>
                  </button>
                )
              })}
            </div>
          </section>
        </div>

        {/* Sticky Footer Confirm — Always above bottom edge & covers navbar */}
        <footer className="shrink-0 border-t border-(--sep) bg-(--surface-1) px-4 pt-3 pb-[max(16px,env(safe-area-inset-bottom))] sm:px-5 sm:pb-4">
          <button
            type="button"
            onClick={handleSave}
            className="flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-4 text-sm font-black text-white shadow-md shadow-emerald-600/20 transition-all hover:bg-emerald-700 active:scale-[0.98]"
          >
            <Icon name="check" size={18} />
            <span>ذخیره اهداف و محاسبه برنامه</span>
          </button>
        </footer>
      </motion.div>
    </div>,
    document.body
  )
}
