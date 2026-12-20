// The body-measurement catalogue and the sanity check every entry goes through. The screen that
// edits these lives in views/progress; the numbers and their limits are domain knowledge.
import { t } from '@shared/lib/i18n/i18n-core.js'
import { toPersianDigits, getPersianDate } from '@shared/lib/i18n/persian-date.js'

export const BODY_METRIC_TARGETS = [
  { id: 'chest', storageKey: 'chest', nameEn: 'chest', nameFa: 'سینه', group: 'Torso', icon: 'shield', min: 45, max: 200, minIn: 18, maxIn: 80, suggested: 95 },
  { id: 'abdomen', storageKey: 'abdomen', nameEn: 'abdomen', nameFa: 'شکم', group: 'Torso', icon: 'ruler', min: 45, max: 200, minIn: 18, maxIn: 80, suggested: 85 },
  { id: 'leftarm', storageKey: 'upperArmLeft', nameEn: 'leftarm', nameFa: 'بازوی چپ', group: 'Arms', icon: 'dumbbell', side: 'left', min: 15, max: 75, minIn: 6, maxIn: 30, suggested: 31 },
  { id: 'rightarm', storageKey: 'upperArmRight', nameEn: 'rightarm', nameFa: 'بازوی راست', group: 'Arms', icon: 'dumbbell', side: 'right', min: 15, max: 75, minIn: 6, maxIn: 30, suggested: 31 },
  { id: 'leftforearm', storageKey: 'forearmLeft', nameEn: 'leftforearm', nameFa: 'ساعد چپ', group: 'Arms', icon: 'dumbbell', side: 'left', min: 12, max: 55, minIn: 5, maxIn: 22, suggested: 26 },
  { id: 'rightforearm', storageKey: 'forearmRight', nameEn: 'rightforearm', nameFa: 'ساعد راست', group: 'Arms', icon: 'dumbbell', side: 'right', min: 12, max: 55, minIn: 5, maxIn: 22, suggested: 26 },
  { id: 'shoulder', storageKey: 'shoulders', nameEn: 'shoulder', nameFa: 'سرشانه', group: 'Torso', icon: 'shield', min: 30, max: 160, minIn: 12, maxIn: 65, suggested: 110 },
  { id: 'waist', storageKey: 'waist', nameEn: 'waist', nameFa: 'کمر', group: 'Torso', icon: 'ruler', min: 40, max: 200, minIn: 16, maxIn: 80, suggested: 85 },
  { id: 'hip', storageKey: 'hips', nameEn: 'hip', nameFa: 'باسن', group: 'Torso', icon: 'ruler', min: 50, max: 200, minIn: 20, maxIn: 80, suggested: 100 },
  { id: 'leftthigh', storageKey: 'thighLeft', nameEn: 'leftthigh', nameFa: 'ران چپ', group: 'Legs', icon: 'figureRun', side: 'left', min: 25, max: 110, minIn: 10, maxIn: 44, suggested: 55 },
  { id: 'rightthigh', storageKey: 'thighRight', nameEn: 'rightthigh', nameFa: 'ران راست', group: 'Legs', icon: 'figureRun', side: 'right', min: 25, max: 110, minIn: 10, maxIn: 44, suggested: 55 },
  { id: 'leftcalf', storageKey: 'calfLeft', nameEn: 'leftcalf', nameFa: 'ساق چپ', group: 'Legs', icon: 'figureRun', side: 'left', min: 18, max: 70, minIn: 7, maxIn: 28, suggested: 36 },
  { id: 'rightcalf', storageKey: 'calfRight', nameEn: 'rightcalf', nameFa: 'ساق راست', group: 'Legs', icon: 'figureRun', side: 'right', min: 18, max: 70, minIn: 7, maxIn: 28, suggested: 36 },
  { id: 'neck', storageKey: 'neck', nameEn: 'neck', nameFa: 'گردن', group: 'Torso', icon: 'shield', min: 20, max: 70, minIn: 8, maxIn: 28, suggested: 37 },
  { id: 'weight', storageKey: 'weight', nameEn: 'weight', nameFa: 'وزن', group: 'Other', icon: 'gauge', isWeight: true, min: 25, max: 350, minIn: 55, maxIn: 770, suggested: 75 },
  { id: 'height', storageKey: 'height', nameEn: 'height', nameFa: 'قد', group: 'Other', icon: 'ruler', isHeight: true, min: 60, max: 260, minIn: 24, maxIn: 102, suggested: 170 },
]

