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
    </>
  )
}