/**
 * Account-free medication routine.
 *
 * A guest (no signed-in account) keeps the routine and the daily intake on this device
 * only — the server stores routines per account because its push scheduler needs one.
 * This module is the guest's store: synchronous, tolerant of a blocked/full localStorage
 * and of rows written by an older build.
 */
import { normalizeTimes, validDays } from './schedule.js'
import { cleanDose } from './dose.js'
import { adjustInventory, cleanInventory, cleanNutrients } from './inventory.js'

const ROUTINE_KEY = 'opengym_medication_routine_v1'
const INTAKE_KEY = 'opengym_medication_intake_v1'

const storage = () => {
  try { return typeof localStorage === 'undefined' ? null : localStorage } catch { return null }
}

function readJson(key, fallback) {
  const store = storage()
  if (!store) return fallback
  try {
    const value = JSON.parse(store.getItem(key) || 'null')
    return value ?? fallback
  } catch { return fallback }
}

function writeJson(key, value) {
  const store = storage()
  if (!store) return
  try { store.setItem(key, JSON.stringify(value)) } catch { /* blocked or full: the caller still has the in-memory copy */ }
}

function newId() {
  try {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) return 'local-' + crypto.randomUUID()
  } catch { /* older webviews */ }
  return 'local-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
}

const cleanRow = row => {
  if (!row || typeof row.id !== 'string' || typeof row.name !== 'string') return null
  const dose = cleanDose(row.dose)
  const inventory = cleanInventory(row.inventory)
  const nutrients = cleanNutrients(row.nutrients)
  const times = normalizeTimes(row.times, row.time)
  return {
    id: row.id,
    name: row.name,
    ...(row.kind === 'supplement' ? { kind: 'supplement' } : {}),
    ...(dose ? { dose } : {}),
    ...(inventory ? { inventory } : {}),
    ...(nutrients ? { nutrients } : {}),
    ...(row.course ? { course: row.course } : {}),
    time: times[0] || null,
    ...(times.length > 0 ? { times } : {}),
    days: validDays(row.days),
    tz: typeof row.tz === 'string' ? row.tz : 'UTC',
    active: row.active !== false,
    push: false,
    fa: row.fa !== false,
    local: true,
  }
}

/** Every local reminder, newest last. */
export function localReminders() {
  const rows = readJson(ROUTINE_KEY, [])
  return Array.isArray(rows) ? rows.map(cleanRow).filter(Boolean) : []
}

/** Create or update a local reminder; returns the refreshed list. */
export function saveLocalReminder(form) {
  const list = localReminders()
  const previous = form.id ? list.find(row => row.id === form.id) : null
  const row = cleanRow({
    ...form,
    id: previous?.id || form.id || newId(),
    name: String(form.name || '').trim(),
    kind: form.kind ?? previous?.kind,
    dose: form.dose === undefined ? previous?.dose : form.dose,
    inventory: form.inventory === undefined ? previous?.inventory : form.inventory,
    nutrients: form.nutrients === undefined ? previous?.nutrients : form.nutrients,
    days: validDays(form.days),
    push: false,
  })
  if (!row) return list
  writeJson(ROUTINE_KEY, [...list.filter(item => item.id !== row.id), row])
  return localReminders()
}

/** Remove one local reminder; returns the refreshed list. */
export function deleteLocalReminder(id) {
  writeJson(ROUTINE_KEY, localReminders().filter(row => row.id !== id))
  return localReminders()
}

/** Intake rows logged for an ISO date. */
export function localIntake(date) {
  const all = readJson(INTAKE_KEY, {})
  return all && Array.isArray(all[date]) ? all[date] : []
}

/** Intake rows keyed by ISO date within an inclusive [from, to] range. */
export function localIntakeRange(from, to) {
  const all = readJson(INTAKE_KEY, {})
  const takenByDate = {}
  if (!all || typeof all !== 'object') return takenByDate
  for (const [iso, rows] of Object.entries(all)) {
    if (iso >= from && iso <= to && Array.isArray(rows) && rows.length) {
      takenByDate[iso] = rows
    }
  }
  return takenByDate
}

/**
 * Record or clear one intake row. The row is snapshotted (name and time at the moment it
 * was taken) so a later routine edit does not rewrite history, matching the server store.
 */
export function setLocalIntake(date, row, taken) {
  const all = readJson(INTAKE_KEY, {})
  const day = Array.isArray(all[date]) ? all[date] : []
  const existing = day.find(item => item.id === row.id)
  const wasLogged = Boolean(existing)
  const rest = day.filter(item => item.id !== row.id)
  const dose = cleanDose(row.dose)
  const nutrients = cleanNutrients(row.nutrients)
  const next = taken ? [...rest, { id: row.id, name: row.name, time: row.time || null,
    ...(row.kind === 'supplement' ? { kind: 'supplement' } : {}),
    ...(dose ? { dose } : {}),
    ...(nutrients ? { nutrients } : {}),
  }] : rest
  if (next.length) all[date] = next
  else delete all[date]
  writeJson(INTAKE_KEY, all)

  if (taken !== wasLogged) {
    const reminders = localReminders()
    let changed = false
    const updatedReminders = reminders.map(item => {
      if (item.id !== row.id || !item.inventory) return item
      const nextInv = adjustInventory(item.inventory, taken ? item.dose : (existing?.dose ?? item.dose), taken)
      if (!nextInv) return item
      changed = true
      return { ...item, inventory: nextInv }
    })
    if (changed) writeJson(ROUTINE_KEY, updatedReminders)
  }
  return next
}
