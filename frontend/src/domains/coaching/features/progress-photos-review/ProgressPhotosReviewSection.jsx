import { useState, useMemo } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import DossierCard from '@domains/coaching/components/ui/DossierCard.jsx'
import DossierChipRail from '@domains/coaching/components/ui/DossierChipRail.jsx'
import DossierEmptyState from '@domains/coaching/components/ui/DossierEmptyState.jsx'
import MetricTile from '@domains/coaching/components/ui/MetricTile.jsx'
import StatusPill from '@domains/coaching/components/ui/StatusPill.jsx'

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
  const reduce = useReducedMotion()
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
    <div className="dossier-section-wrap font-sans text-start">
      <DossierCard
        icon="camera"
        title="پایش پیشرفت بدنی، آنتروپومتری و کالیپر چربی‌سنجی"
        subtitle="مقایسه تصویری رو در رو + کالیپر ۳ نقطه‌ای Jackson-Pollock و تحلیل نسبت دور کمر به باسن (WHR)"
        actions={
          <button
            type="button"
            onClick={onRequestNewPhotos}
            className={`${compactBtn} border-[var(--label)] bg-[var(--label)] text-[var(--surface)] hover:opacity-90`}
          >
            <Icon name="camera" size={14} />
            <span>درخواست عکس فیگور</span>
          </button>
        }
      >
        <DossierChipRail ariaLabel="نمای پرونده پیشرفت">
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
        </DossierChipRail>
      </DossierCard>

      {/* VIEW A: Photos Comparison & Gallery */}
      {activeSubView === 'photos' && (
        <>
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduce ? 0 : 0.26, delay: reduce ? 0 : 0.04, ease: EASE }}
            className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"
          >
            <DossierChipRail ariaLabel="زاویه فیگور" className="min-w-0 flex-1">
              <span className="shrink-0 text-[11px] font-semibold text-[var(--label-3)]">زاویه فیگور بدنی:</span>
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
            </DossierChipRail>

            <div className="shrink-0 text-[11px] font-bold text-[var(--label-3)]">
              تعداد مراحل ثبت‌شده: {toPersianDigits(history.length)} مرحله
            </div>
          </motion.div>

          {/* Comparison Slider */}
          {hasCompare && (
            <DossierCard
              icon="swap"
              title="اسلایدر مقایسه رو در رو بر اساس تاریخ چک‌این"
              delay={0.08}
            >
              <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center">
                <div className="flex min-w-0 flex-1 items-center gap-1.5">
                  <label className="shrink-0 text-[11px] font-semibold text-[var(--label-3)]">قبل:</label>
                  <select
                    value={beforeItem?.id}
                    onChange={e => setCompareBeforePhotoId(e.target.value)}
                    className={`${fieldCls} flex-1 cursor-pointer`}
                  >
                    {history.map(h => (
                      <option key={h.id} value={h.id}>
                        {h.jalaliDate} - {h.phase}
                      </option>
                    ))}
                  </select>
                </div>

                <span className="shrink-0 text-center text-[11px] font-semibold text-[var(--label-3)]">در برابر</span>

                <div className="flex min-w-0 flex-1 items-center gap-1.5">
                  <label className="shrink-0 text-[11px] font-semibold text-[var(--label-3)]">بعد:</label>
                  <select
                    value={afterItem?.id}
                    onChange={e => setCompareAfterPhotoId(e.target.value)}
                    className={`${fieldCls} flex-1 cursor-pointer`}
                  >
                    {history.map(h => (
                      <option key={h.id} value={h.id}>
                        {h.jalaliDate} - {h.phase}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Slider Viewport */}
              <div className="rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] p-3">
                <div className="relative h-64 rounded-xl overflow-hidden bg-black/10 dark:bg-black/30 flex items-center justify-center select-none border border-[var(--sep)]">
                  {/* Left "Before" Canvas */}
                  <div
                    className="absolute inset-y-0 left-0 bg-neutral-200 dark:bg-neutral-800 flex flex-col items-center justify-center overflow-hidden border-e-2 border-[var(--amber)] z-10"
                    style={{ width: `${compareSliderPct}%` }}
                  >
                    <div className="text-center p-4">
                      <span className="text-[10.5px] font-black uppercase px-2 py-0.5 rounded-full bg-black/10 dark:bg-white/10 text-[var(--label-2)] mb-1 inline-block">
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
                    <span className="text-[10.5px] font-black uppercase px-2 py-0.5 rounded-full bg-[var(--amber)]/15 text-amber-700 dark:text-amber-300 mb-1 inline-block">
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
                <div className="mt-3 flex items-center gap-3 text-xs">
                  <span className="text-[var(--label-3)] shrink-0 font-medium">جابجایی اسلایدر:</span>
                  <input
                    type="range"
                    min="5"
                    max="95"
                    value={compareSliderPct}
                    onChange={e => setCompareSliderPct(Number(e.target.value))}
                    className="w-full min-w-0 accent-[var(--amber)] cursor-pointer"
                  />
                  <span className="font-mono font-bold shrink-0 text-[var(--label-2)]">٪{toPersianDigits(compareSliderPct)}</span>
                </div>
              </div>
            </DossierCard>
          )}

          {/* Gallery Cards */}
          <DossierCard icon="camera" title="گالری مراحل چک‌این تصویری شاگرد" delay={0.12}>
            {history.length === 0 ? (
              <DossierEmptyState
                icon="camera"
                title="هنوز مرحله‌ای با عکس فیگور برای این شاگرد ثبت نشده است. با «درخواست عکس فیگور» از شاگرد بخواهید ثبت انجام دهد."
              />
            ) : (
              <div className="grid grid-cols-1 gap-3 min-[520px]:grid-cols-2 sm:grid-cols-3">
                {history.map((item, idx) => (
                  <motion.div
                    key={item.id}
                    initial={reduce ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: reduce ? 0 : 0.26, delay: reduce ? 0 : 0.12 + idx * 0.04, ease: EASE }}
                    className="flex min-w-0 flex-col gap-2.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs font-bold">
                      <span className="text-[var(--label)] font-mono whitespace-nowrap">{item.jalaliDate}</span>
                      <span className="text-[10.5px] text-[var(--label-2)] bg-[var(--surface-3)] px-2 py-0.5 rounded-md font-mono shrink-0 whitespace-nowrap">{item.phase}</span>
                    </div>

                    <div className="h-32 rounded-lg border border-[var(--sep)] flex flex-col items-center justify-center text-center p-2 bg-[var(--surface)]">
                      <div className="w-10 h-10 rounded-full bg-[var(--amber)]/10 text-[var(--amber)] flex items-center justify-center mb-1">
                        <Icon name="camera" size={18} />
                      </div>
                      <div className="text-xs font-extrabold text-[var(--label)]">
                        {selectedPoseAngle === 'front' ? 'نمای قدامی' : selectedPoseAngle === 'back' ? 'نمای خلفی' : 'نمای جانبی'}
                      </div>
                      <div className="text-[10.5px] text-[var(--label-3)] mt-0.5 font-mono">
                        {mdash(item.weightKg, 'kg')} • {item.bodyFatPct == null ? 'چربی: —' : `٪${toPersianDigits(item.bodyFatPct)}`}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 text-xs pt-1">
                      <span className="min-w-0 text-[11px] text-[var(--label-3)] truncate">{item.notes}</span>
                      <button
                        type="button"
                        onClick={() => onOpenPhotoDetail?.(item)}
                        className={`${compactBtn} shrink-0 border-[var(--sep)] bg-[var(--surface)] text-[var(--label)] hover:bg-[var(--surface-3)]`}
                      >
                        بررسی جزئیات
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </DossierCard>
        </>
      )}

      {/* VIEW B: Anthropometric Measurements & Caliper Telemetry */}
      {activeSubView === 'anthropometrics' && (
        <>
          {/* Jackson-Pollock 3-Site Caliper & Body Composition Card */}
          <DossierCard
            icon="scale"
            title="فرمول چربی‌سنجی ۳ نقطه‌ای کالیپر (Jackson-Pollock 3-Site)"
            subtitle="محاسبه علمی چگالی بدن، توده عضلانی خالص (LBM) و وزن بافت چربی"
            delay={0.04}
            status={
              <StatusPill tone={bodyComp.bodyFatPct == null ? 'neutral' : 'amber'}>
                درصد چربی: {bodyComp.bodyFatPct == null ? '—' : `${toPersianDigits(bodyComp.bodyFatPct)}٪`}
              </StatusPill>
            }
            actions={
              <button
                type="button"
                onClick={() => setIsEditingCaliper(v => !v)}
                className={`${compactBtn} border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label)] hover:bg-[var(--surface-3)]`}
              >
                <Icon name={isEditingCaliper ? 'xmark' : 'pencil'} size={13} />
                <span>{isEditingCaliper ? 'انصراف' : 'ثبت ضخامت کالیپر'}</span>
              </button>
            }
          >
            {/* Caliper Skinfold Inputs */}
            {isEditingCaliper && (
              <motion.div
                initial={reduce ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reduce ? 0 : 0.26, ease: EASE }}
                className="flex flex-col gap-2.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] p-3.5"
              >
                <div className="text-xs font-bold text-[var(--label)]">
                  ثبت ضخامت چین پوستی به میلی‌متر (Skinfold Caliper in mm):
                </div>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  <div className="min-w-0">
                    <label className="mb-1 block text-[10.5px] font-bold text-[var(--label-2)]">
                      چین سینه (Chest fold):
                    </label>
                    <input
                      type="number"
                      value={caliperChest}
                      onChange={e => setCaliperChest(e.target.value)}
                      placeholder="mm"
                      className={`${fieldCls} font-mono`}
                    />
                  </div>

                  <div className="min-w-0">
                    <label className="mb-1 block text-[10.5px] font-bold text-[var(--label-2)]">
                      چین شکمی (Abdominal fold):
                    </label>
                    <input
                      type="number"
                      value={caliperAbdomen}
                      onChange={e => setCaliperAbdomen(e.target.value)}
                      placeholder="mm"
                      className={`${fieldCls} font-mono`}
                    />
                  </div>

                  <div className="min-w-0">
                    <label className="mb-1 block text-[10.5px] font-bold text-[var(--label-2)]">
                      چین ران (Thigh fold):
                    </label>
                    <input
                      type="number"
                      value={caliperThigh}
                      onChange={e => setCaliperThigh(e.target.value)}
                      placeholder="mm"
                      className={`${fieldCls} font-mono`}
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={() => setIsEditingCaliper(false)}
                    className={`${compactBtn} border-[var(--amber)] bg-[var(--amber)] text-[#20160a] hover:brightness-105`}
                  >
                    محاسبه و تایید درصد چربی
                  </button>
                </div>
              </motion.div>
            )}

            {/* Inputs the Jackson-Pollock formula needs but the dossier does not have yet */}
            {(traineeAge == null || !traineeGender) && (
              <div className="flex flex-col gap-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] p-3 text-[11px] text-[var(--label-2)]">
                <div className="font-bold">برای محاسبه چربی‌سنجی، فرمول به دو ورودی نیاز دارد:</div>
                <div className="flex flex-wrap items-center gap-2">
                  <span>{traineeAge == null ? 'سن شاگرد ثبت نشده است.' : `سن: ${toPersianDigits(traineeAge)} سال`}</span>
                  {traineeAge == null && (
                    <span className="text-[var(--label-3)]">آن را در پروفایل شاگرد وارد کنید.</span>
                  )}
                </div>
                {!traineeGender && (
                  <div className="flex flex-wrap items-center gap-2">
                    <span>جنسیت:</span>
                    <DossierChipRail ariaLabel="جنسیت برای فرمول کالیپر">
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
                    </DossierChipRail>
                  </div>
                )}
              </div>
            )}

            {/* 4 Body Composition Metric Badges */}
            <div className="grid grid-cols-2 gap-2 min-[560px]:grid-cols-4">
              <MetricTile
                label="درصد چربی بدنی (Body Fat)"
                value={bodyComp.bodyFatPct == null ? '—' : `٪${toPersianDigits(bodyComp.bodyFatPct)}`}
                hint={bodyComp.bodyFatPct == null ? 'کالیپر ثبت نشده' : 'فرمول کالیپر ۳ نقطه‌ای'}
              />

              <MetricTile
                label="توده عضلانی خالص (LBM)"
                value={mdash(bodyComp.lbmKg, 'kg')}
                hint={bodyComp.lbmKg == null ? NOT_LOGGED : 'وزن بدون احتساب چربی'}
              />

              <MetricTile
                label="وزن کل بافت چربی"
                value={mdash(bodyComp.fatMassKg, 'kg')}
                hint={bodyComp.fatMassKg == null ? NOT_LOGGED : 'کل ذخیره آدیپوز بدن'}
              />

              <MetricTile
                label="نسبت کمر به باسن (WHR)"
                value={whrResult.ratio == null ? '—' : toPersianDigits(whrResult.ratio)}
                attention={whrResult.isOptimal === false}
                hint={
                  whrResult.isOptimal == null
                    ? 'دور کمر و باسن ثبت نشده'
                    : whrResult.isOptimal
                    ? 'سلامت قلبی-متابولیک'
                    : 'تجمع چربی احشایی'
                }
              />
            </div>
          </DossierCard>

          {/* Live Weigh-in Logs */}
          <DossierCard
            icon="trendingUp"
            title="سوابق وزن و توزین بدنی شاگرد (Weigh-ins Log)"
            delay={0.08}
            actions={
              <button
                type="button"
                onClick={() => setIsAddingWeight(v => !v)}
                className={`${compactBtn} border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label)] hover:bg-[var(--surface-3)]`}
              >
                <Icon name={isAddingWeight ? 'xmark' : 'plus'} size={13} />
                <span>{isAddingWeight ? 'انصراف' : 'ثبت وزن جدید'}</span>
              </button>
            }
          >
            {isAddingWeight && (
              <motion.div
                initial={reduce ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reduce ? 0 : 0.26, ease: EASE }}
                className="flex flex-col gap-2 rounded-xl border border-[var(--amber)]/20 bg-[var(--amber)]/[0.07] p-3.5 sm:flex-row sm:items-center"
              >
                <input
                  type="number"
                  step="0.1"
                  placeholder="وزن به کیلوگرم (مثلاً ۷۸.۵)"
                  value={newWeight}
                  onChange={e => setNewWeight(e.target.value)}
                  className={`${fieldCls} font-mono sm:w-48 sm:flex-none`}
                />
                <input
                  type="text"
                  placeholder="یادداشت (مثلاً ناشتا پس از بیدار شدن)"
                  value={newWeightNote}
                  onChange={e => setNewWeightNote(e.target.value)}
                  className={`${fieldCls} flex-1`}
                />
                <button
                  type="button"
                  onClick={handleSaveWeighIn}
                  className={`${compactBtn} shrink-0 border-[var(--amber)] bg-[var(--amber)] text-[#20160a] hover:brightness-105`}
                >
                  ذخیره در پرونده
                </button>
              </motion.div>
            )}

            {bodyweightLogs.length === 0 ? (
              <DossierEmptyState icon="scale" title="هنوز توزینی برای این شاگرد ثبت نشده است." />
            ) : (
              <div className="grid grid-cols-2 gap-2 min-[560px]:grid-cols-4">
                {bodyweightLogs.slice(0, 8).map((log, idx) => (
                  <MetricTile
                    key={idx}
                    label={log.d}
                    value={toPersianDigits(log.w)}
                    unit="kg"
                    hint={log.note || 'توزین'}
                  />
                ))}
              </div>
            )}
          </DossierCard>

          {/* Circumference Measurements (Chest, Waist, Hip, Arm, Thigh) */}
          <DossierCard
            icon="dumbbell"
            title="سوابق محیط عضلات و نسبت‌های آنتروپومتریک"
            delay={0.12}
            actions={
              <button
                type="button"
                onClick={() => setIsAddingMeasurement(v => !v)}
                className={`${compactBtn} border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label)] hover:bg-[var(--surface-3)]`}
              >
                <Icon name={isAddingMeasurement ? 'xmark' : 'plus'} size={13} />
                <span>{isAddingMeasurement ? 'انصراف' : 'ثبت سایز جدید'}</span>
              </button>
            }
          >
            {isAddingMeasurement && (
              <motion.div
                initial={reduce ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reduce ? 0 : 0.26, ease: EASE }}
                className="flex flex-col gap-2 rounded-xl border border-[var(--amber)]/20 bg-[var(--amber)]/[0.07] p-3.5"
              >
                <div className="text-xs font-bold text-[var(--label)]">ثبت اندازه‌های جدید دور عضلات (سانتی‌متر):</div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                  <input
                    type="number"
                    placeholder="دور سینه (cm)"
                    value={newChest}
                    onChange={e => setNewChest(e.target.value)}
                    className={fieldCls}
                  />
                  <input
                    type="number"
                    placeholder="دور کمر (cm)"
                    value={newWaist}
                    onChange={e => setNewWaist(e.target.value)}
                    className={fieldCls}
                  />
                  <input
                    type="number"
                    placeholder="دور باسن (cm)"
                    value={newHip}
                    onChange={e => setNewHip(e.target.value)}
                    className={fieldCls}
                  />
                  <input
                    type="number"
                    placeholder="دور بازو (cm)"
                    value={newArm}
                    onChange={e => setNewArm(e.target.value)}
                    className={fieldCls}
                  />
                  <input
                    type="number"
                    placeholder="دور ران (cm)"
                    value={newThigh}
                    onChange={e => setNewThigh(e.target.value)}
                    className={fieldCls}
                  />
                </div>
                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={handleSaveMeasurement}
                    className={`${compactBtn} border-[var(--amber)] bg-[var(--amber)] text-[#20160a] hover:brightness-105`}
                  >
                    ذخیره اندازه‌ها در پروفایل
                  </button>
                </div>
              </motion.div>
            )}

            <div className="grid grid-cols-2 gap-2 min-[560px]:grid-cols-5">
              {[
                { label: 'دور سینه', key: 'chest', draft: newChest },
                { label: 'دور کمر', key: 'waist', draft: newWaist },
                { label: 'دور باسن', key: 'hip', draft: newHip },
                { label: 'دور بازو', key: 'arm', draft: newArm },
                { label: 'دور ران', key: 'thigh', draft: newThigh },
              ].map(size => {
                const value = num(size.draft) ?? num(latestMeasurement?.[size.key])
                return (
                  <MetricTile
                    key={size.key}
                    label={size.label}
                    value={mdash(value, 'cm')}
                    className="items-center"
                  />
                )
              })}
            </div>

            {!latestMeasurement && (
              <p className="m-0 text-[11px] text-[var(--label-3)]">
                اندازه‌های دور عضلات از آخرین ثبت‌شده نمایش داده می‌شود؛ هنوز سایزی برای این شاگرد ثبت نشده است.
              </p>
            )}
          </DossierCard>
        </>
      )}
    </div>
  )
}
