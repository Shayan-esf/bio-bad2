import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import {
  calculateBMI,
  calculateBMR,
} from '@shared/lib/profile/profile-model.js'
import {
  calculateBFP,
  BMI_CATEGORIES,
} from '../../../stats/lib/body-analysis.js'

const NOT_LOGGED = 'ثبت نشده'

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
    <div className="space-y-4">
      {/* Overview Hero Card */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--sep)] pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30 flex items-center justify-center font-black shrink-0">
              <Icon name="scale" size={20} />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-black text-[var(--label)] m-0">
                آنالیز فیزیولوژی و ترکیب بدنی: {selectedTrainee?.name}
              </h2>
              <p className="text-xs text-[var(--label-3)] m-0 mt-0.5">
                قد: {mdash(heightCm, 'cm')} · وزن جاری: {mdash(weightKg, 'kg')} · سن: {age == null ? NOT_LOGGED : `${toPersianDigits(age)} سال`}
              </p>
            </div>
          </div>

          {goal ? (
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[var(--label-3)]">هدف شاگرد:</span>
              <span className="px-2.5 py-1 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 text-xs font-black border border-amber-500/25">
                {goal}
              </span>
            </div>
          ) : (
            <span className="text-xs font-bold text-[var(--label-3)]">هدفی برای این شاگرد ثبت نشده است.</span>
          )}
        </div>

        {missingInputs.length > 0 && (
          <div className="mt-3 p-3 rounded-xl bg-amber-500/[0.08] border border-amber-500/25 text-xs text-amber-700 dark:text-amber-300 flex items-center gap-2">
            <Icon name="warning" size={14} className="shrink-0" />
            <span>
              مقادیر {missingInputs.join('، ')} برای این شاگرد ثبت نشده است، بنابراین شاخص‌های پایین محاسبه نمی‌شوند.
            </span>
          </div>
        )}

        {/* 4 Key Physiological Gauges */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4">
          {/* BMI */}
          <div className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[var(--label-3)] font-medium">شاخص توده بدنی (BMI)</span>
              {bmiData ? (
                <span
                  className="text-[10px] font-black px-1.5 py-0.5 rounded-md"
                  style={{ backgroundColor: `${bmiData.color}20`, color: bmiData.color }}
                >
                  {bmiData.labelFa}
                </span>
              ) : (
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-[var(--surface-3)] text-[var(--label-3)]">
                  {NOT_LOGGED}
                </span>
              )}
            </div>
            <div className="text-xl sm:text-2xl font-black text-[var(--label)]">
              {bmiData ? toPersianDigits(bmiData.bmi) : '—'}
            </div>
            <p className="text-[10.5px] text-[var(--label-3)] m-0">
              {bmiData ? 'محدوده سلامت نرمال: ۱۸.۵ الی ۲۴.۹' : 'نیازمند ثبت قد و وزن'}
            </p>
          </div>

          {/* BFP */}
          <div className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[var(--label-3)] font-medium">درصد چربی (BFP)</span>
              {bfpData ? (
                <span
                  className="text-[10px] font-black px-1.5 py-0.5 rounded-md"
                  style={{ backgroundColor: `${bfpData.color}20`, color: bfpData.color }}
                >
                  {bfpData.categoryFa}
                </span>
              ) : (
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-[var(--surface-3)] text-[var(--label-3)]">
                  {NOT_LOGGED}
                </span>
              )}
            </div>
            <div className="text-xl sm:text-2xl font-black text-[var(--label)]">
              {bfpData ? `${toPersianDigits(bfpData.bfp)}٪` : '—'}
            </div>
            <p className="text-[10.5px] text-[var(--label-3)] m-0">
              {bfpData ? 'تخمین فرمول دورنبرگ فیزیولوژیک' : 'نیازمند ثبت سن و جنسیت'}
            </p>
          </div>

          {/* BMR */}
          <div className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[var(--label-3)] font-medium">متابولیسم پایه (BMR)</span>
              <Icon name="flame" size={14} className={bmr == null ? 'text-[var(--label-3)]' : 'text-orange-500'} />
            </div>
            <div className="text-xl sm:text-2xl font-black text-[var(--label)]">
              {bmr == null ? '—' : `${toPersianDigits(bmr)} `}
              {bmr != null && <span className="text-xs font-normal text-[var(--label-3)]">kcal</span>}
            </div>
            <p className="text-[10.5px] text-[var(--label-3)] m-0">
              {bmr == null ? NOT_LOGGED : 'کالری بقا و کارکرد بیولوژیک در حالت استراحت'}
            </p>
          </div>

          {/* TDEE */}
          <div className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[var(--label-3)] font-medium">مصرف روزانه (TDEE)</span>
              <Icon name="bolt" size={14} className={tdee == null ? 'text-[var(--label-3)]' : 'text-amber-500'} />
            </div>
            <div
              className={`text-xl sm:text-2xl font-black ${tdee == null ? 'text-[var(--label)]' : 'text-amber-600 dark:text-amber-400'}`}
            >
              {tdee == null ? '—' : `${toPersianDigits(tdee)} `}
              {tdee != null && <span className="text-xs font-normal text-[var(--label-3)]">kcal</span>}
            </div>
            <p className="text-[10.5px] text-[var(--label-3)] m-0">
              {tdee == null ? 'بر اساس ضریب فعالیت ۱.۵۵ محاسبه می‌شود' : 'نقطه تثبیت وزن بر اساس سطح فعالیت ورزشی'}
            </p>
          </div>
        </div>
      </div>

      {/* Composition Breakdown & Ideal Range */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {/* Body Mass Composition */}
        <div className="p-4 sm:p-5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs space-y-3.5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black text-[var(--label)] m-0 flex items-center gap-2">
              <Icon name="pieChart" size={16} className="text-blue-500" />
              <span>تفکیک بافت عضلانی از چربی (LBM vs Fat)</span>
            </h3>
            <span className="text-xs font-bold text-[var(--label-3)]">
              کل: {mdash(weightKg, 'kg')}
            </span>
          </div>

          <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-2.5">
            {bfpData && (
              <div className="h-3 rounded-full overflow-hidden flex bg-black/10 dark:bg-white/10">
                <div
                  style={{ width: `${Math.min(100, Math.max(10, 100 - bfpData.bfp))}%` }}
                  className="bg-emerald-500 h-full"
                  title="توده بدون چربی"
                />
                <div
                  style={{ width: `${Math.min(100, Math.max(5, bfpData.bfp))}%` }}
                  className="bg-amber-500 h-full"
                  title="بافت چربی"
                />
              </div>
            )}
            {!bfpData && (
              <div className="flex items-center gap-2 text-xs text-[var(--label-3)] py-1">
                <Icon name="history" size={14} className="shrink-0" />
                <span>درصد چربی این شاگرد ثبت نشده است، بنابراین تفکیک بافت محاسبه نمی‌شود.</span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="flex items-center justify-between p-2 rounded-lg bg-[var(--surface)]">
                <span className="flex items-center gap-1.5 text-[var(--label-2)]">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
                  توده خالص بدون چربی (LBM):
                </span>
                <span className="font-black text-[var(--label)]">{mdash(leanMassKg, 'kg')}</span>
              </div>

              <div className="flex items-center justify-between p-2 rounded-lg bg-[var(--surface)]">
                <span className="flex items-center gap-1.5 text-[var(--label-2)]">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />
                  توده چربی بدن (Fat Mass):
                </span>
                <span className="font-black text-[var(--label)]">{mdash(fatMassKg, 'kg')}</span>
              </div>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-blue-500/[0.08] border border-blue-500/20 text-xs text-blue-700 dark:text-blue-300 leading-relaxed">
            <span className="font-black">خوانش داده‌ها: </span>
            {bfpData && leanMassKg != null
              ? `درصد چربی ثبت‌شده ${toPersianDigits(bfpData.bfp)}٪ (دسته ${bfpData.categoryFa}) و توده خالص ${toPersianDigits(leanMassKg)} کیلوگرم. مبنای تصمیم بعدی را روی همین اعداد بگذارید و پس از هر ارزیابی مجدد به‌روز کنید.`
              : 'برای این شاگرد داده‌ای ثبت نشده که بتوان توصیه‌ای بر آن بنا کرد.'}
          </div>
        </div>

        {/* Healthy Range & Target Weight Guidance */}
        <div className="p-4 sm:p-5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs space-y-3.5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black text-[var(--label)] m-0 flex items-center gap-2">
              <Icon name="target" size={16} className="text-emerald-500" />
              <span>محدوده وزن ایده‌آل و اهداف کالریک</span>
            </h3>
          </div>

          <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-3">
            {heightCm == null ? (
              <div className="flex items-center gap-2 text-xs text-[var(--label-3)]">
                <Icon name="history" size={14} className="shrink-0" />
                <span>قد این شاگرد ثبت نشده است، بنابراین بازه وزن ایده‌آل محاسبه نمی‌شود.</span>
              </div>
            ) : (
              <div className="flex items-center justify-between text-xs">
                <span className="text-[var(--label-3)]">بازه وزن متناسب با قد ({toPersianDigits(heightCm)}cm):</span>
                <span className="font-black text-emerald-600 dark:text-emerald-400">
                  {toPersianDigits(idealWeightMin)} الی {toPersianDigits(idealWeightMax)} کیلوگرم
                </span>
              </div>
            )}

            <div className="space-y-1 text-xs">
              {[
                { label: 'تراز کالری هایپرتروفی (+۳۰۰ kcal)', offset: 300, tone: 'text-amber-600' },
                { label: 'تراز کالری تثبیت (Maintenance)', offset: 0, tone: 'text-[var(--label)]' },
                { label: 'تراز کالری چربی‌سوزی (-۵۰۰ kcal)', offset: -500, tone: 'text-blue-600' },
              ].map(row => (
                <div key={row.label} className="flex justify-between text-[11px] text-[var(--label-3)]">
                  <span>{row.label}:</span>
                  <span className={`font-bold ${row.tone}`}>
                    {tdee == null ? '—' : `${toPersianDigits(tdee + row.offset)} kcal`}
                  </span>
                </div>
              ))}
              {tdee == null && (
                <p className="text-[10.5px] text-[var(--label-3)] m-0">
                  برای محاسبه ترازهای کالری، وزن، قد، سن و جنسیت شاگرد باید ثبت شده باشد.
                </p>
              )}
            </div>
          </div>

          {/* Quick Weigh-in logger */}
          <div className="flex items-center gap-2 pt-1">
            <input
              type="number"
              step="0.1"
              value={newWeighInVal}
              onChange={e => setNewWeighInVal(e.target.value)}
              placeholder="ثبت وزن جدید امروز (kg)"
              className="flex-1 p-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs font-bold text-[var(--label)] focus:outline-none focus:border-amber-500"
            />
            <button
              type="button"
              onClick={() => {
                if (newWeighInVal && Number(newWeighInVal) > 0) {
                  onLogWeighIn?.({ w: Number(newWeighInVal), note: 'توزین حضوری در باشگاه' })
                  setNewWeighInVal('')
                }
              }}
              className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-black shadow-xs cursor-pointer transition-colors"
            >
              ثبت توزین
            </button>
          </div>
        </div>
      </div>

      {/* Anthropometric Measurements & Muscle Symmetry Map */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-purple-500/15 text-purple-600 dark:text-purple-400 flex items-center justify-center">
              <Icon name="activity" size={17} />
            </div>
            <div>
              <h3 className="text-sm font-black text-[var(--label)] m-0">
                ابعاد آنتروپومتریک و پایش تقارن عضلانی (Circumferences & Symmetry)
              </h3>
              <p className="text-[11px] text-[var(--label-3)] m-0 mt-0.5">
                سنجش سایز دور عضلات اصلی جهت سنجش پیشرفت هایپرتروفیک
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              if (editingCirc) handleSaveMeasurements()
              else setEditingCirc(true)
            }}
            className="px-3 py-1.5 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface)] border border-[var(--sep)] text-xs font-bold text-[var(--label)] cursor-pointer transition-colors flex items-center gap-1.5"
          >
            <Icon name={editingCirc ? 'check' : 'edit'} size={13} />
            <span>{editingCirc ? 'ذخیره سایزها' : 'ویرایش اندازه‌ها'}</span>
          </button>
        </div>

        {/* Symmetry Alerts */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
          {[
            { label: 'عدم تقارن دور بازوها:', value: armAsymmetry, threshold: 1.5, ok: 1.0, okText: 'تقارن ایده‌آل', warnText: 'نیازمند تمرین تک‌دست' },
            { label: 'عدم تقارن دور ران‌ها:', value: thighAsymmetry, threshold: 2.0, ok: 1.5, okText: 'تقارن مطلوب', warnText: 'نیازمند تمرکز یونیلترال' },
          ].map(row => (
            <div key={row.label} className="p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] flex items-center justify-between">
              <span className="text-[var(--label-3)]">{row.label}</span>
              {row.value == null ? (
                <span className="font-black text-[var(--label-3)]">
                  — ({NOT_LOGGED})
                </span>
              ) : (
                <span className={`font-black ${Number(row.value) > row.threshold ? 'text-amber-600' : 'text-emerald-600'}`}>
                  {toPersianDigits(row.value)} سانتی‌متر ({Number(row.value) <= row.ok ? row.okText : row.warnText})
                </span>
              )}
            </div>
          ))}
        </div>

        {/* Measurements Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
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
          ].map(item => (
            <div key={item.key} className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-1 text-center">
              <span className="text-[11px] text-[var(--label-3)] block truncate">{item.label}</span>
              {editingCirc ? (
                <input
                  type="number"
                  step="0.5"
                  value={circumferences[item.key] ?? ''}
                  onChange={e => setCircumferences({ ...circumferences, [item.key]: e.target.value })}
                  className="w-full text-center py-1 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-xs font-black text-[var(--label)]"
                />
              ) : (
                <span className={`text-sm font-black ${sizeValue(item.key) == null ? 'text-[var(--label-3)]' : 'text-[var(--label)]'}`}>
                  {displayCirc(item.key, item.unit)}
                </span>
              )}
            </div>
          ))}
        </div>

        {!hasAnySize && !editingCirc && (
          <div className="flex items-center gap-2 text-xs text-[var(--label-3)]">
            <Icon name="clipboard" size={14} className="shrink-0" />
            <span>هنوز سایزی برای این شاگرد ثبت نشده است. با «ویرایش اندازه‌ها» ابعاد واقعی را وارد کنید.</span>
          </div>
        )}
      </div>
    </div>
  )
}
