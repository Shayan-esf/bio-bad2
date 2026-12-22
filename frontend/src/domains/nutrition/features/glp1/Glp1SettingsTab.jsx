import { useState } from 'react'
import { Link } from 'react-router-dom'
import PersianDateField from '@shared/ui/pickers/PersianDateField.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits as fa } from '@shared/lib/i18n/format.js'
import { useUI } from '@store/ui/useUI.js'
import Glp1ReminderSheet, { REMINDER_DAYS } from './Glp1ReminderSheet.jsx'
import { addonsInGroup } from '@domains/addons/lib/addons-data.js'
import { GLP1_DRUGS, INJECTION_SITES, calculateGlp1ProteinTarget } from '../../lib/glp1/glp1-model.js'
import { GLP1_ONBOARDING_DRUGS } from '../../lib/glp1/glp1-onboarding.js'
import { glp1SlotDate } from '../../lib/glp1/glp1-schedule.js'

import { RECEIVED_DRUGS, COURSE_WEEK_PRESETS, PEN_DOSE_PRESETS, PANEL, ACTION, PRIMARY, SECONDARY, INPUT, choice, formatDate, CollapsibleChoiceRow } from './Glp1SettingsWidgets.jsx'
import Glp1DailyNeedsSection from './Glp1DailyNeedsSection.jsx'
import Glp1ScheduleSection from './Glp1ScheduleSection.jsx'
import Glp1SettingsTailSections from './Glp1SettingsTailSections.jsx'
import { Glp1TitrationSection, Glp1ArchiveCourseBar } from './Glp1TitrationAndArchive.jsx'

const RELATED_ADDONS = addonsInGroup('nutrition').filter(addon => addon.id !== 'glp1')

