import { useState, useMemo } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'

const NOT_LOGGED = 'ثبت نشده'

function num(value) {
  const n = Number(value)
  return Number.isFinite(n) && n > 0 ? n : null
}

function mdash(value, unit = '') {
  const n = num(value)
  return n == null ? '—' : `${toPersianDigits(n)}${unit ? ` ${unit}` : ''}`
}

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

  // Jackson-Pollock 3-Site Caliper Inputs — empty until the coach measures the trainee
  const [caliperChest, setCaliperChest] = useState('')
  const [caliperAbdomen, setCaliperAbdomen] = useState('')
  const [caliperThigh, setCaliperThigh] = useState('')
  const [isEditingCaliper, setIsEditingCaliper] = useState(false)

  const currentWeightKg = useMemo(() => {
    const lastLog = num(bodyweightLogs[0]?.w)
    if (lastLog != null) return lastLog
    return num(selectedTrainee?.weightKg ?? selectedTrainee?.biometrics?.weightKg)
  }, [bodyweightLogs, selectedTrainee])

  const traineeAge = num(selectedTrainee?.age)
  // The Jackson-Pollock equation needs sex and age; never assume them for the trainee.
  const [genderChoice, setGenderChoice] = useState('')
  const traineeGender = selectedTrainee?.gender || genderChoice || ''

  // Caliper result calculation
  const caliperResult = useMemo(() => {
    if (traineeAge == null || !traineeGender) return null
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
    const bf = caliperResult?.bodyFatPct
    if (bf == null || currentWeightKg == null) {
      return { bodyFatPct: null, fatMassKg: null, lbmKg: null }
    }
    const fatMassKg = Math.round(((currentWeightKg * bf) / 100) * 10) / 10
    const lbmKg = Math.round((currentWeightKg - fatMassKg) * 10) / 10
    return { bodyFatPct: bf, fatMassKg, lbmKg }
  }, [currentWeightKg, caliperResult])

  const latestMeasurement = measurementsLogs?.[0] || null

  // Waist-to-Hip Ratio (WHR) — typed values preview live, otherwise the last recorded sizes
  const whrResult = useMemo(() => {
    const w = num(newWaist) ?? num(latestMeasurement?.waist)
    const h = num(newHip) ?? num(latestMeasurement?.hip)
    if (w == null || h == null || !traineeGender) {
      return { waistCm: w, hipCm: h, ratio: null, isOptimal: null }
    }
    const ratio = Math.round((w / h) * 100) / 100
    return {
      waistCm: w,
      hipCm: h,
      ratio,
      isOptimal: traineeGender === 'male' ? ratio <= 0.9 : ratio <= 0.85,
    }
  }, [newWaist, newHip, latestMeasurement, traineeGender])

  const history = Array.isArray(selectedTrainee?.photoHistory) ? selectedTrainee.photoHistory : []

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
            <div className="dossier-nav" role="group" aria-label="نمای پرونده پیشرفت">
              <button
                type="button"
                onClick={() => setActiveSubView('photos')}
                aria-current={activeSubView === 'photos' ? 'true' : undefined}
                className={`dossier-chip${activeSubView === 'photos' ? ' is-active' : ''}`}
              >
                آلبوم عکس و فیگورها
              </button>
              <button
                type="button"
                onClick={() => setActiveSubView('anthropometrics')}
                aria-current={activeSubView === 'anthropometrics' ? 'true' : undefined}
                className={`dossier-chip${activeSubView === 'anthropometrics' ? ' is-active' : ''}`}
              >
                آنتروپومتری و کالیپر ۳ نقطه‌ای
              </button>
            </div>

            <button
              type="button"
              onClick={onRequestNewPhotos}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black bg-[var(--label)] hover:opacity-90 text-[var(--surface)] shadow-xs cursor-pointer transition-opacity"
            >
              <Icon name="camera" size={13} />
              <span>درخواست عکس فیگور</span>
            </button>
          </div>
        </div>

        {activeSubView === 'photos' && (
          <div className="flex items-center justify-between flex-wrap gap-2 pt-3 border-t border-[var(--sep)] text-xs">
            <div className="dossier-nav" role="group" aria-label="زاویه فیگور">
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
                  aria-current={selectedPoseAngle === ang.id ? 'true' : undefined}
                  className={`dossier-chip${selectedPoseAngle === ang.id ? ' is-active' : ''}`}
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
                        وزن: {mdash(beforeItem?.weightKg, 'kg')} • {beforeItem?.bodyFatPct == null ? 'چربی: —' : `چربی: ٪${toPersianDigits(beforeItem.bodyFatPct)}`}
                      </div>
                      <div className="mt-2 text-[11px] text-[var(--label-3)] bg-[var(--surface)] px-2.5 py-1 rounded-lg border border-[var(--sep)]">
                        {beforeAngle?.note || 'یادداشتی برای این زاویه ثبت نشده'}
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
                      وزن: {mdash(afterItem?.weightKg, 'kg')} • {afterItem?.bodyFatPct == null ? 'چربی: —' : `چربی: ٪${toPersianDigits(afterItem.bodyFatPct)}`}
                    </div>
                    <div className="mt-2 text-[11px] text-[var(--label-3)] bg-[var(--surface)] px-2.5 py-1 rounded-lg border border-[var(--sep)]">
                      {afterAngle?.note || 'یادداشتی برای این زاویه ثبت نشده'}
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
                      {mdash(item.weightKg, 'kg')} • {item.bodyFatPct == null ? 'چربی: —' : `٪${toPersianDigits(item.bodyFatPct)}`}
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

              {history.length === 0 && (
                <div className="sm:col-span-2 md:col-span-3 p-6 rounded-xl border border-dashed border-[var(--sep)] text-center text-xs text-[var(--label-3)]">
                  هنوز مرحله‌ای با عکس فیگور برای این شاگرد ثبت نشده است. با «درخواست عکس فیگور» از شاگرد بخواهید ثبت انجام دهد.
                </div>
              )}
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
                      درصد چربی: {bodyComp.bodyFatPct == null ? '—' : `${toPersianDigits(bodyComp.bodyFatPct)}٪`}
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

            {/* Inputs the Jackson-Pollock formula needs but the dossier does not have yet */}
            {(traineeAge == null || !traineeGender) && (
              <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-2 text-[11px] text-[var(--label-2)]">
                <div className="font-bold">برای محاسبه چربی‌سنجی، فرمول به دو ورودی نیاز دارد:</div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span>{traineeAge == null ? 'سن شاگرد ثبت نشده است.' : `سن: ${toPersianDigits(traineeAge)} سال`}</span>
                  {traineeAge == null && (
                    <span className="text-[var(--label-3)]">آن را در پروفایل شاگرد وارد کنید.</span>
                  )}
                </div>
                {!traineeGender && (
                  <div className="flex items-center gap-2 flex-wrap">
                    <span>جنسیت:</span>
                    <div className="dossier-nav" role="group" aria-label="جنسیت برای فرمول کالیپر">
                      {[
                        { id: 'male', label: 'مرد' },
                        { id: 'female', label: 'زن' },
                      ].map(g => (
                        <button
                          key={g.id}
                          type="button"
                          onClick={() => setGenderChoice(g.id)}
                          aria-current={genderChoice === g.id ? 'true' : undefined}
                          className={`dossier-chip${genderChoice === g.id ? ' is-active' : ''}`}
                        >
                          {g.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 4 Body Composition Metric Badges */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-start">
              <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)]">
                <div className="text-[11px] font-bold text-[var(--label-3)]">درصد چربی بدنی (Body Fat)</div>
                <div className="text-xl font-black font-mono text-purple-600 dark:text-purple-400 mt-1">
                  {bodyComp.bodyFatPct == null ? '—' : `٪${toPersianDigits(bodyComp.bodyFatPct)}`}
                </div>
                <div className="text-[10px] text-[var(--label-3)] mt-0.5">
                  {bodyComp.bodyFatPct == null ? 'کالیپر ثبت نشده' : 'فرمول کالیپر ۳ نقطه‌ای'}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)]">
                <div className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">توده عضلانی خالص (LBM)</div>
                <div className="text-xl font-black font-mono text-emerald-600 dark:text-emerald-400 mt-1">
                  {mdash(bodyComp.lbmKg, 'kg')}
                </div>
                <div className="text-[10px] text-[var(--label-3)] mt-0.5">
                  {bodyComp.lbmKg == null ? NOT_LOGGED : 'وزن بدون احتساب چربی'}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)]">
                <div className="text-[11px] font-bold text-amber-600 dark:text-amber-400">وزن کل بافت چربی</div>
                <div className="text-xl font-black font-mono text-amber-600 dark:text-amber-400 mt-1">
                  {mdash(bodyComp.fatMassKg, 'kg')}
                </div>
                <div className="text-[10px] text-[var(--label-3)] mt-0.5">
                  {bodyComp.fatMassKg == null ? NOT_LOGGED : 'کل ذخیره آدیپوز بدن'}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)]">
                <div className="text-[11px] font-bold text-blue-600 dark:text-blue-400">نسبت کمر به باسن (WHR)</div>
                <div className="text-xl font-black font-mono text-blue-600 dark:text-blue-400 mt-1">
                  {whrResult.ratio == null ? '—' : toPersianDigits(whrResult.ratio)}
                </div>
                <div className={`text-[10px] mt-0.5 truncate ${whrResult.isOptimal == null ? 'text-[var(--label-3)]' : whrResult.isOptimal ? 'text-[var(--label-3)]' : 'font-bold text-[var(--amber)]'}`}>
                  {whrResult.isOptimal == null
                    ? 'دور کمر و باسن ثبت نشده'
                    : whrResult.isOptimal
                    ? 'سلامت قلبی-متابولیک'
                    : 'تجمع چربی احشایی'}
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
                  className="px-3 py-1.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-[var(--label)] font-mono font-bold w-full sm:w-48 focus:outline-none"
                />
                <input
                  type="text"
                  placeholder="یادداشت (مثلاً ناشتا پس از بیدار شدن)"
                  value={newWeightNote}
                  onChange={e => setNewWeightNote(e.target.value)}
                  className="px-3 py-1.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-[var(--label)] flex-1 min-w-[140px] sm:min-w-[180px] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleSaveWeighIn}
                  className="px-4 py-1.5 rounded-xl bg-[var(--label)] text-[var(--surface)] font-black cursor-pointer hover:opacity-90 transition-opacity"
                >
                  ذخیره در پرونده
                </button>
              </div>
            )}

            {bodyweightLogs.length === 0 ? (
              <div className="p-4 rounded-xl bg-[var(--surface-2)] border border-dashed border-[var(--sep)] text-center text-xs text-[var(--label-3)]">
                هنوز توزینی برای این شاگرد ثبت نشده است.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5">
                {bodyweightLogs.slice(0, 8).map((log, idx) => (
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
            )}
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
                    className="px-4 py-1.5 rounded-xl bg-[var(--label)] text-[var(--surface)] font-black cursor-pointer hover:opacity-90 transition-opacity"
                  >
                    ذخیره اندازه‌ها در پروفایل
                  </button>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-center">
              {[
                { label: 'دور سینه', key: 'chest', draft: newChest },
                { label: 'دور کمر', key: 'waist', draft: newWaist },
                { label: 'دور باسن', key: 'hip', draft: newHip },
                { label: 'دور بازو', key: 'arm', draft: newArm },
                { label: 'دور ران', key: 'thigh', draft: newThigh },
              ].map(size => {
                const value = num(size.draft) ?? num(latestMeasurement?.[size.key])
                return (
                  <div key={size.key} className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)]">
                    <div className="text-[11px] font-bold text-[var(--label-3)]">{size.label}</div>
                    <div className={`text-lg font-black font-mono mt-1 ${value == null ? 'text-[var(--label-3)]' : 'text-[var(--label)]'}`}>
                      {mdash(value, 'cm')}
                    </div>
                  </div>
                )
              })}
            </div>

            {!latestMeasurement && (
              <p className="text-[11px] text-[var(--label-3)] m-0">
                اندازه‌های دور عضلات از آخرین ثبت‌شده نمایش داده می‌شود؛ هنوز سایزی برای این شاگرد ثبت نشده است.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
