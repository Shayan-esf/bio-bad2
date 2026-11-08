import { useState, useMemo } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import DossierCard from '@domains/coaching/components/ui/DossierCard.jsx'
import DossierEmptyState from '@domains/coaching/components/ui/DossierEmptyState.jsx'
import MetricTile from '@domains/coaching/components/ui/MetricTile.jsx'
import StatusPill from '@domains/coaching/components/ui/StatusPill.jsx'
import {
  calculateBMI,
  calculateBMR,
} from '@shared/lib/profile/profile-model.js'
import { calculateBFP } from '../../../stats/lib/body-analysis.js'

const NOT_LOGGED = 'ثبت نشده'
const EASE = [0.22, 1, 0.36, 1]
const compactBtn =
  'inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border px-3 text-[12px] font-extrabold transition-colors active:scale-[0.98]'
const fieldCls =
  'min-h-11 w-full min-w-0 rounded-xl border border-[var(--sep)] bg-[var(--surface)] px-3 text-[16px] font-bold text-[var(--label)] outline-none transition-colors focus:border-[var(--amber)] sm:text-[13px]'

function num(value) {
  const n = Number(value)
  return Number.isFinite(n) && n > 0 ? n : null
}

function mdash(value, unit = '') {
  const n = num(value)
  return n == null ? '—' : `${toPersianDigits(n)}${unit ? ` ${unit}` : ''}`
}

const CIRC_KEYS = ['chest', 'waist', 'hips', 'armRight', 'armLeft', 'thighRight', 'thighLeft', 'calfRight', 'calfLeft']