export default function Glp1SettingsTab({
  S,
  overview,
  saveProtocol,
  onAddPersonalDrug,
  onSaveHydrationGoal,
  onResetHydrationGoal,
  onSaveProteinGoal,
  onSaveWeightTargets,
  onArchiveCourse,
  toast,
}) {
  const protocol = S?.glp1?.protocol || {}
  const archivedCourses = Array.isArray(S?.glp1?.archivedCourses) ? S.glp1.archivedCourses : []
  const { activeDrug, dose, hydration, proteinTarget, lastWeight, courseProgress, penStock, titration, fiber, weeklyStrength } = overview

  const [customDrugName, setCustomDrugName] = useState(protocol.customDrugName || '')
  const [receivedDrugName, setReceivedDrugName] = useState(null)
  const savedReceivedDrugName = protocol.receivedDrugName || courseProgress.displayDrugName
  const displayedDrugName = receivedDrugName ?? savedReceivedDrugName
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
  const [editingMedication, setEditingMedication] = useState(false)
  const [openField, setOpenField] = useState(null)
  const toggleField = key => setOpenField(prev => (prev === key ? null : key))
  const isCustomDrug = activeDrug.id === 'custom'
  const weeklyReminder = activeDrug.frequencyHours === 168
  const reminderStart = glp1SlotDate(protocol.scheduleStart)
  const reminderTime = protocol.reminderTime || protocol.scheduleStart?.slice(11)
  const reminderDay = weeklyReminder && reminderStart
    ? REMINDER_DAYS[protocol.reminderTime ? protocol.reminderDay ?? reminderStart.getDay() : reminderStart.getDay()]
    : null
  const reminderSummary = protocol.reminderEnabled && reminderStart
    ? [reminderDay, fa(reminderTime)].filter(Boolean).join(' · ')
    : 'خاموش'
  const hasCourse = Boolean(
    protocol.scheduleStart || protocol.courseStartDate || protocol.courseTitle ||
    protocol.currentDoseMg || protocol.courseWeeks || S?.glp1?.injections?.length
  )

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

  const saveCourseWeeks = weeksValue => {
    const parsed = Math.round(Number(weeksValue))
    if (!Number.isFinite(parsed) || parsed < 1 || parsed > 104) return
    setCustomWeeks(String(parsed))
    saveProtocol({ courseWeeks: parsed })
  }

  const saveCourseRecord = event => {
    event.preventDefault()
    saveProtocol({
      ...(receivedDrugName === null ? {} : { receivedDrugName }),
      courseTitle: courseTitle.trim(),
      courseStartDate: courseStartDate || null,
      prescriberNote: prescriberNote.trim(),
    })
    setReceivedDrugName(null)
  }

  const openReceivedDrugPicker = () => {
    const personalDrugs = Array.isArray(S?.glp1?.personalDrugNames) ? S.glp1.personalDrugNames : []
    const options = [
      ...RECEIVED_DRUGS,
      ...[...new Set([...personalDrugs, savedReceivedDrugName])]
        .filter(name => name && !RECEIVED_DRUGS.some(drug => drug.label === name))
        .map(name => ({ id: `personal:${name}`, label: name, subtitle: 'داروی شخصی' })),
    ]

    useUI.getState().openSheet(close => (
      <div dir="rtl" className="flex max-h-[60dvh] flex-col gap-3 p-4">
        <h2 className="m-0 shrink-0 text-base font-black">انتخاب داروی دریافتی</h2>
        <div className="min-h-0 space-y-2 overflow-y-auto overscroll-contain" data-nodrag="">
          {options.map(drug => (
            <button
              key={drug.id}
              type="button"
              aria-pressed={drug.label === displayedDrugName}
              className={choice(drug.label === displayedDrugName) + ' w-full justify-between! text-start'}
              onClick={() => {
                setReceivedDrugName(drug.label)
                close()
              }}
            >
              <span className="flex flex-col gap-0.5">
                <span className="text-sm">{drug.label}</span>
                <span className="text-xs font-medium text-(--label-2)">{drug.subtitle}</span>
              </span>
              {drug.label === displayedDrugName && <Icon name="check" size={16} aria-hidden="true" />}
            </button>
          ))}
        </div>
        <details className="shrink-0 rounded-xl bg-(--surface-2) p-2.5">
          <summary className="cursor-pointer rounded text-sm font-bold text-blue-700 dark:text-blue-300">
            افزودن داروی دیگر
          </summary>
          <form
            className="mt-2 flex gap-2"
            onSubmit={event => {
              event.preventDefault()
              const name = new FormData(event.currentTarget).get('drugName')?.trim()
              if (!name) return
              const existing = options.find(drug => drug.label.toLocaleLowerCase('fa') === name.toLocaleLowerCase('fa'))
              if (!existing || !RECEIVED_DRUGS.includes(existing)) onAddPersonalDrug(existing?.label || name)
              setReceivedDrugName(existing?.label || name)
              close()
            }}
          >
            <input name="drugName" required maxLength={80} aria-label="نام داروی شخصی"
              placeholder="نام دارو" className={INPUT + ' mt-0! min-w-0 flex-1'} />
            <button type="submit" className={PRIMARY + ' shrink-0'}>افزودن</button>
          </form>
        </details>
      </div>
    ))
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

  const endCourse = () => {
    onArchiveCourse()
    setConfirmArchive(false)
    setEditingMedication(false)
    setCustomDrugName('')
    setReceivedDrugName(null)
    setCourseTitle('')
    setCourseStartDate('')
    setPrescriberNote('')
    setScheduleStart('')
    setCustomWeeks('')
    setCustomDoseInput('')
    setCustomTargetDoseInput('')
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
              {courseProgress.courseTitle || 'پرونده فعال'}: {savedReceivedDrugName}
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
          <div className="text-xs font-bold text-(--label-2)">
            <span id="glp1-received-drug-label">نام داروی دریافتی در پرونده</span>
            <button
              type="button"
              aria-haspopup="dialog"
              aria-labelledby="glp1-received-drug-label glp1-received-drug-value"
              onClick={openReceivedDrugPicker}
              className={SECONDARY + ' mt-1.5 w-full justify-between! text-start'}
            >
              <span id="glp1-received-drug-value">{displayedDrugName}</span>
              <Icon name="chevronDown" size={16} aria-hidden="true" />
            </button>
          </div>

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

            <label dir="rtl" className="flex min-w-0 items-center justify-between gap-3 text-xs font-bold text-(--label-2) sm:col-span-2">
              <span className="shrink-0">تاریخ شروع دوره</span>
              <span className="shrink-0">
                <PersianDateField
                  value={courseStartDate}
                  onChange={event => setCourseStartDate(event.target.value)}
                  aria-label="انتخاب تاریخ شمسی"
                  className={SECONDARY}
                />
              </span>
            </label>

            <button
              type="button"
              aria-haspopup="dialog"
              onClick={() => useUI.getState().openSheet(close => (
                <Glp1ReminderSheet protocol={protocol} weekly={weeklyReminder} onSave={saveProtocol} close={close} />
              ))}
              className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 rounded-xl bg-(--surface-2) px-3 py-2 text-xs font-bold text-(--label-2) transition-colors hover:bg-(--surface-3) focus-visible:outline-2 focus-visible:outline-blue-500 sm:col-span-2"
            >
              <span className="flex items-center gap-2 text-(--label)">
                <Icon name="bell" size={16} className="shrink-0 text-blue-700 dark:text-blue-300" />
                <span>یادآوری دارو</span>
              </span>
              <span className="flex items-center gap-1.5 font-black text-(--label)">
                <span>{reminderSummary}</span>
                <Icon name="chevronLeft" size={15} className="shrink-0 text-(--label-2)" />
              </span>
            </button>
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

        <CollapsibleChoiceRow
          label="تعداد کل دوزهای هر قلم"
          valueLabel={penStock.total != null ? `${fa(penStock.total)} دوز` : 'انتخاب نشده'}
          open={openField === 'penTotal'}
          onToggle={() => toggleField('penTotal')}
        >
          <div className="grid grid-cols-4 gap-1.5">
            {PEN_DOSE_PRESETS.map(doses => (
              <button
                key={doses}
                type="button"
                className={choice(penStock.total === doses)}
                aria-pressed={penStock.total === doses}
                onClick={() => {
                  saveProtocol({ penDosesTotal: doses, penDosesRemaining: doses })
                  setOpenField(null)
                }}
              >
                {fa(doses)} دوز
              </button>
            ))}
          </div>
        </CollapsibleChoiceRow>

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
        <h3 className="m-0 text-sm font-black text-(--label)">دارو و دوز مصرفی</h3>
        <button
          type="button"
          className="flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-xl bg-(--surface-2) px-3 py-2 text-start hover:bg-(--surface-3) focus-visible:outline-2 focus-visible:outline-blue-500"
          aria-expanded={editingMedication}
          aria-controls="glp1-medication-editor"
          onClick={() => {
            setEditingMedication(open => !open)
          }}
        >
          <CardIcon name="cross" tone="blue" size="sm" />
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-black text-(--label)">{courseProgress.displayDrugName}</span>
            {dose > 0 && <span className="mt-0.5 block text-xs text-(--label-2)">{fa(dose)} میلی‌گرم</span>}
          </span>
          <Icon name="chevronDown" size={18} aria-hidden="true"
            className={`shrink-0 text-(--label-2) transition-transform ${editingMedication ? 'rotate-180' : ''}`} />
        </button>

        <div id="glp1-medication-editor" hidden={!editingMedication}>
          <div className="flex min-w-0 flex-col gap-3 border-t border-(--sep) pt-3">
            {isCustomDrug && protocol.drugPresetId === 'other' ? (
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
                <CollapsibleChoiceRow
                  label={`دوز فعلی (${activeDrug.unit})`}
                  valueLabel={dose > 0 ? `${fa(dose)} میلی‌گرم` : 'انتخاب نشده'}
                  open={openField === 'currentDose'}
                  onToggle={() => toggleField('currentDose')}
                >
                  <fieldset className="min-w-0">
                    <legend className="sr-only">دوز فعلی ({activeDrug.unit})</legend>
                    <div className="flex flex-wrap gap-2">
                      {activeDrug.dosesMg.map(value => (
                        <button
                          key={value}
                          type="button"
                          className={choice(dose === value)}
                          aria-pressed={dose === value}
                          onClick={() => {
                            saveProtocol({ currentDoseMg: value })
                            setOpenField(null)
                          }}
                        >
                          {fa(value)} میلی‌گرم
                        </button>
                      ))}
                    </div>
                  </fieldset>
                </CollapsibleChoiceRow>

                <div className="border-t border-(--sep) pt-3">
                  <CollapsibleChoiceRow
                    label="دوز هدف دوره (اختیاری)"
                    valueLabel={Number(protocol.targetDoseMg) > 0 ? `${fa(protocol.targetDoseMg)} میلی‌گرم` : 'تنظیم نشده'}
                    open={openField === 'targetDose'}
                    onToggle={() => toggleField('targetDose')}
                  >
                    <fieldset className="min-w-0">
                      <legend className="sr-only">دوز هدف دوره (اختیاری)</legend>
                      <div className="flex flex-wrap gap-2">
                        {activeDrug.dosesMg.map(value => (
                          <button
                            key={value}
                            type="button"
                            className={choice(Number(protocol.targetDoseMg) === value)}
                            aria-pressed={Number(protocol.targetDoseMg) === value}
                            onClick={() => {
                              saveProtocol({ targetDoseMg: Number(protocol.targetDoseMg) === value ? null : value })
                              setOpenField(null)
                            }}
                          >
                            {fa(value)} میلی‌گرم
                          </button>
                        ))}
                      </div>
                    </fieldset>
                  </CollapsibleChoiceRow>
                </div>
              </>
            )}

            {/* Titration Schedule */}
            <Glp1TitrationSection
              titration={titration}
              isCustomDrug={isCustomDrug}
              activeDrug={activeDrug}
              stepWeek={stepWeek}
              setStepWeek={setStepWeek}
              stepDose={stepDose}
              setStepDose={setStepDose}
              addTitrationStep={addTitrationStep}
              removeTitrationStep={removeTitrationStep}
            />
          </div>
        </div>

        <Glp1ArchiveCourseBar
          hasCourse={hasCourse}
          confirmArchive={confirmArchive}
          setConfirmArchive={setConfirmArchive}
          endCourse={endCourse}
        />
      </section>

      <Glp1ScheduleSection
        protocol={protocol}
        activeDrug={activeDrug}
        openField={openField}
        toggleField={toggleField}
        setOpenField={setOpenField}
        customWeeks={customWeeks}
        setCustomWeeks={setCustomWeeks}
        scheduleStart={scheduleStart}
        setScheduleStart={setScheduleStart}
        saveCourseWeeks={saveCourseWeeks}
        saveProtocol={saveProtocol}
      />

      <Glp1DailyNeedsSection
        waterInput={waterInput} setWaterInput={setWaterInput}
        onSaveHydrationGoal={onSaveHydrationGoal} isManualWater={isManualWater} onResetHydrationGoal={onResetHydrationGoal}
        proteinInput={proteinInput} setProteinInput={setProteinInput}
        onSaveProteinGoal={onSaveProteinGoal} recommendedProtein={recommendedProtein}
        startWeightInput={startWeightInput} setStartWeightInput={setStartWeightInput}
        targetWeightInput={targetWeightInput} setTargetWeightInput={setTargetWeightInput}
        onSaveWeightTargets={onSaveWeightTargets}
        fiberInput={fiberInput} setFiberInput={setFiberInput}
        strengthInput={strengthInput} setStrengthInput={setStrengthInput}
        saveProtocol={saveProtocol} toast={toast}
      />
      <Glp1SettingsTailSections
        protocol={protocol}
        weeklyReminder={weeklyReminder}
        reminderSummary={reminderSummary}
        saveProtocol={saveProtocol}
        preferredSites={preferredSites}
        openField={openField}
        toggleField={toggleField}
        togglePreferredSite={togglePreferredSite}
        archivedCourses={archivedCourses}
      />
    </div>
  )
}


