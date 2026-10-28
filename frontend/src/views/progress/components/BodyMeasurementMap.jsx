import { useState, useMemo, useEffect } from 'react'
import { useStore } from '../../../store/core/useStore.js'
import { useUI } from '../../../store/ui/useUI.js'
import { useBodyPaths } from '../../../components/charts/BodyMap.jsx'
import { INERT, MUSCLES } from '../../../lib/exercise/muscles.js'
import {
  MEASUREMENT_FIELDS,
  fromMeasurementDisplay,
  toMeasurementDisplay,
  normalizeMeasurementsState,
  emptyMeasurement,
  normalizeMeasurementEntry,
  measurementUnit,
} from '../../../lib/history/measurements.js'
import { t } from '../../../lib/i18n/i18n.js'
import { fmtNum, todayISO } from '../../../lib/i18n/format.js'
import { toPersianDigits, isFaLang, getPersianDate, formatPersianDateLong } from '../../../lib/i18n/persian-date.js'
import Icon from '../../../components/ui/Icon.jsx'
import Cute3dMascotSvg from '../../../components/ui/Cute3dMascotSvg.jsx'
import CalendarMonthModal from '../../../components/ui/CalendarMonthModal.jsx'

function formatSolarDateSlash(iso) {
  if (!iso) return ''
  try {
    const p = getPersianDate(iso)
    return `${toPersianDigits(p.year)}/${toPersianDigits(p.month)}/${toPersianDigits(p.day)}`
  } catch {
    return iso
  }
}

/**
 * Anatomical Hotspot Coordinates mapped directly to SVG viewBox systems
 * male front: "0 95 727 1280" | male back: "718 95 727 1280"
 * female front: "0 0 650 1450" | female back: "823 0 650 1450"
 */
