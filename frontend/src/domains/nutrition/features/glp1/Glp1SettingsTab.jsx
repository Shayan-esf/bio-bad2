import { useState } from 'react'
import { Link } from 'react-router-dom'
import PersianDateField from '@shared/ui/pickers/PersianDateField.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits as fa } from '@shared/lib/i18n/format.js'
import { MOBILE, ensureNotifyPermission } from '@app/lib/mobile.js'
import { addonsInGroup } from '@domains/addons/lib/addons-data.js'
import { GLP1_DRUGS, INJECTION_SITES, calculateGlp1ProteinTarget } from '../../lib/glp1/glp1-model.js'
import { glp1SlotDate } from '../../lib/glp1/glp1-schedule.js'

const RELATED_ADDONS = addonsInGroup('nutrition').filter(addon => addon.id !== 'glp1_companion')
const COURSE_WEEK_PRESETS = [4, 8, 12, 16, 24]
const PEN_DOSE_PRESETS = [4, 6, 8, 15]
const PANEL = 'card flex flex-col gap-3 p-4 sm:p-5'
const ACTION = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500'
const PRIMARY = `${ACTION} bg-blue-700 text-white hover:bg-blue-800 disabled:opacity-50`
const SECONDARY = `${ACTION} bg-(--surface-2) text-(--label) hover:bg-(--surface-3)`
const INPUT = 'mt-1.5 block min-h-11 w-full rounded-xl border border-(--sep) bg-(--surface-2) px-3 text-xs font-bold text-(--label)'
const choice = selected => `${SECONDARY} ${selected ? 'ring-2 ring-inset ring-blue-500 bg-blue-500/10 text-blue-700 dark:text-blue-300' : ''}`

const formatDate = value => {
  const date = new Date(value?.length === 10 ? `${value}T12:00:00` : value)
  return value && Number.isFinite(date.getTime())
    ? date.toLocaleDateString('fa-IR', { day: 'numeric', month: 'long', year: 'numeric' })
    : ''
}

