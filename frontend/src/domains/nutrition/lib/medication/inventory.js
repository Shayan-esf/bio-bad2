import { t } from '@shared/lib/i18n/i18n-core.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { cleanDose, formatDoseAmount, getDoseUnit } from './dose.js'
import { reminderDays } from './schedule.js'

export const LOW_INVENTORY_RATIO = 0.2

const round2 = value => Math.round(value * 100) / 100
const round1 = value => Math.round(value * 10) / 10

const normalizeName = value => String(value || '')
  .normalize('NFKC')
  .toLowerCase()
  .replace(/[يى]/g, 'ی')
  .replace(/ك/g, 'ک')
  .replace(/[\u200c\u200dـ]+/g, ' ')
  .trim()

const WHEY_PATTERN = /(?:^|[\s\-_/])(?:وی|پروتئین|پروتیین|پروتین|کازئین|کازین|ایزوله|گینر|whey|protein|casein|isolate|gainer)(?:$|[\s\-_/])/u
const ISOLATE_PATTERN = /(?:ایزوله|isolate)/u
const CREATINE_PATTERN = /(?:کراتین|creatine)/u

/**
 * Detects whether a supplement name refers to whey/protein and/or creatine,
 * returning default grams per single unit (e.g. 1 scoop).
 */
export function detectSupplementNutrients(name) {
  const normalized = normalizeName(name)
  if (!normalized) return null
  const isWhey = WHEY_PATTERN.test(normalized)
  const isCreatine = CREATINE_PATTERN.test(normalized)
  if (!isWhey && !isCreatine) return null
  return {
    isWhey,
    isCreatine,
    proteinPerUnit: isWhey ? (ISOLATE_PATTERN.test(normalized) ? 27 : 24) : 0,
    creatinePerUnit: isCreatine ? 5 : 0,
  }
}

export function cleanNutrients(nutrients) {
  if (!nutrients || typeof nutrients !== 'object') return null
  const proteinPerUnit = nutrients.proteinPerUnit === undefined || nutrients.proteinPerUnit === ''
    ? 0 : Number(nutrients.proteinPerUnit)
  const creatinePerUnit = nutrients.creatinePerUnit === undefined || nutrients.creatinePerUnit === ''
    ? 0 : Number(nutrients.creatinePerUnit)
  if (!Number.isFinite(proteinPerUnit) || proteinPerUnit < 0 || proteinPerUnit > 500) return null
  if (!Number.isFinite(creatinePerUnit) || creatinePerUnit < 0 || creatinePerUnit > 500) return null
  const p = round1(proteinPerUnit)
  const c = round1(creatinePerUnit)
  if (p <= 0 && c <= 0) return null
  return {
    ...(p > 0 ? { proteinPerUnit: p } : {}),
    ...(c > 0 ? { creatinePerUnit: c } : {}),
  }
}

export function doseStepSize(dose) {
  const cleaned = cleanDose(dose)
  if (!cleaned) return 1
  return Number.isFinite(cleaned.amount) && cleaned.amount > 0 ? cleaned.amount : 1
}

/**
 * Resolves total protein and creatine grams delivered by a single intake of `row`.
 */
export function resolveDoseNutrients(row) {
  if (!row) return null
  const explicit = cleanNutrients(row.nutrients)
  const detected = detectSupplementNutrients(row.name)
  const perUnitProtein = explicit?.proteinPerUnit ?? (detected?.proteinPerUnit || 0)
  const perUnitCreatine = explicit?.creatinePerUnit ?? (detected?.creatinePerUnit || 0)
  if (perUnitProtein <= 0 && perUnitCreatine <= 0) return null
  const multiplier = doseStepSize(row.dose)
  return {
    proteinGrams: round1(perUnitProtein * multiplier),
    creatineGrams: round1(perUnitCreatine * multiplier),
    proteinPerUnit: perUnitProtein,
    creatinePerUnit: perUnitCreatine,
  }
}

