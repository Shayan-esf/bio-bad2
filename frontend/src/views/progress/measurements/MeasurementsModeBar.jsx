import Icon from '@shared/ui/Icon.jsx'

export default function MeasurementsModeBar({
  isFa,
  viewMode,
  setViewMode,
  setShowInfoDialog,
  S,
  handleUnitChange,
}) {
  const tabs = [
    { mode: 'visual', icon: 'figureRun', label: isFa ? 'نقشه بدن' : 'Body Map' },
    { mode: 'fields', icon: 'grid', label: isFa ? 'نمای فیلدی' : 'All Fields' },
  ]

  return (
    <div className="measure-mode-bar">
      <div className="measure-mode-tabs" role="tablist" aria-label={isFa ? 'نمایش اندازه‌ها' : 'Measurement view'}>
        {tabs.map(({ mode, icon, label }, index) => (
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
            <Icon name={icon} size={19} />
            <span>{label}</span>
          </button>
        ))}
      </div>
      <div className="measure-mode-options">
        <div className="measure-unit-group">
          <span>{isFa ? 'واحد' : 'Units'}</span>
          <div className="measure-unit-toggle" role="group" aria-label={isFa ? 'واحد اندازه‌گیری' : 'Measurement units'}>
            <button type="button" className="measure-unit-btn" aria-pressed={S.unit !== 'lb'} onClick={() => handleUnitChange('kg')}>
              {isFa ? 'متریک' : 'Metric'}
            </button>
            <button type="button" className="measure-unit-btn" aria-pressed={S.unit === 'lb'} onClick={() => handleUnitChange('lb')}>
              {isFa ? 'ایمپریال' : 'Imperial'}
            </button>
          </div>
        </div>
        <button type="button" className="measure-mode-guide" onClick={() => setShowInfoDialog(true)}>
          <Icon name="info" size={16} />
          <span>{isFa ? 'راهنما' : 'Guide'}</span>
        </button>
      </div>
    </div>
  )
}
