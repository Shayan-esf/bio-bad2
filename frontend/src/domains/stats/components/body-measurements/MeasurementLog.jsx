import { useState } from 'react'
import { useStore } from '@store/core/useStore.js'
import {
  MEASUREMENT_FIELDS, emptyMeasurement, enabledMeasurementFields,
  latestMeasurement, measurementEntryHasValues, normalizeMeasurementEntry,
} from '@domains/workout/lib/history/measurements.js'
import { fmtDate, todayISO } from '@shared/lib/i18n/format.js'
import { t } from '@shared/lib/i18n/i18n.js'
import { isFaLang, formatPersianDateLong, toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import CalendarMonthModal from '@shared/ui/CalendarMonthModal.jsx'
import { Button } from '@shared/ui/controls.jsx'
import { formatSolarDateSlash, measurementInputRange, measurementInputRules, measurementSuggestedValue, validateHumanMetric } from '@domains/stats/lib/body-metrics.js'
import { canonicalMeasurementValue, fieldUnit, measurementDisplayValue, shownValue } from '@domains/stats/lib/measurements-model.js'
import { toast, update } from '@domains/stats/lib/measurements-store.js'

export function MeasurementLog({ sourceDate, close }) {
  const S = useStore(s => s.S)
  const isFa = isFaLang()
  const isImperial = S.unit === 'lb'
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
      if (raw === shownValue(source, field, S.unit)) continue

      let value = null
      if (String(raw ?? '').trim()) {
        const result = validateHumanMetric(raw, measurementInputRules(field.key), isImperial, isFa)
        if (!result.valid) {
          toast(`${t(field.label)} · ${result.error}`)
          return
        }
        value = canonicalMeasurementValue(result.value, field.key, S.unit)
      }
      if (field.custom) {
        const item = base.other.find(o => o.id === field.key.slice(6))
        if (item) item.value = value
      } else {
        base[field.key] = value
      }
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
      {fields.map(field => {
        const { key } = field
        const rules = measurementInputRules(key)
        const unit = fieldUnit(field, S.unit)
        const lastValue = measurementDisplayValue(latestMeasurement(S, key)?.value ?? null, key, S.unit)
        const suggested = lastValue ?? measurementSuggestedValue(rules, isImperial)
        const setValue = value => setValues(previous => ({ ...previous, [key]: value }))
        const suggestionLabel = lastValue == null
          ? (isFa ? 'مقدار پیشنهادی' : 'Suggested')
          : (isFa ? 'آخرین ثبت' : 'Last recorded')
        return <div className="measure-field" key={key}>
          <label className="block">
            <span className="block text-xs font-medium mb-1.5">{t(field.label)}</span>
            <span className="measure-input">
              <input
                type="text"
                inputMode="decimal"
                className="num"
                value={values[key] ?? ''}
                onChange={event => setValue(event.target.value)}
                onFocus={event => event.target.select()}
              />
              <i>{unit}</i>
            </span>
          </label>
          <div className="muted small mt-1">{measurementInputRange(rules, isImperial, isFa, unit)}</div>
          {String(values[key] ?? '').trim() === '' && (
            <button type="button" className="muted small text-start underline" onClick={() => setValue(String(suggested))}>
              {suggestionLabel} · {isFa ? toPersianDigits(suggested) : suggested}
            </button>
          )}
        </div>
      })}
    </div> : <div className="empty small">{t('Choose at least one measurement first.')}</div>}
    <div style={{ height: 14 }} />
    <Button variant="primary" onClick={save} disabled={!fields.length}>{t('Save')}</Button>
    <div style={{ height: 8 }} />
    <Button variant="ghost" className="dim" onClick={close}>{t('Cancel')}</Button>
  </>
}

export default MeasurementLog