export default function TraineePhysiologySection({
  selectedTrainee,
  bodyweightLogs = [],
  measurementsLogs = [],
  onLogMeasurement,
  onLogWeighIn,
}) {
  const reduce = useReducedMotion()
  const biometrics = selectedTrainee?.biometrics || {}
  const weightKg = num(bodyweightLogs[0]?.w) ?? num(biometrics.weightKg ?? selectedTrainee?.weightKg)
  const heightCm = num(biometrics.heightCm ?? selectedTrainee?.heightCm)
  const age = num(selectedTrainee?.age)
  const gender = selectedTrainee?.gender || ''
  const goal = selectedTrainee?.goal || ''

  const hasWeightAndHeight = weightKg != null && heightCm != null
  const hasAllInputs = hasWeightAndHeight && age != null && !!gender

  // Physiological Calculations
  const bmiData = useMemo(() => {
    return hasWeightAndHeight ? calculateBMI(heightCm, weightKg) : null
  }, [hasWeightAndHeight, heightCm, weightKg])

  const bfpData = useMemo(() => {
    return hasAllInputs && bmiData ? calculateBFP(bmiData.bmi, age, gender) : null
  }, [hasAllInputs, bmiData, age, gender])

  const bmr = useMemo(() => {
    return hasAllInputs ? calculateBMR(heightCm, weightKg, gender, age) : null
  }, [hasAllInputs, heightCm, weightKg, gender, age])

  // Total Daily Energy Expenditure (TDEE) based on moderate training (1.55 factor)
  const tdee = useMemo(() => (bmr == null ? null : Math.round(bmr * 1.55)), [bmr])

  // Lean Body Mass (LBM) & Fat Mass
  const fatMassKg = useMemo(
    () => (bfpData && weightKg != null ? Math.round((weightKg * (bfpData.bfp / 100)) * 10) / 10 : null),
    [weightKg, bfpData]
  )
  const leanMassKg = useMemo(
    () => (fatMassKg == null ? null : Math.round((weightKg - fatMassKg) * 10) / 10),
    [weightKg, fatMassKg]
  )

  // Ideal Healthy Weight Range (BMI 18.5 - 24.9)
  const idealWeightMin = useMemo(
    () => (heightCm == null ? null : Math.round(18.5 * Math.pow(heightCm / 100, 2) * 10) / 10),
    [heightCm]
  )
  const idealWeightMax = useMemo(
    () => (heightCm == null ? null : Math.round(24.9 * Math.pow(heightCm / 100, 2) * 10) / 10),
    [heightCm]
  )

  const missingInputs = [
    weightKg == null && 'وزن',
    heightCm == null && 'قد',
    age == null && 'سن',
    !gender && 'جنسیت',
  ].filter(Boolean)

  // Anthropometric Measurements State — only what the dossier actually recorded
  const latestSizes = measurementsLogs[0] || null
  const initialCircumferences = useMemo(() => {
    const seeded = {}
    CIRC_KEYS.forEach(key => {
      seeded[key] = num(latestSizes?.[key]) ?? ''
    })
    return seeded
  }, [latestSizes])

  const [circumferences, setCircumferences] = useState(initialCircumferences)
  const [editingCirc, setEditingCirc] = useState(false)
  const [newWeighInVal, setNewWeighInVal] = useState('')

  const sizeValue = key => {
    const draft = num(circumferences[key])
    if (draft != null) return draft
    return editingCirc ? null : num(latestSizes?.[key])
  }

  const asymmetry = (rightKey, leftKey) => {
    const r = sizeValue(rightKey)
    const l = sizeValue(leftKey)
    return r == null || l == null ? null : Math.abs(r - l).toFixed(1)
  }
  const armAsymmetry = asymmetry('armRight', 'armLeft')
  const thighAsymmetry = asymmetry('thighRight', 'thighLeft')

  const hasAnySize = CIRC_KEYS.some(key => sizeValue(key) != null)

  const handleSaveMeasurements = () => {
    const payload = {}
    CIRC_KEYS.forEach(key => {
      const v = sizeValue(key)
      if (v != null) payload[key] = v
    })
    onLogMeasurement?.(payload)
    setEditingCirc(false)
  }

  const displayCirc = (key, unit) => {
    const v = sizeValue(key)
    return v == null ? '—' : `${toPersianDigits(v)} ${unit}`
  }

  return (
    <div className="dossier-section-wrap font-sans text-start">
      <DossierCard
        icon="scale"
        title={<>آنالیز فیزیولوژی و ترکیب بدنی: {selectedTrainee?.name}</>}
        subtitle={`قد: ${mdash(heightCm, 'cm')} · وزن جاری: ${mdash(weightKg, 'kg')} · سن: ${age == null ? NOT_LOGGED : `${toPersianDigits(age)} سال`}`}
        status={
          goal ? (
            <span className="inline-flex items-center gap-1.5">
              <span className="text-[10.5px] font-bold text-[var(--label-3)]">هدف شاگرد:</span>
              <StatusPill tone="amber" icon="target">{goal}</StatusPill>
            </span>
          ) : (
            <span className="text-[10.5px] font-bold text-[var(--label-3)]">هدفی برای این شاگرد ثبت نشده است.</span>
          )
        }
      >
        {missingInputs.length > 0 && (
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduce ? 0 : 0.22, ease: EASE }}
            className="flex items-start gap-2 rounded-xl border border-[var(--amber)]/30 bg-[var(--amber)]/8 px-3 py-2.5 text-[11.5px] font-semibold leading-5 text-[var(--amber)]"
          >
            <Icon name="warning" size={14} className="mt-0.5 shrink-0" />
            <span className="min-w-0">
              مقادیر {missingInputs.join('، ')} برای این شاگرد ثبت نشده است، بنابراین شاخص‌های پایین محاسبه نمی‌شوند.
            </span>
          </motion.div>
        )}

        <div className="grid grid-cols-2 gap-2 min-[560px]:grid-cols-4">
          <MetricTile
            icon="scale"
            label={
              <span className="flex min-w-0 flex-wrap items-center gap-1">
                <span>شاخص توده بدنی (BMI)</span>
                {bmiData ? (
                  <span
                    className="whitespace-nowrap rounded-md px-1.5 py-0.5 text-[10px] font-black"
                    style={{ backgroundColor: `${bmiData.color}20`, color: bmiData.color }}
                  >
                    {bmiData.labelFa}
                  </span>
                ) : (
                  <span className="whitespace-nowrap rounded-md bg-[var(--surface-3)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--label-3)]">
                    {NOT_LOGGED}
                  </span>
                )}
              </span>
            }
            value={bmiData ? toPersianDigits(bmiData.bmi) : '—'}
            hint={bmiData ? 'محدوده سلامت نرمال: ۱۸.۵ الی ۲۴.۹' : 'نیازمند ثبت قد و وزن'}
          />

          <MetricTile
            icon="chart"
            label={
              <span className="flex min-w-0 flex-wrap items-center gap-1">
                <span>درصد چربی (BFP)</span>
                {bfpData ? (
                  <span
                    className="whitespace-nowrap rounded-md px-1.5 py-0.5 text-[10px] font-black"
                    style={{ backgroundColor: `${bfpData.color}20`, color: bfpData.color }}
                  >
                    {bfpData.categoryFa}
                  </span>
                ) : (
                  <span className="whitespace-nowrap rounded-md bg-[var(--surface-3)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--label-3)]">
                    {NOT_LOGGED}
                  </span>
                )}
              </span>
            }
            value={bfpData ? `${toPersianDigits(bfpData.bfp)}٪` : '—'}
            hint={bfpData ? 'تخمین فرمول دورنبرگ فیزیولوژیک' : 'نیازمند ثبت سن و جنسیت'}
          />

          <MetricTile
            icon="flame"
            label="متابولیسم پایه (BMR)"
            value={bmr == null ? '—' : toPersianDigits(bmr)}
            unit={bmr == null ? undefined : 'kcal'}
            hint={bmr == null ? NOT_LOGGED : 'کالری بقا و کارکرد بیولوژیک در حالت استراحت'}
          />

          <MetricTile
            icon="bolt"
            label="مصرف روزانه (TDEE)"
            value={tdee == null ? '—' : toPersianDigits(tdee)}
            unit={tdee == null ? undefined : 'kcal'}
            tone={tdee == null ? undefined : 'amber'}
            hint={tdee == null ? 'بر اساس ضریب فعالیت ۱.۵۵ محاسبه می‌شود' : 'نقطه تثبیت وزن بر اساس سطح فعالیت ورزشی'}
          />
        </div>
      </DossierCard>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        <DossierCard
          icon="chart"
          title="تفکیک بافت عضلانی از چربی (LBM vs Fat)"
          status={<StatusPill>کل: {mdash(weightKg, 'kg')}</StatusPill>}
          delay={0.04}
        >
          {bfpData ? (
            <div className="flex h-3 overflow-hidden rounded-full bg-[var(--surface-3)]">
              <div
                style={{ width: `${Math.min(100, Math.max(10, 100 - bfpData.bfp))}%` }}
                className="h-full bg-[var(--green)]"
                title="توده بدون چربی"
              />
              <div
                style={{ width: `${Math.min(100, Math.max(5, bfpData.bfp))}%` }}
                className="h-full bg-[var(--amber)]"
                title="بافت چربی"
              />
            </div>
          ) : (
            <DossierEmptyState
              icon="chart"
              title="درصد چربی این شاگرد ثبت نشده است، بنابراین تفکیک بافت محاسبه نمی‌شود."
            />
          )}

          <div className="grid grid-cols-1 gap-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] p-2.5 text-[11.5px] min-[520px]:grid-cols-2">
            <div className="flex items-center justify-between gap-2 rounded-lg bg-[var(--surface)] px-2.5 py-2">
              <span className="flex min-w-0 items-center gap-1.5 text-[var(--label-2)]">
                <span className="inline-block h-2.5 w-2.5 shrink-0 rounded-full bg-[var(--green)]" />
                <span className="truncate">توده خالص بدون چربی (LBM):</span>
              </span>
              <span className="shrink-0 font-black text-[var(--label)]">{mdash(leanMassKg, 'kg')}</span>
            </div>
            <div className="flex items-center justify-between gap-2 rounded-lg bg-[var(--surface)] px-2.5 py-2">
              <span className="flex min-w-0 items-center gap-1.5 text-[var(--label-2)]">
                <span className="inline-block h-2.5 w-2.5 shrink-0 rounded-full bg-[var(--amber)]" />
                <span className="truncate">توده چربی بدن (Fat Mass):</span>
              </span>
              <span className="shrink-0 font-black text-[var(--label)]">{mdash(fatMassKg, 'kg')}</span>
            </div>
          </div>

          <div className="rounded-xl border border-[var(--amber)]/25 bg-[var(--amber)]/8 p-3 text-[11.5px] leading-relaxed text-[var(--label-2)]">
            <span className="font-black">خوانش داده‌ها: </span>
            {bfpData && leanMassKg != null
              ? `درصد چربی ثبت‌شده ${toPersianDigits(bfpData.bfp)}٪ (دسته ${bfpData.categoryFa}) و توده خالص ${toPersianDigits(leanMassKg)} کیلوگرم. مبنای تصمیم بعدی را روی همین اعداد بگذارید و پس از هر ارزیابی مجدد به‌روز کنید.`
              : 'برای این شاگرد داده‌ای ثبت نشده که بتوان توصیه‌ای بر آن بنا کرد.'}
          </div>
        </DossierCard>

        <DossierCard
          icon="target"
          title="محدوده وزن ایده‌آل و اهداف کالریک"
          delay={0.08}
        >
          <div className="flex flex-col gap-3 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] p-3">
            {heightCm == null ? (
              <DossierEmptyState
                icon="ruler"
                title="قد این شاگرد ثبت نشده است، بنابراین بازه وزن ایده‌آل محاسبه نمی‌شود."
              />
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px]">
                <span className="text-[var(--label-3)]">بازه وزن متناسب با قد ({toPersianDigits(heightCm)}cm):</span>
                <span className="whitespace-nowrap font-black text-[var(--green)]">
                  {toPersianDigits(idealWeightMin)} الی {toPersianDigits(idealWeightMax)} کیلوگرم
                </span>
              </div>
            )}

            <div className="flex flex-col gap-1 text-[11px]">
              {[
                { label: 'تراز کالری هایپرتروفی (+۳۰۰ kcal)', offset: 300, tone: 'text-[var(--amber)]' },
                { label: 'تراز کالری تثبیت (Maintenance)', offset: 0, tone: 'text-[var(--label)]' },
                { label: 'تراز کالری چربی‌سوزی (-۵۰۰ kcal)', offset: -500, tone: 'text-[var(--label-2)]' },
              ].map(row => (
                <div key={row.label} className="flex items-center justify-between gap-2 text-[var(--label-3)]">
                  <span className="min-w-0">{row.label}:</span>
                  <span className={`shrink-0 whitespace-nowrap font-bold ${row.tone}`}>
                    {tdee == null ? '—' : `${toPersianDigits(tdee + row.offset)} kcal`}
                  </span>
                </div>
              ))}
              {tdee == null && (
                <p className="m-0 text-[11px] text-[var(--label-3)]">
                  برای محاسبه ترازهای کالری، وزن، قد، سن و جنسیت شاگرد باید ثبت شده باشد.
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="number"
              step="0.1"
              value={newWeighInVal}
              onChange={e => setNewWeighInVal(e.target.value)}
              placeholder="ثبت وزن جدید امروز (kg)"
              className={`${fieldCls} flex-1`}
            />
            <button
              type="button"
              onClick={() => {
                if (newWeighInVal && Number(newWeighInVal) > 0) {
                  onLogWeighIn?.({ w: Number(newWeighInVal), note: 'توزین حضوری در باشگاه' })
                  setNewWeighInVal('')
                }
              }}
              className={`${compactBtn} shrink-0 border-[var(--amber)]/40 bg-[var(--amber)] text-[#20160a]`}
            >
              ثبت توزین
            </button>
          </div>
        </DossierCard>
      </div>

      <DossierCard
        icon="ruler"
        title="ابعاد آنتروپومتریک و پایش تقارن عضلانی (Circumferences & Symmetry)"
        subtitle="سنجش سایز دور عضلات اصلی جهت سنجش پیشرفت هایپرتروفیک"
        delay={0.12}
        actions={
          <button
            type="button"
            onClick={() => {
              if (editingCirc) handleSaveMeasurements()
              else setEditingCirc(true)
            }}
            className={`${compactBtn} ${
              editingCirc
                ? 'border-[var(--amber)]/40 bg-[var(--amber)]/12 text-[var(--amber)]'
                : 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)]'
            }`}
          >
            <Icon name={editingCirc ? 'check' : 'pencil'} size={14} className="shrink-0" />
            <span className="truncate">{editingCirc ? 'ذخیره سایزها' : 'ویرایش اندازه‌ها'}</span>
          </button>
        }
      >
        <div className="grid grid-cols-1 gap-2 text-[11px] min-[520px]:grid-cols-2">
          {[
            { label: 'عدم تقارن دور بازوها:', value: armAsymmetry, threshold: 1.5, ok: 1.0, okText: 'تقارن ایده‌آل', warnText: 'نیازمند تمرین تک‌دست' },
            { label: 'عدم تقارن دور ران‌ها:', value: thighAsymmetry, threshold: 2.0, ok: 1.5, okText: 'تقارن مطلوب', warnText: 'نیازمند تمرکز یونیلترال' },
          ].map(row => (
            <div key={row.label} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 py-2.5">
              <span className="text-[11px] text-[var(--label-3)]">{row.label}</span>
              {row.value == null ? (
                <span className="whitespace-nowrap text-[11px] font-black text-[var(--label-3)]">— ({NOT_LOGGED})</span>
              ) : (
                <span className={`whitespace-nowrap text-[11px] font-black ${Number(row.value) > row.threshold ? 'text-[var(--amber)]' : 'text-[var(--green)]'}`}>
                  {toPersianDigits(row.value)} سانتی‌متر ({Number(row.value) <= row.ok ? row.okText : row.warnText})
                </span>
              )}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2 min-[520px]:grid-cols-3 sm:grid-cols-5">
          {[
            { key: 'chest', label: 'دور سینه', unit: 'cm' },
            { key: 'waist', label: 'دور کمر', unit: 'cm' },
            { key: 'hips', label: 'دور باسن', unit: 'cm' },
            { key: 'armRight', label: 'بازوی راست', unit: 'cm' },
            { key: 'armLeft', label: 'بازوی چپ', unit: 'cm' },
            { key: 'thighRight', label: 'ران راست', unit: 'cm' },
            { key: 'thighLeft', label: 'ران چپ', unit: 'cm' },
            { key: 'calfRight', label: 'ساق راست', unit: 'cm' },
            { key: 'calfLeft', label: 'ساق چپ', unit: 'cm' },
          ].map(item =>
            editingCirc ? (
              <div key={item.key} className="flex min-w-0 flex-col gap-1 rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] p-2.5 text-center">
                <span className="truncate text-[10.5px] font-extrabold leading-4 text-[var(--label-3)]">{item.label}</span>
                <input
                  type="number"
                  inputMode="decimal"
                  step="0.5"
                  value={circumferences[item.key] ?? ''}
                  onChange={e => setCircumferences({ ...circumferences, [item.key]: e.target.value })}
                  className={`${fieldCls} text-center`}
                />
              </div>
            ) : (
              <MetricTile
                key={item.key}
                label={item.label}
                value={displayCirc(item.key, item.unit)}
                className="items-center"
              />
            )
          )}
        </div>

        {!hasAnySize && !editingCirc && (
          <DossierEmptyState
            icon="ruler"
            title="هنوز سایزی برای این شاگرد ثبت نشده است. با «ویرایش اندازه‌ها» ابعاد واقعی را وارد کنید."
          />
        )}
      </DossierCard>
    </div>
  )
}
