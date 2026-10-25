import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../../store/core/useStore.js'
import { useUI } from '../../store/ui/useUI.js'
import {
  MEASUREMENT_FIELDS, MEASUREMENT_KEYS, emptyMeasurement, enabledMeasurementFields,
  fromMeasurementDisplay, latestMeasurement, measurementEntryHasValues,
  measurementSeries, measurementUnit, measurementValue, normalizeMeasurementEntry,
  toMeasurementDisplay, normalizeMeasurementsState,
} from '../../lib/history/measurements.js'
import { fmtDate, fmtNum, todayISO, uid } from '../../lib/i18n/format.js'
import { t } from '../../lib/i18n/i18n.js'
import { toPersianDigits, isFaLang } from '../../lib/i18n/persian-date.js'
import LineChart from '../../components/charts/LineChart.jsx'
import Icon from '../../components/ui/Icon.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'
import { Button, NumberField, Section, Segmented, SelectRow, Switch, TextField } from '../../components/ui/controls.jsx'
import { confirmSheet } from '../../sheets.jsx'
import MeasurementsShareDialog from './dialogs/MeasurementsShareDialog.jsx'
import MeasurementsInfoDialog from './dialogs/MeasurementsInfoDialog.jsx'
import BodyMeasurementMap from './components/BodyMeasurementMap.jsx'

// Every write leaves the list in its one-entry-per-day shape (normalizeMeasurementsState).
const update = (fn, ...rest) => useStore.getState().update(s => { fn(s); normalizeMeasurementsState(s) }, ...rest)
const toast = message => useUI.getState().toast(message)

const fieldUnit = (field, profileUnit) => field.key === 'bodyFat' ? '%' : measurementUnit(profileUnit)
const shownValue = (entry, field, profileUnit) => {
  const value = measurementValue(entry, field.key)
  if (value == null) return null
  return field.key === 'bodyFat' ? value : toMeasurementDisplay(value, profileUnit)
}

function MeasurementLog({ sourceDate, close }) {
  const S = useStore(s => s.S)
  const source = sourceDate ? S.measurements.find(e => e.d === sourceDate) : null
  const enabled = enabledMeasurementFields(S)
  const fields = [...enabled]
  // Editing must expose populated fields even if the user disabled them after logging.
  if (source) {
    for (const f of MEASUREMENT_FIELDS) {
      if (source[f.key] != null && !fields.some(x => x.key === f.key)) fields.push(f)
    }
    for (const o of source.other || []) {
      if (o.value != null && !fields.some(x => x.key === 'other:' + o.id)) {
        fields.push({ key: 'other:' + o.id, label: o.name, custom: true, group: 'Other' })
      }
    }
  }
  const [date, setDate] = useState(source?.d || todayISO())
  const [values, setValues] = useState(() => Object.fromEntries(fields.map(f => [f.key, shownValue(source, f, S.unit)])))

  const save = () => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date > todayISO()) { toast(t('Choose a valid date')); return }
    if (date !== sourceDate && S.measurements.some(e => e.d === date)) {
      toast(t('That date already has measurements. Edit it instead.')); return
    }
    const base = source ? normalizeMeasurementEntry(source, S.customMeasurements) : emptyMeasurement(date, S.customMeasurements)
    base.d = date
    base.t = source && date === source.d ? source.t : (date === todayISO() ? Date.now() : new Date(date + 'T12:00:00').getTime())
    for (const field of fields) {
      const raw = values[field.key]
      const value = raw == null || raw === 0 ? null : Math.round(+raw * 10) / 10
      if (field.key === 'bodyFat' && value > 100) { toast(t('Body fat must be between 0 and 100%.')); return }
      if (field.custom) {
        const item = base.other.find(o => o.id === field.key.slice(6))
        if (item) item.value = value == null ? null : fromMeasurementDisplay(value, S.unit)
      } else if (field.key === 'bodyFat') base.bodyFat = value
      else base[field.key] = value == null ? null : fromMeasurementDisplay(value, S.unit)
    }
    if (!measurementEntryHasValues(base)) { toast(t('Enter at least one measurement')); return }
    // `t` is when the check-in was last saved: the newer one of a day wins a sync merge, the
    // way a weigh-in's does. The chart places it by its date, not by this.
    base.t = Date.now()
    update(state => {
      if (sourceDate) state.measurements = state.measurements.filter(e => e.d !== sourceDate)
      state.measurements.push(base)
    })
    close()
    toast(t('Measurements saved'))
  }

  return <>
    <h3>{source ? t('Edit measurements') : t('Log measurements')}</h3>
    <div className="muted small" style={{ marginBottom: 12 }}>{t('Fill only what you measured today. Empty fields stay empty.')}</div>
    <label className="measure-date">
      <span>{t('Date')}</span>
      <input className="field" type="date" value={date} max={todayISO()} onChange={e => setDate(e.target.value)} />
    </label>
    {fields.length ? <div className="measure-form">
      {fields.map(field => <label className="measure-field" key={field.key}>
        <span>{t(field.label)}</span>
        <span className="measure-input">
          <NumberField nullable value={values[field.key]} onChange={value => setValues(v => ({ ...v, [field.key]: value }))} />
          <i>{fieldUnit(field, S.unit)}</i>
        </span>
      </label>)}
    </div> : <div className="empty small">{t('Choose at least one measurement first.')}</div>}
    <div style={{ height: 14 }} />
    <Button variant="primary" onClick={save} disabled={!fields.length}>{t('Save')}</Button>
    <div style={{ height: 8 }} />
    <Button variant="ghost" className="dim" onClick={close}>{t('Cancel')}</Button>
  </>
}

