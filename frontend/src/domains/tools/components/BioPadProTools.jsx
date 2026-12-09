import { useState } from 'react'
import { Stepper } from '@shared/ui'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  calcAthleticSleepNeed,
  calcBarbellToDumbbell,
  calcCycleTrainingPhase,
  calcElectrolyteNeed,
  calcGlp1NutritionFloor,
  calcMealProteinSplit,
  calcPaceAndRace,
  calcProteinCostCompare,
  calcRestInterval,
  calcStepsToDistance,
  calcWorkoutBurn,
} from '../lib/tools-math.js'

const fmt = (n, isFa) => (isFa ? toPersianDigits(String(n)) : String(n))
const fmtNum = (n, isFa) => new Intl.NumberFormat(isFa ? 'fa-IR' : 'en').format(n)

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

export function BarDumbbellTool({ seed, isFa }) {
  const [unit, setUnit] = useState(seed.unit)
  const [barWeight, setBarWeight] = useState(unit === 'lb' ? 185 : 80)
  const res = calcBarbellToDumbbell(barWeight, unit)

  return (
    <div>
      <HeroResult
        label={isFa ? 'معادل دمبل برای هر دست' : 'Dumbbell Equivalent (per hand)'}
        value={`${fmt(res.perHand, isFa)} ${unit}`}
        sub={isFa
          ? `مجموع دو دمبل: ${fmt(res.totalDb, isFa)} ${unit} · معادل واحد: ${fmt(res.converted, isFa)} ${res.otherUnit}`
          : `Both hands: ${res.totalDb} ${unit} · Unit convert: ${res.converted} ${res.otherUnit}`}
      />
      <SegPills
        value={unit}
        onChange={setUnit}
        options={[
          { value: 'kg', label: 'کیلوگرم (kg)' },
          { value: 'lb', label: 'پوند (lb)' },
        ]}
      />
      <Stepper
        label={isFa ? `وزنه کل هالتر (${unit})` : `Total Barbell Weight (${unit})`}
        value={barWeight}
        step={unit === 'lb' ? 5 : 2.5}
        min={10}
        max={400}
        onChange={setBarWeight}
      />
    </div>
  )
}

export function RestTimerTool({ isFa }) {
  const [liftType, setLiftType] = useState('compound')
  const [goal, setGoal] = useState('hypertrophy')
  const [rpe, setRpe] = useState(8)
  const res = calcRestInterval({ liftType, goal, rpe })

  const fmtMinSec = sec => {
    const m = Math.floor(sec / 60)
    const s = sec % 60
    const txt = s ? `${m}:${String(s).padStart(2, '0')}` : `${m}:00`
    return isFa ? toPersianDigits(txt) : txt
  }

  return (
    <div>
      <HeroResult
        label={isFa ? 'استراحت بهینه بین ست‌ها' : 'Recommended Rest Interval'}
        value={`${fmtMinSec(res.minSec)} – ${fmtMinSec(res.maxSec)}`}
        sub={isFa ? `${fmt(res.minSec, isFa)} تا ${fmt(res.maxSec, isFa)} ثانیه` : `${res.minSec}–${res.maxSec} seconds`}
      />
      <SegPills
        value={liftType}
        onChange={setLiftType}
        options={[
          { value: 'compound', label: isFa ? 'چندمفصلی (اسکوات/پرس)' : 'Compound' },
          { value: 'isolation', label: isFa ? 'تک‌مفصلی (جلو بازو/نشر)' : 'Isolation' },
        ]}
      />
      <SegPills
        value={goal}
        onChange={setGoal}
        options={[
          { value: 'strength', label: isFa ? 'قدرت' : 'Strength' },
          { value: 'hypertrophy', label: isFa ? 'عضله‌سازی' : 'Hypertrophy' },
          { value: 'endurance', label: isFa ? 'استقامت' : 'Endurance' },
        ]}
      />
      <Stepper label={isFa ? 'شدت ست (RPE)' : 'Set RPE'} value={rpe} step={0.5} min={6} max={10} onChange={setRpe} />
    </div>
  )
}

