import { t } from '@shared/lib/i18n/i18n.js'

export default function MeasurementsModeBar({
  viewMode,
  setViewMode,
  unit,
  handleUnitChange,
}) {
  const tabs = [
    { mode: 'visual', label: t("Body Map") },
    { mode: 'fields', label: t("All Fields") },
  ]

  return (
    <div className="measure-mode-bar">
      <div className="measure-mode-tabs" role="tablist" aria-label={t("Measurement view")}>
        {tabs.map(({ mode, label }, index) => (
          <button
            key={mode}
            id={`measure-tab-${mode}`}
            type="button"
            role="tab"
            aria-selected={viewMode === mode}
            aria-controls="measurement-view"
            tabIndex={viewMode === mode ? 0 : -1}
            onClick={() => setViewMode(mode)}
            onKeyDown={event => {
              if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
              event.preventDefault()
              const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : 1 - index
              setViewMode(tabs[next].mode)
              event.currentTarget.parentElement.children[next].focus()
            }}
            className="measure-mode-tab"
          >
            <span>{label}</span>
          </button>
        ))}
      </div>

      <select
        className="measure-unit-select"
        dir="ltr"
        aria-label={t("Measurement units")}
        value={unit === 'lb' ? 'lb' : 'kg'}
        onChange={event => handleUnitChange(event.target.value)}
      >
        <option value="kg">cm / kg</option>
        <option value="lb">in / lb</option>
      </select>
    </div>
  )
}
