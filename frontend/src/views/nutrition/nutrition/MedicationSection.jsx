import { t } from '@shared/lib/i18n/i18n.js'
import { useEffect, useRef, useState } from 'react'
import { api } from '@shared/api/api.js'
import { effectiveWeekStart, getWeekdayLabels, localTZ, weekOrder } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { timeSheet } from '@shared/ui/pickers/TimePicker24Wheel.jsx'
import { useStore } from '@store/core/useStore.js'
import { ALL_DAYS, buildCourseWindow, normalizeTimes, reminderDays, reminderTimes } from '@domains/nutrition/lib/medication/schedule.js'
import { cleanDose, DEFAULT_DOSE, formatDose, getDoseUnit } from '@domains/nutrition/lib/medication/dose.js'
import {
  cleanInventory,
  cleanNutrients,
  detectSupplementNutrients,
  formatDoseNutrients,
  formatInventorySummary,
  formatInventoryWarning,
  inventoryStatus,
  inventoryUnitLabel,
  resolveDoseNutrients,
} from '@domains/nutrition/lib/medication/inventory.js'
import { deleteLocalReminder, localReminders, saveLocalReminder } from '@domains/nutrition/lib/medication/local-routine.js'
import MedicationPushSetup from './MedicationPushSetup.jsx'
import MedicationSearchCard from './MedicationSearchCard.jsx'
import MedicationOfflinePackCard from './MedicationOfflinePackCard.jsx'
import MedicationRoutineList from './MedicationRoutineList.jsx'
import MedicationDoseFields from './MedicationDoseFields.jsx'
import { syncMedicationLocalNotifications } from '@app/lib/mobile.js'
import { checkOfflineMedicationSafety } from '@domains/nutrition/lib/medication/offline-pack.js'
import { endpoint, newReminder, hasName, timePresets, intervalPresets, validReminderTime, routineActionClass, responseItems, routineError } from './medication-section-helpers.js'

const coursePresets = [0, 7, 10, 14, 30]