export function measurementLogSheet(sourceDate = null) {
  return useUI.getState().openSheet(close => <MeasurementLog sourceDate={sourceDate} close={close} />)
}

function ManageMeasurements({ close }) {
  const S = useStore(s => s.S)
  const [name, setName] = useState('')
  const groups = [...new Set(MEASUREMENT_FIELDS.map(f => f.group))]
  const toggleBuiltin = (key, on) => update(state => {
    const set = new Set(state.measurementEnabled || [])
    if (on) set.add(key); else set.delete(key)
    state.measurementEnabled = [...set]
  })
  const toggleCustom = (id, on) => update(state => {
    const item = state.customMeasurements.find(c => c.id === id)
    if (item) item.enabled = on
  })
  const add = () => {
    const clean = name.trim()
    if (!clean) return
    if (S.customMeasurements.some(c => c.name.toLowerCase() === clean.toLowerCase()) ||
      MEASUREMENT_FIELDS.some(f => f.label.toLowerCase() === clean.toLowerCase())) {
      toast(t('A custom measurement with that name already exists.')); return
    }
    update(state => { state.customMeasurements.push({ id: uid(), name: clean.slice(0, 60), enabled: true }) })
    setName('')
  }
  return <>
    <h3>{t('Choose measurements')}</h3>
    <div className="muted small" style={{ marginBottom: 12 }}>{t('Keep the logging form focused on the measurements you actually track.')}</div>
    {groups.map(group => <Section title={t(group)} key={group} className="measure-options">
      {MEASUREMENT_FIELDS.filter(f => f.group === group).map(field => <div className="lrow" key={field.key}>
        <span className="lrow-m"><span className="lrow-t">{t(field.label)}</span></span>
        <Switch checked={(S.measurementEnabled || []).includes(field.key)} onChange={on => toggleBuiltin(field.key, on)} />
      </div>)}
      {group === 'Other' && S.customMeasurements.map(field => <div className="lrow" key={field.id}>
        <span className="lrow-m"><span className="lrow-t">{field.name}</span><span className="lrow-s">{t('Custom')}</span></span>
        <Switch checked={field.enabled !== false} onChange={on => toggleCustom(field.id, on)} />
      </div>)}
    </Section>)}
    <div className="row" style={{ gap: 8, alignItems: 'stretch' }}>
      <TextField value={name} maxLength={60} placeholder={t('Custom measurement')} onChange={e => setName(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') add() }} />
      <Button icon="plus" onClick={add} disabled={!name.trim()}>{t('Add')}</Button>
    </div>
    <div style={{ height: 14 }} />
    <Button variant="primary" onClick={close}>{t('Done')}</Button>
  </>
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
  const isFa = isFaLang()

  const available = useMemo(() => {
    const out = enabledMeasurementFields(S)
    for (const field of MEASUREMENT_FIELDS) {
      if (latestMeasurement(S, field.key) && !out.some(f => f.key === field.key)) out.push(field)
    }
    for (const custom of S.customMeasurements || []) {
      const key = 'other:' + custom.id
      if (latestMeasurement(S, key) && !out.some(f => f.key === key)) out.push({ key, label: custom.name, custom: true, group: 'Other' })
    }
    return out
  }, [S])

  const availableZones = useMemo(() => {
    const presentGroups = new Set(available.map(f => f.group))
    const zones = []
    if (presentGroups.has('Torso')) zones.push({ id: 'Torso', label: isFa ? 'سینه و تنه' : t('Torso'), icon: 'shield' })
    if (presentGroups.has('Arms')) zones.push({ id: 'Arms', label: isFa ? 'دست‌ها' : t('Arms'), icon: 'dumbbell' })
    if (presentGroups.has('Legs')) zones.push({ id: 'Legs', label: isFa ? 'پاها' : t('Legs'), icon: 'figureRun' })
    if (presentGroups.has('Other')) zones.push({ id: 'Other', label: isFa ? 'ترکیب بدنی' : t('Composition'), icon: 'gauge' })
    if (zones.length > 1) zones.push({ id: 'all', label: isFa ? 'همه موارد' : t('All'), icon: 'layers' })
    return zones
  }, [available, isFa])

  const [activeZone, setActiveZone] = useState(() => {
    const presentGroups = new Set(available.map(f => f.group))
    if (presentGroups.has('Torso')) return 'Torso'
    return available[0]?.group || 'all'
  })

  const filteredFields = useMemo(() => {
    if (activeZone === 'all') return available
    const match = available.filter(f => f.group === activeZone)
    return match.length ? match : available
  }, [available, activeZone])

  const fallback = available.find(f => f.key === 'waist')?.key || available[0]?.key || null
  const [selected, setSelected] = useState(fallback)
  const key = available.some(f => f.key === selected) ? selected : fallback
  const field = available.find(f => f.key === key)
  const points = key ? measurementSeries(S, key, range) : []
  const unit = key === 'bodyFat' ? '%' : measurementUnit(S.unit)
  const all = key ? measurementSeries(S, key) : []
  const latest = all.at(-1)
  const previous = all.at(-2)
  const delta = latest && previous ? Math.round((latest.y - previous.y) * 10) / 10 : null
  const recent = [...S.measurements].reverse()

  const remove = entry => confirmSheet({
    title: t('Delete measurements?'),
    message: t('Deletes the measurements logged on {0}.', fmtDate(entry.d, true)),
    confirmText: t('Delete'), danger: true,
    onConfirm: () => { update(state => { state.measurements = state.measurements.filter(e => e.d !== entry.d) }); toast(t('Measurements deleted')) },
  })

  const fieldIconName = f => {
    if (f.key === 'waist' || f.key === 'hips' || f.key === 'abdomen') return 'ruler'
    if (f.group === 'Arms') return 'dumbbell'
    if (f.group === 'Legs') return 'figureRun'
    if (f.key === 'bodyFat') return 'gauge'
    if (f.group === 'Torso') return 'shield'
    return 'sparkles'
  }

  // Golden ratio milestone summary cards
  const summaryMetrics = useMemo(() => {
    const latestEntry = S.measurements.length ? S.measurements[S.measurements.length - 1] : null
    const prevEntry = S.measurements.length > 1 ? S.measurements[S.measurements.length - 2] : null

    const getMetric = (fKey, icon, color, label) => {
      const valCm = latestEntry ? latestEntry[fKey] : null
      const val = valCm != null ? (fKey === 'bodyFat' ? valCm : toMeasurementDisplay(valCm, S.unit)) : null
      const prevCm = prevEntry ? prevEntry[fKey] : null
      const prev = prevCm != null ? (fKey === 'bodyFat' ? prevCm : toMeasurementDisplay(prevCm, S.unit)) : null
      const d = val != null && prev != null ? Math.round((val - prev) * 10) / 10 : null
      return { key: fKey, icon, color, label, val, delta: d, unit: fKey === 'bodyFat' ? '%' : (S.unit === 'lb' ? 'in' : 'cm') }
    }

    const waist = getMetric('waist', 'ruler', 'purple', isFa ? 'دور کمر' : t('Waist'))

    const armCm = latestEntry?.upperArmRight ?? latestEntry?.upperArmLeft
    const armKey = latestEntry?.upperArmRight != null ? 'upperArmRight' : (latestEntry?.upperArmLeft != null ? 'upperArmLeft' : 'upperArmRight')
    const arm = {
      key: armKey,
      icon: 'dumbbell',
      color: 'blue',
      label: isFa ? 'دور بازو' : t('Arms'),
      val: armCm != null ? toMeasurementDisplay(armCm, S.unit) : null,
      delta: null,
      unit: S.unit === 'lb' ? 'in' : 'cm',
    }

    const chestVal = latestEntry?.chest ?? latestEntry?.shoulders
    const chestKey = latestEntry?.chest != null ? 'chest' : 'shoulders'
    const chest = {
      key: chestKey,
      icon: 'shield',
      color: 'peach',
      label: isFa ? (latestEntry?.chest != null ? 'دور سینه' : 'سرشانه') : t('Chest'),
      val: chestVal != null ? toMeasurementDisplay(chestVal, S.unit) : null,
      delta: null,
      unit: S.unit === 'lb' ? 'in' : 'cm',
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
          val: S.measurements.length || 0,
          delta: null,
          unit: isFa ? 'ثبت' : '',
          nonSelectable: true,
        }

    return [waist, arm, chest, fourth]
  }, [S.measurements, S.unit, isFa])

  // Bilateral symmetry calculation
  const symmetryData = useMemo(() => {
    if (!latest) return null
    const latestEntry = S.measurements.find(e => e.d === latest.d)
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

    const leftVal = toMeasurementDisplay(leftCm, S.unit)
    const rightVal = toMeasurementDisplay(rightCm, S.unit)
    const diff = Math.round(Math.abs(leftVal - rightVal) * 10) / 10
    const ratio = Math.round((Math.min(leftVal, rightVal) / Math.max(leftVal, rightVal)) * 1000) / 10

    return {
      label: activePair.label,
      leftVal,
      rightVal,
      diff,
      ratio,
      isBalanced: diff <= (S.unit === 'lb' ? 0.4 : 1.0),
    }
  }, [latest, S.measurements, S.unit, key, isFa])

  const zoneStyle = useMemo(() => {
    const g = field?.group
    if (g === 'Arms') return { glow: 'card-stress', squircle: 'blue', color: 'var(--brand-blue)', icon: 'dumbbell' }
    if (g === 'Legs') return { glow: 'card-energy', squircle: 'peach', color: 'var(--orange)', icon: 'figureRun' }
    if (g === 'Other') return { glow: 'card-activity', squircle: 'mint', color: 'var(--green)', icon: 'gauge' }
    return { glow: 'card-sleep', squircle: 'purple', color: 'var(--purple)', icon: field?.key === 'waist' ? 'ruler' : 'shield' }
  }, [field])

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

    {/* Interactive Body Character Map */}
    <BodyMeasurementMap selected={key} onSelectMetric={handleMetricSelect} />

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
              <Icon name={fieldIconName(f)} style={{ fontSize: 13.5 }} />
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
            <div className="big" style={{ marginTop: 2, display: 'flex', alignItems: 'baseline', gap: 6 }}>
              <span style={{ fontWeight: 800, fontSize: 26, fontVariantNumeric: 'tabular-nums' }}>
                {latest ? (isFa ? toPersianDigits(fmtNum(latest.y)) : fmtNum(latest.y)) : '–'}
              </span>
              <span className="muted" style={{ fontSize: '1rem', fontWeight: 500 }}>{unit}</span>
              {delta != null && delta !== 0 && (
                <span
                  style={{
                    fontSize: 12,
                    fontWeight: 700,
                    marginInlineStart: 6,
                    padding: '2px 8px',
                    borderRadius: 99,
                    background: delta < 0 ? 'rgba(16,185,129,0.12)' : 'rgba(139,92,246,0.12)',
                    color: delta < 0 ? '#10b981' : '#8b5cf6',
                  }}
                >
                  {delta > 0 ? '+' : ''}{isFa ? toPersianDigits(fmtNum(delta)) : fmtNum(delta)} {unit}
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
      <div className="chart" style={{ marginTop: 10 }}>
        <LineChart points={points} h={170} unit={unit} color={zoneStyle.color} />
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
  </div>
}