const ACTIVITIES = [
  { id: 'weights', met: 5.5, fa: 'بدنسازی (متوسط تا سنگین)', en: 'Strength Training' },
  { id: 'hiit', met: 9.0, fa: 'HIIT / اینتروال شدید', en: 'HIIT / Intervals' },
  { id: 'walk', met: 3.8, fa: 'پیاده‌روی سریع', en: 'Brisk Walking' },
  { id: 'run', met: 9.8, fa: 'دویدن (۹–۱۰ km/h)', en: 'Running (9–10 km/h)' },
  { id: 'cycle', met: 7.5, fa: 'دوچرخه‌سواری متوسط', en: 'Cycling (Moderate)' },
  { id: 'swim', met: 8.0, fa: 'شنا', en: 'Swimming' },
]

export function WorkoutBurnTool({ seed, isFa }) {
  const [actId, setActId] = useState('weights')
  const [weightKg, setWeightKg] = useState(seed.weightKg)
  const [minutes, setMinutes] = useState(45)
  const act = ACTIVITIES.find(a => a.id === actId) || ACTIVITIES[0]
  const res = calcWorkoutBurn({ weightKg, minutes, met: act.met })

  return (
    <div>
      <HeroResult
        label={isFa ? 'کالری تخمینی سوزانده‌شده' : 'Estimated Calories Burned'}
        value={`${fmt(res.kcal, isFa)} kcal`}
        sub={isFa ? `حدود ${fmt(res.kcalPerMin, isFa)} کیلوکالری در هر دقیقه` : `~${res.kcalPerMin} kcal / min`}
      />
      <div className="mb-3">
        <label className="mb-1 block text-xs font-bold text-[var(--label-2)]">
          {isFa ? 'نوع فعالیت' : 'Activity'}
        </label>
        <select
          value={actId}
          onChange={e => setActId(e.target.value)}
          className="min-h-11 w-full rounded-xl border border-[var(--sep)] bg-[var(--surface)] px-3 text-sm font-bold text-[var(--label)]"
        >
          {ACTIVITIES.map(a => (
            <option key={a.id} value={a.id}>{isFa ? a.fa : a.en}</option>
          ))}
        </select>
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        <Stepper label={isFa ? 'وزن (kg)' : 'Weight (kg)'} value={weightKg} step={1} min={35} max={220} onChange={setWeightKg} />
        <Stepper label={isFa ? 'مدت (دقیقه)' : 'Duration (min)'} value={minutes} step={5} min={5} max={240} decimal={false} onChange={setMinutes} />
      </div>
    </div>
  )
}

