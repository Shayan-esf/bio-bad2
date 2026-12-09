import { useMemo, useState } from 'react'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { Stepper } from '@shared/ui'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { FOOD_DATABASE } from '@shared/lib/nutrition/calorie-dataset.js'
import { calculateCaloricPace, calculateGoalETA } from '@domains/goals/lib/sports-science.js'
import { computeFoodNutrition, findFoodSwaps } from '@domains/nutrition/lib/diet/diet-tools-model.js'
import { calcProteinTarget, calcTdee, calcWaterNeed } from '../lib/tools-math.js'

const fmt = (n, isFa) => (isFa ? toPersianDigits(String(n)) : String(n))

function SegPills({ options, value, onChange }) {
  return (
    <div className="mb-3 flex flex-wrap gap-1.5 rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] p-1">
      {options.map(opt => (
        <button
          key={opt.value}
          type="button"
          onClick={() => onChange(opt.value)}
          className={`min-h-9 flex-1 rounded-xl px-2 text-xs font-bold transition-colors ${
            value === opt.value
              ? 'bg-[var(--surface)] text-[var(--label)] shadow-xs'
              : 'text-[var(--label-2)] hover:text-[var(--label)]'
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  )
}

function HeroResult({ label, value, sub }) {
  return (
    <div className="mb-4 rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] p-4 text-center">
      <div className="text-xs font-semibold text-[var(--label-2)]">{label}</div>
      <div className="mt-1 text-3xl font-black tracking-tight text-[var(--label)] tabular-nums" dir="ltr">
        {value}
      </div>
      {sub ? <div className="mt-1 text-xs font-medium text-[var(--label-2)]">{sub}</div> : null}
    </div>
  )
}

export function CalTool({ seed, isFa }) {
  const [sex, setSex] = useState(seed.sex)
  const [age, setAge] = useState(seed.age)
  const [heightCm, setHeightCm] = useState(seed.heightCm)
  const [weightKg, setWeightKg] = useState(seed.weightKg)
  const [activity, setActivity] = useState(1.55)
  const res = calcTdee({ weightKg, heightCm, age, sex, activity })

  return (
    <div>
      <HeroResult
        label={isFa ? 'کالری نگهداری روزانه (TDEE)' : 'Daily Maintenance (TDEE)'}
        value={`${fmt(res.tdee, isFa)} kcal`}
        sub={isFa ? `متابولیسم پایه (BMR): ${fmt(res.bmr, isFa)} کیلوکالری` : `BMR: ${res.bmr} kcal`}
      />
      <div className="mb-4 grid grid-cols-3 gap-2 text-center">
        {[
          { label: isFa ? 'پروتئین' : 'Protein', val: `${fmt(res.protein, isFa)}g`, tone: 'text-blue-600 dark:text-blue-300' },
          { label: isFa ? 'کربوهیدرات' : 'Carbs', val: `${fmt(res.carbs, isFa)}g`, tone: 'text-amber-600 dark:text-amber-300' },
          { label: isFa ? 'چربی' : 'Fat', val: `${fmt(res.fat, isFa)}g`, tone: 'text-rose-600 dark:text-rose-300' },
        ].map(m => (
          <div key={m.label} className="rounded-xl border border-[var(--sep)] bg-[var(--surface)] p-2.5">
            <div className="text-[11px] font-semibold text-[var(--label-2)]">{m.label}</div>
            <div className={`mt-0.5 text-base font-extrabold ${m.tone}`} dir="ltr">{m.val}</div>
          </div>
        ))}
      </div>
      <SegPills
        value={sex}
        onChange={setSex}
        options={[
          { value: 'male', label: isFa ? 'مرد' : 'Male' },
          { value: 'female', label: isFa ? 'زن' : 'Female' },
        ]}
      />
      <div className="mb-3 grid grid-cols-3 gap-2">
        <Stepper label={isFa ? 'سن' : 'Age'} value={age} step={1} min={12} max={90} decimal={false} onChange={setAge} />
        <Stepper label={isFa ? 'قد (cm)' : 'Height'} value={heightCm} step={1} min={100} max={240} decimal={false} onChange={setHeightCm} />
        <Stepper label={isFa ? 'وزن (kg)' : 'Weight'} value={weightKg} step={0.5} min={30} max={250} onChange={setWeightKg} />
      </div>
      <div className="mb-1.5 text-xs font-bold text-[var(--label-2)]">{isFa ? 'سطح فعالیت' : 'Activity level'}</div>
      <SegPills
        value={activity}
        onChange={setActivity}
        options={[
          { value: 1.2, label: isFa ? 'کم‌تحرک' : 'Sedentary' },
          { value: 1.375, label: isFa ? 'سبک' : 'Light' },
          { value: 1.55, label: isFa ? 'متوسط' : 'Moderate' },
          { value: 1.725, label: isFa ? 'فعال' : 'Active' },
        ]}
      />
    </div>
  )
}

export function ProteinTool({ seed, isFa }) {
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)
  const [weightKg, setWeightKg] = useState(seed.weightKg)
  const [goal, setGoal] = useState('gain')
  const [perKg, setPerKg] = useState(seed.proteinPerKg || 2.0)
  const res = calcProteinTarget({ weightKg, goal, customPerKg: perKg })

  const applyToTarget = () => {
    update(s => {
      if (!s.nutrition) s.nutrition = {}
      s.nutrition.targets = {
        ...(s.nutrition.targets || {}),
        mode: 'smart',
        proteinPerKg: perKg,
        manualProtein: res.exact,
      }
    })
    toast(isFa ? `هدف پروتئین (${fmt(res.exact, isFa)} گرم) ذخیره شد` : `Protein target (${res.exact}g) saved`)
  }

  return (
    <div>
      <HeroResult
        label={isFa ? 'پروتئین تخمینی روزانه (بر اساس نسبت وزن)' : 'Estimated Daily Protein'}
        value={`${fmt(res.exact, isFa)} g`}
        sub={isFa
          ? `بازه علمی برای این هدف: ${fmt(res.low, isFa)} تا ${fmt(res.high, isFa)} گرم (${fmt(res.minR, isFa)}–${fmt(res.maxR, isFa)} گرم/کیلو)`
          : `Recommended range: ${res.low} – ${res.high} g (${res.minR}–${res.maxR} g/kg)`}
      />
      <SegPills
        value={goal}
        onChange={g => {
          setGoal(g)
          setPerKg(g === 'lose' ? 2.0 : g === 'gain' ? 1.9 : 1.6)
        }}
        options={[
          { value: 'lose', label: isFa ? 'کاهش چربی' : 'Fat loss' },
          { value: 'hold', label: isFa ? 'نگهداری' : 'Maintain' },
          { value: 'gain', label: isFa ? 'عضله‌سازی' : 'Build muscle' },
        ]}
      />
      <div className="mb-4 grid grid-cols-2 gap-2.5">
        <Stepper label={isFa ? 'وزن بدن (kg)' : 'Weight (kg)'} value={weightKg} step={0.5} min={30} max={250} onChange={setWeightKg} />
        <Stepper label={isFa ? 'نسبت (گرم / کیلو)' : 'Ratio (g/kg)'} value={perKg} step={0.1} min={0.8} max={3.0} onChange={setPerKg} />
      </div>
      <button
        type="button"
        onClick={applyToTarget}
        className="min-h-11 w-full rounded-xl bg-blue-600 px-4 text-sm font-bold text-white transition-colors hover:bg-blue-700"
      >
        {isFa ? 'اعمال به هدف پروتئین روزانه' : 'Apply to daily nutrition target'}
      </button>
    </div>
  )
}

export function WaterTool({ seed, isFa }) {
  const [weightKg, setWeightKg] = useState(seed.weightKg)
  const [workoutMinutes, setWorkoutMinutes] = useState(60)
  const res = calcWaterNeed({ weightKg, workoutMinutes })

  return (
    <div>
      <HeroResult
        label={isFa ? 'نیاز روزانه آب' : 'Daily Water Intake'}
        value={`${fmt(res.liters, isFa)} L`}
        sub={isFa
          ? `معادل ${fmt(res.ml, isFa)} میلی‌لیتر (حدود ${fmt(res.cups, isFa)} لیوان ۲۵۰ سی‌سی)`
          : `${res.ml} ml (~${res.cups} × 250ml glasses)`}
      />
      <div className="grid grid-cols-2 gap-2.5">
        <Stepper label={isFa ? 'وزن بدن (kg)' : 'Weight (kg)'} value={weightKg} step={1} min={30} max={250} onChange={setWeightKg} />
        <Stepper label={isFa ? 'مدت تمرین (دقیقه)' : 'Training (min)'} value={workoutMinutes} step={15} min={0} max={300} decimal={false} onChange={setWorkoutMinutes} />
      </div>
    </div>
  )
}

export function CaloricPaceTool({ seed, isFa }) {
  const [currentKg, setCurrentKg] = useState(seed.weightKg)
  const [targetKg, setTargetKg] = useState(Math.max(40, Math.round((seed.weightKg - 5) * 2) / 2))
  const [weeklyPace, setWeeklyPace] = useState(0.5)
  const isLoss = targetKg <= currentKg
  const pace = calculateCaloricPace(weeklyPace, isLoss)
  const eta = calculateGoalETA(currentKg, targetKg, weeklyPace)

  return (
    <div>
      <HeroResult
        label={isFa ? 'تفاوت کالری روزانه مورد نیاز' : 'Daily Caloric Delta'}
        value={`${isLoss ? '-' : '+'}${fmt(pace.dailyKcal, isFa)} kcal`}
        sub={isFa ? `${pace.safetyLabel} · تاریخ هدف: ${eta.targetDateFa}` : `${eta.weeks} weeks · ${eta.targetDateFa}`}
      />
      <div className="mb-3 grid grid-cols-3 gap-2">
        <Stepper label={isFa ? 'وزن فعلی' : 'Current kg'} value={currentKg} step={0.5} min={35} max={220} onChange={setCurrentKg} />
        <Stepper label={isFa ? 'وزن هدف' : 'Target kg'} value={targetKg} step={0.5} min={35} max={220} onChange={setTargetKg} />
        <Stepper label={isFa ? 'سرعت/هفته' : 'kg/week'} value={weeklyPace} step={0.1} min={0.1} max={1.5} onChange={setWeeklyPace} />
      </div>
      <div className="rounded-2xl border border-[var(--sep)] bg-[var(--surface)] p-3 text-xs leading-relaxed text-[var(--label-2)]">
        {isFa
          ? `برای رسیدن از ${fmt(currentKg, isFa)} به ${fmt(targetKg, isFa)} کیلوگرم با سرعت ${fmt(weeklyPace, isFa)} کیلوگرم در هفته، حدود ${fmt(eta.weeks, isFa)} هفته (${fmt(eta.days, isFa)} روز) زمان لازم است.`
          : `Going from ${currentKg} kg to ${targetKg} kg at ${weeklyPace} kg/week takes ~${eta.weeks} weeks (${eta.days} days).`}
      </div>
    </div>
  )
}

export function FoodSwapTool({ isFa }) {
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState(FOOD_DATABASE[0]?.id || 'chicken_breast')
  const [grams, setGrams] = useState(150)
  const [mode, setMode] = useState('protein')

  const filteredFoods = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return FOOD_DATABASE.slice(0, 40)
    return FOOD_DATABASE.filter(f =>
      (f.nameFa || '').toLowerCase().includes(q) || (f.nameEn || '').toLowerCase().includes(q)
    ).slice(0, 30)
  }, [query])

  const sourceFood = FOOD_DATABASE.find(f => f.id === selectedId) || FOOD_DATABASE[0]
  const sourceStats = useMemo(() => (sourceFood ? computeFoodNutrition(sourceFood, grams) : null), [sourceFood, grams])
  const swaps = useMemo(
    () => (sourceStats ? findFoodSwaps(sourceStats, FOOD_DATABASE, { mode, limit: 6 }) : []),
    [sourceStats, mode]
  )

  return (
    <div>
      <SegPills
        value={mode}
        onChange={setMode}
        options={[
          { value: 'protein', label: isFa ? 'معادل هم‌پروتئین' : 'Iso-Protein' },
          { value: 'kcal', label: isFa ? 'معادل هم‌کالری' : 'Iso-Calorie' },
        ]}
      />
      <div className="mb-2.5">
        <input
          type="search"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder={isFa ? 'جستجوی غذا (مثلاً مرغ، تخم‌مرغ، برنج)...' : 'Search food...'}
          className="min-h-10 w-full rounded-xl border border-[var(--sep)] bg-[var(--surface)] px-3 text-xs font-medium text-[var(--label)]"
        />
      </div>
      <div className="mb-3 grid grid-cols-3 gap-2">
        <select
          value={selectedId}
          onChange={e => setSelectedId(e.target.value)}
          className="col-span-2 min-h-11 rounded-xl border border-[var(--sep)] bg-[var(--surface)] px-2.5 text-xs font-bold text-[var(--label)]"
        >
          {filteredFoods.map(f => (
            <option key={f.id} value={f.id}>{isFa ? (f.nameFa || f.nameEn) : (f.nameEn || f.nameFa)}</option>
          ))}
        </select>
        <Stepper label={isFa ? 'گرم' : 'Grams'} value={grams} step={10} min={20} max={800} decimal={false} onChange={setGrams} />
      </div>
      {sourceStats && (
        <div className="mb-3 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 py-2 text-xs text-[var(--label-2)]">
          <b className="text-[var(--label)]">{sourceStats.name}</b> ({fmt(sourceStats.grams, isFa)}g):{' '}
          {fmt(sourceStats.kcal, isFa)} kcal · P {fmt(sourceStats.protein, isFa)}g · C {fmt(sourceStats.carbs, isFa)}g · F {fmt(sourceStats.fat, isFa)}g
        </div>
      )}
      <div className="flex flex-col gap-2">
        {swaps.map(sw => (
          <div key={sw.id} className="flex items-center justify-between rounded-xl border border-[var(--sep)] bg-[var(--surface)] px-3 py-2.5">
            <div>
              <div className="text-xs font-extrabold text-[var(--label)]">{sw.name}</div>
              <div className="mt-0.5 text-[11px] text-[var(--label-2)]">
                {fmt(sw.kcal, isFa)} kcal · {isFa ? 'پروتئین' : 'P'} {fmt(sw.protein, isFa)}g
              </div>
            </div>
            <span className="rounded-lg bg-emerald-500/12 px-2.5 py-1 text-xs font-extrabold text-emerald-700 dark:text-emerald-300" dir="ltr">
              {fmt(sw.grams, isFa)} g
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
