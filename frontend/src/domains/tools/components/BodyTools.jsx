import { useState } from 'react'
import { Stepper } from '@shared/ui'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { calcBmi, calcBodyFatNavy, calcFfmi } from '../lib/tools-math.js'

const fmt = (n, isFa) => (isFa ? toPersianDigits(String(n)) : String(n))

function SegPills({ options, value, onChange }) {
  return (
    <div className="mb-3 flex gap-1.5 rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] p-1">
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

const BMI_LABELS = {
  underweight: { fa: 'کمبود وزن (زیر ۱۸.۵)', en: 'Underweight (< 18.5)' },
  normal: { fa: 'وزن نرمال (۱۸.۵ تا ۲۴.۹)', en: 'Normal (18.5 – 24.9)' },
  overweight: { fa: 'اضافه‌وزن (۲۵ تا ۲۹.۹)', en: 'Overweight (25 – 29.9)' },
  obese: { fa: 'چاقی (۳۰ و بالاتر)', en: 'Obese (30+)' },
}

export function BmiTool({ seed, isFa }) {
  const [heightCm, setHeightCm] = useState(seed.heightCm)
  const [weightKg, setWeightKg] = useState(seed.weightKg)
  const res = calcBmi(weightKg, heightCm)
  const cat = BMI_LABELS[res.category]

  return (
    <div>
      <HeroResult
        label={isFa ? 'شاخص توده بدنی (BMI)' : 'Body Mass Index (BMI)'}
        value={fmt(res.val, isFa)}
        sub={isFa ? cat.fa : cat.en}
      />
      <div className="grid grid-cols-2 gap-2.5">
        <Stepper label={isFa ? 'قد (cm)' : 'Height (cm)'} value={heightCm} step={1} min={100} max={240} decimal={false} onChange={setHeightCm} />
        <Stepper label={isFa ? 'وزن (kg)' : 'Weight (kg)'} value={weightKg} step={0.5} min={30} max={250} onChange={setWeightKg} />
      </div>
    </div>
  )
}

export function BodyFatTool({ seed, isFa }) {
  const [sex, setSex] = useState(seed.sex)
  const [heightCm, setHeightCm] = useState(seed.heightCm)
  const [neckCm, setNeckCm] = useState(38)
  const [waistCm, setWaistCm] = useState(84)
  const [hipCm, setHipCm] = useState(96)
  const bf = calcBodyFatNavy({ sex, heightCm, neckCm, waistCm, hipCm })

  return (
    <div>
      <HeroResult
        label={isFa ? 'درصد چربی بدن (روش US Navy)' : 'Body Fat % (US Navy)'}
        value={`${fmt(bf, isFa)}%`}
        sub={isFa ? 'برآورد بر اساس محیط گردن، کمر و قد' : 'Estimated from circumference measurements'}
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
        <Stepper label={isFa ? 'قد (cm)' : 'Height (cm)'} value={heightCm} step={1} min={100} max={240} decimal={false} onChange={setHeightCm} />
        <Stepper label={isFa ? 'دور گردن (cm)' : 'Neck (cm)'} value={neckCm} step={0.5} min={20} max={60} onChange={setNeckCm} />
        <Stepper label={isFa ? 'دور کمر (cm)' : 'Waist (cm)'} value={waistCm} step={0.5} min={40} max={180} onChange={setWaistCm} />
        {sex === 'female' && (
          <Stepper label={isFa ? 'دور باسن (cm)' : 'Hip (cm)'} value={hipCm} step={0.5} min={50} max={190} onChange={setHipCm} />
        )}
      </div>
    </div>
  )
}

const FFMI_FA = ['پایین‌تر از میانگین', 'میانگین', 'بالاتر از میانگین', 'بسیار عضلانی', 'سطح رقابتی']
const FFMI_EN = ['Below average', 'Average', 'Above average', 'Very muscular', 'Competitive']

export function FfmiTool({ seed, isFa }) {
  const [sex, setSex] = useState(seed.sex)
  const [heightCm, setHeightCm] = useState(seed.heightCm)
  const [weightKg, setWeightKg] = useState(seed.weightKg)
  const [bodyFatPct, setBodyFatPct] = useState(15)
  const res = calcFfmi({ weightKg, heightCm, bodyFatPct, sex })

  return (
    <div>
      <HeroResult
        label={isFa ? 'شاخص توده بدون چربی نرمال‌شده (FFMI)' : 'Normalized FFMI'}
        value={fmt(res.score, isFa)}
        sub={isFa
          ? `توده بدون چربی: ${fmt(res.leanMass, isFa)} کیلوگرم · ${FFMI_FA[res.level]}`
          : `Lean mass: ${res.leanMass} kg · ${FFMI_EN[res.level]}`}
      />
      <SegPills
        value={sex}
        onChange={setSex}
        options={[
          { value: 'male', label: isFa ? 'مرد' : 'Male' },
          { value: 'female', label: isFa ? 'زن' : 'Female' },
        ]}
      />
      <div className="grid grid-cols-3 gap-2">
        <Stepper label={isFa ? 'قد (cm)' : 'Height'} value={heightCm} step={1} min={100} max={240} decimal={false} onChange={setHeightCm} />
        <Stepper label={isFa ? 'وزن (kg)' : 'Weight'} value={weightKg} step={0.5} min={30} max={250} onChange={setWeightKg} />
        <Stepper label={isFa ? 'چربی (%)' : 'BF (%)'} value={bodyFatPct} step={0.5} min={3} max={55} onChange={setBodyFatPct} />
      </div>
    </div>
  )
}
