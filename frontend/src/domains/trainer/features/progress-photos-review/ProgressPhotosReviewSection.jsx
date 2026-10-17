import { useState, useMemo } from 'react'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import Icon from '../../../../components/ui/Icon.jsx'

// ── Jackson-Pollock 3-Site Skinfold Caliper Calculation ──────────────────────
export function calculateJacksonPollock({ chest, abdomen, thigh, age = 30, gender = 'male' }) {
  const c = Number(chest) || 0
  const a = Number(abdomen) || 0
  const t = Number(thigh) || 0
  const sum = c + a + t
  if (sum <= 0) return null

  let bd = 1.0
  if (gender === 'male') {
    bd = 1.10938 - (0.0008267 * sum) + (0.0000016 * Math.pow(sum, 2)) - (0.0002574 * age)
  } else {
    bd = 1.0994921 - (0.0009929 * sum) + (0.0000023 * Math.pow(sum, 2)) - (0.0001392 * age)
  }

  if (bd <= 0) return null
  const bodyFatPct = Math.max(3, Math.min(50, ((4.95 / bd) - 4.5) * 100))
  return {
    sumMm: sum,
    bodyDensity: Math.round(bd * 10000) / 10000,
    bodyFatPct: Math.round(bodyFatPct * 10) / 10,
  }
}

