import { MeasurementsGoalCard } from '@domains/stats/index.js'
import { useMeasurements } from './measurements/useMeasurements.js'
import MeasurementsHeader from './measurements/MeasurementsHeader.jsx'
import MeasurementsUnlockGate from './measurements/MeasurementsUnlockGate.jsx'
import MeasurementsSummaryGrid from './measurements/MeasurementsSummaryGrid.jsx'
import MeasurementsModeBar from './measurements/MeasurementsModeBar.jsx'
import MeasurementsBodySection from './measurements/MeasurementsBodySection.jsx'
import MeasurementsAnalytics from './measurements/MeasurementsAnalytics.jsx'
import MeasurementsHistory from './measurements/MeasurementsHistory.jsx'
import MeasurementsDialogs from './measurements/MeasurementsDialogs.jsx'

export { measurementLogSheet, manageMeasurementsSheet } from './measurements/measurement-sheets.jsx'

export default function Measurements() {
  const {
    nav,
    S,
    isFa,
    range,
    setRange,
    showShareDialog,
    setShowShareDialog,
    showInfoDialog,
    setShowInfoDialog,
    viewMode,
    setViewMode,
    activeModalItem,
    setActiveModalItem,
    handleUnitChange,
    available,
    handleTargetCardClick,
    openQuickMeasureModal,
    handleSaveQuickModal,
    availableZones,
    activeZone,
    filteredFields,
    setSelected,
    key,
    field,
    points,
    unit,
    latest,
    delta,
    totalDelta,
    rangeStats,
    recent,
    remove,
    summaryMetrics,
    symmetryData,
    zoneStyle,
    handleZoneChange,
    handleMetricSelect,
  } = useMeasurements({})

  return <div className="narrow relative isolate min-h-screen">
    <MeasurementsHeader
      nav={nav}
      isFa={isFa}
      setShowShareDialog={setShowShareDialog}
      setShowInfoDialog={setShowInfoDialog}
    />

    <MeasurementsModeBar
      isFa={isFa}
      viewMode={viewMode}
      setViewMode={setViewMode}
      setShowInfoDialog={setShowInfoDialog}
      S={S}
      handleUnitChange={handleUnitChange}
    />

    <MeasurementsUnlockGate isFa={isFa} S={S} />

    {/* Goal Circumference & Target BFP Card */}
    <MeasurementsGoalCard onSelectMetric={handleMetricSelect} />

    <MeasurementsSummaryGrid
      recent={recent}
      summaryMetrics={summaryMetrics}
      selectedKey={key}
      isFa={isFa}
      handleMetricSelect={handleMetricSelect}
    />

    <div id="measurement-view" role="tabpanel" aria-labelledby={`measure-tab-${viewMode}`}>
      <MeasurementsBodySection
        viewMode={viewMode}
        selectedKey={key}
        handleMetricSelect={handleMetricSelect}
        setShowInfoDialog={setShowInfoDialog}
        S={S}
        isFa={isFa}
        handleTargetCardClick={handleTargetCardClick}
        openQuickMeasureModal={openQuickMeasureModal}
      />
    </div>

    <MeasurementsAnalytics
      isFa={isFa}
      zoneStyle={zoneStyle}
      field={field}
      availableZones={availableZones}
      activeZone={activeZone}
      handleZoneChange={handleZoneChange}
      filteredFields={filteredFields}
      selectedKey={key}
      setSelected={setSelected}
      latest={latest}
      unit={unit}
      delta={delta}
      totalDelta={totalDelta}
      symmetryData={symmetryData}
      range={range}
      setRange={setRange}
      rangeStats={rangeStats}
      points={points}
    />

    <MeasurementsHistory
      available={available}
      recent={recent}
      S={S}
      isFa={isFa}
      remove={remove}
    />

    <MeasurementsDialogs
      showShareDialog={showShareDialog}
      setShowShareDialog={setShowShareDialog}
      summaryMetrics={summaryMetrics}
      S={S}
      showInfoDialog={showInfoDialog}
      setShowInfoDialog={setShowInfoDialog}
      activeModalItem={activeModalItem}
      setActiveModalItem={setActiveModalItem}
      handleSaveQuickModal={handleSaveQuickModal}
      isFa={isFa}
    />
  </div>
}