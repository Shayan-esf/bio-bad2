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
import { toPersianDigits, isFaLang, getPersianDate, formatPersianDateLong } from '../../lib/i18n/persian-date.js'
import LineChart from '../../components/charts/LineChart.jsx'
import Icon from '../../components/ui/Icon.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'
import { Button, NumberField, Section, Segmented, SelectRow, Switch, TextField } from '../../components/ui/controls.jsx'
import { confirmSheet } from '../../sheets.jsx'
import MeasurementsShareDialog from './dialogs/MeasurementsShareDialog.jsx'
import MeasurementsInfoDialog from './dialogs/MeasurementsInfoDialog.jsx'
import BodyMeasurementMap from './components/BodyMeasurementMap.jsx'
import FeatureUnlockGate from '../../components/ui/FeatureUnlockGate.jsx'
import CalendarMonthModal from '../../components/ui/CalendarMonthModal.jsx'
import MeasurementsGoalCard from './components/MeasurementsGoalCard.jsx'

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

function QuickMeasureModal({ item, initialVal, isImperial, isFa, onClose, onSave, S }) {
  const [date, setDate] = useState(todayISO())
  const [val, setVal] = useState(initialVal != null ? String(initialVal) : '')
  const [syncBoth, setSyncBoth] = useState(true)
  const [showCalendar, setShowCalendar] = useState(false)
  const isBilateral = Boolean(item.side)
  const unitLabel = isImperial
    ? (item.isWeight ? (isFa ? 'پوند' : 'lb') : (isFa ? 'اینچ' : 'in'))
    : (item.isWeight ? (isFa ? 'کیلوگرم' : 'kg') : (isFa ? 'سانتی‌متر' : 'cm'))

  const minBound = isImperial ? (item.minIn ?? Math.round(item.min / 2.54)) : item.min
  const maxBound = isImperial ? (item.maxIn ?? Math.round(item.max / 2.54)) : item.max

  const adjustStep = delta => {
    const cur = parseFloat(val) || initialVal || Math.round((minBound + maxBound) / 2)
    const next = Math.max(1, Math.round((cur + delta) * 10) / 10)
    setVal(String(next))
  }

  const handleSave = () => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      toast(isFa ? 'لطفاً تاریخ معتبری انتخاب کنید' : 'Please select a valid date')
      return
    }
    if (date > todayISO()) {
      toast(isFa ? 'تاریخ نمی‌تواند در آینده باشد' : 'Date cannot be in the future')
      return
    }
    const res = validateHumanMetric(val, item, isImperial)
    if (!res.valid) {
      toast(res.error)
      return
    }
    onSave({ date, num: res.value, syncBoth })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-2xl p-5 shadow-2xl flex flex-col gap-4"
        style={{
          background: 'var(--surface)',
          border: 'var(--card-border)',
          color: 'var(--label)',
          boxShadow: 'var(--card-shadow)',
        }}
        onClick={e => e.stopPropagation()}
        dir={isFa ? 'rtl' : 'ltr'}
      >
        <div className="flex items-center justify-between pb-3" style={{ borderBottom: '1px solid var(--border-hairline)' }}>
          <div className="flex items-center gap-2.5">
            <span
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ background: 'rgba(139, 92, 246, 0.15)', color: 'var(--purple)' }}
            >
              <Icon name={item.icon || 'ruler'} style={{ fontSize: 16 }} />
            </span>
            <div>
              <h3 className="font-bold text-base" style={{ color: 'var(--label)', margin: 0 }}>
                {isFa ? `ثبت اندازه ${item.nameFa}` : `Log ${item.nameEn}`}
              </h3>
              <span className="text-[11px] font-mono lowercase" style={{ color: 'var(--label-3)' }}>
                {item.nameEn}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg cursor-pointer"
            style={{ color: 'var(--label-3)' }}
            aria-label="Close"
          >
            <Icon name="x" style={{ fontSize: 16 }} />
          </button>
        </div>

        {/* Persian Solar Hijri Date Selector Button */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold" style={{ color: 'var(--label-2)' }}>{isFa ? 'تاریخ اندازه‌گیری' : 'Date'}</label>
          <button
            type="button"
            onClick={() => setShowCalendar(true)}
            className="w-full px-3.5 py-2.5 rounded-xl text-sm flex items-center justify-between transition-all cursor-pointer group"
            style={{
              background: 'var(--surface-2)',
              border: '1px solid var(--border-hairline)',
              color: 'var(--label)',
            }}
          >
            <div className="flex items-center gap-2.5">
              <span
                className="w-7 h-7 rounded-lg flex items-center justify-center"
                style={{ background: 'rgba(139, 92, 246, 0.15)', color: 'var(--purple)' }}
              >
                <Icon name="calendar" style={{ fontSize: 14 }} />
              </span>
              <span className="font-bold text-xs sm:text-sm" style={{ color: 'var(--label)' }}>
                {isFa ? formatPersianDateLong(date) : fmtDate(date, true)}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span
                className="font-mono text-xs px-2 py-0.5 rounded-md"
                style={{
                  background: 'rgba(139, 92, 246, 0.12)',
                  color: 'var(--purple)',
                  border: '1px solid rgba(139, 92, 246, 0.25)',
                }}
              >
                {isFa ? formatSolarDateSlash(date) : date}
              </span>
              <Icon name="chevronDown" style={{ fontSize: 12, color: 'var(--label-3)' }} />
            </div>
          </button>
        </div>

        {/* Persian Solar Hijri Calendar Modal */}
        <CalendarMonthModal
          isOpen={showCalendar}
          onClose={() => setShowCalendar(false)}
          selectedIso={date}
          onSelectIso={newIso => {
            if (newIso <= todayISO()) {
              setDate(newIso)
              setShowCalendar(false)
            } else {
              toast(isFa ? 'تاریخ نمی‌تواند در آینده باشد' : 'Date cannot be in the future')
            }
          }}
          S={S}
          tone="purple"
          title={isFa ? 'تقویم خورشیدی اندازه‌گیری' : 'Select Date'}
          disableFuture={true}
        />

        {/* Number Input & Stepper */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-xs" style={{ color: 'var(--label-3)' }}>
            <span>{isFa ? 'مقدار اندازه' : 'Value'}</span>
            <span className="text-[11px]">
              {isFa
                ? `بازه مجاز: ${toPersianDigits(minBound)} تا ${toPersianDigits(maxBound)} ${unitLabel}`
                : `Range: ${minBound} - ${maxBound} ${unitLabel}`}
            </span>
          </div>

          <div className="flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => adjustStep(-1)}
              className="w-10 h-10 rounded-xl active:scale-95 text-xs font-bold cursor-pointer"
              style={{
                background: 'var(--surface-2)',
                border: '1px solid var(--border-hairline)',
                color: 'var(--label)',
              }}
            >
              {isFa ? '-۱' : '-1'}
            </button>
            <button
              type="button"
              onClick={() => adjustStep(-0.5)}
              className="w-10 h-10 rounded-xl active:scale-95 text-xs font-bold cursor-pointer"
              style={{
                background: 'var(--surface-2)',
                border: '1px solid var(--border-hairline)',
                color: 'var(--label)',
              }}
            >
              {isFa ? '-۰.۵' : '-0.5'}
            </button>

            <div className="relative flex-1 max-w-[130px]">
              <input
                type="text"
                inputMode="decimal"
                value={val}
                placeholder="0"
                onChange={e => setVal(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') handleSave()
                }}
                className="w-full h-10 px-3 rounded-xl text-center text-lg font-bold focus:outline-none tabular-nums"
                style={{
                  background: 'var(--surface-input)',
                  border: '1px solid rgba(139, 92, 246, 0.45)',
                  color: 'var(--label)',
                }}
                autoFocus
              />
              <span
                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[11px] pointer-events-none"
                style={{ color: 'var(--label-3)' }}
              >
                {unitLabel}
              </span>
            </div>

            <button
              type="button"
              onClick={() => adjustStep(+0.5)}
              className="w-10 h-10 rounded-xl active:scale-95 text-xs font-bold cursor-pointer"
              style={{
                background: 'var(--surface-2)',
                border: '1px solid var(--border-hairline)',
                color: 'var(--label)',
              }}
            >
              {isFa ? '+۰.۵' : '+0.5'}
            </button>
            <button
              type="button"
              onClick={() => adjustStep(+1)}
              className="w-10 h-10 rounded-xl active:scale-95 text-xs font-bold cursor-pointer"
              style={{
                background: 'var(--surface-2)',
                border: '1px solid var(--border-hairline)',
                color: 'var(--label)',
              }}
            >
              {isFa ? '+۱' : '+1'}
            </button>
          </div>
        </div>

        {/* Bilateral sync checkbox */}
        {isBilateral && (
          <label className="flex items-center gap-2 cursor-pointer text-xs select-none pt-1" style={{ color: 'var(--label-2)' }}>
            <input
              type="checkbox"
              checked={syncBoth}
              onChange={e => setSyncBoth(e.target.checked)}
              className="w-4 h-4 rounded text-purple-600 accent-purple-600 cursor-pointer"
            />
            <span>{isFa ? 'ثبت خودکار برای هر دو طرف (چپ و راست)' : 'Apply to both left & right sides'}</span>
          </label>
        )}

        <div className="flex items-center gap-2 mt-2 pt-2" style={{ borderTop: '1px solid var(--border-hairline)' }}>
          <button
            type="button"
            onClick={onClose}
            className="px-4 h-10 rounded-xl text-xs font-semibold cursor-pointer transition-all"
            style={{
              background: 'var(--surface-2)',
              border: '1px solid var(--border-hairline)',
              color: 'var(--label-2)',
            }}
          >
            {isFa ? 'انصراف' : 'Cancel'}
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="flex-1 h-10 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 shadow-md cursor-pointer transition-all"
            style={{
              background: 'var(--purple)',
              color: '#ffffff',
              boxShadow: '0 2px 10px rgba(139, 92, 246, 0.35)',
            }}
          >
            <Icon name="check" style={{ fontSize: 15 }} />
            <span>{isFa ? 'ثبت و ذخیره اندازه' : 'Save measurement'}</span>
          </button>
        </div>
      </div>
    </div>
  )
}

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
  const isFa = isFaLang()
  const [showCalendar, setShowCalendar] = useState(false)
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
    <div className="measure-date-row" style={{ marginBottom: 14 }}>
      <label className="text-xs font-bold text-[var(--label-2)] block mb-1.5">
        {t('Date')}
      </label>
      <button
        type="button"
        onClick={() => setShowCalendar(true)}
        className="w-full flex items-center justify-between p-2.5 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-black/10 dark:border-white/10 text-start transition-all cursor-pointer group"
      >
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-7 h-7 rounded-lg bg-purple-500/15 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
            <Icon name="calendar" size={13} />
          </span>
          <span className="text-xs font-bold text-[var(--label)] truncate">
            {isFa ? formatPersianDateLong(date) : fmtDate(date, true)}
          </span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="font-mono text-[11px] font-bold text-purple-600 dark:text-purple-300 bg-purple-500/10 px-2 py-0.5 rounded-md border border-purple-500/20">
            {isFa ? formatSolarDateSlash(date) : date}
          </span>
          <Icon name="chevronDown" size={12} className="text-[var(--label-3)] group-hover:text-[var(--label)] transition-colors" />
        </div>
      </button>

      <CalendarMonthModal
        isOpen={showCalendar}
        onClose={() => setShowCalendar(false)}
        selectedIso={date}
        onSelectIso={newIso => {
          if (newIso <= todayISO()) {
            setDate(newIso)
            setShowCalendar(false)
          } else {
            toast(isFa ? 'تاریخ نمی‌تواند در آینده باشد' : 'Date cannot be in the future')
          }
        }}
        S={S}
        tone="purple"
        title={isFa ? 'تقویم خورشیدی اندازه‌گیری' : 'Select Date'}
        disableFuture={true}
      />
    </div>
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
  const [viewMode, setViewMode] = useState('visual') // 'visual' | 'fields'
  const isFa = isFaLang()

  const [activeModalItem, setActiveModalItem] = useState(null)

  const handleUnitChange = nextUnit => {
    update(state => {
      state.unit = nextUnit
    })
  }

  const available = useMemo(() => {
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
  }, [S])

  const getTargetLatest = item => {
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

  const rangeStats = useMemo(() => {
    if (!points.length) return null
    const vals = points.map(p => p.y)
    const min = Math.min(...vals)
    const max = Math.max(...vals)
    const avg = Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 10) / 10
    return { min, max, avg }
  }, [points])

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
          const latestData = getTargetLatest(item)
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
        initialVal={getTargetLatest(activeModalItem)?.displayVal}
        isImperial={S.unit === 'lb'}
        isFa={isFa}
        onClose={() => setActiveModalItem(null)}
        onSave={handleSaveQuickModal}
        S={S}
      />
    )}
  </div>
}
