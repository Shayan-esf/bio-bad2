import { useEffect, useId, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/format.js'
import {
  PERSIAN_MONTHS,
  formatPersianDateShort,
  getDaysInJalaliMonth,
  getPersianDate,
} from '@shared/lib/i18n/persian-date.js'
import {
  GLP1_LAST_SHOT_OPTIONS,
  GLP1_ONBOARDING_DRUGS,
  GLP1_SITE_PILLS,
  GLP1_USAGE_STATUS_OPTIONS,
  formatDoseMgFa,
  getNextDoseInfo,
  getTreatmentWeekBadge,
  jalaliToIso,
} from '../../lib/glp1/glp1-onboarding.js'

const RADIO_CARD = selected =>
  `flex min-h-14 w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-right transition-all ${
    selected
      ? 'border-blue-600 bg-blue-500/10 text-(--label) shadow-xs'
      : 'border-(--sep) bg-(--surface-2) text-(--label-2) hover:border-blue-500/40'
  }`

const PILL_BTN = selected =>
  `flex min-h-12 items-center justify-center rounded-2xl border px-3 text-xs font-bold transition-all ${
    selected
      ? 'border-blue-600 bg-blue-500/12 text-blue-700 dark:text-blue-300'
      : 'border-(--sep) bg-(--surface-2) text-(--label-2) hover:border-blue-500/40'
  }`

function RadioIndicator({ selected }) {
  return (
    <span
      aria-hidden="true"
      className={`flex size-6 shrink-0 items-center justify-center rounded-full border transition-colors ${
        selected
          ? 'border-blue-600 bg-blue-600 text-white'
          : 'border-(--sep) bg-(--surface-1)'
      }`}
    >
      {selected && <Icon name="check" size={13} />}
    </span>
  )
}

export default function Glp1OnboardingModal({
  isOpen,
  onClose,
  onComplete,
  userName = '',
  initialProtocol = null,
}) {
  const titleId = useId()
  const nowPersian = useMemo(() => getPersianDate(new Date()), [])

  const [step, setStep] = useState('status')
  const [showDisclaimer, setShowDisclaimer] = useState(false)
  const [showDoseHelp, setShowDoseHelp] = useState(false)
  const [showNotUsingNote, setShowNotUsingNote] = useState(false)

  // Questionnaire answers
  const [usageStatus, setUsageStatus] = useState(initialProtocol?.usageStatus || 'active')
  const [drugPresetId, setDrugPresetId] = useState(initialProtocol?.drugPresetId || 'spartina')
  const [customDrugName, setCustomDrugName] = useState(
    initialProtocol?.drugPresetId === 'other' ? (initialProtocol?.customDrugName || '') : ''
  )
  const [doseMg, setDoseMg] = useState(() => {
    const preset = GLP1_ONBOARDING_DRUGS.find(d => d.id === (initialProtocol?.drugPresetId || 'spartina'))
    return initialProtocol?.currentDoseMg || preset?.dosesMg?.[0] || 2.5
  })
  const [customDoseText, setCustomDoseText] = useState('')

  // Jalali start date state
  const [jYear, setJYear] = useState(nowPersian.year)
  const [jMonth, setJMonth] = useState(nowPersian.month)
  const [jDay, setJDay] = useState(nowPersian.day)
  const [courseStartUnknown, setCourseStartUnknown] = useState(false)

  // Last shot & site
  const [lastShotDaysAgo, setLastShotDaysAgo] = useState(2)
  const [lastSite, setLastSite] = useState(initialProtocol?.lastSite || 'abdomen_left')
  const [lastSiteUnknown, setLastSiteUnknown] = useState(false)

  // Reminder
  const [reminderEnabled, setReminderEnabled] = useState(true)
  const [reminderTime, setReminderTime] = useState(initialProtocol?.reminderTime || '09:00')
  const [editingTime, setEditingTime] = useState(false)

  useEffect(() => {
    if (!isOpen) return undefined
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previousOverflow }
  }, [isOpen])

  const selectedDrug = useMemo(
    () => GLP1_ONBOARDING_DRUGS.find(item => item.id === drugPresetId) || GLP1_ONBOARDING_DRUGS[0],
    [drugPresetId]
  )

  const maxDaysInMonth = useMemo(() => getDaysInJalaliMonth(jYear, jMonth), [jYear, jMonth])
  const safeDay = Math.min(jDay, maxDaysInMonth)
  const startDateIso = useMemo(() => jalaliToIso(jYear, jMonth, safeDay), [jYear, jMonth, safeDay])
  const weekBadge = useMemo(() => getTreatmentWeekBadge(startDateIso), [startDateIso])
  const nextDoseInfo = useMemo(
    () => getNextDoseInfo(usageStatus === 'active' ? lastShotDaysAgo : 0, selectedDrug.frequency),
    [usageStatus, lastShotDaysAgo, selectedDrug.frequency]
  )

  const stepFlow = useMemo(() => {
    if (usageStatus === 'starting') {
      return ['status', 'drug', 'dose', 'reminder', 'done']
    }
    const flow = ['status', 'drug', 'dose', 'start_date', 'last_shot']
    if (selectedDrug.route !== 'oral') {
      flow.push('last_site')
    }
    flow.push('reminder', 'done')
    return flow
  }, [usageStatus, selectedDrug.route])

  const progressSteps = useMemo(
    () => stepFlow.filter(s => s !== 'status' && s !== 'done'),
    [stepFlow]
  )
  const progressIndex = progressSteps.indexOf(step)
  const progressPct = progressIndex >= 0
    ? Math.round(((progressIndex + 1) / progressSteps.length) * 100)
    : 0

  if (!isOpen) return null

  const yearOptions = Array.from({ length: 5 }, (_, idx) => nowPersian.year - 4 + idx)
  const dayOptions = Array.from({ length: maxDaysInMonth }, (_, idx) => idx + 1)

  const handleSelectDrug = preset => {
    setDrugPresetId(preset.id)
    setDoseMg(preset.dosesMg[0])
    setCustomDoseText('')
  }

  const goBack = () => {
    const idx = stepFlow.indexOf(step)
    if (idx > 0) {
      setStep(stepFlow[idx - 1])
    } else {
      onClose?.()
    }
  }

  const goNext = () => {
    if (step === 'status') {
      if (usageStatus === 'not_using') {
        setShowNotUsingNote(true)
        return
      }
      setShowDisclaimer(true)
      return
    }
    const idx = stepFlow.indexOf(step)
    if (idx >= 0 && idx < stepFlow.length - 1) {
      setStep(stepFlow[idx + 1])
    }
  }

  const handleConfirmDisclaimer = () => {
    setShowDisclaimer(false)
    setStep('drug')
  }

  const handleFinish = () => {
    const finalDose = drugPresetId === 'other' && Number(customDoseText) > 0
      ? Number(customDoseText)
      : Number(doseMg)

    onComplete?.({
      usageStatus,
      drugPresetId,
      customDrugName: customDrugName.trim(),
      doseMg: Number.isFinite(finalDose) && finalDose > 0 ? finalDose : null,
      courseStartDate: usageStatus === 'active' ? startDateIso : null,
      courseStartUnknown: usageStatus === 'active' ? courseStartUnknown : true,
      lastShotDaysAgo: usageStatus === 'active' ? lastShotDaysAgo : null,
      lastSite: usageStatus === 'active' && selectedDrug.route !== 'oral' ? lastSite : null,
      lastSiteUnknown: usageStatus === 'active' && selectedDrug.route !== 'oral' ? lastSiteUnknown : true,
      nextDoseIso: nextDoseInfo.nextIso,
      reminderEnabled,
      reminderTime,
    })
    onClose?.()
  }

  const reminderPersianDate = getPersianDate(nextDoseInfo.nextIso)
  const reminderDateLine = `${reminderPersianDate.weekdayName}، ${formatPersianDateShort(nextDoseInfo.nextIso)} | ساعت ${toPersianDigits(reminderTime)}`

  return createPortal(
    <div
      className="fixed inset-0 z-[1010] flex items-end justify-center bg-black/60 backdrop-blur-xs sm:items-center sm:p-4"
      dir="rtl"
      onClick={event => { if (event.target === event.currentTarget && !showDisclaimer && !showDoseHelp) onClose?.() }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onKeyDown={event => {
          if (event.key === 'Escape') {
            if (showDisclaimer) setShowDisclaimer(false)
            else if (showDoseHelp) setShowDoseHelp(false)
            else onClose?.()
          }
        }}
        className="relative flex h-[100dvh] w-full flex-col overflow-hidden bg-(--surface-1) text-(--label) shadow-2xl sm:h-auto sm:max-h-[min(92dvh,760px)] sm:max-w-md sm:rounded-3xl sm:border sm:border-(--sep)"
      >
        {/* Top Bar */}
        {step === 'status' && (
          <header className="flex shrink-0 items-center justify-end px-4 pt-4 pb-2">
            <button
              type="button"
              onClick={onClose}
              aria-label="بستن"
              className="flex size-10 items-center justify-center rounded-xl text-blue-700 transition-colors hover:bg-blue-500/10 dark:text-blue-300"
            >
              <Icon name="x" size={20} />
            </button>
          </header>
        )}

        {progressIndex >= 0 && (
          <header className="shrink-0 px-5 pt-4 pb-2">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-blue-700 dark:text-blue-300">
                <Icon name="cross" size={18} />
                <span className="text-xs font-black">داروی لاغری</span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="بستن پرسشنامه"
                className="flex size-9 items-center justify-center rounded-xl text-(--label-2) hover:bg-(--surface-2)"
              >
                <Icon name="x" size={16} />
              </button>
            </div>
            <div
              role="progressbar"
              aria-label="پیشرفت پرسشنامه همراه درمان"
              aria-valuenow={progressPct}
              aria-valuemax={100}
              className="h-1.5 w-full overflow-hidden rounded-full bg-(--surface-2)"
            >
              <div
                className="h-full rounded-full bg-blue-600 transition-[width] duration-300 dark:bg-blue-400"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </header>
        )}

        {/* Body Content */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4">
          {step === 'status' && (
            <div className="space-y-4">
              <h2 id={titleId} className="m-0 text-base font-black text-(--label)">
                از داروهای لاغری استفاده می‌کنی؟
              </h2>
              <div className="space-y-3" role="radiogroup" aria-label="وضعیت مصرف داروهای لاغری">
                {GLP1_USAGE_STATUS_OPTIONS.map(option => {
                  const selected = usageStatus === option.id
                  return (
                    <button
                      key={option.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => { setUsageStatus(option.id); setShowNotUsingNote(false) }}
                      className={RADIO_CARD(selected)}
                    >
                      <span className={`text-sm ${selected ? 'font-black text-(--label)' : 'font-bold'}`}>
                        {option.label}
                      </span>
                      <RadioIndicator selected={selected} />
                    </button>
                  )
                })}
              </div>

              {showNotUsingNote && (
                <div className="rounded-2xl bg-blue-500/10 p-4 text-xs leading-6 text-(--label)">
                  <p className="m-0 font-bold">
                    هر زمان با نظر پزشک تصمیم به شروع داروهای GLP-1 گرفتی، می‌تونی دوباره از همین صفحه همراه درمانت رو بسازی.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-3 min-h-10 w-full rounded-xl bg-blue-700 px-3 text-xs font-black text-white"
                  >
                    باشه، بستن
                  </button>
                </div>
              )}
            </div>
          )}

          {step === 'drug' && (
            <div className="space-y-4">
              <h2 id={titleId} className="m-0 text-base font-black text-(--label)">
                {usageStatus === 'starting' ? 'کدوم دارو رو می‌خوای شروع کنی؟' : 'کدوم دارو رو مصرف می‌کنی؟'}
              </h2>
              <div className="space-y-2.5" role="radiogroup" aria-label="انتخاب دارو">
                {GLP1_ONBOARDING_DRUGS.map(drug => {
                  const selected = drugPresetId === drug.id
                  return (
                    <button
                      key={drug.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => handleSelectDrug(drug)}
                      className={RADIO_CARD(selected)}
                    >
                      <span className="flex flex-col items-start">
                        <span className={`text-sm ${selected ? 'font-black text-(--label)' : 'font-bold text-(--label)'}`}>
                          {drug.label}
                        </span>
                        <span className="mt-0.5 text-[11px] font-medium text-(--label-2)">
                          {drug.subtitle}
                        </span>
                      </span>
                      <RadioIndicator selected={selected} />
                    </button>
                  )
                })}
              </div>

              {drugPresetId === 'other' && (
                <label className="block text-xs font-bold text-(--label-2)">
                  نام دارو (اختیاری)
                  <input
                    type="text"
                    maxLength={80}
                    placeholder="مثلاً نام تجاری یا قلم دارو"
                    value={customDrugName}
                    onChange={event => setCustomDrugName(event.target.value)}
                    className="mt-1.5 block min-h-11 w-full rounded-xl border border-(--sep) bg-(--surface-2) px-3 text-sm font-bold text-(--label)"
                  />
                </label>
              )}
            </div>
          )}

          {step === 'dose' && (
            <div className="space-y-4">
              <h2 id={titleId} className="m-0 pb-2 text-base font-black text-(--label)">
                دوز داروت چقدره؟
              </h2>
              <div className="space-y-2.5" role="radiogroup" aria-label="انتخاب دوز دارو">
                {selectedDrug.dosesMg.map(value => {
                  const selected = Number(doseMg) === value && !customDoseText
                  return (
                    <button
                      key={value}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => { setDoseMg(value); setCustomDoseText('') }}
                      className={RADIO_CARD(selected)}
                    >
                      <span className={`text-sm tabular-nums ${selected ? 'font-black text-(--label)' : 'font-bold'}`}>
                        {formatDoseMgFa(value)}
                      </span>
                      <RadioIndicator selected={selected} />
                    </button>
                  )
                })}
              </div>

              {drugPresetId === 'other' && (
                <label className="block text-xs font-bold text-(--label-2)">
                  دوز دلخواه (میلی‌گرم)
                  <input
                    type="number"
                    min={0.05}
                    max={50}
                    step="any"
                    inputMode="decimal"
                    placeholder="مثلاً ۲.۵"
                    value={customDoseText}
                    onChange={event => setCustomDoseText(event.target.value)}
                    className="mt-1.5 block min-h-11 w-full rounded-xl border border-(--sep) bg-(--surface-2) px-3 text-sm font-bold text-(--label)"
                  />
                </label>
              )}

              <button
                type="button"
                onClick={() => setShowDoseHelp(true)}
                className="flex min-h-11 w-full items-center justify-between rounded-xl px-1 text-xs font-bold text-(--label-2) transition-colors hover:text-(--label)"
              >
                <span>نمی‌دونم دوز داروم چقدره</span>
                <Icon name="chevronLeft" size={16} className="text-blue-700 dark:text-blue-300" />
              </button>
            </div>
          )}

          {step === 'start_date' && (
            <div className="space-y-5">
              <h2 id={titleId} className="m-0 text-base font-black text-(--label)">
                اولین بار کی داروت رو مصرف کردی؟
              </h2>

              <div
                className={`grid grid-cols-3 gap-2.5 rounded-2xl border border-(--sep) bg-(--surface-2) p-3 transition-opacity ${
                  courseStartUnknown ? 'pointer-events-none opacity-45' : ''
                }`}
              >
                <label className="flex flex-col gap-1 text-center text-[11px] font-bold text-(--label-2)">
                  روز
                  <select
                    aria-label="روز شروع درمان"
                    value={safeDay}
                    onChange={event => setJDay(Number(event.target.value))}
                    className="min-h-12 rounded-xl border border-(--sep) bg-(--surface-1) px-2 text-center text-sm font-black tabular-nums text-(--label)"
                  >
                    {dayOptions.map(d => (
                      <option key={d} value={d}>{toPersianDigits(d)}</option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1 text-center text-[11px] font-bold text-(--label-2)">
                  ماه
                  <select
                    aria-label="ماه شروع درمان"
                    value={jMonth}
                    onChange={event => setJMonth(Number(event.target.value))}
                    className="min-h-12 rounded-xl border border-(--sep) bg-(--surface-1) px-2 text-center text-sm font-black text-(--label)"
                  >
                    {PERSIAN_MONTHS.map((name, idx) => (
                      <option key={name} value={idx + 1}>{name}</option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1 text-center text-[11px] font-bold text-(--label-2)">
                  سال
                  <select
                    aria-label="سال شروع درمان"
                    value={jYear}
                    onChange={event => setJYear(Number(event.target.value))}
                    className="min-h-12 rounded-xl border border-(--sep) bg-(--surface-1) px-2 text-center text-sm font-black tabular-nums text-(--label)"
                  >
                    {yearOptions.map(y => (
                      <option key={y} value={y}>{toPersianDigits(y)}</option>
                    ))}
                  </select>
                </label>
              </div>

              {!courseStartUnknown && (
                <div className="rounded-2xl border border-blue-500/30 bg-blue-500/10 px-4 py-3 text-center text-sm font-black text-blue-700 dark:text-blue-300">
                  {weekBadge}
                </div>
              )}

              <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-xs font-bold text-(--label-2)">
                <input
                  type="checkbox"
                  checked={courseStartUnknown}
                  onChange={event => setCourseStartUnknown(event.target.checked)}
                  className="size-5 rounded-md accent-blue-600"
                />
                <span>تاریخ دقیقش یادم نیست</span>
              </label>
            </div>
          )}

          {step === 'last_shot' && (
            <div className="space-y-5">
              <h2 id={titleId} className="m-0 text-base font-black text-(--label)">
                {selectedDrug.route === 'oral' ? 'آخرین بار کی داروت رو مصرف کردی؟' : 'آخرین بار کی تزریق کردی؟'}
              </h2>

              <div className="grid grid-cols-2 gap-2.5" role="radiogroup" aria-label="زمان آخرین تزریق">
                {GLP1_LAST_SHOT_OPTIONS.map(option => {
                  const selected = lastShotDaysAgo === option.daysAgo
                  return (
                    <button
                      key={option.daysAgo}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setLastShotDaysAgo(option.daysAgo)}
                      className={PILL_BTN(selected)}
                    >
                      {option.label}
                    </button>
                  )
                })}
              </div>

              <div className="rounded-2xl border border-blue-500/30 bg-blue-500/10 px-4 py-3 text-center text-sm font-black text-blue-700 dark:text-blue-300">
                {nextDoseInfo.labelFa}
              </div>
            </div>
          )}

          {step === 'last_site' && (
            <div className="space-y-5">
              <h2 id={titleId} className="m-0 text-base font-black text-(--label)">
                آخرین بار کجا تزریق کردی؟
              </h2>

              <div
                className={`grid grid-cols-2 gap-2.5 transition-opacity ${
                  lastSiteUnknown ? 'pointer-events-none opacity-45' : ''
                }`}
                role="radiogroup"
                aria-label="محل آخرین تزریق"
              >
                {GLP1_SITE_PILLS.map(option => {
                  const selected = !lastSiteUnknown && lastSite === option.id
                  return (
                    <button
                      key={option.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => { setLastSiteUnknown(false); setLastSite(option.id) }}
                      className={PILL_BTN(selected)}
                    >
                      {option.label}
                    </button>
                  )
                })}
              </div>

              <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-xs font-bold text-(--label-2)">
                <input
                  type="checkbox"
                  checked={lastSiteUnknown}
                  onChange={event => setLastSiteUnknown(event.target.checked)}
                  className="size-5 rounded-md accent-blue-600"
                />
                <span>محل تزریق یادم نیست</span>
              </label>
            </div>
          )}

          {step === 'reminder' && (
            <div className="space-y-4">
              <div>
                <h2 id={titleId} className="m-0 text-base font-black text-(--label)">یادآور دارو</h2>
                <p className="m-0 mt-1.5 text-xs leading-6 text-(--label-2)">
                  با فعال کردن یادآور، زمان مصرف داروت بهت یادآوری میشه تا فراموش نکنی
                </p>
              </div>

              <div className="overflow-hidden rounded-2xl border border-(--sep) bg-(--surface-2)">
                <div className="flex items-center justify-between gap-3 px-4 py-3.5">
                  <span className="text-sm font-bold text-(--label)">فعال کردن یادآور</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={reminderEnabled}
                    aria-label="فعال کردن یادآور"
                    onClick={() => setReminderEnabled(prev => !prev)}
                    className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
                      reminderEnabled ? 'bg-blue-600' : 'bg-black/15 dark:bg-white/20'
                    }`}
                  >
                    <span
                      className={`absolute top-1 size-5 rounded-full bg-white shadow-xs transition-all ${
                        reminderEnabled ? 'right-1' : 'right-6'
                      }`}
                    />
                  </button>
                </div>

                {reminderEnabled && (
                  <div className="border-t border-(--sep) bg-(--surface-1) px-4 py-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-(--label-2)">{reminderDateLine}</span>
                      <button
                        type="button"
                        onClick={() => setEditingTime(prev => !prev)}
                        aria-label="ویرایش ساعت یادآور"
                        className="flex size-9 items-center justify-center rounded-xl text-blue-700 hover:bg-blue-500/10 dark:text-blue-300"
                      >
                        <Icon name="edit" size={16} />
                      </button>
                    </div>
                    {editingTime && (
                      <label className="mt-2.5 flex items-center justify-between gap-2 border-t border-(--sep) pt-2.5 text-xs font-bold text-(--label-2)">
                        ساعت یادآور
                        <input
                          type="time"
                          value={reminderTime}
                          onChange={event => setReminderTime(event.target.value || '09:00')}
                          className="min-h-10 rounded-xl border border-(--sep) bg-(--surface-2) px-3 text-xs font-black text-(--label)"
                        />
                      </label>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {step === 'done' && (
            <div className="flex flex-col items-center py-6 text-center">
              {/* Stylized Preview Card matching screenshot */}
              <div className="mb-6 w-full max-w-[270px] rounded-3xl border border-(--sep) bg-(--surface-2) p-4 shadow-xs">
                <div className="border-b border-(--sep) pb-2 text-right text-xs font-bold text-(--label-2)">
                  نمودار وزن
                </div>
                <svg viewBox="0 0 220 72" className="my-3 h-16 w-full" aria-hidden="true">
                  <polyline
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    className="text-blue-500/50"
                    points="26,18 68,26 112,42 154,46 196,60"
                  />
                  {[
                    [26, 18], [68, 26], [112, 42], [154, 46], [196, 60],
                  ].map(([cx, cy]) => (
                    <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="4.5" className="fill-blue-600/70 dark:fill-blue-400" />
                  ))}
                </svg>
                <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-blue-500/10 p-2 text-[11px] font-black text-blue-700 dark:text-blue-300">
                  <span>تزریق بعدی</span>
                  <span className="border-r border-blue-500/20">هفته درمان</span>
                </div>
              </div>

              <h2 id={titleId} className="m-0 text-lg font-black text-(--label)">
                {userName ? `${userName} عزیز، ` : ''}همراه درمانت آماده‌ست!
              </h2>
              <p className="m-0 mt-2.5 max-w-xs text-xs leading-6 text-(--label-2)">
                از این به بعد می‌تونی مصرف داروت رو تو بیوپاد ثبت کنی و تغییرات وزنت رو کنار دوزهای ثبت‌شده ببینی
              </p>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <footer className="shrink-0 border-t border-(--sep) bg-(--surface-1) px-5 pt-3 pb-[max(16px,env(safe-area-inset-bottom))]">
          {step === 'done' ? (
            <button
              type="button"
              onClick={handleFinish}
              className="min-h-12 w-full rounded-2xl bg-blue-700 px-4 text-sm font-black text-white shadow-sm transition-colors hover:bg-blue-800"
            >
              باشه
            </button>
          ) : step === 'status' ? (
            <button
              type="button"
              onClick={goNext}
              className="min-h-12 w-full rounded-2xl bg-blue-700 px-4 text-sm font-black text-white shadow-sm transition-colors hover:bg-blue-800"
            >
              بعدی
            </button>
          ) : (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={goBack}
                aria-label="مرحله قبل"
                className="flex size-12 shrink-0 items-center justify-center rounded-full border border-(--sep) bg-(--surface-2) text-(--label) transition-colors hover:bg-(--surface-3)"
              >
                <Icon name="arrowRight" size={18} />
              </button>
              <button
                type="button"
                onClick={goNext}
                className="min-h-12 flex-1 rounded-2xl bg-blue-700 px-4 text-sm font-black text-white shadow-sm transition-colors hover:bg-blue-800"
              >
                بعدی
              </button>
            </div>
          )}
        </footer>

        {/* Medical Disclaimer Bottom Sheet (Image 5) */}
        {showDisclaimer && (
          <div
            className="absolute inset-0 z-20 flex items-end bg-black/55 backdrop-blur-[1px]"
            onClick={event => { if (event.target === event.currentTarget) setShowDisclaimer(false) }}
          >
            <div
              role="alertdialog"
              aria-modal="true"
              aria-label="توجه پزشکی"
              className="w-full rounded-t-3xl bg-(--surface-1) text-(--label) shadow-2xl"
            >
              <header className="flex items-center justify-between border-b border-(--sep) px-5 py-4">
                <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400">
                  <Icon name="alertTriangle" size={19} />
                  <h3 className="m-0 text-sm font-black text-(--label)">توجه</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowDisclaimer(false)}
                  aria-label="بستن"
                  className="flex size-9 items-center justify-center rounded-xl text-blue-700 hover:bg-blue-500/10 dark:text-blue-300"
                >
                  <Icon name="chevronDown" size={18} />
                </button>
              </header>
              <div className="px-5 pt-4 pb-[max(20px,env(safe-area-inset-bottom))]">
                <p className="m-0 text-sm leading-7 text-(--label)">
                  قبل از شروع به این نکته توجه کن:
                  <br />
                  بیوپاد فقط قراره بهت کمک کنه مصرف داروت رو ثبت کنی و روند درمانت رو ببینی، اما جایگزین نظر پزشک نیست. برای مصرف دارو یا تغییر دوز، حتماً با پزشکت مشورت کن.
                </p>
                <button
                  type="button"
                  onClick={handleConfirmDisclaimer}
                  className="mt-5 min-h-12 w-full rounded-2xl bg-blue-700 px-4 text-sm font-black text-white hover:bg-blue-800"
                >
                  متوجه شدم
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Dose Help Bottom Sheet (Image 9) */}
        {showDoseHelp && (
          <div
            className="absolute inset-0 z-20 flex items-end bg-black/55 backdrop-blur-[1px]"
            onClick={event => { if (event.target === event.currentTarget) setShowDoseHelp(false) }}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label="راهنمای دوز دارو"
              className="w-full rounded-t-3xl bg-(--surface-1) text-(--label) shadow-2xl"
            >
              <header className="flex items-center justify-between border-b border-(--sep) px-5 py-4">
                <h3 className="m-0 text-sm font-black text-(--label)">نمی‌دونم دوز داروم چقدره</h3>
                <button
                  type="button"
                  onClick={() => setShowDoseHelp(false)}
                  aria-label="بستن"
                  className="flex size-9 items-center justify-center rounded-xl text-blue-700 hover:bg-blue-500/10 dark:text-blue-300"
                >
                  <Icon name="chevronDown" size={18} />
                </button>
              </header>
              <div className="px-5 pt-4 pb-[max(20px,env(safe-area-inset-bottom))]">
                <p className="m-0 text-sm leading-7 text-(--label)">
                  دوز داروت روی قلم یا جعبه‌ش نوشته شده. اگه مطمئن نیستی، از پزشک یا داروسازت بپرس.
                </p>
                <button
                  type="button"
                  onClick={() => setShowDoseHelp(false)}
                  className="mt-5 min-h-12 w-full rounded-2xl bg-blue-700 px-4 text-sm font-black text-white hover:bg-blue-800"
                >
                  متوجه شدم
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body,
  )
}
