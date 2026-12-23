import { t } from '@shared/lib/i18n/i18n.js'
import { useEffect, useRef, useState } from 'react'
import { api } from '@shared/api/api.js'
import { effectiveWeekStart, getWeekdayLabels, weekOrder } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { timeSheet } from '@shared/ui/pickers/TimePicker24Wheel.jsx'
import { useStore } from '@store/core/useStore.js'
import { normalizeTimes, reminderDays, reminderTimes } from '@domains/nutrition/lib/medication/schedule.js'
import { cleanDose, formatDose, getDoseUnit } from '@domains/nutrition/lib/medication/dose.js'
import {
  cleanInventory,
  cleanNutrients,
  detectSupplementNutrients,
  formatDoseNutrients,
  inventoryStatus,
  inventoryUnitLabel,
  resolveDoseNutrients,
} from '@domains/nutrition/lib/medication/inventory.js'
import { deleteLocalReminder, localReminders, saveLocalReminder } from '@domains/nutrition/lib/medication/local-routine.js'
import { syncMedicationLocalNotifications } from '@app/lib/mobile.js'
import { checkOfflineMedicationSafety } from '@domains/nutrition/lib/medication/offline-pack.js'
import { endpoint, newReminder, hasName, validReminderTime, responseItems, routineError } from './medication-section-helpers.js'

export function useMedicationRoutine({ account, isFa, jump, isGhost, weekStart, initialKind }) {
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
  const timeLabel = time => (isFa ? toPersianDigits(time) : time)
  const formTimes = reminderTimes(form)

  const openReminderTime = () => timeSheet({
    title: t('Reminder time'),
    value: form.time || '00:00',
    isFa,
    onDone: time => setForm(current => {
      const nextTimes = normalizeTimes([...(current.times || (current.time ? [current.time] : [])), time])
      return { ...current, time: nextTimes[0] || time, times: nextTimes }
    }),
  })
  const addIntervalPreset = times => setForm(current => {
    const nextTimes = normalizeTimes(times)
    return { ...current, time: nextTimes[0] || '', times: nextTimes }
  })
  const removeFormTime = slot => setForm(current => {
    const nextTimes = reminderTimes(current).filter(x => x !== slot)
    return { ...current, time: nextTimes[0] || '', times: nextTimes, ...(nextTimes.length ? {} : { push: false }) }
  })
  const dayText = row => {
    const selected = reminderDays(row)
    if (selected.length === 7) return t('Every day')
    return dayOrder.filter(day => selected.includes(day))
      .map(day => getWeekdayLabels(day, lang).short)
      .join(t(', '))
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
    session: t('Sign in again to manage your routine.'),
    access: t('You can only change the routine in your own account.'),
    denied: t('The server denied the medication routine request.'),
    invalid: t('Check the medication name and reminder time.'),
    unavailable: t('The routine service is unavailable on this server.'),
    connection: t('Could not reach the routine service. Try again.'),
    duplicate: t('This medication is already saved with the same time and days.'),
    limit: t('The routine is full. Remove one medication first.'),
    missing: t('This medication was removed. Check the refreshed list.'),
    interaction: t('Drug interaction detected'),
    allergy: tr('هشدار حساسیت دارویی! این دارو با سوابق حساسیت ثبت‌شده شما مغایرت دارد.', 'Drug allergy conflict detected against your health profile.'),
    interactionUnavailable: t('Interaction checking was unavailable. The change was not saved.'),
  }
  const severityLabels = { major: t('Major'), moderate: t('Moderate'), minor: t('Minor') }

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
      listVersion.current += 1
      setItems(next)
      syncMedicationLocalNotifications(next)
      setInteractionAlerts(result.interactionAlerts || [])
      setLoadError(null)
      if (removedId) reload()
      if (!removedId || form.id === removedId) resetForm()
      setMessage({
        text: removedId ? t('Medication removed from routine.') : t('Medication routine saved.'),
        coverage: result.interactionCoverage,
      })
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
    setMessage({ text: form.id ? t('Changes saved on this device.') : t('Medication saved on this device.') })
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
    setMessage({ text: t('Inventory refilled.') })
  }

  function remove(row) {
    if (canManage) { mutate({ method: 'DELETE' }, row.id); return }
    setLocalItems(deleteLocalReminder(row.id))
    if (form.id === row.id) resetForm()
    setMessage({ text: t('Medication removed from routine.') })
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
      const next = Math.max(0.5, Math.round((start + delta * step) * 100) / 100)
      return { ...current, dose: { ...current.dose, amount: Math.min(10000, next) } }
    })
  }

  function toggleDay(day) {
    setForm(current => {
      const selected = reminderDays(current)
      const next = selected.includes(day) ? selected.filter(value => value !== day) : [...selected, day].sort((a, b) => a - b)
      return { ...current, days: next.length ? next : selected }
    })
  }

  return {
    form, setForm, suggestions, setSuggestions, showDose, setShowDose, showReminder, setShowReminder,
    interactionAlerts, busy, loadError, message, setMessage, nameInput, saveButton, top,
    tr, lang, canManage, canUseLocally, editable, shownItems, dayOrder, days, everyDay,
    doseUnit, validDose, validInventory, detectedNutrients, showNutrientFields, resolvedFormNutrients,
    doseSummary, doseNutrientSummary, formInventoryUnit, formInventoryPreview, timeLabel, formTimes,
    openReminderTime, addIntervalPreset, removeFormTime, dayText, errors, severityLabels,
    reload, resetForm, edit, save, refillRow, remove, selectDoseUnit, stepDoseAmount, toggleDay,
  }
}
