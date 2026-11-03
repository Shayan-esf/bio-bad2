import { fmtNum } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import { measurementLogSheet } from './measurement-sheets.jsx'

export default function MeasurementsSummaryGrid({
  recent,
  summaryMetrics,
  selectedKey,
  isFa,
  handleMetricSelect,
}) {
  const key = selectedKey
  return (
    <>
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
    </>
  )
}