import {
  MEASUREMENT_FIELDS, enabledMeasurementFields, latestMeasurement, measurementUnit,
  measurementValue, toMeasurementDisplay,
} from '@domains/workout/lib/history/measurements.js'
import { BODY_METRIC_TARGETS } from './body-metrics.js'
import { t } from '@shared/lib/i18n/i18n.js'

export function fieldUnit(field, profileUnit) {
  return field.key === 'bodyFat' ? '%' : measurementUnit(profileUnit)
}

export function shownValue(entry, field, profileUnit) {
  const value = measurementValue(entry, field.key)
  if (value == null) return null
  return field.key === 'bodyFat' ? value : toMeasurementDisplay(value, profileUnit)
}

export function measurementFieldsAvailable(S) {
  const out = enabledMeasurementFields(S)
  for (const target of BODY_METRIC_TARGETS) {
    const f = MEASUREMENT_FIELDS.find(x => x.key === target.storageKey)
    if (f && !out.some(x => x.key === f.key)) out.push(f)
  }
  for (const field of MEASUREMENT_FIELDS) {
    if (latestMeasurement(S, field.key) && !out.some(f => f.key === field.key)) out.push(field)
  }
  for (const custom of S.customMeasurements || []) {
    const key = 'other:' + custom.id
    if (latestMeasurement(S, key) && !out.some(f => f.key === key)) out.push({ key, label: custom.name, custom: true, group: 'Other' })
  }
  return out
}

export function targetLatest(S, item) {
  const isImperial = S.unit === 'lb'
  if (item.isWeight) {
    const latestObj = latestMeasurement(S, 'weight')
    if (!latestObj || latestObj.value == null) return null
    const displayVal = isImperial ? Math.round(latestObj.value * 2.20462 * 10) / 10 : latestObj.value
    return { date: latestObj.entry.d, displayVal }
  }
  if (item.isHeight) {
    const latestObj = latestMeasurement(S, 'height')
    if (latestObj && latestObj.value != null) {
      const displayVal = isImperial ? Math.round((latestObj.value / 2.54) * 10) / 10 : latestObj.value
      return { date: latestObj.entry.d, displayVal }
    }
    return null
  }

  const latestObj = latestMeasurement(S, item.storageKey)
  if (!latestObj || latestObj.value == null) return null
  const displayVal = toMeasurementDisplay(latestObj.value, S.unit)
  return { date: latestObj.entry.d, displayVal }
}

export function measurementZones(available, isFa) {
  const presentGroups = new Set(available.map(f => f.group))
  const zones = []
  if (presentGroups.has('Torso')) zones.push({ id: 'Torso', label: isFa ? 'سینه و تنه' : t('Torso'), icon: 'shield' })
  if (presentGroups.has('Arms')) zones.push({ id: 'Arms', label: isFa ? 'دست‌ها' : t('Arms'), icon: 'dumbbell' })
  if (presentGroups.has('Legs')) zones.push({ id: 'Legs', label: isFa ? 'پاها' : t('Legs'), icon: 'figureRun' })
  if (presentGroups.has('Other')) zones.push({ id: 'Other', label: isFa ? 'ترکیب بدنی' : t('Composition'), icon: 'gauge' })
  if (zones.length > 1) zones.push({ id: 'all', label: isFa ? 'همه موارد' : t('All'), icon: 'layers' })
  return zones
}

export function filterMeasurementFields(available, activeZone) {
  if (activeZone === 'all') return available
  const match = available.filter(f => f.group === activeZone)
  return match.length ? match : available
}

export function measurementRangeStats(points) {
  if (!points.length) return null
  const vals = points.map(p => p.y)
  const min = Math.min(...vals)
  const max = Math.max(...vals)
  const avg = Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 10) / 10
  return { min, max, avg }
}

export function measurementFieldIcon(f) {
  if (f.key === 'waist' || f.key === 'hips' || f.key === 'abdomen') return 'ruler'
  if (f.group === 'Arms') return 'dumbbell'
  if (f.group === 'Legs') return 'figureRun'
  if (f.key === 'bodyFat') return 'gauge'
  if (f.group === 'Torso') return 'shield'
  return 'sparkles'
}