export function formatDoseNutrients(row, isFa) {
  const resolved = resolveDoseNutrients(row)
  if (!resolved) return ''
  const parts = []
  if (resolved.proteinGrams > 0) {
    const val = formatDoseAmount(resolved.proteinGrams, isFa)
    parts.push(isFa ? `${val} گرم پروتئین` : `${val}g protein`)
  }
  if (resolved.creatineGrams > 0) {
    const val = formatDoseAmount(resolved.creatineGrams, isFa)
    parts.push(isFa ? `${val} گرم کراتین` : `${val}g creatine`)
  }
  return parts.join(' · ')
}

export function cleanInventory(inventory) {
  if (!inventory || typeof inventory !== 'object') return null
  const total = Number(inventory.total)
  if (!Number.isFinite(total) || total <= 0 || total > 10000) return null
  const rawRemaining = inventory.remaining === undefined || inventory.remaining === '' || inventory.remaining === null
    ? total : Number(inventory.remaining)
  if (!Number.isFinite(rawRemaining) || rawRemaining < 0 || rawRemaining > 10000) return null
  const cleanTotal = round2(total)
  const cleanRemaining = Math.min(cleanTotal, round2(rawRemaining))
  return { total: cleanTotal, remaining: cleanRemaining }
}

export function adjustInventory(inventory, dose, taken) {
  const cleaned = cleanInventory(inventory)
  if (!cleaned) return null
  const step = doseStepSize(dose)
  const remaining = taken
    ? Math.max(0, round2(cleaned.remaining - step))
    : Math.min(cleaned.total, round2(cleaned.remaining + step))
  return { total: cleaned.total, remaining }
}

export function inventoryUnitLabel(dose, isFa, count = 2) {
  const cleaned = cleanDose(dose)
  const unit = cleaned ? getDoseUnit(cleaned.unit) : null
  if (unit?.countable) {
    return isFa ? unit.fa : (count === 1 ? unit.en : unit.enPlural)
  }
  return isFa ? 'سروینگ' : (count === 1 ? 'serving' : 'servings')
}

export function inventoryStatus(row) {
  const inv = cleanInventory(row?.inventory)
  if (!inv) return null
  const step = doseStepSize(row?.dose)
  const daysPerWeek = reminderDays(row).length
  const ratio = inv.total > 0 ? inv.remaining / inv.total : 0
  const percent = Math.round(ratio * 100)
  const dosesLeft = step > 0 ? inv.remaining / step : 0
  const daysRemaining = dosesLeft <= 0 ? 0 : Math.max(1, Math.ceil(dosesLeft * (7 / daysPerWeek)))
  return {
    total: inv.total,
    remaining: inv.remaining,
    percent,
    isLow: ratio <= LOW_INVENTORY_RATIO,
    isEmpty: inv.remaining <= 0,
    dosesLeft: Math.floor(dosesLeft),
    daysRemaining,
  }
}

export function formatInventoryWarning(row, isFa) {
  const status = inventoryStatus(row)
  if (!status || !status.isLow) return ''
  if (status.isEmpty) return t("Out of stock")
  const rem = formatDoseAmount(status.remaining, isFa)
  const unit = inventoryUnitLabel(row.dose, isFa, status.remaining)
  const days = isFa ? toPersianDigits(status.daysRemaining) : String(status.daysRemaining)
  if (isFa) {
    const dayPhrase = status.daysRemaining === 1 ? 'فردا تمام می‌شود' : `${days} روز دیگر تمام می‌شود`
    return `موجودی ${rem} ${unit} مانده · ${dayPhrase}`
  }
  const dayPhrase = status.daysRemaining === 1 ? 'runs out tomorrow' : `${days} days left`
  return `${rem} ${unit} left · ${dayPhrase}`
}

export function formatInventorySummary(row, isFa) {
  const status = inventoryStatus(row)
  if (!status) return ''
  const rem = formatDoseAmount(status.remaining, isFa)
  const tot = formatDoseAmount(status.total, isFa)
  const unit = inventoryUnitLabel(row.dose, isFa, status.total)
  return isFa ? `موجودی ${rem} از ${tot} ${unit}` : `${rem} / ${tot} ${unit} left`
}
