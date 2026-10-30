import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import {
  MEASUREMENT_KEYS, emptyMeasurement, enabledMeasurementFields,
  fromMeasurementDisplay, measurementSeries, normalizeMeasurementEntry,
  normalizeMeasurementsState,
} from '@domains/workout/lib/history/measurements.js'
import { fmtDate, fmtNum } from '@shared/lib/i18n/format.js'
import { t } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits, isFaLang } from '@shared/lib/i18n/persian-date.js'
import LineChart from '@shared/ui/charts/LineChart.jsx'
import Icon from '@shared/ui/Icon.jsx'
import PageHeader from '@shared/ui/PageHeader.jsx'
import { Button, Segmented } from '@shared/ui/controls.jsx'
import { confirmSheet } from '@app/sheets.jsx'
import MeasurementsShareDialog from './dialogs/MeasurementsShareDialog.jsx'
import MeasurementsInfoDialog from './dialogs/MeasurementsInfoDialog.jsx'
import BodyMeasurementMap from '@domains/stats/components/BodyMeasurementMap.jsx'
import FeatureUnlockGate from '@shared/ui/FeatureUnlockGate.jsx'
import MeasurementsGoalCard from './components/MeasurementsGoalCard.jsx'
import { BODY_METRIC_TARGETS, getBilateralCounterpart, formatSolarDateSlash } from '@domains/stats/lib/body-metrics.js'
import {
  fieldUnit, shownValue, measurementFieldsAvailable, targetLatest, measurementZones,
  filterMeasurementFields, measurementRangeStats, measurementFieldIcon, measurementSummaryMetrics,
  measurementSymmetry, measurementZoneStyle,
} from '@domains/stats/lib/measurements-model.js'
import { QuickMeasureModal } from './components/QuickMeasureModal.jsx'
import { MeasurementLog } from './components/MeasurementLog.jsx'
import { ManageMeasurements } from './components/ManageMeasurements.jsx'
import { toast, update } from './measurements-store.js'

export function measurementLogSheet(sourceDate = null) {
  return useUI.getState().openSheet(close => <MeasurementLog sourceDate={sourceDate} close={close} />)
}

export function manageMeasurementsSheet() {
  return useUI.getState().openSheet(close => <ManageMeasurements close={close} />)
}

