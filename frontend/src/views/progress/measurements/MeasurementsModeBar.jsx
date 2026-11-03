import Icon from '@shared/ui/Icon.jsx'

export default function MeasurementsModeBar({
  isFa,
  viewMode,
  setViewMode,
  setShowInfoDialog,
  S,
  handleUnitChange,
}) {
  return (
    <>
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
    </>
  )
}