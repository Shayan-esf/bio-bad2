import { fmtNum, fmtDate } from '@shared/lib/i18n/format.js'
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
            <button
              type="button"
              key={m.key}
              className={`measure-summary-card ${m.color} ${isSelected ? 'active-selected' : ''}`}
              aria-pressed={m.nonSelectable ? undefined : isSelected}
              onClick={() => {
                if (!m.nonSelectable) handleMetricSelect(m.key)
                else measurementLogSheet()
              }}
            >
              <span className="measure-summary-icon"><Icon name={m.icon} /></span>
              <span className="measure-summary-heading">
                <span className="measure-summary-lbl">{m.label}</span>
                <span className="measure-summary-subtitle">
                  {m.val != null
                    ? (isFa ? `آخرین ثبت · ${fmtDate(recent[0]?.d)}` : `Latest · ${fmtDate(recent[0]?.d)}`)
                    : (isFa ? (m.nonSelectable ? 'تعداد ثبت‌ها' : 'هنوز ثبت نشده') : (m.nonSelectable ? 'Total entries' : 'Not recorded yet'))}
                </span>
              </span>
              <span className="measure-summary-val-row">
                <span className="measure-summary-num">
                  {m.val != null ? (isFa ? toPersianDigits(fmtNum(m.val)) : fmtNum(m.val)) : '–'}
                </span>
                {m.unit && <span className="measure-summary-unit">{m.unit}</span>}
              </span>
              {m.delta != null && m.delta !== 0 && (
                <span className="measure-summary-delta" dir="ltr">
                  {m.delta > 0 ? '+' : ''}{isFa ? toPersianDigits(fmtNum(m.delta)) : fmtNum(m.delta)}
                </span>
              )}
            </button>
          )
        })}
      </div>
    )}
    </>
  )
}