// Golden ratio milestone summary cards
export function measurementSummaryMetrics(measurements, unit, isFa) {
  const latestEntry = measurements.length ? measurements[measurements.length - 1] : null
  const prevEntry = measurements.length > 1 ? measurements[measurements.length - 2] : null

  const getMetric = (fKey, icon, color, label) => {
    const valCm = latestEntry ? latestEntry[fKey] : null
    const val = valCm != null ? (fKey === 'bodyFat' ? valCm : toMeasurementDisplay(valCm, unit)) : null
    const prevCm = prevEntry ? prevEntry[fKey] : null
    const prev = prevCm != null ? (fKey === 'bodyFat' ? prevCm : toMeasurementDisplay(prevCm, unit)) : null
    const d = val != null && prev != null ? Math.round((val - prev) * 10) / 10 : null
    return { key: fKey, icon, color, label, val, delta: d, unit: fKey === 'bodyFat' ? '%' : (unit === 'lb' ? 'in' : 'cm') }
  }

  const waist = getMetric('waist', 'ruler', 'purple', isFa ? 'دور کمر' : t('Waist'))

  const armCm = latestEntry?.upperArmRight ?? latestEntry?.upperArmLeft
  const armKey = latestEntry?.upperArmRight != null ? 'upperArmRight' : (latestEntry?.upperArmLeft != null ? 'upperArmLeft' : 'upperArmRight')
  const arm = {
    key: armKey,
    icon: 'dumbbell',
    color: 'blue',
    label: isFa ? 'دور بازو' : t('Arms'),
    val: armCm != null ? toMeasurementDisplay(armCm, unit) : null,
    delta: null,
    unit: unit === 'lb' ? 'in' : 'cm',
  }

  const chestVal = latestEntry?.chest ?? latestEntry?.shoulders
  const chestKey = latestEntry?.chest != null ? 'chest' : 'shoulders'
  const chest = {
    key: chestKey,
    icon: 'shield',
    color: 'peach',
    label: isFa ? (latestEntry?.chest != null ? 'دور سینه' : 'سرشانه') : t('Chest'),
    val: chestVal != null ? toMeasurementDisplay(chestVal, unit) : null,
    delta: null,
    unit: unit === 'lb' ? 'in' : 'cm',
  }

  const fatVal = latestEntry?.bodyFat
  const fourth = fatVal != null
    ? {
        key: 'bodyFat',
        icon: 'gauge',
        color: 'mint',
        label: isFa ? 'درصد چربی' : t('Body fat'),
        val: fatVal,
        delta: null,
        unit: '%',
      }
    : {
        key: 'checkIns',
        icon: 'calendar',
        color: 'mint',
        label: isFa ? 'کل ثبت‌ها' : t('Check-ins'),
        val: measurements.length || 0,
        delta: null,
        unit: isFa ? 'ثبت' : '',
        nonSelectable: true,
      }

  return [waist, arm, chest, fourth]
}

// Bilateral symmetry calculation
export function measurementSymmetry({ latest, measurements, unit, key, isFa }) {
  if (!latest) return null
  const latestEntry = measurements.find(e => e.d === latest.d)
  if (!latestEntry) return null

  const pairs = [
    { leftKey: 'upperArmLeft', rightKey: 'upperArmRight', label: isFa ? 'بازو' : t('Upper arm') },
    { leftKey: 'forearmLeft', rightKey: 'forearmRight', label: isFa ? 'ساعد' : t('Forearm') },
    { leftKey: 'thighLeft', rightKey: 'thighRight', label: isFa ? 'ران' : t('Thigh') },
    { leftKey: 'calfLeft', rightKey: 'calfRight', label: isFa ? 'ساق' : t('Calf') },
    { leftKey: 'wristLeft', rightKey: 'wristRight', label: isFa ? 'مچ دست' : t('Wrist') },
    { leftKey: 'ankleLeft', rightKey: 'ankleRight', label: isFa ? 'مچ پا' : t('Ankle') },
  ]

  const activePair = pairs.find(p => p.leftKey === key || p.rightKey === key)
  if (!activePair) return null

  const leftCm = latestEntry[activePair.leftKey]
  const rightCm = latestEntry[activePair.rightKey]
  if (leftCm == null || rightCm == null) return null

  const leftVal = toMeasurementDisplay(leftCm, unit)
  const rightVal = toMeasurementDisplay(rightCm, unit)
  const diff = Math.round(Math.abs(leftVal - rightVal) * 10) / 10
  const ratio = Math.round((Math.min(leftVal, rightVal) / Math.max(leftVal, rightVal)) * 1000) / 10

  return {
    label: activePair.label,
    leftVal,
    rightVal,
    diff,
    ratio,
    isBalanced: diff <= (unit === 'lb' ? 0.4 : 1.0),
  }
}

export function measurementZoneStyle(field) {
  const g = field?.group
  if (g === 'Arms') return { glow: 'card-stress', squircle: 'blue', color: 'var(--brand-blue)', icon: 'dumbbell' }
  if (g === 'Legs') return { glow: 'card-energy', squircle: 'peach', color: 'var(--orange)', icon: 'figureRun' }
  if (g === 'Other') return { glow: 'card-activity', squircle: 'mint', color: 'var(--green)', icon: 'gauge' }
  return { glow: 'card-sleep', squircle: 'purple', color: 'var(--purple)', icon: field?.key === 'waist' ? 'ruler' : 'shield' }
}