export default function Measurements() {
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

  return <div className="narrow">
    <PageHeader
      title={t('Body measurements')}
      subtitle={t('Circumference & composition')}
      icon="ruler"
      iconColor="purple"
      onBack={() => (window.history.length > 1 ? nav(-1) : nav('/stats'))}
      onShare={() => setShowShareDialog(true)}
      shareTitle={isFa ? 'اشتراک‌گذاری کارنامه سایز' : 'Share measurements'}
      onInfo={() => setShowInfoDialog(true)}
      infoTitle={isFa ? 'راهنمای علمی سایزگیری و ابعاد بدنی' : 'Measurements & symmetry guide'}
      actions={
        <button
          type="button"
          className="iconbtn"
          onClick={manageMeasurementsSheet}
          aria-label={t('Choose measurements')}
          title={t('Choose measurements')}
        >
          <Icon name="gear" />
        </button>
      }
    />

    {/* Feature Unlock Gate if user skipped measurements in questionnaire */}
    {(!S.measurements || !S.measurements.length) && (
      <FeatureUnlockGate
        featureName={isFa ? 'سایز و ابعاد بدن' : 'Body Measurements'}
        featureBadge={isFa ? 'نیاز به ثبت اولیه' : 'Setup Required'}
        icon="ruler"
        title={isFa ? 'ثبت اولین سایز برای فعال‌سازی نقشه آناتومی' : 'Log First Measurement'}
        description={isFa
          ? 'در پرسشنامه ثبت سایزها را رد کرده بودید. اکنون با ثبت اولین سایز (مثلاً دور بازو یا کمر)، نقشه آناتومی و نمودار پیشرفت سایز فعال می‌شود.'
          : 'You skipped body measurements in the questionnaire. Log your first measurement to unlock the body map.'}
        options={[
          { value: 'waist', label: isFa ? 'دور کمر' : 'Waist', icon: 'shield' },
          { value: 'upperArmRight', label: isFa ? 'دور بازو' : 'Arms', icon: 'dumbbell' },
          { value: 'chest', label: isFa ? 'دور سینه' : 'Chest', icon: 'sparkles' },
        ]}
        defaultValue="waist"
        unlockText={isFa ? 'ثبت اولین سایز و آنلاک نقشه' : 'Log Size & Unlock'}
        onUnlock={() => {
          measurementLogSheet()
        }}
      />
    )}

    {/* Goal Circumference & Target BFP Card */}
    <MeasurementsGoalCard onSelectMetric={handleMetricSelect} />

    {/* Golden Ratio Specialized Milestone Cards */}
    {recent.length > 0 && (
      <div className="measure-summary-grid">
        {summaryMetrics.map(m => {
          const isSelected = key === m.key
          return (
            <div
              key={m.key}
              className={`measure-summary-card ${isSelected ? 'active-selected' : ''}`}
              onClick={() => {
                if (!m.nonSelectable) handleMetricSelect(m.key)
                else measurementLogSheet()
              }}
            >
              <div className="measure-summary-top">
                <div className={`measure-summary-icon ${m.color}`}>
                  <Icon name={m.icon} />
                </div>
                {m.delta != null && m.delta !== 0 ? (
                  <span className={`measure-summary-delta ${m.delta < 0 ? 'down' : 'up'}`}>
                    {m.delta > 0 ? '+' : ''}{isFa ? toPersianDigits(fmtNum(m.delta)) : fmtNum(m.delta)}
                  </span>
                ) : (
                  <span className="measure-summary-delta">
                    {m.val != null ? (isFa ? 'ثبت‌شده' : 'Active') : (isFa ? 'بدون داده' : 'No data')}
                  </span>
                )}
              </div>
              <div className="measure-summary-val-row">
                <span className="measure-summary-num">
                  {m.val != null ? (isFa ? toPersianDigits(fmtNum(m.val)) : fmtNum(m.val)) : '–'}
                </span>
                {m.unit && <span className="measure-summary-unit">{m.unit}</span>}
              </div>
              <span className="measure-summary-lbl">{m.label}</span>
            </div>
          )
        })}
      </div>
    )}

    {/* View Mode & Unit Controls Bar */}
    <div className="measure-mode-bar">
      {/* Switch between Interactive Body Map and 16-field Grid */}
      <div className="measure-mode-tabs" role="tablist" aria-label={isFa ? 'حالت نمایش اندازه‌ها' : 'View Mode'}>
        <button
          type="button"
          role="tab"
          aria-selected={viewMode === 'visual'}
          onClick={() => setViewMode('visual')}
          className={`measure-mode-tab ${viewMode === 'visual' ? 'active' : ''}`}
        >
          <Icon name="figureRun" style={{ fontSize: 14 }} />
          <span>{isFa ? 'نقشه دیداری بدن' : 'Body Map'}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={viewMode === 'fields'}
          onClick={() => setViewMode('fields')}
          className={`measure-mode-tab ${viewMode === 'fields' ? 'active' : ''}`}
        >
          <Icon name="grid" style={{ fontSize: 14 }} />
          <span>{isFa ? 'نمای فیلدی ۱۶ عضله' : 'All Fields (16)'}</span>
        </button>
      </div>

      {/* Right side: Tape guide button + Metric/Imperial toggle */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setShowInfoDialog(true)}
          className="p-1.5 sm:px-3 sm:py-1.5 rounded-full border border-purple-500/30 text-purple-600 dark:text-purple-300 bg-purple-500/10 hover:bg-purple-500/20 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all"
          title={isFa ? 'راهنمای نحوه و محل دقیق مترکشی ۱۶ عضو' : 'Tape Measurement Guide'}
        >
          <Icon name="info" style={{ fontSize: 13 }} />
          <span className="hidden sm:inline">{isFa ? 'راهنمای اندازه‌گیری' : 'Guide'}</span>
        </button>

        <div className="measure-unit-toggle">
          <button
            type="button"
            onClick={() => handleUnitChange('kg')}
            className={`measure-unit-btn ${S.unit !== 'lb' ? 'active' : ''}`}
          >
            {isFa ? 'متریک' : 'Metric'}
          </button>
          <button
            type="button"
            onClick={() => handleUnitChange('lb')}
            className={`measure-unit-btn ${S.unit === 'lb' ? 'active' : ''}`}
          >
            {isFa ? 'ایمپریال' : 'Imperial'}
          </button>
        </div>
      </div>
    </div>

    {/* Primary Anatomical Section: Body Map or 16-Field Grid based on Active Tab */}
    {viewMode === 'visual' ? (
      <BodyMeasurementMap
        selected={key}
        onSelectMetric={handleMetricSelect}
        onOpenGuide={() => setShowInfoDialog(true)}
      />
    ) : (
      <div className="measure-target-grid">
        {BODY_METRIC_TARGETS.map(item => {
          const isSelected = key === item.storageKey
          const latestData = targetLatest(S, item)
          const unitLabel = S.unit === 'lb'
            ? (item.isWeight ? (isFa ? 'پوند' : 'lb') : (isFa ? 'اینچ' : 'in'))
            : (item.isWeight ? (isFa ? 'کیلوگرم' : 'kg') : (isFa ? 'سانتی‌متر' : 'cm'))

          return (
            <div
              key={item.id}
              onClick={() => handleTargetCardClick(item)}
              className={`measure-target-card ${isSelected ? 'is-selected' : ''}`}
            >
              {/* Top: English ID & Persian Name */}
              <div className="measure-target-card-top">
                <div>
                  <div className="measure-target-card-slug">{item.nameEn}</div>
                  <div className="measure-target-card-title">{item.nameFa}</div>
                </div>
                <span className="measure-target-card-icon">
                  <Icon name={item.icon || 'ruler'} style={{ fontSize: 13 }} />
                </span>
              </div>

              {/* Middle: Latest recorded date & value */}
              <div className="measure-target-card-body">
                {latestData ? (
                  <div>
                    <div className="measure-target-card-date">
                      {isFa ? formatSolarDateSlash(latestData.date) : fmtDate(latestData.date, false)}
                    </div>
                    <div className="measure-target-card-val">
                      {isFa ? toPersianDigits(fmtNum(latestData.displayVal)) : fmtNum(latestData.displayVal)}
                      <span className="measure-target-card-unit">{unitLabel}</span>
                    </div>
                  </div>
                ) : (
                  <div className="measure-target-card-empty">
                    {isFa ? 'اندازه ای ثبت نشده' : 'No measurement recorded'}
                  </div>
                )}
              </div>

              {/* Bottom: Measure CTA */}
              <button
                type="button"
                onClick={e => {
                  e.stopPropagation()
                  openQuickMeasureModal(item)
                }}
                className="measure-target-card-btn"
              >
                <Icon name="plus" style={{ fontSize: 12 }} />
                <span>{isFa ? 'اندازه‌گیری' : 'Measure'}</span>
              </button>
            </div>
          )
        })}
      </div>
    )}

    {/* Specialized Analytics & Trends Section */}
    <div className="measure-analytics-section">
      <div className="measure-section-header">
        <div className="measure-section-title-wrap">
          <span className={`card-icon-squircle mini ${zoneStyle.squircle}`}>
            <Icon name={zoneStyle.icon} />
          </span>
          <div>
            <h4 className="measure-section-title">
              {isFa ? 'تحلیل روند و نمودار' : t('Trends & Progress')}
            </h4>
            <span className="measure-section-sub">
              {field ? t(field.label) : ''}
            </span>
          </div>
        </div>
        <button
          type="button"
          className="measure-log-all-btn"
          onClick={() => measurementLogSheet()}
        >
          <Icon name="plus" style={{ fontSize: 13 }} />
          <span>{isFa ? 'ثبت کامل' : t('Log all')}</span>
        </button>
      </div>

      {/* Anatomical Zone Filter Pills */}
      {availableZones.length > 1 && (
        <div className="measure-zone-tabs">
          {availableZones.map(z => {
            const isActive = activeZone === z.id
            return (
              <button
                key={z.id}
                type="button"
                className={`measure-zone-pill ${isActive ? 'active' : ''}`}
                onClick={() => handleZoneChange(z.id)}
              >
                <Icon name={z.icon} style={{ fontSize: 13 }} />
                <span>{z.label}</span>
              </button>
            )
          })}
        </div>
      )}

      {/* Single-Row Horizontal Scroll Strip for Active Zone Chips (Decluttered) */}
      {filteredFields.length > 0 && (
        <div className="measure-chips-scroll">
          {filteredFields.map(f => {
            const isActive = key === f.key
            return (
              <button
                key={f.key}
                type="button"
                onClick={() => setSelected(f.key)}
                className={`measure-chip-item ${isActive ? 'active' : ''}`}
              >
                <Icon name={measurementFieldIcon(f)} style={{ fontSize: 13.5 }} />
                <span>{t(f.label)}</span>
              </button>
            )
          })}
        </div>
      )}

      {/* Hero Active Measurement Card */}
      <div className={`card ${zoneStyle.glow} card-spec`}>
        <div className="row between" style={{ marginBottom: 12, alignItems: 'center' }}>
          <div className="row" style={{ gap: 12, alignItems: 'center' }}>
            <span className={`card-icon-squircle ${zoneStyle.squircle} mini`}>
              <Icon name={zoneStyle.icon} />
            </span>
            <div>
              <div className="muted small">{field ? t(field.label) : t('Body measurements')}</div>
              <div className="big" style={{ marginTop: 2, display: 'flex', alignItems: 'baseline', gap: 6, flexWrap: 'wrap' }}>
                <span style={{ fontWeight: 800, fontSize: 26, fontVariantNumeric: 'tabular-nums' }}>
                  {latest ? (isFa ? toPersianDigits(fmtNum(latest.y)) : fmtNum(latest.y)) : '–'}
                </span>
                <span className="muted" style={{ fontSize: '1rem', fontWeight: 500 }}>{unit}</span>
                {delta != null && delta !== 0 && (
                  <span
                    style={{
                      fontSize: 12,
                      fontWeight: 700,
                      marginInlineStart: 4,
                      padding: '2px 8px',
                      borderRadius: 99,
                      background: delta < 0 ? 'rgba(16,185,129,0.12)' : 'rgba(139,92,246,0.12)',
                      color: delta < 0 ? '#10b981' : '#8b5cf6',
                    }}
                  >
                    {delta > 0 ? '+' : ''}{isFa ? toPersianDigits(fmtNum(delta)) : fmtNum(delta)} {unit}
                  </span>
                )}
                {totalDelta != null && totalDelta !== 0 && (
                  <span
                    className="measure-total-badge"
                    title={isFa ? 'تغییر کل از ابتدا' : 'Total change'}
                  >
                    {isFa ? 'تغییر کل: ' : t('Total: ')}
                    {totalDelta > 0 ? '+' : ''}{isFa ? toPersianDigits(fmtNum(totalDelta)) : fmtNum(totalDelta)} {unit}
                  </span>
                )}
              </div>
            </div>
          </div>
          <Button size="sm" icon="plus" onClick={() => measurementLogSheet()}>{t('Log')}</Button>
        </div>

        {/* Bilateral Symmetry Pill if viewing bilateral pair */}
        {symmetryData && (
          <div className="measure-symmetry-pill">
            <div className="measure-symmetry-sides">
              <span className="card-icon-squircle mini blue" style={{ width: 28, height: 28, borderRadius: 8, fontSize: 13 }}>
                <Icon name="sides" />
              </span>
              <span>
                {isFa ? 'تقارن راست و چپ:' : t('L/R symmetry:')}{' '}
                <strong>{isFa ? 'چپ' : 'L'}: {isFa ? toPersianDigits(fmtNum(symmetryData.leftVal)) : fmtNum(symmetryData.leftVal)} {unit}</strong>
                {' · '}
                <strong>{isFa ? 'راست' : 'R'}: {isFa ? toPersianDigits(fmtNum(symmetryData.rightVal)) : fmtNum(symmetryData.rightVal)} {unit}</strong>
              </span>
            </div>
            <span className={`measure-symmetry-ratio ${symmetryData.isBalanced ? '' : 'imbalanced'}`}>
              {symmetryData.isBalanced ? '● ' : '▲ '}
              {isFa ? toPersianDigits(fmtNum(symmetryData.ratio)) + '٪' : fmtNum(symmetryData.ratio) + '%'}
            </span>
          </div>
        )}

        <div style={{ marginTop: 10 }}>
          <Segmented className="seg-range" value={range} onChange={setRange}
            options={[{ value: 30, label: '1M' }, { value: 90, label: '3M' }, { value: 365, label: '1Y' }, { value: 0, label: t('All') }]} />
        </div>

        {/* Range Stats summary (Min, Avg, Max) */}
        {rangeStats && points.length > 1 && (
          <div className="measure-range-stats">
            <div className="measure-stat-item">
              <span className="measure-stat-label">{isFa ? 'کمترین' : t('Min')}</span>
              <span className="measure-stat-val">{isFa ? toPersianDigits(fmtNum(rangeStats.min)) : fmtNum(rangeStats.min)} {unit}</span>
            </div>
            <div className="measure-stat-sep" />
            <div className="measure-stat-item">
              <span className="measure-stat-label">{isFa ? 'میانگین' : t('Avg')}</span>
              <span className="measure-stat-val">{isFa ? toPersianDigits(fmtNum(rangeStats.avg)) : fmtNum(rangeStats.avg)} {unit}</span>
            </div>
            <div className="measure-stat-sep" />
            <div className="measure-stat-item">
              <span className="measure-stat-label">{isFa ? 'بیشترین' : t('Max')}</span>
              <span className="measure-stat-val">{isFa ? toPersianDigits(fmtNum(rangeStats.max)) : fmtNum(rangeStats.max)} {unit}</span>
            </div>
          </div>
        )}

        <div className="chart" style={{ marginTop: 10 }}>
          <LineChart points={points} h={170} unit={unit} color={zoneStyle.color} />
        </div>
      </div>
    </div>

    {!available.length && <div className="card card-spec-empty">
      <div className="card-spec-empty-icon purple"><Icon name="ruler" /></div>
      <div className="card-spec-empty-title">{t('No measurements yet')}</div>
      <div className="card-spec-empty-sub">{t('Choose the measurements you want to track, then log your first check-in.')}</div>
      <Button icon="plus" onClick={manageMeasurementsSheet}>{t('Choose measurements')}</Button>
    </div>}

    <div className="row between" style={{ margin: '22px 2px 10px', alignItems: 'center' }}>
      <h4 className="sec" style={{ margin: 0 }}>{t('Measurement history')}</h4>
      <Button size="sm" variant="ghost" icon="gear" onClick={manageMeasurementsSheet}>{t('Fields')}</Button>
    </div>
    {recent.length ? <div className="list">{recent.map(entry => {
      const count = MEASUREMENT_KEYS.filter(k => entry[k] != null).length + (entry.other || []).filter(o => o.value != null).length
      const previewFields = enabledMeasurementFields(S).map(f => ({ field: f, value: shownValue(entry, f, S.unit) })).filter(x => x.value != null).slice(0, 4)
      return <div className="card measure-history" key={entry.d}>
        <div className="row between">
          <div>
            <b>{fmtDate(entry.d, true)}</b>
            <div className="small dim" style={{ marginTop: 2 }}>{t(count === 1 ? '{0} measurement' : '{0} measurements', count)}</div>
          </div>
          <div className="row" style={{ gap: 4 }}>
            <button className="iconbtn" onClick={() => measurementLogSheet(entry.d)} aria-label={t('Edit')}><Icon name="pencil" /></button>
            <button className="iconbtn" style={{ color: 'var(--red)' }} onClick={() => remove(entry)} aria-label={t('Delete')}><Icon name="trash" /></button>
          </div>
        </div>
        {previewFields.length > 0 && (
          <div className="measure-preview" style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
            {previewFields.map(({ field: f, value }) => (
              <span key={f.key} className="measure-chip-item" style={{ fontSize: 11.5, padding: '4px 10px', borderRadius: 8 }}>
                <span>{t(f.label)}:</span> <b>{isFa ? toPersianDigits(fmtNum(value)) : fmtNum(value)} {fieldUnit(f, S.unit)}</b>
              </span>
            ))}
          </div>
        )}
      </div>
    })}</div> : (
      <div className="card card-spec-empty" style={{ margin: '10px 0' }}>
        <div className="card-spec-empty-icon purple"><Icon name="ruler" /></div>
        <div className="card-spec-empty-title">{t('No measurements yet')}</div>
        <div className="card-spec-empty-sub">{t('Fill only what you measured today. Empty fields stay empty.')}</div>
        <Button icon="plus" onClick={() => measurementLogSheet()}>{t('Log measurements')}</Button>
      </div>
    )}

    {/* Share Dialog */}
    <MeasurementsShareDialog
      isOpen={showShareDialog}
      onClose={() => setShowShareDialog(false)}
      waist={summaryMetrics[0]?.val}
      arm={summaryMetrics[1]?.val}
      chest={summaryMetrics[2]?.val}
      bodyFat={summaryMetrics[3]?.key === 'bodyFat' ? summaryMetrics[3].val : null}
      unit={S?.unit === 'lb' ? 'in' : 'cm'}
      onCopySuccess={msg => toast(msg)}
    />

    {/* Info Science Dialog */}
    <MeasurementsInfoDialog
      isOpen={showInfoDialog}
      onClose={() => setShowInfoDialog(false)}
    />

    {/* Quick Measure Modal */}
    {activeModalItem && (
      <QuickMeasureModal
        item={activeModalItem}
        initialVal={targetLatest(S, activeModalItem)?.displayVal}
        isImperial={S.unit === 'lb'}
        isFa={isFa}
        onClose={() => setActiveModalItem(null)}
        onSave={handleSaveQuickModal}
        S={S}
      />
    )}
  </div>
}
