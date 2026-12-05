import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export const DOSE_UNITS = [
  { id: 'tablet', fa: 'قرص', en: 'tablet', enPlural: 'tablets', countable: true, presets: [0.5, 1, 2, 3] },
  { id: 'capsule', fa: 'کپسول', en: 'capsule', enPlural: 'capsules', countable: true, presets: [1, 2, 3, 4] },
  { id: 'sachet', fa: 'ساشه', en: 'sachet', enPlural: 'sachets', countable: true, presets: [0.5, 1, 2] },
  { id: 'scoop', fa: 'اسکوپ', en: 'scoop', enPlural: 'scoops', countable: true, presets: [0.5, 1, 2] },
  { id: 'ml', fa: 'میلی‌لیتر', en: 'ml', enPlural: 'ml', countable: true, presets: [2.5, 5, 10, 15] },
  { id: 'drop', fa: 'قطره', en: 'drop', enPlural: 'drops', countable: true, presets: [1, 2, 5, 10] },
  { id: 'puff', fa: 'پاف / اسپری', en: 'puff', enPlural: 'puffs', countable: true, presets: [1, 2, 3] },
  { id: 'injection', fa: 'تزریق / آمپول', en: 'injection', enPlural: 'injections', countable: true, presets: [1, 2] },
  { id: 'topical', fa: 'پماد / مالشی', en: 'topical', enPlural: 'topical', countable: false, presets: [] },
  { id: 'unit', fa: 'عدد', en: 'unit', enPlural: 'units', countable: true, presets: [0.5, 1, 2, 3] },
]

const UNIT_MAP = new Map(DOSE_UNITS.map(unit => [unit.id, unit]))

export const DEFAULT_DOSE = Object.freeze({ amount: 1, unit: 'tablet' })

export function getDoseUnit(unitId) {
  return UNIT_MAP.get(unitId) || null
}

export function cleanDose(dose) {
  if (!dose || typeof dose !== 'object') return null
  const unit = getDoseUnit(dose.unit)
  if (!unit) return null
  if (!unit.countable) return { unit: unit.id }
  const amount = Number(dose.amount)
  if (!Number.isFinite(amount) || amount <= 0 || amount > 10000) return null
  return { unit: unit.id, amount: Math.round(amount * 100) / 100 }
}

export function formatDoseAmount(amount, isFa) {
  const rounded = Math.round(amount * 100) / 100
  const text = String(rounded)
  return isFa ? toPersianDigits(text) : text
}

export function formatDose(dose, isFa) {
  const cleaned = cleanDose(dose)
  if (!cleaned) return ''
  const unit = getDoseUnit(cleaned.unit)
  if (!unit) return ''
  if (!unit.countable) return isFa ? unit.fa : unit.en
  const amountText = formatDoseAmount(cleaned.amount, isFa)
  const unitText = isFa ? unit.fa : (cleaned.amount === 1 ? unit.en : unit.enPlural)
  return `${amountText} ${unitText}`
}
