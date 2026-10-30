// The body-measurement catalogue and the sanity check every entry goes through. The screen that
// edits these lives in views/progress; the numbers and their limits are domain knowledge.
import { toPersianDigits, getPersianDate } from '@shared/lib/i18n/persian-date.js'

export const BODY_METRIC_TARGETS = [
  { id: 'chest', storageKey: 'chest', nameEn: 'chest', nameFa: 'سینه', group: 'Torso', icon: 'shield', min: 45, max: 200, minIn: 18, maxIn: 80 },
  { id: 'abdomen', storageKey: 'abdomen', nameEn: 'abdomen', nameFa: 'شکم', group: 'Torso', icon: 'ruler', min: 45, max: 200, minIn: 18, maxIn: 80 },
  { id: 'leftarm', storageKey: 'upperArmLeft', nameEn: 'leftarm', nameFa: 'بازوی چپ', group: 'Arms', icon: 'dumbbell', side: 'left', min: 15, max: 75, minIn: 6, maxIn: 30 },
  { id: 'rightarm', storageKey: 'upperArmRight', nameEn: 'rightarm', nameFa: 'بازوی راست', group: 'Arms', icon: 'dumbbell', side: 'right', min: 15, max: 75, minIn: 6, maxIn: 30 },
  { id: 'leftforearm', storageKey: 'forearmLeft', nameEn: 'leftforearm', nameFa: 'ساعد چپ', group: 'Arms', icon: 'dumbbell', side: 'left', min: 12, max: 55, minIn: 5, maxIn: 22 },
  { id: 'rightforearm', storageKey: 'forearmRight', nameEn: 'rightforearm', nameFa: 'ساعد راست', group: 'Arms', icon: 'dumbbell', side: 'right', min: 12, max: 55, minIn: 5, maxIn: 22 },
  { id: 'shoulder', storageKey: 'shoulders', nameEn: 'shoulder', nameFa: 'سرشانه', group: 'Torso', icon: 'shield', min: 30, max: 160, minIn: 12, maxIn: 65 },
  { id: 'waist', storageKey: 'waist', nameEn: 'waist', nameFa: 'کمر', group: 'Torso', icon: 'ruler', min: 40, max: 200, minIn: 16, maxIn: 80 },
  { id: 'hip', storageKey: 'hips', nameEn: 'hip', nameFa: 'باسن', group: 'Torso', icon: 'ruler', min: 50, max: 200, minIn: 20, maxIn: 80 },
  { id: 'leftthigh', storageKey: 'thighLeft', nameEn: 'leftthigh', nameFa: 'ران چپ', group: 'Legs', icon: 'figureRun', side: 'left', min: 25, max: 110, minIn: 10, maxIn: 44 },
  { id: 'rightthigh', storageKey: 'thighRight', nameEn: 'rightthigh', nameFa: 'ران راست', group: 'Legs', icon: 'figureRun', side: 'right', min: 25, max: 110, minIn: 10, maxIn: 44 },
  { id: 'leftcalf', storageKey: 'calfLeft', nameEn: 'leftcalf', nameFa: 'ساق چپ', group: 'Legs', icon: 'figureRun', side: 'left', min: 18, max: 70, minIn: 7, maxIn: 28 },
  { id: 'rightcalf', storageKey: 'calfRight', nameEn: 'rightcalf', nameFa: 'ساق راست', group: 'Legs', icon: 'figureRun', side: 'right', min: 18, max: 70, minIn: 7, maxIn: 28 },
  { id: 'neck', storageKey: 'neck', nameEn: 'neck', nameFa: 'گردن', group: 'Torso', icon: 'shield', min: 20, max: 70, minIn: 8, maxIn: 28 },
  { id: 'weight', storageKey: 'weight', nameEn: 'weight', nameFa: 'وزن', group: 'Other', icon: 'gauge', isWeight: true, min: 25, max: 350, minIn: 55, maxIn: 770 },
  { id: 'height', storageKey: 'height', nameEn: 'height', nameFa: 'قد', group: 'Other', icon: 'ruler', isHeight: true, min: 60, max: 260, minIn: 24, maxIn: 102 },
]

export const NUM_REGEX = /^\d+(\.\d{1,2})?$/

export function validateHumanMetric(val, item, isImperial) {
  const clean = String(val ?? '').trim()
  if (!clean) return { valid: false, error: 'لطفاً عددی وارد کنید' }
  if (!NUM_REGEX.test(clean)) return { valid: false, error: 'فرمت عدد نامعتبر است (تنها رقم و ممیز اعشار مجاز است)' }
  const num = parseFloat(clean)
  if (isNaN(num) || num <= 0) return { valid: false, error: 'عدد نامعتبر است' }

  const min = isImperial ? (item.minIn ?? Math.round(item.min / 2.54)) : item.min
  const max = isImperial ? (item.maxIn ?? Math.round(item.max / 2.54)) : item.max
  const unit = isImperial ? (item.isWeight ? 'پوند' : 'اینچ') : (item.isWeight ? 'کیلوگرم' : 'سانتی‌متر')

  if (num < min || num > max) {
    return {
      valid: false,
      error: `اندازه خارج از بازه استاندارد بدن انسان است (${toPersianDigits(min)} تا ${toPersianDigits(max)} ${unit})`,
    }
  }
  return { valid: true, value: num }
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
