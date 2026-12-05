import { useEffect, useRef, useState } from 'react'
import { api } from '@shared/api/api.js'
import { effectiveWeekStart, getWeekdayLabels, localTZ, weekOrder } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { timeSheet } from '@shared/ui/pickers/TimePicker24Wheel.jsx'
import { useStore } from '@store/core/useStore.js'
import { ALL_DAYS, reminderDays } from '@domains/nutrition/lib/medication/schedule.js'
import { cleanDose, DEFAULT_DOSE, DOSE_UNITS, formatDose, formatDoseAmount, getDoseUnit } from '@domains/nutrition/lib/medication/dose.js'
import {
  cleanInventory,
  cleanNutrients,
  detectSupplementNutrients,
  doseStepSize,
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

const endpoint = '/api/medications/reminders'
const newReminder = kind => ({ name: '', kind, time: '', tz: localTZ(), push: false, active: true, days: [...ALL_DAYS], dose: { ...DEFAULT_DOSE }, inventory: null, nutrients: null })
const inventoryPresets = [30, 60, 90, 120]
const hasName = value => value.trim().length >= 2 && /[\p{L}\p{N}]/u.test(value)
const timePresets = ['08:00', '12:00', '20:00', '22:00']
const validReminderTime = value => !value || /^([01]\d|2[0-3]):[0-5]\d$/.test(value)
const routineActionClass = 'grid min-h-11 min-w-11 place-items-center rounded-lg border-0 bg-transparent text-[var(--label-2)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-blue-500 disabled:opacity-40'

function responseItems(result) {
  if (!Array.isArray(result.items)) throw Object.assign(new Error('Invalid medication routine response'), { code: 'bad-response' })
  return result.items
}

function routineError(error) {
  const code = error.data?.code || error.data?.error
  if (code === 'medication_interaction_detected') return 'interaction'
  if (code === 'medication_interaction_unavailable') return 'interactionUnavailable'
  if (code === 'medication_reminder_missing') return 'missing'
  if (code === 'medication_reminder_duplicate') return 'duplicate'
  if (code === 'medication_reminder_limit') return 'limit'
  if (error.status === 401) return 'session'
  if (code === 'medication_private' || code === 'ghost_mode_read_only') return 'access'
  if (error.status === 403) return 'denied'
  if (error.status === 400) return 'invalid'
  if (error.status === 404 || error.status === 405 || error.code === 'bad-response') return 'unavailable'
  return 'connection'
}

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
  const t = (fa, en) => isFa ? fa : en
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
    title: t('ساعت یادآور', 'Reminder time'),
    value: form.time || '00:00',
    isFa,
    onDone: time => setForm(current => ({ ...current, time })),
  })
  const dayText = row => {
    const selected = reminderDays(row)
    if (selected.length === 7) return t('هر روز', 'Every day')
    return dayOrder.filter(day => selected.includes(day))
      .map(day => getWeekdayLabels(day, lang).short)
      .join(isFa ? '، ' : ', ')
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
    session: t('برای مدیریت روتین دوباره وارد حساب شوید.', 'Sign in again to manage your routine.'),
    access: t('تغییر روتین فقط در حساب خودتان امکان‌پذیر است.', 'You can only change the routine in your own account.'),
    denied: t('سرور درخواست روتین دارویی را نپذیرفت.', 'The server denied the medication routine request.'),
    invalid: t('نام دارو و ساعت یادآوری را بررسی کنید.', 'Check the medication name and reminder time.'),
    unavailable: t('سرویس روتین دارویی روی سرور فعلی در دسترس نیست.', 'The routine service is unavailable on this server.'),
    connection: t('ارتباط با سرویس روتین برقرار نشد. دوباره تلاش کنید.', 'Could not reach the routine service. Try again.'),
    duplicate: t('این دارو با همین زمان و روزها در روتین ثبت شده است.', 'This medication is already saved with the same time and days.'),
    limit: t('ظرفیت روتین تکمیل است. ابتدا یک مورد را حذف کنید.', 'The routine is full. Remove one medication first.'),
    missing: t('این مورد از روتین حذف شده است. فهرست را دوباره بررسی کنید.', 'This medication was removed. Check the refreshed list.'),
    interaction: t('تداخل دارویی شناسایی شد', 'Drug interaction detected'),
    interactionUnavailable: t('بررسی تداخل در دسترس نبود. دارو ذخیره نشد.', 'Interaction checking was unavailable. The change was not saved.'),
  }
  const severityLabels = { major: t('شدید', 'Major'), moderate: t('متوسط', 'Moderate'), minor: t('خفیف', 'Minor') }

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
      days: reminderDays(row),
      dose: cleanDose(row.dose),
      inventory: cleanInventory(row.inventory),
      nutrients: cleanNutrients(row.nutrients),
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
      setInteractionAlerts(result.interactionAlerts || [])
      setLoadError(null)
      if (removedId) reload()
      if (!removedId || form.id === removedId) resetForm()
      setMessage({ text: removedId
        ? t('دارو از روتین حذف شد.', 'Medication removed from routine.')
        : t('دارو در روتین ذخیره شد.', 'Medication routine saved.'),
        coverage: result.interactionCoverage })
    } catch (error) {
      const type = routineError(error)
      if (type === 'missing') reload()
      setMessage({ error: true, type, text: errors[type], interactions: type === 'interaction' ? error.data?.interactions : null })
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
    const body = {
      ...form,
      name: form.name.trim(),
      time: form.time || null,
      days: reminderDays(form),
      dose: cleanDose(form.dose),
      inventory: cleanedInv,
      nutrients: cleanedNutrients,
      fa: isFa,
    }
    if (canManage) {
      mutate({ method: 'PUT', body: JSON.stringify({ ...body, push: Boolean(form.time && form.push) }) })
      return
    }
    const next = saveLocalReminder(body)
    setLocalItems(next)
    setMessage({ text: form.id
      ? t('تغییرات روی این دستگاه ذخیره شد.', 'Changes saved on this device.')
      : t('دارو روی این دستگاه ذخیره شد.', 'Medication saved on this device.') })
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
    setMessage({ text: t('موجودی دوباره شارژ شد.', 'Inventory refilled.') })
  }

  function remove(row) {
    if (canManage) { mutate({ method: 'DELETE' }, row.id); return }
    setLocalItems(deleteLocalReminder(row.id))
    if (form.id === row.id) resetForm()
    setMessage({ text: t('دارو از روتین حذف شد.', 'Medication removed from routine.') })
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
          <h2 id="medication-routine-title" className="m-0 text-[15px] font-extrabold leading-tight">
            {editable ? t('روتین دارو و مکمل', 'Medication and supplement routine') : t('جست‌وجوی دارو', 'Find a medication')}
          </h2>
          {editable && <p className="m-0 mt-0.5 text-xs leading-tight text-[var(--label-2)]">
            {canManage ? t('برنامهٔ مصرف روزانه', 'Daily intake schedule') : t('ذخیره‌شده روی همین دستگاه', 'Saved on this device')}
          </p>}
        </div>
      </header>

      <div className="px-3.5 pb-3.5 sm:px-4">
        {editable ? <>
          <form onSubmit={save} className="space-y-2.5">
            <fieldset disabled={busy} className="m-0 min-w-0 space-y-2.5 border-0 p-0">
              <fieldset className="m-0 grid grid-cols-2 gap-2 border-0 p-0">
                <legend className="mb-1.5 text-xs font-bold">{t('نوع مورد', 'Item type')}</legend>
                {[['medication', t('دارو', 'Medication')], ['supplement', t('ویتامین یا مکمل', 'Vitamin or supplement')]].map(([kind, label]) => (
                  <label key={kind} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-[var(--sep)] px-2.5 text-xs font-bold has-checked:border-blue-500/40 has-checked:bg-blue-500/10">
                    <input type="radio" name="routine-kind" checked={form.kind === kind} className="accent-blue-600"
                      onChange={() => { setForm(current => ({ ...current, kind })); setMessage(null) }} />
                    {label}
                  </label>
                ))}
              </fieldset>
              {searchField}
              <div className="rounded-xl border border-[var(--sep)] bg-[var(--surface-2)]">
                <button type="button" aria-expanded={showDose} aria-controls="medication-dose-fields"
                  onClick={() => setShowDose(value => !value)}
                  className="flex min-h-11 w-full items-center gap-2 px-3 text-start text-xs font-bold">
                  <Icon name="pill" size={15} className="shrink-0 text-blue-700 dark:text-blue-300" />
                  <span className="flex-1">{t('مقدار مصرف', 'Dosage')}</span>
                  <span className="text-[var(--label-2)]">
                    {[doseSummary, doseNutrientSummary].filter(Boolean).join(' · ') || t('اختیاری', 'Optional')}
                  </span>
                  <Icon name="chevronDown" size={14} className={showDose ? 'rotate-180' : ''} />
                </button>
                <div id="medication-dose-fields" hidden={!showDose} className="space-y-2.5 border-t border-[var(--sep)] px-3 pb-3 pt-2.5">
                  <div>
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <span className="text-xs font-bold">{t('نوع و واحد مصرف', 'Form and unit')}</span>
                      {form.dose && <button type="button"
                        className="min-h-8 px-1.5 text-[11px] font-bold text-blue-700 dark:text-blue-300"
                        onClick={() => setForm(current => ({ ...current, dose: null }))}>
                        {t('حذف مقدار', 'Clear')}
                      </button>}
                    </div>
                    <select aria-label={t('نوع و واحد مصرف', 'Form and unit')}
                      value={form.dose?.unit || ''}
                      onChange={event => {
                        const unit = getDoseUnit(event.target.value)
                        if (unit) selectDoseUnit(unit)
                        else setForm(current => ({ ...current, dose: null }))
                      }}
                      className="min-h-11 w-full rounded-xl border border-[var(--sep)] bg-[var(--surface)] px-3 text-sm font-bold text-[var(--label)] focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 [color-scheme:light] dark:[color-scheme:dark]">
                      <option value="">{t('انتخاب نوع مصرف', 'Select dosage form')}</option>
                      {DOSE_UNITS.map(unit => <option key={unit.id} value={unit.id}>{isFa ? unit.fa : unit.en}</option>)}
                    </select>
                  </div>

                  {doseUnit?.countable && <div className="border-t border-[var(--sep)] pt-2.5">
                    <label htmlFor="medication-dose-amount" className="mb-1 block text-xs font-bold">
                      {t('تعداد یا مقدار در هر نوبت', 'Amount per dose')}
                    </label>
                    <div className="flex items-center gap-1.5">
                      <button type="button" aria-label={t('کاهش مقدار', 'Decrease amount')}
                        onClick={() => stepDoseAmount(-1)}
                        className="grid size-11 shrink-0 place-items-center rounded-xl border border-[var(--sep)] bg-[var(--surface)] p-2 text-base font-bold leading-none text-[var(--label)] hover:bg-[var(--surface-2)]">
                        −
                      </button>
                      <input id="medication-dose-amount" type="number" inputMode="decimal" dir="ltr" min="0.25" max="10000" step="any"
                        aria-invalid={!validDose}
                        value={form.dose?.amount ?? ''}
                        onChange={event => {
                          const raw = event.target.value
                          setForm(current => ({
                            ...current,
                            dose: current.dose ? { ...current.dose, amount: raw === '' ? '' : Number(raw) } : null,
                          }))
                        }}
                        className="min-h-11 min-w-0 flex-1 rounded-lg border border-[var(--sep)] bg-[var(--surface)] px-3 text-center text-base font-bold tabular-nums focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
                      <button type="button" aria-label={t('افزایش مقدار', 'Increase amount')}
                        onClick={() => stepDoseAmount(1)}
                        className="grid size-11 shrink-0 place-items-center rounded-xl border border-[var(--sep)] bg-[var(--surface)] p-2 text-base font-bold leading-none text-[var(--label)] hover:bg-[var(--surface-2)]">
                        +
                      </button>
                      <span className="shrink-0 px-1 text-xs font-bold text-[var(--label-2)]">
                        {isFa ? doseUnit.fa : doseUnit.enPlural}
                      </span>
                    </div>
                    {doseUnit.presets.length > 0 && <details className="mt-2 text-xs text-[var(--label-2)]">
                      <summary className="w-fit cursor-pointer py-1 font-bold text-blue-700 dark:text-blue-300">{t('مقدارهای آماده', 'Quick amounts')}</summary>
                      <div className="mt-1 flex flex-wrap gap-1.5">
                      {doseUnit.presets.map(preset => {
                        const activePreset = Number(form.dose?.amount) === preset
                        return (
                          <button key={preset} type="button" aria-pressed={activePreset}
                            onClick={() => setForm(current => ({ ...current, dose: { unit: doseUnit.id, amount: preset } }))}
                            className={'min-h-9 rounded-lg border px-2.5 text-xs font-bold tabular-nums transition-colors ' +
                              (activePreset
                                ? 'border-blue-500 bg-blue-500/10 text-blue-700 dark:text-blue-300'
                                : 'border-[var(--sep)] bg-[var(--surface)] text-[var(--label-2)] hover:bg-[var(--surface-2)]')}>
                            <bdi>{formatDoseAmount(preset, isFa)}</bdi>
                          </button>
                        )
                      })}
                      </div>
                    </details>}
                  </div>}

                  {doseUnit && !doseUnit.countable && <p className="m-0 rounded-lg bg-[var(--surface)] px-2.5 py-2 text-[11px] leading-relaxed text-[var(--label-2)]">
                    {t('مصرف موضعی (پماد، کرم یا ژل مالشی) — نیازی به وارد کردن تعداد نیست.', 'Topical application (ointment, cream, or gel) — no numeric count needed.')}
                  </p>}

                  {showNutrientFields && <div className="space-y-2 border-t border-[var(--sep)] pt-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold">{t('ارزش تغذیه‌ای هر واحد', 'Nutrient value per unit')}</span>
                      {doseNutrientSummary && <span className="rounded-md bg-blue-500/10 px-2 py-0.5 text-[11px] font-bold text-blue-700 dark:text-blue-300">
                        <bdi>{doseNutrientSummary}</bdi>
                      </span>}
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {(detectedNutrients?.isWhey || form.nutrients?.proteinPerUnit > 0) && (
                        <label className="block text-[11px] font-bold text-[var(--label-2)]">
                          {t(`پروتئین در هر ${formInventoryUnit} (گرم)`, `Protein per ${formInventoryUnit} (g)`)}
                          <input
                            type="number" inputMode="decimal" dir="ltr" min="0" max="500" step="0.5"
                            aria-label={t('پروتئین در هر واحد', 'Protein per unit')}
                            value={form.nutrients?.proteinPerUnit ?? detectedNutrients?.proteinPerUnit ?? ''}
                            onChange={event => {
                              const raw = event.target.value
                              setForm(current => ({
                                ...current,
                                nutrients: {
                                  ...(current.nutrients || {
                                    proteinPerUnit: detectedNutrients?.proteinPerUnit || 0,
                                    creatinePerUnit: detectedNutrients?.creatinePerUnit || 0,
                                  }),
                                  proteinPerUnit: raw === '' ? '' : Number(raw),
                                },
                              }))
                            }}
                            className="mt-1 min-h-10 w-full rounded-lg border border-[var(--sep)] bg-[var(--surface)] px-2.5 text-center text-sm font-bold text-[var(--label)] tabular-nums focus:border-blue-500 focus:outline-none"
                          />
                        </label>
                      )}
                      {(detectedNutrients?.isCreatine || detectedNutrients?.isWhey || form.nutrients?.creatinePerUnit > 0) && (
                        <label className="block text-[11px] font-bold text-[var(--label-2)]">
                          {t(`کراتین در هر ${formInventoryUnit} (گرم)`, `Creatine per ${formInventoryUnit} (g)`)}
                          <input
                            type="number" inputMode="decimal" dir="ltr" min="0" max="500" step="0.5"
                            placeholder="0"
                            aria-label={t('کراتین در هر واحد', 'Creatine per unit')}
                            value={form.nutrients?.creatinePerUnit ?? (detectedNutrients?.creatinePerUnit || '')}
                            onChange={event => {
                              const raw = event.target.value
                              setForm(current => ({
                                ...current,
                                nutrients: {
                                  ...(current.nutrients || {
                                    proteinPerUnit: detectedNutrients?.proteinPerUnit || 0,
                                    creatinePerUnit: detectedNutrients?.creatinePerUnit || 0,
                                  }),
                                  creatinePerUnit: raw === '' ? '' : Number(raw),
                                },
                              }))
                            }}
                            className="mt-1 min-h-10 w-full rounded-lg border border-[var(--sep)] bg-[var(--surface)] px-2.5 text-center text-sm font-bold text-[var(--label)] tabular-nums focus:border-blue-500 focus:outline-none"
                          />
                        </label>
                      )}
                    </div>
                    {resolvedFormNutrients && <p className="m-0 text-[11px] leading-relaxed text-[var(--label-2)]">
                      {t(
                        `با هر بار تیک زدن در ثبت روزانه، ${doseNutrientSummary} خودکار به سهمیهٔ روزانه اضافه می‌شود.`,
                        `Checking this off in your daily log automatically adds ${doseNutrientSummary} to your daily intake.`,
                      )}
                    </p>}
                  </div>}

                  <div className="space-y-2 border-t border-[var(--sep)] pt-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <label htmlFor="medication-inventory-total" className="text-xs font-bold">
                        {t('موجودی قوطی / بسته (اختیاری)', 'Container inventory (optional)')}
                      </label>
                      {form.inventory && <button type="button"
                        className="min-h-8 px-1.5 text-[11px] font-bold text-blue-700 dark:text-blue-300"
                        onClick={() => setForm(current => ({ ...current, inventory: null }))}>
                        {t('حذف موجودی', 'Clear')}
                      </button>}
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        id="medication-inventory-total"
                        type="number" inputMode="decimal" dir="ltr" min="1" max="10000" step="any"
                        placeholder={t('مثلاً ۶۰', 'e.g. 60')}
                        aria-invalid={!validInventory}
                        value={form.inventory?.total ?? ''}
                        onChange={event => {
                          const raw = event.target.value
                          if (raw === '') {
                            setForm(current => ({ ...current, inventory: null }))
                            return
                          }
                          const nextTotal = Number(raw)
                          setForm(current => ({
                            ...current,
                            inventory: {
                              total: nextTotal,
                              remaining: current.id && current.inventory?.remaining != null
                                ? Math.min(nextTotal, current.inventory.remaining)
                                : nextTotal,
                            },
                          }))
                        }}
                        className="min-h-10 min-w-0 flex-1 rounded-lg border border-[var(--sep)] bg-[var(--surface)] px-3 text-center text-sm font-bold tabular-nums focus:border-blue-500 focus:outline-none"
                      />
                      <span className="shrink-0 text-xs font-bold text-[var(--label-2)]">{formInventoryUnit}</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {inventoryPresets.map(count => {
                        const activeCount = Number(form.inventory?.total) === count
                        return (
                          <button key={count} type="button" aria-pressed={activeCount}
                            onClick={() => setForm(current => ({
                              ...current,
                              inventory: {
                                total: count,
                                remaining: current.id && current.inventory?.remaining != null
                                  ? Math.min(count, current.inventory.remaining)
                                  : count,
                              },
                            }))}
                            className={'min-h-8 rounded-lg border px-2.5 text-xs font-bold tabular-nums transition-colors ' +
                              (activeCount
                                ? 'border-blue-500 bg-blue-500/10 text-blue-700 dark:text-blue-300'
                                : 'border-[var(--sep)] bg-[var(--surface)] text-[var(--label-2)] hover:bg-[var(--surface-2)]')}>
                            <bdi>{formatDoseAmount(count, isFa)}</bdi>
                          </button>
                        )
                      })}
                    </div>
                    {form.id && form.inventory && (
                      <div className="flex items-center gap-2">
                        <label htmlFor="medication-inventory-remaining" className="text-[11px] font-bold text-[var(--label-2)]">
                          {t('موجودی فعلی', 'Remaining')}
                        </label>
                        <input
                          id="medication-inventory-remaining"
                          type="number" inputMode="decimal" dir="ltr" min="0" max={form.inventory.total || 10000} step="any"
                          value={form.inventory.remaining ?? ''}
                          onChange={event => {
                            const raw = event.target.value
                            setForm(current => ({
                              ...current,
                              inventory: current.inventory ? { ...current.inventory, remaining: raw === '' ? '' : Number(raw) } : null,
                            }))
                          }}
                          className="min-h-9 w-24 rounded-lg border border-[var(--sep)] bg-[var(--surface)] px-2 text-center text-xs font-bold tabular-nums"
                        />
                        <button type="button"
                          onClick={() => setForm(current => ({
                            ...current,
                            inventory: current.inventory ? { ...current.inventory, remaining: current.inventory.total } : null,
                          }))}
                          className="min-h-9 rounded-lg bg-blue-500/10 px-2.5 text-[11px] font-bold text-blue-700 hover:bg-blue-500/15 dark:text-blue-300">
                          {t('شارژ مجدد', 'Refill')}
                        </button>
                      </div>
                    )}
                    {formInventoryPreview && <p className="m-0 text-[11px] leading-relaxed text-[var(--label-2)]">
                      {t(
                        `با هر بار ثبت روزانه ${formatDoseAmount(doseStepSize(form.dose), isFa)} ${formInventoryUnit} کسر می‌شود · حدود ${toPersianDigits(formInventoryPreview.daysRemaining)} روز دوام دارد (هشدار در ۲۰٪).`,
                        `Deducts ${formatDoseAmount(doseStepSize(form.dose), false)} ${formInventoryUnit} per log · lasts ~${formInventoryPreview.daysRemaining} days (alerts at 20%).`,
                      )}
                    </p>}
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-[var(--sep)] bg-[var(--surface-2)]">
                <button type="button" aria-expanded={showReminder} aria-controls="medication-reminder-fields"
                  onClick={() => setShowReminder(value => !value)}
                  className="flex min-h-11 w-full items-center gap-2 px-3 text-start text-xs font-bold">
                  <Icon name="bell" size={15} className="shrink-0 text-blue-700 dark:text-blue-300" />
                  <span className="flex-1">{t('تنظیم یادآوری', 'Set a reminder')}</span>
                  <span className="text-[var(--label-2)]">{form.time
                    ? <><bdi>{timeLabel(form.time)}</bdi> · {dayText(form)}</>
                    : t('اختیاری', 'Optional')}</span>
                  <Icon name="chevronDown" size={14} className={showReminder ? 'rotate-180' : ''} />
                </button>
                <div id="medication-reminder-fields" hidden={!showReminder} className="space-y-2.5 border-t border-[var(--sep)] px-3 pb-3 pt-2.5">
                  <div>
                    <span className="mb-1 block text-xs font-bold">
                      {t('ساعت یادآوری', 'Reminder time')}
                    </span>
                    <div className="flex items-center gap-2">
                      <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-blue-500/10 text-blue-700 dark:text-blue-300">
                        <Icon name="clock" size={17} />
                      </span>
                      <input id="medication-reminder-time" type="text" dir="ltr" readOnly aria-haspopup="dialog"
                        placeholder={timeLabel('00:00')}
                        aria-label={t('ساعت یادآور', 'Reminder time')}
                        value={timeLabel(form.time)}
                        onClick={openReminderTime}
                        onKeyDown={event => {
                          if (!['Enter', ' ', 'ArrowDown'].includes(event.key)) return
                          event.preventDefault()
                          openReminderTime()
                        }}
                        aria-invalid={!validReminderTime(form.time)}
                        className="min-h-11 min-w-0 flex-1 cursor-pointer rounded-lg border border-[var(--sep)] bg-[var(--surface)] px-3 text-center text-base font-bold tabular-nums focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
                      {form.time && <button type="button"
                        className="min-h-11 shrink-0 px-2 text-xs font-bold text-blue-700 dark:text-blue-300"
                        onClick={() => setForm(current => ({ ...current, time: '', push: false }))}>
                        {t('حذف', 'Clear')}
                      </button>}
                    </div>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {timePresets.map(preset => (
                        <button key={preset} type="button" onClick={() => setForm(current => ({ ...current, time: preset }))}
                          aria-pressed={form.time === preset}
                          className={'min-h-9 rounded-lg border px-2.5 text-xs font-bold tabular-nums transition-colors ' +
                            (form.time === preset
                              ? 'border-blue-500 bg-blue-500/10 text-blue-700 dark:text-blue-300'
                              : 'border-[var(--sep)] bg-[var(--surface)] text-[var(--label-2)] hover:bg-[var(--surface-2)]')}>
                          <bdi>{timeLabel(preset)}</bdi>
                        </button>
                      ))}
                    </div>
                  </div>

                  {form.time && <div className="border-t border-[var(--sep)] pt-2.5">
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <span className="text-xs font-bold">{t('روزهای یادآوری', 'Reminder days')}</span>
                      <button type="button" onClick={() => setForm(current => ({ ...current, days: [...ALL_DAYS] }))}
                        className={'min-h-9 rounded-lg px-2 text-[11px] font-bold ' +
                          (everyDay ? 'bg-blue-500/10 text-blue-700 dark:text-blue-300' : 'text-[var(--label-2)] hover:bg-[var(--surface)]')}>
                        {t('هر روز', 'Every day')}
                      </button>
                    </div>
                    <div role="group" aria-label={t('روزهای یادآوری', 'Reminder days')} className="grid grid-cols-7 gap-1">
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
                      {t('یادآوری در ', 'Reminder on ')}<bdi>{dayText(form)}</bdi>{t(' تکرار می‌شود.', '.')}
                    </p>}
                  </div>}

                  {form.time && form.tz !== localTZ() && <p className="m-0 text-xs text-[var(--label-2)]"><bdi>{form.tz}</bdi></p>}
                  {form.time && canManage && <label className="flex min-h-10 items-center gap-2 text-xs">
                    <input type="checkbox" className="size-4 accent-blue-600" checked={form.push}
                      onChange={event => setForm({ ...form, push: event.target.checked })} />
                    {t('ارسال اعلان در ساعت یادآوری', 'Send a push notification at the scheduled time')}
                  </label>}
                  {form.id && form.time && <label className="flex min-h-10 items-center gap-2 text-xs">
                    <input type="checkbox" className="size-4 accent-blue-600" checked={form.active}
                      onChange={event => setForm({ ...form, active: event.target.checked })} />
                    {t('یادآوری فعال', 'Reminder enabled')}
                  </label>}
                  {canManage && form.push && <MedicationPushSetup account={account} preferences={preferences} isFa={isFa} />}
                  {canUseLocally && <p className="m-0 rounded-lg bg-[var(--surface)] px-2 py-1.5 text-[11px] leading-relaxed text-[var(--label-2)]">
                    {t('یادآوری داخل برنامه کار می‌کند. برای اعلان پوش، وارد حساب شوید.', 'In-app reminders work without an account. Sign in for push notifications.')}
                  </p>}
                </div>
              </div>

              <div className="flex gap-2">
                <button ref={saveButton} type="submit" className="min-h-11 flex-1 rounded-xl bg-blue-600 px-3 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-50"
                  disabled={!hasName(form.name) || !validReminderTime(form.time) || !validDose || !validInventory}>
                  {busy ? t('در حال ذخیره…', 'Saving…') : form.id ? t('ذخیره تغییرات', 'Save changes') : t('افزودن به روتین', 'Add to routine')}
                </button>
                {form.id && <button type="button" className="btn min-h-11" onClick={() => { resetForm(); setMessage(null) }}>
                  {t('انصراف', 'Cancel')}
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
              {message.type === 'interaction' && <p className="m-0 mt-2 leading-relaxed">
                {t('تغییر روتین ذخیره نشد. برای بررسی این ترکیب با پزشک یا داروساز مشورت کنید.', 'The routine change wasn’t saved. Ask your clinician or pharmacist to review this combination.')}
              </p>}
              {message.coverage === 'partial' && <p className="m-0 mt-1">{t('پوشش دیتاست برای این روتین کامل نیست.', 'The dataset does not fully cover this routine.')}</p>}
              {message.coverage === 'unavailable' && <p className="m-0 mt-1">{t('دیتاست تداخل روی این سرور نصب نشده است.', 'No interaction dataset is installed on this server.')}</p>}
            </div>}
          </form>

          <div className="mt-4 border-t border-[var(--sep)] pt-3">
            <h3 className="m-0 mb-2 text-xs font-bold">{t('داروها و مکمل‌های روتین', 'Medications and supplements in your routine')}</h3>
            {loadError && <div className="flex flex-wrap items-center justify-between gap-1 rounded-xl bg-[var(--surface-2)] px-2.5 py-1">
              <p role="status" className="m-0 text-xs leading-relaxed text-[var(--label-2)]">{errors[loadError]}</p>
              <button type="button" disabled={busy} className="min-h-11 px-1 text-xs font-bold text-blue-700 dark:text-blue-300" onClick={reload}>
                {t('تلاش دوباره', 'Retry')}
              </button>
            </div>}
            {!loadError && !shownItems && <p role="status" className="m-0 text-xs text-[var(--label-2)]">{t('در حال دریافت فهرست…', 'Loading your routine…')}</p>}
            {shownItems?.length === 0 && <p className="m-0 rounded-xl border border-dashed border-[var(--sep)] px-3 py-3 text-xs text-[var(--label-2)]">
              {t('روتین خالی است. اولین دارو یا مکمل را از فرم بالا اضافه کنید.', 'Your routine is empty. Add your first medication or supplement above.')}
            </p>}
            {canManage && interactionAlerts.length > 0 && (
              <div role="status" className="mb-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-2.5 py-2 text-xs leading-relaxed">
                <p className="m-0 font-bold">{t('تداخل در روتین ثبت‌شده', 'Interaction in the saved routine')}</p>
                <ul className="m-0 mt-1 list-disc ps-4">
                  {interactionAlerts.map(({ name, withMedication, medication, interactingDrug, severity }) => (
                    <li key={JSON.stringify([name, withMedication, medication, interactingDrug])}>
                      <bdi>{name}</bdi>
                      {name !== withMedication && <> · <bdi>{withMedication}</bdi></>}
                      {' · '}{severityLabels[severity] || severity}
                    </li>
                  ))}
                </ul>
                <p className="m-0 mt-1">{t('برای بررسی با پزشک یا داروساز مشورت کنید.', 'Ask a clinician or pharmacist to review it.')}</p>
              </div>
            )}
            {shownItems?.length > 0 && <ul aria-label={t('اقلام روتین', 'Routine items')} className="m-0 list-none divide-y divide-[var(--sep)] overflow-hidden rounded-xl border border-[var(--sep)] p-0">
              {[...shownItems].sort((a, b) => (a.time || '99').localeCompare(b.time || '99')).map(row => {
                const editing = row.id === form.id
                const isSupplement = row.kind === 'supplement'
                const rowDose = formatDose(row.dose, isFa)
                const rowNutrients = formatDoseNutrients(row, isFa)
                const rowInvStatus = inventoryStatus(row)
                const rowInvWarning = formatInventoryWarning(row, isFa)
                const rowInvSummary = formatInventorySummary(row, isFa)
                const editLabel = t('ویرایش', 'Edit') + ' ' + row.name
                const deleteLabel = t('حذف', 'Delete') + ' ' + row.name
                const noReminderLabel = t('بدون زمان یادآوری', 'No reminder time')
                return (
                  <li key={row.id} className={'grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1 px-2.5 py-2 ' +
                    (editing ? 'bg-blue-500/10 shadow-[inset_0_0_0_1px] shadow-blue-500/30' : 'bg-[var(--surface-2)]')}>
                    <span className="grid size-9 place-items-center rounded-lg bg-blue-500/10 text-blue-700 dark:text-blue-300">
                      <Icon name={isSupplement ? 'supplementBottle' : 'pill'} size={18} />
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-start gap-1">
                        <strong className="min-w-0 break-words text-sm leading-snug"><bdi>{row.name}</bdi></strong>
                        {!row.time && <span title={noReminderLabel} className="mt-0.5 shrink-0 text-[var(--label-2)]">
                          <Icon name="bellOff" size={14} />
                          <span className="sr-only">{noReminderLabel}</span>
                        </span>}
                      </div>
                      <span className="block text-xs leading-snug text-[var(--label-2)]">
                        {isSupplement ? t('مکمل', 'Supplement') : t('دارو', 'Medication')}
                        {rowDose && <>{' · '}<bdi>{rowDose}</bdi></>}
                        {rowNutrients && <>{' · '}<bdi>{rowNutrients}</bdi></>}
                        {rowInvSummary && !rowInvStatus?.isLow && <>{' · '}<bdi>{rowInvSummary}</bdi></>}
                        {editing && <span className="text-blue-700 dark:text-blue-300">{' · '}{t('در حال ویرایش', 'Editing')}</span>}
                      </span>
                      {rowInvWarning && <div className="mt-1 flex flex-wrap items-center gap-1.5">
                        <span className={'inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-bold ' + (rowInvStatus?.isEmpty
                          ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                          : 'bg-amber-500/15 text-amber-800 dark:text-amber-300')}>
                          <Icon name="warning" size={12} className="shrink-0" aria-hidden="true" />
                          <bdi>{rowInvWarning}</bdi>
                        </span>
                        <button type="button" disabled={busy} onClick={() => refillRow(row)}
                          className="rounded-md bg-blue-500/10 px-2 py-0.5 text-[11px] font-bold text-blue-700 hover:bg-blue-500/15 dark:text-blue-300">
                          {t('شارژ مجدد', 'Refill')}
                        </button>
                      </div>}
                    </div>
                    <div className="flex items-center">
                      <button type="button" className={routineActionClass + ' hover:bg-blue-500/10 hover:text-blue-700 dark:hover:text-blue-300'}
                        aria-label={editLabel} title={editLabel} disabled={busy} onClick={() => edit(row)}>
                        <Icon name="pencil" size={18} aria-hidden="true" />
                      </button>
                      <button type="button" className={routineActionClass + ' hover:bg-rose-500/10 hover:text-rose-700 dark:hover:text-rose-300'}
                        aria-label={deleteLabel} title={deleteLabel} disabled={busy} onClick={() => remove(row)}>
                        <Icon name="trash" size={18} aria-hidden="true" />
                      </button>
                    </div>
                    {row.time && <p className="col-span-full m-0 flex items-start gap-1 break-words text-xs leading-relaxed text-[var(--label-2)]">
                      <Icon name="clock" size={14} className="mt-0.5 shrink-0" />
                      <span className="min-w-0">
                        <bdi className="font-semibold tabular-nums">{timeLabel(row.time)}</bdi>
                        {' · '}{dayText(row)}
                        {row.tz !== localTZ() && <> · <bdi>{row.tz}</bdi></>}
                        {' · '}{!row.active ? t('یادآوری متوقف', 'Reminder paused') : canManage
                          ? (row.push ? t('با اعلان', 'Push on') : t('بدون اعلان', 'Push off'))
                          : t('یادآوری داخلی', 'In-app reminder')}
                      </span>
                    </p>}
                  </li>
                )
              })}
            </ul>}
            {canManage && shownItems?.some(row => row.active && row.push) && !form.push && <div className="mt-2">
              <MedicationPushSetup account={account} preferences={preferences} isFa={isFa} />
            </div>}
          </div>
        </> : <>
          {searchField}
          <p className="m-0 mt-3 rounded-xl bg-[var(--surface-2)] px-3 py-2 text-xs text-[var(--label-2)]">
            {t('برای دیدن روتین و ثبت دارو، به حساب خودتان برگردید.', 'Return to your own account to view and log medications.')}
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
