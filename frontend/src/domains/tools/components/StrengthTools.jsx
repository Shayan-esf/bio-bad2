import { useState } from 'react'
import { Stepper } from '@shared/ui'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { estimate1RM, formulaOf, FORMULA_NAMES } from '@domains/workout/lib/progression/onerm.js'
import { inventoryFor } from '@domains/workout/lib/plates.js'
import { getStrength1RMRating } from '@domains/goals/lib/sports-science.js'
import {
  calcDots,
  calcPlatesPerSide,
  calcRpeProjection,
  calcWarmupSets,
  calcWilks,
  round1,
  roundTo,
} from '../lib/tools-math.js'

const fmt = (n, isFa) => (isFa ? toPersianDigits(String(n)) : String(n))

function SegPills({ options, value, onChange }) {
  return (
    <div className="mb-3 flex flex-wrap gap-1.5 rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] p-1">
      {options.map(opt => (
        <button
          key={opt.value}
          type="button"
          onClick={() => onChange(opt.value)}
          className={`min-h-9 flex-1 rounded-xl px-2.5 text-xs font-bold transition-colors ${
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

export function RmTool({ S, seed, isFa }) {
  const unit = seed.unit
  const step = unit === 'lb' ? 5 : 2.5
  const [weight, setWeight] = useState(100)
  const [reps, setReps] = useState(5)
  const [pct, setPct] = useState(80)
  const formula = formulaOf(S)
  const est = estimate1RM(weight, reps, formula) ?? round1(weight * (1 + reps / 30))
  const atPct = roundTo((est * pct) / 100, step)
  const pctRows = [95, 90, 85, 80, 75, 70, 65, 60]

  return (
    <div>
      <HeroResult
        label={isFa ? 'برآورد یک تکرار بیشینه (1RM)' : 'Estimated 1RM'}
        value={`${fmt(round1(est), isFa)} ${unit}`}
        sub={formula === 'weighted' ? (isFa ? 'میانگین ۷ فرمول علمی' : '7-formula blend') : FORMULA_NAMES[formula]}
      />
      <div className="mb-3 grid grid-cols-2 gap-2.5">
        <Stepper label={isFa ? `وزنه (${unit})` : `Weight (${unit})`} value={weight} step={step} min={0} onChange={setWeight} />
        <Stepper label={isFa ? 'تعداد تکرار' : 'Reps'} value={reps} step={1} min={1} max={20} decimal={false} onChange={setReps} />
      </div>
      <div className="mb-4 flex items-center justify-between rounded-2xl border border-[var(--sep)] bg-[var(--surface)] px-3.5 py-2.5">
        <Stepper label={isFa ? 'درصد دلخواه' : 'Target %'} value={pct} step={5} min={30} max={100} decimal={false} onChange={setPct} />
        <div className="text-end">
          <div className="text-[11px] text-[var(--label-2)]">{isFa ? `وزنه در ${fmt(pct, isFa)}٪` : `Load at ${pct}%`}</div>
          <div className="text-lg font-extrabold text-[var(--label)]" dir="ltr">{fmt(atPct, isFa)} {unit}</div>
        </div>
      </div>
      <div className="grid grid-cols-4 gap-2">
        {pctRows.map(p => (
          <div key={p} className="rounded-xl border border-[var(--sep)] bg-[var(--surface)] p-2 text-center">
            <div className="text-[11px] font-bold text-[var(--label-2)]">{fmt(p, isFa)}%</div>
            <div className="mt-0.5 text-sm font-extrabold text-[var(--label)]" dir="ltr">
              {fmt(roundTo((est * p) / 100, step), isFa)}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function PlateTool({ S, seed, isFa }) {
  const unit = seed.unit
  const barOptions = unit === 'lb' ? [45, 35, 15] : [20, 15, 10]
  const [target, setTarget] = useState(unit === 'lb' ? 225 : 100)
  const [bar, setBar] = useState(barOptions[0])
  const inv = inventoryFor(S)
  const res = calcPlatesPerSide({ target, bar, unit, inventory: inv })

  return (
    <div>
      <HeroResult
        label={isFa ? 'صفحات هر سمت هالتر' : 'Plates per side'}
        value={
          res.plates.length
            ? res.plates.map(p => (p.count > 1 ? `${fmt(p.weight, isFa)}×${fmt(p.count, isFa)}` : fmt(p.weight, isFa))).join(' + ')
            : (isFa ? 'فقط میله' : 'Bar only')
        }
        sub={isFa
          ? `مجموع قابل بارگذاری: ${fmt(res.loadableTotal, isFa)} ${unit} (هر سمت ${fmt(res.loadedPerSide, isFa)} ${unit})`
          : `Loadable total: ${res.loadableTotal} ${unit} (${res.loadedPerSide} ${unit} / side)`}
      />
      <div className="mb-3">
        <Stepper label={isFa ? `وزن هدف (${unit})` : `Target weight (${unit})`} value={target} step={unit === 'lb' ? 5 : 2.5} min={bar} onChange={setTarget} />
      </div>
      <div className="mb-1.5 text-xs font-bold text-[var(--label-2)]">{isFa ? 'وزن میله' : 'Bar weight'}</div>
      <SegPills
        value={bar}
        onChange={setBar}
        options={barOptions.map(b => ({ value: b, label: `${fmt(b, isFa)} ${unit}` }))}
      />
      {res.plates.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5 rounded-2xl border border-[var(--sep)] bg-[var(--surface)] p-3">
          <span className="rounded-lg bg-[var(--surface-2)] px-2.5 py-1 text-xs font-bold text-[var(--label-2)]">
            {isFa ? `میله ${fmt(bar, isFa)}` : `Bar ${bar}`}
          </span>
          {res.plates.flatMap(p =>
            Array.from({ length: p.count }, (_, idx) => (
              <span
                key={`${p.weight}-${idx}`}
                className="inline-flex min-w-10 items-center justify-center rounded-xl bg-blue-600/15 px-2.5 py-1.5 text-xs font-extrabold text-blue-700 dark:text-blue-300"
              >
                {fmt(p.weight, isFa)}
              </span>
            ))
          )}
        </div>
      )}
    </div>
  )
}

export function WarmupTool({ seed, isFa }) {
  const unit = seed.unit
  const [target, setTarget] = useState(unit === 'lb' ? 225 : 100)
  const sets = calcWarmupSets(target, unit)

  return (
    <div>
      <div className="mb-4">
        <Stepper label={isFa ? `وزنه ست اصلی (${unit})` : `Working weight (${unit})`} value={target} step={unit === 'lb' ? 5 : 2.5} min={0} onChange={setTarget} />
      </div>
      <div className="flex flex-col gap-2">
        {sets.map((s, idx) => (
          <div key={s.pct} className="flex items-center justify-between rounded-2xl border border-[var(--sep)] bg-[var(--surface)] px-4 py-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--surface-2)] text-xs font-extrabold text-[var(--label)]">
                {fmt(idx + 1, isFa)}
              </span>
              <div>
                <div className="text-sm font-extrabold text-[var(--label)]" dir="ltr">
                  {fmt(s.weight, isFa)} {unit} × {fmt(s.reps, isFa)}
                </div>
                <div className="text-[11px] text-[var(--label-2)]">{fmt(s.pct, isFa)}% {isFa ? 'وزنه اصلی' : 'working set'}</div>
              </div>
            </div>
            <span className="rounded-lg bg-amber-500/12 px-2 py-1 text-[11px] font-bold text-amber-700 dark:text-amber-300">
              {isFa ? `${fmt(s.reps, isFa)} تکرار` : `${s.reps} reps`}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

export function RpeTool({ seed, isFa }) {
  const unit = seed.unit
  const step = unit === 'lb' ? 5 : 2.5
  const [weight, setWeight] = useState(100)
  const [reps, setReps] = useState(5)
  const [rpe, setRpe] = useState(8)
  const [targetReps, setTargetReps] = useState(3)
  const [targetRpe, setTargetRpe] = useState(9)
  const res = calcRpeProjection({ weight, reps, rpe, targetReps, targetRpe, step })

  return (
    <div>
      <HeroResult
        label={isFa ? 'وزنه پیشنهادی برای ست هدف' : 'Suggested target load'}
        value={`${fmt(res.targetWeight, isFa)} ${unit}`}
        sub={isFa ? `برآورد 1RM فعلی: ${fmt(res.estOneRm, isFa)} ${unit}` : `Estimated 1RM: ${res.estOneRm} ${unit}`}
      />
      <div className="mb-1.5 text-xs font-bold text-[var(--label-2)]">{isFa ? 'ست انجام‌شده' : 'Completed set'}</div>
      <div className="mb-3 grid grid-cols-3 gap-2">
        <Stepper label={isFa ? 'وزنه' : 'Weight'} value={weight} step={step} min={0} onChange={setWeight} />
        <Stepper label={isFa ? 'تکرار' : 'Reps'} value={reps} step={1} min={1} max={12} decimal={false} onChange={setReps} />
        <Stepper label="RPE" value={rpe} step={0.5} min={6} max={10} onChange={setRpe} />
      </div>
      <div className="mb-1.5 text-xs font-bold text-[var(--label-2)]">{isFa ? 'ست هدف' : 'Target set'}</div>
      <div className="grid grid-cols-2 gap-2.5">
        <Stepper label={isFa ? 'تکرار هدف' : 'Target reps'} value={targetReps} step={1} min={1} max={12} decimal={false} onChange={setTargetReps} />
        <Stepper label={isFa ? 'RPE هدف' : 'Target RPE'} value={targetRpe} step={0.5} min={6} max={10} onChange={setTargetRpe} />
      </div>
    </div>
  )
}

const LEVELS_FA = ['مبتدی', 'تازه‌کار', 'متوسط', 'پیشرفته', 'نخبه']
const LEVELS_EN = ['Novice', 'Beginner', 'Intermediate', 'Advanced', 'Elite']

export function PowerliftingScoreTool({ mode, seed, isFa }) {
  const [sex, setSex] = useState(seed.sex)
  const [bodyWeightKg, setBodyWeightKg] = useState(seed.weightKg)
  const [squatKg, setSquatKg] = useState(140)
  const [benchKg, setBenchKg] = useState(100)
  const [deadliftKg, setDeadliftKg] = useState(180)
  const res = mode === 'wilks'
    ? calcWilks({ sex, bodyWeightKg, squatKg, benchKg, deadliftKg })
    : calcDots({ sex, bodyWeightKg, squatKg, benchKg, deadliftKg })
  const levelLabel = (isFa ? LEVELS_FA : LEVELS_EN)[res.level]

  return (
    <div>
      <HeroResult
        label={mode === 'wilks' ? (isFa ? 'امتیاز Wilks' : 'Wilks Score') : (isFa ? 'امتیاز DOTS' : 'DOTS Score')}
        value={fmt(res.score, isFa)}
        sub={isFa ? `مجموع ۳ حرکت: ${fmt(res.total, isFa)} کیلوگرم · سطح: ${levelLabel}` : `Total: ${res.total} kg · Level: ${levelLabel}`}
      />
      <SegPills
        value={sex}
        onChange={setSex}
        options={[
          { value: 'male', label: isFa ? 'مرد' : 'Male' },
          { value: 'female', label: isFa ? 'زن' : 'Female' },
        ]}
      />
      <div className="grid grid-cols-2 gap-2.5">
        <Stepper label={isFa ? 'وزن بدن (kg)' : 'Bodyweight (kg)'} value={bodyWeightKg} step={1} min={35} max={220} onChange={setBodyWeightKg} />
        <Stepper label={isFa ? 'اسکوات (kg)' : 'Squat (kg)'} value={squatKg} step={2.5} min={0} onChange={setSquatKg} />
        <Stepper label={isFa ? 'پرس سینه (kg)' : 'Bench (kg)'} value={benchKg} step={2.5} min={0} onChange={setBenchKg} />
        <Stepper label={isFa ? 'ددلیفت (kg)' : 'Deadlift (kg)'} value={deadliftKg} step={2.5} min={0} onChange={setDeadliftKg} />
      </div>
    </div>
  )
}

const RATIO_LIFTS = [
  { key: 'squat', fa: 'اسکوات', en: 'Squat' },
  { key: 'bench_press', fa: 'پرس سینه', en: 'Bench Press' },
  { key: 'deadlift', fa: 'ددلیفت', en: 'Deadlift' },
  { key: 'overhead_press', fa: 'سرشانه هالتر', en: 'Overhead Press' },
  { key: 'barbell_row', fa: 'زیربغل هالتر', en: 'Barbell Row' },
  { key: 'pull_up', fa: 'بارفیکس (وزن اضافه)', en: 'Weighted Pull-up' },
  { key: 'leg_press', fa: 'پرس پا', en: 'Leg Press' },
  { key: 'hip_thrust', fa: 'هیپ تراست', en: 'Hip Thrust' },
  { key: 'bicep_curl', fa: 'جلو بازو هالتر', en: 'Barbell Curl' },
]

export function StrengthRatioTool({ seed, isFa }) {
  const [sex, setSex] = useState(seed.sex)
  const [lift, setLift] = useState('squat')
  const [bw, setBw] = useState(seed.weightKg)
  const [oneRm, setOneRm] = useState(120)
  const rating = getStrength1RMRating(lift, oneRm, bw, sex)

  return (
    <div>
      <HeroResult
        label={isFa ? 'نسبت قدرت به وزن بدن (1RM / BW)' : 'Strength-to-Weight Ratio'}
        value={`${fmt(rating.ratio, isFa)}×`}
        sub={rating.labelFa}
      />
      <SegPills
        value={sex}
        onChange={setSex}
        options={[
          { value: 'male', label: isFa ? 'مرد' : 'Male' },
          { value: 'female', label: isFa ? 'زن' : 'Female' },
        ]}
      />
      <div className="mb-3">
        <label className="mb-1 block text-xs font-bold text-[var(--label-2)]">
          {isFa ? 'حرکت' : 'Exercise'}
        </label>
        <select
          value={lift}
          onChange={e => setLift(e.target.value)}
          className="min-h-11 w-full rounded-xl border border-[var(--sep)] bg-[var(--surface)] px-3 text-sm font-bold text-[var(--label)]"
        >
          {RATIO_LIFTS.map(l => (
            <option key={l.key} value={l.key}>{isFa ? l.fa : l.en}</option>
          ))}
        </select>
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        <Stepper label={isFa ? 'وزن بدن (kg)' : 'Bodyweight (kg)'} value={bw} step={1} min={35} max={220} onChange={setBw} />
        <Stepper label={isFa ? 'رکورد 1RM (kg)' : '1RM (kg)'} value={oneRm} step={2.5} min={0} onChange={setOneRm} />
      </div>
    </div>
  )
}
