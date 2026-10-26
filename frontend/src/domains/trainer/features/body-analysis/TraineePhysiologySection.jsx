import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import Icon from '../../../../components/ui/Icon.jsx'
import {
  calculateBMI,
  calculateBMR,
} from '../../../../lib/profile/profile-model.js'
import {
  calculateBFP,
  BMI_CATEGORIES,
} from '../../../../lib/profile/body-analysis.js'

export default function TraineePhysiologySection({
  selectedTrainee,
  onLogMeasurement,
  onLogWeighIn,
}) {
  const biometrics = selectedTrainee?.biometrics || {}
  const weightKg = Number(biometrics.weightKg) || 75
  const heightCm = Number(biometrics.heightCm) || 178
  const age = Number(selectedTrainee?.age) || 26
  const gender = selectedTrainee?.gender || 'male'
  const goal = selectedTrainee?.goal || 'افزایش حجم خشک و هایپرتروفی'

  // Physiological Calculations
  const bmiData = useMemo(() => {
    return calculateBMI(heightCm, weightKg)
  }, [heightCm, weightKg])

  const bfpData = useMemo(() => {
    return calculateBFP(bmiData.bmi, age, gender)
  }, [bmiData.bmi, age, gender])

  const bmr = useMemo(() => {
    return calculateBMR(heightCm, weightKg, gender, age)
  }, [heightCm, weightKg, gender, age])

  // Total Daily Energy Expenditure (TDEE) based on moderate training (1.55 factor)
  const tdee = useMemo(() => Math.round(bmr * 1.55), [bmr])

  // Lean Body Mass (LBM) & Fat Mass
  const fatMassKg = useMemo(() => Math.round((weightKg * (bfpData.bfp / 100)) * 10) / 10, [weightKg, bfpData.bfp])
  const leanMassKg = useMemo(() => Math.round((weightKg - fatMassKg) * 10) / 10, [weightKg, fatMassKg])

  // Ideal Healthy Weight Range (BMI 18.5 - 24.9)
  const idealWeightMin = useMemo(() => Math.round(18.5 * Math.pow(heightCm / 100, 2) * 10) / 10, [heightCm])
  const idealWeightMax = useMemo(() => Math.round(24.9 * Math.pow(heightCm / 100, 2) * 10) / 10, [heightCm])

  // Anthropometric Measurements State
  const initialCircumferences = {
    chest: 104,
    waist: 82,
    hips: 98,
    armRight: 38.5,
    armLeft: 38.0,
    thighRight: 59.0,
    thighLeft: 58.5,
    calfRight: 39.0,
    calfLeft: 39.0,
  }

  const [circumferences, setCircumferences] = useState(initialCircumferences)
  const [editingCirc, setEditingCirc] = useState(false)
  const [newWeighInVal, setNewWeighInVal] = useState('')

  const armAsymmetry = Math.abs(circumferences.armRight - circumferences.armLeft).toFixed(1)
  const thighAsymmetry = Math.abs(circumferences.thighRight - circumferences.thighLeft).toFixed(1)

  const handleSaveMeasurements = () => {
    onLogMeasurement?.(circumferences)
    setEditingCirc(false)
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
                قد: {toPersianDigits(heightCm)}cm · وزن جاری: {toPersianDigits(weightKg)}kg · سن: {toPersianDigits(age)} سال
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[var(--label-3)]">هدف شاگرد:</span>
            <span className="px-2.5 py-1 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 text-xs font-black border border-amber-500/25">
              {goal}
            </span>
          </div>
        </div>

        {/* 4 Key Physiological Gauges */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-4">
          {/* BMI */}
          <div className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[var(--label-3)] font-medium">شاخص توده بدنی (BMI)</span>
              <span
                className="text-[10px] font-black px-1.5 py-0.5 rounded-md"
                style={{ backgroundColor: `${bmiData.color}20`, color: bmiData.color }}
              >
                {bmiData.labelFa}
              </span>
            </div>
            <div className="text-xl sm:text-2xl font-black text-[var(--label)]">
              {toPersianDigits(bmiData.bmi)}
            </div>
            <p className="text-[10.5px] text-[var(--label-3)] m-0">
              محدوده سلامت نرمال: ۱۸.۵ الی ۲۴.۹
            </p>
          </div>

          {/* BFP */}
          <div className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[var(--label-3)] font-medium">درصد چربی (BFP)</span>
              <span
                className="text-[10px] font-black px-1.5 py-0.5 rounded-md"
                style={{ backgroundColor: `${bfpData.color}20`, color: bfpData.color }}
              >
                {bfpData.categoryFa}
              </span>
            </div>
            <div className="text-xl sm:text-2xl font-black text-[var(--label)]">
              {toPersianDigits(bfpData.bfp)}٪
            </div>
            <p className="text-[10.5px] text-[var(--label-3)] m-0">
              تخمین فرمول دورنبرگ فیزیولوژیک
            </p>
          </div>

          {/* BMR */}
          <div className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[var(--label-3)] font-medium">متابولیسم پایه (BMR)</span>
              <Icon name="flame" size={14} className="text-orange-500" />
            </div>
            <div className="text-xl sm:text-2xl font-black text-[var(--label)]">
              {toPersianDigits(bmr)} <span className="text-xs font-normal text-[var(--label-3)]">kcal</span>
            </div>
            <p className="text-[10.5px] text-[var(--label-3)] m-0">
              کالری بقا و کارکرد بیولوژیک در حالت استراحت
            </p>
          </div>

          {/* TDEE */}
          <div className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[var(--label-3)] font-medium">مصرف روزانه (TDEE)</span>
              <Icon name="bolt" size={14} className="text-amber-500" />
            </div>
            <div className="text-xl sm:text-2xl font-black text-amber-600 dark:text-amber-400">
              {toPersianDigits(tdee)} <span className="text-xs font-normal text-[var(--label-3)]">kcal</span>
            </div>
            <p className="text-[10.5px] text-[var(--label-3)] m-0">
              نقطه تثبیت وزن بر اساس سطح فعالیت ورزشی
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
              کل: {toPersianDigits(weightKg)} kg
            </span>
          </div>

          <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-2.5">
            {/* Visual Bar */}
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

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="flex items-center justify-between p-2 rounded-lg bg-[var(--surface)]">
                <span className="flex items-center gap-1.5 text-[var(--label-2)]">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
                  توده خالص بدون چربی (LBM):
                </span>
                <span className="font-black text-[var(--label)]">{toPersianDigits(leanMassKg)} kg</span>
              </div>

              <div className="flex items-center justify-between p-2 rounded-lg bg-[var(--surface)]">
                <span className="flex items-center gap-1.5 text-[var(--label-2)]">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />
                  توده چربی بدن (Fat Mass):
                </span>
                <span className="font-black text-[var(--label)]">{toPersianDigits(fatMassKg)} kg</span>
              </div>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-blue-500/[0.08] border border-blue-500/20 text-xs text-blue-700 dark:text-blue-300 leading-relaxed">
            <span className="font-black">توصیه مربیگری: </span>
            توده خالص {toPersianDigits(leanMassKg)} کیلوگرمی پتانسیل هایپرتروفی بالایی را نشان می‌دهد. با توجه به درصد چربی {toPersianDigits(bfpData.bfp)}٪، فاز بازتنظیم ترکیبی (Body Recomposition) بهترین رویکرد برای شاگرد است.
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
            <div className="flex items-center justify-between text-xs">
              <span className="text-[var(--label-3)]">بازه وزن متناسب با قد ({toPersianDigits(heightCm)}cm):</span>
              <span className="font-black text-emerald-600 dark:text-emerald-400">
                {toPersianDigits(idealWeightMin)} الی {toPersianDigits(idealWeightMax)} کیلوگرم
              </span>
            </div>

            <div className="space-y-1 text-xs">
              <div className="flex justify-between text-[11px] text-[var(--label-3)]">
                <span>تراز کالری هایپرتروفی (+۳۰۰ kcal):</span>
                <span className="font-bold text-amber-600">{toPersianDigits(tdee + 300)} kcal</span>
              </div>
              <div className="flex justify-between text-[11px] text-[var(--label-3)]">
                <span>تراز کالری تثبیت (Maintenance):</span>
                <span className="font-bold text-[var(--label)]">{toPersianDigits(tdee)} kcal</span>
              </div>
              <div className="flex justify-between text-[11px] text-[var(--label-3)]">
                <span>تراز کالری چربی‌سوزی (-۵۰۰ kcal):</span>
                <span className="font-bold text-blue-600">{toPersianDigits(tdee - 500)} kcal</span>
              </div>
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
          <div className="p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] flex items-center justify-between">
            <span className="text-[var(--label-3)]">عدم تقارن دور بازوها:</span>
            <span className={`font-black ${Number(armAsymmetry) > 1.5 ? 'text-amber-600' : 'text-emerald-600'}`}>
              {toPersianDigits(armAsymmetry)} سانتی‌متر ({Number(armAsymmetry) <= 1.0 ? 'تقارن ایده‌آل' : 'نیازمند تمرین تک‌دست'})
            </span>
          </div>
          <div className="p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] flex items-center justify-between">
            <span className="text-[var(--label-3)]">عدم تقارن دور ران‌ها:</span>
            <span className={`font-black ${Number(thighAsymmetry) > 2.0 ? 'text-amber-600' : 'text-emerald-600'}`}>
              {toPersianDigits(thighAsymmetry)} سانتی‌متر ({Number(thighAsymmetry) <= 1.5 ? 'تقارن مطلوب' : 'نیازمند تمرکز یونیلترال'})
            </span>
          </div>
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
                  value={circumferences[item.key] || ''}
                  onChange={e => setCircumferences({ ...circumferences, [item.key]: Number(e.target.value) })}
                  className="w-full text-center py-1 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-xs font-black text-[var(--label)]"
                />
              ) : (
                <span className="text-sm font-black text-[var(--label)]">
                  {toPersianDigits(circumferences[item.key] || '–')} {item.unit}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