export default function ProgressPhotosReviewSection({
  selectedTrainee,
  selectedPoseAngle = 'front',
  setSelectedPoseAngle,
  compareBeforePhotoId,
  setCompareBeforePhotoId,
  compareAfterPhotoId,
  setCompareAfterPhotoId,
  compareSliderPct = 50,
  setCompareSliderPct,
  onRequestNewPhotos,
  onOpenPhotoDetail,
  bodyweightLogs = [],
  measurementsLogs = [],
  onLogWeighIn,
  onLogMeasurement,
}) {
  const [activeSubView, setActiveSubView] = useState('photos') // 'photos' | 'anthropometrics'
  const [newWeight, setNewWeight] = useState('')
  const [newWeightNote, setNewWeightNote] = useState('')
  const [isAddingWeight, setIsAddingWeight] = useState(false)

  // Circumferences
  const [newChest, setNewChest] = useState('')
  const [newWaist, setNewWaist] = useState('')
  const [newHip, setNewHip] = useState('')
  const [newArm, setNewArm] = useState('')
  const [newThigh, setNewThigh] = useState('')
  const [isAddingMeasurement, setIsAddingMeasurement] = useState(false)

  // Jackson-Pollock 3-Site Caliper Inputs
  const [caliperChest, setCaliperChest] = useState('12')
  const [caliperAbdomen, setCaliperAbdomen] = useState('18')
  const [caliperThigh, setCaliperThigh] = useState('14')
  const [isEditingCaliper, setIsEditingCaliper] = useState(false)

  const currentWeightKg = useMemo(() => {
    if (bodyweightLogs.length > 0 && bodyweightLogs[0]?.w) return bodyweightLogs[0].w
    return selectedTrainee?.weightKg || 80.5
  }, [bodyweightLogs, selectedTrainee])

  const traineeAge = selectedTrainee?.age || 30
  const traineeGender = selectedTrainee?.gender || 'male'

  // Caliper result calculation
  const caliperResult = useMemo(() => {
    return calculateJacksonPollock({
      chest: caliperChest,
      abdomen: caliperAbdomen,
      thigh: caliperThigh,
      age: traineeAge,
      gender: traineeGender,
    })
  }, [caliperChest, caliperAbdomen, caliperThigh, traineeAge, traineeGender])

  // Body Composition metrics (Fat Mass & Lean Body Mass)
  const bodyComp = useMemo(() => {
    const bf = caliperResult?.bodyFatPct || 15.4
    const fatMassKg = Math.round(((currentWeightKg * bf) / 100) * 10) / 10
    const lbmKg = Math.round((currentWeightKg - fatMassKg) * 10) / 10
    return {
      bodyFatPct: bf,
      fatMassKg,
      lbmKg,
    }
  }, [currentWeightKg, caliperResult])

  // Waist-to-Hip Ratio (WHR)
  const whrResult = useMemo(() => {
    const w = Number(newWaist) || 81
    const h = Number(newHip) || 96
    const ratio = Math.round((w / h) * 100) / 100
    const isOptimal = traineeGender === 'male' ? ratio <= 0.90 : ratio <= 0.85
    return {
      waistCm: w,
      hipCm: h,
      ratio,
      isOptimal,
    }
  }, [newWaist, newHip, traineeGender])

  const history = selectedTrainee?.photoHistory || [
    {
      id: 'ph_1',
      jalaliDate: '۱۴۰۴/۱۰/۱۵',
      phase: 'شروع دوره (Baseline)',
      weightKg: 82.5,
      bodyFatPct: 18.4,
      notes: 'بدون پمپ، نور طبیعی صبحگاهی',
      angles: {
        front: { note: 'تقارن شانه مناسب، عضلات شکم نیاز به کات' },
        back: { note: 'پهن بودن نسبی عضلات پشتی بزرگ' },
        side: { note: 'وضعیت قرارگیری لگن نرمال' },
      },
    },
    {
      id: 'ph_2',
      jalaliDate: '۱۴۰۵/۰۱/۲۰',
      phase: 'پایان فاز هایپرتروفی (Week 12)',
      weightKg: 78.5,
      bodyFatPct: 14.2,
      notes: 'پایان دوره کات و فشرده‌سازی عضلانی',
      angles: {
        front: { note: 'خط شکمی ۶ تکه کاملاً تفکیک شده' },
        back: { note: 'تفکیک فیله‌های کمری و تراکم دلتوئید خلفی' },
        side: { note: 'کات عمیق عضلات چهارسر و همسترینگ' },
      },
    },
  ]

  const hasCompare = history.length >= 2
  const beforeItem = history.find(h => h.id === compareBeforePhotoId) || history[0]
  const afterItem = history.find(h => h.id === compareAfterPhotoId) || history[history.length - 1]
  const beforeAngle = beforeItem?.angles?.[selectedPoseAngle] || {}
  const afterAngle = afterItem?.angles?.[selectedPoseAngle] || {}

  const handleSaveWeighIn = () => {
    const val = Number(newWeight)
    if (!val || val <= 0) return
    onLogWeighIn?.({ w: val, note: newWeightNote || 'ثبت وزن توسط مربی' })
    setNewWeight('')
    setNewWeightNote('')
    setIsAddingWeight(false)
  }

  const handleSaveMeasurement = () => {
    onLogMeasurement?.({
      chest: Number(newChest) || undefined,
      waist: Number(newWaist) || undefined,
      hip: Number(newHip) || undefined,
      arm: Number(newArm) || undefined,
      thigh: Number(newThigh) || undefined,
    })
    setNewChest('')
    setNewWaist('')
    setNewHip('')
    setNewArm('')
    setNewThigh('')
    setIsAddingMeasurement(false)
  }

  return (
    <div className="space-y-4 font-sans text-start">
      {/* 1. Header & Section Switcher */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-orange-500/15 text-orange-600 dark:text-orange-400 flex items-center justify-center">
              <Icon name="camera" size={17} />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-extrabold text-[var(--label)] m-0">
                پایش پیشرفت بدنی، آنتروپومتری و کالیپر چربی‌سنجی
              </h2>
              <p className="text-xs text-[var(--label-3)] m-0 mt-0.5">
                مقایسه تصویری رو در رو + کالیپر ۳ نقطه‌ای Jackson-Pollock و تحلیل نسبت دور کمر به باسن (WHR)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center gap-1 p-1 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs font-bold">
              <button
                type="button"
                onClick={() => setActiveSubView('photos')}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  activeSubView === 'photos'
                    ? 'bg-orange-600 text-white shadow-2xs'
                    : 'text-[var(--label-3)] hover:text-[var(--label)]'
                }`}
              >
                آلبوم عکس و فیگورها
              </button>
              <button
                type="button"
                onClick={() => setActiveSubView('anthropometrics')}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  activeSubView === 'anthropometrics'
                    ? 'bg-orange-600 text-white shadow-2xs'
                    : 'text-[var(--label-3)] hover:text-[var(--label)]'
                }`}
              >
                آنتروپومتری و کالیپر ۳ نقطه‌ای
              </button>
            </div>

            <button
              type="button"
              onClick={onRequestNewPhotos}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black bg-orange-600 hover:bg-orange-500 text-white shadow-xs cursor-pointer transition-colors"
            >
              <Icon name="camera" size={13} />
              <span>درخواست عکس فیگور</span>
            </button>
          </div>
        </div>

        {activeSubView === 'photos' && (
          <div className="flex items-center justify-between flex-wrap gap-2 pt-3 border-t border-[var(--sep)] text-xs">
            <div className="flex items-center gap-1.5">
              <span className="text-[var(--label-3)] font-medium">زاویه فیگور بدنی:</span>
              {[
                { id: 'front', label: 'نمای قدامی (Front)' },
                { id: 'back', label: 'نمای خلفی (Back)' },
                { id: 'side', label: 'نمای جانبی (Side)' },
              ].map(ang => (
                <button
                  key={ang.id}
                  type="button"
                  onClick={() => setSelectedPoseAngle(ang.id)}
                  className={`px-3 py-1 rounded-xl font-bold transition-all cursor-pointer ${
                    selectedPoseAngle === ang.id
                      ? 'bg-orange-600 text-white shadow-2xs'
                      : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)]'
                  }`}
                >
                  {ang.label}
                </button>
              ))}
            </div>

            <div className="text-[11px] font-bold text-[var(--label-3)]">
              تعداد مراحل ثبت‌شده: {toPersianDigits(history.length)} مرحله
            </div>
          </div>
        )}
      </div>

      {/* VIEW A: Photos Comparison & Gallery */}
      {activeSubView === 'photos' && (
        <div className="space-y-4">
          {/* Comparison Slider */}
          {hasCompare && (
            <div className="p-4 sm:p-5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2 border-b border-[var(--sep)] pb-3">
                <div className="flex items-center gap-2">
                  <Icon name="sparkles" size={16} className="text-orange-500" />
                  <h3 className="text-sm font-extrabold text-[var(--label)] m-0">
                    اسلایدر مقایسه رو در رو بر اساس تاریخ چک‌این
                  </h3>
                </div>

                <div className="flex items-center gap-2 text-xs flex-wrap">
                  <div className="flex items-center gap-1.5">
                    <label className="text-[var(--label-3)]">قبل:</label>
                    <select
                      value={beforeItem?.id}
                      onChange={e => setCompareBeforePhotoId(e.target.value)}
                      className="px-2 py-1 rounded-lg border border-[var(--sep)] bg-[var(--surface-2)] font-bold text-[var(--label)] cursor-pointer text-xs"
                    >
                      {history.map(h => (
                        <option key={h.id} value={h.id}>
                          {h.jalaliDate} - {h.phase}
                        </option>
                      ))}
                    </select>
                  </div>

                  <span className="text-[var(--label-3)]">در برابر</span>

                  <div className="flex items-center gap-1.5">
                    <label className="text-[var(--label-3)]">بعد:</label>
                    <select
                      value={afterItem?.id}
                      onChange={e => setCompareAfterPhotoId(e.target.value)}
                      className="px-2 py-1 rounded-lg border border-[var(--sep)] bg-[var(--surface-2)] font-bold text-[var(--label)] cursor-pointer text-xs"
                    >
                      {history.map(h => (
                        <option key={h.id} value={h.id}>
                          {h.jalaliDate} - {h.phase}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Slider Viewport */}
              <div className="rounded-2xl p-4 bg-[var(--surface-2)] border border-[var(--sep)] space-y-3">
                <div className="relative h-64 rounded-xl overflow-hidden bg-black/10 dark:bg-black/30 flex items-center justify-center select-none border border-[var(--sep)]">
                  {/* Left "Before" Canvas */}
                  <div
                    className="absolute inset-y-0 left-0 bg-neutral-200 dark:bg-neutral-800 flex flex-col items-center justify-center overflow-hidden border-e-2 border-orange-500 z-10"
                    style={{ width: `${compareSliderPct}%` }}
                  >
                    <div className="text-center p-4">
                      <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-black/10 dark:white/10 text-[var(--label-2)] mb-1 inline-block">
                        عکس قبل
                      </span>
                      <div className="font-mono font-black text-sm text-[var(--label)] mt-1">
                        {beforeItem?.jalaliDate}
                      </div>
                      <div className="text-xs text-[var(--label-2)] mt-1 font-mono">
                        وزن: {toPersianDigits(beforeItem?.weightKg)}kg • چربی: ٪{toPersianDigits(beforeItem?.bodyFatPct)}
                      </div>
                      <div className="mt-2 text-[11px] text-[var(--label-3)] bg-[var(--surface)] px-2.5 py-1 rounded-lg border border-[var(--sep)]">
                        {beforeAngle?.note || 'فیگور اولیه بدون پمپ'}
                      </div>
                    </div>
                  </div>

                  {/* Right "After" Canvas */}
                  <div className="absolute inset-y-0 right-0 flex flex-col items-center justify-center p-4 text-center">
                    <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-orange-500/15 text-orange-600 dark:text-orange-400 mb-1 inline-block">
                      عکس بعد (پیشرفت)
                    </span>
                    <div className="font-mono font-black text-sm text-[var(--label)] mt-1">
                      {afterItem?.jalaliDate}
                    </div>
                    <div className="text-xs text-[var(--label-2)] mt-1 font-mono">
                      وزن: {toPersianDigits(afterItem?.weightKg)}kg • چربی: ٪{toPersianDigits(afterItem?.bodyFatPct)}
                    </div>
                    <div className="mt-2 text-[11px] text-[var(--label-3)] bg-[var(--surface)] px-2.5 py-1 rounded-lg border border-[var(--sep)]">
                      {afterAngle?.note || 'تفکیک عضلانی و هایپرتروفی'}
                    </div>
                  </div>
                </div>

                {/* Slider Range Input */}
                <div className="flex items-center gap-3 text-xs">
                  <span className="text-[var(--label-3)] shrink-0 font-medium">جابجایی اسلایدر:</span>
                  <input
                    type="range"
                    min="5"
                    max="95"
                    value={compareSliderPct}
                    onChange={e => setCompareSliderPct(Number(e.target.value))}
                    className="w-full accent-orange-600 cursor-pointer"
                  />
                  <span className="font-mono font-bold shrink-0 text-orange-600">٪{toPersianDigits(compareSliderPct)}</span>
                </div>
              </div>
            </div>
          )}

          {/* Gallery Cards */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs space-y-3.5">
            <h3 className="text-sm font-extrabold text-[var(--label)] m-0 border-b border-[var(--sep)] pb-2.5">
              گالری مراحل چک‌این تصویری شاگرد
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {history.map(item => (
                <div
                  key={item.id}
                  className="p-3.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] space-y-2.5"
                >
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-[var(--label)]">{item.jalaliDate}</span>
                    <span className="text-[10px] text-orange-600 bg-orange-500/10 px-2 py-0.5 rounded-md font-mono">{item.phase}</span>
                  </div>

                  <div className="h-32 rounded-lg border border-[var(--sep)] flex flex-col items-center justify-center text-center p-2 bg-[var(--surface)]">
                    <div className="w-10 h-10 rounded-full bg-orange-500/10 text-orange-600 flex items-center justify-center mb-1">
                      <Icon name="camera" size={18} />
                    </div>
                    <div className="text-xs font-extrabold text-[var(--label)]">
                      {selectedPoseAngle === 'front' ? 'نمای قدامی' : selectedPoseAngle === 'back' ? 'نمای خلفی' : 'نمای جانبی'}
                    </div>
                    <div className="text-[10.5px] text-[var(--label-3)] mt-0.5 font-mono">
                      {toPersianDigits(item.weightKg)}kg • ٪{toPersianDigits(item.bodyFatPct)}
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs pt-1">
                    <span className="text-[11px] text-[var(--label-3)] truncate max-w-[120px]">{item.notes}</span>
                    <button
                      type="button"
                      onClick={() => onOpenPhotoDetail?.(item)}
                      className="px-2.5 py-1 rounded-lg border border-[var(--sep)] bg-[var(--surface)] hover:bg-black/5 dark:hover:bg-white/5 font-bold cursor-pointer transition-colors text-[11px]"
                    >
                      بررسی جزئیات
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* VIEW B: Anthropometric Measurements & Caliper Telemetry */}
      {activeSubView === 'anthropometrics' && (
        <div className="space-y-4">
          {/* Jackson-Pollock 3-Site Caliper & Body Composition Card */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--sep)] pb-3 flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-purple-500/15 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                  <Icon name="scale" size={17} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-extrabold text-[var(--label)] m-0">
                      فرمول چربی‌سنجی ۳ نقطه‌ای کالیپر (Jackson-Pollock 3-Site)
                    </h3>
                    <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-600 dark:text-purple-400 border border-purple-500/25">
                      درصد چربی: {toPersianDigits(bodyComp.bodyFatPct)}٪
                    </span>
                  </div>
                  <p className="text-xs text-[var(--label-3)] m-0 mt-0.5">
                    محاسبه علمی چگالی بدن، توده عضلانی خالص (LBM) و وزن بافت چربی
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsEditingCaliper(v => !v)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-[var(--surface-2)] text-[var(--label)] border border-[var(--sep)] hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
              >
                <Icon name={isEditingCaliper ? 'x' : 'edit'} size={13} />
                <span>{isEditingCaliper ? 'انصراف' : 'ثبت ضخامت کالیپر'}</span>
              </button>
            </div>

            {/* Caliper Skinfold Inputs */}
            {isEditingCaliper && (
              <div className="p-3.5 rounded-xl bg-purple-500/10 border border-purple-500/20 space-y-2 text-xs">
                <div className="font-bold text-purple-700 dark:text-purple-300">
                  ثبت ضخامت چین پوستی به میلی‌متر (Skinfold Caliper in mm):
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div>
                    <label className="text-[10.5px] font-bold text-[var(--label-2)] block mb-1">
                      چین سینه (Chest fold):
                    </label>
                    <input
                      type="number"
                      value={caliperChest}
                      onChange={e => setCaliperChest(e.target.value)}
                      placeholder="mm"
                      className="w-full px-3 py-1.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-[var(--label)] font-mono"
                    />
                  </div>

                  <div>
                    <label className="text-[10.5px] font-bold text-[var(--label-2)] block mb-1">
                      چین شکمی (Abdominal fold):
                    </label>
                    <input
                      type="number"
                      value={caliperAbdomen}
                      onChange={e => setCaliperAbdomen(e.target.value)}
                      placeholder="mm"
                      className="w-full px-3 py-1.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-[var(--label)] font-mono"
                    />
                  </div>

                  <div>
                    <label className="text-[10.5px] font-bold text-[var(--label-2)] block mb-1">
                      چین ران (Thigh fold):
                    </label>
                    <input
                      type="number"
                      value={caliperThigh}
                      onChange={e => setCaliperThigh(e.target.value)}
                      placeholder="mm"
                      className="w-full px-3 py-1.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-[var(--label)] font-mono"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={() => setIsEditingCaliper(false)}
                    className="px-4 py-1.5 rounded-xl bg-purple-600 text-white font-black cursor-pointer hover:bg-purple-500 shadow-2xs"
                  >
                    محاسبه و تایید درصد چربی
                  </button>
                </div>
              </div>
            )}

            {/* 4 Body Composition Metric Badges */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-start">
              <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)]">
                <div className="text-[11px] font-bold text-[var(--label-3)]">درصد چربی بدنی (Body Fat)</div>
                <div className="text-xl font-black font-mono text-purple-600 dark:text-purple-400 mt-1">
                  ٪{toPersianDigits(bodyComp.bodyFatPct)}
                </div>
                <div className="text-[10px] text-[var(--label-3)] mt-0.5">
                  فرمول کالیپر ۳ نقطه‌ای
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)]">
                <div className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">توده عضلانی خالص (LBM)</div>
                <div className="text-xl font-black font-mono text-emerald-600 dark:text-emerald-400 mt-1">
                  {toPersianDigits(bodyComp.lbmKg)} <span className="text-xs font-normal text-[var(--label-3)]">kg</span>
                </div>
                <div className="text-[10px] text-[var(--label-3)] mt-0.5">
                  وزن بدون احتساب چربی
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)]">
                <div className="text-[11px] font-bold text-amber-600 dark:text-amber-400">وزن کل بافت چربی</div>
                <div className="text-xl font-black font-mono text-amber-600 dark:text-amber-400 mt-1">
                  {toPersianDigits(bodyComp.fatMassKg)} <span className="text-xs font-normal text-[var(--label-3)]">kg</span>
                </div>
                <div className="text-[10px] text-[var(--label-3)] mt-0.5">
                  کل ذخیره آدیپوز بدن
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)]">
                <div className="text-[11px] font-bold text-blue-600 dark:text-blue-400">نسبت کمر به باسن (WHR)</div>
                <div className="text-xl font-black font-mono text-blue-600 dark:text-blue-400 mt-1">
                  {toPersianDigits(whrResult.ratio)}
                </div>
                <div className="text-[10px] text-[var(--label-3)] mt-0.5 truncate">
                  {whrResult.isOptimal ? '✅ سلامت قلبی-متابولیک' : '⚠️ تجمع چربی احشایی'}
                </div>
              </div>
            </div>
          </div>

          {/* Live Weigh-in Logs */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs space-y-3.5">
            <div className="flex items-center justify-between border-b border-[var(--sep)] pb-3">
              <div className="flex items-center gap-2">
                <Icon name="activity" size={16} className="text-orange-500" />
                <h3 className="text-sm font-extrabold text-[var(--label)] m-0">
                  سوابق وزن و توزین بدنی شاگرد (Weigh-ins Log)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsAddingWeight(v => !v)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-[var(--surface-2)] text-[var(--label)] border border-[var(--sep)] hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
              >
                <Icon name={isAddingWeight ? 'x' : 'plus'} size={13} />
                <span>{isAddingWeight ? 'انصراف' : 'ثبت وزن جدید'}</span>
              </button>
            </div>

            {isAddingWeight && (
              <div className="p-3.5 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-center gap-2 flex-wrap text-xs">
                <input
                  type="number"
                  step="0.1"
                  placeholder="وزن به کیلوگرم (مثلاً ۷۸.۵)"
                  value={newWeight}
                  onChange={e => setNewWeight(e.target.value)}
                  className="px-3 py-1.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-[var(--label)] font-mono font-bold w-48 focus:outline-none"
                />
                <input
                  type="text"
                  placeholder="یادداشت (مثلاً ناشتا پس از بیدار شدن)"
                  value={newWeightNote}
                  onChange={e => setNewWeightNote(e.target.value)}
                  className="px-3 py-1.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-[var(--label)] flex-1 min-w-[180px] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleSaveWeighIn}
                  className="px-4 py-1.5 rounded-xl bg-orange-600 text-white font-black cursor-pointer hover:bg-orange-500 shadow-2xs"
                >
                  ذخیره در پرونده
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5">
              {(bodyweightLogs.length > 0 ? bodyweightLogs : [
                { d: '1405-01-20', w: 78.5, note: 'توزین صبحگاهی' },
                { d: '1405-01-10', w: 79.2, note: 'پایان هفته دوم' },
                { d: '1404-12-25', w: 80.4, note: 'شروع دوره' },
              ]).slice(0, 8).map((log, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] flex items-center justify-between text-xs">
                  <div>
                    <div className="font-mono text-[11px] text-[var(--label-3)]">{log.d}</div>
                    <div className="text-[10px] text-[var(--label-3)] truncate mt-0.5">{log.note || 'توزین'}</div>
                  </div>
                  <div className="font-mono font-black text-base text-[var(--label)]">
                    {toPersianDigits(log.w)} <span className="text-[10px] font-normal text-[var(--label-3)]">kg</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Circumference Measurements (Chest, Waist, Hip, Arm, Thigh) */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs space-y-3.5">
            <div className="flex items-center justify-between border-b border-[var(--sep)] pb-3">
              <div className="flex items-center gap-2">
                <Icon name="dumbbell" size={16} className="text-orange-500" />
                <h3 className="text-sm font-extrabold text-[var(--label)] m-0">
                  سوابق محیط عضلات و نسبت‌های آنتروپومتریک
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsAddingMeasurement(v => !v)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-[var(--surface-2)] text-[var(--label)] border border-[var(--sep)] hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
              >
                <Icon name={isAddingMeasurement ? 'x' : 'plus'} size={13} />
                <span>{isAddingMeasurement ? 'انصراف' : 'ثبت سایز جدید'}</span>
              </button>
            </div>

            {isAddingMeasurement && (
              <div className="p-3.5 rounded-xl bg-orange-500/10 border border-orange-500/20 space-y-2 text-xs">
                <div className="font-bold text-orange-700 dark:text-orange-400">ثبت اندازه‌های جدید دور عضلات (سانتی‌متر):</div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  <input
                    type="number"
                    placeholder="دور سینه (cm)"
                    value={newChest}
                    onChange={e => setNewChest(e.target.value)}
                    className="px-3 py-1.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-[var(--label)] focus:outline-none"
                  />
                  <input
                    type="number"
                    placeholder="دور کمر (cm)"
                    value={newWaist}
                    onChange={e => setNewWaist(e.target.value)}
                    className="px-3 py-1.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-[var(--label)] focus:outline-none"
                  />
                  <input
                    type="number"
                    placeholder="دور باسن (cm)"
                    value={newHip}
                    onChange={e => setNewHip(e.target.value)}
                    className="px-3 py-1.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-[var(--label)] focus:outline-none"
                  />
                  <input
                    type="number"
                    placeholder="دور بازو (cm)"
                    value={newArm}
                    onChange={e => setNewArm(e.target.value)}
                    className="px-3 py-1.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-[var(--label)] focus:outline-none"
                  />
                  <input
                    type="number"
                    placeholder="دور ران (cm)"
                    value={newThigh}
                    onChange={e => setNewThigh(e.target.value)}
                    className="px-3 py-1.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-[var(--label)] focus:outline-none"
                  />
                </div>
                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={handleSaveMeasurement}
                    className="px-4 py-1.5 rounded-xl bg-orange-600 text-white font-black cursor-pointer hover:bg-orange-500 shadow-2xs"
                  >
                    ذخیره اندازه‌ها در پروفایل
                  </button>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-center">
              <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)]">
                <div className="text-[11px] font-bold text-[var(--label-3)]">دور سینه</div>
                <div className="text-lg font-black font-mono text-[var(--label)] mt-1">۱۰۴ <span className="text-[10px] text-[var(--label-3)]">cm</span></div>
              </div>
              <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)]">
                <div className="text-[11px] font-bold text-[var(--label-3)]">دور کمر</div>
                <div className="text-lg font-black font-mono text-[var(--label)] mt-1">۸۱ <span className="text-[10px] text-[var(--label-3)]">cm</span></div>
              </div>
              <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)]">
                <div className="text-[11px] font-bold text-[var(--label-3)]">دور باسن</div>
                <div className="text-lg font-black font-mono text-[var(--label)] mt-1">۹۶ <span className="text-[10px] text-[var(--label-3)]">cm</span></div>
              </div>
              <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)]">
                <div className="text-[11px] font-bold text-[var(--label-3)]">دور بازو</div>
                <div className="text-lg font-black font-mono text-[var(--label)] mt-1">۳۹.۵ <span className="text-[10px] text-[var(--label-3)]">cm</span></div>
              </div>
              <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)]">
                <div className="text-[11px] font-bold text-[var(--label-3)]">دور ران</div>
                <div className="text-lg font-black font-mono text-[var(--label)] mt-1">۶۰.۵ <span className="text-[10px] text-[var(--label-3)]">cm</span></div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