function MedicationCards({ account, isFa, preferences, jump, isGhost, weekStart, initialKind }) {
  const [form, setForm] = useState(() => newReminder(initialKind))
  const [suggestions, setSuggestions] = useState(true)
  const [showDose, setShowDose] = useState(false)
  const [showReminder, setShowReminder] = useState(true)
  const [items, setItems] = useState(null)
  const [interactionAlerts, setInteractionAlerts] = useState([])
  const [localItems, setLocalItems] = useState(localReminders)
  const [busy, setBusy] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [loadError, setLoadError] = useState(null)
  const [message, setMessage] = useState(null)
  const listVersion = useRef(0)
  const nameInput = useRef(null)
  const saveButton = useRef(null)
  const top = useRef(null)
  const tr = (fa, en) => (isFa ? fa : en)
  const lang = isFa ? 'fa' : 'en'
  const canManage = Boolean(account) && !isGhost
  const canUseLocally = !account && !isGhost
  const editable = canManage || canUseLocally
  const shownItems = canManage ? items : canUseLocally ? localItems : null
  const dayOrder = weekOrder(effectiveWeekStart({ weekStart }, lang))
  const days = reminderDays(form)
  const everyDay = days.length === 7
  const doseUnit = form.dose ? getDoseUnit(form.dose.unit) : null
  const validDose = !form.dose || Boolean(cleanDose(form.dose))
  const validInventory = !form.inventory || (form.inventory.total === '' && (form.inventory.remaining === '' || form.inventory.remaining == null)) || Boolean(cleanInventory(form.inventory))
  const detectedNutrients = detectSupplementNutrients(form.name)
  const showNutrientFields = Boolean(detectedNutrients || form.nutrients)
  const resolvedFormNutrients = resolveDoseNutrients(form)
  const doseSummary = formatDose(form.dose, isFa)
  const doseNutrientSummary = formatDoseNutrients(form, isFa)
  const formInventoryUnit = inventoryUnitLabel(form.dose, isFa, Number(form.inventory?.total) || 2)
  const formInventoryPreview = inventoryStatus({ ...form, inventory: cleanInventory(form.inventory) })
  const timeLabel = time => isFa ? toPersianDigits(time) : time
  const openReminderTime = () => timeSheet({
    title: t("Reminder time"),
    value: form.time || '00:00',
    isFa,
    onDone: time => setForm(current => {
      const nextTimes = normalizeTimes([...(current.times || (current.time ? [current.time] : [])), time])
      return { ...current, time: nextTimes[0] || time, times: nextTimes }
    }),
  })
  const formTimes = reminderTimes(form)
  const addIntervalPreset = times => setForm(current => {
    const nextTimes = normalizeTimes(times)
    return { ...current, time: nextTimes[0] || '', times: nextTimes }
  })
  const removeFormTime = slot => setForm(current => {
    const nextTimes = reminderTimes(current).filter(t => t !== slot)
    return { ...current, time: nextTimes[0] || '', times: nextTimes, ...(nextTimes.length ? {} : { push: false }) }
  })
  const dayText = row => {
    const selected = reminderDays(row)
    if (selected.length === 7) return t("Every day")
    return dayOrder.filter(day => selected.includes(day))
      .map(day => getWeekdayLabels(day, lang).short)
      .join(t(", "))
  }

  useEffect(() => {
    if (jump) top.current?.scrollIntoView?.({ block: 'start' })
  }, [jump])

  useEffect(() => {
    if (!canManage) return
    let active = true
    const version = listVersion.current
    api(endpoint, { timeout: 8000 }).then(result => {
      if (active && version === listVersion.current) {
        setItems(responseItems(result))
        setInteractionAlerts(result.interactionAlerts || [])
      }
    }).catch(error => {
      if (active && version === listVersion.current) setLoadError(routineError(error))
    })
    return () => { active = false }
  }, [attempt, canManage])

  const errors = {
    session: t("Sign in again to manage your routine."),
    access: t("You can only change the routine in your own account."),
    denied: t("The server denied the medication routine request."),
    invalid: t("Check the medication name and reminder time."),
    unavailable: t("The routine service is unavailable on this server."),
    connection: t("Could not reach the routine service. Try again."),
    duplicate: t("This medication is already saved with the same time and days."),
    limit: t("The routine is full. Remove one medication first."),
    missing: t("This medication was removed. Check the refreshed list."),
    interaction: t("Drug interaction detected"),
    allergy: tr('هشدار حساسیت دارویی! این دارو با سوابق حساسیت ثبت‌شده شما مغایرت دارد.', 'Drug allergy conflict detected against your health profile.'),
    interactionUnavailable: t("Interaction checking was unavailable. The change was not saved."),
  }
  const severityLabels = { major: t("Major"), moderate: t("Moderate"), minor: t("Minor") }

  function reload() {
    setLoadError(null)
    setAttempt(value => value + 1)
  }

  function resetForm() {
    setForm(newReminder(initialKind))
    setSuggestions(true)
    setShowDose(false)
    setShowReminder(true)
  }

  function edit(row) {
    setForm({
      ...row,
      kind: row.kind || 'medication',
      time: row.time || '',
      times: reminderTimes(row),
      days: reminderDays(row),
      dose: cleanDose(row.dose),
      inventory: cleanInventory(row.inventory),
      nutrients: cleanNutrients(row.nutrients),
      course: row.course || null,
    })
    setSuggestions(false)
    setShowDose(false)
    setShowReminder(true)
    setMessage(null)
    nameInput.current?.focus()
  }

  async function mutate(options, removedId) {
    if (busy) return
    setBusy(true)
    setMessage(null)
    try {
      const result = await api(removedId ? endpoint + '?id=' + encodeURIComponent(removedId) : endpoint, {
        ...options, timeout: 8000,
      })
      const next = responseItems(result)
      // A GET that started before the write may still return an older snapshot.
      listVersion.current += 1
      setItems(next)
      syncMedicationLocalNotifications(next)
      setInteractionAlerts(result.interactionAlerts || [])
      setLoadError(null)
      if (removedId) reload()
      if (!removedId || form.id === removedId) resetForm()
      setMessage({ text: removedId
        ? t("Medication removed from routine.")
        : t("Medication routine saved."),
        coverage: result.interactionCoverage })
    } catch (error) {
      const type = routineError(error)
      if (type === 'missing') reload()
      setMessage({
        error: true,
        type,
        text: errors[type],
        interactions: type === 'interaction' ? error.data?.interactions : null,
        allergyConflicts: type === 'allergy' ? error.data?.allergyConflicts : null,
      })
    } finally { setBusy(false) }
  }

  function save(event) {
    event.preventDefault()
    if (!editable || !hasName(form.name) || !validReminderTime(form.time) || !validDose || !validInventory) return
    setSuggestions(false)
    const cleanedInv = cleanInventory(form.inventory)
    const cleanedNutrients = cleanNutrients(form.nutrients)
      ?? (detectedNutrients ? cleanNutrients({
        proteinPerUnit: detectedNutrients.proteinPerUnit,
        creatinePerUnit: detectedNutrients.creatinePerUnit,
      }) : null)
    const prof = useStore.getState?.()?.S?.profile || {}
    const drugAllergies = Array.isArray(prof.drugAllergies) ? prof.drugAllergies.filter(id => id && id !== 'none') : []
    const drugAllergiesOther = typeof prof.drugAllergiesOther === 'string' ? prof.drugAllergiesOther.trim() : ''

    // If the user opted into the on-device offline pack (APK/iOS), run instant zero-load safety check first
    const existingNames = (shownItems || []).filter(r => r.id !== form.id).map(r => r.name)
    const offlineCheck = checkOfflineMedicationSafety(form.name.trim(), existingNames, drugAllergies, drugAllergiesOther)
    if (offlineCheck.checkedOffline) {
      if (offlineCheck.allergyConflicts.length > 0) {
        setMessage({ error: true, type: 'allergy', text: errors.allergy, allergyConflicts: offlineCheck.allergyConflicts })
        return
      }
      if (offlineCheck.interactions.length > 0) {
        setMessage({ error: true, type: 'interaction', text: errors.interaction, interactions: offlineCheck.interactions })
        return
      }
    }

    const resolvedTimes = reminderTimes(form)
    const body = {
      ...form,
      name: form.name.trim(),
      time: resolvedTimes[0] || null,
      times: resolvedTimes,
      days: reminderDays(form),
      dose: cleanDose(form.dose),
      inventory: cleanedInv,
      nutrients: cleanedNutrients,
      ...(form.course ? { course: form.course } : {}),
      fa: isFa,
      ...(drugAllergies.length ? { drugAllergies } : {}),
      ...(drugAllergiesOther ? { drugAllergiesOther } : {}),
    }
    if (canManage) {
      mutate({ method: 'PUT', body: JSON.stringify({ ...body, push: Boolean(form.time && form.push) }) })
      return
    }
    const next = saveLocalReminder(body)
    setLocalItems(next)
    syncMedicationLocalNotifications(next)
    setMessage({ text: form.id
      ? t("Changes saved on this device.")
      : t("Medication saved on this device.") })
    resetForm()
  }

  function refillRow(row) {
    const inv = cleanInventory(row.inventory)
    if (!inv) return
    const refilled = { ...row, inventory: { total: inv.total, remaining: inv.total }, days: reminderDays(row), fa: isFa }
    if (canManage) {
      mutate({ method: 'PUT', body: JSON.stringify({ ...refilled, time: row.time || null, push: Boolean(row.time && row.push) }) })
      return
    }
    setLocalItems(saveLocalReminder(refilled))
    setMessage({ text: t("Inventory refilled.") })
  }

  function remove(row) {
    if (canManage) { mutate({ method: 'DELETE' }, row.id); return }
    setLocalItems(deleteLocalReminder(row.id))
    if (form.id === row.id) resetForm()
    setMessage({ text: t("Medication removed from routine.") })
  }

  function selectDoseUnit(unit) {
    setForm(current => {
      if (!unit.countable) return { ...current, dose: { unit: unit.id } }
      const currentAmount = Number(current.dose?.amount)
      const keepAmount = Number.isFinite(currentAmount) && currentAmount > 0 && current.dose?.unit !== 'ml' && unit.id !== 'ml'
      const nextAmount = keepAmount ? currentAmount : (unit.id === 'ml' ? 5 : 1)
      return { ...current, dose: { unit: unit.id, amount: nextAmount } }
    })
  }

  function stepDoseAmount(delta) {
    setForm(current => {
      if (!current.dose) return current
      const unit = getDoseUnit(current.dose.unit)
      if (!unit?.countable) return current
      const base = Number(current.dose.amount)
      const start = Number.isFinite(base) && base > 0 ? base : 0
      const step = unit.id === 'ml' ? 2.5 : (delta < 0 && start <= 1 ? 0.5 : 1)
      const next = Math.max(unit.id === 'ml' ? 0.5 : 0.5, Math.round((start + delta * step) * 100) / 100)
      return { ...current, dose: { ...current.dose, amount: Math.min(10000, next) } }
    })
  }

  function toggleDay(day) {
    setForm(current => {
      const selected = reminderDays(current)
      const next = selected.includes(day) ? selected.filter(value => value !== day) : [...selected, day].sort((a, b) => a - b)
      // A reminder needs at least one day; tapping the only selected day keeps it.
      return { ...current, days: next.length ? next : selected }
    })
  }

  const searchField = (
    <MedicationSearchCard isFa={isFa} kind={form.kind} value={form.name} search={suggestions} inputRef={nameInput} disabled={busy}
      onChange={name => {
        setForm(current => ({ ...current, name }))
        setSuggestions(true)
        setMessage(null)
      }}
      onSelect={editable ? name => {
        setForm(current => ({ ...current, name }))
        setSuggestions(false)
        setMessage(null)
        saveButton.current?.focus({ preventScroll: true })
      } : undefined} />
  )

  return (
    <section ref={top} className="card mb-4 scroll-mt-4 overflow-hidden rounded-2xl !p-0 before:hidden"
      aria-labelledby="medication-routine-title">
      <header className="flex items-center gap-2.5 bg-gradient-to-b from-blue-500/10 to-transparent px-3.5 pb-3 pt-3.5 sm:px-4">
        <CardIcon name="pill" tone="blue" size="md" aria-hidden="true" />
        <div className="min-w-0">
          <h2 id="medication-routine-title" className="m-0 text-[18px] font-extrabold leading-tight">
            {editable ? t("Medication and supplement routine") : t("Find a medication")}
          </h2>
        </div>
      </header>

      <div className="px-3.5 pb-3.5 sm:px-4">
        {editable ? <>
          <MedicationOfflinePackCard isFa={isFa} />
          <form onSubmit={save} className="space-y-2.5">
            <fieldset disabled={busy} className="m-0 min-w-0 space-y-2.5 border-0 p-0">
              <fieldset className="m-0 grid grid-cols-2 gap-2 border-0 p-0">
                <legend className="mb-1.5 text-xs font-bold">{t("Item type")}</legend>
                {[['medication', t("Medication")], ['supplement', t("Vitamin or supplement")]].map(([kind, label]) => (
                  <label key={kind} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-[var(--sep)] px-2.5 text-xs font-bold has-checked:border-blue-500/40 has-checked:bg-blue-500/10">
                    <input type="radio" name="routine-kind" checked={form.kind === kind} className="accent-blue-600"
                      onChange={() => { setForm(current => ({ ...current, kind })); setMessage(null) }} />
                    {label}
                  </label>
                ))}
              </fieldset>
              {searchField}
              <MedicationDoseFields
                showDose={showDose}
                setShowDose={setShowDose}
                form={form}
                setForm={setForm}
                isFa={isFa}
                tr={tr}
                doseSummary={doseSummary}
                doseNutrientSummary={doseNutrientSummary}
                doseUnit={doseUnit}
                validDose={validDose}
                selectDoseUnit={selectDoseUnit}
                stepDoseAmount={stepDoseAmount}
                showNutrientFields={showNutrientFields}
                detectedNutrients={detectedNutrients}
                formInventoryUnit={formInventoryUnit}
                resolvedFormNutrients={resolvedFormNutrients}
                validInventory={validInventory}
                formInventoryPreview={formInventoryPreview}
              />

              <div className="rounded-xl border border-[var(--sep)] bg-[var(--surface-2)]">
                <button type="button" aria-expanded={showReminder} aria-controls="medication-reminder-fields"
                  onClick={() => setShowReminder(value => !value)}
                  className="flex min-h-11 w-full items-center gap-2 px-3 text-start text-xs font-bold">
                  <Icon name="bell" size={15} className="shrink-0 text-blue-700 dark:text-blue-300" />
                  <span className="flex-1">{t("Set a reminder")}</span>
                  <span className="text-[var(--label-2)]">{formTimes.length > 0
                    ? <><bdi>{formTimes.length > 1 ? `${toPersianDigits(formTimes.length)} نوبت` : timeLabel(formTimes[0])}</bdi> · {dayText(form)}</>
                    : t("Optional")}</span>
                  <Icon name="chevronDown" size={14} className={showReminder ? 'rotate-180' : ''} />
                </button>
                <div id="medication-reminder-fields" hidden={!showReminder} className="space-y-2.5 border-t border-[var(--sep)] px-3 pb-3 pt-2.5">
                  <div>
                    <span className="mb-1 block text-xs font-bold">
                      {t("Reminder time")}
                    </span>
                    <div className="flex items-center gap-2">
                      <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-blue-500/10 text-blue-700 dark:text-blue-300">
                        <Icon name="clock" size={17} />
                      </span>
                      <input id="medication-reminder-time" type="text" dir="ltr" readOnly aria-haspopup="dialog"
                        placeholder={timeLabel('00:00')}
                        aria-label={t("Reminder time")}
                        value={timeLabel(form.time)}
                        onClick={openReminderTime}
                        onKeyDown={event => {
                          if (!['Enter', ' ', 'ArrowDown'].includes(event.key)) return
                          event.preventDefault()
                          openReminderTime()
                        }}
                        aria-invalid={!validReminderTime(form.time)}
                        className="min-h-11 min-w-0 flex-1 cursor-pointer rounded-lg border border-[var(--sep)] bg-[var(--surface)] px-3 text-center text-base font-bold tabular-nums focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
                      {formTimes.length > 0 && <button type="button"
                        className="min-h-11 shrink-0 px-2 text-xs font-bold text-blue-700 dark:text-blue-300"
                        onClick={() => setForm(current => ({ ...current, time: '', times: [], push: false }))}>
                        {t("Clear")}
                      </button>}
                    </div>
                    {formTimes.length > 0 && (
                      <div className="mt-1.5 flex flex-wrap gap-1.5" aria-label={tr('نوبت‌های انتخاب‌شده', 'Selected dose times')}>
                        {formTimes.map(slot => (
                          <span key={slot} className="inline-flex items-center gap-1 rounded-lg border border-blue-500/35 bg-blue-500/10 px-2 py-1 text-[11px] font-bold text-blue-700 dark:text-blue-300 tabular-nums">
                            <bdi>{timeLabel(slot)}</bdi>
                            <button
                              type="button"
                              onClick={() => removeFormTime(slot)}
                              aria-label={tr(`حذف نوبت ${slot}`, `Remove ${slot}`)}
                              className="inline-flex size-4 items-center justify-center rounded-full border-0 bg-transparent p-0 text-blue-700/70 hover:text-rose-600 dark:text-blue-300/70 cursor-pointer"
                            >
                              <Icon name="xmark" size={10} />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {timePresets.map(preset => (
                        <button key={preset} type="button" onClick={() => setForm(current => {
                          const next = normalizeTimes([...reminderTimes(current), preset])
                          return { ...current, time: next[0] || '', times: next }
                        })}
                          aria-pressed={formTimes.includes(preset)}
                          className={'min-h-9 rounded-lg border px-2.5 text-xs font-bold tabular-nums transition-colors ' +
                            (formTimes.includes(preset)
                              ? 'border-blue-500 bg-blue-500/10 text-blue-700 dark:text-blue-300'
                              : 'border-[var(--sep)] bg-[var(--surface)] text-[var(--label-2)] hover:bg-[var(--surface-2)]')}>
                          <bdi>{timeLabel(preset)}</bdi>
                        </button>
                      ))}
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      <span className="text-[10.5px] font-bold text-[var(--label-2)]">{tr('چندنوبته:', 'Intervals:')}</span>
                      {intervalPresets.map(preset => {
                        const active = preset.times.join(',') === formTimes.join(',')
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => addIntervalPreset(preset.times)}
                            className={'min-h-8 rounded-lg border px-2 text-[10.5px] font-bold transition-colors cursor-pointer ' +
                              (active
                                ? 'border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-300'
                                : 'border-[var(--sep)] bg-[var(--surface)] text-[var(--label-2)] hover:bg-[var(--surface-2)]')}
                          >
                            {tr(preset.labelFa, preset.labelEn)}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {form.time && <div className="border-t border-[var(--sep)] pt-2.5">
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <span className="text-xs font-bold">{t("Reminder days")}</span>
                      <button type="button" onClick={() => setForm(current => ({ ...current, days: [...ALL_DAYS] }))}
                        className={'min-h-9 rounded-lg px-2 text-[11px] font-bold ' +
                          (everyDay ? 'bg-blue-500/10 text-blue-700 dark:text-blue-300' : 'text-[var(--label-2)] hover:bg-[var(--surface)]')}>
                        {t("Every day")}
                      </button>
                    </div>
                    <div role="group" aria-label={t("Reminder days")} className="grid grid-cols-7 gap-1">
                      {dayOrder.map(day => {
                        const on = days.includes(day)
                        const label = getWeekdayLabels(day, lang)
                        return (
                          <button key={day} type="button" aria-pressed={on} aria-label={label.full} title={label.full}
                            onClick={() => toggleDay(day)}
                            className={'flex min-h-10 items-center justify-center rounded-lg border text-[11px] font-bold transition-colors ' +
                              (on
                                ? 'border-blue-500 bg-blue-500/15 text-blue-700 dark:text-blue-300'
                                : 'border-[var(--sep)] bg-[var(--surface)] text-[var(--label-2)] hover:bg-[var(--surface-2)]')}>
                            {label.short}
                          </button>
                        )
                      })}
                    </div>
                    {!everyDay && <p className="m-0 mt-1.5 text-[11px] leading-relaxed text-[var(--label-2)]">
                      {t("Reminder on ")}<bdi>{dayText(form)}</bdi>{t(".")}
                    </p>}
                  </div>}

                  {form.time && form.tz !== localTZ() && <p className="m-0 text-xs text-[var(--label-2)]"><bdi>{form.tz}</bdi></p>}
                  <div className="border-t border-[var(--sep)] pt-2.5">
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <span className="text-xs font-bold">{isFa ? 'دوره مصرف (اختیاری)' : 'Course duration (optional)'}</span>
                      {form.course && <span className="text-[10.5px] font-bold text-indigo-600 dark:text-indigo-300 tabular-nums">
                        {isFa ? `تا ${toPersianDigits(form.course.endDate)}` : `Until ${form.course.endDate}`}
                      </span>}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {coursePresets.map(daysVal => {
                        const active = daysVal === 0 ? !form.course : form.course?.days === daysVal
                        return (
                          <button
                            key={daysVal}
                            type="button"
                            onClick={() => setForm(cur => ({ ...cur, course: daysVal === 0 ? null : buildCourseWindow(daysVal) }))}
                            className={`min-h-8 rounded-lg border px-2.5 text-[11px] font-bold transition-colors cursor-pointer ${
                              active
                                ? 'border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-300'
                                : 'border-[var(--sep)] bg-[var(--surface)] text-[var(--label-2)]'
                            }`}
                          >
                            {daysVal === 0 ? (isFa ? 'دائمی' : 'Ongoing') : (isFa ? `${toPersianDigits(daysVal)} روزه` : `${daysVal}d`)}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                  {form.time && canManage && <label className="flex min-h-10 items-center gap-2 text-xs">
                    <input type="checkbox" className="size-4 accent-blue-600" checked={form.push}
                      onChange={event => setForm({ ...form, push: event.target.checked })} />
                    {t("Send a push notification at the scheduled time")}
                  </label>}
                  {form.id && form.time && <label className="flex min-h-10 items-center gap-2 text-xs">
                    <input type="checkbox" className="size-4 accent-blue-600" checked={form.active}
                      onChange={event => setForm({ ...form, active: event.target.checked })} />
                    {t("Reminder enabled")}
                  </label>}
                  {canManage && form.push && <MedicationPushSetup account={account} preferences={preferences} isFa={isFa} />}
                  {canUseLocally && <p className="m-0 rounded-lg bg-[var(--surface)] px-2 py-1.5 text-[11px] leading-relaxed text-[var(--label-2)]">
                    {t("In-app reminders work without an account. Sign in for push notifications.")}
                  </p>}
                </div>
              </div>

              <div className="flex gap-2">
                <button ref={saveButton} type="submit" className="min-h-11 flex-1 rounded-xl bg-blue-600 px-3 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-50"
                  disabled={!hasName(form.name) || !validReminderTime(form.time) || !validDose || !validInventory}>
                  {busy ? t("Saving…") : form.id ? t("Save changes") : t("Add to routine")}
                </button>
                {form.id && <button type="button" className="btn min-h-11" onClick={() => { resetForm(); setMessage(null) }}>
                  {t("Cancel")}
                </button>}
              </div>
            </fieldset>
            {message && <div role={message.error ? 'alert' : 'status'}
              className={'mt-2 rounded-xl px-3 py-2.5 text-xs leading-relaxed ring-1 ' + (message.error
                ? 'ring-rose-500/15 '
                : 'ring-blue-500/15 ') + (message.type === 'interaction' ? 'pt-3 ' : '') + (message.error
                ? 'bg-rose-500/10 text-rose-800 dark:text-rose-300'
                : 'bg-blue-500/10 text-blue-800 dark:text-blue-300')}>
              <p className={message.error ? 'm-0 flex items-center gap-1.5 font-bold' : 'm-0 flex items-center gap-1.5 font-semibold'}>
                <Icon name={message.error ? 'warning' : 'check'} size={15} className="shrink-0" aria-hidden="true" />
                {message.text}
              </p>
              {message.interactions?.length > 0 && <ul className="m-0 mt-1 list-disc ps-4">
                {message.interactions.map(({ medication, interactingDrug, withMedication, severity }) => (
                  <li key={JSON.stringify([medication, interactingDrug, withMedication, severity])}>
                    <bdi>{form.name}</bdi>
                    {withMedication !== form.name.trim() && <> · <bdi>{withMedication}</bdi></>}
                    {' · '}{severityLabels[severity] || severity}
                    <span className="block"><bdi>{medication}</bdi> / <bdi>{interactingDrug}</bdi></span>
                  </li>
                ))}
              </ul>}
              {message.allergyConflicts?.length > 0 && <ul className="m-0 mt-1 list-disc ps-4">
                {message.allergyConflicts.map((c, idx) => (
                  <li key={`${c.allergyId}_${idx}`}>{c.reasonFa}</li>
                ))}
              </ul>}
              {message.type === 'interaction' && <p className="m-0 mt-2 leading-relaxed">
                {t("The routine change wasn’t saved. Ask your clinician or pharmacist to review this combination.")}
              </p>}
              {message.coverage === 'partial' && <p className="m-0 mt-1">{t("The dataset does not fully cover this routine.")}</p>}
              {message.coverage === 'unavailable' && <p className="m-0 mt-1">{t("No interaction dataset is installed on this server.")}</p>}
            </div>}
          </form>

          <div className="mt-4 border-t border-[var(--sep)] pt-3">
            <h3 className="m-0 mb-2 text-xs font-bold">{t("Medications and supplements in your routine")}</h3>
            {loadError && <div className="flex flex-wrap items-center justify-between gap-1 rounded-xl bg-[var(--surface-2)] px-2.5 py-1">
              <p role="status" className="m-0 text-xs leading-relaxed text-[var(--label-2)]">{errors[loadError]}</p>
              <button type="button" disabled={busy} className="min-h-11 px-1 text-xs font-bold text-blue-700 dark:text-blue-300" onClick={reload}>
                {t("Retry")}
              </button>
            </div>}
            {!loadError && !shownItems && <p role="status" className="m-0 text-xs text-[var(--label-2)]">{t("Loading your routine…")}</p>}
            {shownItems?.length === 0 && <p className="m-0 rounded-xl border border-dashed border-[var(--sep)] px-3 py-3 text-xs text-[var(--label-2)]">
              {t("Your routine is empty. Add your first medication or supplement above.")}
            </p>}
            {canManage && interactionAlerts.length > 0 && (
              <div role="status" className="mb-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-2.5 py-2 text-xs leading-relaxed">
                <p className="m-0 font-bold">{t("Interaction in the saved routine")}</p>
                <ul className="m-0 mt-1 list-disc ps-4">
                  {interactionAlerts.map(({ name, withMedication, medication, interactingDrug, severity }) => (
                    <li key={JSON.stringify([name, withMedication, medication, interactingDrug])}>
                      <bdi>{name}</bdi>
                      {name !== withMedication && <> · <bdi>{withMedication}</bdi></>}
                      {' · '}{severityLabels[severity] || severity}
                    </li>
                  ))}
                </ul>
                <p className="m-0 mt-1">{t("Ask a clinician or pharmacist to review it.")}</p>
              </div>
            )}
            {shownItems?.length > 0 && (
              <MedicationRoutineList
                shownItems={shownItems}
                form={form}
                isFa={isFa}
                busy={busy}
                canManage={canManage}
                timeLabel={timeLabel}
                dayText={dayText}
                refillRow={refillRow}
                edit={edit}
                remove={remove}
              />
            )}
            {canManage && shownItems?.some(row => row.active && row.push) && !form.push && <div className="mt-2">
              <MedicationPushSetup account={account} preferences={preferences} isFa={isFa} />
            </div>}
          </div>
        </> : <>
          {searchField}
          <p className="m-0 mt-3 rounded-xl bg-[var(--surface-2)] px-3 py-2 text-xs text-[var(--label-2)]">
            {t("Return to your own account to view and log medications.")}
          </p>
        </>}
      </div>
    </section>
  )
}

export default function MedicationSection({ isFa, jump, initialKind = 'medication' }) {
  const account = useStore(state => state.user?.id)
  const isGhost = useStore(state => state.isGhost)
  const weekStart = useStore(state => state.S?.weekStart)
  const preferences = useStore(state => state.S?.androidPush)
  return <MedicationCards key={account + ':' + isGhost + ':' + initialKind} account={account} isGhost={isGhost} isFa={isFa} preferences={preferences} weekStart={weekStart} jump={jump} initialKind={initialKind} />
}

