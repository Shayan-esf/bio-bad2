import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import {
  emptyMeasurement,
  fromMeasurementDisplay, measurementSeries, normalizeMeasurementEntry,
  normalizeMeasurementsState,
} from '@domains/workout/lib/history/measurements.js'
import { fmtDate, fmtNum } from '@shared/lib/i18n/format.js'
import { t } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits, isFaLang } from '@shared/lib/i18n/persian-date.js'
import { confirmSheet } from '@app/sheets.jsx'
import {
  toastMeasurements as toast,
  updateMeasurements as update,
} from '@domains/stats/index.js'
import { getBilateralCounterpart } from '@domains/stats/lib/body-metrics.js'
import {
  measurementFieldsAvailable, measurementZones,
  filterMeasurementFields, measurementRangeStats, measurementSummaryMetrics,
  measurementSymmetry, measurementZoneStyle,
} from '@domains/stats/lib/measurements-model.js'

export function useMeasurements({}) {
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const [range, setRange] = useState(90)
  const [showShareDialog, setShowShareDialog] = useState(false)
  const [showInfoDialog, setShowInfoDialog] = useState(false)
  const [viewMode, setViewMode] = useState('visual') // 'visual' | 'fields'
  const isFa = isFaLang()

  const [activeModalItem, setActiveModalItem] = useState(null)

  const handleUnitChange = nextUnit => {
    update(state => {
      state.unit = nextUnit
    })
  }

  const available = useMemo(() => measurementFieldsAvailable(S), [S])

  const handleTargetCardClick = item => {
    setSelected(item.storageKey)
    if (item.group && availableZones.some(z => z.id === item.group)) {
      setActiveZone(item.group)
    }
  }

  const openQuickMeasureModal = item => {
    setActiveModalItem(item)
  }

  const handleSaveQuickModal = ({ date, num, syncBoth }) => {
    if (!activeModalItem) return
    const targetKey = activeModalItem.storageKey
    const isImperial = S.unit === 'lb'

    let canonicalValue
    if (activeModalItem.isWeight) {
      canonicalValue = isImperial ? Math.round((num / 2.20462) * 10) / 10 : num
    } else {
      canonicalValue = isImperial ? fromMeasurementDisplay(num, 'lb') : num
    }

    update(state => {
      let entry = state.measurements.find(e => e.d === date)
      if (!entry) {
        entry = emptyMeasurement(date, state.customMeasurements)
        state.measurements.push(entry)
      } else {
        entry = normalizeMeasurementEntry(entry, state.customMeasurements)
        const idx = state.measurements.findIndex(e => e.d === date)
        if (idx >= 0) state.measurements[idx] = entry
      }

      entry[targetKey] = canonicalValue

      if (activeModalItem.isWeight) {
        state.bodyweight = state.bodyweight || []
        const bwIndex = state.bodyweight.findIndex(b => b.d === date)
        if (bwIndex >= 0) {
          state.bodyweight[bwIndex].w = canonicalValue
          state.bodyweight[bwIndex].t = Date.now()
        } else {
          state.bodyweight.push({ d: date, w: canonicalValue, t: Date.now() })
        }
        if (state.profile) {
          state.profile.weightKg = canonicalValue
        }
      }

      if (activeModalItem.isHeight) {
        if (state.profile) {
          state.profile.heightCm = canonicalValue
        }
      }

      if (syncBoth && activeModalItem.side) {
        const pairKey = getBilateralCounterpart(targetKey)
        if (pairKey) {
          entry[pairKey] = canonicalValue
        }
      }

      entry.t = Date.now()
      normalizeMeasurementsState(state)
    })

    setActiveModalItem(null)
    const unitText = isImperial
      ? (activeModalItem.isWeight ? (isFa ? 'پوند' : 'lb') : (isFa ? 'اینچ' : 'in'))
      : (activeModalItem.isWeight ? (isFa ? 'کیلوگرم' : 'kg') : (isFa ? 'سانتی‌متر' : 'cm'))
    toast(isFa ? `اندازه ${activeModalItem.nameFa} (${toPersianDigits(fmtNum(num))} ${unitText}) با موفقیت ثبت شد` : 'Measurement saved')
  }

  const availableZones = useMemo(() => measurementZones(available, isFa), [available, isFa])

  const [activeZone, setActiveZone] = useState(() => {
    const presentGroups = new Set(available.map(f => f.group))
    if (presentGroups.has('Torso')) return 'Torso'
    return available[0]?.group || 'all'
  })

  const filteredFields = useMemo(() => filterMeasurementFields(available, activeZone), [available, activeZone])

  const fallback = available.find(f => f.key === 'waist')?.key || available[0]?.key || null
  const [selected, setSelected] = useState(fallback)
  const key = available.some(f => f.key === selected) ? selected : fallback
  const field = available.find(f => f.key === key)
  const points = key ? measurementSeries(S, key, range) : []
  const unit = key === 'bodyFat'
    ? '%'
    : (key === 'weight'
      ? (S.unit === 'lb' ? (isFa ? 'پوند' : 'lb') : (isFa ? 'کیلوگرم' : 'kg'))
      : (S.unit === 'lb' ? (isFa ? 'اینچ' : 'in') : (isFa ? 'سانتی‌متر' : 'cm')))
  const all = key ? measurementSeries(S, key) : []
  const latest = all.at(-1)
  const previous = all.at(-2)
  const delta = latest && previous ? Math.round((latest.y - previous.y) * 10) / 10 : null
  const totalDelta = all.length > 1 && latest ? Math.round((latest.y - all[0].y) * 10) / 10 : null

  const rangeStats = useMemo(() => measurementRangeStats(points), [points])

  const recent = [...S.measurements].reverse()

  const remove = entry => confirmSheet({
    title: t('Delete measurements?'),
    message: t('Deletes the measurements logged on {0}.', fmtDate(entry.d, true)),
    confirmText: t('Delete'), danger: true,
    onConfirm: () => { update(state => { state.measurements = state.measurements.filter(e => e.d !== entry.d) }); toast(t('Measurements deleted')) },
  })

  const summaryMetrics = useMemo(
    () => measurementSummaryMetrics(S.measurements, S.unit, isFa),
    [S.measurements, S.unit, isFa],
  )

  const symmetryData = useMemo(
    () => measurementSymmetry({ latest, measurements: S.measurements, unit: S.unit, key, isFa }),
    [latest, S.measurements, S.unit, key, isFa],
  )

  const zoneStyle = useMemo(() => measurementZoneStyle(field), [field])

  const handleZoneChange = (zoneId) => {
    setActiveZone(zoneId)
    const inZone = zoneId === 'all' ? available : available.filter(f => f.group === zoneId)
    if (inZone.length && !inZone.some(f => f.key === key)) {
      setSelected(inZone[0].key)
    }
  }

  const handleMetricSelect = (targetKey) => {
    if (!available.some(f => f.key === targetKey)) return
    setSelected(targetKey)
    const targetField = available.find(f => f.key === targetKey)
    if (targetField && availableZones.some(z => z.id === targetField.group)) {
      setActiveZone(targetField.group)
    }
  }

  return {
    nav,
    S,
    isFa,
    range,
    setRange,
    showShareDialog,
    setShowShareDialog,
    showInfoDialog,
    setShowInfoDialog,
    viewMode,
    setViewMode,
    activeModalItem,
    setActiveModalItem,
    handleUnitChange,
    available,
    handleTargetCardClick,
    openQuickMeasureModal,
    handleSaveQuickModal,
    availableZones,
    activeZone,
    filteredFields,
    setSelected,
    key,
    field,
    points,
    unit,
    latest,
    delta,
    totalDelta,
    rangeStats,
    recent,
    remove,
    summaryMetrics,
    symmetryData,
    zoneStyle,
    handleZoneChange,
    handleMetricSelect,
  }
}