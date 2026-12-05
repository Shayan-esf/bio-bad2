import { useState, useMemo } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  ACTIVITY_LEVELS,
  DIET_GOAL_PRESETS,
  deriveAgeFromBirthDate,
  calculateTdeeAndMacros,
} from '@domains/nutrition/lib/diet/diet-tools-model.js'

export default function TdeeMacroCalculatorCard({
  profile = {},
  isFa = true,
  onApplyTargets = () => {},
}) {
  const [expanded, setExpanded] = useState(false)
  const [weightKg, setWeightKg] = useState(() => Number(profile?.weightKg || profile?.weight) || 75)
  const [heightCm, setHeightCm] = useState(() => Number(profile?.heightCm || profile?.height) || 175)
  const [age, setAge] = useState(() => deriveAgeFromBirthDate(profile?.birthDate))
  const [gender, setGender] = useState(() => (profile?.gender === 'female' ? 'female' : 'male'))
  const [activity, setActivity] = useState(() => {
    const valid = ACTIVITY_LEVELS.some(a => a.id === profile?.dailyActivityIntensity)
    return valid ? profile.dailyActivityIntensity : 'moderate'
  })
  const [goal, setGoal] = useState('cut')

  const result = useMemo(
    () => calculateTdeeAndMacros({ weightKg, heightCm, age, gender, activity, goal }),
    [weightKg, heightCm, age, gender, activity, goal]
  )

  const fmt = n => (isFa ? toPersianDigits(n) : String(n))

  return (
    <div
      className="card emerald rounded-3xl border border-emerald-500/15 bg-[var(--surface-1)] p-4 text-start shadow-sm transition-all"
      data-tone="emerald"
    >
      {/* Header */}
      <button
        type="button"
        onClick={() => setExpanded(v => !v)}
        aria-expanded={expanded}
        className="w-full cursor-pointer text-start"
      >
        <div className="flex w-full items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/12 text-emerald-600 ring-1 ring-emerald-500/20 dark:text-emerald-400">
              <Icon name="scale" size={20} />
            </span>
            <div className="flex min-w-0 flex-col items-start gap-1">
              <strong className="text-sm font-black leading-snug text-[var(--label)]">
                {isFa ? 'ماشین‌حساب TDEE و ماکرو' : 'TDEE & Macro calculator'}
              </strong>
              <span className="rounded-full bg-emerald-500/12 px-2.5 py-0.5 text-[10.5px] font-extrabold tabular-nums text-emerald-700 dark:text-emerald-300">
                {fmt(result.targetKcal)} kcal
              </span>
            </div>
          </div>
          <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
            <Icon name={expanded ? 'chevronUp' : 'chevronDown'} size={16} />
          </span>
        </div>
        <p className="mb-0 mt-2.5 text-xs leading-6 text-[var(--label-2)]">
          {isFa
            ? 'محاسبهٔ کالری نگهداری، کات و بالک با اعمال مستقیم روی برنامه'
            : 'Calculate maintenance, cut, or bulk targets and apply directly'}
        </p>
      </button>

      {expanded && (
        <div className="mt-4 space-y-3 border-t border-emerald-500/12 pt-3.5">
          {/* Biometric Inputs */}
          <div className="grid grid-cols-3 gap-2">
            <label className="block rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] px-2.5 py-2">
              <span className="block text-[10px] font-bold text-[var(--label-2)]">{isFa ? 'وزن (کیلوگرم)' : 'Weight (kg)'}</span>
              <input
                type="number"
                min={35}
                max={250}
                value={weightKg}
                onChange={e => setWeightKg(Number(e.target.value) || 0)}
                className="mt-0.5 w-full bg-transparent text-sm font-black tabular-nums text-[var(--label)] outline-none"
              />
            </label>
            <label className="block rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] px-2.5 py-2">
              <span className="block text-[10px] font-bold text-[var(--label-2)]">{isFa ? 'قد (سانتی‌متر)' : 'Height (cm)'}</span>
              <input
                type="number"
                min={120}
                max={230}
                value={heightCm}
                onChange={e => setHeightCm(Number(e.target.value) || 0)}
                className="mt-0.5 w-full bg-transparent text-sm font-black tabular-nums text-[var(--label)] outline-none"
              />
            </label>
            <label className="block rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] px-2.5 py-2">
              <span className="block text-[10px] font-bold text-[var(--label-2)]">{isFa ? 'سن (سال)' : 'Age'}</span>
              <input
                type="number"
                min={14}
                max={90}
                value={age}
                onChange={e => setAge(Number(e.target.value) || 0)}
                className="mt-0.5 w-full bg-transparent text-sm font-black tabular-nums text-[var(--label)] outline-none"
              />
            </label>
          </div>

          {/* Gender */}
          <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-[var(--surface-2)] p-1">
            {[
              ['male', 'آقا', 'Male'],
              ['female', 'خانم', 'Female'],
            ].map(([val, fa, en]) => (
              <button
                key={val}
                type="button"
                onClick={() => setGender(val)}
                className={`min-h-9 cursor-pointer rounded-xl text-xs font-extrabold transition-colors ${
                  gender === val
                    ? 'bg-emerald-600 text-white shadow-2xs'
                    : 'text-[var(--label-2)] hover:text-[var(--label)]'
                }`}
              >
                {isFa ? fa : en}
              </button>
            ))}
          </div>

          {/* Activity Level */}
          <div>
            <div className="mb-1.5 text-[11px] font-extrabold text-[var(--label-2)]">
              {isFa ? 'سطح فعالیت هفتگی' : 'Weekly activity'}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {ACTIVITY_LEVELS.map(lvl => (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => setActivity(lvl.id)}
                  className={`cursor-pointer rounded-xl border px-2.5 py-1.5 text-[11px] font-bold transition-all ${
                    activity === lvl.id
                      ? 'border-emerald-500 bg-emerald-500/12 text-emerald-800 dark:text-emerald-200'
                      : 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)] hover:border-emerald-500/30'
                  }`}
                >
                  {isFa ? lvl.labelFa : lvl.labelEn}
                </button>
              ))}
            </div>
          </div>

          {/* Goal Preset */}
          <div>
            <div className="mb-1.5 text-[11px] font-extrabold text-[var(--label-2)]">
              {isFa ? 'هدف رژیم' : 'Goal'}
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {DIET_GOAL_PRESETS.map(g => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setGoal(g.id)}
                  className={`min-h-10 cursor-pointer rounded-xl border px-2.5 text-xs font-extrabold transition-all ${
                    goal === g.id
                      ? 'border-emerald-500 bg-emerald-500/12 text-emerald-800 dark:text-emerald-200'
                      : 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)] hover:border-emerald-500/30'
                  }`}
                >
                  {isFa ? g.labelFa : g.labelEn}
                </button>
              ))}
            </div>
          </div>

          {/* Calculated Output */}
          <div className="rounded-2xl bg-emerald-500/[0.07] p-3">
            <div className="mb-2 flex items-center justify-between text-[11px] font-bold text-[var(--label-2)]">
              <span>{isFa ? `متابولیسم پایه (BMR): ${fmt(result.bmr)}` : `BMR: ${result.bmr}`}</span>
              <span>{isFa ? `نگهداری (TDEE): ${fmt(result.tdee)}` : `TDEE: ${result.tdee}`}</span>
            </div>
            <div className="grid grid-cols-4 gap-1.5 text-center">
              <div className="rounded-xl bg-[var(--surface-1)] px-1.5 py-2">
                <div className="text-[10px] font-bold text-[var(--label-2)]">{isFa ? 'کالری هدف' : 'Target'}</div>
                <div className="mt-0.5 text-xs font-black tabular-nums text-emerald-700 dark:text-emerald-300">
                  {fmt(result.targetKcal)}
                </div>
              </div>
              <div className="rounded-xl bg-[var(--surface-1)] px-1.5 py-2">
                <div className="text-[10px] font-bold text-[var(--label-2)]">{isFa ? 'پروتئین' : 'Protein'}</div>
                <div className="mt-0.5 text-xs font-black tabular-nums text-[var(--label)]">
                  {fmt(result.proteinGrams)}g
                </div>
              </div>
              <div className="rounded-xl bg-[var(--surface-1)] px-1.5 py-2">
                <div className="text-[10px] font-bold text-[var(--label-2)]">{isFa ? 'کربوهیدرات' : 'Carbs'}</div>
                <div className="mt-0.5 text-xs font-black tabular-nums text-[var(--label)]">
                  {fmt(result.carbsGrams)}g
                </div>
              </div>
              <div className="rounded-xl bg-[var(--surface-1)] px-1.5 py-2">
                <div className="text-[10px] font-bold text-[var(--label-2)]">{isFa ? 'چربی' : 'Fat'}</div>
                <div className="mt-0.5 text-xs font-black tabular-nums text-[var(--label)]">
                  {fmt(result.fatGrams)}g
                </div>
              </div>
            </div>
          </div>

          {/* Direct Apply Buttons */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onApplyTargets(result, 'day')}
              className="flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-2xl border border-emerald-500/25 bg-emerald-500/10 px-3 text-xs font-extrabold text-emerald-700 transition-colors hover:bg-emerald-500/15 dark:text-emerald-300"
            >
              <Icon name="check" size={14} />
              <span>{isFa ? 'اعمال روی امروز' : 'Apply to today'}</span>
            </button>
            <button
              type="button"
              onClick={() => onApplyTargets(result, 'week')}
              className="flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-2xl bg-emerald-600 px-3 text-xs font-extrabold text-white shadow-xs transition-colors hover:bg-emerald-700"
            >
              <Icon name="target" size={14} />
              <span>{isFa ? 'اعمال روی کل هفته' : 'Apply to all week'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
