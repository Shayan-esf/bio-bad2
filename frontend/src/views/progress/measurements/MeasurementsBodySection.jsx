import { t } from '@shared/lib/i18n/i18n.js'
import { fmtDate, fmtNum } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { BodyMeasurementMap } from '@domains/stats/index.js'
import { BODY_METRIC_TARGETS, formatSolarDateSlash } from '@domains/stats/lib/body-metrics.js'
import { targetLatest } from '@domains/stats/lib/measurements-model.js'
import Icon from '@shared/ui/Icon.jsx'

export default function MeasurementsBodySection({
  viewMode,
  selectedKey,
  handleMetricSelect,
  setShowInfoDialog,
  S,
  isFa,
  handleTargetCardClick,
  openQuickMeasureModal,
}) {
  const key = selectedKey
  return (
    <>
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
            ? (item.isWeight ? (t("lb")) : (t("in")))
            : (item.isWeight ? (t("kg")) : (t("cm")))
          const displayName = isFa ? item.nameFa : item.nameEn

          return (
            <div
              key={item.id}
              role="button"
              tabIndex={0}
              aria-pressed={isSelected}
              onClick={() => handleTargetCardClick(item)}
              onKeyDown={e => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  handleTargetCardClick(item)
                }
              }}
              className={`measure-target-card ${isSelected ? 'is-selected' : ''} ${latestData ? 'has-value' : ''}`}
            >
              {/* Top: Name & icon */}
              <div className="measure-target-card-top">
                <div className="measure-target-card-title">{displayName}</div>
                <span className="measure-target-card-icon" aria-hidden="true">
                  <Icon name={item.icon || 'ruler'} style={{ fontSize: 13 }} />
                </span>
              </div>

              {/* Middle: Latest value & date */}
              <div className="measure-target-card-body">
                {latestData ? (
                  <>
                    <div className="measure-target-card-val">
                      {isFa ? toPersianDigits(fmtNum(latestData.displayVal)) : fmtNum(latestData.displayVal)}
                      <span className="measure-target-card-unit">{unitLabel}</span>
                    </div>
                    <div className="measure-target-card-date">
                      {isFa ? formatSolarDateSlash(latestData.date) : fmtDate(latestData.date, false)}
                    </div>
                  </>
                ) : (
                  <div className="measure-target-card-empty">
                    <span className="measure-target-card-dash" aria-hidden="true">—</span>
                    <span>{isFa ? 'ثبت نشده' : t("No measurement recorded")}</span>
                  </div>
                )}
              </div>

              {/* Bottom: Measure / Update CTA */}
              <button
                type="button"
                onClick={e => {
                  e.stopPropagation()
                  openQuickMeasureModal(item)
                }}
                className={`measure-target-card-btn ${latestData ? 'is-recorded' : ''}`}
              >
                <Icon name={latestData ? 'edit' : 'plus'} style={{ fontSize: 12 }} />
                <span>{latestData ? (isFa ? 'به‌روزرسانی' : t("Update")) : (isFa ? 'ثبت اندازه' : t("Measure"))}</span>
              </button>
            </div>
          )
        })}
      </div>
    )}
    </>
  )
}