export function PacePredictorTool({ isFa }) {
  const [distanceKm, setDistanceKm] = useState(5)
  const [timeMinutes, setTimeMinutes] = useState(25)
  const res = calcPaceAndRace({ distanceKm, timeMinutes })
  const paceTxt = `${fmt(res.paceMin, isFa)}:${fmt(String(res.paceSec).padStart(2, '0'), isFa)}`

  return (
    <div>
      <HeroResult
        label={isFa ? 'پیس میانگین (دقیقه بر کیلومتر)' : 'Average Pace (min/km)'}
        value={`${paceTxt} /km`}
        sub={isFa ? `سرعت معادل: ${fmt(res.speedKmh, isFa)} کیلومتر بر ساعت` : `Speed: ${res.speedKmh} km/h`}
      />
      <div className="mb-4 grid grid-cols-2 gap-2.5">
        <Stepper label={isFa ? 'مسافت (km)' : 'Distance (km)'} value={distanceKm} step={0.5} min={1} max={42.2} onChange={setDistanceKm} />
        <Stepper label={isFa ? 'زمان (دقیقه)' : 'Time (min)'} value={timeMinutes} step={1} min={3} max={300} decimal={false} onChange={setTimeMinutes} />
      </div>
      <div className="grid grid-cols-3 gap-2 text-center">
        {[
          { label: '5K', mins: res.pred5k },
          { label: '10K', mins: res.pred10k },
          { label: isFa ? 'نیمه‌ماراتن' : 'Half', mins: res.predHalf },
        ].map(r => (
          <div key={r.label} className="rounded-xl border border-[var(--sep)] bg-[var(--surface)] p-2.5">
            <div className="text-[11px] font-bold text-[var(--label-2)]">{r.label}</div>
            <div className="mt-0.5 text-sm font-extrabold text-[var(--label)]" dir="ltr">
              {fmt(r.mins, isFa)} {isFa ? 'دقیقه' : 'min'}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function StepsDistanceTool({ seed, isFa }) {
  const [steps, setSteps] = useState(8000)
  const [heightCm, setHeightCm] = useState(seed.heightCm)
  const [weightKg, setWeightKg] = useState(seed.weightKg)
  const res = calcStepsToDistance({ steps, heightCm, weightKg })

  return (
    <div>
      <HeroResult
        label={isFa ? 'مسافت طی‌شده تخمینی' : 'Estimated Distance'}
        value={`${fmt(res.km, isFa)} km`}
        sub={isFa
          ? `کالری مصرفی: حدود ${fmt(res.kcal, isFa)} کیلوکالری · زمان پیاده‌روی: ~${fmt(res.activeMin, isFa)} دقیقه`
          : `~${res.kcal} kcal burned · ~${res.activeMin} min walking`}
      />
      <div className="grid grid-cols-3 gap-2">
        <Stepper label={isFa ? 'تعداد گام' : 'Steps'} value={steps} step={500} min={500} max={40000} decimal={false} onChange={setSteps} />
        <Stepper label={isFa ? 'قد (cm)' : 'Height'} value={heightCm} step={1} min={120} max={230} decimal={false} onChange={setHeightCm} />
        <Stepper label={isFa ? 'وزن (kg)' : 'Weight'} value={weightKg} step={1} min={35} max={220} onChange={setWeightKg} />
      </div>
    </div>
  )
}

export function ProteinCostTool({ isFa }) {
  const [priceA, setPriceA] = useState(2800000)
  const [gramsA, setGramsA] = useState(2270)
  const [pctA, setPctA] = useState(75)
  const [priceB, setPriceB] = useState(320000)
  const [gramsB, setGramsB] = useState(1000)
  const [pctB, setPctB] = useState(23)
  const res = calcProteinCostCompare(
    { price: priceA, grams: gramsA, proteinPct: pctA },
    { price: priceB, grams: gramsB, proteinPct: pctB }
  )

  return (
    <div>
      <HeroResult
        label={isFa ? 'به‌صرفه‌ترین انتخاب (هزینه هر ۲۵ گرم پروتئین خالص)' : 'Best Value (Cost per 25g Protein)'}
        value={res.winner === 'a' ? (isFa ? 'منبع اول' : 'Source A') : (isFa ? 'منبع دوم' : 'Source B')}
        sub={isFa
          ? `${fmt(res.savingsPct, isFa)}٪ ارزان‌تر · اول: ${fmtNum(res.a.costPer25g, isFa)} | دوم: ${fmtNum(res.b.costPer25g, isFa)} تومان`
          : `${res.savingsPct}% cheaper · A: ${fmtNum(res.a.costPer25g, isFa)} | B: ${fmtNum(res.b.costPer25g, isFa)}`}
      />
      <div className="mb-1.5 text-xs font-extrabold text-[var(--label-2)]">{isFa ? 'منبع اول (مثلاً پروتئین وی)' : 'Source A (e.g. Whey)'}</div>
      <div className="mb-3 grid grid-cols-3 gap-2">
        <Stepper label={isFa ? 'قیمت' : 'Price'} value={priceA} step={100000} min={10000} decimal={false} onChange={setPriceA} />
        <Stepper label={isFa ? 'وزن (g)' : 'Weight (g)'} value={gramsA} step={100} min={50} decimal={false} onChange={setGramsA} />
        <Stepper label={isFa ? 'پروتئین %' : 'Protein %'} value={pctA} step={1} min={5} max={98} decimal={false} onChange={setPctA} />
      </div>
      <div className="mb-1.5 text-xs font-extrabold text-[var(--label-2)]">{isFa ? 'منبع دوم (مثلاً سینه مرغ)' : 'Source B (e.g. Chicken)'}</div>
      <div className="grid grid-cols-3 gap-2">
        <Stepper label={isFa ? 'قیمت' : 'Price'} value={priceB} step={20000} min={10000} decimal={false} onChange={setPriceB} />
        <Stepper label={isFa ? 'وزن (g)' : 'Weight (g)'} value={gramsB} step={100} min={50} decimal={false} onChange={setGramsB} />
        <Stepper label={isFa ? 'پروتئین %' : 'Protein %'} value={pctB} step={1} min={5} max={98} decimal={false} onChange={setPctB} />
      </div>
    </div>
  )
}

export function MealProteinSplitTool({ seed, isFa }) {
  const [dailyProtein, setDailyProtein] = useState(Math.round(seed.weightKg * (seed.proteinPerKg || 2)))
  const [meals, setMeals] = useState(4)
  const res = calcMealProteinSplit({ dailyProtein, meals })
  const statusMsg = res.status === 'optimal'
    ? (isFa ? 'عالی! هر وعده به آستانه لوسین و سنتز عضله (۲۵–۴۵g) می‌رسد' : 'Optimal leucine threshold (25–45g / meal)')
    : res.status === 'low'
      ? (isFa ? 'پروتئین هر وعده زیر ۲۵g است — تعداد وعده را کمتر کنید' : 'Below 25g/meal — consider fewer meals')
      : (isFa ? 'مقدار بالا در هر وعده — می‌توانید یک میان‌وعده اضافه کنید' : 'High per meal — consider adding a snack')

  return (
    <div>
      <HeroResult
        label={isFa ? 'پروتئین پیشنهادی در هر وعده' : 'Protein per Meal'}
        value={`${fmt(res.perMeal, isFa)} g`}
        sub={statusMsg}
      />
      <div className="grid grid-cols-2 gap-2.5">
        <Stepper label={isFa ? 'پروتئین روزانه (g)' : 'Daily protein (g)'} value={dailyProtein} step={5} min={40} max={350} decimal={false} onChange={setDailyProtein} />
        <Stepper label={isFa ? 'تعداد وعده' : 'Meals / day'} value={meals} step={1} min={2} max={6} decimal={false} onChange={setMeals} />
      </div>
    </div>
  )
}

export function ElectrolytesTool({ isFa }) {
  const [minutes, setMinutes] = useState(60)
  const [intensity, setIntensity] = useState('moderate')
  const [heat, setHeat] = useState('normal')
  const res = calcElectrolyteNeed({ minutes, intensity, heat })

  return (
    <div>
      <HeroResult
        label={isFa ? 'سدیم و مایعات جبرانی تمرین' : 'Sweat Sodium & Fluid Loss'}
        value={`${fmt(res.sodiumMg, isFa)} mg Na`}
        sub={isFa
          ? `مایعات اضافی: ${fmt(res.fluidMl, isFa)} میلی‌لیتر · پتاسیم: ${fmt(res.potassiumMg, isFa)} میلی‌گرم`
          : `Extra fluid: ${res.fluidMl} ml · Potassium: ${res.potassiumMg} mg`}
      />
      <div className="mb-3">
        <Stepper label={isFa ? 'مدت تمرین (دقیقه)' : 'Duration (min)'} value={minutes} step={10} min={15} max={240} decimal={false} onChange={setMinutes} />
      </div>
      <SegPills
        value={intensity}
        onChange={setIntensity}
        options={[
          { value: 'low', label: isFa ? 'تعریق کم' : 'Light sweat' },
          { value: 'moderate', label: isFa ? 'متوسط' : 'Moderate' },
          { value: 'high', label: isFa ? 'تعریق شدید' : 'Heavy sweat' },
        ]}
      />
      <SegPills
        value={heat}
        onChange={setHeat}
        options={[
          { value: 'normal', label: isFa ? 'دمای معمولی' : 'Normal temp' },
          { value: 'hot', label: isFa ? 'هوای گرم / شرجی' : 'Hot / Humid' },
        ]}
      />
    </div>
  )
}

export function Glp1ProteinTool({ seed, isFa }) {
  const [weightKg, setWeightKg] = useState(seed.weightKg)
  const [sex, setSex] = useState(seed.sex)
  const res = calcGlp1NutritionFloor({ weightKg, sex })

  return (
    <div>
      <HeroResult
        label={isFa ? 'کف پروتئین محافظ عضله (GLP-1)' : 'GLP-1 Muscle-Preserving Protein'}
        value={`${fmt(res.minProtein, isFa)}–${fmt(res.idealProtein, isFa)} g`}
        sub={isFa
          ? `فیبر روزانه: ${fmt(res.fiberGrams, isFa)} گرم · حداقل آب: ${fmt(res.waterLiters, isFa)} لیتر`
          : `Daily fiber: ${res.fiberGrams}g · Min water: ${res.waterLiters}L`}
      />
      <SegPills
        value={sex}
        onChange={setSex}
        options={[
          { value: 'male', label: isFa ? 'مرد' : 'Male' },
          { value: 'female', label: isFa ? 'زن' : 'Female' },
        ]}
      />
      <Stepper label={isFa ? 'وزن بدن (kg)' : 'Weight (kg)'} value={weightKg} step={1} min={40} max={220} onChange={setWeightKg} />
    </div>
  )
}

export function SleepNeedTool({ isFa }) {
  const [strain, setStrain] = useState('moderate')
  const [debt, setDebt] = useState(1)
  const res = calcAthleticSleepNeed({ strain, sleepDebtHours: debt })

  return (
    <div>
      <HeroResult
        label={isFa ? 'خواب پیشنهادی امشب' : 'Recommended Sleep Tonight'}
        value={`${fmt(res.targetHours, isFa)} h`}
        sub={isFa
          ? `پایه ۷.۵ + فشار تمرین ${fmt(res.strainAdd, isFa)} + جبران بدهی ${fmt(res.debtRepay, isFa)} ساعت`
          : `Base 7.5h + strain ${res.strainAdd}h + debt ${res.debtRepay}h`}
      />
      <SegPills
        value={strain}
        onChange={setStrain}
        options={[
          { value: 'low', label: isFa ? 'روز استراحت / سبک' : 'Rest / Light' },
          { value: 'moderate', label: isFa ? 'تمرین متوسط' : 'Moderate' },
          { value: 'high', label: isFa ? 'تمرین سنگین' : 'Heavy strain' },
        ]}
      />
      <Stepper label={isFa ? 'کم‌خوابی اخیر (ساعت)' : 'Recent sleep debt (h)'} value={debt} step={0.5} min={0} max={6} onChange={setDebt} />
    </div>
  )
}

const CYCLE_GUIDES = {
  menstrual: {
    faTitle: 'فاز قاعدگی',
    enTitle: 'Menstrual Phase',
    faTip: 'تمرکز بر تحرک‌پذیری، پیاده‌روی، تمرین سبک تا متوسط و ریکاوری.',
    enTip: 'Focus on mobility, light-to-moderate sessions, and recovery.',
  },
  follicular: {
    faTitle: 'فاز فولیکولار',
    enTitle: 'Follicular Phase',
    faTip: 'بهترین پنجره برای تمرین قدرتی، افزایش وزنه و رکوردزنی!',
    enTip: 'Prime window for progressive overload and heavy strength work.',
  },
  ovulatory: {
    faTitle: 'فاز تخمک‌گذاری',
    enTitle: 'Ovulatory Phase',
    faTip: 'اوج توان و انرژی — مناسب HIIT و تمرینات پرفشار (با گرم‌کردن کامل مفاصل).',
    enTip: 'Peak power window — great for high intensity with thorough warm-up.',
  },
  luteal: {
    faTitle: 'فاز لوتئال',
    enTitle: 'Luteal Phase',
    faTip: 'حجم متوسط، کاردیو زون ۲، توجه بیشتر به آب، منیزیم و خواب کافی.',
    enTip: 'Steady volume, Zone 2 cardio, extra hydration, and quality sleep.',
  },
}

export function CycleTrainingTool({ isFa }) {
  const [day, setDay] = useState(10)
  const [cycleLength, setCycleLength] = useState(28)
  const res = calcCycleTrainingPhase({ day, cycleLength })
  const info = CYCLE_GUIDES[res.phase]

  return (
    <div>
      <HeroResult
        label={isFa ? 'فاز فعلی چرخه' : 'Current Cycle Phase'}
        value={isFa ? info.faTitle : info.enTitle}
        sub={isFa ? info.faTip : info.enTip}
      />
      <div className="grid grid-cols-2 gap-2.5">
        <Stepper label={isFa ? 'روز چرخه' : 'Cycle day'} value={day} step={1} min={1} max={cycleLength} decimal={false} onChange={setDay} />
        <Stepper label={isFa ? 'طول چرخه (روز)' : 'Cycle length'} value={cycleLength} step={1} min={21} max={35} decimal={false} onChange={setCycleLength} />
      </div>
    </div>
  )
}
