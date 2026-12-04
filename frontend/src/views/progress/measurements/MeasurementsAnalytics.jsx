import { t } from '@shared/lib/i18n/i18n.js'
import { fmtNum } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { measurementFieldIcon } from '@domains/stats/lib/measurements-model.js'
import Icon from '@shared/ui/Icon.jsx'
import LineChart from '@shared/ui/charts/LineChart.jsx'
import { Button, Segmented } from '@shared/ui/controls.jsx'
import { measurementLogSheet } from './measurement-sheets.jsx'

export default function MeasurementsAnalytics({
  isFa,
  zoneStyle,
  field,
  availableZones,
  activeZone,
  handleZoneChange,
  filteredFields,
  selectedKey,
  setSelected,
  latest,
  unit,
  delta,
  totalDelta,
  symmetryData,
  range,
  setRange,
  rangeStats,
  points,
}) {
  const key = selectedKey
  return (
    <>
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
                      background: delta < 0 ? 'rgba(249,115,22,0.12)' : 'rgba(139,92,246,0.12)',
                      color: delta < 0 ? '#f97316' : '#8b5cf6',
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
    </>
  )
}