export default function Glp1SettingsTab({
  S,
  overview,
  saveProtocol,
  onSaveHydrationGoal,
  onResetHydrationGoal,
  onSaveProteinGoal,
  onSaveWeightTargets,
  onToggleReminder,
  onArchiveCourse,
  toast,
}) {
  const protocol = S?.glp1?.protocol || {}
  const archivedCourses = Array.isArray(S?.glp1?.archivedCourses) ? S.glp1.archivedCourses : []
  const { activeDrug, dose, hydration, proteinTarget, lastWeight, courseProgress, penStock, titration, fiber, weeklyStrength } = overview

  const [customDrugName, setCustomDrugName] = useState(protocol.customDrugName || '')
  const [courseTitle, setCourseTitle] = useState(protocol.courseTitle || '')
  const [courseStartDate, setCourseStartDate] = useState(protocol.courseStartDate || '')
  const [prescriberNote, setPrescriberNote] = useState(protocol.prescriberNote || '')
  const [scheduleStart, setScheduleStart] = useState(protocol.scheduleStart || '')
  const [customWeeks, setCustomWeeks] = useState(protocol.courseWeeks ? String(protocol.courseWeeks) : '')
  const [waterInput, setWaterInput] = useState(String(hydration.target || 3000))
  const [proteinInput, setProteinInput] = useState(String(proteinTarget || 120))
  const [fiberInput, setFiberInput] = useState(String(fiber.target || 25))
  const [strengthInput, setStrengthInput] = useState(String(weeklyStrength.target || 3))
  const [startWeightInput, setStartWeightInput] = useState(courseProgress.startWeightKg ? String(courseProgress.startWeightKg) : (lastWeight ? String(Math.round(lastWeight * 10) / 10) : ''))
  const [targetWeightInput, setTargetWeightInput] = useState(courseProgress.targetWeightKg ? String(courseProgress.targetWeightKg) : '')
  const [stepWeek, setStepWeek] = useState('5')
  const [stepDose, setStepDose] = useState(String(activeDrug.dosesMg[1] || activeDrug.dosesMg[0]))
  const [customFreqType, setCustomFreqType] = useState(protocol.customFrequencyType || 'weekly')
  const [customFreqDays, setCustomFreqDays] = useState(protocol.customFrequencyDays ? String(protocol.customFrequencyDays) : '7')
  const [customDoseInput, setCustomDoseInput] = useState(protocol.currentDoseMg ? String(protocol.currentDoseMg) : '')
  const [customTargetDoseInput, setCustomTargetDoseInput] = useState(protocol.targetDoseMg ? String(protocol.targetDoseMg) : '')
  const [confirmArchive, setConfirmArchive] = useState(false)
  const isCustomDrug = activeDrug.id === 'custom'

  const preferredSites = Array.isArray(protocol.preferredSites) && protocol.preferredSites.length > 0
    ? protocol.preferredSites
    : ['abdomen_right', 'abdomen_left', 'thigh_right', 'thigh_left']

  const recommendedProtein = calculateGlp1ProteinTarget(lastWeight || 75)
  const isManualWater = S?.hydrationGoalMode === 'manual'

  const togglePreferredSite = siteId => {
    const exists = preferredSites.includes(siteId)
    if (exists && preferredSites.length <= 1) {
      toast?.('حداقل یک موضع تزریق باید انتخاب شده باشد')
      return
    }
    const nextSites = exists
      ? preferredSites.filter(id => id !== siteId)
      : [...preferredSites, siteId]
    saveProtocol({ preferredSites: nextSites })
  }

  const handleReminderToggle = async () => {
    const nextEnabled = !protocol.reminderEnabled
    if (!protocol.scheduleStart) {
      toast?.('ابتدا تاریخ و ساعت شروع برنامه تزریق را ذخیره کنید')
      return
    }
    if (nextEnabled && (!MOBILE || !await ensureNotifyPermission())) {
      toast?.('یادآور نوبت به مجوز اعلان در نسخهٔ اندروید نیاز دارد')
      return
    }
    onToggleReminder(nextEnabled)
  }

  const saveCourseWeeks = weeksValue => {
    const parsed = Math.round(Number(weeksValue))
    if (!Number.isFinite(parsed) || parsed < 1 || parsed > 104) return
    setCustomWeeks(String(parsed))
    saveProtocol({ courseWeeks: parsed })
  }

  const saveCourseRecord = event => {
    event.preventDefault()
    saveProtocol({
      customDrugName: customDrugName.trim(),
      courseTitle: courseTitle.trim(),
      courseStartDate: courseStartDate || null,
      prescriberNote: prescriberNote.trim(),
    })
  }

  const addTitrationStep = event => {
    event.preventDefault()
    const w = Math.round(Number(stepWeek))
    const d = Number(stepDose)
    if (!Number.isFinite(w) || w < 1 || w > 104 || !Number.isFinite(d) || d <= 0) return
    const nextPlan = [
      ...titration.plan.filter(item => Number(item.startWeek) !== w),
      { startWeek: w, doseMg: d },
    ].sort((a, b) => a.startWeek - b.startWeek)
    saveProtocol({ titrationPlan: nextPlan })
  }

  const removeTitrationStep = startWeek => {
    saveProtocol({ titrationPlan: titration.plan.filter(item => Number(item.startWeek) !== startWeek) })
  }

  return (
    <div className="flex flex-col gap-4">
      {/* 1. Course File & Received Medication Record */}
      <section className={PANEL} aria-label="پرونده دوره و داروی دریافتی">
        <header className="flex items-start gap-2.5">
          <CardIcon name="cross" tone="blue" size="sm" />
          <div className="min-w-0">
            <h3 className="m-0 text-sm font-black text-(--label)">پرونده دوره و داروی دریافتی</h3>
            <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">
              ثبت نام دارو و مشخصات دوره برای محاسبه دقیق باقیمانده
            </p>
          </div>
        </header>

        <div className="rounded-2xl bg-blue-500/[0.08] p-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-black text-blue-800 dark:text-blue-200">
              {courseProgress.courseTitle || 'پرونده فعال'}: {courseProgress.displayDrugName}
            </span>
            <span className="font-bold text-blue-700 dark:text-blue-300">
              {courseProgress.remainingShots != null
                ? (courseProgress.remainingShots === 0
                    ? 'دوره تکمیل شد'
                    : `${fa(courseProgress.remainingShots)} نوبت (${fa(courseProgress.remainingWeeks)} هفته) مانده`)
                : 'مدت دوره ثبت نشده'}
            </span>
          </div>
          {courseProgress.courseWeeks && (
            <>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-blue-500/15">
                <div
                  className="h-full rounded-full bg-blue-600 transition-[width] dark:bg-blue-400"
                  style={{ width: `${courseProgress.pct ?? 0}%` }}
                />
              </div>
              <div className="mt-1.5 flex flex-wrap justify-between gap-2 text-[11px] text-(--label-2)">
                <span>انجام‌شده: {fa(courseProgress.completedShots)} از {fa(courseProgress.plannedShots)} نوبت</span>
                {courseProgress.estimatedEndDate && <span>پایان تقریبی: {formatDate(courseProgress.estimatedEndDate)}</span>}
              </div>
            </>
          )}
        </div>

        <form className="flex flex-col gap-3" onSubmit={saveCourseRecord}>
          <label className="block text-xs font-bold text-(--label-2)">
            نام داروی دریافتی در پرونده (برند یا قلم دارو)
            <input
              type="text"
              maxLength={80}
              placeholder={`مثلاً: ${activeDrug.brandFa.split(' / ')[0]} قلم آبی`}
              value={customDrugName}
              onChange={event => setCustomDrugName(event.target.value)}
              className={INPUT}
            />
          </label>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block text-xs font-bold text-(--label-2)">
              عنوان یا شماره دوره (اختیاری)
              <input
                type="text"
                maxLength={60}
                placeholder="مثلاً: دوره اول تیتراسیون"
                value={courseTitle}
                onChange={event => setCourseTitle(event.target.value)}
                className={INPUT}
              />
            </label>

            <label className="block text-xs font-bold text-(--label-2)">
              تاریخ شروع دوره
              <PersianDateField
                value={courseStartDate}
                onChange={event => setCourseStartDate(event.target.value)}
                className={SECONDARY + ' mt-1.5 block w-full'}
              />
            </label>
          </div>

          <label className="block text-xs font-bold text-(--label-2)">
            یادداشت نسخه یا دستور پزشک (اختیاری)
            <input
              type="text"
              maxLength={200}
              placeholder="مثلاً: افزایش دوز پس از ۴ هفته در صورت تحمل گوارشی"
              value={prescriberNote}
              onChange={event => setPrescriberNote(event.target.value)}
              className={INPUT}
            />
          </label>

          <button type="submit" className={PRIMARY + ' w-full sm:w-auto'}>
            ذخیره در پرونده دوره
          </button>
        </form>
      </section>

      {/* 2. Pen / Vial Stock Tracker */}
      <section className={PANEL} aria-label="موجودی قلم یا ویال دارو">
        <header className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <CardIcon name="bolt" tone="blue" size="sm" />
            <div className="min-w-0">
              <h3 className="m-0 text-sm font-black text-(--label)">موجودی قلم / ویال فعلی</h3>
              <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">با هر ثبت تزریق ۱ دوز کم می‌شود و قبل از اتمام هشدار می‌دهد</p>
            </div>
          </div>
          {penStock.remaining != null && (
            <span className="shrink-0 rounded-full bg-blue-500/15 px-2.5 py-0.5 text-[11px] font-black text-blue-700 dark:text-blue-300">
              {fa(penStock.remaining)} دوز مانده
            </span>
          )}
        </header>

        <fieldset className="min-w-0">
          <legend className="mb-2 text-xs font-bold text-(--label-2)">تعداد کل دوزهای هر قلم</legend>
          <div className="grid grid-cols-4 gap-1.5">
            {PEN_DOSE_PRESETS.map(doses => (
              <button
                key={doses}
                type="button"
                className={choice(penStock.total === doses)}
                aria-pressed={penStock.total === doses}
                onClick={() => saveProtocol({ penDosesTotal: doses, penDosesRemaining: doses })}
              >
                {fa(doses)} دوز
              </button>
            ))}
          </div>
        </fieldset>

        {penStock.total != null && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-blue-500/[0.06] p-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="کاهش یک دوز از موجودی قلم"
                className="size-9 rounded-xl bg-(--surface-card) text-sm font-black text-blue-700 shadow-xs dark:text-blue-300"
                onClick={() => saveProtocol({ penDosesRemaining: Math.max(0, (penStock.remaining ?? 0) - 1) })}
              >
                −
              </button>
              <span className="min-w-20 text-center text-xs font-black text-(--label)">
                {fa(penStock.remaining ?? 0)} از {fa(penStock.total)} دوز
              </span>
              <button
                type="button"
                aria-label="افزایش یک دوز به موجودی قلم"
                className="size-9 rounded-xl bg-(--surface-card) text-sm font-black text-blue-700 shadow-xs dark:text-blue-300"
                onClick={() => saveProtocol({ penDosesRemaining: Math.min(penStock.total, (penStock.remaining ?? 0) + 1) })}
              >
                +
              </button>
            </div>
            <button
              type="button"
              className="min-h-9 rounded-xl bg-blue-700 px-3 text-xs font-bold text-white hover:bg-blue-800"
              onClick={() => saveProtocol({ penDosesRemaining: penStock.total })}
            >
              قلم جدید باز کردم
            </button>
          </div>
        )}
      </section>

      {/* 3. Medication & Dose + Titration Schedule */}
      <section className={PANEL} aria-label="دارو و دوز مصرفی">
        <header className="flex items-start gap-2.5">
          <CardIcon name="cross" tone="blue" size="sm" />
          <div className="min-w-0">
            <h3 className="m-0 text-sm font-black text-(--label)">نوع دارو، دوز و تیتراسیون</h3>
            <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">انتخاب دارو، دوز و برنامه افزایش دوز</p>
          </div>
        </header>

        <fieldset className="min-w-0">
          <legend className="mb-2 text-xs font-bold text-(--label-2)">داروی مصرفی</legend>
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
            {Object.values(GLP1_DRUGS).map(drug => (
              <button
                key={drug.id}
                type="button"
                className={choice(activeDrug.id === drug.id)}
                aria-pressed={activeDrug.id === drug.id}
                onClick={() => {
                  if (drug.id === activeDrug.id) return
                  saveProtocol({
                    drugId: drug.id,
                    brandName: drug.brandName,
                    currentDoseMg: null,
                    targetDoseMg: null,
                    scheduleStart: null,
                    reminderEnabled: false,
                  })
                  setScheduleStart('')
                  setStepDose(String(drug.dosesMg[1] || drug.dosesMg[0]))
                }}
              >
                <span className="flex flex-col items-center leading-tight">
                  <span>{drug.brandFa.split(' / ')[0]}</span>
                  <span className="mt-0.5 text-[10px] font-medium opacity-75">{drug.type === 'weekly' ? 'هفتگی' : 'روزانه'}</span>
                </span>
              </button>
            ))}
            <button
              type="button"
              className={choice(isCustomDrug)}
              aria-pressed={isCustomDrug}
              onClick={() => {
                if (isCustomDrug) return
                saveProtocol({
                  drugId: 'custom',
                  brandName: customDrugName.trim() || 'داروی سفارشی',
                  customFrequencyType: customFreqType,
                  customFrequencyDays: customFreqType === 'daily' ? 1 : (Number(customFreqDays) || 7),
                })
              }}
            >
              <span className="flex flex-col items-center leading-tight">
                <span>داروی دیگر</span>
                <span className="mt-0.5 text-[10px] font-medium opacity-75">مثل اسپارتینا</span>
              </span>
            </button>
          </div>
        </fieldset>

        {isCustomDrug ? (
          <form
            className="flex flex-col gap-3 rounded-2xl bg-blue-500/[0.06] p-3"
            onSubmit={event => {
              event.preventDefault()
              const name = customDrugName.trim()
              if (!name) return
              const parsedDose = Number(customDoseInput)
              const parsedTarget = Number(customTargetDoseInput)
              const days = customFreqType === 'daily' ? 1 : Math.max(1, Math.round(Number(customFreqDays) || 7))
              saveProtocol({
                drugId: 'custom',
                customDrugName: name,
                brandName: name,
                customFrequencyType: customFreqType,
                customFrequencyDays: days,
                currentDoseMg: Number.isFinite(parsedDose) && parsedDose > 0 ? parsedDose : null,
                targetDoseMg: Number.isFinite(parsedTarget) && parsedTarget > 0 ? parsedTarget : null,
              })
            }}
          >
            <div className="text-xs font-extrabold text-blue-800 dark:text-blue-200">مشخصات داروی سفارشی</div>
            <label className="block text-xs font-bold text-(--label-2)">
              نام دارو
              <input
                type="text"
                maxLength={80}
                required
                placeholder="مثلاً: اسپارتینا"
                value={customDrugName}
                onChange={event => setCustomDrugName(event.target.value)}
                className="mt-1.5 block min-h-11 w-full rounded-xl border border-(--sep) bg-(--surface-card) px-3 text-xs font-bold text-(--label)"
              />
            </label>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                aria-pressed={customFreqType === 'weekly'}
                onClick={() => { setCustomFreqType('weekly'); if (!Number(customFreqDays) || Number(customFreqDays) < 2) setCustomFreqDays('7') }}
                className={choice(customFreqType === 'weekly')}
              >
                هفتگی / چندروزه
              </button>
              <button
                type="button"
                aria-pressed={customFreqType === 'daily'}
                onClick={() => { setCustomFreqType('daily'); setCustomFreqDays('1') }}
                className={choice(customFreqType === 'daily')}
              >
                روزانه
              </button>
            </div>

            {customFreqType === 'weekly' && (
              <label className="block text-xs font-bold text-(--label-2)">
                فاصله بین هر تزریق (روز)
                <input
                  type="number"
                  min={2}
                  max={30}
                  inputMode="numeric"
                  value={customFreqDays}
                  onChange={event => setCustomFreqDays(event.target.value)}
                  className="mt-1.5 block min-h-11 w-full rounded-xl border border-(--sep) bg-(--surface-card) px-3 text-xs font-bold text-(--label)"
                />
              </label>
            )}

            <div className="grid grid-cols-2 gap-2">
              <label className="block text-xs font-bold text-(--label-2)">
                دوز فعلی (میلی‌گرم)
                <input
                  type="number"
                  min={0.05}
                  max={50}
                  step="any"
                  inputMode="decimal"
                  placeholder="مثلاً ۲.۵"
                  value={customDoseInput}
                  onChange={event => setCustomDoseInput(event.target.value)}
                  className="mt-1.5 block min-h-11 w-full rounded-xl border border-(--sep) bg-(--surface-card) px-3 text-xs font-bold text-(--label)"
                />
              </label>
              <label className="block text-xs font-bold text-(--label-2)">
                دوز هدف (اختیاری)
                <input
                  type="number"
                  min={0.05}
                  max={50}
                  step="any"
                  inputMode="decimal"
                  placeholder="مثلاً ۵"
                  value={customTargetDoseInput}
                  onChange={event => setCustomTargetDoseInput(event.target.value)}
                  className="mt-1.5 block min-h-11 w-full rounded-xl border border-(--sep) bg-(--surface-card) px-3 text-xs font-bold text-(--label)"
                />
              </label>
            </div>

            <button type="submit" className={PRIMARY} disabled={!customDrugName.trim()}>
              ذخیره مشخصات دارو
            </button>
          </form>
        ) : (
          <>
            <fieldset className="min-w-0">
              <legend className="mb-2 text-xs font-bold text-(--label-2)">دوز فعلی ({activeDrug.unit})</legend>
              <div className="flex flex-wrap gap-2">
                {activeDrug.dosesMg.map(value => (
                  <button
                    key={value}
                    type="button"
                    className={choice(dose === value)}
                    aria-pressed={dose === value}
                    onClick={() => saveProtocol({ currentDoseMg: value })}
                  >
                    {fa(value)} میلی‌گرم
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset className="min-w-0 border-t border-(--sep) pt-3">
              <legend className="mb-2 text-xs font-bold text-(--label-2)">دوز هدف دوره (اختیاری)</legend>
              <div className="flex flex-wrap gap-2">
                {activeDrug.dosesMg.map(value => (
                  <button
                    key={value}
                    type="button"
                    className={choice(Number(protocol.targetDoseMg) === value)}
                    aria-pressed={Number(protocol.targetDoseMg) === value}
                    onClick={() => saveProtocol({ targetDoseMg: Number(protocol.targetDoseMg) === value ? null : value })}
                  >
                    {fa(value)} میلی‌گرم
                  </button>
                ))}
              </div>
            </fieldset>
          </>
        )}

        {/* Titration Schedule */}
        <div className="border-t border-(--sep) pt-3">
          <div className="mb-2 text-xs font-extrabold text-(--label)">برنامه تیتراسیون (پله‌های ارتقای دوز)</div>
          {titration.plan.length > 0 && (
            <ul className="m-0 mb-2.5 list-none space-y-1.5 p-0">
              {titration.plan.map(step => (
                <li key={step.startWeek} className="flex items-center justify-between gap-2 rounded-xl bg-blue-500/[0.07] px-3 py-2 text-xs">
                  <span className="font-bold text-(--label)">
                    از هفته {fa(step.startWeek)} · <strong className="text-blue-700 dark:text-blue-300">{fa(step.doseMg)} میلی‌گرم</strong>
                  </span>
                  <button
                    type="button"
                    aria-label={`حذف پله هفته ${fa(step.startWeek)}`}
                    onClick={() => removeTitrationStep(step.startWeek)}
                    className="rounded-lg px-2 py-1 text-[11px] font-bold text-(--label-2) hover:bg-blue-500/15"
                  >
                    حذف
                  </button>
                </li>
              ))}
            </ul>
          )}
          <form onSubmit={addTitrationStep} className="grid grid-cols-3 gap-2">
            <input
              type="number"
              min={1}
              max={104}
              inputMode="numeric"
              aria-label="شماره هفته شروع دوز"
              placeholder="از هفته..."
              value={stepWeek}
              onChange={event => setStepWeek(event.target.value)}
              className="min-h-11 rounded-xl border border-(--sep) bg-(--surface-2) px-2.5 text-xs font-bold text-(--label)"
            />
            {isCustomDrug ? (
              <input
                type="number"
                min={0.05}
                max={50}
                step="any"
                inputMode="decimal"
                aria-label="دوز پله تیتراسیون"
                placeholder="دوز (mg)"
                value={stepDose}
                onChange={event => setStepDose(event.target.value)}
                className="min-h-11 rounded-xl border border-(--sep) bg-(--surface-2) px-2.5 text-xs font-bold text-(--label)"
              />
            ) : (
              <select
                aria-label="دوز پله تیتراسیون"
                value={stepDose}
                onChange={event => setStepDose(event.target.value)}
                className="min-h-11 rounded-xl border border-(--sep) bg-(--surface-2) px-2 text-xs font-bold text-(--label)"
              >
                {activeDrug.dosesMg.map(val => (
                  <option key={val} value={val}>{fa(val)} میلی‌گرم</option>
                ))}
              </select>
            )}
            <button type="submit" className={SECONDARY}>افزودن پله</button>
          </form>
        </div>
      </section>

      {/* 4. Course Duration & Schedule */}
      <section className={`${PANEL} min-w-0 overflow-hidden`} aria-label="مدت دوره و برنامه تزریق">
        <header className="flex items-start gap-2.5">
          <CardIcon name="calendar" tone="blue" size="sm" />
          <div className="min-w-0">
            <h3 className="m-0 text-sm font-black text-(--label)">مدت دوره و زمان‌بندی تزریق</h3>
            <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">طول دوره و زمان اولین نوبت برای محاسبه باقی‌مانده و یادآور</p>
          </div>
        </header>

        <fieldset className="min-w-0">
          <legend className="mb-2 text-xs font-bold text-(--label-2)">مدت دوره (هفته)</legend>
          <div className="grid grid-cols-3 gap-2 sm:flex sm:flex-wrap">
            {COURSE_WEEK_PRESETS.map(weeks => (
              <button
                key={weeks}
                type="button"
                className={choice(Number(protocol.courseWeeks) === weeks)}
                aria-pressed={Number(protocol.courseWeeks) === weeks}
                onClick={() => saveCourseWeeks(weeks)}
              >
                {fa(weeks)} هفته
              </button>
            ))}
          </div>
          <div className="mt-2.5 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
            <input
              type="number"
              min={1}
              max={104}
              inputMode="numeric"
              aria-label="مدت دلخواه دوره به هفته"
              placeholder="تعداد هفته دلخواه"
              value={customWeeks}
              onChange={event => setCustomWeeks(event.target.value)}
              className="min-h-11 flex-1 rounded-xl border border-(--sep) bg-(--surface-2) px-3 text-xs font-bold text-(--label)"
            />
            <button
              type="button"
              className={SECONDARY}
              onClick={() => saveCourseWeeks(customWeeks)}
              disabled={!Number(customWeeks) || Number(customWeeks) < 1 || Number(customWeeks) > 104}
            >
              ثبت مدت
            </button>
          </div>
        </fieldset>

        <form
          className="min-w-0 space-y-3 border-t border-(--sep) pt-4"
          onSubmit={event => {
            event.preventDefault()
            if (glp1SlotDate(scheduleStart)) {
              saveProtocol({
                scheduleStart,
                drugId: activeDrug.id,
                reminderEnabled: Boolean(protocol.scheduleStart && protocol.reminderEnabled),
              })
            }
          }}
        >
          <label className="block text-xs font-bold text-(--label)">
            تاریخ و ساعت اولین نوبت طبق برنامهٔ تجویزشده
            <span className="mt-2 block min-w-0 [&>span]:flex [&>span]:w-full [&>span>*]:min-w-0 [&>span>*]:flex-1">
            <PersianDateField
              withTime
              value={scheduleStart}
              onChange={event => setScheduleStart(event.target.value)}
              className={SECONDARY + ' w-full'}
              required
            />
            </span>
          </label>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button type="submit" className={PRIMARY + ' w-full'} disabled={!glp1SlotDate(scheduleStart)}>
              ذخیره برنامه
            </button>
            {protocol.scheduleStart && (
              <button
                type="button"
                className={SECONDARY + ' w-full'}
                onClick={() => {
                  setScheduleStart('')
                  saveProtocol({ scheduleStart: null, reminderEnabled: false })
                }}
              >
                توقف برنامه
              </button>
            )}
          </div>
        </form>
      </section>

      {/* 5. Injection Reminder */}
      <section className="card flex items-center justify-between gap-3 p-4">
        <div className="flex min-w-0 items-start gap-2.5">
          <CardIcon name="bell" tone="blue" size="sm" />
          <div className="min-w-0">
            <h3 className="m-0 text-sm font-black text-(--label)">یادآوری نوبت تزریق</h3>
            <p className="mb-0 mt-0.5 text-[11px] text-(--label-2)">
              {MOBILE
                ? 'در زمان مقرر نوبت تزریق، اعلان روی گوشی دریافت کن'
                : 'یادآور گوشی در نسخهٔ اندروید در دسترس است'}
            </p>
          </div>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={Boolean(protocol.reminderEnabled && protocol.scheduleStart)}
          onClick={handleReminderToggle}
          aria-label="یادآوری نوبت تزریق"
          className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
            protocol.reminderEnabled && protocol.scheduleStart ? 'bg-blue-600' : 'bg-black/15 dark:bg-white/20'
          }`}
        >
          <span
            className={`absolute top-1 size-5 rounded-full bg-white shadow-sm transition-all ${
              protocol.reminderEnabled && protocol.scheduleStart ? 'right-1' : 'right-6'
            }`}
          />
        </button>
      </section>

      {/* 6. Shared User Daily Needs (Water, Protein, Weight Goal, Fiber, Strength) */}
      <section className={PANEL} aria-label="نیازهای روزانه مشترک">
        <header className="flex items-start gap-2.5">
          <CardIcon name="drop" tone="blue" size="sm" />
          <div className="min-w-0">
            <h3 className="m-0 text-sm font-black text-(--label)">نیازهای روزانه و اهداف مشترک</h3>
            <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">
              همگام با بخش‌های آب‌رسانی، تغذیه، وزن و تمرین کل اپلیکیشن
            </p>
          </div>
        </header>

        {/* Water Goal */}
        <div className="rounded-2xl bg-(--surface-2) p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="glp1-water-goal" className="text-xs font-extrabold text-(--label)">
              هدف آب روزانه (میلی‌لیتر)
            </label>
            <Link to="/hydration" className="text-[11px] font-bold text-blue-700 hover:underline dark:text-blue-300">
              تنظیمات کامل آب‌رسانی
            </Link>
          </div>
          <div className="mt-2 flex items-center gap-2">
            <input
              id="glp1-water-goal"
              type="number"
              min={1000}
              max={8000}
              step={100}
              inputMode="numeric"
              value={waterInput}
              onChange={event => setWaterInput(event.target.value)}
              className="min-h-11 flex-1 rounded-xl border border-(--sep) bg-(--surface-card) px-3 text-xs font-bold text-(--label)"
            />
            <button
              type="button"
              className={PRIMARY}
              onClick={() => onSaveHydrationGoal(Number(waterInput))}
              disabled={!Number(waterInput) || Number(waterInput) < 1000}
            >
              ذخیره
            </button>
          </div>
          {isManualWater && (
            <button
              type="button"
              onClick={onResetHydrationGoal}
              className="mt-2 text-[11px] font-bold text-blue-700 hover:underline dark:text-blue-300"
            >
              بازگشت به محاسبه هوشمند بر اساس وزن و تمرین
            </button>
          )}
        </div>

        {/* Protein Goal */}
        <div className="rounded-2xl bg-(--surface-2) p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="glp1-protein-goal" className="text-xs font-extrabold text-(--label)">
              هدف پروتئین روزانه (گرم)
            </label>
            <Link to="/nutrition" className="text-[11px] font-bold text-blue-700 hover:underline dark:text-blue-300">
              تنظیمات کامل تغذیه
            </Link>
          </div>
          <div className="mt-2 flex items-center gap-2">
            <input
              id="glp1-protein-goal"
              type="number"
              min={40}
              max={350}
              step={5}
              inputMode="numeric"
              value={proteinInput}
              onChange={event => setProteinInput(event.target.value)}
              className="min-h-11 flex-1 rounded-xl border border-(--sep) bg-(--surface-card) px-3 text-xs font-bold text-(--label)"
            />
            <button
              type="button"
              className={PRIMARY}
              onClick={() => onSaveProteinGoal(Number(proteinInput))}
              disabled={!Number(proteinInput) || Number(proteinInput) < 40}
            >
              ذخیره
            </button>
          </div>
          <button
            type="button"
            onClick={() => {
              setProteinInput(String(recommendedProtein.minGrams))
              onSaveProteinGoal(recommendedProtein.minGrams)
            }}
            className="mt-2 text-[11px] font-bold text-blue-700 hover:underline dark:text-blue-300"
          >
            پیشنهاد محافظت عضلانی GLP-1: {fa(recommendedProtein.minGrams)} گرم در روز
          </button>
        </div>

        {/* Weight Start & Target (Synced with S.goals.targetWeight) */}
        <div className="rounded-2xl bg-(--surface-2) p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-(--label)">وزن شروع و وزن هدف دوره (کیلوگرم)</span>
            <Link to="/weight-trend" className="text-[11px] font-bold text-blue-700 hover:underline dark:text-blue-300">
              گزارش وزن
            </Link>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <input
              type="number"
              min={30}
              max={250}
              step={0.1}
              inputMode="decimal"
              aria-label="وزن شروع دوره"
              placeholder="وزن شروع"
              value={startWeightInput}
              onChange={event => setStartWeightInput(event.target.value)}
              className="min-h-11 rounded-xl border border-(--sep) bg-(--surface-card) px-3 text-xs font-bold text-(--label)"
            />
            <input
              type="number"
              min={30}
              max={250}
              step={0.1}
              inputMode="decimal"
              aria-label="وزن هدف دوره"
              placeholder="وزن هدف"
              value={targetWeightInput}
              onChange={event => setTargetWeightInput(event.target.value)}
              className="min-h-11 rounded-xl border border-(--sep) bg-(--surface-card) px-3 text-xs font-bold text-(--label)"
            />
          </div>
          <button
            type="button"
            className={PRIMARY + ' mt-2 w-full'}
            onClick={() => onSaveWeightTargets(Number(startWeightInput) || null, Number(targetWeightInput) || null)}
          >
            ذخیره وزن شروع و هدف
          </button>
        </div>

        {/* Fiber & Weekly Strength Goals */}
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-2xl bg-(--surface-2) p-3">
            <label htmlFor="glp1-fiber-goal" className="block text-[11px] font-extrabold text-(--label)">هدف فیبر روزانه (گرم)</label>
            <div className="mt-1.5 flex items-center gap-1.5">
              <input
                id="glp1-fiber-goal"
                type="number"
                min={10}
                max={70}
                value={fiberInput}
                onChange={event => setFiberInput(event.target.value)}
                className="min-h-10 w-full rounded-xl border border-(--sep) bg-(--surface-card) px-2 text-xs font-bold text-(--label)"
              />
              <button
                type="button"
                className="min-h-10 shrink-0 rounded-xl bg-blue-700 px-2.5 text-[11px] font-bold text-white"
                onClick={() => saveProtocol({ dailyFiberGoalG: Math.max(10, Math.round(Number(fiberInput) || 25)) })}
              >
                ثبت
              </button>
            </div>
          </div>

          <div className="rounded-2xl bg-(--surface-2) p-3">
            <label htmlFor="glp1-strength-goal" className="block text-[11px] font-extrabold text-(--label)">تمرین مقاومتی هفتگی</label>
            <div className="mt-1.5 flex items-center gap-1.5">
              <input
                id="glp1-strength-goal"
                type="number"
                min={1}
                max={7}
                value={strengthInput}
                onChange={event => setStrengthInput(event.target.value)}
                className="min-h-10 w-full rounded-xl border border-(--sep) bg-(--surface-card) px-2 text-xs font-bold text-(--label)"
              />
              <button
                type="button"
                className="min-h-10 shrink-0 rounded-xl bg-blue-700 px-2.5 text-[11px] font-bold text-white"
                onClick={() => saveProtocol({ weeklyStrengthGoal: Math.max(1, Math.min(7, Math.round(Number(strengthInput) || 3))) })}
              >
                ثبت
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Preferred Injection Sites */}
      <section className={PANEL} aria-label="موضع‌های ترجیحی تزریق">
        <header className="flex items-start gap-2.5">
          <CardIcon name="target" tone="blue" size="sm" />
          <div className="min-w-0">
            <h3 className="m-0 text-sm font-black text-(--label)">موضع‌های ترجیحی چرخش تزریق</h3>
            <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">نواحی مورد نظر برای پیشنهاد خودکار چرخش محل تزریق</p>
          </div>
        </header>
        <div className="grid grid-cols-2 gap-2">
          {INJECTION_SITES.map(site => {
            const selected = preferredSites.includes(site.id)
            return (
              <button
                key={site.id}
                type="button"
                aria-pressed={selected}
                onClick={() => togglePreferredSite(site.id)}
                className={choice(selected)}
              >
                {site.labelFa}
              </button>
            )
          })}
        </div>
      </section>

      {/* 8. Course Lifecycle (Archive & Start New Course) */}
      <section className={PANEL} aria-label="مدیریت دوره‌ها و آرشیو">
        <header className="flex items-start gap-2.5">
          <CardIcon name="clock" tone="blue" size="sm" />
          <div className="min-w-0">
            <h3 className="m-0 text-sm font-black text-(--label)">مدیریت دوره‌ها و آرشیو</h3>
            <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">با پایان دوره یا تغییر دارو، دوره فعلی را آرشیو و دوره جدید شروع کنید</p>
          </div>
        </header>

        {!confirmArchive ? (
          <button
            type="button"
            className={SECONDARY + ' w-full'}
            onClick={() => setConfirmArchive(true)}
          >
            آرشیو دوره فعلی و شروع دوره جدید
          </button>
        ) : (
          <div className="rounded-2xl bg-blue-500/[0.08] p-3 text-xs">
            <p className="m-0 font-bold text-(--label)">
              تزریق‌های دوره فعلی در آرشیو ذخیره می‌شوند و یک پرونده تازه برای دوره جدید باز می‌شود. ادامه می‌دهید؟
            </p>
            <div className="mt-2.5 flex gap-2">
              <button
                type="button"
                className={PRIMARY}
                onClick={() => {
                  onArchiveCourse()
                  setConfirmArchive(false)
                  setCustomDrugName('')
                  setCourseTitle('')
                  setCourseStartDate('')
                  setPrescriberNote('')
                  setScheduleStart('')
                  setCustomWeeks('')
                }}
              >
                تایید و شروع دوره جدید
              </button>
              <button type="button" className={SECONDARY} onClick={() => setConfirmArchive(false)}>
                انصراف
              </button>
            </div>
          </div>
        )}

        {archivedCourses.length > 0 && (
          <details className="border-t border-(--sep) pt-3">
            <summary className="cursor-pointer text-xs font-bold text-(--label-2)">
              دوره‌های آرشیوشده ({fa(archivedCourses.length)} دوره)
            </summary>
            <ul className="m-0 mt-2 list-none divide-y divide-(--sep) p-0">
              {archivedCourses.map(item => (
                <li key={item.id} className="py-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <strong className="text-(--label)">{item.courseTitle} · {item.drugName}</strong>
                    <span className="text-[11px] text-(--label-2)">{fa(item.totalShots)} تزریق</span>
                  </div>
                  <div className="mt-0.5 text-[11px] text-(--label-2)">
                    آرشیو شده در {formatDate(item.archivedAt)}
                    {item.lastDoseMg ? ` · آخرین دوز ${fa(item.lastDoseMg)} میلی‌گرم` : ''}
                  </div>
                </li>
              ))}
            </ul>
          </details>
        )}
      </section>

      {/* 9. Related Nutrition Addons */}
      <details className="card p-4 sm:p-5">
        <summary className="cursor-pointer rounded-lg text-sm font-bold focus-visible:outline-2 focus-visible:outline-blue-500">
          افزودنی‌های مرتبط با تغذیه
        </summary>
        <p className="m-0 mt-1 text-[11px] text-(--label-2)">سایر ابزارهای مرتبط با تغذیه و کنترل وزن در اپلیکیشن</p>
        <ul className="m-0 mt-2 list-none divide-y divide-(--sep) p-0">
          {RELATED_ADDONS.map(addon => (
            <li key={addon.id}>
              <Link
                to={`/addons/${addon.id}`}
                className="flex min-h-11 items-center gap-2 rounded-lg py-2 text-xs font-semibold hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-blue-500 dark:hover:text-blue-300"
              >
                <Icon name={addon.icon} size={16} className="shrink-0 text-(--label-2)" />
                <span className="flex-1">{addon.name}</span>
                <Icon name="chevronLeft" size={14} className="shrink-0 text-(--label-2)" />
              </Link>
            </li>
          ))}
        </ul>
      </details>
    </div>
  )
}
