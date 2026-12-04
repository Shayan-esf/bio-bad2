import { t } from '@shared/lib/i18n/i18n.js'
import { fmtDate, fmtNum } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { MEASUREMENT_KEYS, enabledMeasurementFields } from '@domains/workout/lib/history/measurements.js'
import { shownValue, fieldUnit } from '@domains/stats/lib/measurements-model.js'
import Icon from '@shared/ui/Icon.jsx'
import { Button } from '@shared/ui/controls.jsx'
import { measurementLogSheet, manageMeasurementsSheet } from './measurement-sheets.jsx'

export default function MeasurementsHistory({ available, recent, S, isFa, remove }) {
  return (
    <>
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
      return <div className="card purple measure-history" key={entry.d}>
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
    </>
  )
}