const extraMeasurements = {
  wrist: { min: 8, max: 35, suggested: 16 },
  ankle: { min: 10, max: 60, suggested: 23 },
  bodyFat: { min: 1, max: 100, suggested: 25, isPercent: true },
}

export function measurementInputRules(key) {
  return BODY_METRIC_TARGETS.find(item => item.storageKey === key)
    ?? extraMeasurements[key.replace(/Left$|Right$/, '')]
    ?? { min: 1, max: 300, suggested: 30 }
}

export function measurementInputBounds(item, isImperial) {
  if (!isImperial || item.isPercent) return { min: item.min, max: item.max }
  const factor = item.isWeight ? 2.20462 : 1 / 2.54
  return {
    min: item.minIn ?? Math.round(item.min * factor * 10) / 10,
    max: item.maxIn ?? Math.round(item.max * factor * 10) / 10,
  }
}

export function measurementSuggestedValue(item, isImperial) {
  const factor = !isImperial || item.isPercent ? 1 : item.isWeight ? 2.20462 : 1 / 2.54
  return Math.round(item.suggested * factor * 10) / 10
}

export function measurementNumberText(value) {
  return String(value ?? '').replace(/[۰-۹٠-٩]/g, digit => String(digit.charCodeAt(0) & 15))
    .replace(/[٫,]/g, '.').trim()
}

export const NUM_REGEX = /^\d+(\.\d{1,2})?$/

export function validateHumanMetric(val, item, isImperial, isFa = true) {
  const clean = measurementNumberText(val)
  if (!NUM_REGEX.test(clean)) {
    return { valid: false, error: t("Enter a valid number") }
  }
  const num = Number(clean)
  const { min, max } = measurementInputBounds(item, isImperial)
  if (num < min || num > max) {
    return {
      valid: false,
      error: isFa
        ? `عددی بین ${toPersianDigits(min)} تا ${toPersianDigits(max)} وارد کنید`
        : `Enter a number between ${min} and ${max}`,
    }
  }
  return { valid: true, value: num }
}

export function measurementInputRange(item, isImperial, isFa, unit) {
  const { min, max } = measurementInputBounds(item, isImperial)
  return isFa
    ? `بازه مجاز ${toPersianDigits(min)} تا ${toPersianDigits(max)} ${unit}`
    : `Allowed range ${min}–${max} ${unit}`
}

export function stepMeasurement(value, fallback, delta, item, isImperial) {
  const current = Number(measurementNumberText(value)) || fallback
  const { min, max } = measurementInputBounds(item, isImperial)
  return Math.max(min, Math.min(max, Math.round((current + delta) * 10) / 10))
}

export function getBilateralCounterpart(key) {
  const map = {
    upperArmLeft: 'upperArmRight',
    upperArmRight: 'upperArmLeft',
    forearmLeft: 'forearmRight',
    forearmRight: 'forearmLeft',
    thighLeft: 'thighRight',
    thighRight: 'thighLeft',
    calfLeft: 'calfRight',
    calfRight: 'calfLeft',
    wristLeft: 'wristRight',
    wristRight: 'wristLeft',
    ankleLeft: 'ankleRight',
    ankleRight: 'ankleLeft',
  }
  return map[key] || null
}

export function formatSolarDateSlash(iso) {
  if (!iso) return ''
  try {
    const p = getPersianDate(iso)
    return `${toPersianDigits(p.year)}/${toPersianDigits(p.month)}/${toPersianDigits(p.day)}`
  } catch {
    return iso
  }
}