export const HOTSPOTS = {
  male: {
    front: [
      { key: 'neck', labelFa: 'گردن', labelEn: 'Neck', x: 363.5, y: 285, badgeDx: 42, badgeDy: -14, muscles: ['neck', 'trapezius'] },
      { key: 'shoulders', side: 'right', labelFa: 'سرشانه راست', labelEn: 'Right shoulder', x: 235, y: 345, badgeDx: -62, badgeDy: -14, muscles: ['deltoids'] },
      { key: 'shoulders', side: 'left', labelFa: 'سرشانه چپ', labelEn: 'Left shoulder', x: 492, y: 345, badgeDx: 62, badgeDy: -14, muscles: ['deltoids'] },
      { key: 'chest', labelFa: 'دور سینه', labelEn: 'Chest', x: 363.5, y: 395, badgeDx: 42, badgeDy: -14, muscles: ['chest'] },
      { key: 'upperArmRight', labelFa: 'بازوی راست', labelEn: 'Right arm', x: 195, y: 460, badgeDx: -62, badgeDy: -14, muscles: ['biceps', 'triceps'] },
      { key: 'upperArmLeft', labelFa: 'بازوی چپ', labelEn: 'Left arm', x: 532, y: 460, badgeDx: 62, badgeDy: -14, muscles: ['biceps', 'triceps'] },
      { key: 'forearmRight', labelFa: 'ساعد راست', labelEn: 'Right forearm', x: 155, y: 585, badgeDx: -62, badgeDy: -14, muscles: ['forearm'] },
      { key: 'forearmLeft', labelFa: 'ساعد چپ', labelEn: 'Left forearm', x: 572, y: 585, badgeDx: 62, badgeDy: -14, muscles: ['forearm'] },
      { key: 'abdomen', labelFa: 'دور شکم', labelEn: 'Abdomen', x: 363.5, y: 515, badgeDx: 42, badgeDy: -14, muscles: ['abs'] },
      { key: 'waist', labelFa: 'دور کمر', labelEn: 'Waist', x: 363.5, y: 575, badgeDx: 42, badgeDy: -14, muscles: ['obliques'] },
      { key: 'hips', labelFa: 'باسن / لگن', labelEn: 'Hips', x: 363.5, y: 660, badgeDx: 42, badgeDy: -14, muscles: ['hip-flexors', 'gluteal'] },
      { key: 'thighRight', labelFa: 'ران راست', labelEn: 'Right thigh', x: 285, y: 840, badgeDx: -62, badgeDy: -14, muscles: ['quadriceps', 'adductors'] },
      { key: 'thighLeft', labelFa: 'ران چپ', labelEn: 'Left thigh', x: 442, y: 840, badgeDx: 62, badgeDy: -14, muscles: ['quadriceps', 'adductors'] },
      { key: 'calfRight', labelFa: 'ساق راست', labelEn: 'Right calf', x: 285, y: 1110, badgeDx: -62, badgeDy: -14, muscles: ['calves', 'tibialis'] },
      { key: 'calfLeft', labelFa: 'ساق چپ', labelEn: 'Left calf', x: 442, y: 1110, badgeDx: 62, badgeDy: -14, muscles: ['calves', 'tibialis'] },
    ],
    back: [
      { key: 'neck', labelFa: 'گردن (پشت)', labelEn: 'Neck (back)', x: 1081.5, y: 285, badgeDx: 42, badgeDy: -14, muscles: ['neck', 'trapezius'] },
      { key: 'shoulders', side: 'left', labelFa: 'سرشانه چپ', labelEn: 'Left shoulder', x: 955, y: 345, badgeDx: -62, badgeDy: -14, muscles: ['deltoids'] },
      { key: 'shoulders', side: 'right', labelFa: 'سرشانه راست', labelEn: 'Right shoulder', x: 1208, y: 345, badgeDx: 62, badgeDy: -14, muscles: ['deltoids'] },
      { key: 'chest', labelFa: 'پشت و زیربغل', labelEn: 'Upper back', x: 1081.5, y: 410, badgeDx: 42, badgeDy: -14, muscles: ['upper-back', 'trapezius'] },
      { key: 'upperArmLeft', labelFa: 'پشت بازوی چپ', labelEn: 'Left tricep', x: 925, y: 460, badgeDx: -62, badgeDy: -14, muscles: ['triceps'] },
      { key: 'upperArmRight', labelFa: 'پشت بازوی راست', labelEn: 'Right tricep', x: 1238, y: 460, badgeDx: 62, badgeDy: -14, muscles: ['triceps'] },
      { key: 'forearmLeft', labelFa: 'ساعد چپ', labelEn: 'Left forearm', x: 875, y: 585, badgeDx: -62, badgeDy: -14, muscles: ['forearm'] },
      { key: 'forearmRight', labelFa: 'ساعد راست', labelEn: 'Right forearm', x: 1288, y: 585, badgeDx: 62, badgeDy: -14, muscles: ['forearm'] },
      { key: 'waist', labelFa: 'فیله و گودی کمر', labelEn: 'Lower back', x: 1081.5, y: 575, badgeDx: 42, badgeDy: -14, muscles: ['lower-back'] },
      { key: 'hips', labelFa: 'عضلات باسن', labelEn: 'Glutes / Hips', x: 1081.5, y: 685, badgeDx: 42, badgeDy: -14, muscles: ['gluteal'] },
      { key: 'thighLeft', labelFa: 'پشت ران چپ', labelEn: 'Left hamstring', x: 1005, y: 850, badgeDx: -62, badgeDy: -14, muscles: ['hamstring', 'adductors'] },
      { key: 'thighRight', labelFa: 'پشت ران راست', labelEn: 'Right hamstring', x: 1158, y: 850, badgeDx: 62, badgeDy: -14, muscles: ['hamstring', 'adductors'] },
      { key: 'calfLeft', labelFa: 'پشت ساق چپ', labelEn: 'Left calf', x: 1005, y: 1110, badgeDx: -62, badgeDy: -14, muscles: ['calves'] },
      { key: 'calfRight', labelFa: 'پشت ساق راست', labelEn: 'Right calf', x: 1158, y: 1110, badgeDx: 62, badgeDy: -14, muscles: ['calves'] },
    ],
  },
  female: {
    front: [
      { key: 'neck', labelFa: 'گردن', labelEn: 'Neck', x: 325, y: 285, badgeDx: 38, badgeDy: -14, muscles: ['neck', 'trapezius'] },
      { key: 'shoulders', side: 'right', labelFa: 'سرشانه راست', labelEn: 'Right shoulder', x: 205, y: 330, badgeDx: -58, badgeDy: -14, muscles: ['deltoids'] },
      { key: 'shoulders', side: 'left', labelFa: 'سرشانه چپ', labelEn: 'Left shoulder', x: 445, y: 330, badgeDx: 58, badgeDy: -14, muscles: ['deltoids'] },
      { key: 'chest', labelFa: 'دور سینه', labelEn: 'Chest', x: 325, y: 390, badgeDx: 38, badgeDy: -14, muscles: ['chest'] },
      { key: 'upperArmRight', labelFa: 'بازوی راست', labelEn: 'Right arm', x: 175, y: 450, badgeDx: -58, badgeDy: -14, muscles: ['biceps', 'triceps'] },
      { key: 'upperArmLeft', labelFa: 'بازوی چپ', labelEn: 'Left arm', x: 475, y: 450, badgeDx: 58, badgeDy: -14, muscles: ['biceps', 'triceps'] },
      { key: 'forearmRight', labelFa: 'ساعد راست', labelEn: 'Right forearm', x: 130, y: 590, badgeDx: -58, badgeDy: -14, muscles: ['forearm'] },
      { key: 'forearmLeft', labelFa: 'ساعد چپ', labelEn: 'Left forearm', x: 520, y: 590, badgeDx: 58, badgeDy: -14, muscles: ['forearm'] },
      { key: 'waist', labelFa: 'دور کمر', labelEn: 'Waist', x: 325, y: 510, badgeDx: 38, badgeDy: -14, muscles: ['obliques'] },
      { key: 'abdomen', labelFa: 'دور شکم', labelEn: 'Abdomen', x: 325, y: 560, badgeDx: 38, badgeDy: -14, muscles: ['abs'] },
      { key: 'hips', labelFa: 'باسن / لگن', labelEn: 'Hips', x: 325, y: 670, badgeDx: 38, badgeDy: -14, muscles: ['hip-flexors', 'gluteal'] },
      { key: 'thighRight', labelFa: 'ران راست', labelEn: 'Right thigh', x: 260, y: 850, badgeDx: -58, badgeDy: -14, muscles: ['quadriceps', 'adductors'] },
      { key: 'thighLeft', labelFa: 'ران چپ', labelEn: 'Left thigh', x: 390, y: 850, badgeDx: 58, badgeDy: -14, muscles: ['quadriceps', 'adductors'] },
      { key: 'calfRight', labelFa: 'ساق راست', labelEn: 'Right calf', x: 275, y: 1160, badgeDx: -58, badgeDy: -14, muscles: ['calves', 'tibialis'] },
      { key: 'calfLeft', labelFa: 'ساق چپ', labelEn: 'Left calf', x: 375, y: 1160, badgeDx: 58, badgeDy: -14, muscles: ['calves', 'tibialis'] },
    ],
    back: [
      { key: 'neck', labelFa: 'گردن (پشت)', labelEn: 'Neck (back)', x: 1148, y: 285, badgeDx: 38, badgeDy: -14, muscles: ['neck', 'trapezius'] },
      { key: 'shoulders', side: 'left', labelFa: 'سرشانه چپ', labelEn: 'Left shoulder', x: 1028, y: 330, badgeDx: -58, badgeDy: -14, muscles: ['deltoids'] },
      { key: 'shoulders', side: 'right', labelFa: 'سرشانه راست', labelEn: 'Right shoulder', x: 1268, y: 330, badgeDx: 58, badgeDy: -14, muscles: ['deltoids'] },
      { key: 'chest', labelFa: 'پشت و زیربغل', labelEn: 'Upper back', x: 1148, y: 400, badgeDx: 38, badgeDy: -14, muscles: ['upper-back', 'trapezius'] },
      { key: 'upperArmLeft', labelFa: 'پشت بازوی چپ', labelEn: 'Left tricep', x: 998, y: 450, badgeDx: -58, badgeDy: -14, muscles: ['triceps'] },
      { key: 'upperArmRight', labelFa: 'پشت بازوی راست', labelEn: 'Right tricep', x: 1298, y: 450, badgeDx: 58, badgeDy: -14, muscles: ['triceps'] },
      { key: 'forearmLeft', labelFa: 'ساعد چپ', labelEn: 'Left forearm', x: 953, y: 590, badgeDx: -58, badgeDy: -14, muscles: ['forearm'] },
      { key: 'forearmRight', labelFa: 'ساعد راست', labelEn: 'Right forearm', x: 1343, y: 590, badgeDx: 58, badgeDy: -14, muscles: ['forearm'] },
      { key: 'waist', labelFa: 'فیله و گودی کمر', labelEn: 'Lower back', x: 1148, y: 530, badgeDx: 38, badgeDy: -14, muscles: ['lower-back'] },
      { key: 'hips', labelFa: 'عضلات باسن', labelEn: 'Glutes / Hips', x: 1148, y: 700, badgeDx: 38, badgeDy: -14, muscles: ['gluteal'] },
      { key: 'thighLeft', labelFa: 'پشت ران چپ', labelEn: 'Left hamstring', x: 1083, y: 870, badgeDx: -58, badgeDy: -14, muscles: ['hamstring', 'adductors'] },
      { key: 'thighRight', labelFa: 'پشت ران راست', labelEn: 'Right hamstring', x: 1213, y: 870, badgeDx: 58, badgeDy: -14, muscles: ['hamstring', 'adductors'] },
      { key: 'calfLeft', labelFa: 'پشت ساق چپ', labelEn: 'Left calf', x: 1098, y: 1160, badgeDx: -58, badgeDy: -14, muscles: ['calves'] },
      { key: 'calfRight', labelFa: 'پشت ساق راست', labelEn: 'Right calf', x: 1198, y: 1160, badgeDx: 58, badgeDy: -14, muscles: ['calves'] },
    ],
  },
}

