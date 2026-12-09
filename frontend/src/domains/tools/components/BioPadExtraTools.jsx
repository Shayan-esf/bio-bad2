import { useState } from 'react'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { Stepper } from '@shared/ui'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  calcCaffeineCutoff,
  calcCreatineDose,
  calcFastingWindow,
  calcHrZones,
  calcSleepCycles,
  calcStructuralBalance,
  calcVolumeTonnage,
  calcWeeklyCalorieBalance,
  calcWhtr,
} from '../lib/tools-math.js'

const fmt = (n, isFa) => (isFa ? toPersianDigits(String(n)) : String(n))
const fmtClock = (h, m, isFa) => {
  const s = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
  return isFa ? toPersianDigits(s) : s
}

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

export function StructuralBalanceTool({ seed, isFa }) {
  const unit = seed.unit
  const [bench, setBench] = useState(80)
  const rows = calcStructuralBalance(bench)

  return (
    <div>
      <div className="mb-4">
        <Stepper
          label={isFa ? `رکورد پرس سینه (${unit})` : `Bench Press 1RM (${unit})`}
          value={bench}
          step={2.5}
          min={20}
          max={300}
          onChange={setBench}
        />
      </div>
      <div className="flex flex-col gap-2">
        {rows.map(r => (
          <div key={r.id} className="flex items-center justify-between rounded-2xl border border-[var(--sep)] bg-[var(--surface)] px-3.5 py-2.5">
            <div>
              <div className="text-xs font-extrabold text-[var(--label)]">{isFa ? r.fa : r.en}</div>
              <div className="text-[11px] text-[var(--label-2)]">
                {isFa ? `نسبت استاندارد: ${fmt(Math.round(r.ratio * 100), isFa)}٪ پرس سینه` : `Target ratio: ${Math.round(r.ratio * 100)}% of bench`}
              </div>
            </div>
            <div className="text-sm font-black text-[var(--label)]" dir="ltr">
              {fmt(r.target, isFa)} {unit}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function VolumeTonnageTool({ seed, isFa }) {
  const unit = seed.unit
  const [sets, setSets] = useState(4)
  const [reps, setReps] = useState(10)
  const [weight, setWeight] = useState(60)
  const [sessions, setSessions] = useState(2)
  const res = calcVolumeTonnage({ sets, reps, weight, weeklySessions: sessions })

  const volHint = res.weeklySets < 8
    ? (isFa ? 'زیر آستانه رشد (MEV) — مناسب نگهداری' : 'Below MEV — maintenance range')
    : res.weeklySets <= 20
      ? (isFa ? 'بازه طلایی عضله‌سازی (۱۰–۲۰ ست هفتگی)' : 'Optimal hypertrophy zone (10–20 sets/wk)')
      : (isFa ? 'حجم بالا — مراقب ریکاوری و خستگی باشید' : 'High volume — monitor recovery')

  return (
    <div>
      <HeroResult
        label={isFa ? 'تناژ کل جلسه' : 'Session Tonnage'}
        value={`${fmt(res.sessionTonnage, isFa)} ${unit}`}
        sub={isFa
          ? `هفتگی: ${fmt(res.weeklyTonnage, isFa)} ${unit} (${fmt(res.weeklySets, isFa)} ست) · ${volHint}`
          : `Weekly: ${res.weeklyTonnage} ${unit} (${res.weeklySets} sets) · ${volHint}`}
      />
      <div className="grid grid-cols-2 gap-2.5">
        <Stepper label={isFa ? 'تعداد ست' : 'Sets'} value={sets} step={1} min={1} max={20} decimal={false} onChange={setSets} />
        <Stepper label={isFa ? 'تکرار در هر ست' : 'Reps / set'} value={reps} step={1} min={1} max={40} decimal={false} onChange={setReps} />
        <Stepper label={isFa ? `وزنه (${unit})` : `Weight (${unit})`} value={weight} step={2.5} min={0} onChange={setWeight} />
        <Stepper label={isFa ? 'جلسه در هفته' : 'Sessions / wk'} value={sessions} step={1} min={1} max={7} decimal={false} onChange={setSessions} />
      </div>
    </div>
  )
}

const WHTR_LABELS = {
  lean: { fa: 'بسیار لاغر (کمتر از ۰.۴۰)', en: 'Very lean (< 0.40)' },
  healthy: { fa: 'بازه سالم و ایده‌آل (۰.۴۰ تا ۰.۴۹)', en: 'Healthy ideal (0.40 – 0.49)' },
  elevated: { fa: 'ریسک متابولیک متوسط (۰.۵۰ تا ۰.۵۹)', en: 'Increased risk (0.50 – 0.59)' },
  high: { fa: 'ریسک چربی احشایی بالا (۰.۶۰+)', en: 'High visceral risk (0.60+)' },
}

export function WhtrTool({ seed, isFa }) {
  const [waistCm, setWaistCm] = useState(82)
  const [heightCm, setHeightCm] = useState(seed.heightCm)
  const res = calcWhtr(waistCm, heightCm)
  const label = WHTR_LABELS[res.status]

  return (
    <div>
      <HeroResult
        label={isFa ? 'نسبت دور کمر به قد (WHtR)' : 'Waist-to-Height Ratio'}
        value={fmt(res.ratio, isFa)}
        sub={isFa ? label.fa : label.en}
      />
      <div className="mb-3 grid grid-cols-2 gap-2.5">
        <Stepper label={isFa ? 'دور کمر (cm)' : 'Waist (cm)'} value={waistCm} step={0.5} min={45} max={180} onChange={setWaistCm} />
        <Stepper label={isFa ? 'قد (cm)' : 'Height (cm)'} value={heightCm} step={1} min={100} max={240} decimal={false} onChange={setHeightCm} />
      </div>
      <div className="rounded-2xl border border-[var(--sep)] bg-[var(--surface)] p-3 text-xs leading-relaxed text-[var(--label-2)]">
        {isFa
          ? 'قاعده طلایی: دور کمر شما بهتر است کمتر از نصف قدتان (نسبت زیر ۰.۵) باشد.'
          : 'Rule of thumb: keep your waist circumference below half your height (< 0.50).'}
      </div>
    </div>
  )
}

export function CreatineDoseTool({ seed, isFa }) {
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)
  const [weightKg, setWeightKg] = useState(seed.weightKg)
  const res = calcCreatineDose(weightKg)

  const applyCreatine = () => {
    update(s => {
      if (!s.nutrition) s.nutrition = {}
      s.nutrition.targets = {
        ...(s.nutrition.targets || {}),
        creatineTarget: Math.round(res.maintenance),
      }
    })
    toast(isFa ? `هدف کراتین (${fmt(Math.round(res.maintenance), isFa)} گرم) ذخیره شد` : `Creatine target saved`)
  }

  return (
    <div>
      <HeroResult
        label={isFa ? 'دوز نگهداری روزانه کراتین مونوهیدرات' : 'Daily Maintenance Dose'}
        value={`${fmt(res.maintenance, isFa)} g`}
        sub={isFa
          ? `فاز بارگیری اختیاری (۵ تا ۷ روز): ${fmt(res.loadingDaily, isFa)} گرم/روز (${fmt(res.loadingPerDose, isFa)} گرم × ۴ وعده)`
          : `Optional 5–7d loading: ${res.loadingDaily} g/day (${res.loadingPerDose} g × 4)`}
      />
      <div className="mb-4">
        <Stepper label={isFa ? 'وزن بدن (kg)' : 'Bodyweight (kg)'} value={weightKg} step={1} min={35} max={220} onChange={setWeightKg} />
      </div>
      <button
        type="button"
        onClick={applyCreatine}
        className="min-h-11 w-full rounded-xl bg-blue-600 px-4 text-sm font-bold text-white transition-colors hover:bg-blue-700"
      >
        {isFa ? 'ذخیره در هدف کراتین روزانه' : 'Save to daily creatine target'}
      </button>
    </div>
  )
}

export function CalorieBalanceTool({ isFa }) {
  const [dailyTarget, setDailyTarget] = useState(2200)
  const [todayIntake, setTodayIntake] = useState(2800)
  const [remainingDays, setRemainingDays] = useState(6)
  const res = calcWeeklyCalorieBalance({ dailyTarget, todayIntake, remainingDays })

  return (
    <div>
      <HeroResult
        label={isFa ? `کالری تعدیل‌شده برای ${fmt(res.remainingDays, isFa)} روز آینده` : `Adjusted intake for next ${res.remainingDays} days`}
        value={`${fmt(res.adjustedDaily, isFa)} kcal`}
        sub={
          res.delta > 0
            ? (isFa ? `${fmt(res.delta, isFa)} کیلوکالری مازاد امروز بدون فشار در هفته پخش می‌شود` : `Spreads +${res.delta} kcal surplus gently across the week`)
            : res.delta < 0
              ? (isFa ? `${fmt(Math.abs(res.delta), isFa)} کیلوکالری ذخیره امروز به روزهای بعد اضافه می‌شود` : `Adds ${Math.abs(res.delta)} kcal bank to remaining days`)
              : (isFa ? 'دقیقاً روی برنامه هستید!' : 'Right on target!')
        }
      />
      <div className="grid grid-cols-3 gap-2">
        <Stepper label={isFa ? 'هدف روزانه' : 'Daily target'} value={dailyTarget} step={50} min={1200} max={5000} decimal={false} onChange={setDailyTarget} />
        <Stepper label={isFa ? 'مصرف امروز' : 'Today kcal'} value={todayIntake} step={50} min={500} max={7000} decimal={false} onChange={setTodayIntake} />
        <Stepper label={isFa ? 'روز باقی‌مانده' : 'Days left'} value={remainingDays} step={1} min={1} max={6} decimal={false} onChange={setRemainingDays} />
      </div>
    </div>
  )
}

export function FastingWindowTool({ isFa }) {
  const [protocol, setProtocol] = useState('16:8')
  const [lastMealHour, setLastMealHour] = useState(20)
  const res = calcFastingWindow({ protocol, lastMealHour })

  return (
    <div>
      <HeroResult
        label={isFa ? 'پنجره مجاز غذا خوردن' : 'Eating Window'}
        value={`${fmtClock(res.breakFastHour, 0, isFa)} – ${fmtClock(res.lastMealHour, 0, isFa)}`}
        sub={isFa
          ? `${fmt(res.fastHours, isFa)} ساعت روزه‌داری · ${fmt(res.eatHours, isFa)} ساعت پنجره تغذیه`
          : `${res.fastHours}h fasting · ${res.eatHours}h eating window`}
      />
      <SegPills
        value={protocol}
        onChange={setProtocol}
        options={[
          { value: '14:10', label: '14:10' },
          { value: '16:8', label: '16:8' },
          { value: '18:6', label: '18:6' },
          { value: '20:4', label: '20:4' },
          { value: 'omad', label: 'OMAD' },
        ]}
      />
      <div className="mb-3">
        <Stepper
          label={isFa ? 'ساعت آخرین وعده (۰–۲۳)' : 'Last meal hour (0–23)'}
          value={lastMealHour}
          step={1}
          min={0}
          max={23}
          decimal={false}
          onChange={setLastMealHour}
        />
      </div>
      <div className="grid grid-cols-3 gap-2 text-center">
        {[
          { h: 12, fa: 'شروع چربی‌سوزی', en: 'Fat Burning' },
          { h: 16, fa: 'کتوز خفیف', en: 'Mild Ketosis' },
          { h: 18, fa: 'شروع اتوفاژی', en: 'Autophagy' },
        ].map(p => (
          <div key={p.h} className="rounded-xl border border-[var(--sep)] bg-[var(--surface)] p-2">
            <div className="text-[11px] font-bold text-[var(--label-2)]">{isFa ? p.fa : p.en}</div>
            <div className="mt-0.5 text-sm font-extrabold text-[var(--label)]" dir="ltr">
              {fmtClock((lastMealHour + p.h) % 24, 0, isFa)}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function HrZonesTool({ seed, isFa }) {
  const [age, setAge] = useState(seed.age)
  const [restingHr, setRestingHr] = useState(62)
  const res = calcHrZones({ age, restingHr })

  return (
    <div>
      <HeroResult
        label={isFa ? 'حداکثر ضربان قلب تخمینی (HRmax)' : 'Estimated Max Heart Rate'}
        value={`${fmt(res.maxHr, isFa)} bpm`}
        sub={isFa ? `فرمول کارونن با ضربان استراحت ${fmt(res.restingHr, isFa)}` : `Karvonen method (RHR ${res.restingHr} bpm)`}
      />
      <div className="mb-4 grid grid-cols-2 gap-2.5">
        <Stepper label={isFa ? 'سن (سال)' : 'Age'} value={age} step={1} min={12} max={90} decimal={false} onChange={setAge} />
        <Stepper label={isFa ? 'ضربان استراحت' : 'Resting HR'} value={restingHr} step={1} min={38} max={105} decimal={false} onChange={setRestingHr} />
      </div>
      <div className="flex flex-col gap-2">
        {res.zones.map(z => (
          <div
            key={z.zone}
            className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 ${
              z.zone === 2
                ? 'border-emerald-500/35 bg-emerald-500/10'
                : 'border-[var(--sep)] bg-[var(--surface)]'
            }`}
          >
            <div>
              <div className="text-xs font-extrabold text-[var(--label)]">
                Zone {fmt(z.zone, isFa)} · {isFa ? z.nameFa : z.nameEn}
              </div>
              <div className="text-[11px] text-[var(--label-2)]">
                {fmt(Math.round(z.min * 100), isFa)}–{fmt(Math.round(z.max * 100), isFa)}%
              </div>
            </div>
            <div className="text-sm font-black text-[var(--label)]" dir="ltr">
              {fmt(z.low, isFa)}–{fmt(z.high, isFa)} bpm
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function CaffeineCutoffTool({ isFa }) {
  const [doseMg, setDoseMg] = useState(150)
  const [bedHour, setBedHour] = useState(23)
  const res = calcCaffeineCutoff({ doseMg, bedHour })

  return (
    <div>
      <HeroResult
        label={isFa ? 'آخرین ساعت مجاز مصرف کافئین' : 'Latest Safe Caffeine Time'}
        value={fmtClock(res.cutoffHour, res.cutoffMin, isFa)}
        sub={isFa
          ? `حدود ${fmt(res.hoursNeeded, isFa)} ساعت قبل از خواب (با نیمه‌عمر ۵ ساعته و آستانه ۵۰mg)`
          : `~${res.hoursNeeded}h before bed (5h half-life, 50mg sleep threshold)`}
      />
      <div className="mb-3 grid grid-cols-2 gap-2.5">
        <Stepper label={isFa ? 'دوز کافئین (mg)' : 'Caffeine (mg)'} value={doseMg} step={25} min={25} max={500} decimal={false} onChange={setDoseMg} />
        <Stepper label={isFa ? 'ساعت خواب (۰–۲۳)' : 'Bedtime hour'} value={bedHour} step={1} min={0} max={23} decimal={false} onChange={setBedHour} />
      </div>
      <div className="grid grid-cols-2 gap-2 text-center">
        <div className="rounded-xl border border-[var(--sep)] bg-[var(--surface)] p-2.5">
          <div className="text-[11px] text-[var(--label-2)]">{isFa ? 'باقیمانده پس از ۶ ساعت' : 'Remaining after 6h'}</div>
          <div className="mt-0.5 text-sm font-extrabold text-[var(--label)]" dir="ltr">{fmt(res.at6h, isFa)} mg</div>
        </div>
        <div className="rounded-xl border border-[var(--sep)] bg-[var(--surface)] p-2.5">
          <div className="text-[11px] text-[var(--label-2)]">{isFa ? 'باقیمانده پس از ۸ ساعت' : 'Remaining after 8h'}</div>
          <div className="mt-0.5 text-sm font-extrabold text-[var(--label)]" dir="ltr">{fmt(res.at8h, isFa)} mg</div>
        </div>
      </div>
    </div>
  )
}

export function SleepCyclesTool({ isFa }) {
  const [wakeHour, setWakeHour] = useState(7)
  const [wakeMin, setWakeMin] = useState(0)
  const cycles = calcSleepCycles({ wakeHour, wakeMin })

  return (
    <div>
      <div className="mb-4 grid grid-cols-2 gap-2.5">
        <Stepper label={isFa ? 'ساعت بیداری' : 'Wake hour'} value={wakeHour} step={1} min={0} max={23} decimal={false} onChange={setWakeHour} />
        <Stepper label={isFa ? 'دقیقه بیداری' : 'Wake min'} value={wakeMin} step={15} min={0} max={45} decimal={false} onChange={setWakeMin} />
      </div>
      <div className="flex flex-col gap-2">
        {cycles.map(c => (
          <div
            key={c.cycles}
            className={`flex items-center justify-between rounded-2xl border px-4 py-3 ${
              c.cycles === 5
                ? 'border-indigo-500/35 bg-indigo-500/10'
                : 'border-[var(--sep)] bg-[var(--surface)]'
            }`}
          >
            <div>
              <div className="text-xs font-extrabold text-[var(--label)]">
                {isFa ? `${fmt(c.cycles, isFa)} چرخه خواب (${fmt(c.hours, isFa)} ساعت)` : `${c.cycles} cycles (${c.hours}h)`}
              </div>
              <div className="text-[11px] text-[var(--label-2)]">
                {c.cycles === 5
                  ? (isFa ? 'پیشنهاد ایده‌آل برای ریکاوری عضلانی' : 'Recommended for athletic recovery')
                  : (isFa ? 'با احتساب ۱۵ دقیقه زمان به خواب رفتن' : 'Includes 15m fall-asleep latency')}
              </div>
            </div>
            <div className="text-lg font-black text-[var(--label)]" dir="ltr">
              {fmtClock(c.bedHour, c.bedMin, isFa)}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