/**
 * Returns bilateral counterpart key for symmetrical entry
 */
function getBilateralPair(key) {
  if (key === 'upperArmRight') return 'upperArmLeft'
  if (key === 'upperArmLeft') return 'upperArmRight'
  if (key === 'forearmRight') return 'forearmLeft'
  if (key === 'forearmLeft') return 'forearmRight'
  if (key === 'thighRight') return 'thighLeft'
  if (key === 'thighLeft') return 'thighRight'
  if (key === 'calfRight') return 'calfLeft'
  if (key === 'calfLeft') return 'calfRight'
  return null
}

export default function BodyMeasurementMap({
  selected,
  onSelectMetric,
  onOpenGuide,
  measurements: propMeasurements,
  onMeasurementChange,
  className = '',
}) {
  const isFa = isFaLang()
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const toast = msg => useUI.getState().toast(msg)

  const paths = useBodyPaths()
  const profileGender = S?.profile?.gender || S?.user?.gender || 'female'
  const [gender, setGender] = useState(profileGender)
  const [viewMode, setViewMode] = useState('front') // 'front' | 'back'
  const [syncBothSides, setSyncBothSides] = useState(true)
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [showCalendar, setShowCalendar] = useState(false)

  // Keep gender aligned with profile when user updates profile
  useEffect(() => {
    const g = S?.profile?.gender || S?.user?.gender
    if (g && (g === 'female' || g === 'male')) {
      setGender(g)
    }
  }, [S?.profile?.gender, S?.user?.gender])

  // Current logged measurement values for today or latest
  const latestEntry = useMemo(() => {
    return S?.measurements?.length ? S.measurements[S.measurements.length - 1] : null
  }, [S?.measurements])

  const todayEntry = useMemo(() => {
    const today = todayISO()
    return S?.measurements?.find(e => e.d === today) || null
  }, [S?.measurements])

  // Active field key resolution
  const activeKey = selected || 'waist'
  const activeField = useMemo(() => {
    return MEASUREMENT_FIELDS.find(f => f.key === activeKey) || { key: activeKey, label: activeKey }
  }, [activeKey])

  // Current value of active field (in display unit)
  const currentDisplayVal = useMemo(() => {
    if (propMeasurements && propMeasurements[activeKey] != null) {
      return toMeasurementDisplay(propMeasurements[activeKey], S.unit)
    }
    const entry = todayEntry || latestEntry
    if (!entry || entry[activeKey] == null) return null
    return toMeasurementDisplay(entry[activeKey], S.unit)
  }, [propMeasurements, todayEntry, latestEntry, activeKey, S.unit])

  // Quick edit value buffer
  const [inputVal, setInputVal] = useState('')
  const [logDate, setLogDate] = useState(todayISO())
  const [isSaving, setIsSaving] = useState(false)

  // Sync input value whenever activeKey changes
  useEffect(() => {
    if (currentDisplayVal != null) {
      setInputVal(String(currentDisplayVal))
    } else {
      setInputVal('')
    }
  }, [activeKey, currentDisplayVal])

  // Active hotspots for current body gender and front/back view
  const currentHotspots = useMemo(() => {
    return HOTSPOTS[gender]?.[viewMode] || HOTSPOTS.male.front
  }, [gender, viewMode])

  // Active muscles to highlight on silhouette
  const activeMusclesSet = useMemo(() => {
    const spot = currentHotspots.find(h => h.key === activeKey)
    return new Set(spot?.muscles || [])
  }, [currentHotspots, activeKey])

  // Stepper handlers
  const adjustStep = delta => {
    const current = parseFloat(inputVal) || currentDisplayVal || 50
    const next = Math.max(5, Math.min(300, Math.round((current + delta) * 10) / 10))
    setInputVal(String(next))
  }

  // Quick save handler
  const handleQuickSave = () => {
    const num = parseFloat(inputVal)
    if (isNaN(num) || num <= 0) {
      toast(isFa ? 'لطفاً عددی معتبر وارد کنید' : t('Enter a valid measurement'))
      return
    }

    setIsSaving(true)
    const targetDate = logDate || todayISO()
    const cmValue = fromMeasurementDisplay(num, S.unit)

    if (onMeasurementChange) {
      onMeasurementChange(activeKey, cmValue)
      const pairKey = getBilateralPair(activeKey)
      if (syncBothSides && pairKey) {
        onMeasurementChange(pairKey, cmValue)
      }
    }

    update(state => {
      let entry = state.measurements.find(e => e.d === targetDate)
      if (!entry) {
        entry = emptyMeasurement(targetDate, state.customMeasurements)
        state.measurements.push(entry)
      } else {
        entry = normalizeMeasurementEntry(entry, state.customMeasurements)
      }

      entry[activeKey] = cmValue

      // Bilateral synchronization
      const pairKey = getBilateralPair(activeKey)
      if (syncBothSides && pairKey) {
        entry[pairKey] = cmValue
      }

      entry.t = Date.now()
      normalizeMeasurementsState(state)
    })

    setTimeout(() => setIsSaving(false), 300)

    const partLabel = isFa
      ? (currentHotspots.find(h => h.key === activeKey)?.labelFa || t(activeField.label))
      : t(activeField.label)

    toast(isFa ? `اندازه ${partLabel} با موفقیت ثبت شد (${fmtNum(num)} ${measurementUnit(S.unit)})` : t('Measurement saved'))
  }

  // Next body part cycler
  const handleNextPart = () => {
    const idx = currentHotspots.findIndex(h => h.key === activeKey)
    const nextSpot = currentHotspots[(idx + 1) % currentHotspots.length]
    if (nextSpot) {
      onSelectMetric(nextSpot.key)
    }
  }

  const g = paths && (paths[gender] || paths.male)
  const currentSvgView = g ? g[viewMode] : null
  const displayUnit = measurementUnit(S.unit)
  const isBilateral = Boolean(getBilateralPair(activeKey))

  return (
    <div className={`card card-spec measure-body-canvas-card ${className}`.trim()}>
      {/* Character Header Controls */}
      <div className="measure-body-header">
        <div className="measure-body-title-group">
          <div className="card-icon-squircle amber mini">
            <Icon name="sparkles" />
          </div>
          <div>
            <h4 className="measure-body-title">
              {isFa ? 'کاراکتر تعاملی اندازه‌گیری' : t('Interactive Body Character')}
            </h4>
            <span className="measure-body-sub">
              {isFa ? 'برای ثبت یا ویرایش اندازه، روی هر بخش ضربه بزنید' : t('Tap any body part to record or inspect circumference')}
            </span>
          </div>
        </div>

        {/* View & Gender Toggles */}
        <div className="measure-body-toggles">
          {/* Front / Back Toggle */}
          <div className="measure-toggle-group" role="group" aria-label={t('View')}>
            <button
              type="button"
              className={`measure-toggle-btn ${viewMode === 'front' ? 'active' : ''}`}
              onClick={() => setViewMode('front')}
              title={isFa ? 'نمای روبرو' : 'Front view'}
            >
              <Icon name="figureRun" style={{ fontSize: 13 }} />
              <span>{isFa ? 'روبرو' : 'Front'}</span>
            </button>
            <button
              type="button"
              className={`measure-toggle-btn ${viewMode === 'back' ? 'active' : ''}`}
              onClick={() => setViewMode('back')}
              title={isFa ? 'نمای پشت' : 'Back view'}
            >
              <Icon name="history" style={{ fontSize: 13 }} />
              <span>{isFa ? 'پشت' : 'Back'}</span>
            </button>
          </div>

          {/* Gender Silhouette Toggle */}
          <div className="measure-toggle-group" role="group" aria-label={t('Gender')}>
            <button
              type="button"
              className={`measure-toggle-btn ${gender === 'male' ? 'active' : ''}`}
              onClick={() => setGender('male')}
              title={isFa ? 'کاراکتر مرد' : 'Male'}
            >
              <span>{isFa ? 'مرد' : 'M'}</span>
            </button>
            <button
              type="button"
              className={`measure-toggle-btn ${gender === 'female' ? 'active' : ''}`}
              onClick={() => setGender('female')}
              title={isFa ? 'کاراکتر زن' : 'Female'}
            >
              <span>{isFa ? 'زن' : 'F'}</span>
            </button>
          </div>

          {/* Collapse Toggle */}
          <button
            type="button"
            className="measure-collapse-btn"
            onClick={() => setIsCollapsed(v => !v)}
            title={isCollapsed ? (isFa ? 'نمایش کاراکتر' : 'Show character') : (isFa ? 'جمع‌کردن کاراکتر' : 'Collapse')}
            aria-label={isCollapsed ? 'Expand character' : 'Collapse character'}
          >
            <Icon name={isCollapsed ? 'chevronDown' : 'chevronUp'} style={{ fontSize: 13 }} />
            <span>{isCollapsed ? (isFa ? 'نمایش کاراکتر' : 'Show') : (isFa ? 'جمع‌کردن' : 'Hide')}</span>
          </button>
        </div>
      </div>

      {/* Interactive Silhouette Canvas */}
      <div className={`measure-canvas-wrapper ${isCollapsed ? 'is-collapsed' : ''}`}>
        {currentSvgView ? (
          <svg
            className="measure-svg-silhouette"
            viewBox={currentSvgView.vb}
            role="region"
            aria-label={isFa ? 'نقشه اندازه‌گیری‌های بدن' : 'Body Measurement Map'}
          >
            {/* Ambient Silhouette Glow Filter */}
            <defs>
              <filter id="pin-glow" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
              <linearGradient id="pin-badge-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#1e1b4b" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#0f172a" stopOpacity="0.95" />
              </linearGradient>
            </defs>

            {/* Inert Silhouette Paths */}
            {INERT.map(slug =>
              (currentSvgView.p[slug] || []).map((d, i) => (
                <path key={'inert-' + slug + i} className="bm-sil measure-body-inert" d={d} />
              ))
            )}

            {/* Muscle Silhouette Paths */}
            {MUSCLES.map(slug => {
              const isHighlighted = activeMusclesSet.has(slug)
              return (currentSvgView.p[slug] || []).map((d, i) => (
                <path
                  key={'muscle-' + slug + i}
                  className={`bm-m ${isHighlighted ? 'measure-m-active' : 'measure-m-idle'}`}
                  d={d}
                />
              ))
            })}

            {/* Interactive Measurement Hotspot Pins & Floating Badges */}
            {currentHotspots.map((spot, idx) => {
              const isSelected = spot.key === activeKey
              const entry = todayEntry || latestEntry
              const rawVal = propMeasurements && propMeasurements[spot.key] != null
                ? propMeasurements[spot.key]
                : (entry && entry[spot.key] != null ? entry[spot.key] : null)
              const loggedVal = rawVal != null ? toMeasurementDisplay(rawVal, S.unit) : null

              const badgeX = spot.x + (spot.badgeDx || 45)
              const badgeY = spot.y + (spot.badgeDy || -12)

              return (
                <g
                  key={'spot-' + spot.key + (spot.side || '') + idx}
                  className={`measure-hotspot-group ${isSelected ? 'is-selected' : ''}`}
                  onClick={() => onSelectMetric(spot.key)}
                  style={{ cursor: 'pointer' }}
                >
                  {/* Invisible generous click target for phones */}
                  <circle cx={spot.x} cy={spot.y} r="32" fill="transparent" />

                  {/* Pulsing Outer Halo when active */}
                  <circle
                    cx={spot.x}
                    cy={spot.y}
                    r={isSelected ? '22' : '15'}
                    className={`measure-pin-halo ${isSelected ? 'halo-pulse' : ''}`}
                  />

                  {/* Pin Core */}
                  <circle
                    cx={spot.x}
                    cy={spot.y}
                    r={isSelected ? '9' : '6.5'}
                    className="measure-pin-core"
                  />
                  <circle
                    cx={spot.x}
                    cy={spot.y}
                    r={isSelected ? '4' : '2.5'}
                    fill="#ffffff"
                  />

                  {/* Connecting Line between Pin and Value Badge */}
                  {loggedVal != null && (
                    <line
                      x1={spot.x}
                      y1={spot.y}
                      x2={badgeX + (spot.badgeDx > 0 ? 0 : 54)}
                      y2={badgeY + 12}
                      className="measure-pin-connector"
                    />
                  )}

                  {/* Floating Measurement Value Badge Pill */}
                  {loggedVal != null && (
                    <g transform={`translate(${badgeX}, ${badgeY})`} className="measure-badge-pill-group">
                      <rect
                        width="54"
                        height="24"
                        rx="12"
                        ry="12"
                        className={`measure-badge-pill-bg ${isSelected ? 'selected' : ''}`}
                      />
                      <text
                        x="27"
                        y="16"
                        textAnchor="middle"
                        className="measure-badge-pill-text"
                      >
                        {isFa ? toPersianDigits(fmtNum(loggedVal)) : fmtNum(loggedVal)}
                      </text>
                    </g>
                  )}
                </g>
              )
            })}
          </svg>
        ) : (
          <div className="bm-ph" style={{ height: 260 }} aria-hidden="true" />
        )}
      </div>

      {/* Quick Interactive Measurement Entry Bar */}
      <div className="measure-quick-card">
        <div className="measure-quick-top">
          <div className="measure-quick-label-side">
            <span className="card-icon-squircle mini amber" style={{ width: 30, height: 30, borderRadius: 9 }}>
              <Icon name="ruler" />
            </span>
            <div>
              <div className="measure-quick-field-name">
                {isFa
                  ? (currentHotspots.find(h => h.key === activeKey)?.labelFa || t(activeField.label))
                  : t(activeField.label)}
              </div>
              <div className="measure-quick-field-prev">
                {currentDisplayVal != null ? (
                  <span>
                    {isFa ? 'آخرین اندازه ثبت‌شده: ' : t('Latest: ')}
                    <strong>{isFa ? toPersianDigits(fmtNum(currentDisplayVal)) : fmtNum(currentDisplayVal)} {displayUnit}</strong>
                  </span>
                ) : (
                  <span>{isFa ? 'هنوز اندازه‌ای ثبت نشده است' : t('No measurement yet')}</span>
                )}
              </div>
            </div>
          </div>

          {/* Next Button */}
          <button
            type="button"
            className="measure-quick-next-btn"
            onClick={handleNextPart}
            title={isFa ? 'عضو بعدی' : 'Next part'}
          >
            <span>{isFa ? 'قسمت بعدی' : t('Next')}</span>
            <Icon name="chevronLeft" style={{ transform: isFa ? 'none' : 'rotate(180deg)', fontSize: 13 }} />
          </button>
        </div>

        {/* Stepper & Number Controls */}
        <div className="measure-quick-controls">
          <div className="measure-stepper-row">
            <button
              type="button"
              className="measure-step-btn"
              onClick={() => adjustStep(-1)}
              aria-label="-1"
            >
              {isFa ? '-۱' : '-1'}
            </button>
            <button
              type="button"
              className="measure-step-btn"
              onClick={() => adjustStep(-0.5)}
              aria-label="-0.5"
            >
              {isFa ? '-۰.۵' : '-0.5'}
            </button>

            {/* Direct Input Field */}
            <div className="measure-input-wrapper">
              <input
                type="number"
                step="0.1"
                min="5"
                max="300"
                value={inputVal}
                placeholder={currentDisplayVal ? String(currentDisplayVal) : '0'}
                onChange={e => setInputVal(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') handleQuickSave()
                }}
                className="measure-quick-input"
              />
              <span className="measure-quick-unit">{displayUnit}</span>
            </div>

            <button
              type="button"
              className="measure-step-btn"
              onClick={() => adjustStep(+0.5)}
              aria-label="+0.5"
            >
              {isFa ? '+۰.۵' : '+0.5'}
            </button>
            <button
              type="button"
              className="measure-step-btn"
              onClick={() => adjustStep(+1)}
              aria-label="+1"
            >
              {isFa ? '+۱' : '+1'}
            </button>
          </div>

          {/* Bilateral Symmetrical Auto-Sync Option & Save Action */}
          <div className="measure-quick-bottom-bar">
            {isBilateral ? (
              <label className="measure-sync-both-label">
                <input
                  type="checkbox"
                  checked={syncBothSides}
                  onChange={e => setSyncBothSides(e.target.checked)}
                  className="measure-sync-checkbox"
                />
                <span>
                  {isFa ? 'همگام‌سازی چپ و راست' : t('Sync L & R')}
                </span>
              </label>
            ) : <div className="measure-quick-bottom-spacer" />}

            <div className="measure-quick-actions">
              <button
                type="button"
                onClick={handleQuickSave}
                disabled={isSaving || !inputVal.trim()}
                className="measure-quick-save-btn"
              >
                <Icon name="check" style={{ fontSize: 15 }} />
                <span>{isFa ? 'ثبت اندازه' : t('Save')}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
